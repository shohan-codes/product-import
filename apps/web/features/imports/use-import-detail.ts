"use client"

import { useState } from "react"
import {
  FailedRecordListResponseExample,
  downloadImportFailures,
  useImportFailuresQuery,
  useRetryAllImportsMutation,
  useRetryImportMutation,
  type FailedRecordResponse,
} from "./api"
import { isTerminalImport } from "./import-status"
import { useImportProgress } from "./use-import-progress"

export function useImportDetail(id: string) {
  const [page, setPage] = useState(1)
  const progress = useImportProgress(id)
  const failures = useImportFailuresQuery(
    id,
    { page, pageSize: 50 },
    {
      query: {
        enabled: Boolean(progress.data),
        placeholderData: FailedRecordListResponseExample,
        refetchInterval:
          progress.data && !isTerminalImport(progress.data.status) ? 5000 : false,
      },
    },
  )

  const refresh = async () => {
    await Promise.all([progress.refetch(), failures.refetch()])
  }

  const retryAll = useRetryAllImportsMutation({
    mutation: { onSuccess: refresh },
  })
  const retryOne = useRetryImportMutation({
    mutation: { onSuccess: refresh },
  })

  return {
    job: progress.data,
    progress,
    failures,
    page,
    setPage,
    retryAll,
    retryOne,
    downloadFailures: () => downloadImportFailures(id),
    retryAllFailures: () => retryAll.mutate({ id }),
    retryFailure: (failedRecordId: string) =>
      retryOne.mutate({ id, failedRecordId }),
  }
}

export function canRetryFailure(record: FailedRecordResponse) {
  return !["SUCCEEDED", "QUEUED", "PROCESSING"].includes(record.retryStatus)
}
