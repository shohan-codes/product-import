"use client"

import Link from "next/link"
import { Box } from "@workspace/react/components/custom/box"
import { Button } from "@workspace/react/components/shadcn/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/react/components/shadcn/table"
import { Page } from "@/components/page"
import { TablePagination } from "@/components/table-pagination"
import type { ImportJobResponse } from "@/features/imports/api"
import { ImportStatusBadge } from "@/features/imports/import-status"
import { useImportHistory } from "@/features/imports/use-import-history"
import { formatDateTime } from "@/lib/format"

export default function ImportsPage() {
  const history = useImportHistory()
  const { query } = history

  return (
    <Page>
      <Page.Header
        title="Import history"
        description="Previous product CSV imports and their latest stored state."
      />

      <Box
        query={query}
        className="overflow-hidden rounded-2xl border bg-card"
        emptyTitle="No imports yet"
        emptyDescription="Product CSV imports will appear here after they are started."
      >
        <ImportHistoryTable
          jobs={query.data?.items ?? []}
          isStreaming={query.isPlaceholderData}
        />
      </Box>

      {query.data && !query.isPlaceholderData && (
        <TablePagination
          className="justify-end"
          page={query.data.page}
          totalPages={query.data.totalPages}
          onPageChange={history.setPage}
        />
      )}
    </Page>
  )
}

function ImportHistoryTable({
  jobs,
  isStreaming,
}: {
  jobs: ImportJobResponse[]
  isStreaming: boolean
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>File</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Successful</TableHead>
          <TableHead>Failed</TableHead>
          <TableHead>Started</TableHead>
          <TableHead>Completed</TableHead>
          <TableHead>Started by</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {jobs.map((job) => (
          <TableRow key={job.id}>
            <TableCell className="font-medium">
              <Box.span>{job.fileName}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span asChild>
                <ImportStatusBadge status={job.status} />
              </Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{job.totalRecords}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{job.successfulRecords}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{job.failedRecords}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{formatDateTime(job.startedAt)}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{formatDateTime(job.completedAt)}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{job.startedBy ?? "—"}</Box.span>
            </TableCell>
            <TableCell>
              {isStreaming ? (
                <Button size="sm" variant="outline" disabled>
                  View
                </Button>
              ) : (
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/imports/${job.id}`}>View</Link>
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
