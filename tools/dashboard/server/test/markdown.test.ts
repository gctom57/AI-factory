// Offline tests for shared/markdown.ts: link resolution, slugs and safe rendering.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { githubSlug, renderMarkdown, resolveContentLink } from '../../shared/markdown.ts';

const cur = ['002', 'status.md'];
const fixture = (name: string): string =>
  readFileSync(path.resolve(import.meta.dirname, 'fixtures/render', name), 'utf8');

describe('resolveContentLink', () => {
  const view = (href: string) => ({ kind: 'view', href });
  const text = { kind: 'text' };

  it('resolves relative links', () => {
    assert.deepEqual(resolveContentLink(cur, 'verification/round-2/report.md'), view('/view/002/verification/round-2/report.md'));
    assert.deepEqual(resolveContentLink(cur, 'idea.md#triage'), view('/view/002/idea.md#triage'));
    assert.deepEqual(resolveContentLink(cur, '../001/status.md'), view('/view/001/status.md'));
    assert.deepEqual(resolveContentLink(cur, 'a%20b.md'), view('/view/002/a%20b.md'));
    assert.deepEqual(resolveContentLink(cur, 'x.md?raw=1#y'), view('/view/002/x.md#y'));
    assert.deepEqual(resolveContentLink(cur, '#evidence'), view('/view/002/status.md#evidence'));
  });

  it('links non-Markdown files to /files', () => {
    assert.deepEqual(resolveContentLink(cur, 'verification/run-A/02-test.log'), { kind: 'file', href: '/files/002/verification/run-A/02-test.log' });
    assert.deepEqual(
      resolveContentLink(['003', 'verification', 'run-A', '00-environment.md'], '02-test.log'),
      { kind: 'file', href: '/files/003/verification/run-A/02-test.log' },
    );
  });

  it('keeps http(s) links external', () => {
    assert.deepEqual(resolveContentLink(cur, 'https://example.com/x'), { kind: 'external', href: 'https://example.com/x' });
  });

  it('shows everything else as plain text', () => {
    for (const t of [
      '../../../CLAUDE.md', '../../CLAUDE.md', 'feedback/', '/CLAUDE.md', '//evil.example/x', 'C:/x',
      'mailto:a@b.c', 'javascript:alert(1)', '.hidden/x.md', '', '#', 'a\\b.md', '%zz.md',
    ]) {
      assert.deepEqual(resolveContentLink(cur, t), text, `target ${JSON.stringify(t)}`);
    }
  });
});

describe('githubSlug', () => {
  it('matches GitHub-style slugs', () => {
    assert.equal(githubSlug('Triage'), 'triage');
    assert.equal(githubSlug('Original request'), 'original-request');
    assert.equal(githubSlug('Work item 002: Verification report, round 2'), 'work-item-002-verification-report-round-2');
    assert.equal(githubSlug('AC1 — x'), 'ac1--x');
    assert.equal(githubSlug('Café déjà vu'), 'café-déjà-vu');
    assert.equal(githubSlug('a_b-c'), 'a_b-c');
  });
});

describe('renderMarkdown', () => {
  it('gives headings ids, unique for duplicates', () => {
    assert.match(renderMarkdown('## Triage', cur), /<h2 id="triage"[^>]*>Triage<\/h2>/);
    assert.match(renderMarkdown('## Triage\n\n## Triage', cur), /id="triage-1"/);
  });

  it('renders tables inside a focusable region', () => {
    const html = renderMarkdown('| a | b |\n|---|---|\n| `x` | **y** |\n', cur);
    assert.ok(html.includes('<table>'));
    assert.ok(html.includes('<th>a</th>'));
    assert.ok(html.includes('<code>x</code>'));
    assert.ok(html.includes('<strong>y</strong>'));
    assert.ok(!html.includes('|---|'));
    assert.ok(!html.includes('**'));
    assert.ok(html.includes('class="md-table" role="region" tabindex="0" aria-label="Table 1"'));
  });

  it('numbers tables per render', () => {
    const t = '| a |\n|---|\n| 1 |\n';
    const html = renderMarkdown(t + '\n' + t, cur);
    assert.ok(html.includes('aria-label="Table 2"'));
    assert.ok(renderMarkdown(t, cur).includes('aria-label="Table 1"'));
  });

  it('renders strikethrough', () => {
    assert.ok(renderMarkdown('~~x~~', cur).includes('<s>x</s>'));
  });

  it('makes fenced code focusable', () => {
    assert.ok(renderMarkdown('```\ncode\n```\n', cur).startsWith('<pre tabindex="0"><code'));
    assert.ok(renderMarkdown('    indented\n', cur).startsWith('<pre tabindex="0"><code'));
  });

  it('strips a BOM', () => {
    assert.match(renderMarkdown('\uFEFF# T', cur), /^<h1 id="t"[^>]*>T<\/h1>/);
  });

  it('shows raw HTML and images as text (AC5)', () => {
    const html = renderMarkdown(fixture('unsafe.md'), cur);
    assert.doesNotMatch(html, /<script/i);
    assert.doesNotMatch(html, /<img/i);
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
    assert.ok(html.includes('an image'));
    assert.ok(!html.includes('href="javascript'));
    assert.ok(html.includes('a script link'));
  });

  it('uses the escaped src when an image has no alt text', () => {
    const html = renderMarkdown('![](x&y.png)', cur);
    assert.ok(!html.includes('<img'));
    assert.ok(html.includes('x&amp;y.png'));
  });

  it('resolves links inside files (AC3)', () => {
    const html = renderMarkdown(fixture('links.md'), cur);
    assert.ok(html.includes('href="/view/002/verification/round-2/report.md"'));
    assert.ok(html.includes('href="/view/002/idea.md#triage"'));
    assert.ok(html.includes('href="/files/002/verification/run-A/02-test.log"'));
    assert.ok(html.includes('href="/view/002/status.md#links"'));
    assert.match(html, /<a href="https:\/\/example\.com\/"[^>]*target="_blank"/);
    assert.match(html, /<a href="https:\/\/example\.com\/"[^>]*rel="noopener noreferrer"/);
    assert.doesNotMatch(html, /href="[^"]*(CLAUDE|\/etc\/passwd|mailto|run-A\/")/);
    assert.ok(html.includes('CLAUDE.md'));
    assert.ok(html.includes('a directory'));
  });

  it('renders the real round-2 report (AC1, read only)', () => {
    const file = path.resolve(import.meta.dirname, '../../../../docs/work-items/002/verification/round-2/report.md');
    const html = renderMarkdown(readFileSync(file, 'utf8'), ['002', 'verification', 'round-2', 'report.md']);
    assert.ok(html.includes('<h1'));
    assert.ok(html.includes('<table>'));
    assert.ok(html.includes('<code>'));
    assert.ok(!html.includes('|---|'));
  });
});
