"use client"

import { useEffect, useState } from "react"

import {
    clearFormErrorPath,
    removeFormErrorArrayItem,
    type FormErrors,
    type FormErrorState,
} from "../lib/form-errors"

type ArrayKey<T> = {
    [K in keyof T]-?: NonNullable<T[K]> extends readonly unknown[] ? K : never
}[keyof T]

type ArrayItem<T, K extends ArrayKey<T>> = NonNullable<T[K]> extends readonly (
    infer U
)[]
    ? NonNullable<U>
    : never

type ObjectKey<T> = {
    [K in keyof T]-?: NonNullable<T[K]> extends readonly unknown[]
        ? never
        : NonNullable<T[K]> extends object
          ? K
          : never
}[keyof T]

type ObjectValue<T, K extends ObjectKey<T>> = Extract<
    NonNullable<T[K]>,
    object
>

export function useFormErrorState<T>(value: FormErrorState<T>) {
    const [state, setState] = useState(value)

    useEffect(() => setState(value), [value])

    function updateErrors(update: (errors: FormErrors<T>) => FormErrors<T>) {
        setState((current) => ({
            ...current,
            fieldErrors: update(current.fieldErrors),
        }))
    }

    function clearField<K extends keyof T>(key: K) {
        updateErrors((errors) => clearFormErrorPath(errors, [key]))
    }

    function clearObjectField<
        K extends ObjectKey<T>,
        P extends keyof ObjectValue<T, K>,
    >(key: K, property: P) {
        updateErrors((errors) => clearFormErrorPath(errors, [key, property]))
    }

    function clearArrayField<
        K extends ArrayKey<T>,
        P extends keyof ArrayItem<T, K>,
    >(key: K, index: number, property: P) {
        updateErrors((errors) =>
            clearFormErrorPath(errors, [key, index, property])
        )
    }

    function clearArrayItem<K extends ArrayKey<T>>(key: K, index: number) {
        updateErrors((errors) => clearFormErrorPath(errors, [key, index]))
    }

    function removeArrayItem<K extends ArrayKey<T>>(key: K, index: number) {
        updateErrors((errors) => removeFormErrorArrayItem(errors, key, index))
    }

    return {
        ...state,
        clearField,
        clearObjectField,
        clearArrayField,
        clearArrayItem,
        removeArrayItem,
    }
}
