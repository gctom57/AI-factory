import { Component, input } from '@angular/core';
import type { Cell } from '../../shared/api-types';
import { InlineCode } from './inline-code';

@Component({
  selector: 'app-cell-link',
  imports: [InlineCode],
  template: `@if (cell().href; as href) {<a [href]="href"><app-inline-code [text]="cell().text" /></a>} @else {<app-inline-code [text]="cell().text" />}`,
})
export class CellLink {
  readonly cell = input.required<Cell>();
}
