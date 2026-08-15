import { createParamDecorator, type ExecutionContext } from "@nestjs/common"
import type { Request } from "express"

import type { AuthUser } from "../types/auth-user.js"

export type AuthenticatedRequest = Request & { user: AuthUser }

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUser =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
)
