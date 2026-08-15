import {
  type DynamicModule,
  type FactoryProvider,
  type InjectionToken,
  Module,
  type ModuleMetadata,
  type OnModuleDestroy,
  type OnModuleInit,
  type Provider,
} from "@nestjs/common"
import { APP_FILTER } from "@nestjs/core"

import { HttpExceptionFilter } from "../filters/http-exception.filter.js"

import {
  PRISMA_ERRORS,
  PrismaExceptionFilter,
  type PrismaErrorConstructors,
} from "./prisma-exception.filter.js"

export interface PrismaClientLifecycle {
  $connect(): Promise<unknown>
  $disconnect(): Promise<unknown>
}

export type PrismaModuleOptions<TClient extends PrismaClientLifecycle> = {
  clientToken: InjectionToken
  errors: PrismaErrorConstructors
  imports?: ModuleMetadata["imports"]
  inject?: FactoryProvider<TClient>["inject"]
  useFactory: FactoryProvider<TClient>["useFactory"]
}

const PRISMA_LIFECYCLE = Symbol("PRISMA_LIFECYCLE")

class PrismaLifecycle implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly client: PrismaClientLifecycle) {}

  async onModuleInit() {
    await this.client.$connect()
  }

  async onModuleDestroy() {
    await this.client.$disconnect()
  }
}

@Module({})
export class PrismaModule {
  static register<TClient extends PrismaClientLifecycle>({
    clientToken,
    errors,
    imports = [],
    inject = [],
    useFactory,
  }: PrismaModuleOptions<TClient>): DynamicModule {
    const clientProvider: FactoryProvider<TClient> = {
      provide: clientToken,
      inject,
      useFactory,
    }
    const lifecycleProvider: Provider = {
      provide: PRISMA_LIFECYCLE,
      inject: [clientToken],
      useFactory: (client: PrismaClientLifecycle) => new PrismaLifecycle(client),
    }

    return {
      module: PrismaModule,
      global: true,
      imports,
      providers: [
        clientProvider,
        lifecycleProvider,
        { provide: PRISMA_ERRORS, useValue: errors },
        HttpExceptionFilter,
        PrismaExceptionFilter,
        { provide: APP_FILTER, useExisting: PrismaExceptionFilter },
      ],
      exports: [clientToken, PrismaExceptionFilter],
    }
  }
}
