import { type DynamicModule, Global, Module } from "@nestjs/common"
import { JwtModule, type JwtModuleAsyncOptions } from "@nestjs/jwt"

import { JwtAuthGuard } from "../guards/jwt-auth.guard.js"
import { RolesGuard } from "../guards/roles.guard.js"
import { AUTH_ALLOWED_ROLES } from "./auth.constants.js"

export type AuthSupportOptions = {
  jwt: JwtModuleAsyncOptions
  allowedRoles?: readonly string[]
}

@Global()
@Module({})
export class AuthSupportModule {
  static registerAsync({ jwt, allowedRoles = [] }: AuthSupportOptions): DynamicModule {
    return {
      module: AuthSupportModule,
      global: true,
      imports: [JwtModule.registerAsync(jwt)],
      providers: [
        { provide: AUTH_ALLOWED_ROLES, useValue: allowedRoles },
        JwtAuthGuard,
        RolesGuard,
      ],
      exports: [JwtModule, JwtAuthGuard, RolesGuard],
    }
  }
}
