import { Component, computed, input } from '@angular/core';

/** Renders text where `backtick spans` become <code>. An unbalanced trailing backtick stays text. */
@Component({
  selector: 'app-inline-code',
  template: `@for (part of parts(); track $index) {@if ($odd) {<code>{{ part }}</code>} @else {{{ part }}}}`,
})
export class InlineCode {
  readonly text = input.required<string>();

  protected readonly parts = computed(() => {
    const parts = this.text().split('`');
    if (parts.length % 2 === 0) {
      const last = parts.pop() ?? '';
      const prev = parts.pop() ?? '';
      parts.push(prev + '`' + last);
    }
    return parts;
  });
}
