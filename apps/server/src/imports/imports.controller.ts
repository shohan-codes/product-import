import { Body, Controller, Get, Param, Post, Query, Sse, StreamableFile } from '@nestjs/common';
import { ApiProduces, ApiTags } from '@nestjs/swagger';
import { SkipEnvelope } from '@workspace/nestjs/decorators';
import { ApiRoute } from '@workspace/nestjs/http';
import { concat, from, interval, map, merge } from 'rxjs';
import {
    FailedRecordListResponse,
    ImportHistoryQuery,
    ImportHistoryResponse,
    ImportJobResponse,
    ImportPreviewResponse,
    PreviewImportRequest,
    StartImportRequest,
} from './imports.dto.js';
import { ImportsService } from './imports.service.js';

@ApiTags('Imports')
@Controller('imports')
export class ImportsController {
    constructor(private readonly imports: ImportsService) { }

    @Post('preview')
    @ApiRoute({ summary: 'Inspect or preview a product CSV', responseType: ImportPreviewResponse })
    preview(@Body() request: PreviewImportRequest) {
        return this.imports.preview(request);
    }

    @Post()
    @ApiRoute({ summary: 'Start a background product CSV import', status: 201, responseType: ImportJobResponse })
    start(@Body() request: StartImportRequest) {
        return this.imports.start(request);
    }

    @Get()
    @ApiRoute({ summary: 'List import history', responseType: ImportHistoryResponse })
    history(@Query() query: ImportHistoryQuery) {
        return this.imports.history(query);
    }

    @Get(':id')
    @ApiRoute({ summary: 'Get latest import progress', responseType: ImportJobResponse, notFound: true })
    get(@Param('id') id: string) {
        return this.imports.get(id);
    }

    @Sse(':id/events')
    @SkipEnvelope()
    @ApiProduces('text/event-stream')
    events(@Param('id') id: string) {
        return concat(
            from(this.imports.get(id)).pipe(map((data) => ({ type: 'import.progress', data }))),
            merge(
                this.imports.events.forJob(id),
                interval(15_000).pipe(map(() => ({ type: 'heartbeat', data: {} }))),
            ),
        );
    }

    @Get(':id/failures')
    @ApiRoute({ summary: 'List failed import records', responseType: FailedRecordListResponse, notFound: true })
    failures(@Param('id') id: string, @Query() query: ImportHistoryQuery) {
        return this.imports.failures(id, query);
    }

    @Post(':id/failures/:failedRecordId/retry')
    @ApiRoute({ summary: 'Retry one failed record asynchronously', responseType: ImportJobResponse, notFound: true })
    retryOne(@Param('id') id: string, @Param('failedRecordId') failedRecordId: string) {
        return this.imports.retryOne(id, failedRecordId);
    }

    @Post(':id/failures/retry')
    @ApiRoute({ summary: 'Retry all failed records asynchronously', responseType: ImportJobResponse, notFound: true })
    retryAll(@Param('id') id: string) {
        return this.imports.retryAll(id);
    }

    @Get(':id/failures.csv')
    @SkipEnvelope()
    @ApiProduces('text/csv')
    async downloadFailures(@Param('id') id: string) {
        return new StreamableFile(Buffer.from(await this.imports.failedCsv(id)), {
            type: 'text/csv; charset=utf-8',
            disposition: `attachment; filename="import-${id}-failures.csv"`,
        });
    }
}
