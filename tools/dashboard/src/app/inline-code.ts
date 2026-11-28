import { Component, computed, input } from '@angular/core';
import { splitInlineText } from '../../shared/presentation';

/** Renders text where `backtick spans` become <code> and dates do not wrap. An unbalanced trailing backtick stays text. */
@Component({
  selector: 'app-inline-code',
  template: `@for (p of parts(); track $index) {@switch (p.kind) {@case ('code') {<code>{{ p.text }}</code>} @case ('date') {<span class="nowrap">{{ p.text }}</span>} @default {{{ p.text }}}}}`,
})
export class InlineCode {
  readonly text = input.required<string>();

  protected readonly parts = computed(() => splitInlineText(this.text()));
}
