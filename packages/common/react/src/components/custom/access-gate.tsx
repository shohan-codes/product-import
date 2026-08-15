import type { ReactNode } from "react"

type AccessGateProps = {
    allowed: boolean
    children: ReactNode
    fallback?: ReactNode
}

export function AccessGate({ allowed, children, fallback = null }: AccessGateProps) {
    return allowed ? children : fallback
}
