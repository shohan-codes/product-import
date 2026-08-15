type ApiFailureEnvelope = {
    success: false
    data: null
    message: string
    errors: unknown | null
}

type ApiSuccessEnvelope<TData> = {
    success: true
    data: TData
    message: string | null
    errors: never[]
}

export class ApiError extends Error {
    constructor(
        public readonly status: number,
        public readonly errors: unknown | null,
        message?: string | null,
    ) {
        super(message || "Request failed")
        this.name = "ApiError"
    }
}

let tokenGetter: (() => string | null) | null = null

export function configureAuthToken(getter: () => string | null): void {
    tokenGetter = getter
}

export function apiRequest(url: string, options: RequestInit = {}) {
    const token = tokenGetter?.()
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

    return fetch(`${apiUrl}${url}`, {
        ...options,
        headers: {
            Accept: "application/json",
            ...options.headers,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    })
}

export async function fetcher<TData>(
    url: string,
    options: RequestInit,
): Promise<TData> {
    const response = await apiRequest(url, options)
    const contentType = response.headers.get("content-type") ?? ""

    if (!contentType.includes("application/json")) {
        const text = await response.text()
        if (!response.ok) {
            throw new ApiError(response.status, null, text || response.statusText)
        }
        return text as TData
    }

    const payload = (await response.json()) as
        | ApiSuccessEnvelope<TData>
        | ApiFailureEnvelope

    if (!response.ok || !payload.success) {
        throw new ApiError(response.status, payload.errors, payload.message)
    }

    return payload.data
}

export default fetcher
export type ErrorType<TError = unknown> = ApiError & { cause?: TError }
