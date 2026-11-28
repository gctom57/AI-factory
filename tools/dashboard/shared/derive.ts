// Pure derivation rules for the dashboard: stations, actors, next steps, waits, gate status,
// urgency order, filters, summaries and evidence grouping. Shared by the server and the Angular app.
// No imports and no DOM or Node APIs: this file is compiled by both TypeScript programs.

export type StationId = 'specification' | 'spec-review' | 'implementation' | 'code-review' | 'verification' | 'product-review' | 'ship' | 'shipped';
export type Actor = 'you' | 'claude' | 'other';
export type GateStatus = 'passed' | 'failed' | 'in-progress' | 'not-recorded' | 'not-started';
export type GateKey = 'spec-review' | 'code-review' | 'verification' | 'product-review';

export const STATIONS: ReadonlyArray<{ id: StationId; label: string; stages: readonly number[] }> = [
  { id: 'specification', label: 'Specification', stages: [1, 2, 3] },
  { id: 'spec-review', label: 'Spec review', stages: [4] },
  { id: 'implementation', label: 'Implementation', stages: [5] },
  { id: 'code-review', label: 'Code review', stages: [6] },
  { id: 'verification', label: 'Verification', stages: [7] },
  { id: 'product-review', label: 'Product review', stages: [8] },
  { id: 'ship', label: 'Ship', stages: [9] },
  { id: 'shipped', label: 'Shipped', stages: [10] },
];

export const STAGE_NAMES: Readonly<Record<number, string>> = {
  1: 'Intake',
  2: 'Triage',
  3: 'Specification',
  4: 'Spec review',
  5: 'Implementation',
  6: 'Code review',
  7: 'Verification',
  8: 'Product review',
  9: 'Ship',
  10: 'Monitor',
};

export const GATE_STAGE: Readonly<Record<GateKey, number>> = {
  'spec-review': 4,
  'code-review': 6,
  'verification': 7,
  'product-review': 8,
};

export const GATE_QUESTION: Readonly<Record<GateKey, string>> = {
  'spec-review': 'Is the spec complete, testable and approved before any code is written?',
  'code-review': 'Does the change do what the spec says, safely and readably?',
  'verification': 'Do the tests, checks and end-to-end runs pass on the change?',
  'product-review': 'Does the running result match what was asked for?',
};

export const GATE_STATUS_LABEL: Readonly<Record<GateStatus, string>> = {
  'passed': 'Passed',
  'failed': 'Failed',
  'in-progress': 'In progress',
  'not-recorded': 'Not recorded',
  'not-started': 'Not started',
};

export const ACTOR_LABEL: Readonly<Record<Actor, string>> = {
  you: 'You',
  claude: 'Claude',
  other: 'Other',
};

export const LATE_DAYS = 2;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 86400000;

/** Stage number from a Stage cell such as '5. Implementation (fix)', or null. */
export function stageNumber(stage: string): number | null {
  const m = /^\s*(\d+)\./.exec(stage);
  return m ? Number(m[1]) : null;
}

/** Station that a Stage cell belongs to, or null when the stage cannot be parsed. */
export function stationOf(stage: string): StationId | null {
  const n = stageNumber(stage);
  if (n === null) return null;
  const station = STATIONS.find((s) => s.stages.includes(n));
  return station ? station.id : null;
}

export function stationLabelOf(id: StationId): string {
  const station = STATIONS.find((s) => s.id === id);
  return station ? station.label : id;
}

/** Who acts next, from the first word of the Next actor line. */
export function actorOf(nextActor: string): Actor {
  const t = nextActor.trim();
  if (/^requester\b/i.test(t)) return 'you';
  if (/^claude\b/i.test(t)) return 'claude';
  return 'other';
}

/**
 * Next-step text: the first sentence without its leading 'requester' or 'Claude' word, the
 * following ':', '.', ',' or ';' and whitespace, and one trailing '.'. 'other' is unchanged.
 */
export function nextStepText(firstSentence: string, actor: Actor): string {
  if (actor === 'other') return firstSentence;
  const m = /^(requester|claude)\b/i.exec(firstSentence.trim());
  if (!m) return firstSentence;
  const rest = firstSentence.trim().slice(m[0].length).replace(/^[\s:.,;]+/, '');
  return rest.replace(/\.$/, '');
}

/** Local calendar date as 'YYYY-MM-DD'. */
export function localDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Whole days from one 'YYYY-MM-DD' date to another; never negative; null when either is invalid. */
export function daysBetween(from: string, to: string): number | null {
  const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(from);
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(to);
  if (!a || !b) return null;
  const ms = (m: RegExpExecArray) => Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const days = Math.round((ms(b) - ms(a)) / DAY_MS);
  return Math.max(0, days);
}

export function formatDays(days: number): string {
  return days === 0 ? 'today' : `${days} d`;
}

export function waitInfo(actor: Actor, days: number): { days: number; duration: string; label: string; late: boolean } {
  const duration = formatDays(days);
  let label: string;
  if (actor === 'you') label = `waiting ${duration}`;
  else label = days === 0 ? 'since today' : `for ${duration}`;
  return { days, duration, label, late: actor === 'you' && days >= LATE_DAYS };
}

/** '2026-11-27' → '27 Nov'. Invalid input is returned unchanged. */
export function shortDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const month = MONTHS[Number(m[2]) - 1];
  if (month === undefined) return iso;
  return `${Number(m[3])} ${month}`;
}

export function gateStatus(i: {
  gateStage: number;
  currentStage: number | null;
  latestOutcome: 'approved' | 'changes requested' | null;
  hasEvidenceRows: boolean;
}): GateStatus {
  if (i.currentStage === i.gateStage) return 'in-progress';
  if (i.latestOutcome === 'approved') return 'passed';
  if (i.latestOutcome === 'changes requested') return 'failed';
  if (i.hasEvidenceRows) return 'not-recorded';
  return 'not-started';
}

/** Accessible name and tooltip of a gate status. Backticks are removed. */
export function gateStatusText(gateName: string, status: GateStatus, latestDecisionText: string | null): string {
  const base = `${gateName}: ${GATE_STATUS_LABEL[status]}`;
  let suffix = '';
  if ((status === 'passed' || status === 'failed') && latestDecisionText !== null) {
    suffix = `, ${latestDecisionText}`;
  } else if (status === 'in-progress' && latestDecisionText !== null) {
    suffix = `, latest: ${latestDecisionText}`;
  } else if (status === 'not-recorded') {
    suffix = ', no structured decision';
  }
  return (base + suffix).replace(/`/g, '');
}

export interface ItemFacts {
  id: string;
  station: StationId | null;
  actor: Actor;
  wait: { days: number } | null;
  shipped: { date: string | null } | null;
}

export function isOpen(i: ItemFacts): boolean {
  return i.station !== 'shipped';
}

function urgencyRank(i: ItemFacts): number {
  if (!isOpen(i)) return 2;
  return i.actor === 'you' ? 0 : 1;
}

function compareIds(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Order for the overview: waiting on you, then with Claude or others, then shipped. */
export function compareUrgency(a: ItemFacts, b: ItemFacts): number {
  const ra = urgencyRank(a);
  const rb = urgencyRank(b);
  if (ra !== rb) return ra - rb;
  if (ra === 0) {
    const da = a.wait ? a.wait.days : -1;
    const db = b.wait ? b.wait.days : -1;
    if (da !== db) return db - da;
    return compareIds(a.id, b.id);
  }
  if (ra === 1) {
    const ia = a.station === null ? -1 : STATIONS.findIndex((s) => s.id === a.station);
    const ib = b.station === null ? -1 : STATIONS.findIndex((s) => s.id === b.station);
    if (ia !== ib) return ib - ia;
    return compareIds(a.id, b.id);
  }
  const sa = a.shipped ? a.shipped.date : null;
  const sb = b.shipped ? b.shipped.date : null;
  if (sa !== sb) {
    if (sa === null) return 1;
    if (sb === null) return -1;
    return sa < sb ? 1 : -1;
  }
  return compareIds(b.id, a.id);
}

export interface Filters { stage: StationId | null; who: 'you' | 'claude' | null; }

const STATION_IDS: readonly string[] = STATIONS.map((s) => s.id);

/** Reads ?stage= and ?who=; each invalid value becomes null. */
export function parseFilters(stage: string | null, who: string | null): Filters {
  return {
    stage: stage !== null && STATION_IDS.includes(stage) ? (stage as StationId) : null,
    who: who === 'you' || who === 'claude' ? who : null,
  };
}

export function matchesFilters(i: ItemFacts, f: Filters): boolean {
  return (f.stage === null || i.station === f.stage)
    && (f.who === null || (isOpen(i) && i.actor === f.who));
}

export interface Summary { total: number; open: number; waitingOnYou: number; withClaude: number; longestId: string | null; }

export function summarize(items: readonly ItemFacts[]): Summary {
  const open = items.filter(isOpen);
  let longest: ItemFacts | null = null;
  for (const i of open) {
    if (i.actor !== 'you' || i.wait === null) continue;
    if (longest === null || longest.wait === null
      || i.wait.days > longest.wait.days
      || (i.wait.days === longest.wait.days && compareIds(i.id, longest.id) < 0)) {
      longest = i;
    }
  }
  return {
    total: items.length,
    open: open.length,
    waitingOnYou: open.filter((i) => i.actor === 'you').length,
    withClaude: open.filter((i) => i.actor === 'claude').length,
    longestId: longest ? longest.id : null,
  };
}

/** One entry per station, in STATIONS order. onYou counts open items waiting on you. */
export function stationCounts(items: readonly ItemFacts[]): Array<{ id: StationId; label: string; count: number; onYou: number }> {
  return STATIONS.map((s) => {
    const here = items.filter((i) => i.station === s.id);
    return {
      id: s.id,
      label: s.label,
      count: here.length,
      onYou: here.filter((i) => isOpen(i) && i.actor === 'you').length,
    };
  });
}

/** Evidence rows whose Stage cell has stage number n, in file order. */
export function rowsForStage<R extends { stage: string }>(rows: readonly R[], n: number): R[] {
  return rows.filter((r) => stageNumber(r.stage) === n);
}

export type GateEntry<R, D> = { kind: 'evidence'; row: R } | { kind: 'decision'; decision: D };

function dateKey(date: string | null): string | null {
  const m = date === null ? null : /\d{4}-\d{2}-\d{2}/.exec(date);
  return m ? m[0] : null;
}

/**
 * Evidence rows (file order) followed by decisions (given order), sorted by date ascending.
 * Equal dates keep evidence before decisions; null dates go last.
 */
export function gateEntries<R extends { date: string }, D extends { date: string | null }>(
  rows: readonly R[],
  decisions: readonly D[],
): Array<GateEntry<R, D>> {
  const keyed: Array<{ key: string | null; entry: GateEntry<R, D> }> = [
    ...rows.map((row) => ({ key: dateKey(row.date), entry: { kind: 'evidence' as const, row } })),
    ...decisions.map((decision) => ({ key: dateKey(decision.date), entry: { kind: 'decision' as const, decision } })),
  ];
  keyed.sort((a, b) => {
    if (a.key === b.key) return 0;
    if (a.key === null) return 1;
    if (b.key === null) return -1;
    return a.key < b.key ? -1 : 1;
  });
  return keyed.map((k) => k.entry);
}

export function decisionTitle(d: { round: number | null; outcome: 'approved' | 'changes requested' }): string {
  if (d.round !== null) return `Round ${d.round}: ${d.outcome}`;
  return d.outcome === 'approved' ? 'Approved' : 'Changes requested';
}

/**
 * Evidence rows whose stage is not one of the four gate stages, grouped by stage number
 * ascending (unparseable stages last, heading 'Other'). Rows keep file order within a group.
 */
export function groupOtherStages<R extends { stage: string }>(rows: readonly R[]): Array<{ stage: number | null; heading: string; rows: R[] }> {
  const gateStages: readonly number[] = Object.values(GATE_STAGE);
  const groups = new Map<number | null, R[]>();
  for (const row of rows) {
    const n = stageNumber(row.stage);
    if (n !== null && gateStages.includes(n)) continue;
    const list = groups.get(n) ?? [];
    list.push(row);
    groups.set(n, list);
  }
  const keys = [...groups.keys()].sort((a, b) => {
    if (a === b) return 0;
    if (a === null) return 1;
    if (b === null) return -1;
    return a - b;
  });
  return keys.map((n) => {
    let heading: string;
    if (n === null) heading = 'Other';
    else if (STAGE_NAMES[n] !== undefined) heading = `${n}. ${STAGE_NAMES[n]}`;
    else heading = `${n}.`;
    return { stage: n, heading, rows: groups.get(n) ?? [] };
  });
}
