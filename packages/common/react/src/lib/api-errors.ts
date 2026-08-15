import { ApiError } from "@workspace/api/fetcher"

import type { FormErrorState, FormErrors } from "./form-errors"

export type ParsedApiError<TRequest = Record<string, unknown>> = FormErrorState<TRequest>

export function parseApiError<TRequest = Record<string, unknown>>(
    error: unknown
): ParsedApiError<TRequest> {
    if (!(error instanceof ApiError)) {
        return {
            fieldErrors: {},
            formError: error instanceof Error ? error.message : null,
        }
    }

    const fieldErrors = isObject(error.errors)
        ? (error.errors as FormErrors<TRequest>)
        : {}

    return {
        fieldErrors,
        formError: Object.keys(fieldErrors).length > 0 ? null : error.message,
    }
}

function isObject(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}
