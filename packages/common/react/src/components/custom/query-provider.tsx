"use client"

import {
    QueryClient,
    QueryClientProvider,
    type QueryClientConfig,
} from "@tanstack/react-query"
import { useState, type ReactNode } from "react"

type QueryProviderProps = {
    children: ReactNode
    config?: QueryClientConfig
}

export function QueryProvider({ children, config }: QueryProviderProps) {
    const [queryClient] = useState(() => new QueryClient(config))

    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    )
}
