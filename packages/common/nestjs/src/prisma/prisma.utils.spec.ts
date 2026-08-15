import { describe, expect, it } from "vitest"

import { decimalToNumber, isPrismaErrorCode } from "./prisma.utils.js"

describe("Prisma utilities", () => {
  it("converts decimal-like values and preserves null", () => {
    expect(decimalToNumber({ toNumber: () => 12.5 })).toBe(12.5)
    expect(decimalToNumber(null)).toBeNull()
  })

  it("matches Prisma-style error codes without generated client types", () => {
    expect(isPrismaErrorCode({ code: "P2002" }, "P2002")).toBe(true)
    expect(isPrismaErrorCode(new Error("no code"), "P2002")).toBe(false)
  })
})
