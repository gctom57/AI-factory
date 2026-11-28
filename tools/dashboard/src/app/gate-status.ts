import { Component, computed, input } from '@angular/core';
import type { GateStatus } from '../../shared/api-types';
import { GATE_STATUS_LABEL } from '../../shared/derive';

/**
 * One gate status: a link to the gate's evidence when href is set (not for 'not-started'),
 * otherwise a plain span. Both carry the status dot and label.
 */
@Component({
  selector: 'app-gate-status',
  template: `@if (href() && status() !== 'not-started') {<a [class]="'sf-st sf-st-' + status()" [attr.data-status]="status()" [href]="href()" [attr.aria-label]="description()" [title]="description()"><i [class]="'sf-dot sf-dot-' + status()" aria-hidden="true"></i><span class="sf-st-label">{{ label() }}</span></a>} @else {<span [class]="'sf-st sf-st-' + status()" [attr.data-status]="status()" [title]="description()"><i [class]="'sf-dot sf-dot-' + status()" aria-hidden="true"></i><span class="sf-st-label">{{ label() }}</span></span>}`,
})
export class GateStatusMark {
  readonly status = input.required<GateStatus>();
  readonly description = input.required<string>();
  readonly href = input<string | null>(null);

  protected readonly label = computed(() => GATE_STATUS_LABEL[this.status()]);
}
