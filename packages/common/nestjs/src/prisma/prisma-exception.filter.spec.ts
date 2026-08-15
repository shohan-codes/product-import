import { BadRequestException, type ArgumentsHost } from "@nestjs/common"
import { describe, expect, it, vi } from "vitest"

import { HttpExceptionFilter } from "../filters/http-exception.filter.js"
import { PrismaExceptionFilter } from "./prisma-exception.filter.js"

class KnownRequestError extends Error {
  constructor(readonly code: string) {
    super(code)
  }
}
class InitializationError extends Error {}
class UnknownRequestError extends Error {}
class RustPanicError extends Error {}

const errors = {
  PrismaClientKnownRequestError: KnownRequestError,
  PrismaClientInitializationError: InitializationError,
  PrismaClientUnknownRequestError: UnknownRequestError,
  PrismaClientRustPanicError: RustPanicError,
}

function responseHost() {
  const json = vi.fn()
  const status = vi.fn(() => ({ json }))
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status, json }) }),
  } as unknown as ArgumentsHost
  return { host, json, status }
}

describe("PrismaExceptionFilter", () => {
  it("maps known constraint errors to the shared HTTP envelope", () => {
    const { host, json, status } = responseHost()

    new PrismaExceptionFilter(errors, new HttpExceptionFilter()).catch(new KnownRequestError("P2002"), host)

    expect(status).toHaveBeenCalledWith(409)
    expect(json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: "A record with these values already exists",
      errors: null,
    })
  })

  it("maps connectivity/runtime failures to service unavailable", () => {
    const { host, status } = responseHost()

    new PrismaExceptionFilter(errors, new HttpExceptionFilter()).catch(new InitializationError(), host)

    expect(status).toHaveBeenCalledWith(503)
  })

  it("preserves non-Prisma HTTP exceptions", () => {
    const { host, json, status } = responseHost()

    new PrismaExceptionFilter(errors, new HttpExceptionFilter()).catch(new BadRequestException("Invalid request"), host)

    expect(status).toHaveBeenCalledWith(400)
    expect(json).toHaveBeenCalledWith({
      success: false,
      data: null,
      message: "Invalid request",
      errors: null,
    })
  })
})
