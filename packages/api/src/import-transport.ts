import { apiRequest } from "./fetcher"
import type { ImportJobResponse } from "./modules/api.schemas"
import {
    getImportsDownloadFailuresUrl,
    getImportsEventsUrl,
} from "./modules/imports"

export type ImportEventHandler = (
    type: string,
    data: ImportJobResponse | unknown,
) => void

export async function streamImportEvents(
    jobId: string,
    onEvent: ImportEventHandler,
    signal: AbortSignal,
): Promise<void> {
    const response = await apiRequest(getImportsEventsUrl(jobId), {
        headers: { Accept: "text/event-stream" },
        signal,
    })

    if (!response.ok || !response.body) {
        throw new Error("Live progress connection failed")
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ""

    while (true) {
        const { done, value } = await reader.read()
        if (done) return

        buffer += decoder.decode(value, { stream: true }).replaceAll("\r\n", "\n")

        let cut = buffer.indexOf("\n\n")
        while (cut >= 0) {
            const block = buffer.slice(0, cut)
            buffer = buffer.slice(cut + 2)
            cut = buffer.indexOf("\n\n")

            if (!block || block.startsWith(":")) continue

            let type = "message"
            const data: string[] = []

            for (const line of block.split("\n")) {
                if (line.startsWith("event:")) type = line.slice(6).trim()
                if (line.startsWith("data:")) data.push(line.slice(5).trim())
            }

            if (!data.length) continue

            try {
                onEvent(type, JSON.parse(data.join("\n")))
            } catch {
                // Ignore malformed SSE frames; the progress API resyncs stored state.
            }
        }
    }
}

export async function downloadImportFailures(jobId: string): Promise<void> {
    const response = await apiRequest(getImportsDownloadFailuresUrl(jobId), {
        headers: { Accept: "text/csv" },
    })

    if (!response.ok) throw new Error("Download failed")

    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `import-${jobId}-failures.csv`
    anchor.click()
    URL.revokeObjectURL(url)
}
