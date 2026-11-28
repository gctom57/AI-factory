// Pure presentation rules for dashboard text. Shared by the server tests and the Angular app.
// No imports and no DOM or Node APIs: this file is compiled by both TypeScript programs.

export type Tone = 'approved' | 'changes' | 'neutral' | 'unknown';

export interface TextPart {
  kind: 'text' | 'code' | 'date';
  text: string;
}

/** Chooses the chip tone for a gate summary text. The first matching rule wins. */
export function decisionTone(text: string): Tone {
  if (text.trim() === 'unknown') return 'unknown';
  if (/newer, not approved/.test(text)) return 'neutral';
  if (/(^|\s)changes requested(,|$)/.test(text)) return 'changes';
  if (/(^|\s)approved(,|$)/.test(text)) return 'approved';
  return 'neutral';
}

/** Tone of a single decision outcome. */
export function outcomeTone(outcome: 'approved' | 'changes requested'): Tone {
  return outcome === 'approved' ? 'approved' : 'changes';
}

/** Splits text into plain text and date parts. Empty parts are omitted. */
export function splitDates(text: string): TextPart[] {
  const re = /\b\d{4}-\d{2}-\d{2}(?: \d{2}:\d{2})?\b/g;
  const parts: TextPart[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const index = m.index ?? 0;
    if (index > last) parts.push({ kind: 'text', text: text.slice(last, index) });
    parts.push({ kind: 'date', text: m[0] });
    last = index + m[0].length;
  }
  if (last < text.length) parts.push({ kind: 'text', text: text.slice(last) });
  return parts;
}

/**
 * Splits text into backtick code, plain text and dates. An unbalanced final backtick is
 * kept as text, as in the InlineCode component. Empty parts are omitted.
 */
export function splitInlineText(text: string): TextPart[] {
  let parts = text.split('`');
  if (parts.length % 2 === 0) {
    const n = parts.length;
    parts = [...parts.slice(0, n - 2), parts[n - 2] + '`' + parts[n - 1]];
  }
  const result: TextPart[] = [];
  parts.forEach((part, i) => {
    if (part === '') return;
    if (i % 2 === 1) {
      result.push({ kind: 'code', text: part });
    } else {
      result.push(...splitDates(part));
    }
  });
  return result;
}
