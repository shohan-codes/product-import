import { Badge } from "@workspace/react/components/shadcn/badge"
import type { ImportJobResponse } from "./api"

export const importStatusLabel = (status: string) =>
  status
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (character) => character.toUpperCase())

export const importStatusMessage = (job: ImportJobResponse) =>
  job.status === "PROCESSING"
    ? `Importing record ${job.processedRecords} of ${job.totalRecords}`
    : importStatusLabel(job.status)

export const isTerminalImport = (status: ImportJobResponse["status"]) =>
  ["COMPLETED", "COMPLETED_WITH_FAILURES", "FAILED", "CANCELLED"].includes(
    status,
  )

export function ImportStatusBadge({
  status,
}: {
  status: ImportJobResponse["status"]
}) {
  return (
    <Badge variant={status === "FAILED" ? "destructive" : "secondary"}>
      {importStatusLabel(status)}
    </Badge>
  )
}
