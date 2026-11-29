// Offline tests for server/work-items.ts: snapshot fixtures plus synthetic cases in a temp dir.
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Gate, GateId, Segment, WorkItem, WorkItemsResponse } from '../../shared/api-types.ts';
import {
  firstSentence, formatReadAt, parseInline, readWorkItem, readWorkItems, splitTableRow, toFileUrl,
} from '../work-items.ts';

const FIXTURES = path.resolve(import.meta.dirname, 'fixtures/work-items');
const REAL_WORK_ITEMS = path.resolve(import.meta.dirname, '../../../../docs/work-items');
const FIXTURE_NOW = new Date(2026, 10, 27, 14, 5);

function byId(r: WorkItemsResponse, id: string): WorkItem {
  const found = r.workItems.find((w) => w.id === id);
  assert.ok(found, `work item ${id} present`);
  return found;
}

function gateOf(item: WorkItem, id: GateId): Gate {
  const found = item.gates.find((g) => g.id === id);
  assert.ok(found, `gate ${id} present`);
  return found;
}

function decisionsOf(gate: Gate): Array<{ label: string; outcome: string; href: string | null }> {
  return gate.decisions.map((d) => ({ label: d.label, outcome: d.outcome, href: d.href }));
}

const FIXTURE_NOT_RECORDED = { text: 'not in a structured record', href: '/files/001/status.md' };

let fixtureResponse: WorkItemsResponse;

before(async () => {
  fixtureResponse = await readWorkItems(FIXTURES, FIXTURE_NOW);
});

describe('fixture snapshot (docs/work-items copy)', () => {
  it('reports readAt and the three work item ids', () => {
    assert.equal(fixtureResponse.readAt, '2026-11-27 14:05');
    assert.deepEqual(fixtureResponse.workItems.map((w) => w.id), ['001', '002', '003']);
  });

  describe('001', () => {
    it('has title, stage and short next actor', () => {
      const w = byId(fixtureResponse, '001');
      assert.equal(w.title, '`/spec`, request → reviewable specification');
      assert.equal(w.nextActorShort, 'requester.');
      assert.equal(w.note, null);
      assert.equal(w.statusHref, '/files/001/status.md');
    });

    it('records spec review decisions and summary', () => {
      const g = gateOf(byId(fixtureResponse, '001'), 'spec-review');
      assert.deepEqual(g.summary, { text: 'spec-v2 approved, 2026-11-27', href: '/files/001/status.md' });
      assert.deepEqual(decisionsOf(g), [
        { label: 'spec-v1', outcome: 'changes requested', href: '/files/001/review-v1.md' },
        { label: 'spec-v2', outcome: 'approved', href: '/files/001/status.md' },
      ]);
    });

    it('marks code review, verification and product review as not in a structured record', () => {
      const w = byId(fixtureResponse, '001');
      for (const id of ['code-review', 'verification', 'product-review'] as const) {
        assert.deepEqual(gateOf(w, id).summary, FIXTURE_NOT_RECORDED, id);
        assert.deepEqual(gateOf(w, id).decisions, [], id);
      }
    });

    it('reports the evidence summary and keeps anchors in links', () => {
      const w = byId(fixtureResponse, '001');
      assert.deepEqual(w.evidence.summary, { text: '14 rows; latest: 9. Ship', href: null });
      assert.equal(w.evidence.rows.length, 14);
      const row0Link = w.evidence.rows[0]?.evidence.find((s) => s.kind === 'link');
      assert.deepEqual(row0Link, { kind: 'link', text: 'idea.md', href: '/files/001/idea.md#original-request' });
    });

    it('keeps run-A and run-B directory links with null href', () => {
      const w = byId(fixtureResponse, '001');
      const row = w.evidence.rows.find((r) => r.stage === '7. Verification');
      assert.ok(row, 'verification row present');
      // Fixture: [A](verification/run-A/) and [B](verification/run-B/); directory targets have no file href.
      for (const name of ['A', 'B']) {
        const seg: Segment | undefined = row.evidence.find((s) => s.kind === 'link' && s.text === name);
        assert.ok(seg, `link "${name}" present`);
        assert.equal(seg.href, null);
      }
      const report = row.evidence.find((s) => s.kind === 'link' && s.text === 'verification/report.md');
      assert.equal(report?.href, '/files/001/verification/report.md');
    });

    it('has no link with a non-null href in the last evidence row', () => {
      const w = byId(fixtureResponse, '001');
      const last = w.evidence.rows.at(-1);
      assert.ok(last);
      assert.equal(last.stage, '9. Ship');
      assert.equal(last.evidence.filter((s) => s.kind === 'link' && s.href !== null).length, 0);
    });
  });

  describe('002', () => {
    it('has stage, short and full next actor', () => {
      const w = byId(fixtureResponse, '002');
      assert.equal(w.stage, '10. Monitor');
      assert.equal(w.nextActorShort, 'requester.');
      assert.ok(w.nextActor.startsWith('requester. Use `/gate` at real code-review'));
    });

    it('records spec decisions: two changes requested, then spec-v3 approved', () => {
      const g = gateOf(byId(fixtureResponse, '002'), 'spec-review');
      assert.deepEqual(decisionsOf(g), [
        { label: 'spec-v1', outcome: 'changes requested', href: '/files/002/review-v1.md' },
        { label: 'spec-v2', outcome: 'changes requested', href: '/files/002/review-v2.md' },
        { label: 'spec-v3', outcome: 'approved', href: '/files/002/status.md' },
      ]);
      assert.deepEqual(g.summary, { text: 'spec-v3 approved, 2026-11-27', href: '/files/002/status.md' });
    });

    it('records code review decisions by commit hash, in evidence order', () => {
      const g = gateOf(byId(fixtureResponse, '002'), 'code-review');
      assert.deepEqual(g.decisions.map((d) => d.label), ['74c272b', 'b1b5c98']);
      assert.ok(g.decisions.every((d) => d.outcome === 'approved'));
    });

    it('records verification decisions: 74c272b changes requested, then b1b5c98 approved', () => {
      const g = gateOf(byId(fixtureResponse, '002'), 'verification');
      assert.deepEqual(decisionsOf(g), [
        { label: '74c272b', outcome: 'changes requested', href: '/files/002/feedback/verification-74c272b.md' },
        { label: 'b1b5c98', outcome: 'approved', href: '/files/002/feedback/verification-b1b5c98.md' },
      ]);
      assert.deepEqual(g.summary, {
        text: '`b1b5c98` approved, 2026-11-27',
        href: '/files/002/feedback/verification-b1b5c98.md',
      });
    });

    it('records one product review decision', () => {
      const g = gateOf(byId(fixtureResponse, '002'), 'product-review');
      assert.deepEqual(decisionsOf(g), [
        { label: 'b1b5c98', outcome: 'approved', href: '/files/002/feedback/product-review-b1b5c98.md' },
      ]);
    });

    it('links every feedback decision to an existing file under feedback/', () => {
      const w = byId(fixtureResponse, '002');
      for (const id of ['code-review', 'verification', 'product-review'] as const) {
        for (const d of gateOf(w, id).decisions) {
          assert.ok(d.href, `${id} decision has href`);
          const name = d.href.slice('/files/002/feedback/'.length);
          assert.equal(d.href, `/files/002/feedback/${name}`);
          assert.ok(existsSync(path.join(FIXTURES, '002', 'feedback', name)), `${name} exists in fixture`);
        }
      }
    });

    it('reports 18 evidence rows, latest 9. Ship', () => {
      const w = byId(fixtureResponse, '002');
      assert.deepEqual(w.evidence.summary, { text: '18 rows; latest: 9. Ship', href: null });
      assert.equal(w.evidence.rows.length, 18);
    });

    it('links verification/report.md from row 10 (0-based)', () => {
      const w = byId(fixtureResponse, '002');
      const idx = w.evidence.rows.findIndex((r) =>
        r.evidence.some((s) => s.kind === 'link' && s.href === '/files/002/verification/report.md'));
      assert.equal(idx, 10);
      const row = w.evidence.rows[idx];
      assert.equal(row?.stage, '7. Verification');
      assert.ok(row?.evidence.some((s) => s.kind === 'link' && s.text === 'verification/report.md'));
    });
  });

  describe('003', () => {
    it('has the stage copied from the status snapshot', () => {
      assert.equal(byId(fixtureResponse, '003').stage, '5. Implementation (in progress)');
    });

    it('records three spec changes requested, then spec-v4 approved', () => {
      const g = gateOf(byId(fixtureResponse, '003'), 'spec-review');
      assert.deepEqual(decisionsOf(g), [
        { label: 'spec-v1', outcome: 'changes requested', href: '/files/003/review-v1.md' },
        { label: 'spec-v2', outcome: 'changes requested', href: '/files/003/review-v2.md' },
        { label: 'spec-v3', outcome: 'changes requested', href: '/files/003/review-v3.md' },
        { label: 'spec-v4', outcome: 'approved', href: '/files/003/status.md' },
      ]);
      assert.deepEqual(g.summary, { text: 'spec-v4 approved, 2026-11-27', href: '/files/003/status.md' });
    });

    it('reports none for code review, verification and product review', () => {
      const w = byId(fixtureResponse, '003');
      for (const id of ['code-review', 'verification', 'product-review'] as const) {
        assert.deepEqual(gateOf(w, id).summary, { text: 'none', href: null }, id);
      }
    });

    it('reports 10 evidence rows, latest 4. Spec review', () => {
      assert.deepEqual(byId(fixtureResponse, '003').evidence.summary, {
        text: '10 rows; latest: 4. Spec review',
        href: null,
      });
    });
  });

  it('readWorkItem returns the same item as the list for 002', async () => {
    const single = await readWorkItem(FIXTURES, '002', FIXTURE_NOW);
    assert.deepEqual(single, byId(fixtureResponse, '002'));
  });
});

describe('derived values (fixtures 001 and 002, fixed clock)', () => {
  it('002 is shipped on 27 Nov, has 15 History lines and all four gates passed', () => {
    const w = byId(fixtureResponse, '002');
    assert.equal(w.station, 'shipped');
    assert.equal(w.stationLabel, 'Shipped');
    assert.equal(w.actor, 'you');
    assert.equal(w.nextStep, '');
    assert.deepEqual(w.shipped, { date: '2026-11-27', label: 'Shipped 27 Nov' });
    assert.equal(w.wait, null);
    assert.equal(w.history.length, 15);
    assert.equal(w.history[0]?.date, '2026-11-27');
    for (const g of w.gates) assert.equal(g.status, 'passed', g.id);
    assert.equal(
      gateOf(w, 'verification').statusText,
      'Verification: Passed, b1b5c98 approved, 2026-11-27',
    );
  });

  it('001 has spec review passed, the other three gates not recorded, shipped 27 Nov', () => {
    const w = byId(fixtureResponse, '001');
    assert.equal(w.station, 'shipped');
    assert.deepEqual(w.shipped, { date: '2026-11-27', label: 'Shipped 27 Nov' });
    assert.equal(w.wait, null);
    assert.equal(gateOf(w, 'spec-review').status, 'passed');
    for (const id of ['code-review', 'verification', 'product-review'] as const) {
      assert.equal(gateOf(w, id).status, 'not-recorded', id);
    }
  });
});

describe('ui fixtures at 2026-12-10 12:00', () => {
  const UI_FIXTURES = path.resolve(import.meta.dirname, 'fixtures/ui');
  const UI_NOW = new Date(2026, 11, 10, 12, 0);
  const LONG_NEXT_STEP = 'rewrite the overview so that every next step, including long ones like this one, '
    + 'which mentions `tools/dashboard/src/app/overview-page.html`, wraps onto further lines instead of being clipped';
  let order: WorkItemsResponse;
  let misc: WorkItemsResponse;

  before(async () => {
    order = await readWorkItems(path.join(UI_FIXTURES, 'order'), UI_NOW);
    misc = await readWorkItems(path.join(UI_FIXTURES, 'misc'), UI_NOW);
  });

  it('order lists 901 to 905 in id order', () => {
    assert.deepEqual(order.workItems.map((w) => w.id), ['901', '902', '903', '904', '905']);
  });

  it('901 waits on the requester for 3 days (late) in verification, with verification in progress', () => {
    const w = byId(order, '901');
    assert.equal(w.station, 'verification');
    assert.equal(w.actor, 'you');
    assert.equal(w.nextStep, 'decide on the verification of `aaaaaaa`, then `/gate 901 verification aaaaaaa <decision>`');
    assert.deepEqual(w.wait, { days: 3, duration: '3 d', label: 'waiting 3 d', late: true });
    assert.equal(gateOf(w, 'spec-review').status, 'not-started');
    assert.equal(gateOf(w, 'code-review').status, 'not-recorded');
    assert.equal(gateOf(w, 'verification').status, 'in-progress');
    assert.equal(gateOf(w, 'product-review').status, 'not-started');
  });

  it('902 waits on the requester since today, not late, in spec review', () => {
    const w = byId(order, '902');
    assert.equal(w.station, 'spec-review');
    assert.equal(w.actor, 'you');
    assert.deepEqual(w.wait, { days: 0, duration: 'today', label: 'waiting today', late: false });
    assert.equal(gateOf(w, 'spec-review').status, 'in-progress');
  });

  it('903 is with Claude for 1 day in code review, code review in progress', () => {
    const w = byId(order, '903');
    assert.equal(w.station, 'code-review');
    assert.equal(w.actor, 'claude');
    assert.equal(w.nextStep, 'prepare the code review of `ccccccc`');
    assert.deepEqual(w.wait, { days: 1, duration: '1 d', label: 'for 1 d', late: false });
    assert.equal(gateOf(w, 'code-review').status, 'in-progress');
  });

  it('904 is with Claude for 2 days in implementation, code passed, verification failed', () => {
    const w = byId(order, '904');
    assert.equal(w.station, 'implementation');
    assert.equal(w.actor, 'claude');
    assert.deepEqual(w.wait, { days: 2, duration: '2 d', label: 'for 2 d', late: false });
    assert.equal(gateOf(w, 'code-review').status, 'passed');
    assert.equal(gateOf(w, 'verification').status, 'failed');
    assert.equal(
      gateOf(w, 'verification').statusText,
      'Verification: Failed, ddddddd changes requested, 2026-12-08',
    );
    assert.equal(gateOf(w, 'product-review').status, 'not-started');
  });

  it('905 is shipped on 1 Dec with no next step and no wait', () => {
    const w = byId(order, '905');
    assert.equal(w.station, 'shipped');
    assert.equal(w.nextStep, '');
    assert.equal(w.wait, null);
    assert.deepEqual(w.shipped, { date: '2026-12-01', label: 'Shipped 1 Dec' });
  });

  it('906 has the Other actor and keeps its next step unchanged', () => {
    const w = byId(misc, '906');
    assert.equal(w.station, 'product-review');
    assert.equal(w.actor, 'other');
    assert.equal(w.nextStep, 'Someone else: check the release notes with the team.');
    // Last History line is dated 2026-12-09, one day before the fixed date.
    assert.deepEqual(w.wait, { days: 1, duration: '1 d', label: 'for 1 d', late: false });
  });

  it('907 keeps the long next step whole, with Claude as actor', () => {
    const w = byId(misc, '907');
    assert.equal(w.station, 'implementation');
    assert.equal(w.actor, 'claude');
    assert.equal(w.nextStep, LONG_NEXT_STEP);
    // Last History line is dated 2026-12-10, the fixed date itself.
    assert.deepEqual(w.wait, { days: 0, duration: 'today', label: 'since today', late: false });
  });
});

describe('History parsing edge cases', () => {
  let tmp = '';
  let r: WorkItemsResponse;

  before(async () => {
    tmp = await mkdtemp(path.join(os.tmpdir(), 'dashboard-history-'));
    const itemDir = path.join(tmp, '011');
    await mkdir(itemDir, { recursive: true });
    await writeFile(path.join(itemDir, 'status.md'), [
      '# Status', '',
      '- **Title:** History cases',
      '- **Current stage:** 5. Implementation',
      '- **Next actor:** Claude: do it.', '',
      '## History', '',
      '- no date at all',
      '- 2026-11-27: see [idea](idea.md) and `x`',
      '* 2026-12-01: starred bullet',
      '- 2026-12-02 no colon', '',
    ].join('\n'));
    r = await readWorkItems(tmp, FIXTURE_NOW);
  });

  after(async () => {
    if (tmp !== '') await rm(tmp, { recursive: true, force: true });
  });

  it('a History line without a leading date has date null and its whole text', () => {
    assert.deepEqual(byId(r, '011').history[0], {
      date: null,
      text: [{ kind: 'text', text: 'no date at all', href: null }],
    });
  });

  it('a link in a dated History line is a link segment with a /files/ href', () => {
    const h = byId(r, '011').history[1];
    assert.equal(h?.date, '2026-11-27');
    assert.deepEqual(h?.text, [
      { kind: 'text', text: 'see ', href: null },
      { kind: 'link', text: 'idea', href: '/files/011/idea.md' },
      { kind: 'text', text: ' and ', href: null },
      { kind: 'code', text: 'x', href: null },
    ]);
  });

  it('a star bullet is a History line too', () => {
    assert.equal(byId(r, '011').history[2]?.date, '2026-12-01');
  });

  it('a date without a colon is not a dated line', () => {
    assert.equal(byId(r, '011').history[3]?.date, null);
  });

  it('the wait counts from the last dated History line', async () => {
    const w = await readWorkItem(tmp, '011', new Date(2026, 11, 3, 12, 0));
    assert.deepEqual(w.wait, { days: 2, duration: '2 d', label: 'for 2 d', late: false });
  });
});

describe('synthetic work items', () => {
  let tmp = '';
  let synth: WorkItemsResponse;

  const STATUS_HEAD = (title: string, stage: string | null, nextActor: string | null): string[] => {
    const lines = [`# Status`, ``];
    lines.push(`- **Title:** ${title}`);
    if (stage !== null) lines.push(`- **Current stage:** ${stage}`);
    if (nextActor !== null) lines.push(`- **Next actor:** ${nextActor}`);
    lines.push(``);
    return lines;
  };

  const APPROVAL = (id: string, rev: number): string[] => [
    `## Approval`, ``,
    `| Field | Value |`,
    `|---|---|`,
    `| Approved file | \`docs/work-items/${id}/spec-v${rev}.md\` |`,
    `| Date | 2026-11-27 |`,
    ``,
  ];

  const EVIDENCE = (rows: string[]): string[] => [
    `## Evidence`, ``,
    `| Stage | Evidence | Date | Model | Workflow revision |`,
    `|---|---|---|---|---|`,
    ...rows,
    ``,
  ];

  before(async () => {
    tmp = await mkdtemp(path.join(os.tmpdir(), 'dashboard-parse-'));
    const dir = (id: string) => path.join(tmp, id);

    // 004: idea.md only
    await mkdir(dir('004'), { recursive: true });
    await writeFile(path.join(dir('004'), 'idea.md'), '# idea\n');

    // 005: CRLF line endings, BOM, no Next actor line, spec-v1 without a decision
    await mkdir(dir('005'), { recursive: true });
    const crlf = [
      '# 005 — Status', '',
      '- **Title:** CRLF item',
      '- **Current stage:** 4. Spec review', '',
      '## History', '',
      '- 2026-11-27: created.', '',
    ].join('\r\n');
    await writeFile(path.join(dir('005'), 'status.md'), '﻿' + crlf, 'utf8');
    await writeFile(path.join(dir('005'), 'spec-v1.md'), '# spec\n');

    // 006: status.md is a directory
    await mkdir(path.join(dir('006'), 'status.md'), { recursive: true });

    // 007: spec-v1 approved, spec-v2 newer
    await mkdir(dir('007'), { recursive: true });
    await writeFile(path.join(dir('007'), 'spec-v1.md'), '# v1\n');
    await writeFile(path.join(dir('007'), 'spec-v2.md'), '# v2\n');
    await writeFile(path.join(dir('007'), 'status.md'), [
      ...STATUS_HEAD('Approval case', '4. Spec review', 'requester.'),
      ...APPROVAL('007', 1),
    ].join('\n'));

    // 008: stage 7 with no feedback directory
    await mkdir(dir('008'), { recursive: true });
    await writeFile(path.join(dir('008'), 'status.md'), [
      ...STATUS_HEAD('No feedback yet', '7. Verification', 'Claude.'),
    ].join('\n'));

    // 009: verification feedback with two rounds (linked) and a code review file (not linked)
    await mkdir(path.join(dir('009'), 'feedback'), { recursive: true });
    await writeFile(path.join(dir('009'), 'feedback', 'verification-1234567.md'), [
      '# 009 — Verification of 1234567', '',
      '## Feedback (verbatim), 2026-11-25', '',
      '- **Round:** 1',
      '- **Outcome:** changes requested', '',
      '> first round text', '',
      '## Feedback (verbatim), 2026-11-26', '',
      '- **Round:** 2',
      '- **Outcome:** approved', '',
      '> second round text', '',
    ].join('\n'));
    await writeFile(path.join(dir('009'), 'feedback', 'code-review-abcdef0.md'), [
      '# 009 — Code review of abcdef0', '',
      '## Feedback (verbatim), 2026-11-26', '',
      '- **Round:** 1',
      '- **Outcome:** approved', '',
      '> looks fine', '',
    ].join('\n'));
    await writeFile(path.join(dir('009'), 'status.md'), [
      ...STATUS_HEAD('Feedback case', '7. Verification', 'Claude.'),
      ...EVIDENCE([
        '| 7. Verification | [x](feedback/verification-1234567.md) | 2026-11-26 | claude-opus-5-5 | 1234567 |',
      ]),
    ].join('\n'));

    // Entries that must not be listed
    await mkdir(path.join(tmp, 'notes'), { recursive: true });
    await mkdir(path.join(tmp, '0001'), { recursive: true });
    await writeFile(path.join(tmp, '010'), 'not a directory\n');

    synth = await readWorkItems(tmp, FIXTURE_NOW);
  });

  after(async () => {
    if (tmp !== '') await rm(tmp, { recursive: true, force: true });
  });

  it('lists only 3-digit directories', () => {
    assert.deepEqual(synth.workItems.map((w) => w.id), ['004', '005', '006', '007', '008', '009']);
  });

  it('004 with idea.md only is unknown with note status.md missing', () => {
    const w = byId(synth, '004');
    assert.equal(w.title, 'unknown');
    assert.equal(w.stage, 'unknown');
    assert.equal(w.nextActor, 'unknown');
    assert.equal(w.nextActorShort, 'unknown');
    assert.equal(w.note, 'status.md missing');
    assert.equal(w.statusHref, null);
    for (const g of w.gates) assert.equal(g.summary.text, 'unknown', g.id);
    assert.equal(w.evidence.summary.text, 'unknown');
  });

  it('005 with CRLF and BOM: title has no CR, next actor unknown, spec-v1 no decision yet', () => {
    const w = byId(synth, '005');
    assert.equal(w.title, 'CRLF item');
    assert.equal(w.nextActor, 'unknown');
    assert.deepEqual(gateOf(w, 'spec-review').summary, {
      text: 'no decision yet (latest: spec-v1)',
      href: '/files/005/spec-v1.md',
    });
    for (const id of ['code-review', 'verification', 'product-review'] as const) {
      assert.deepEqual(gateOf(w, id).summary, { text: 'none', href: null }, id);
    }
  });

  it('006 with status.md as a directory has note status.md unreadable', () => {
    const w = byId(synth, '006');
    assert.equal(w.note, 'status.md unreadable');
    assert.equal(w.statusHref, null);
  });

  it('007 with spec-v1 approved and spec-v2 newer reports both', () => {
    assert.deepEqual(gateOf(byId(synth, '007'), 'spec-review').summary, {
      text: 'spec-v1 approved; spec-v2 newer, not approved',
      href: '/files/007/status.md',
    });
  });

  it('008 at stage 7 without feedback: code review not recorded, others none', () => {
    const w = byId(synth, '008');
    assert.deepEqual(gateOf(w, 'code-review').summary, {
      text: 'not in a structured record',
      href: '/files/008/status.md',
    });
    assert.deepEqual(gateOf(w, 'verification').summary, { text: 'none', href: null });
    assert.deepEqual(gateOf(w, 'product-review').summary, { text: 'none', href: null });
  });

  it('009 verification decisions are in round order and summary is the last round', () => {
    const w = byId(synth, '009');
    const v = gateOf(w, 'verification');
    assert.deepEqual(v.decisions.map((d) => [d.outcome, d.label]), [
      ['changes requested', '1234567'],
      ['approved', '1234567'],
    ]);
    assert.ok(
      v.summary.text.startsWith('`1234567` approved'),
      `verification summary starts with "\`1234567\` approved", got "${v.summary.text}"`,
    );
    assert.equal(v.summary.href, '/files/009/feedback/verification-1234567.md');
  });

  it('009 unlinked code review file shows its decision', () => {
    const c = gateOf(byId(synth, '009'), 'code-review');
    assert.equal(c.decisions.length, 1);
    assert.ok(
      c.summary.text.startsWith('`abcdef0` approved'),
      `code review summary starts with "\`abcdef0\` approved", got "${c.summary.text}"`,
    );
  });
});

describe('firstSentence', () => {
  it('returns the first sentence', () => {
    assert.equal(firstSentence('requester. Use x.'), 'requester.');
  });

  it('ignores periods inside code spans', () => {
    assert.equal(firstSentence('see `a.b` now. More'), 'see `a.b` now.');
  });

  it('returns the whole text when there is no sentence end', () => {
    assert.equal(firstSentence('no period here'), 'no period here');
  });
});

describe('toFileUrl (work item 002)', () => {
  const cases: Array<[string, string | null]> = [
    ['idea.md#triage', '/files/002/idea.md#triage'],
    ['a.md?x=1#frag', '/files/002/a.md#frag'],
    ['idea.md#', '/files/002/idea.md'],
    ['feedback/x.md', '/files/002/feedback/x.md'],
    ['../001/status.md', '/files/001/status.md'],
    ['../../CLAUDE.md', null],
    ['verification/run-A/', null],
    ['/abs', null],
    ['#x', null],
    ['https://e.x/y', 'https://e.x/y'],
  ];
  for (const [target, expected] of cases) {
    it(`maps ${JSON.stringify(target)} to ${JSON.stringify(expected)}`, () => {
      assert.equal(toFileUrl('002', target), expected);
    });
  }
});

describe('splitTableRow', () => {
  it('keeps pipes inside code spans and unescapes \\|', () => {
    assert.deepEqual(splitTableRow('| a | `x|y` | c\\|d |'), ['a', '`x|y`', 'c|d', '', '']);
  });
});

describe('formatReadAt', () => {
  it('formats local date and time as YYYY-MM-DD HH:MM', () => {
    assert.equal(formatReadAt(new Date(2026, 0, 5, 9, 7)), '2026-01-05 09:07');
  });
});

describe('parseInline', () => {
  it('returns code, link and text segments, keeping anchors', () => {
    assert.deepEqual(parseInline('see `x` and [a](idea.md#t)', '002'), [
      { kind: 'text', text: 'see ', href: null },
      { kind: 'code', text: 'x', href: null },
      { kind: 'text', text: ' and ', href: null },
      { kind: 'link', text: 'a', href: '/files/002/idea.md#t' },
    ]);
  });
});

describe('evidence links with fragments still order gate decisions', () => {
  let tmp = '';
  let r: WorkItemsResponse;

  before(async () => {
    tmp = await mkdtemp(path.join(os.tmpdir(), 'dashboard-fragment-'));
    const itemDir = path.join(tmp, '010');
    await mkdir(path.join(itemDir, 'feedback'), { recursive: true });
    await writeFile(path.join(itemDir, 'feedback', 'verification-aaaaaaa.md'), [
      '# 010 — Verification of aaaaaaa', '',
      '## Feedback (verbatim), 2026-11-25', '',
      '- **Round:** 1',
      '- **Outcome:** approved', '',
      '> approved text', '',
    ].join('\n'));
    await writeFile(path.join(itemDir, 'feedback', 'verification-bbbbbbb.md'), [
      '# 010 — Verification of bbbbbbb', '',
      '## Feedback (verbatim), 2026-11-26', '',
      '- **Round:** 1',
      '- **Outcome:** changes requested', '',
      '> changes text', '',
    ].join('\n'));
    await writeFile(path.join(itemDir, 'status.md'), [
      '# Status', '',
      '- **Title:** Fragment ordering case',
      '- **Current stage:** 7. Verification',
      '- **Next actor:** Claude.', '',
      '## Evidence', '',
      '| Stage | Evidence | Date | Model | Workflow revision |',
      '|---|---|---|---|---|',
      '| 7. Verification | [b](feedback/verification-bbbbbbb.md#round-1) | 2026-11-26 | claude-opus-5-5 | bbbbbbb |',
      '| 7. Verification | [a](feedback/verification-aaaaaaa.md#round-1) | 2026-11-25 | claude-opus-5-5 | aaaaaaa |',
      '',
    ].join('\n'));
    r = await readWorkItems(tmp, FIXTURE_NOW);
  });

  after(async () => {
    if (tmp !== '') await rm(tmp, { recursive: true, force: true });
  });

  it('orders verification decisions by evidence order despite the fragments', () => {
    const v = gateOf(byId(r, '010'), 'verification');
    assert.deepEqual(v.decisions.map((d) => d.label), ['bbbbbbb', 'aaaaaaa']);
    assert.deepEqual(v.summary.href, '/files/010/feedback/verification-aaaaaaa.md');
  });
});

describe('real repository work items', () => {
  it('lists 001, 002 and 003 in ascending order', async () => {
    const r = await readWorkItems(REAL_WORK_ITEMS);
    const ids = r.workItems.map((w) => w.id);
    for (const id of ['001', '002', '003']) assert.ok(ids.includes(id), `${id} listed`);
    assert.deepEqual(ids, [...ids].sort());
    assert.match(r.readAt, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
  });
});

describe('Jira work items with projects', () => {
  let tmp: string;
  before(async () => {
    tmp = await mkdtemp(path.join(os.tmpdir(), 'dashboard-jira-'));
    await mkdir(path.join(tmp, 'BVS-12'));
    await writeFile(path.join(tmp, 'BVS-12', 'status.md'), [
      '# BVS-12 — Status',
      '',
      '- **Title:** Sync over Wi-Fi only',
      '- **Jira:** [BVS-12](https://x.atlassian.net/browse/BVS-12)',
      '- **Current stage:** 6. Code review',
      '- **Next actor:** requester: review the PRs.',
      '',
      '## Projects',
      '',
      '| Project | Branch | Worktree | Commit | PR | State |',
      '|---|---|---|---|---|---|',
      '| blackvue-sync | `feature/BVS-12-wifi-only` | `H:/dev/.factory-worktrees/BVS-12/blackvue-sync` | `abc1234` | [#7](https://github.com/me/bvs/pull/7) | PR open |',
      '| homeserver | `feature/BVS-12-wifi-only` | — | — | — | waiting: clone |',
      '',
      '## Evidence',
      '',
      '| Stage | Evidence | Date | Model | Workflow revision |',
      '|---|---|---|---|---|',
      '',
      '## History',
      '',
      '- 2026-11-29: taken in from Jira.',
      '',
    ].join('\n'));
    await writeFile(path.join(tmp, 'BVS-12', 'jira.json'), JSON.stringify({
      key: 'BVS-12', url: 'https://x.atlassian.net/browse/BVS-12', summary: 's', snapshotUpdated: 'x', projects: [],
      intake: { state: 'done', at: '2026-11-29T10:00:00Z', detail: '' },
      flags: { changedInJiraAt: '2026-11-30T09:00:00Z' },
    }));
    await mkdir(path.join(tmp, 'APP-3'));
    await mkdir(path.join(tmp, '007'));
    await mkdir(path.join(tmp, 'not-an-item'));
    await mkdir(path.join(tmp, 'bvs-1'));
  });
  after(async () => {
    await rm(tmp, { recursive: true, force: true });
  });

  it('lists factory items first, then Jira keys, and ignores other folders', async () => {
    const r = await readWorkItems(tmp, FIXTURE_NOW);
    assert.deepEqual(r.workItems.map((w) => w.id), ['007', 'APP-3', 'BVS-12']);
    assert.equal(byId(r, '007').jira, null);
    assert.deepEqual(byId(r, 'APP-3').jira, { key: 'APP-3', url: null, flags: [] });
  });

  it('reads the Jira link, the Projects table and the poller notices', async () => {
    const item = await readWorkItem(tmp, 'BVS-12', FIXTURE_NOW);
    assert.equal(item.title, 'Sync over Wi-Fi only');
    assert.deepEqual(item.jira, {
      key: 'BVS-12', url: 'https://x.atlassian.net/browse/BVS-12',
      flags: ['Ticket changed in Jira after intake (noticed 2026-11-30); the work item still follows the original snapshot'],
    });
    assert.deepEqual(item.projects, [
      { project: 'blackvue-sync', branch: 'feature/BVS-12-wifi-only', worktree: 'H:/dev/.factory-worktrees/BVS-12/blackvue-sync', commit: 'abc1234', pr: 'https://github.com/me/bvs/pull/7', state: 'PR open' },
      { project: 'homeserver', branch: 'feature/BVS-12-wifi-only', worktree: '', commit: '', pr: '', state: 'waiting: clone' },
    ]);
    assert.equal(item.station, 'code-review');
  });
});
