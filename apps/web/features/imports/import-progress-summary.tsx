import type { ElementType } from "react"
import { Alert, AlertDescription } from "@workspace/react/components/shadcn/alert"
import { Progress } from "@workspace/react/components/shadcn/progress"
import { Stat, StatGrid } from "@/components/stat-grid"
import type { ImportJobResponse } from "./api"
import { importStatusMessage } from "./import-status"

export function ImportProgressSummary({
  job,
  successfulLabel = "Successful",
  Value = "span",
  children,
}: React.PropsWithChildren<{
  job: ImportJobResponse
  successfulLabel?: string
  Value?: ElementType
}>) {
  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 flex justify-between text-sm">
          <Value>{importStatusMessage(job)}</Value>
          <Value>{job.progressPercentage}%</Value>
        </div>
        <Progress value={job.progressPercentage} />
      </div>

      <StatGrid>
        <Stat
          label="Processed"
          value={<Value>{`${job.processedRecords}/${job.totalRecords}`}</Value>}
        />
        <Stat label={successfulLabel} value={<Value>{job.successfulRecords}</Value>} />
        <Stat label="Failed" value={<Value>{job.failedRecords}</Value>} />
        <Stat label="Remaining" value={<Value>{job.remainingRecords}</Value>} />
      </StatGrid>

      {job.generalFailureMessage && (
        <Alert variant="destructive">
          <AlertDescription>
            <Value>{job.generalFailureMessage}</Value>
          </AlertDescription>
        </Alert>
      )}

      {children}
    </div>
  )
}
