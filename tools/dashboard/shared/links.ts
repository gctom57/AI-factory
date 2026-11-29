// Pure helpers for dashboard URLs. Shared by the server tests and the Angular app.
// No imports and no DOM or Node APIs: this file is compiled by both TypeScript programs.

/** Maps an API `/files/...` href to the `/view/...` page, keeping any #fragment. */
export function fileHrefToViewHref(href: string | null): string | null {
  if (href === null) return null;
  return href.startsWith('/files/') ? '/view/' + href.slice('/files/'.length) : href;
}

/** True when the href stays inside the single-page app (`/`, `/settings`, `/work-items/...`, `/view/...`). */
export function isSpaHref(href: string): boolean {
  const hash = href.indexOf('#');
  const path = hash >= 0 ? href.slice(0, hash) : href;
  return path === '/' || path === '/settings' || path.startsWith('/work-items/') || path.startsWith('/view/');
}

/** Raw file URL for decoded path segments. */
export function filesHref(segments: readonly string[]): string {
  return '/files/' + segments.map((s) => encodeURIComponent(s)).join('/');
}

/** Rendered view URL for decoded path segments. */
export function viewHref(segments: readonly string[]): string {
  return '/view/' + segments.map((s) => encodeURIComponent(s)).join('/');
}

/** True when the last path segment ends in `.md` (case-insensitive). */
export function isMarkdownPath(segments: readonly string[]): boolean {
  if (segments.length === 0) return false;
  return /\.md$/i.test(segments[segments.length - 1] ?? '');
}

/** The work item ID when the first segment is three digits or a Jira key (BVS-123), otherwise null. */
export function workItemIdOf(segments: readonly string[]): string | null {
  const first = segments[0];
  return first !== undefined && /^(?:\d{3}|[A-Z][A-Z0-9_]+-\d+)$/.test(first) ? first : null;
}
