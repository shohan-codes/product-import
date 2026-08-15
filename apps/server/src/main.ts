import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule } from '@nestjs/swagger';
import { createOpenApiDocument } from '@workspace/nestjs/openapi';
import { API_PREFIX } from './app.constants.js';
import { AppModule } from './app.module.js';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    const port = process.env.PORT ?? 5000;
    app.useBodyParser('json', { limit: '25mb' });
    app.setGlobalPrefix(API_PREFIX);
    app.enableCors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000' });
    app.enableShutdownHooks();

    const document = createOpenApiDocument(app, {
        title: 'Product Import API',
        description: 'Background product CSV import API with PostgreSQL progress and SSE',
        version: '1.0.0',
    });
    SwaggerModule.setup('api/docs', app, document);

    await app.listen(port);
    new Logger('Bootstrap').log(`Server listening on port ${port}`);
}

void bootstrap();
