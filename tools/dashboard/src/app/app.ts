import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { isSpaHref } from '../../shared/links';
import { HeaderState } from './header-state';

@Component({
  imports: [RouterOutlet, RouterLink, MatToolbarModule],
  selector: 'app-root',
  host: { '(click)': 'onClick($event)' },
  template: `<header class="app-header"><mat-toolbar class="app-toolbar"><a class="brand" routerLink="/">Work items</a><span class="toolbar-spacer"></span>@if (readAt(); as r) {<span class="read-at">Read at <span class="nowrap">{{ r }}</span></span>}</mat-toolbar></header><main class="app-main"><router-outlet /></main>`,
})
export class App {
  private readonly router = inject(Router);
  protected readonly readAt = inject(HeaderState).readAt;

  /** Turns clean left-clicks on in-app links (including links inside innerHTML) into router navigations. */
  protected onClick(event: MouseEvent): void {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element | null)?.closest('a');
    if (!anchor) return;
    if (anchor.hasAttribute('download')) return;
    const target = anchor.getAttribute('target');
    if (target && target !== '_self') return;
    const href = anchor.getAttribute('href');
    if (href === null || !isSpaHref(href)) return;
    event.preventDefault();
    void this.router.navigateByUrl(href);
  }
}
