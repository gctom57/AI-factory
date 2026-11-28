import { Component, input } from '@angular/core';
import type { Segment } from '../../shared/api-types';

@Component({
  selector: 'app-inline-segments',
  template: `@for (s of segments(); track $index) {@switch (s.kind) {@case ('code') {<code>{{ s.text }}</code>} @case ('link') {@if (s.href) {<a [href]="s.href">{{ s.text }}</a>} @else {{{ s.text }}}} @default {{{ s.text }}}}}`,
})
export class InlineSegments {
  readonly segments = input.required<Segment[]>();
}
