import { Component, computed, inject, signal } from '@angular/core';
import { DomSanitizer, SafeHtml, Title } from '@angular/platform-browser';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, concat, map, of, switchMap } from 'rxjs';
import { filesHref, isMarkdownPath, workItemIdOf } from '../../shared/links';
import { renderMarkdown } from '../../shared/markdown';
import { scrollToRouteFragmentWhenReady } from './fragment-scroll';
import { HeaderState } from './header-state';
import { WorkItemsService, describeError } from './work-items.service';

type ViewState =
  | { kind: 'loading'; segments: string[] }
  | { kind: 'error'; segments: string[]; message: string }
  | { kind: 'markdown'; segments: string[]; html: SafeHtml }
  | { kind: 'text'; segments: string[]; text: string };

@Component({
  selector: 'app-file-view-page',
  imports: [RouterLink],
  templateUrl: './file-view-page.html',
})
export class FileViewPage {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(WorkItemsService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly title = inject(Title);

  protected readonly state = signal<ViewState>({ kind: 'loading', segments: [] });
  protected readonly rawHref = computed(() => filesHref(this.state().segments));
  protected readonly workItemId = computed(() => workItemIdOf(this.state().segments));
  protected readonly displayPath = computed(() => {
    const segments = this.state().segments;
    return (this.workItemId() !== null ? segments.slice(1) : segments).join('/');
  });

  constructor() {
    inject(HeaderState).readAt.set(null);
    this.route.url
      .pipe(
        map((u) => u.map((s) => s.path)),
        switchMap((segments) =>
          concat(
            of<ViewState>({ kind: 'loading', segments }),
            this.service.loadFile(filesHref(segments)).pipe(
              map((text): ViewState =>
                isMarkdownPath(segments)
                  ? {
                      kind: 'markdown',
                      segments,
                      // Safe: renderMarkdown escapes raw HTML and emits only vetted links (see shared/markdown.ts).
                      html: this.sanitizer.bypassSecurityTrustHtml(renderMarkdown(text, segments)),
                    }
                  : { kind: 'text', segments, text },
              ),
              catchError((err) => of<ViewState>({ kind: 'error', segments, message: describeError(err) })),
            ),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((s) => {
        this.state.set(s);
        this.title.setTitle(`${s.segments.join('/')} · Work items`);
      });
    scrollToRouteFragmentWhenReady(() => this.state().kind !== 'loading');
  }
}
