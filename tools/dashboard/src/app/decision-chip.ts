import { Component, input } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import type { Tone } from '../../shared/presentation';
import { InlineCode } from './inline-code';

@Component({
  selector: 'app-decision-chip',
  imports: [MatChipsModule, InlineCode],
  template: `<mat-chip-set><mat-chip class="decision-chip" [attr.data-tone]="tone()">@if (href(); as h) {<a class="chip-link" [href]="h"><app-inline-code [text]="text()" /></a>} @else {<app-inline-code [text]="text()" />}</mat-chip></mat-chip-set>`,
})
export class DecisionChip {
  readonly text = input.required<string>();
  /** Already a /view/... or /work-items/... URL. */
  readonly href = input<string | null>(null);
  readonly tone = input.required<Tone>();
}
