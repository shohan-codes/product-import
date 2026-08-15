import { applyDecorators, type Type } from "@nestjs/common"
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  getSchemaPath,
} from "@nestjs/swagger"

type OpenApiSchema = Record<string, unknown>

export type ApiRouteOptions = {
  summary: string
  status?: number
  description?: string
  auth?: boolean
  notFound?: boolean
  conflict?: boolean
  responseType?: Type<unknown>
  responseIsArray?: boolean
  dataSchema?: OpenApiSchema
  envelope?: boolean
}

export const ApiRoute = ({
  summary,
  status = 200,
  description = "Successful response",
  auth = true,
  notFound = false,
  conflict = false,
  responseType,
  responseIsArray = false,
  dataSchema,
  envelope = true,
}: ApiRouteOptions) => {
  const responseSchema = makeResponseSchema({
    responseType,
    responseIsArray,
    dataSchema,
    envelope,
  })
  const decorators = [ApiOperation({ summary })]

  if (responseType) decorators.push(ApiExtraModels(responseType))

  decorators.push(
    ApiResponse({ status, description, schema: responseSchema }),
    ApiResponse({
      status: 400,
      description: "Validation or malformed request",
      schema: badRequestEnvelopeSchema,
    }),
  )

  if (auth) {
    decorators.push(
      ApiBearerAuth(),
      ApiResponse({ status: 401, description: "Unauthenticated" }),
      ApiResponse({ status: 403, description: "Forbidden" }),
    )
  }

  if (notFound) {
    decorators.push(ApiResponse({ status: 404, description: "Resource not found" }))
  }
  if (conflict) decorators.push(ApiResponse({ status: 409, description: "Conflict" }))

  decorators.push(
    ApiResponse({ status: 429, description: "Too many requests" }),
    ApiResponse({ status: 500, description: "Unexpected server error" }),
  )

  return applyDecorators(...decorators)
}

type ResponseSchemaOptions = Pick<
  ApiRouteOptions,
  "responseType" | "responseIsArray" | "dataSchema" | "envelope"
>

function makeResponseSchema({
  responseType,
  responseIsArray,
  dataSchema,
  envelope,
}: ResponseSchemaOptions): OpenApiSchema {
  const resolvedDataSchema =
    dataSchema ??
    (responseType
      ? responseIsArray
        ? { type: "array", items: { $ref: getSchemaPath(responseType) } }
        : { $ref: getSchemaPath(responseType) }
      : { type: "object", additionalProperties: true })

  if (!envelope) return resolvedDataSchema

  return {
    type: "object",
    required: ["success", "data", "message", "errors"],
    properties: {
      success: { type: "boolean", example: true },
      data: resolvedDataSchema,
      message: { type: "string", example: "" },
      errors: { type: "array", maxItems: 0 },
    },
  }
}

const badRequestEnvelopeSchema: OpenApiSchema = {
  type: "object",
  required: ["success", "data", "message", "errors"],
  properties: {
    success: { type: "boolean", example: false },
    data: { nullable: true, example: null },
    message: { type: "string", example: "Validation failed" },
    errors: {
      type: "object",
      nullable: true,
      additionalProperties: true,
      example: { items: [{ email: "email must be an email" }] },
    },
  },
}
