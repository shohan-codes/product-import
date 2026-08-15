import type { ReactNode } from "react"

import { cn } from "../../lib/utils"

export function ErrorMessage({
    children,
    className,
}: {
    children: ReactNode
    className?: string
}) {
    return (
        <p
            role="alert"
            className={cn(
                "rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive",
                className
            )}
        >
            {children}
        </p>
    )
}
