import type { ValidationError } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { buildValidationErrors } from './validation-error.js';

describe('buildValidationErrors', () => {
    it('keeps nested object shape', () => {
        const errors: ValidationError[] = [
            {
                property: 'manualProduct',
                children: [
                    {
                        property: 'name',
                        constraints: { isLength: 'Invalid name' },
                    },
                ],
            },
        ];

        expect(buildValidationErrors(errors)).toEqual({
            manualProduct: { name: 'Invalid name' },
        });
    });

    it('keeps multiple nested array indices', () => {
        const errors: ValidationError[] = [
            {
                property: 'invitations',
                children: [
                    {
                        property: '0',
                        children: [
                            {
                                property: 'roleKey',
                                constraints: { isIn: 'Invalid role' },
                            },
                        ],
                    },
                    {
                        property: '2',
                        children: [
                            {
                                property: 'email',
                                constraints: { isEmail: 'Invalid email' },
                            },
                        ],
                    },
                ],
            },
        ];

        expect(buildValidationErrors(errors)).toEqual({
            invitations: [
                { roleKey: 'Invalid role' },
                null,
                { email: 'Invalid email' },
            ],
        });
    });

    it('keeps an invalid array item at its array index without synthetic keys', () => {
        const errors: ValidationError[] = [
            {
                property: 'invitations',
                children: [
                    {
                        property: '1',
                        constraints: { nestedValidation: 'Invalid invitation' },
                    },
                ],
            },
        ];

        expect(buildValidationErrors(errors)).toEqual({
            invitations: [null, 'Invalid invitation'],
        });
    });
});
