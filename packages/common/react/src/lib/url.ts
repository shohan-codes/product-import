export function resolveUrl(
    value: string | null | undefined,
    baseUrl: string
): string | null {
    if (!value) return null
    if (/^https?:\/\//i.test(value)) return value

    return `${baseUrl.replace(/\/$/, "")}${value.startsWith("/") ? value : `/${value}`}`
}
