export type AuthUser<TRole extends string = string> = {
  id: string
  role?: TRole
  email?: string
  phone?: string
  claims: Record<string, unknown>
}
