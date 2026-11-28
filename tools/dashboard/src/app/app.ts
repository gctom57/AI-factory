import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { isSpaHref } from '../../shared/links';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  host: { '(click)': 'onClick($event)' },
  template: `<main class="sf"><router-outlet /></main>`,
})
export class App {
  private readonly router = inject(Router);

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
