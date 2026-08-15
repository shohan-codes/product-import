import { BadRequestException } from "@nestjs/common"

import type { ValidationErrorTree } from "../utils/validation-error.js"

export class ValidationException extends BadRequestException {
  constructor(errors: ValidationErrorTree, message = "Validation failed") {
    super({ message, errors })
  }
}
