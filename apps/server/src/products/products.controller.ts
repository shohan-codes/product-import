import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiRoute } from '@workspace/nestjs/http';
import { ProductListQuery, ProductListResponse } from './products.dto.js';
import { ProductsService } from './products.service.js';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
    constructor(private readonly productsService: ProductsService) {}

    @Get()
    @ApiRoute({ summary: 'List products', responseType: ProductListResponse })
    list(@Query() query: ProductListQuery) {
        return this.productsService.list(query);
    }
}
