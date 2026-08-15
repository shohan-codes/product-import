"use client"

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@workspace/react/components/shadcn/pagination"

export function TablePagination({
  page,
  totalPages,
  onPageChange,
  className,
}: {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  className?: string
}) {
  if (totalPages <= 1) return null

  const previousDisabled = page <= 1
  const nextDisabled = page >= totalPages

  return (
    <Pagination className={className}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            aria-disabled={previousDisabled}
            tabIndex={previousDisabled ? -1 : undefined}
            className={previousDisabled ? "pointer-events-none opacity-50" : undefined}
            onClick={(event) => {
              event.preventDefault()
              if (!previousDisabled) onPageChange(page - 1)
            }}
          />
        </PaginationItem>
        <PaginationItem>
          <span className="px-2">
            Page {page} of {totalPages}
          </span>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            href="#"
            aria-disabled={nextDisabled}
            tabIndex={nextDisabled ? -1 : undefined}
            className={nextDisabled ? "pointer-events-none opacity-50" : undefined}
            onClick={(event) => {
              event.preventDefault()
              if (!nextDisabled) onPageChange(page + 1)
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
