"use client"

import { Box } from "@workspace/react/components/custom/box"
import { Badge } from "@workspace/react/components/shadcn/badge"
import { Input } from "@workspace/react/components/shadcn/input"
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
import { Page } from "@/components/page"
import { TablePagination } from "@/components/table-pagination"
import { ImportDialog } from "@/features/imports/import-dialog"
import type { ProductResponse, ProductResponseStatus } from "@/features/products/api"
import { useProductsList } from "@/features/products/use-products-list"
import { formatDate } from "@/lib/format"

export default function ProductsPage() {
  const products = useProductsList()
  const { query } = products

  return (
    <Page>
      <Page.Header
        className="items-end"
        title="Products"
        description="Manage imported products and start CSV imports."
        actions={<ImportDialog onCompleted={() => void query.refetch()} />}
      />

      <ProductFilters
        search={products.search}
        status={products.status}
        onSearchChange={products.setSearch}
        onStatusChange={products.setStatus}
      />

      <Box
        query={query}
        className="overflow-hidden rounded-2xl border bg-card"
        emptyTitle="No products found"
        emptyDescription="Try changing the search or status filter, or import a CSV."
      >
        <ProductsTable products={query.data?.items ?? []} />
      </Box>

      {query.data && !query.isPlaceholderData && (
        <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
          <span>{query.data.total} products</span>
          <TablePagination
            className="mx-0 w-auto"
            page={query.data.page}
            totalPages={query.data.totalPages}
            onPageChange={products.setPage}
          />
        </div>
      )}
    </Page>
  )
}

function ProductFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: {
  search: string
  status: "" | ProductResponseStatus
  onSearchChange: (value: string) => void
  onStatusChange: (value: "" | ProductResponseStatus) => void
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <Input
        className="max-w-sm"
        placeholder="Search name, SKU, or category"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />
      <NativeSelect
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as "" | ProductResponseStatus)
        }
      >
        <NativeSelectOption value="">All statuses</NativeSelectOption>
        <NativeSelectOption value="ACTIVE">Active</NativeSelectOption>
        <NativeSelectOption value="DRAFT">Draft</NativeSelectOption>
        <NativeSelectOption value="ARCHIVED">Archived</NativeSelectOption>
      </NativeSelect>
    </div>
  )
}

function ProductsTable({ products }: { products: ProductResponse[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product name</TableHead>
          <TableHead>SKU</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Stock</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id}>
            <TableCell className="font-medium">
              <Box.span>{product.name}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{product.sku}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{product.price}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{product.stockQuantity}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{product.category ?? "—"}</Box.span>
            </TableCell>
            <TableCell>
              <Box.span asChild>
                <Badge variant="secondary">{product.status}</Badge>
              </Box.span>
            </TableCell>
            <TableCell>
              <Box.span>{formatDate(product.createdAt)}</Box.span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
