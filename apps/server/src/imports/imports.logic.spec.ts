import { describe, expect, it } from 'vitest';
import { mapRow, suggestMappings, validateProduct } from './imports.logic.js';

describe('import row validation', () => {
    it('maps aliases and rejects a duplicate SKU without rejecting the first row', () => {
        const headers = ['product_name', 'sku', 'unit_price'];
        const mappings = suggestMappings(headers);
        const seen = new Set<string>();
        const first = validateProduct(mapRow(headers, ['Hat', 'SKU-1', '12.50'], mappings), seen);
        const second = validateProduct(mapRow(headers, ['Cap', 'SKU-1', '10'], mappings), seen);
        expect(first.errors).toEqual([]);
        expect(first.product?.price).toBe('12.50');
        expect(second.code).toBe('DUPLICATE_SKU');
    });
});
