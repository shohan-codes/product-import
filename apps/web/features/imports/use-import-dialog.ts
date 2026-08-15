"use client"

import { useMemo, useState } from "react"
import {
  useImportPreviewMutation,
  useStartImportMutation,
  type ColumnMappings,
  type ImportJobResponse,
  type ImportPreviewResponse,
} from "./api"

const MAX_CSV_BYTES = 10 * 1024 * 1024

export function useImportDialogController() {
  const previewMutation = useImportPreviewMutation()
  const startMutation = useStartImportMutation()
  const [open, setOpenState] = useState(false)
  const [step, setStep] = useState(0)
  const [file, setFile] = useState<File | null>(null)
  const [csv, setCsv] = useState("")
  const [preview, setPreview] = useState<ImportPreviewResponse | null>(null)
  const [mappings, setMappings] = useState<ColumnMappings>({})
  const [job, setJob] = useState<ImportJobResponse | null>(null)
  const [error, setError] = useState("")

  const busy = previewMutation.isPending || startMutation.isPending
  const mappingValid = useMemo(() => {
    const required = [mappings.productName, mappings.sku, mappings.price]
    const selected = Object.values(mappings).filter(Boolean)
    return required.every(Boolean) && new Set(selected).size === selected.length
  }, [mappings])

  const reset = () => {
    setStep(0)
    setFile(null)
    setCsv("")
    setPreview(null)
    setMappings({})
    setJob(null)
    setError("")
    previewMutation.reset()
    startMutation.reset()
  }

  const setOpen = (nextOpen: boolean) => {
    setOpenState(nextOpen)
    if (!nextOpen) reset()
  }

  const chooseFile = async (nextFile: File) => {
    setError("")

    const validationError = validateCsv(nextFile)
    if (validationError) {
      setError(validationError)
      return
    }

    try {
      const text = await nextFile.text()
      const inspected = await previewMutation.mutateAsync({
        data: { fileName: nextFile.name, csv: text },
      })
      setFile(nextFile)
      setCsv(text)
      setPreview(inspected)
      setMappings(inspected.suggestedMappings)
    } catch (requestError) {
      setError(errorMessage(requestError))
    }
  }

  const removeFile = () => {
    setFile(null)
    setCsv("")
    setPreview(null)
    setMappings({})
  }

  const updateMapping = (key: keyof ColumnMappings, value: string | null) => {
    setMappings((current) => ({ ...current, [key]: value }))
  }

  const previous = () => setStep((current) => Math.max(0, current - 1))

  const next = async () => {
    setError("")

    if (step === 0) {
      if (!file) {
        setError("Choose a valid CSV file first.")
        return
      }
      setStep(1)
      return
    }

    if (step === 1) {
      if (!file || !mappingValid) {
        setError(
          "Map Product name, SKU and Price. Each CSV column can only be used once.",
        )
        return
      }

      try {
        const nextPreview = await previewMutation.mutateAsync({
          data: { fileName: file.name, csv, mappings },
        })
        setPreview(nextPreview)
        setStep(2)
      } catch (requestError) {
        setError(errorMessage(requestError))
      }
      return
    }

    if (step === 2) {
      setStep(3)
      return
    }

    if (step === 3 && file) {
      try {
        const started = await startMutation.mutateAsync({
          data: {
            fileName: file.name,
            fileSize: file.size,
            csv,
            mappings,
          },
        })
        setJob(started)
        setStep(4)
      } catch (requestError) {
        setError(errorMessage(requestError))
      }
    }
  }

  return {
    open,
    setOpen,
    step,
    file,
    preview,
    mappings,
    job,
    error,
    busy,
    chooseFile,
    removeFile,
    updateMapping,
    previous,
    next,
  }
}

function validateCsv(file: File) {
  if (!file.name.toLowerCase().endsWith(".csv")) {
    return "Only CSV files are supported."
  }
  if (!file.size) return "CSV file is empty."
  if (file.size > MAX_CSV_BYTES) return "CSV file must be 10 MB or smaller."
  return null
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Request failed"
}
