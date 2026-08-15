"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export function useHydratedFormState<TData, TValues>(
    data: TData | undefined,
    initialValues: TValues,
    fromData: (data: TData) => TValues
) {
    const [values, setValues] = useState<TValues>(initialValues)
    const initialized = useRef(false)

    useEffect(() => {
        if (!data || initialized.current) return
        setValues(fromData(data))
        initialized.current = true
    }, [data, fromData])

    const setValue = useCallback(
        <K extends keyof TValues>(key: K, value: TValues[K]) => {
            setValues((current) => ({ ...current, [key]: value }))
        },
        []
    )

    return { values, setValue, setValues }
}
