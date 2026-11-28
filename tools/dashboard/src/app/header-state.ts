import { Injectable, signal } from '@angular/core';

/** Text shown at the right of the toolbar; pages set it. */
@Injectable({ providedIn: 'root' })
export class HeaderState {
  readonly readAt = signal<string | null>(null);
}
