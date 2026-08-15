import type { FactoryProvider } from "@nestjs/common"
import { APP_FILTER } from "@nestjs/core"
import { describe, expect, it, vi } from "vitest"

import { PrismaExceptionFilter } from "./prisma-exception.filter.js"
import { PrismaModule } from "./prisma.module.js"

describe("PrismaModule", () => {
  it("registers the client and manages its lifecycle", async () => {
    const client = {
      $connect: vi.fn().mockResolvedValue(undefined),
      $disconnect: vi.fn().mockResolvedValue(undefined),
    }
    class MockKnownError extends Error {
      code = "P2002"
    }
    const dynamicModule = PrismaModule.register({
      clientToken: "PRISMA_CLIENT",
      errors: {
        PrismaClientKnownRequestError: MockKnownError,
        PrismaClientInitializationError: Error,
        PrismaClientUnknownRequestError: Error,
        PrismaClientRustPanicError: Error,
      },
      useFactory: () => client,
    })
    const lifecycleProvider = dynamicModule.providers?.find(
      (provider) => typeof provider === "object" && provider.provide !== "PRISMA_CLIENT",
    ) as FactoryProvider | undefined

    expect(dynamicModule.global).toBe(true)
    expect(dynamicModule.exports).toContain("PRISMA_CLIENT")
    expect(dynamicModule.providers).toContainEqual({
      provide: APP_FILTER,
      useExisting: PrismaExceptionFilter,
    })
    expect(lifecycleProvider).toBeDefined()

    const lifecycle = lifecycleProvider!.useFactory(client) as {
      onModuleInit(): Promise<void>
      onModuleDestroy(): Promise<void>
    }
    await lifecycle.onModuleInit()
    await lifecycle.onModuleDestroy()

    expect(client.$connect).toHaveBeenCalledOnce()
    expect(client.$disconnect).toHaveBeenCalledOnce()
  })
})
