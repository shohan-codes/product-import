export const formatDateTime = (value?: string | null) =>
  value ? new Date(value).toLocaleString() : "—"

export const formatDate = (value: string) => new Date(value).toLocaleDateString()

export const formatBytes = (bytes: number) =>
  bytes < 1024
    ? `${bytes} B`
    : bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / 1024 / 1024).toFixed(1)} MB`
