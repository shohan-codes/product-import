import type { ValidationError } from "class-validator"

export type ValidationErrorValue =
  | string
  | ValidationErrorTree
  | Array<ValidationErrorTree | string | null>

export interface ValidationErrorTree {
  [property: string]: ValidationErrorValue
}

export function buildValidationErrors(
  validationErrors: ValidationError[],
): ValidationErrorTree {
  return buildObject(validationErrors)
}

function buildObject(errors: ValidationError[]): ValidationErrorTree {
  return Object.fromEntries(errors.map((error) => [error.property, buildValue(error)]))
}

function buildValue(error: ValidationError): ValidationErrorValue {
  const message = Object.values(error.constraints ?? {})[0]
  if (message) return message

  const children = error.children ?? []
  if (children.length === 0) return "Invalid value"
  if (!children.every((child) => /^\d+$/.test(child.property))) {
    return buildObject(children)
  }

  const maxIndex = Math.max(...children.map((child) => Number(child.property)))
  const result = Array<ValidationErrorTree | string | null>(maxIndex + 1).fill(null)

  for (const child of children) {
    result[Number(child.property)] =
      Object.values(child.constraints ?? {})[0] ?? buildObject(child.children ?? [])
  }

  return result
}
