// Offline tests for shared/derive.ts: stations, actors, next steps, waits, gate status, urgency,
// filters, summaries and evidence grouping.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  actorOf, compareUrgency, daysBetween, decisionTitle, gateEntries, gateStatus, gateStatusText,
  groupOtherStages, matchesFilters, nextStepText, parseFilters, shortDate, stageNumber,
  stationCounts, stationOf, summarize, waitInfo, formatDays,
} from '../../shared/derive.ts';
import type { ItemFacts } from '../../shared/derive.ts';

describe('stageNumber', () => {
  it('reads the leading stage number', () => {
    assert.equal(stageNumber('10. Monitor'), 10);
    assert.equal(stageNumber('5. Implementation (fix)'), 5);
    assert.equal(stageNumber('unknown'), null);
  });
});

describe('stationOf', () => {
  it('maps stages to stations', () => {
    assert.equal(stationOf('1. Intake'), 'specification');
    assert.equal(stationOf('2. Triage'), 'specification');
    assert.equal(stationOf('3. Specification'), 'specification');
    assert.equal(stationOf('4. Spec review'), 'spec-review');
    assert.equal(stationOf('5. Implementation'), 'implementation');
    assert.equal(stationOf('6. Code review'), 'code-review');
    assert.equal(stationOf('7. Verification'), 'verification');
    assert.equal(stationOf('8. Product review'), 'product-review');
    assert.equal(stationOf('9. Ship'), 'ship');
    assert.equal(stationOf('10. Monitor'), 'shipped');
    assert.equal(stationOf('unknown'), null);
  });
});

describe('actorOf', () => {
  it('reads who acts next', () => {
    assert.equal(actorOf('requester.'), 'you');
    assert.equal(actorOf('Requester: review it'), 'you');
    assert.equal(actorOf('REQUESTER x'), 'you');
    assert.equal(actorOf('Claude, when the requester starts implementation'), 'claude');
    assert.equal(actorOf('claude: do it'), 'claude');
    assert.equal(actorOf('Someone else'), 'other');
    assert.equal(actorOf('unknown'), 'other');
  });
});

describe('nextStepText', () => {
  it('strips the leading actor word and punctuation', () => {
    assert.equal(nextStepText('requester.', 'you'), '');
    assert.equal(
      nextStepText('requester: review spec-v2, then `/spec 004 approve v2` or `/spec 004 <feedback>`.', 'you'),
      'review spec-v2, then `/spec 004 approve v2` or `/spec 004 <feedback>`',
    );
    assert.equal(
      nextStepText('Claude, when the requester starts implementation, on branch x', 'claude'),
      'when the requester starts implementation, on branch x',
    );
  });

  it('leaves other actors unchanged', () => {
    assert.equal(
      nextStepText('Someone else: check the release notes with the team.', 'other'),
      'Someone else: check the release notes with the team.',
    );
  });
});

describe('daysBetween', () => {
  it('counts whole days', () => {
    assert.equal(daysBetween('2026-12-07', '2026-12-10'), 3);
    assert.equal(daysBetween('2026-12-10', '2026-12-10'), 0);
    assert.equal(daysBetween('2026-12-11', '2026-12-10'), 0);
    assert.equal(daysBetween('2026-11-30', '2026-12-01'), 1);
  });

  it('returns null for invalid dates', () => {
    assert.equal(daysBetween('x', '2026-12-10'), null);
    assert.equal(daysBetween('2026-12-10', 'nope'), null);
  });
});

describe('formatDays and waitInfo', () => {
  it('formats durations', () => {
    assert.equal(formatDays(0), 'today');
    assert.equal(formatDays(3), '3 d');
  });

  it('labels waits on you', () => {
    assert.deepEqual(waitInfo('you', 3), { days: 3, duration: '3 d', label: 'waiting 3 d', late: true });
    assert.deepEqual(waitInfo('you', 0), { days: 0, duration: 'today', label: 'waiting today', late: false });
    assert.equal(waitInfo('you', 2).late, true);
    assert.equal(waitInfo('you', 1).late, false);
  });

  it('labels waits on others', () => {
    assert.deepEqual(waitInfo('claude', 1), { days: 1, duration: '1 d', label: 'for 1 d', late: false });
    assert.deepEqual(waitInfo('claude', 0), { days: 0, duration: 'today', label: 'since today', late: false });
  });
});

describe('shortDate', () => {
  it('formats day and month', () => {
    assert.equal(shortDate('2026-11-27'), '27 Nov');
    assert.equal(shortDate('2026-12-01'), '1 Dec');
    assert.equal(shortDate('x'), 'x');
  });
});

describe('gateStatus', () => {
  const base = { gateStage: 7, currentStage: 7 as number | null, latestOutcome: null as 'approved' | 'changes requested' | null, hasEvidenceRows: false };

  it('reports in-progress at the gate stage, even after a prior decision', () => {
    assert.equal(gateStatus({ ...base, latestOutcome: 'approved', hasEvidenceRows: true }), 'in-progress');
  });

  it('reports passed when the latest decision is approved', () => {
    assert.equal(gateStatus({ ...base, currentStage: 8, latestOutcome: 'approved' }), 'passed');
  });

  it('reports failed when the latest decision requests changes', () => {
    assert.equal(gateStatus({ ...base, currentStage: 5, latestOutcome: 'changes requested' }), 'failed');
  });

  it('reports not-recorded when evidence rows exist without a decision', () => {
    assert.equal(gateStatus({ ...base, gateStage: 6, currentStage: 7, hasEvidenceRows: true }), 'not-recorded');
  });

  it('reports not-started otherwise', () => {
    assert.equal(gateStatus({ ...base, gateStage: 8, currentStage: 7 }), 'not-started');
  });
});

describe('gateStatusText', () => {
  it('builds the failed text without backticks', () => {
    assert.equal(
      gateStatusText('Verification', 'failed', '`c8605d7` changes requested, 2026-11-28'),
      'Verification: Failed, c8605d7 changes requested, 2026-11-28',
    );
  });

  it('builds the not-started text', () => {
    assert.equal(gateStatusText('Product review', 'not-started', null), 'Product review: Not started');
  });

  it('builds the not-recorded text', () => {
    assert.equal(gateStatusText('Code review', 'not-recorded', null), 'Code review: Not recorded, no structured decision');
  });

  it('adds the latest decision to an in-progress gate', () => {
    assert.equal(gateStatusText('Verification', 'in-progress', 'b1 approved'), 'Verification: In progress, latest: b1 approved');
  });
});

const A: ItemFacts = { id: 'A', station: 'verification', actor: 'you', wait: { days: 3 }, shipped: null };
const B: ItemFacts = { id: 'B', station: 'spec-review', actor: 'you', wait: { days: 0 }, shipped: null };
const C: ItemFacts = { id: 'C', station: 'code-review', actor: 'claude', wait: { days: 1 }, shipped: null };
const D: ItemFacts = { id: 'D', station: 'implementation', actor: 'claude', wait: { days: 2 }, shipped: null };
const E: ItemFacts = { id: 'E', station: 'shipped', actor: 'you', wait: null, shipped: { date: '2026-12-01' } };
const SET = [A, B, C, D, E];

describe('compareUrgency', () => {
  it('orders waiting on you, then others, then shipped', () => {
    const shuffled = [E, C, A, D, B];
    assert.deepEqual(shuffled.sort(compareUrgency).map((i) => i.id), ['A', 'B', 'C', 'D', 'E']);
  });

  it('orders shipped ties by date then descending number', () => {
    const s = (id: string, date: string): ItemFacts => ({ id, station: 'shipped', actor: 'you', wait: null, shipped: { date } });
    const items = [s('001', '2026-11-27'), s('002', '2026-11-27'), s('003', '2026-11-28')];
    assert.deepEqual(items.sort(compareUrgency).map((i) => i.id), ['003', '002', '001']);
  });
});

describe('summarize', () => {
  it('counts the summary values', () => {
    assert.deepEqual(summarize(SET), { total: 5, open: 4, waitingOnYou: 2, withClaude: 2, longestId: 'A' });
  });

  it('raises withClaude by one for each further Claude item', () => {
    const extra: ItemFacts = { id: 'F', station: 'implementation', actor: 'claude', wait: { days: 0 }, shipped: null };
    assert.equal(summarize([...SET, extra]).withClaude, 3);
  });

  it('reports no longest wait when nobody waits on you', () => {
    assert.equal(summarize([C, D, E]).longestId, null);
  });
});

describe('stationCounts', () => {
  it('counts every station in order', () => {
    const counts = stationCounts(SET);
    assert.deepEqual(counts.map((c) => c.id), [
      'specification', 'spec-review', 'implementation', 'code-review',
      'verification', 'product-review', 'ship', 'shipped',
    ]);
    assert.equal(counts.reduce((sum, c) => sum + c.count, 0), 5);
    assert.equal(counts.find((c) => c.id === 'verification')?.onYou, 1);
    assert.equal(counts.find((c) => c.id === 'spec-review')?.onYou, 1);
    assert.equal(counts.find((c) => c.id === 'shipped')?.onYou, 0);
  });
});

describe('parseFilters and matchesFilters', () => {
  it('turns invalid values into null', () => {
    assert.deepEqual(parseFilters('nope', 'nobody'), { stage: null, who: null });
    assert.deepEqual(parseFilters(null, null), { stage: null, who: null });
    assert.deepEqual(parseFilters('shipped', 'you'), { stage: 'shipped', who: 'you' });
  });

  it('excludes shipped items from who filters', () => {
    const f = parseFilters(null, 'you');
    assert.deepEqual(SET.filter((i) => matchesFilters(i, f)).map((i) => i.id), ['A', 'B']);
  });

  it('matches nothing for shipped stage plus who you', () => {
    const f = parseFilters('shipped', 'you');
    assert.deepEqual(SET.filter((i) => matchesFilters(i, f)), []);
  });
});

describe('gateEntries', () => {
  it('keeps evidence before decisions on equal dates', () => {
    const entries = gateEntries(
      [{ date: '2026-12-05', name: 'row' }],
      [{ date: '2026-12-05', name: 'decision' }],
    );
    assert.deepEqual(entries.map((e) => e.kind), ['evidence', 'decision']);
  });

  it('sorts an earlier-dated decision first', () => {
    const entries = gateEntries(
      [{ date: '2026-12-07', name: 'row' }],
      [{ date: '2026-12-05', name: 'decision' }],
    );
    assert.deepEqual(entries.map((e) => e.kind), ['decision', 'evidence']);
  });

  it('puts null dates last', () => {
    const entries = gateEntries(
      [{ date: '2026-12-03', name: 'row' }],
      [{ date: null, name: 'undated' }, { date: '2026-12-01', name: 'early' }],
    );
    assert.deepEqual(entries.map((e) => e.kind === 'evidence' ? e.row.name : e.decision.name), ['early', 'row', 'undated']);
  });
});

describe('decisionTitle', () => {
  it('uses the round when there is one', () => {
    assert.equal(decisionTitle({ round: 1, outcome: 'changes requested' }), 'Round 1: changes requested');
  });

  it('uses the outcome when there is no round', () => {
    assert.equal(decisionTitle({ round: null, outcome: 'approved' }), 'Approved');
    assert.equal(decisionTitle({ round: null, outcome: 'changes requested' }), 'Changes requested');
  });
});

describe('groupOtherStages', () => {
  it('groups stages other than the gate stages', () => {
    const rows = [
      { stage: '1. Intake', id: 'a' },
      { stage: '5. Implementation', id: 'b' },
      { stage: '2. Triage', id: 'c' },
      { stage: '3. Specification', id: 'd' },
      { stage: '4. Spec review', id: 'gate' },
      { stage: '5. Implementation (fix)', id: 'e' },
      { stage: '9. Ship', id: 'f' },
    ];
    const groups = groupOtherStages(rows);
    assert.deepEqual(groups.map((g) => g.stage), [1, 2, 3, 5, 9]);
    assert.deepEqual(groups.find((g) => g.stage === 5)?.rows.map((r) => r.id), ['b', 'e']);
    assert.equal(groups[0].heading, '1. Intake');
    assert.equal(groups[4].heading, '9. Ship');
  });
});
