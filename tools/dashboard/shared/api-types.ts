// Data contract of GET /api/work-items. Types only (imported with `import type`).
export type GateId = 'spec-review' | 'code-review' | 'verification' | 'product-review';
export type Outcome = 'approved' | 'changes requested';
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
}
export interface EvidenceRow { stage: string; evidence: Segment[]; date: string; model: string; workflowRevision: string; }
export interface WorkItem {
  id: string;                  // '002'
  title: string;               // or 'unknown'
  stage: string;               // or 'unknown'
  nextActor: string;           // full text or 'unknown'
  nextActorShort: string;      // first sentence or 'unknown'
  note: 'status.md missing' | 'status.md unreadable' | null;
  statusHref: string | null;   // '/files/002/status.md'; null when missing/unreadable
  gates: Gate[];               // always 4, in GateId order above
  evidence: { summary: Cell; rows: EvidenceRow[] };
}
export interface WorkItemsResponse { readAt: string /* server local 'YYYY-MM-DD HH:MM' */; workItems: WorkItem[]; }
