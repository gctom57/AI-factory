// Markdown rendering for files shown by the dashboard, plus link resolution.
// Self-contained on purpose: imports only npm packages, no DOM or Node APIs,
// so both the server type-check and the Angular build can compile it.
//
// Safety argument for binding the output with bypassSecurityTrustHtml:
//  - markdown-it runs with html: false, so raw HTML in the source is escaped to text;
//  - every href is produced by resolveContentLink, which emits only /view/, /files/
//    or http(s) URLs (anything else, such as javascript:, is dropped to plain text);
//  - images never produce an <img> element (they render as escaped text).
import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';

export type ContentLink = { kind: 'view' | 'file' | 'external'; href: string } | { kind: 'text' };

const TEXT: ContentLink = { kind: 'text' };

/** Resolves a link target found in a file at `currentSegments` (inside docs/work-items). */
export function resolveContentLink(currentSegments: readonly string[], target: string): ContentLink {
  const t = target.trim();
  if (t === '') return TEXT;
  if (/^https?:\/\//i.test(t)) return { kind: 'external', href: t };
  if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return TEXT;
  if (t.startsWith('/') || t.startsWith('\\')) return TEXT;

  let pathPart = t;
  let fragment = '';
  const hash = t.indexOf('#');
  if (hash >= 0) {
    pathPart = t.slice(0, hash);
    fragment = t.slice(hash + 1);
  }
  const q = pathPart.indexOf('?');
  if (q >= 0) pathPart = pathPart.slice(0, q);

  if (pathPart === '') {
    if (fragment === '') return TEXT;
    return { kind: 'view', href: '/view/' + currentSegments.map(encodeURIComponent).join('/') + '#' + fragment };
  }
  if (pathPart.endsWith('/')) return TEXT;

  const stack = currentSegments.slice(0, -1);
  for (const raw of pathPart.split('/')) {
    let seg: string;
    try {
      seg = decodeURIComponent(raw);
    } catch {
      return TEXT;
    }
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      if (stack.length === 0) return TEXT;
      stack.pop();
      continue;
    }
    if (seg.startsWith('.') || /[\\:\x00-\x1f]/.test(seg)) return TEXT;
    stack.push(seg);
  }
  if (stack.length === 0) return TEXT;

  const last = stack[stack.length - 1] as string;
  const isMd = /\.md$/i.test(last);
  const href = (isMd ? '/view/' : '/files/') + stack.map(encodeURIComponent).join('/') + (fragment !== '' ? '#' + fragment : '');
  return { kind: isMd ? 'view' : 'file', href };
}

/** GitHub-style heading slug. */
export function githubSlug(text: string): string {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '').replace(/ /g, '-');
}

interface RenderEnv {
  currentSegments: readonly string[];
  tableCount: number;
}

const md = new MarkdownIt({ html: false, linkify: false, typographer: false });
// markdown-it-anchor's typings do not resolve cleanly under nodenext; cast the plugin.
md.use(anchor as unknown as (instance: typeof md, options: object) => void, { slugify: githubSlug, tabIndex: false });

md.core.ruler.push('dashboard_links', (state) => {
  const env = state.env as unknown as RenderEnv;
  for (const block of state.tokens) {
    if (block.type !== 'inline' || !block.children) continue;
    const children = block.children;
    for (let i = 0; i < children.length; i++) {
      const tok = children[i];
      if (!tok || tok.type !== 'link_open') continue;
      const r = resolveContentLink(env.currentSegments, String(tok.attrGet('href') ?? ''));
      if (r.kind === 'text') {
        let close = -1;
        for (let j = i + 1; j < children.length; j++) {
          if (children[j]?.type === 'link_close') {
            close = j;
            break;
          }
        }
        if (close >= 0) children.splice(close, 1);
        children.splice(i, 1);
        i--;
        continue;
      }
      tok.attrSet('href', r.href);
      if (r.kind === 'external') {
        tok.attrSet('target', '_blank');
        tok.attrSet('rel', 'noopener noreferrer');
      }
    }
  }
  return true;
});

md.renderer.rules['image'] = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  if (!token) return '';
  const alt = self.renderInlineAsText(token.children ?? [], options, env);
  return md.utils.escapeHtml(alt || String(token.attrGet('src') ?? ''));
};

md.renderer.rules['table_open'] = (_tokens, _idx, _options, env) => {
  const e = env as unknown as RenderEnv;
  e.tableCount += 1;
  return `<div class="md-table" role="region" tabindex="0" aria-label="Table ${e.tableCount}">\n<table>\n`;
};
md.renderer.rules['table_close'] = () => '</table>\n</div>\n';

for (const rule of ['fence', 'code_block'] as const) {
  const original = md.renderer.rules[rule];
  if (original) {
    md.renderer.rules[rule] = (tokens, idx, options, env, self) =>
      original(tokens, idx, options, env, self).replace(/^<pre>/, '<pre tabindex="0">');
  }
}

/** Renders Markdown `source` of the file at `currentSegments` to an HTML string. */
export function renderMarkdown(source: string, currentSegments: readonly string[]): string {
  const src = source.startsWith('﻿') ? source.slice(1) : source;
  const env: RenderEnv = { currentSegments, tableCount: 0 };
  return md.render(src, env as never);
}
