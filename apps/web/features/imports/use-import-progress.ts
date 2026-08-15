"use client"

import { useEffect, useState } from "react"
import {
  ImportJobResponseExample,
  streamImportEvents,
  useImportQuery,
  type ImportJobResponse,
} from "./api"
import { isTerminalImport } from "./import-status"

export function useImportProgress(
  jobId: string | null,
  placeholderData?: ImportJobResponse,
) {
  const query = useImportQuery(jobId ?? "", {
    query: {
      enabled: Boolean(jobId),
      placeholderData: jobId
        ? { ...(placeholderData ?? ImportJobResponseExample), id: jobId }
        : undefined,
      refetchInterval: (state) =>
        state.state.data && isTerminalImport(state.state.data.status) ? false : 5000,
    },
  })
  const [liveJob, setLiveJob] = useState<ImportJobResponse | undefined>()

  useEffect(() => {
    if (query.data) setLiveJob(query.data)
  }, [query.data])

  useEffect(() => {
    if (
      !jobId ||
      isTerminalImport(liveJob?.status ?? query.data?.status ?? "PENDING")
    ) {
      return
    }

    const activeJobId = jobId
    let stopped = false
    const controller = new AbortController()

    async function run() {
      while (!stopped) {
        try {
          await streamImportEvents(
            activeJobId,
            (_, data) => {
              if (data && typeof data === "object" && "id" in data) {
                const job = data as ImportJobResponse
                setLiveJob(job)
                if (isTerminalImport(job.status)) controller.abort()
              }
            },
            controller.signal,
          )
        } catch {
          if (stopped || controller.signal.aborted) return
        }

        if (stopped || controller.signal.aborted) return
        const latest = await query.refetch()
        if (latest.data) setLiveJob(latest.data)
        await new Promise((resolve) => setTimeout(resolve, 1500))
      }
    }

    void run()
    return () => {
      stopped = true
      controller.abort()
    }
  }, [jobId, liveJob?.status, query.data?.status, query.refetch])

  return { ...query, data: liveJob ?? query.data }
}
