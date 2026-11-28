import { Component, input } from '@angular/core';
import type { Segment } from '../../shared/api-types';
import { fileHrefToViewHref } from '../../shared/links';
import { splitDates } from '../../shared/presentation';

@Component({
  selector: 'app-inline-segments',
  template: `@for (s of segments(); track $index) {@switch (s.kind) {@case ('code') {<code>{{ s.text }}</code>} @case ('link') {@if (toView(s.href); as href) {<a [href]="href">{{ s.text }}</a>} @else {{{ s.text }}}} @default {@for (p of splitDates(s.text); track $index) {@if (p.kind === 'date') {<span class="nowrap">{{ p.text }}</span>} @else {{{ p.text }}}}}}}`,
})
export class InlineSegments {
  readonly segments = input.required<Segment[]>();

  protected readonly toView = fileHrefToViewHref;
  protected readonly splitDates = splitDates;
}
