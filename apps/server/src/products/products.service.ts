import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.js';
import { ProductListQuery, ProductListResponse } from './products.dto.js';

@Injectable()
export class ProductsService {
    constructor(private readonly db: DatabaseService) {}

    async list(query: ProductListQuery): Promise<ProductListResponse> {
        const search = query.search?.trim();
        const base = this.db
            .selectFrom('Product')
            .$if(Boolean(query.status), (qb) => qb.where('status', '=', query.status!))
            .$if(Boolean(search), (qb) => qb.where((eb) => eb.or([
                eb('name', 'ilike', `%${search}%`),
                eb('sku', 'ilike', `%${search}%`),
                eb('category', 'ilike', `%${search}%`),
            ])));

        const [items, count] = await Promise.all([
            base
                .select(['id', 'name', 'sku', 'price', 'stockQuantity', 'category', 'brand', 'status', 'createdAt'])
                .orderBy('createdAt', 'desc')
                .offset((query.page - 1) * query.pageSize)
                .limit(query.pageSize)
                .execute(),
            base.select((eb) => eb.fn.countAll().as('count')).executeTakeFirstOrThrow(),
        ]);
        const total = Number(count.count);

        return {
            items: items.map((item) => ({ ...item, price: String(item.price), createdAt: item.createdAt.toISOString() })),
            page: query.page,
            pageSize: query.pageSize,
            total,
            totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
        };
    }
}
