export function parseDelimitedValues(value: string, delimiter = ",") {
    return value
        .split(delimiter)
        .map((item) => item.trim())
        .filter(Boolean)
}

export function slugify(value: string, maxLength?: number) {
    const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")

    return maxLength === undefined ? slug : slug.slice(0, maxLength)
}
