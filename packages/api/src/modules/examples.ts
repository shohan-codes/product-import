/* eslint-disable */
/**
 * Auto-generated from Swagger/OpenAPI examples.
 * Do not edit manually.
 */

import type * as Models from "./api.schemas"

export const ProductResponseExample = {
    id: "example",
    name: "example",
    sku: "example",
    price: "example",
    stockQuantity: 0,
    category: null,
    brand: null,
    status: "ACTIVE",
    createdAt: "example",
} satisfies Models.ProductResponse

export const ProductListResponseExample = {
    items: [
        {
            id: "example",
            name: "example",
            sku: "example",
            price: "example",
            stockQuantity: 0,
            category: null,
            brand: null,
            status: "ACTIVE",
            createdAt: "example",
        },
    ],
    page: 0,
    pageSize: 0,
    total: 0,
    totalPages: 0,
} satisfies Models.ProductListResponse

export const ColumnMappingsExample = {
    productName: "product_name",
    sku: "sku",
    description: "description",
    price: "unit_price",
    stockQuantity: "stock_quantity",
    category: "category",
    brand: "brand",
    status: "status",
} satisfies Models.ColumnMappings

export const ImportPreviewRowResponseExample = {
    rowNumber: 0,
    data: {
        product_name: "Keyboard",
        sku: "KB-001",
        unit_price: "49.99",
    },
    valid: false,
    errors: ["example"],
} satisfies Models.ImportPreviewRowResponse

export const ImportPreviewResponseExample = {
    columns: ["example"],
    samples: {
        product_name: "Keyboard",
        sku: "KB-001",
        unit_price: "49.99",
    },
    suggestedMappings: {
        productName: "product_name",
        sku: "sku",
        description: "description",
        price: "unit_price",
        stockQuantity: "stock_quantity",
        category: "category",
        brand: "brand",
        status: "status",
    },
    rows: [
        {
            rowNumber: 0,
            data: {
                product_name: "Keyboard",
                sku: "KB-001",
                unit_price: "49.99",
            },
            valid: false,
            errors: ["example"],
        },
    ],
    totalRecords: 0,
    validRecords: 0,
    invalidRecords: 0,
    mappedFields: ["example"],
} satisfies Models.ImportPreviewResponse

export const PreviewImportRequestExample = {
    fileName: "products.csv",
    csv: "example",
    mappings: {
        productName: "product_name",
        sku: "sku",
        description: "description",
        price: "unit_price",
        stockQuantity: "stock_quantity",
        category: "category",
        brand: "brand",
        status: "status",
    },
} satisfies Models.PreviewImportRequest

export const ImportJobResponseExample = {
    id: "example",
    fileName: "example",
    status: "PENDING",
    totalRecords: 0,
    processedRecords: 0,
    successfulRecords: 0,
    failedRecords: 0,
    remainingRecords: 0,
    progressPercentage: 0,
    columnMappings: {
        productName: "product_name",
        sku: "sku",
        description: "description",
        price: "unit_price",
        stockQuantity: "stock_quantity",
        category: "category",
        brand: "brand",
        status: "status",
    },
    createdAt: "example",
    startedAt: null,
    completedAt: null,
    updatedAt: "example",
    generalFailureMessage: null,
    startedBy: null,
} satisfies Models.ImportJobResponse

export const StartImportRequestExample = {
    fileName: "products.csv",
    csv: "example",
    mappings: {
        productName: "product_name",
        sku: "sku",
        description: "description",
        price: "unit_price",
        stockQuantity: "stock_quantity",
        category: "category",
        brand: "brand",
        status: "status",
    },
    fileSize: 0,
} satisfies Models.StartImportRequest

export const ImportHistoryResponseExample = {
    items: [
        {
            id: "example",
            fileName: "example",
            status: "PENDING",
            totalRecords: 0,
            processedRecords: 0,
            successfulRecords: 0,
            failedRecords: 0,
            remainingRecords: 0,
            progressPercentage: 0,
            columnMappings: {
                productName: "product_name",
                sku: "sku",
                description: "description",
                price: "unit_price",
                stockQuantity: "stock_quantity",
                category: "category",
                brand: "brand",
                status: "status",
            },
            createdAt: "example",
            startedAt: null,
            completedAt: null,
            updatedAt: "example",
            generalFailureMessage: null,
            startedBy: null,
        },
    ],
    page: 0,
    pageSize: 0,
    total: 0,
    totalPages: 0,
} satisfies Models.ImportHistoryResponse

export const FailedRecordResponseExample = {
    id: "example",
    csvRowNumber: 0,
    originalRowData: {
        product_name: "Keyboard",
        sku: "KB-001",
        unit_price: "invalid",
    },
    mappedProductData: {
        productName: "Keyboard",
        sku: "KB-001",
        price: "invalid",
    },
    errorCode: "example",
    errorMessage: "example",
    retryStatus: "NOT_RETRIED",
    retryCount: 0,
    createdAt: "example",
    lastRetryAt: null,
} satisfies Models.FailedRecordResponse

export const FailedRecordListResponseExample = {
    items: [
        {
            id: "example",
            csvRowNumber: 0,
            originalRowData: {
                product_name: "Keyboard",
                sku: "KB-001",
                unit_price: "invalid",
            },
            mappedProductData: {
                productName: "Keyboard",
                sku: "KB-001",
                price: "invalid",
            },
            errorCode: "example",
            errorMessage: "example",
            retryStatus: "NOT_RETRIED",
            retryCount: 0,
            createdAt: "example",
            lastRetryAt: null,
        },
    ],
    page: 0,
    pageSize: 0,
    total: 0,
    totalPages: 0,
} satisfies Models.FailedRecordListResponse
