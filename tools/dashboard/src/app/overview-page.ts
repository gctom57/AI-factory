import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import type { GateStatus, StationId, WorkItem } from '../../shared/api-types';
import type { GateKey } from '../../shared/derive';
import {
  ACTOR_LABEL,
  compareUrgency,
  GATE_STATUS_LABEL,
  matchesFilters,
  parseFilters,
  stationCounts,
  summarize,
} from '../../shared/derive';
import { GateStatusMark } from './gate-status';
import { InlineCode } from './inline-code';
import { describeError, WorkItemsService } from './work-items.service';

type OverviewState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; readAt: string; items: WorkItem[] };

const GATE_IDS: readonly GateKey[] = ['spec-review', 'code-review', 'verification', 'product-review'];

const GATE_NAMES: Readonly<Record<GateKey, string>> = {
  'spec-review': 'Spec review',
  'code-review': 'Code review',
  'verification': 'Verification',
  'product-review': 'Product review',
};

/** Legend order of the gate statuses. */
const LEGEND: readonly GateStatus[] = ['passed', 'failed', 'in-progress', 'not-recorded', 'not-started'];

@Component({
  selector: 'app-overview-page',
  imports: [InlineCode, GateStatusMark],
  templateUrl: './overview-page.html',
})
export class OverviewPage {
  private readonly service = inject(WorkItemsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly query = toSignal(this.route.queryParamMap, { initialValue: convertToParamMap({}) });

  protected readonly state = signal<OverviewState>({ kind: 'loading' });
  protected readonly filters = computed(() => {
    const q = this.query();
    return parseFilters(q.get('stage'), q.get('who'));
  });
  protected readonly filtersActive = computed(() => {
    const f = this.filters();
    return f.stage !== null || f.who !== null;
  });

  private readonly items = computed<WorkItem[]>(() => {
    const s = this.state();
    return s.kind === 'loaded' ? s.items : [];
  });

  protected readonly rows = computed(() => {
    const f = this.filters();
    return this.items()
      .filter((i) => matchesFilters(i, f))
      .sort(compareUrgency);
  });

  protected readonly summary = computed(() => summarize(this.items()));
  protected readonly stations = computed(() => stationCounts(this.items()));

  protected readonly longest = computed(() => {
    const id = this.summary().longestId;
    const item = this.items().find((i) => i.id === id);
    if (!item || !item.wait) return null;
    const gateHash = item.station !== null && (GATE_IDS as readonly string[]).includes(item.station)
      ? `#${item.station}`
      : '';
    return {
      id: item.id,
      href: `/work-items/${item.id}${gateHash}`,
      stationLabel: item.stationLabel,
      duration: item.wait.duration,
      late: item.wait.late,
    };
  });

  protected readonly emptyMessage = computed(() =>
    this.items().length === 0 && !this.filtersActive()
      ? 'No work items found.'
      : 'No items match these filters.',
  );

  protected readonly gateIds = GATE_IDS;
  protected readonly gateNames = GATE_NAMES;
  protected readonly legend = LEGEND;
  protected readonly statusLabel = GATE_STATUS_LABEL;
  protected readonly actorLabel = ACTOR_LABEL;

  constructor() {
    inject(Title).setTitle('AI Software Factory');

    this.service
      .load()
      .pipe(
        map(
          (data): OverviewState => ({ kind: 'loaded', readAt: data.readAt, items: data.workItems }),
        ),
        catchError((err: unknown) =>
          of<OverviewState>({ kind: 'error', message: describeError(err) }),
        ),
      )
      .subscribe((s) => this.state.set(s));
  }

  /** Station strip: press a station to show only its items; press it again to clear. */
  protected toggleStation(id: StationId): void {
    const same = this.filters().stage === id;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { stage: same ? null : id },
      queryParamsHandling: 'merge',
    });
  }

  protected setWho(who: 'you' | 'claude' | null): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { who },
      queryParamsHandling: 'merge',
    });
  }

  protected projectNames(item: WorkItem): string {
    return item.projects.map((p) => p.project).join(', ');
  }

  protected clearFilters(): void {
    void this.router.navigate(['/']);
  }
}
