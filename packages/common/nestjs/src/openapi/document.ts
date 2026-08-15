import type { INestApplication } from "@nestjs/common"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"

import { swaggerOperationIdFactory } from "./operation-id.factory.js"

export type OpenApiDocumentOptions = {
  title: string
  description: string
  version: string
  bearerAuth?: boolean
}

export function createOpenApiDocument(
  app: INestApplication,
  { title, description, version, bearerAuth = true }: OpenApiDocumentOptions,
) {
  const builder = new DocumentBuilder()
    .setTitle(title)
    .setDescription(description)
    .setVersion(version)

  if (bearerAuth) builder.addBearerAuth()

  return SwaggerModule.createDocument(app, builder.build(), {
    operationIdFactory: swaggerOperationIdFactory,
  })
}
