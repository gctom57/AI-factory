// Reads docs/work-items/<id>/ (NNN or a Jira key) and builds the GET /api/work-items payload. Read-only.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type {
  Cell, EvidenceRow, Gate, GateDecision, GateId, GateStatus, HistoryLine, Outcome, Segment, WorkItem, WorkItemJira,
  WorkItemProject, WorkItemsResponse,
} from '../shared/api-types.ts';
import type { JiraRecord } from '../shared/config.ts';
import { compareWorkItemIds, JIRA_ISSUE_KEY_RE, jiraFlags, WORK_ITEM_ID_RE } from '../shared/config.ts';
import {
  actorOf, daysBetween, gateStatus, gateStatusText, localDate, nextStepText, shortDate, stageNumber,
  stationLabelOf, stationOf, waitInfo,
} from '../shared/derive.ts';

const UNKNOWN = 'unknown';
const DATE_RE = /\d{4}-\d{2}-\d{2}/;
const GATE_DEFS: Array<{ id: GateId; name: Gate['name']; number: number }> = [
  { id: 'spec-review', name: 'Spec review', number: 4 },
  { id: 'code-review', name: 'Code review', number: 6 },
  { id: 'verification', name: 'Verification', number: 7 },
  { id: 'product-review', name: 'Product review', number: 8 },
];
/** A gate before its derived status fields are added. */
type GateBase = Omit<Gate, 'status' | 'statusText'>;

function gateNumberOf(id: GateId): number {
  return GATE_DEFS.find((d) => d.id === id)?.number ?? -1;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatReadAt(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function firstSentence(text: string): string {
  let inCode = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '`') {
      inCode = !inCode;
    } else if (!inCode && (c === '.' || c === '!' || c === '?')) {
      if (i + 1 >= text.length || /\s/.test(text[i + 1])) return text.slice(0, i + 1);
    }
  }
  return text;
}

export function splitTableRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells: string[] = [];
  let cur = '';
  let inCode = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '`') {
      inCode = !inCode;
      cur += c;
    } else if (c === '\\' && s[i + 1] === '|' && !inCode) {
      cur += '|';
      i++;
    } else if (c === '|' && !inCode) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  cells.push(cur.trim());
  while (cells.length < 5) cells.push('');
  return cells;
}

export function toFileUrl(workItemId: string, target: string): string | null {
  if (/^https?:\/\//i.test(target)) return target;
  if (target === '' || /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('/') || target.startsWith('#')) {
    return null;
  }
  let t = target;
  let fragment = '';
  const hash = t.indexOf('#');
  if (hash >= 0) {
    fragment = t.slice(hash + 1);
    t = t.slice(0, hash);
  }
  const q = t.indexOf('?');
  if (q >= 0) t = t.slice(0, q);
  if (t === '' || t.endsWith('/')) return null;
  const stack: string[] = [workItemId];
  for (const raw of t.split('/')) {
    let seg: string;
    try {
      seg = decodeURIComponent(raw);
    } catch {
      return null;
    }
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      if (stack.length === 0) return null;
      stack.pop();
      continue;
    }
    stack.push(seg);
  }
  if (stack.length === 0) return null;
  return '/files/' + stack.map(encodeURIComponent).join('/') + (fragment !== '' ? '#' + fragment : '');
}

function withoutFragment(href: string): string {
  const i = href.indexOf('#');
  return i >= 0 ? href.slice(0, i) : href;
}

export function parseInline(text: string, workItemId: string): Segment[] {
  const out: Segment[] = [];
  const re = /`([^`]+)`|\[([^\]]*)\]\(([^)\s]*)\)/g;
  let last = 0;
  const pushText = (t: string): void => {
    if (t !== '') out.push({ kind: 'text', text: t, href: null });
  };
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    pushText(text.slice(last, m.index));
    if (m[1] !== undefined) {
      out.push({ kind: 'code', text: m[1], href: null });
    } else {
      out.push({ kind: 'link', text: (m[2] ?? '').replaceAll('`', ''), href: toFileUrl(workItemId, m[3] ?? '') });
    }
    last = m.index + m[0].length;
  }
  pushText(text.slice(last));
  return out;
}

function splitLines(raw: string): string[] {
  const t = raw.startsWith('﻿') ? raw.slice(1) : raw;
  return t.split(/\r?\n/).map((l) => l.trimEnd());
}

function parseOutcomeValue(v: string): Outcome | null {
  const x = v.trim().toLowerCase();
  return x === 'approved' || x === 'changes requested' ? x : null;
}

export function parseFeedbackRounds(text: string): Array<{ round: number; outcome: Outcome; date: string | null }> {
  const lines = splitLines(text);
  const sections: Array<{ date: string | null; lines: string[] }> = [];
  let cur: { date: string | null; lines: string[] } | null = null;
  for (const line of lines) {
    const m = /^## Feedback \(verbatim\)(?:,\s*(\d{4}-\d{2}-\d{2}))?/.exec(line);
    if (m) {
      cur = { date: m[1] ?? null, lines: [] };
      sections.push(cur);
    } else if (cur && /^#{1,2}\s/.test(line)) {
      cur = null;
    } else if (cur) {
      cur.lines.push(line);
    }
  }
  const out: Array<{ round: number; outcome: Outcome; date: string | null }> = [];
  sections.forEach((s, idx) => {
    let round: number | null = null;
    let outcome: Outcome | null | undefined;
    for (const l of s.lines) {
      if (round === null) {
        const r = /^\s*-\s+\*\*Round:\*\*\s*(\d+)/.exec(l);
        if (r) round = Number(r[1]);
      }
      if (outcome === undefined) {
        const o = /^\s*-\s+\*\*Outcome:\*\*\s*(.*)$/.exec(l);
        if (o) outcome = parseOutcomeValue(o[1] ?? '');
      }
    }
    if (!outcome) return;
    out.push({ round: round ?? idx + 1, outcome, date: s.date });
  });
  return out;
}

function sectionLines(lines: string[], name: string): string[] | null {
  const head = new RegExp(`^##\\s+${name}\\s*$`);
  const start = lines.findIndex((l) => head.test(l));
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^#{1,2}\s/.test(lines[i] ?? '')) {
      end = i;
      break;
    }
  }
  return lines.slice(start + 1, end);
}

function parseStatusLines(lines: string[], workItemId: string) {
  let firstSection = lines.findIndex((l) => /^##\s/.test(l));
  if (firstSection < 0) firstSection = lines.length;
  const found: Record<string, string> = {};
  for (const l of lines.slice(0, firstSection)) {
    const m = /^\s*-\s+\*\*(Title|Current stage|Next actor|Jira):\*\*\s*(.*)$/.exec(l);
    if (m && found[m[1] as string] === undefined) found[m[1] as string] = (m[2] ?? '').trim();
  }
  const title = found['Title'] || UNKNOWN;
  const stage = found['Current stage'] || UNKNOWN;
  const nextActor = found['Next actor'] || UNKNOWN;
  const jiraUrl = /\((https?:\/\/[^)\s]+)\)/.exec(found['Jira'] ?? '')?.[1] ?? /(https?:\/\/\S+)/.exec(found['Jira'] ?? '')?.[1] ?? null;

  const projects: WorkItemProject[] = [];
  const proj = sectionLines(lines, 'Projects');
  if (proj) {
    const h = proj.findIndex((l) => l.startsWith('|'));
    if (h >= 0) {
      let i = h + 1;
      if (/^\|\s*:?-{3,}/.test(proj[i] ?? '')) i++;
      for (; i < proj.length && (proj[i] ?? '').startsWith('|'); i++) {
        const c = splitTableRow(proj[i] as string).map(plainCell);
        while (c.length < 6) c.push('');
        if (c[0] === '') continue;
        const prCell = splitTableRow(proj[i] as string)[4] ?? '';
        const prUrl = /\((https?:\/\/[^)\s]+)\)/.exec(prCell)?.[1] ?? /(https?:\/\/\S+)/.exec(prCell)?.[1] ?? '';
        projects.push({
          project: c[0] as string, branch: c[1] as string, worktree: c[2] as string,
          commit: c[3] as string, pr: prUrl, state: c[5] as string,
        });
      }
    }
  }

  const approvals: Array<{ revision: number; date: string | null }> = [];
  const appr = sectionLines(lines, 'Approval');
  if (appr) {
    let current: { revision: number; date: string | null } | null = null;
    for (const l of appr) {
      if (!l.startsWith('|')) continue;
      const cells = splitTableRow(l);
      if (cells[0] === 'Approved file') {
        const m = /spec-v(\d+)\.md/.exec(cells[1] ?? '');
        current = m ? { revision: Number(m[1]), date: null } : null;
        if (current) approvals.push(current);
      } else if (cells[0] === 'Date' && current) {
        const d = DATE_RE.exec(cells[1] ?? '');
        current.date = d ? d[0] : null;
      }
    }
  }

  let evidence: EvidenceRow[] | null = null;
  const ev = sectionLines(lines, 'Evidence');
  if (ev) {
    const h = ev.findIndex((l) => l.startsWith('|'));
    if (h >= 0) {
      let i = h + 1;
      if (/^\|\s*:?-{3,}/.test(ev[i] ?? '')) i++;
      evidence = [];
      for (; i < ev.length && (ev[i] ?? '').startsWith('|'); i++) {
        const c = splitTableRow(ev[i] as string);
        evidence.push({
          stage: c[0] as string,
          evidence: parseInline(c[1] as string, workItemId),
          date: c[2] as string,
          model: c[3] as string,
          workflowRevision: c[4] as string,
        });
      }
    }
  }
  const history: HistoryLine[] = [];
  for (const l of sectionLines(lines, 'History') ?? []) {
    const m = /^\s*[-*]\s+(.*)$/.exec(l);
    if (!m) continue;
    const inner = m[1] ?? '';
    const d = /^(\d{4}-\d{2}-\d{2}):\s*(.*)$/.exec(inner);
    if (d) history.push({ date: d[1] ?? null, text: parseInline(d[2] ?? '', workItemId) });
    else history.push({ date: null, text: parseInline(inner, workItemId) });
  }
  return { title, stage, nextActor, approvals, evidence, history, jiraUrl, projects };
}

/** Table cell text without code backticks; '—', '-' and 'none' mean empty. */
function plainCell(cell: string): string {
  const t = cell.replaceAll('`', '').trim();
  return t === '—' || t === '-' || t.toLowerCase() === 'none' ? '' : t;
}

export function parseStatus(text: string, workItemId: string): {
  title: string; stage: string; nextActor: string; jiraUrl: string | null; projects: WorkItemProject[];
  approvals: Array<{ revision: number; date: string | null }>;
  evidence: EvidenceRow[] | null;
  history: HistoryLine[];
} {
  return parseStatusLines(splitLines(text), workItemId);
}

function unknownItem(id: string, note: WorkItem['note']): WorkItem {
  return {
    id, title: UNKNOWN, stage: UNKNOWN, nextActor: UNKNOWN, nextActorShort: UNKNOWN,
    note, statusHref: null,
    gates: GATE_DEFS.map((g) => ({
      id: g.id, name: g.name, summary: { text: UNKNOWN, href: null }, decisions: [],
      status: 'not-started' as GateStatus, statusText: gateStatusText(g.name, 'not-started', null),
    })),
    evidence: { summary: { text: UNKNOWN, href: null }, rows: [] },
    station: null, stationLabel: UNKNOWN, actor: 'other', nextStep: UNKNOWN,
    wait: null, shipped: null, history: [],
    jira: JIRA_ISSUE_KEY_RE.test(id) ? { key: id, url: null, flags: [] } : null,
    projects: [],
  };
}

async function readJira(itemDir: string, id: string, statusUrl: string | null): Promise<WorkItemJira | null> {
  if (!JIRA_ISSUE_KEY_RE.test(id)) return null;
  let record: JiraRecord | null = null;
  try {
    record = JSON.parse(await readFile(path.join(itemDir, 'jira.json'), 'utf8')) as JiraRecord;
  } catch {
    record = null;
  }
  let flags: string[] = [];
  try {
    flags = record ? jiraFlags({ ...record, flags: record.flags ?? {} }) : [];
  } catch {
    flags = ['jira.json is unreadable'];
  }
  const url = statusUrl ?? (record && typeof record.url === 'string' && /^https?:\/\//.test(record.url) ? record.url : null);
  return { key: id, url, flags };
}

/** Adds the gate status and its accessible text, from the latest decision and the current stage. */
function withStatus(g: GateBase, gateNumber: number, stageNo: number | null, rows: readonly EvidenceRow[]): Gate {
  const latest = g.decisions.at(-1) ?? null;
  const status = gateStatus({
    gateStage: gateNumber,
    currentStage: stageNo,
    latestOutcome: latest ? latest.outcome : null,
    hasEvidenceRows: rows.some((r) => stageNumber(r.stage) === gateNumber),
  });
  return { ...g, status, statusText: gateStatusText(g.name, status, latest ? latest.text : null) };
}

function decisionText(label: string, outcome: Outcome, date: string | null): string {
  return `${label} ${outcome}` + (date !== null ? `, ${date}` : '');
}

async function safeReaddir(dir: string): Promise<string[]> {
  try {
    return await readdir(dir);
  } catch {
    return [];
  }
}

async function buildSpecReviewGate(
  itemDir: string, id: string, statusHref: string,
  approvals: Array<{ revision: number; date: string | null }>,
): Promise<GateBase> {
  const names = await safeReaddir(itemDir);
  let latest: number | null = null;
  const reviewKs: number[] = [];
  for (const n of names) {
    const s = /^spec-v(\d+)\.md$/.exec(n);
    if (s) latest = Math.max(latest ?? 0, Number(s[1]));
    const r = /^review-v(\d+)\.md$/.exec(n);
    if (r) reviewKs.push(Number(r[1]));
  }
  type D = GateDecision & { k: number };
  const decisions: D[] = [];
  for (const k of reviewKs) {
    let outcome: Outcome = 'changes requested';
    let date: string | null = null;
    try {
      const lines = splitLines(await readFile(path.join(itemDir, `review-v${k}.md`), 'utf8'));
      const o = lines.map((l) => /^\s*-\s+\*\*Outcome:\*\*\s*(.*)$/.exec(l)).find((m) => m !== null);
      if (o && (o[1] ?? '').trim().toLowerCase().startsWith('approved')) outcome = 'approved';
      const d = lines.map((l) => /^\s*-\s+\*\*Date:\*\*\s*(.*)$/.exec(l)).find((m) => m !== null);
      if (d) date = DATE_RE.exec(d[1] ?? '')?.[0] ?? null;
    } catch {
      // unreadable review file: keep defaults
    }
    const label = `spec-v${k}`;
    decisions.push({ k, label, outcome, date, round: null, text: decisionText(label, outcome, date), href: `/files/${id}/review-v${k}.md` });
  }
  const approvalDecisions: D[] = approvals.map((a) => {
    const label = `spec-v${a.revision}`;
    return { k: a.revision, label, outcome: 'approved', date: a.date, round: null, text: decisionText(label, 'approved', a.date), href: statusHref };
  });
  decisions.push(...approvalDecisions);
  // stable sort: by K, changes requested before approved
  decisions.sort((a, b) => a.k - b.k || (a.outcome === b.outcome ? 0 : a.outcome === 'changes requested' ? -1 : 1));

  let summary: Cell;
  if (approvalDecisions.length > 0) {
    let a = approvalDecisions[0] as D;
    for (const x of approvalDecisions) if (x.k >= a.k) a = x;
    if (latest === null || a.k >= latest) {
      summary = { text: a.text, href: statusHref };
    } else {
      summary = { text: `spec-v${a.k} approved; spec-v${latest} newer, not approved`, href: statusHref };
    }
  } else {
    const rev = latest !== null ? decisions.find((d) => d.k === latest && !approvals.some((a) => a.revision === d.k)) : undefined;
    if (latest !== null && rev) summary = { text: rev.text, href: rev.href };
    else if (latest !== null) summary = { text: `no decision yet (latest: spec-v${latest})`, href: `/files/${id}/spec-v${latest}.md` };
    else summary = { text: 'none', href: null };
  }
  const plain: GateDecision[] = decisions.map(({ k: _k, ...rest }) => rest);
  return { id: 'spec-review', name: 'Spec review', summary, decisions: plain };
}

async function buildItem(workItemsDir: string, id: string, today: string): Promise<WorkItem> {
  const itemDir = path.join(workItemsDir, id);
  let raw: string;
  try {
    raw = await readFile(path.join(itemDir, 'status.md'), 'utf8');
  } catch (e) {
    const code = (e as NodeJS.ErrnoException | undefined)?.code;
    return unknownItem(id, code === 'ENOENT' ? 'status.md missing' : 'status.md unreadable');
  }
  const statusHref = `/files/${id}/status.md`;
  const p = parseStatus(raw, id);
  const rows = p.evidence ?? [];

  // evidence summary
  let evSummary: Cell;
  if (p.evidence === null) {
    evSummary = { text: UNKNOWN, href: null };
  } else if (rows.length === 0) {
    evSummary = { text: '0 rows', href: null };
  } else {
    const lastRow = rows[rows.length - 1] as EvidenceRow;
    const link = lastRow.evidence.find((s) => s.kind === 'link');
    evSummary = { text: `${rows.length} rows; latest: ${lastRow.stage}`, href: link?.href ?? null };
  }

  // feedback files
  const feedbackNames = await safeReaddir(path.join(itemDir, 'feedback'));
  const byGate = new Map<string, Array<{ name: string; hash: string; href: string }>>();
  for (const n of feedbackNames) {
    const m = /^(code-review|verification|product-review)-([0-9a-f]{7,40})\.md$/.exec(n);
    if (!m) continue;
    const list = byGate.get(m[1] as string) ?? [];
    list.push({ name: n, hash: m[2] as string, href: `/files/${id}/feedback/${n}` });
    byGate.set(m[1] as string, list);
  }
  const anyFeedback = byGate.size > 0;
  const stageNum = /^(\d+)\./.exec(p.stage);
  const stageNo = stageNumber(p.stage);

  const gates: Gate[] = [withStatus(
    await buildSpecReviewGate(itemDir, id, statusHref, p.approvals),
    gateNumberOf('spec-review'), stageNo, rows,
  )];
  for (const def of GATE_DEFS.slice(1)) {
    const files = byGate.get(def.id) ?? [];
    const keyed = files.map((f) => {
      let key: [number, number] | null = null;
      rows.forEach((r, ri) => {
        r.evidence.forEach((s, si) => {
          if (s.kind === 'link' && s.href !== null && withoutFragment(s.href) === f.href) key = [ri, si];
        });
      });
      return { f, key: key as [number, number] | null };
    });
    const unlinked = keyed.filter((k) => k.key === null).sort((a, b) => (a.f.name < b.f.name ? -1 : a.f.name > b.f.name ? 1 : 0));
    const linked = keyed.filter((k) => k.key !== null).sort((a, b) => {
      const ka = a.key as [number, number];
      const kb = b.key as [number, number];
      return ka[0] - kb[0] || ka[1] - kb[1];
    });
    const decisions: GateDecision[] = [];
    for (const { f } of [...unlinked, ...linked]) {
      let text: string;
      try {
        text = await readFile(path.join(itemDir, 'feedback', f.name), 'utf8');
      } catch {
        continue;
      }
      const rounds = parseFeedbackRounds(text).sort((a, b) => a.round - b.round);
      for (const r of rounds) {
        decisions.push({
          label: f.hash, outcome: r.outcome, date: r.date, round: r.round,
          text: decisionText(`\`${f.hash}\``, r.outcome, r.date), href: f.href,
        });
      }
    }
    let summary: Cell;
    const last = decisions[decisions.length - 1];
    if (last) {
      summary = { text: last.text, href: last.href };
    } else if (!anyFeedback) {
      if (!stageNum) summary = { text: UNKNOWN, href: null };
      else if (Number(stageNum[1]) > def.number) summary = { text: 'not in a structured record', href: statusHref };
      else summary = { text: 'none', href: null };
    } else {
      summary = { text: 'none', href: null };
    }
    gates.push(withStatus({ id: def.id, name: def.name, summary, decisions }, def.number, stageNo, rows));
  }

  // station, actor and next step
  const station = stationOf(p.stage);
  const actor = actorOf(p.nextActor);
  const nextActorShort = p.nextActor === UNKNOWN ? UNKNOWN : firstSentence(p.nextActor) || UNKNOWN;
  const nextStep = p.nextActor === UNKNOWN ? UNKNOWN : nextStepText(nextActorShort, actor);

  // last dated History line
  let lastDate: string | null = null;
  for (const h of p.history) if (h.date !== null) lastDate = h.date;

  // shipped date: last Ship evidence row with a date, otherwise the last History date
  let shipped: WorkItem['shipped'] = null;
  if (station === 'shipped') {
    let shipDate = lastDate;
    for (const r of rows) {
      if (stageNumber(r.stage) !== 9) continue;
      const d = DATE_RE.exec(r.date);
      if (d) shipDate = d[0];
    }
    shipped = { date: shipDate, label: shipDate !== null ? `Shipped ${shortDate(shipDate)}` : 'Shipped' };
  }

  // wait since the last dated History line, for open items only
  let wait: WorkItem['wait'] = null;
  if (station !== 'shipped' && lastDate !== null) {
    const days = daysBetween(lastDate, today);
    if (days !== null) wait = waitInfo(actor, days);
  }

  return {
    id, title: p.title, stage: p.stage, nextActor: p.nextActor,
    nextActorShort,
    note: null, statusHref, gates,
    evidence: { summary: evSummary, rows },
    station, stationLabel: station ? stationLabelOf(station) : p.stage,
    actor, nextStep, wait, shipped, history: p.history,
    jira: await readJira(itemDir, id, p.jiraUrl),
    projects: p.projects,
  };
}

async function buildItemSafe(workItemsDir: string, id: string, today: string): Promise<WorkItem> {
  try {
    return await buildItem(workItemsDir, id, today);
  } catch {
    return unknownItem(id, 'status.md unreadable');
  }
}

export async function readWorkItem(workItemsDir: string, id: string, now?: Date): Promise<WorkItem> {
  return buildItemSafe(workItemsDir, id, localDate(now ?? new Date()));
}

export async function readWorkItems(workItemsDir: string, now?: Date): Promise<WorkItemsResponse> {
  const at = now ?? new Date();
  const readAt = formatReadAt(at);
  const today = localDate(at);
  let entries;
  try {
    entries = await readdir(workItemsDir, { withFileTypes: true });
  } catch {
    return { readAt, workItems: [] };
  }
  const ids = entries.filter((e) => e.isDirectory() && WORK_ITEM_ID_RE.test(e.name)).map((e) => e.name).sort(compareWorkItemIds);
  const workItems: WorkItem[] = [];
  for (const id of ids) workItems.push(await buildItemSafe(workItemsDir, id, today));
  return { readAt, workItems };
}
