import * as React from "react"
import {
    cva,
} from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "../../lib/utils"

export const cvaCreate = <E extends React.ElementType>(element: E) => {
    return  function <const T>(...args: CvaArgs<T>) {
        return createComponent(element, ...args)
    }
}

function createComponent<
    E extends React.ElementType,
    const T,
>(
    element: E,
    ...args: CvaArgs<T>
) {
    const styles = cva<T>(...args)

    type VariantPropsType = Parameters<typeof styles>[0]

    type Props =
        Omit<
            React.ComponentPropsWithoutRef<E>,
            keyof VariantPropsType | "className"
        >
        & VariantPropsType
        & {
            asChild?: boolean
            className?: string
        }

    const config = args[1] as CvaConfig | undefined

    const variantKeys = getVariantKeys(config)

    function Component({ asChild = false, className, ...props }: Props) {

        const { variants, elementProps } = splitVariantProps(props, variantKeys)
        const Comp = asChild ? Slot.Root : element

        return (
            <Comp
                {...elementProps}
                className={cn(styles(variants as VariantPropsType), className)}
            />
        )
    }

    Component.displayName = `CVA(${String(element)})`

    return Component
}

function getVariantKeys(config?: CvaConfig) {
    return Object.keys(config?.variants ?? {})
}

function splitVariantProps(
    props: Record<string, unknown>,
    variantKeys: string[],
) {
    const variants: Record<string, unknown> = {}
    const elementProps = { ...props }

    for (const key of variantKeys) {
        variants[key] = elementProps[key]
        delete elementProps[key]
    }

    return {
        variants,
        elementProps,
    }
}

type CvaArgs<T> = Parameters<typeof cva<T>>

type CvaConfig = {
    variants?: Record<string, Record<string, string>>
}
