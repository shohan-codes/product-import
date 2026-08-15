import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FailedRecordRetryStatus, ImportJobStatus } from '../database/database.js';
import { Type } from 'class-transformer';
import { IsInt, IsObject, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class ColumnMappings {
    @ApiPropertyOptional({ type: String, nullable: true, example: 'product_name' })
    productName?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, example: 'sku' })
    sku?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, example: 'description' })
    description?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, example: 'unit_price' })
    price?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, example: 'stock_quantity' })
    stockQuantity?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, example: 'category' })
    category?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, example: 'brand' })
    brand?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, example: 'status' })
    status?: string | null;
}

export class PreviewImportRequest {
    @ApiProperty({ example: 'products.csv' })
    @IsString() @MaxLength(255) fileName!: string;

    @ApiProperty({ description: 'UTF-8 CSV content' })
    @IsString() csv!: string;

    @ApiPropertyOptional({ type: ColumnMappings })
    @IsOptional() @IsObject() mappings?: ColumnMappings;
}

export class StartImportRequest extends PreviewImportRequest {
    @ApiPropertyOptional({ deprecated: true, description: 'Compatibility only; the server validates the actual CSV byte length.' })
    @IsOptional() @Type(() => Number) @IsInt() @Min(1) fileSize?: number;
}

export class ImportPreviewRowResponse {
    @ApiProperty() rowNumber!: number;
    @ApiProperty({
        type: 'object',
        additionalProperties: { type: 'string', nullable: true },
        example: { product_name: 'Keyboard', sku: 'KB-001', unit_price: '49.99' },
    })
    data!: Record<string, string | null>;
    @ApiProperty() valid!: boolean;
    @ApiProperty({ type: [String] }) errors!: string[];
}

export class ImportPreviewResponse {
    @ApiProperty({ type: [String] }) columns!: string[];
    @ApiProperty({
        type: 'object',
        additionalProperties: { type: 'string' },
        example: { product_name: 'Keyboard', sku: 'KB-001', unit_price: '49.99' },
    })
    samples!: Record<string, string>;
    @ApiProperty({ type: ColumnMappings }) suggestedMappings!: ColumnMappings;
    @ApiProperty({ type: [ImportPreviewRowResponse] }) rows!: ImportPreviewRowResponse[];
    @ApiProperty() totalRecords!: number;
    @ApiProperty() validRecords!: number;
    @ApiProperty() invalidRecords!: number;
    @ApiProperty({ type: [String] }) mappedFields!: string[];
}

export class ImportJobResponse {
    @ApiProperty() id!: string;
    @ApiProperty() fileName!: string;
    @ApiProperty({ enum: ImportJobStatus }) status!: ImportJobStatus;
    @ApiProperty() totalRecords!: number;
    @ApiProperty() processedRecords!: number;
    @ApiProperty() successfulRecords!: number;
    @ApiProperty() failedRecords!: number;
    @ApiProperty() remainingRecords!: number;
    @ApiProperty() progressPercentage!: number;
    @ApiProperty({ type: ColumnMappings }) columnMappings!: ColumnMappings;
    @ApiProperty() createdAt!: string;
    @ApiProperty({ type: String, nullable: true }) startedAt!: string | null;
    @ApiProperty({ type: String, nullable: true }) completedAt!: string | null;
    @ApiProperty() updatedAt!: string;
    @ApiProperty({ type: String, nullable: true }) generalFailureMessage!: string | null;
    @ApiProperty({ type: String, nullable: true }) startedBy!: string | null;
}

export class ImportHistoryQuery {
    @ApiPropertyOptional({ type: Number, minimum: 1, default: 1 })
    @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;

    @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100, default: 20 })
    @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize = 20;
}


export class ImportHistoryResponse {
    @ApiProperty({ type: [ImportJobResponse] }) items!: ImportJobResponse[];
    @ApiProperty() page!: number;
    @ApiProperty() pageSize!: number;
    @ApiProperty() total!: number;
    @ApiProperty() totalPages!: number;
}


export class FailedRecordResponse {
    @ApiProperty() id!: string;
    @ApiProperty() csvRowNumber!: number;
    @ApiProperty({
        type: 'object',
        additionalProperties: { type: 'string' },
        example: { product_name: 'Keyboard', sku: 'KB-001', unit_price: 'invalid' },
    })
    originalRowData!: Record<string, string>;
    @ApiProperty({
        type: 'object',
        additionalProperties: { type: 'string', nullable: true },
        example: { productName: 'Keyboard', sku: 'KB-001', price: 'invalid' },
    })
    mappedProductData!: Record<string, string | null>;
    @ApiProperty() errorCode!: string;
    @ApiProperty() errorMessage!: string;
    @ApiProperty({ enum: FailedRecordRetryStatus }) retryStatus!: FailedRecordRetryStatus;
    @ApiProperty() retryCount!: number;
    @ApiProperty() createdAt!: string;
    @ApiProperty({ type: String, nullable: true }) lastRetryAt!: string | null;
}

export class FailedRecordListResponse {
    @ApiProperty({ type: [FailedRecordResponse] }) items!: FailedRecordResponse[];
    @ApiProperty() page!: number;
    @ApiProperty() pageSize!: number;
    @ApiProperty() total!: number;
    @ApiProperty() totalPages!: number;
}
