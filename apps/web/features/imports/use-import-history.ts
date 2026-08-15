"use client"

import { useState } from "react"
import { ImportHistoryResponseExample, useImportHistoryQuery } from "./api"

export function useImportHistory() {
  const [page, setPage] = useState(1)
  const query = useImportHistoryQuery(
    { page, pageSize: 20 },
    {
      query: {
        placeholderData: { ...ImportHistoryResponseExample, items: new Array(10).fill(ImportHistoryResponseExample.items[0]).map((v, i) => ({ ...v, id: i + 1 })) },
        staleTime: 0,
      },
    },
  )

  return { query, page, setPage }
}
