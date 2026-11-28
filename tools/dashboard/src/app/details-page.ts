import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTableModule } from '@angular/material/table';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, concat, map, of, switchMap } from 'rxjs';
import type { WorkItem } from '../../shared/api-types';
import { fileHrefToViewHref } from '../../shared/links';
import { decisionTone, outcomeTone } from '../../shared/presentation';
import { DecisionChip } from './decision-chip';
import { scrollToRouteFragmentWhenReady } from './fragment-scroll';
import { HeaderState } from './header-state';
import { InlineCode } from './inline-code';
import { InlineSegments } from './inline-segments';
import { describeError, WorkItemsService } from './work-items.service';

type DetailsState =
  | { kind: 'loading'; id: string }
  | { kind: 'error'; id: string; message: string }
  | { kind: 'loaded'; id: string; readAt: string; item: WorkItem | undefined };

@Component({
  selector: 'app-details-page',
  imports: [RouterLink, MatTableModule, InlineCode, InlineSegments, DecisionChip],
  templateUrl: './details-page.html',
})
export class DetailsPage {
  private readonly service = inject(WorkItemsService);
  private readonly route = inject(ActivatedRoute);

  protected readonly state = signal<DetailsState>({ kind: 'loading', id: '' });
  protected readonly toView = fileHrefToViewHref;
  protected readonly outcomeTone = outcomeTone;
  protected readonly decisionTone = decisionTone;
  protected readonly evidenceColumns: string[] = [
    'stage',
    'evidence',
    'date',
    'model',
    'workflowRevision',
  ];

  constructor() {
    const header = inject(HeaderState);
    const title = inject(Title);

    this.route.paramMap
      .pipe(
        map((params) => params.get('id') ?? ''),
        switchMap((id) =>
          concat(
            of<DetailsState>({ kind: 'loading', id }),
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
                of<DetailsState>({ kind: 'error', id, message: describeError(err) }),
              ),
            ),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((s) => {
        this.state.set(s);
        header.readAt.set(s.kind === 'loaded' ? s.readAt : null);
        title.setTitle(`${s.id} · Work items`);
      });

    scrollToRouteFragmentWhenReady(() => this.state().kind !== 'loading');
  }
}
