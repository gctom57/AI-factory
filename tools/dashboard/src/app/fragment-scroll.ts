import { Injector, afterNextRender, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

/** Scrolls the element with the given id to the top of the view. Returns whether it was found. */
export function scrollToFragment(fragment: string): boolean {
  let el = document.getElementById(fragment);
  if (!el) {
    try {
      el = document.getElementById(decodeURIComponent(fragment));
    } catch {
      el = null;
    }
  }
  if (!el) return false;
  el.scrollIntoView({ block: 'start' });
  return true;
}

/** Call from a component constructor (injection context). */
export function scrollToRouteFragmentWhenReady(ready: () => boolean): void {
  const route = inject(ActivatedRoute);
  const injector = inject(Injector);
  const fragment = toSignal(route.fragment, { initialValue: null });
  effect(() => {
    const f = fragment();
    if (!ready() || !f) return;
    afterNextRender(() => scrollToFragment(f), { injector });
  });
}
