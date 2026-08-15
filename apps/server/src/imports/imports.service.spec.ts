import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import type { DatabaseService } from '../database/database.js';
import { ImportEvents } from './imports.events.js';
import { ImportsService } from './imports.service.js';

const service = new ImportsService({} as DatabaseService, new ImportEvents());

describe('CSV parsing', () => {
    it('supports quoted commas, escaped quotes, and multiline fields', () => {
        const preview = service.preview({
            fileName: 'products.csv',
            csv: 'product_name,sku,price,description\r\n"Widget, XL",SKU-1,12.50,"Say ""hello""\nand goodbye"\r\n',
            mappings: { productName: 'product_name', sku: 'sku', price: 'price', description: 'description' },
        });

        expect(preview.totalRecords).toBe(1);
        expect(preview.rows[0]?.data).toMatchObject({
            productName: 'Widget, XL',
            sku: 'SKU-1',
            description: 'Say "hello"\nand goodbye',
        });
    });

    it('returns a client error for malformed CSV', () => {
        expect(() => service.preview({ fileName: 'products.csv', csv: 'name,sku,price\n"broken,SKU-1,10' })).toThrow(BadRequestException);
    });
});
