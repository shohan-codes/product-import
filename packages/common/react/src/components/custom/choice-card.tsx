import type { ComponentType, ReactNode } from "react"

import { Button } from "../shadcn/button"
import { cn } from "../../lib/utils"

export type ChoiceCardProps = {
    selected: boolean
    onSelect: () => void
    title: string
    description?: string
    icon?: ComponentType<{ className?: string }>
    children?: ReactNode
    className?: string
}

export function ChoiceCard({
    selected,
    onSelect,
    title,
    description,
    icon: Icon,
    children,
    className,
}: ChoiceCardProps) {
    return (
        <Button
            type="button"
            variant="outline"
            onClick={onSelect}
            className={cn(
                "h-auto items-start justify-start rounded-2xl p-4 text-left whitespace-normal",
                selected &&
                    "border-primary bg-primary/5 ring-2 ring-primary/10",
                className
            )}
        >
            <span>
                {Icon ? <Icon className="mb-3 size-4" /> : null}
                <span className="block font-semibold">{title}</span>
                {description ? (
                    <span className="mt-1 block text-xs leading-5 font-normal text-muted-foreground">
                        {description}
                    </span>
                ) : null}
                {children}
            </span>
        </Button>
    )
}
