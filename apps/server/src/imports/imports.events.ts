import { Injectable } from '@nestjs/common';
import { Subject, filter, map } from 'rxjs';

export type ImportEvent = { jobId: string; type: string; data: unknown };

@Injectable()
export class ImportEvents {
    private readonly subject = new Subject<ImportEvent>();

    emit(jobId: string, type: string, data: unknown) {
        this.subject.next({ jobId, type, data });
    }

    forJob(jobId: string) {
        return this.subject.pipe(
            filter((event) => event.jobId === jobId),
            map(({ type, data }) => ({ type, data }))
        );
    }
}
