"use client"

import { useMemo } from "react"

import { useFormErrorState } from "./use-form-error-state"
import { parseApiError } from "../lib/api-errors"

export function useApiErrorState<TRequest>(error: unknown) {
    const parsed = useMemo(() => parseApiError<TRequest>(error), [error])
    return useFormErrorState(parsed)
}
