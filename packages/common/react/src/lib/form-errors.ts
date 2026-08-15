type AtomicField =
    | string
    | number
    | boolean
    | bigint
    | symbol
    | null
    | undefined
    | Date
    | Blob

type FieldErrorValue<T> = NonNullable<T> extends readonly (infer U)[]
    ? NonNullable<U> extends AtomicField
        ? string
        : string | Array<FormErrors<U> | string | null>
    : NonNullable<T> extends AtomicField
      ? string
      : NonNullable<T> extends object
        ? string | FormErrors<NonNullable<T>>
        : string

export type FormErrors<T> = {
    [K in keyof T]?: FieldErrorValue<T[K]>
}

export type FormErrorState<T> = {
    fieldErrors: FormErrors<T>
    formError: string | null
}

export function childErrors<T extends object>(
    value: string | FormErrors<T> | undefined
): FormErrors<T> {
    return isObject(value) ? value : {}
}

export function childErrorMessage(value: unknown): string | null {
    return typeof value === "string" ? value : null
}

export function clearFormErrorPath<T>(
    errors: FormErrors<T>,
    path: readonly PropertyKey[]
): FormErrors<T> {
    const next = structuredClone(errors) as Record<PropertyKey, unknown>
    const parents: Array<{ container: ErrorContainer; key: PropertyKey }> = []
    let current: ErrorContainer = next

    for (let index = 0; index < path.length; index += 1) {
        const key = path[index]!

        if (index === path.length - 1) {
            removeKey(current, key)
            pruneEmptyParents(parents)
            return next as FormErrors<T>
        }

        const child = readKey(current, key)
        if (!isContainer(child)) {
            removeKey(current, key)
            pruneEmptyParents(parents)
            return next as FormErrors<T>
        }

        parents.push({ container: current, key })
        current = child
    }

    return next as FormErrors<T>
}

export function removeFormErrorArrayItem<T, K extends keyof T>(
    errors: FormErrors<T>,
    key: K,
    index: number
): FormErrors<T> {
    const next = structuredClone(errors) as Record<PropertyKey, unknown>
    const value = next[key]

    if (!Array.isArray(value)) {
        delete next[key]
        return next as FormErrors<T>
    }

    value.splice(index, 1)
    if (!value.some(Boolean)) delete next[key]
    return next as FormErrors<T>
}

type ErrorContainer = Record<PropertyKey, unknown> | unknown[]

function pruneEmptyParents(
    parents: Array<{ container: ErrorContainer; key: PropertyKey }>
) {
    for (let index = parents.length - 1; index >= 0; index -= 1) {
        const { container, key } = parents[index]!
        const child = readKey(container, key)
        if (!isEmptyContainer(child)) return
        removeKey(container, key)
    }
}

function readKey(value: ErrorContainer, key: PropertyKey) {
    if (Array.isArray(value)) {
        return typeof key === "number" ? value[key] : undefined
    }
    return value[key]
}

function removeKey(value: ErrorContainer, key: PropertyKey) {
    if (Array.isArray(value)) {
        if (typeof key === "number") value[key] = null
        return
    }
    delete value[key]
}

function isContainer(value: unknown): value is ErrorContainer {
    return Boolean(value) && typeof value === "object"
}

function isEmptyContainer(value: unknown) {
    if (Array.isArray(value)) return !value.some(Boolean)
    return isContainer(value) && Object.keys(value).length === 0
}

function isObject(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}
