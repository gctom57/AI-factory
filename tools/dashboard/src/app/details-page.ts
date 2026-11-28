import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, concat, map, of, switchMap } from 'rxjs';
import type { WorkItem } from '../../shared/api-types';
import { describeError, WorkItemsService } from './work-items.service';
import { InlineCode } from './inline-code';
import { InlineSegments } from './inline-segments';
import { CellLink } from './cell-link';

type DetailsState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; id: string; readAt: string; item: WorkItem | undefined };

@Component({
  selector: 'app-details-page',
  imports: [RouterLink, InlineCode, InlineSegments, CellLink],
  templateUrl: './details-page.html',
})
export class DetailsPage {
  private readonly service = inject(WorkItemsService);
  private readonly route = inject(ActivatedRoute);

  protected readonly state = signal<DetailsState>({ kind: 'loading' });

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => params.get('id') ?? ''),
        switchMap((id) =>
          concat(
            of<DetailsState>({ kind: 'loading' }),
            this.service.load().pipe(
              map(
                (data): DetailsState => ({
                  kind: 'loaded',
                  id,
                  readAt: data.readAt,
                  item: data.workItems.find((w) => w.id === id),
                }),
              ),
              catchError((err: unknown) =>
                of<DetailsState>({ kind: 'error', message: describeError(err) }),
              ),
            ),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((s) => this.state.set(s));
  }
}
