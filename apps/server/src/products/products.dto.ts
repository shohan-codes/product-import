import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductStatus } from '../database/database.js';
import { IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ProductListQuery {
    @ApiPropertyOptional({ example: 'keyboard' })
    @IsOptional() @IsString() @MaxLength(120) search?: string;

    @ApiPropertyOptional({ enum: ProductStatus })
    @IsOptional() @IsEnum(ProductStatus) status?: ProductStatus;

    @ApiPropertyOptional({ type: Number, minimum: 1, default: 1 })
    @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;

    @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100, default: 20 })
    @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize = 20;
}


export class ProductResponse {
    @ApiProperty() id!: string;
    @ApiProperty() name!: string;
    @ApiProperty() sku!: string;
    @ApiProperty() price!: string;
    @ApiProperty() stockQuantity!: number;
    @ApiProperty({ type: String, nullable: true }) category!: string | null;
    @ApiProperty({ type: String, nullable: true }) brand!: string | null;
    @ApiProperty({ enum: ProductStatus }) status!: ProductStatus;
    @ApiProperty() createdAt!: string;
}

export class ProductListResponse {
    @ApiProperty({ type: [ProductResponse] }) items!: ProductResponse[];
    @ApiProperty() page!: number;
    @ApiProperty() pageSize!: number;
    @ApiProperty() total!: number;
    @ApiProperty() totalPages!: number;
}
