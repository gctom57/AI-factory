import { Component, inject, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { catchError, map, of, tap } from 'rxjs';
import type { Gate, GateId, WorkItem } from '../../shared/api-types';
import { fileHrefToViewHref } from '../../shared/links';
import { decisionTone } from '../../shared/presentation';
import type { Tone } from '../../shared/presentation';
import { DecisionChip } from './decision-chip';
import { HeaderState } from './header-state';
import { InlineCode } from './inline-code';
import { describeError, WorkItemsService } from './work-items.service';

interface ChipCell {
  text: string;
  href: string | null;
  tone: Tone;
}

interface OverviewRow {
  id: string;
  title: string;
  stage: string;
  note: string | null;
  nextActorShort: string;
  specReview: ChipCell;
  codeReview: ChipCell;
  verification: ChipCell;
  productReview: ChipCell;
  evidence: { text: string; href: string };
}

type OverviewState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; rows: OverviewRow[] };

function chipCell(gate: Gate | undefined): ChipCell {
  if (!gate) return { text: 'unknown', href: null, tone: 'unknown' };
  return {
    text: gate.summary.text,
    href: fileHrefToViewHref(gate.summary.href),
    tone: decisionTone(gate.summary.text),
  };
}

function toOverviewRow(item: WorkItem): OverviewRow {
  const gate = (id: GateId): Gate | undefined => item.gates.find((g) => g.id === id);
  return {
    id: item.id,
    title: item.title,
    stage: item.stage,
    note: item.note,
    nextActorShort: item.nextActorShort,
    specReview: chipCell(gate('spec-review')),
    codeReview: chipCell(gate('code-review')),
    verification: chipCell(gate('verification')),
    productReview: chipCell(gate('product-review')),
    evidence: {
      text: item.evidence.summary.text,
      href: fileHrefToViewHref(item.evidence.summary.href) ?? `/work-items/${item.id}#evidence`,
    },
  };
}

@Component({
  selector: 'app-overview-page',
  imports: [RouterLink, MatTableModule, InlineCode, DecisionChip],
  templateUrl: './overview-page.html',
})
export class OverviewPage {
  private readonly service = inject(WorkItemsService);

  protected readonly state = signal<OverviewState>({ kind: 'loading' });
  protected readonly columns: string[] = [
    'id',
    'title',
    'stage',
    'nextActor',
    'specReview',
    'codeReview',
    'verification',
    'productReview',
    'evidence',
  ];

  constructor() {
    const header = inject(HeaderState);
    header.readAt.set(null);
    inject(Title).setTitle('Work items');

    this.service
      .load()
      .pipe(
        tap((data) => header.readAt.set(data.readAt)),
        map(
          (data): OverviewState => ({
            kind: 'loaded',
            rows: data.workItems.map(toOverviewRow),
          }),
        ),
        catchError((err: unknown) =>
          of<OverviewState>({ kind: 'error', message: describeError(err) }),
        ),
      )
      .subscribe((s) => this.state.set(s));
  }
}
