import { describe, expect, it } from "vitest"

import { hashPassword, verifyPassword } from "./password.js"

describe("password hashing", () => {
  it("verifies the original value and rejects a different value", async () => {
    const hash = await hashPassword("correct horse battery staple")

    expect(await verifyPassword("correct horse battery staple", hash)).toBe(true)
    expect(await verifyPassword("wrong value", hash)).toBe(false)
  })
})
