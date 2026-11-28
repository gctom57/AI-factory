import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import type { WorkItemsResponse } from '../../shared/api-types';
import { describeError, WorkItemsService } from './work-items.service';
import { InlineCode } from './inline-code';
import { CellLink } from './cell-link';

type OverviewState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; data: WorkItemsResponse };

@Component({
  selector: 'app-overview-page',
  imports: [RouterLink, InlineCode, CellLink],
  templateUrl: './overview-page.html',
})
export class OverviewPage {
  private readonly service = inject(WorkItemsService);

  protected readonly state = signal<OverviewState>({ kind: 'loading' });

  constructor() {
    this.service
      .load()
      .pipe(
        map((data): OverviewState => ({ kind: 'loaded', data })),
        catchError((err: unknown) =>
          of<OverviewState>({ kind: 'error', message: describeError(err) }),
        ),
      )
      .subscribe((s) => this.state.set(s));
  }
}
