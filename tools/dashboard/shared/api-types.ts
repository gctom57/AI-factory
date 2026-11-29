// Data contract of GET /api/work-items. Types only (imported with `import type`).
export type GateId = 'spec-review' | 'code-review' | 'verification' | 'product-review';
export type Outcome = 'approved' | 'changes requested';
export type StationId = 'specification' | 'spec-review' | 'implementation' | 'code-review' | 'verification' | 'product-review' | 'ship' | 'shipped';
export type Actor = 'you' | 'claude' | 'other';
export type GateStatus = 'passed' | 'failed' | 'in-progress' | 'not-recorded' | 'not-started';
/** Wait since the item's last dated History line. */
export interface Wait { days: number; duration: string /* 'today' | '1 d' | '3 d' */; label: string /* 'waiting 3 d' | 'waiting today' | 'for 1 d' | 'since today' */; late: boolean; }
/** One History list line. date: 'YYYY-MM-DD' or null when the line has no leading date. */
export interface HistoryLine { date: string | null; text: Segment[]; }
/** Inline Markdown piece of an evidence cell. href: '/files/...' URL optionally ending in '#fragment' copied from the Markdown link, http(s) URL, or null (always null for text/code). */
export interface Segment { kind: 'text' | 'code' | 'link'; text: string; href: string | null; }
/** Ready-to-show cell. text may contain `code spans`. href: '/files/...' URL optionally ending in '#fragment', http(s) URL, or null. */
export interface Cell { text: string; href: string | null; }
export interface GateDecision {
  label: string;            // 'spec-v3' or short hash 'b1b5c98'
  outcome: Outcome;
  date: string | null;      // 'YYYY-MM-DD'
  round: number | null;     // feedback-file round; null for spec review
  text: string;             // 'spec-v3 approved, 2026-11-27' | '`b1b5c98` approved, 2026-11-27'
  href: string | null;      // file the decision comes from
}
export interface Gate {
  id: GateId;
  name: 'Spec review' | 'Code review' | 'Verification' | 'Product review';
  summary: Cell;               // overview cell
  decisions: GateDecision[];   // oldest first; last = latest
  status: GateStatus;
  statusText: string;          // '<Gate>: <Label>' plus a decision suffix; no backticks
}
export interface EvidenceRow { stage: string; evidence: Segment[]; date: string; model: string; workflowRevision: string; }
/** One row of the status.md `## Projects` table (multi-project and Jira work items). */
export interface WorkItemProject {
  project: string;             // registry project ID
  branch: string;              // '' when not set
  worktree: string;            // '' when not created yet
  commit: string;              // short hash or ''
  pr: string;                  // PR URL or ''
  state: string;               // free text, e.g. 'PR open'
}
/** Jira link of a work item whose ID is a Jira key. */
export interface WorkItemJira {
  key: string;                 // 'BVS-123'
  url: string | null;          // ticket URL from status.md or jira.json
  flags: string[];             // poller notices for the requester, e.g. 'Ticket changed in Jira on 2026-11-30'
}
export interface WorkItem {
  id: string;                  // '002' or a Jira key 'BVS-123'
  title: string;               // or 'unknown'
  stage: string;               // or 'unknown'
  nextActor: string;           // full text or 'unknown'
  nextActorShort: string;      // first sentence or 'unknown'
  note: 'status.md missing' | 'status.md unreadable' | null;
  statusHref: string | null;   // '/files/002/status.md'; null when missing/unreadable
  gates: Gate[];               // always 4, in GateId order above
  evidence: { summary: Cell; rows: EvidenceRow[] };
  station: StationId | null;   // null when the stage cannot be parsed
  stationLabel: string;        // 'Spec review', or the raw stage when station is null
  actor: Actor;
  nextStep: string;            // may contain `code`; '' when nothing remains; 'unknown' when next actor unknown
  wait: Wait | null;           // null when shipped or no dated History line
  shipped: { date: string | null; label: string } | null; // non-null iff station === 'shipped'; label 'Shipped 27 Nov' or 'Shipped'
  history: HistoryLine[];      // file order
  jira: WorkItemJira | null;   // non-null iff id is a Jira key
  projects: WorkItemProject[]; // empty when status.md has no Projects table
}
export interface WorkItemsResponse { readAt: string /* server local 'YYYY-MM-DD HH:MM' */; workItems: WorkItem[]; }

