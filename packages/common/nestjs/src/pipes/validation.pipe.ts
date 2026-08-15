import { ValidationPipe } from "@nestjs/common"
import type { ValidationError } from "class-validator"

import { ValidationException } from "../http/validation.exception.js"
import { buildValidationErrors } from "../utils/validation-error.js"

export class ApiValidationPipe extends ValidationPipe {
  constructor() {
    super({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: true,
      exceptionFactory: (errors: ValidationError[] = []) =>
        new ValidationException(buildValidationErrors(errors)),
    })
  }
}
