import { Module } from '@nestjs/common';
import { ImportsController } from './imports.controller.js';
import { ImportEvents } from './imports.events.js';
import { ImportsService } from './imports.service.js';
import { ImportsWorker } from './imports.worker.js';

@Module({ controllers: [ImportsController], providers: [ImportEvents, ImportsService, ImportsWorker] })
export class ImportsModule {}
