"use client"

import { useState } from "react"
import {
  ProductListResponseExample,
  useProductListQuery,
  type ProductResponseStatus,
} from "./api"

export function useProductsList() {
  const [search, setSearchState] = useState("")
  const [status, setStatusState] = useState<"" | ProductResponseStatus>("")
  const [page, setPage] = useState(1)
  const query = useProductListQuery(
    {
      search: search || undefined,
      status: status || undefined,
      page,
      pageSize: 20,
    },
    {
      query: {
        placeholderData: {
          ...ProductListResponseExample,
          items: new Array(10).fill(ProductListResponseExample.items[0]).map((v, i) => ({ ...v, id: i + 1 }))
        }
      }
    },
  )

  const setSearch = (value: string) => {
    setSearchState(value)
    setPage(1)
  }

  const setStatus = (value: "" | ProductResponseStatus) => {
    setStatusState(value)
    setPage(1)
  }

  return {
    query,
    search,
    setSearch,
    status,
    setStatus,
    page,
    setPage,
  }
}
