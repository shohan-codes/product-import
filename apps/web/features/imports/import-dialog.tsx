"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { RiDeleteBinLine, RiFileUploadLine } from "@remixicon/react"
import { Alert, AlertDescription } from "@workspace/react/components/shadcn/alert"
import { Badge } from "@workspace/react/components/shadcn/badge"
import { Button } from "@workspace/react/components/shadcn/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/react/components/shadcn/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/react/components/shadcn/dialog"
import {
  NativeSelect,
  NativeSelectOption,
} from "@workspace/react/components/shadcn/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/react/components/shadcn/table"
import { Stat, StatGrid } from "@/components/stat-grid"
import { formatBytes } from "@/lib/format"
import type {
  ColumnMappings,
  ImportJobResponse,
  ImportPreviewResponse,
} from "./api"
import { ImportProgressSummary } from "./import-progress-summary"
import { isTerminalImport } from "./import-status"
import { useImportDialogController } from "./use-import-dialog"
import { useImportProgress } from "./use-import-progress"

const mappingFields: [keyof ColumnMappings, string, boolean][] = [
  ["productName", "Product name", true],
  ["sku", "SKU", true],
  ["description", "Description", false],
  ["price", "Price", true],
  ["stockQuantity", "Stock quantity", false],
  ["category", "Category", false],
  ["brand", "Brand", false],
  ["status", "Status", false],
]

const steps = [
  "Browse File",
  "Map Columns",
  "Preview Data",
  "Submit Import",
  "Import Progress",
]

export function ImportDialog({ onCompleted }: { onCompleted?: () => void }) {
  const controller = useImportDialogController()
  return <ImportDialogView controller={controller} onCompleted={onCompleted} />
}

function ImportDialogView({
  controller,
  onCompleted,
}: {
  controller: ReturnType<typeof useImportDialogController>
  onCompleted?: () => void
}) {
  return (
    <Dialog open={controller.open} onOpenChange={controller.setOpen}>
      <DialogTrigger asChild>
        <Button>
          <RiFileUploadLine />
          Import Products
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>Import products from CSV</DialogTitle>
          <DialogDescription>
            The import runs in the background after submission. You can close this
            dialog at any time.
          </DialogDescription>
        </DialogHeader>

        <ImportSteps currentStep={controller.step} />

        {controller.error && (
          <Alert variant="destructive">
            <AlertDescription>{controller.error}</AlertDescription>
          </Alert>
        )}

        <ImportStepContent controller={controller} onCompleted={onCompleted} />
        <ImportDialogFooter controller={controller} />
      </DialogContent>
    </Dialog>
  )
}

function ImportSteps({ currentStep }: { currentStep: number }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {steps.map((label, index) => (
        <div key={label} className="min-w-0">
          <div
            className={`h-1 rounded-full ${index <= currentStep ? "bg-primary" : "bg-muted"}`}
          />
          <p
            className={`mt-2 truncate text-xs ${
              index === currentStep ? "font-medium" : "text-muted-foreground"
            }`}
          >
            {index + 1}. {label}
          </p>
        </div>
      ))}
    </div>
  )
}

function ImportStepContent({
  controller,
  onCompleted,
}: {
  controller: ReturnType<typeof useImportDialogController>
  onCompleted?: () => void
}) {
  const { step, file, preview, mappings, job } = controller

  if (step === 0) {
    return (
      <BrowseStep
        file={file}
        busy={controller.busy}
        onChoose={controller.chooseFile}
        onRemove={controller.removeFile}
      />
    )
  }
  if (step === 1 && preview) {
    return (
      <MappingStep
        preview={preview}
        mappings={mappings}
        onMappingChange={controller.updateMapping}
      />
    )
  }
  if (step === 2 && preview) return <PreviewStep preview={preview} />
  if (step === 3 && preview && file) {
    return <ConfirmStep file={file} preview={preview} mappings={mappings} />
  }
  if (step === 4 && job) {
    return <ProgressStep initial={job} onCompleted={onCompleted} />
  }

  return null
}

function ImportDialogFooter({
  controller,
}: {
  controller: ReturnType<typeof useImportDialogController>
}) {
  const { step, job, busy } = controller

  return (
    <DialogFooter>
      {step > 0 && step < 4 && (
        <Button variant="outline" onClick={controller.previous} disabled={busy}>
          Back
        </Button>
      )}
      {step < 4 && (
        <Button onClick={() => void controller.next()} disabled={busy}>
          {busy ? "Working…" : step === 3 ? "Start import" : "Continue"}
        </Button>
      )}
      {step === 4 && job && (
        <Button asChild>
          <Link href={`/imports/${job.id}`}>View import details</Link>
        </Button>
      )}
    </DialogFooter>
  )
}

function BrowseStep({
  file,
  busy,
  onChoose,
  onRemove,
}: {
  file: File | null
  busy: boolean
  onChoose: (file: File) => Promise<void>
  onRemove: () => void
}) {
  const input = useRef<HTMLInputElement>(null)

  return (
    <div className="space-y-4">
      <button
        type="button"
        className="grid min-h-56 w-full place-items-center rounded-2xl border border-dashed bg-muted/20 p-6 text-center hover:bg-muted/40"
        onClick={() => input.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          const nextFile = event.dataTransfer.files[0]
          if (nextFile) void onChoose(nextFile)
        }}
      >
        <div>
          <RiFileUploadLine className="mx-auto size-8" />
          <p className="mt-3 font-medium">
            Drag and drop your CSV file here, or click to browse files.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            CSV only · maximum 10 MB
          </p>
        </div>
      </button>

      <input
        ref={input}
        className="hidden"
        type="file"
        accept=".csv,text/csv"
        disabled={busy}
        onChange={(event) => {
          const nextFile = event.target.files?.[0]
          if (nextFile) void onChoose(nextFile)
        }}
      />

      {file && (
        <div className="flex items-center justify-between rounded-xl border p-3">
          <div>
            <p className="font-medium">{file.name}</p>
            <p className="text-sm text-muted-foreground">
              {formatBytes(file.size)}
            </p>
          </div>
          <Button size="icon" variant="ghost" onClick={onRemove}>
            <RiDeleteBinLine />
            <span className="sr-only">Remove file</span>
          </Button>
        </div>
      )}
    </div>
  )
}

function MappingStep({
  preview,
  mappings,
  onMappingChange,
}: {
  preview: ImportPreviewResponse
  mappings: ColumnMappings
  onMappingChange: (key: keyof ColumnMappings, value: string | null) => void
}) {
  return (
    <div className="space-y-3">
      {mappingFields.map(([key, label, required]) => (
        <MappingField
          key={key}
          fieldKey={key}
          label={label}
          required={required}
          preview={preview}
          mappings={mappings}
          onChange={onMappingChange}
        />
      ))}
    </div>
  )
}

function MappingField({
  fieldKey,
  label,
  required,
  preview,
  mappings,
  onChange,
}: {
  fieldKey: keyof ColumnMappings
  label: string
  required: boolean
  preview: ImportPreviewResponse
  mappings: ColumnMappings
  onChange: (key: keyof ColumnMappings, value: string | null) => void
}) {
  const selectedByOtherFields = new Set(
    Object.entries(mappings)
      .filter(([key, value]) => key !== fieldKey && value)
      .map(([, value]) => value),
  )
  const selectedColumn = mappings[fieldKey]

  return (
    <div className="grid gap-3 rounded-xl border p-3 md:grid-cols-[1fr_1fr_1fr] md:items-center">
      <div>
        <p className="font-medium">
          {label} {required && <span className="text-destructive">*</span>}
        </p>
        <p className="text-xs text-muted-foreground">
          {required ? "Required" : "Optional"}
        </p>
      </div>
      <NativeSelect
        className="w-full"
        value={selectedColumn ?? ""}
        onChange={(event) => onChange(fieldKey, event.target.value || null)}
      >
        <NativeSelectOption value="">Not mapped</NativeSelectOption>
        {preview.columns.map((column) => (
          <NativeSelectOption
            key={column}
            value={column}
            disabled={selectedByOtherFields.has(column)}
          >
            {column}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <p className="truncate text-sm text-muted-foreground">
        Sample: {selectedColumn ? preview.samples[selectedColumn] || "—" : "—"}
      </p>
    </div>
  )
}

function PreviewStep({ preview }: { preview: ImportPreviewResponse }) {
  return (
    <div className="space-y-4">
      <StatGrid className="grid-cols-3 md:grid-cols-3">
        <Stat label="Total records" value={preview.totalRecords} />
        <Stat label="Valid" value={preview.validRecords} />
        <Stat label="Invalid" value={preview.invalidRecords} />
      </StatGrid>
      <div className="rounded-xl border">
        <PreviewTable preview={preview} />
      </div>
      <p className="text-sm text-muted-foreground">
        Showing up to the first 20 rows. Invalid rows do not block the import.
      </p>
    </div>
  )
}

function PreviewTable({ preview }: { preview: ImportPreviewResponse }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Row</TableHead>
          <TableHead>Product</TableHead>
          <TableHead>SKU</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Stock</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Validation</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {preview.rows.map((row) => (
          <TableRow key={row.rowNumber}>
            <TableCell>{row.rowNumber}</TableCell>
            <TableCell>{row.data.productName || "—"}</TableCell>
            <TableCell>{row.data.sku || "—"}</TableCell>
            <TableCell>{row.data.price || "—"}</TableCell>
            <TableCell>{row.data.stockQuantity || "0"}</TableCell>
            <TableCell>{row.data.category || "—"}</TableCell>
            <TableCell>{row.data.status || "ACTIVE"}</TableCell>
            <TableCell>
              {row.valid ? (
                <Badge variant="secondary">Valid</Badge>
              ) : (
                <span className="text-sm text-destructive">
                  {row.errors.join("; ")}
                </span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function ConfirmStep({
  file,
  preview,
  mappings,
}: {
  file: File
  preview: ImportPreviewResponse
  mappings: ColumnMappings
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <SummaryCard title="Import summary">
        <SummaryList
          items={[
            ["File", file.name],
            ["Records", preview.totalRecords],
            ["Valid", preview.validRecords],
            ["Invalid", preview.invalidRecords],
          ]}
        />
      </SummaryCard>
      <SummaryCard title="Column mappings">
        <SummaryList
          items={mappingFields
            .filter(([key]) => mappings[key])
            .map(
              ([key, label]) =>
                [label, mappings[key] ?? "—"] as [string, React.ReactNode],
            )}
        />
      </SummaryCard>
    </div>
  )
}

function SummaryCard({
  title,
  children,
}: React.PropsWithChildren<{ title: string }>) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function SummaryList({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 text-sm">
      {items.map(([label, value]) => (
        <div className="contents" key={label}>
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function ProgressStep({
  initial,
  onCompleted,
}: {
  initial: ImportJobResponse
  onCompleted?: () => void
}) {
  const query = useImportProgress(initial.id, initial)
  const job = query.data ?? initial
  const completed = isTerminalImport(job.status)
  const notified = useRef(false)

  useEffect(() => {
    if (!completed || notified.current) return
    notified.current = true
    onCompleted?.()
  }, [completed, onCompleted])

  return (
    <ImportProgressSummary job={job} successfulLabel="Imported">
      <p className="text-sm text-muted-foreground">
        The background job continues even if this dialog or browser tab is closed.
      </p>
    </ImportProgressSummary>
  )
}
