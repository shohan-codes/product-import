import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { JwtService } from "@nestjs/jwt"
import type { Request } from "express"

import { AUTH_ALLOWED_ROLES } from "../auth/auth.constants.js"
import { IS_PUBLIC_KEY } from "../decorators/public.decorator.js"
import type { AuthUser } from "../types/auth-user.js"

type JwtPayload = Record<string, unknown> & {
  sub?: unknown
  role?: unknown
  email?: unknown
  phone?: unknown
}

type RequestWithUser = Request & { user?: AuthUser }

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    @Inject(AUTH_ALLOWED_ROLES) private readonly allowedRoles: readonly string[],
  ) {}

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (isPublic) return true

    const request = context.switchToHttp().getRequest<RequestWithUser>()
    const token = extractBearerToken(request)
    if (!token) throw new UnauthorizedException("Bearer token is required")

    const payload = await verifyToken(this.jwtService, token)
    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      throw new UnauthorizedException("Token subject is missing")
    }
    if (
      payload.role !== undefined &&
      (typeof payload.role !== "string" ||
        (this.allowedRoles.length > 0 && !this.allowedRoles.includes(payload.role)))
    ) {
      throw new UnauthorizedException("Token role is invalid")
    }

    request.user = {
      id: payload.sub,
      ...(typeof payload.role === "string" ? { role: payload.role } : {}),
      ...(typeof payload.email === "string" ? { email: payload.email } : {}),
      ...(typeof payload.phone === "string" ? { phone: payload.phone } : {}),
      claims: payload,
    }

    return true
  }
}

function extractBearerToken(request: Request) {
  const [type, token] = request.headers.authorization?.split(" ") ?? []
  return type === "Bearer" && token ? token : null
}

async function verifyToken(jwtService: JwtService, token: string): Promise<JwtPayload> {
  try {
    return await jwtService.verifyAsync<JwtPayload>(token)
  } catch {
    throw new UnauthorizedException("Invalid or expired token")
  }
}
