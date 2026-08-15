"use client"

import { RiErrorWarningLine, RiLoader4Line } from "@remixicon/react"

import { Button } from "../shadcn/button"
import { cn } from "../../lib/utils"

export function LoadingState({
    label = "Loading…",
    className,
}: {
    label?: string
    className?: string
}) {
    return (
        <div className={cn("grid min-h-80 place-items-center", className)}>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <RiLoader4Line className="size-4 animate-spin" />
                {label}
            </div>
        </div>
    )
}

export function RetryErrorState({
    title,
    message,
    onRetry,
    retryLabel = "Try again",
    className,
}: {
    title: string
    message: string
    onRetry: () => void
    retryLabel?: string
    className?: string
}) {
    return (
        <div className={cn("grid min-h-80 place-items-center", className)}>
            <div className="max-w-md text-center">
                <RiErrorWarningLine className="mx-auto size-8 text-destructive" />
                <h2 className="mt-3 font-semibold">{title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{message}</p>
                <Button className="mt-4" variant="outline" onClick={onRetry}>
                    {retryLabel}
                </Button>
            </div>
        </div>
    )
}
