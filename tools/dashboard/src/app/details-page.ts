import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, concat, map, of, switchMap } from 'rxjs';
import type { WorkItem } from '../../shared/api-types';
import { decisionTitle, GATE_QUESTION, GATE_STAGE, gateEntries, groupOtherStages, rowsForStage } from '../../shared/derive';
import { fileHrefToViewHref } from '../../shared/links';
import { GateStatusMark } from './gate-status';
import { scrollToRouteFragmentWhenReady } from './fragment-scroll';
import { InlineCode } from './inline-code';
import { InlineSegments } from './inline-segments';
import { describeError, WorkItemsService } from './work-items.service';

type DetailsState =
  | { kind: 'loading'; id: string }
  | { kind: 'error'; id: string; message: string }
  | { kind: 'loaded'; id: string; readAt: string; item: WorkItem | undefined };

@Component({
  selector: 'app-details-page',
  imports: [RouterLink, InlineCode, InlineSegments, GateStatusMark],
  templateUrl: './details-page.html',
})
export class DetailsPage {
  private readonly service = inject(WorkItemsService);
  private readonly route = inject(ActivatedRoute);

  protected readonly state = signal<DetailsState>({ kind: 'loading', id: '' });
  protected readonly fragment = toSignal(this.route.fragment, { initialValue: null });
  protected readonly toView = fileHrefToViewHref;
  protected readonly decisionTitle = decisionTitle;

  /** '#7' for a GitHub-style PR URL, otherwise the URL. */
  protected prLabel(url: string): string {
    const m = /\/pull\/(\d+)/.exec(url);
    return m ? `PR #${m[1]}` : url;
  }

  protected readonly gateCards = computed(() => {
    const s = this.state();
    if (s.kind !== 'loaded' || !s.item) return [];
    const item = s.item;
    return item.gates.map((gate) => ({
      gate,
      question: GATE_QUESTION[gate.id],
      entries: gateEntries(rowsForStage(item.evidence.rows, GATE_STAGE[gate.id]), gate.decisions),
    }));
  });

  protected readonly otherGroups = computed(() => {
    const s = this.state();
    return s.kind === 'loaded' && s.item ? groupOtherStages(s.item.evidence.rows) : [];
  });

  constructor() {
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
        title.setTitle(`${s.id} · AI Software Factory`);
      });

    scrollToRouteFragmentWhenReady(() => this.state().kind !== 'loading');
  }
}
