import { describe, expect, it } from "vitest"

import { slugify } from "./string.js"

describe("slugify", () => {
  it("normalizes and applies an optional length limit", () => {
    expect(slugify("  Hello, Shared Server!  ")).toBe("hello-shared-server")
    expect(slugify("Long Store Name", 8)).toBe("long-sto")
  })
})
