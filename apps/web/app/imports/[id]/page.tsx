"use client"

import { use } from "react"
import { Box } from "@workspace/react/components/custom/box"
import { Button } from "@workspace/react/components/shadcn/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@workspace/react/components/shadcn/collapsible"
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
import type { FailedRecordResponse } from "@/features/imports/api"
import { ImportProgressSummary } from "@/features/imports/import-progress-summary"
import { ImportStatusBadge } from "@/features/imports/import-status"
import {
  canRetryFailure,
  useImportDetail,
} from "@/features/imports/use-import-detail"
import { formatDateTime } from "@/lib/format"

type ImportDetail = ReturnType<typeof useImportDetail>
type LoadedImportDetail = Omit<ImportDetail, "job"> & {
  job: NonNullable<ImportDetail["job"]>
}

export default function ImportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const detail = useImportDetail(id)

  if (!detail.job) return null

  return <ImportDetailContent detail={{ ...detail, job: detail.job }} />
}

function ImportDetailContent({
  detail,
}: {
  detail: LoadedImportDetail
}) {
  const { job, failures } = detail

  return (
    <Box query={detail.progress}>
      <Page>
        <Page.Header>
          <Page.Heading>
            <Box.h1 className="text-2xl font-semibold">{job.fileName}</Box.h1>
            <Box.p className="mt-1 text-sm text-muted-foreground">
              Import job {job.id}
            </Box.p>
          </Page.Heading>
          <Page.Actions>
            <Box.span asChild>
              <ImportStatusBadge status={job.status} />
            </Box.span>
          </Page.Actions>
        </Page.Header>

        <section className="rounded-2xl border bg-card p-5">
          <ImportProgressSummary job={job} Value={Box.span}>
            <dl className="grid gap-2 text-sm md:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Started</dt>
                <dd>
                  <Box.span>{formatDateTime(job.startedAt)}</Box.span>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Completed</dt>
                <dd>
                  <Box.span>{formatDateTime(job.completedAt)}</Box.span>
                </dd>
              </div>
            </dl>
          </ImportProgressSummary>
        </section>

        <Page.Section>
          <Page.Header className="items-center">
            <Page.Heading>
              <h2 className="text-lg font-semibold">Failed records</h2>
              <p className="text-sm text-muted-foreground">
                Review row data, retry failures, or export unresolved failures.
              </p>
            </Page.Heading>
            <Page.Actions>
              <Button
                variant="outline"
                disabled={!failures.data?.total || failures.isPlaceholderData}
                onClick={() => void detail.downloadFailures()}
              >
                Download CSV
              </Button>
              <Button
                disabled={
                  !job.failedRecords ||
                  detail.retryAll.isPending ||
                  detail.progress.isPlaceholderData
                }
                onClick={detail.retryAllFailures}
              >
                Retry all failed
              </Button>
            </Page.Actions>
          </Page.Header>

          <Box
            query={failures}
            className="overflow-hidden rounded-2xl border bg-card"
            emptyTitle="No failed records"
            emptyDescription="Failed CSV rows will appear here when an import has partial failures."
          >
            <FailuresTable
              records={failures.data?.items ?? []}
              isStreaming={failures.isPlaceholderData}
              retryPending={detail.retryOne.isPending}
              onRetry={detail.retryFailure}
            />
          </Box>

          {failures.data && !failures.isPlaceholderData && (
            <TablePagination
              className="justify-end"
              page={failures.data.page}
              totalPages={failures.data.totalPages}
              onPageChange={detail.setPage}
            />
          )}
        </Page.Section>
      </Page>
    </Box>
  )
}

function FailuresTable({
  records,
  isStreaming,
  retryPending,
  onRetry,
}: {
  records: FailedRecordResponse[]
  isStreaming: boolean
  retryPending: boolean
  onRetry: (id: string) => void
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Row</TableHead>
          <TableHead>SKU</TableHead>
          <TableHead>Product</TableHead>
          <TableHead>Error</TableHead>
          <TableHead>Retry</TableHead>
          <TableHead>Original row</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {records.map((record) => (
          <TableRow key={record.id}>
            <TableCell>
              <Box.span>{record.csvRowNumber}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{record.mappedProductData.sku || "—"}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{record.mappedProductData.productName || "—"}</Box.span>
            </TableCell>
            <TableCell className="max-w-xs whitespace-normal text-destructive">
              <Box.span>{record.errorMessage}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>
                {record.retryStatus} · {record.retryCount}
              </Box.span>
            </TableCell>
            <TableCell>
              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="link"
                    size="sm"
                    className="h-auto px-0"
                    disabled={isStreaming}
                  >
                    View
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <pre className="mt-2 max-w-sm overflow-auto whitespace-pre-wrap text-xs">
                    {JSON.stringify(record.originalRowData, null, 2)}
                  </pre>
                </CollapsibleContent>
              </Collapsible>
            </TableCell>
            <TableCell>
              <Button
                size="sm"
                variant="outline"
                disabled={
                  isStreaming || !canRetryFailure(record) || retryPending
                }
                onClick={() => onRetry(record.id)}
              >
                Retry
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
