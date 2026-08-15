export type DecimalLike = { toNumber(): number }

export function decimalToNumber(
  value: DecimalLike | null | undefined,
): number | null {
  return value?.toNumber() ?? null
}

export function isPrismaErrorCode<TCode extends string>(
  error: unknown,
  code: TCode,
): error is { code: TCode } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === code
  )
}
