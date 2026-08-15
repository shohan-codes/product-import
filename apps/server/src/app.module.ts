import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ResponseEnvelopeInterceptor } from '@workspace/nestjs/interceptors';
import { ApiValidationPipe } from '@workspace/nestjs/pipes';
import { DatabaseModule } from './database/database.js';
import { ImportsModule } from './imports/imports.module.js';
import { ProductsModule } from './products/products.module.js';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        DatabaseModule,
        ProductsModule,
        ImportsModule,
    ],
    providers: [
        { provide: APP_PIPE, useClass: ApiValidationPipe },
        { provide: APP_INTERCEPTOR, useClass: ResponseEnvelopeInterceptor },
    ],
})
export class AppModule {}
