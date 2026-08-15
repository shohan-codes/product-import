import { BadRequestException } from '@nestjs/common';
import { ProductStatus } from '../database/database.js';
import { ColumnMappings } from './imports.dto.js';

export const PRODUCT_FIELDS = [
    'productName',
    'sku',
    'description',
    'price',
    'stockQuantity',
    'category',
    'brand',
    'status',
] as const;

export type ProductField = (typeof PRODUCT_FIELDS)[number];
export type MappedRow = Record<ProductField, string | null>;
export type NormalizedProduct = {
    name: string;
    sku: string;
    description: string | null;
    price: string;
    stockQuantity: number;
    category: string | null;
    brand: string | null;
    status: ProductStatus;
};

const REQUIRED_FIELDS: ProductField[] = ['productName', 'sku', 'price'];
const NORMALIZED_HEADER_ALIASES: Record<ProductField, string[]> = {
    productName: ['productname', 'name', 'title'],
    sku: ['sku', 'productsku', 'stockkeepingunit'],
    description: ['description', 'desc'],
    price: ['price', 'unitprice', 'productprice'],
    stockQuantity: ['stockquantity', 'stock', 'inventory', 'quantity', 'qty'],
    category: ['category', 'productcategory'],
    brand: ['brand', 'manufacturer'],
    status: ['status', 'productstatus'],
};

const clean = (value: string | null | undefined) => value?.trim() || null;
const headerKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

export function assertMappings(headers: string[], mappings: ColumnMappings | undefined) {
    if (!mappings) throw new BadRequestException('Column mappings are required');

    for (const field of REQUIRED_FIELDS) {
        if (!clean(mappings[field])) throw new BadRequestException(`${field} must be mapped`);
    }

    const selected = PRODUCT_FIELDS.map((field) => clean(mappings[field])).filter((value): value is string => Boolean(value));
    if (new Set(selected).size !== selected.length) {
        throw new BadRequestException('A CSV column can only be mapped once');
    }
    const headerSet = new Set(headers);
    const unknown = selected.find((column) => !headerSet.has(column));
    if (unknown) throw new BadRequestException(`Mapped CSV column was not found: ${unknown}`);
}

export function suggestMappings(headers: string[]): ColumnMappings {
    const normalized = new Map(headers.map((header) => [headerKey(header), header]));
    return Object.fromEntries(
        PRODUCT_FIELDS.map((field) => [field, NORMALIZED_HEADER_ALIASES[field].map((alias) => normalized.get(alias)).find(Boolean) ?? null]),
    ) as ColumnMappings;
}

export function rowObject(headers: string[], cells: string[]) {
    return Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? '']));
}

export function mapRow(headers: string[], cells: string[], mappings: ColumnMappings): MappedRow {
    const indexes = new Map(headers.map((header, index) => [header, index]));
    return Object.fromEntries(
        PRODUCT_FIELDS.map((field) => {
            const column = clean(mappings[field]);
            return [field, column ? clean(cells[indexes.get(column) ?? -1]) : null];
        }),
    ) as MappedRow;
}

export function validateProduct(mapped: MappedRow, seenSkus?: Set<string>): { product: NormalizedProduct | null; errors: string[]; code: string } {
    const errors: string[] = [];
    const name = clean(mapped.productName);
    const sku = clean(mapped.sku);
    const priceText = clean(mapped.price);
    const stockText = clean(mapped.stockQuantity);
    const statusText = clean(mapped.status);

    if (!name) errors.push('Product name is required');
    if (!sku) errors.push('SKU is required');
    if (!priceText) errors.push('Price is required');

    const price = priceText === null ? NaN : Number(priceText);
    if (priceText && (!Number.isFinite(price) || price < 0)) errors.push('Price must be a valid non-negative number');

    const stock = stockText === null ? 0 : Number(stockText);
    if (stockText && (!Number.isInteger(stock) || stock < 0)) errors.push('Stock quantity must be a valid non-negative integer');

    const status = (statusText?.toUpperCase() ?? ProductStatus.ACTIVE) as ProductStatus;
    if (!Object.values(ProductStatus).includes(status)) errors.push('Product status is not supported');

    if (sku && seenSkus) {
        if (seenSkus.has(sku)) errors.push('Duplicate SKU within the uploaded file');
        else seenSkus.add(sku);
    }

    if (errors.length) {
        const code = errors[0]?.startsWith('Duplicate SKU') ? 'DUPLICATE_SKU' : 'VALIDATION_ERROR';
        return { product: null, errors, code };
    }

    return {
        product: {
            name: name!,
            sku: sku!,
            description: clean(mapped.description),
            price: priceText!,
            stockQuantity: stock,
            category: clean(mapped.category),
            brand: clean(mapped.brand),
            status,
        },
        errors: [],
        code: '',
    };
}
