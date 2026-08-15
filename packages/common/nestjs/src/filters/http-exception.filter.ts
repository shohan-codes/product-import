import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Injectable,
} from "@nestjs/common"
import type { Response } from "express"

import type { ValidationErrorTree } from "../utils/validation-error.js"

type ErrorResponseBody = { message?: unknown; errors?: unknown }

@Catch(HttpException)
@Injectable()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>()
    const normalized = normalizeErrorResponse(exception.getResponse(), exception.message)

    response.status(exception.getStatus()).json({
      success: false,
      data: null,
      ...normalized,
    })
  }
}

function normalizeErrorResponse(
  response: string | object,
  fallbackMessage: string,
): { message: string; errors: ValidationErrorTree | null } {
  if (typeof response === "string") return { message: response, errors: null }

  const body = response as ErrorResponseBody
  return {
    message: typeof body.message === "string" ? body.message : fallbackMessage || "Request failed",
    errors: isValidationErrorTree(body.errors) ? body.errors : null,
  }
}

function isValidationErrorTree(value: unknown): value is ValidationErrorTree {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}
