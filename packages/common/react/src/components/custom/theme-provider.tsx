"use client"

import * as React from "react"
import {
    ThemeProvider as NextThemesProvider,
    useTheme,
} from "next-themes"

export type ThemeProviderProps = React.ComponentProps<typeof NextThemesProvider> & {
    toggleHotkey?: string | false
}

export function ThemeProvider({
    children,
    toggleHotkey = false,
    ...props
}: ThemeProviderProps) {
    return (
        <NextThemesProvider {...props}>
            {toggleHotkey ? <ThemeToggleHotkey hotkey={toggleHotkey} /> : null}
            {children}
        </NextThemesProvider>
    )
}

function ThemeToggleHotkey({ hotkey }: { hotkey: string }) {
    const { resolvedTheme, setTheme } = useTheme()
    const normalizedHotkey = hotkey.toLowerCase()

    React.useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            const key = event.key?.toLowerCase()

            if (
                !key ||
                event.defaultPrevented ||
                event.repeat ||
                event.metaKey ||
                event.ctrlKey ||
                event.altKey ||
                key !== normalizedHotkey ||
                isTypingTarget(event.target)
            ) {
                return
            }

            setTheme(resolvedTheme === "dark" ? "light" : "dark")
        }

        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [normalizedHotkey, resolvedTheme, setTheme])

    return null
}

function isTypingTarget(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false

    return (
        target.isContentEditable ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT"
    )
}
