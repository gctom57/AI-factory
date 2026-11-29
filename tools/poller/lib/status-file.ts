// Small, careful edits to a work item's status.md: header fields, the Projects table,
// History and Evidence lines, and reading the latest approval. Keeps the file's line endings.

export interface ProjectRow {
  project: string;
  branch: string;
  worktree: string;
  commit: string;
  pr: string;
  state: string;
}

export class StatusFile {
  lines: string[];
  readonly eol: string;

  constructor(text: string) {
    this.eol = text.includes('\r\n') ? '\r\n' : '\n';
    const t = text.startsWith('﻿') ? text.slice(1) : text;
    this.lines = t.split(/\r?\n/);
  }

  toString(): string {
    return this.lines.join(this.eol);
  }

  private headerEnd(): number {
    const i = this.lines.findIndex((l) => /^##\s/.test(l));
    return i < 0 ? this.lines.length : i;
  }

  field(name: string): string | null {
    const re = new RegExp(`^\\s*-\\s+\\*\\*${escapeRe(name)}:\\*\\*\\s*(.*)$`);
    for (const l of this.lines.slice(0, this.headerEnd())) {
      const m = re.exec(l);
      if (m) return (m[1] ?? '').trim();
    }
    return null;
  }

  /** Replaces a header field; adds it after the last header field when missing. */
  setField(name: string, value: string): void {
    const re = new RegExp(`^(\\s*-\\s+\\*\\*${escapeRe(name)}:\\*\\*)\\s*.*$`);
    const end = this.headerEnd();
    for (let i = 0; i < end; i++) {
      if (re.test(this.lines[i] ?? '')) {
        this.lines[i] = `- **${name}:** ${value}`;
        return;
      }
    }
    let last = -1;
    for (let i = 0; i < end; i++) if (/^\s*-\s+\*\*[^*]+:\*\*/.test(this.lines[i] ?? '')) last = i;
    this.lines.splice(last >= 0 ? last + 1 : end, 0, `- **${name}:** ${value}`);
  }

  private section(name: string): { start: number; end: number } | null {
    const start = this.lines.findIndex((l) => new RegExp(`^##\\s+${escapeRe(name)}\\s*$`).test(l));
    if (start < 0) return null;
    let end = this.lines.length;
    for (let i = start + 1; i < this.lines.length; i++) {
      if (/^#{1,2}\s/.test(this.lines[i] ?? '')) {
        end = i;
        break;
      }
    }
    return { start, end };
  }

  /** Rows of the `## Projects` table, or null when there is no such table. */
  projects(): ProjectRow[] | null {
    const sec = this.section('Projects');
    if (!sec) return null;
    const rows: ProjectRow[] = [];
    let seenHeader = false;
    for (let i = sec.start + 1; i < sec.end; i++) {
      const l = this.lines[i] ?? '';
      if (!l.startsWith('|')) continue;
      if (!seenHeader) {
        seenHeader = true;
        continue;
      }
      if (/^\|\s*:?-{3,}/.test(l)) continue;
      const c = splitRow(l);
      rows.push({
        project: plain(c[0]), branch: plain(c[1]), worktree: plain(c[2]), commit: plain(c[3]),
        pr: prUrl(c[4] ?? ''), state: plain(c[5]),
      });
    }
    return rows;
  }

  /** Rewrites the Projects table (creating the section before `## Approval` when missing). */
  setProjects(rows: readonly ProjectRow[]): void {
    const table = [
      '| Project | Branch | Worktree | Commit | PR | State |',
      '|---|---|---|---|---|---|',
      ...rows.map((r) => `| ${r.project} | ${code(r.branch)} | ${code(r.worktree)} | ${code(r.commit)} | ${prCell(r.pr)} | ${r.state || '—'} |`),
    ];
    const sec = this.section('Projects');
    if (sec) {
      let first = -1;
      let last = -1;
      for (let i = sec.start + 1; i < sec.end; i++) {
        if ((this.lines[i] ?? '').startsWith('|')) {
          if (first < 0) first = i;
          last = i;
        }
      }
      if (first < 0) this.lines.splice(sec.start + 1, 0, '', ...table);
      else this.lines.splice(first, last - first + 1, ...table);
      return;
    }
    const approval = this.section('Approval');
    const at = approval ? approval.start : this.headerEnd();
    this.lines.splice(at, 0, '## Projects', '', ...table, '');
  }

  appendHistory(line: string): void {
    const sec = this.section('History');
    if (!sec) {
      while (this.lines.length > 0 && this.lines[this.lines.length - 1] === '') this.lines.pop();
      this.lines.push('', '## History', '', `- ${line}`, '');
      return;
    }
    let last = sec.start;
    for (let i = sec.start + 1; i < sec.end; i++) if ((this.lines[i] ?? '').trim() !== '') last = i;
    const insertAt = last === sec.start ? sec.start + 2 : last + 1;
    if (last === sec.start && (this.lines[sec.start + 1] ?? '') !== '') this.lines.splice(sec.start + 1, 0, '');
    this.lines.splice(insertAt, 0, `- ${line}`);
  }

  /** Appends a row to the `## Evidence` table; does nothing when there is no table. */
  appendEvidence(cells: readonly string[]): boolean {
    const sec = this.section('Evidence');
    if (!sec) return false;
    let last = -1;
    for (let i = sec.start + 1; i < sec.end; i++) if ((this.lines[i] ?? '').startsWith('|')) last = i;
    if (last < 0) return false;
    this.lines.splice(last + 1, 0, `| ${cells.map((c) => c.replaceAll('|', '\\|')).join(' | ')} |`);
    return true;
  }

  /** The most recent approval record: approved file path and content hash. */
  latestApproval(): { file: string; hash: string } | null {
    const sec = this.section('Approval');
    if (!sec) return null;
    let found: { file: string; hash: string } | null = null;
    let file: string | null = null;
    for (let i = sec.start + 1; i < sec.end; i++) {
      const l = this.lines[i] ?? '';
      if (!l.startsWith('|')) continue;
      const c = splitRow(l);
      if (c[0] === 'Approved file') file = plain(c[1]);
      else if (c[0]?.startsWith('Content hash') && file) {
        found = { file, hash: plain(c[1]) };
        file = null;
      }
    }
    return found;
  }
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const out: string[] = [];
  let cur = '';
  let inCode = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '`') inCode = !inCode;
    if (ch === '\\' && s[i + 1] === '|' && !inCode) {
      cur += '|';
      i++;
    } else if (ch === '|' && !inCode) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function plain(cell: string | undefined): string {
  const t = (cell ?? '').replaceAll('`', '').trim();
  return t === '—' || t === '-' || t.toLowerCase() === 'none' ? '' : t;
}

function prUrl(cell: string): string {
  return /\((https?:\/\/[^)\s]+)\)/.exec(cell)?.[1] ?? /(https?:\/\/\S+)/.exec(cell)?.[1] ?? '';
}

function code(v: string): string {
  return v === '' ? '—' : `\`${v}\``;
}

function prCell(url: string): string {
  if (url === '') return '—';
  const n = /\/pull\/(\d+)/.exec(url)?.[1];
  return `[${n ? `#${n}` : 'PR'}](${url})`;
}
