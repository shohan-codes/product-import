import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"

import type { AuthenticatedRequest } from "../decorators/current-user.decorator.js"
import { ROLES_KEY } from "../decorators/roles.decorator.js"

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (!requiredRoles?.length) return true

    const user = context.switchToHttp().getRequest<AuthenticatedRequest>().user
    if (user?.role && requiredRoles.includes(user.role)) return true

    throw new ForbiddenException("You do not have access to this resource")
  }
}
