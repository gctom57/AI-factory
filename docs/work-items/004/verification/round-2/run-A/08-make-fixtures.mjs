// Step 8: write fixture work items 910-916 into the clone (docs/work-items) and a copy into run-A/08-fixtures/.
// Modelled on docs/work-items/002/status.md and 004/feedback/*.md. Today = 2026-11-28.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const WORK = 'C:/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2';
const roots = [path.join(WORK, 'repo/docs/work-items'), path.join(WORK, 'run-A/08-fixtures')];
const files = {};
const put = (rel, text) => { files[rel] = text; };

const head = (id, title, stage, next, extra = []) => [`# ${id} — Status`, '', `- **Title:** ${title}`, `- **Current stage:** ${stage}`, `- **Next actor:** ${next}`, ...extra, `- **Latest revision:** [spec-v1.md](spec-v1.md)`].join('\n');
const approval = (id, date) => `\n\n## Approval\n\n| Field | Value |\n|---|---|\n| Approved file | \`docs/work-items/${id}/spec-v1.md\` |\n| Content hash (\`git hash-object\`) | \`0000000000000000000000000000000000000000\` |\n| Date | ${date} |\n| Approved by | requester |\n| Requester's words (verbatim) | \`/spec ${id} approve v1\` |\n\nThe approval covers this exact content only. Any new revision returns the work item to stage 4 (spec review).`;
const evidence = (rows) => `\n\n## Evidence\n\n| Stage | Evidence | Date | Model | Workflow revision |\n|---|---|---|---|---|\n` + rows.map((r) => `| ${r.join(' | ')} |`).join('\n');
const history = (lines) => `\n\n## History\n\n` + lines.map(([d, t]) => `- ${d}: ${t}`).join('\n') + '\n';
const spec = (id) => `# ${id} — Specification v1\n\nFixture specification for verification of the dashboard.\n`;
const R = (stage, ev, date, model = 'claude-opus-5-5', rev = 'b1b5c98') => [stage, ev, date, model, rev];
const intake = (d) => [R('1. Intake', 'Fixture request', d, 'n/a (requester)', 'n/a'), R('2. Triage', 'Fixture triage', d), R('3. Specification', '[spec-v1.md](spec-v1.md)', d)];
const specApproved = (d) => [R('4. Spec review', 'Approval of spec-v1 (see Approval)', d, 'n/a (requester)', 'n/a')];
const feedback = (id, gate, gateName, hash, rounds) => `# ${id} — ${gateName} of ${hash}\n\n- **Work item:** ${id} ([status](../status.md))\n- **Gate:** ${gate}\n- **Commit:** \`${hash}${'0'.repeat(33)}\`\n\nEvery round of feedback on this commit at this gate is appended below. Earlier rounds are never edited. Don't amend, rebase or squash this commit away: this file links to it.\n` + rounds.map(([n, outcome, date, words]) => `\n## Feedback (verbatim), ${date}\n\n- **Round:** ${n}\n- **Outcome:** ${outcome}\n- **Commit as typed:** \`${hash}\`\n- **Recorded by:** /gate, model claude-opus-5-5, workflow revision b1b5c98\n\n> ${words}\n`).join('');

// 910: waiting on the requester at 7. Verification, last history 2026-11-25 (3 days)
put('910/spec-v1.md', spec('910'));
put('910/status.md', head('910', 'Fixture A: verification waiting on the requester', '7. Verification', 'requester: read the verification report for `aaaaaaa`, then `/gate 910 verification aaaaaaa <decision>`. The report is in verification/.') + approval('910', '2026-11-22') +
  evidence([...intake('2026-11-22'), ...specApproved('2026-11-22'), R('5. Implementation', 'Commit `aaaaaaa`', '2026-11-23'), R('6. Code review', 'Commit `aaaaaaa` approved', '2026-11-24', 'n/a (requester)', 'n/a'), R('7. Verification', 'Verification report for `aaaaaaa`', '2026-11-25')]) +
  history([['2026-11-22', 'work item created; spec-v1 approved.'], ['2026-11-23', 'implemented in `aaaaaaa`.'], ['2026-11-24', 'code review approved; stage 7. Verification.'], ['2026-11-25', 'verification report written; waiting for the requester\'s decision.']]));

// 911: waiting on the requester at 4. Spec review, last history today
put('911/spec-v1.md', spec('911'));
put('911/status.md', head('911', 'Fixture B: spec review waiting on the requester', '4. Spec review', 'requester: review spec-v1, then `/spec 911 approve v1` or `/spec 911 <feedback>`.') +
  evidence(intake('2026-11-28')) + history([['2026-11-28', 'work item created with `/spec`; spec-v1 drafted; waiting for the requester\'s spec review.']]));

// 912: Claude at 6. Code review, last history 2026-11-27
put('912/spec-v1.md', spec('912'));
put('912/status.md', head('912', 'Fixture C: code review with Claude', '6. Code review', 'Claude: prepare the code-review summary for `bbbbbbb`. Then hand it to the requester.') + approval('912', '2026-11-26') +
  evidence([...intake('2026-11-26'), ...specApproved('2026-11-26'), R('5. Implementation', 'Commit `bbbbbbb`', '2026-11-27')]) +
  history([['2026-11-26', 'work item created; spec-v1 approved.'], ['2026-11-27', 'implemented in `bbbbbbb`; stage 6. Code review.']]));

// 913: Claude at 5. Implementation; code review approved, verification latest round changes requested
put('913/spec-v1.md', spec('913'));
put('913/feedback/code-review-ccccccc.md', feedback('913', 'code review', 'Code review', 'ccccccc', [[1, 'approved', '2026-11-26', 'approve']]));
put('913/feedback/verification-ccccccc.md', feedback('913', 'verification', 'Verification', 'ccccccc', [[1, 'approved', '2026-11-27', 'approve'], [2, 'changes requested', '2026-11-28', 'fix the failing check first']]));
put('913/status.md', head('913', 'Fixture D: back in implementation after verification', '5. Implementation', 'Claude: fix the verification findings on `ccccccc`. Then commit the fix for code review.') + approval('913', '2026-11-25') +
  evidence([...intake('2026-11-25'), ...specApproved('2026-11-25'), R('5. Implementation', 'Commit `ccccccc`', '2026-11-25'),
    R('6. Code review', '[feedback/code-review-ccccccc.md](feedback/code-review-ccccccc.md), round 1: commit `ccccccc`, approved', '2026-11-26', 'n/a (requester); recorded by /gate, claude-opus-5-5'),
    R('7. Verification', '[feedback/verification-ccccccc.md](feedback/verification-ccccccc.md), round 1: commit `ccccccc`, approved', '2026-11-27', 'n/a (requester); recorded by /gate, claude-opus-5-5'),
    R('7. Verification', '[feedback/verification-ccccccc.md](feedback/verification-ccccccc.md), round 2: commit `ccccccc`, changes requested', '2026-11-28', 'n/a (requester); recorded by /gate, claude-opus-5-5')]) +
  history([['2026-11-25', 'work item created; spec-v1 approved; implemented in `ccccccc`.'], ['2026-11-26', 'code review of `ccccccc`, round 1: approved (recorded with /gate in [feedback/code-review-ccccccc.md](feedback/code-review-ccccccc.md)); stage 7. Verification.'], ['2026-11-27', 'verification of `ccccccc`, round 1: approved (recorded with /gate in [feedback/verification-ccccccc.md](feedback/verification-ccccccc.md)).'], ['2026-11-28', 'verification of `ccccccc`, round 2: changes requested (recorded with /gate in [feedback/verification-ccccccc.md](feedback/verification-ccccccc.md)); stage 5. Implementation.']]));

// 914: shipped (10. Monitor), 9. Ship evidence row dated 2026-11-20, last history 2026-11-21
put('914/spec-v1.md', spec('914'));
put('914/status.md', head('914', 'Fixture E: shipped item', '10. Monitor', 'requester. Use it; report problems as new work items.') + approval('914', '2026-11-15') +
  evidence([...intake('2026-11-15'), ...specApproved('2026-11-15'), R('5. Implementation', 'Commit `eeeeeee`', '2026-11-16'), R('6. Code review', 'Commit `eeeeeee` approved', '2026-11-17', 'n/a (requester)', 'n/a'), R('7. Verification', 'Verification report for `eeeeeee`', '2026-11-18'), R('8. Product review', 'Product review accepted', '2026-11-19', 'n/a (requester)', 'n/a'), R('9. Ship', 'Tag `fixture-v0.1.0` → `eeeeeee`', '2026-11-20', 'n/a (requester approved)')]) +
  history([['2026-11-15', 'work item created; spec-v1 approved.'], ['2026-11-20', 'requester approved ship; tagged `eeeeeee`; monitoring started.'], ['2026-11-21', 'monitoring note added.']]));

// 915: someone else at 8. Product review, last history 2026-11-26
put('915/spec-v1.md', spec('915'));
put('915/status.md', head('915', 'Fixture F: product review by someone else', '8. Product review', 'Someone else: run the product review in a fresh project. The requester is informed.') + approval('915', '2026-11-22') +
  evidence([...intake('2026-11-22'), ...specApproved('2026-11-22'), R('5. Implementation', 'Commit `fffffff`', '2026-11-23'), R('6. Code review', 'Commit `fffffff` approved', '2026-11-24', 'n/a (requester)', 'n/a'), R('7. Verification', 'Verification report for `fffffff`', '2026-11-25')]) +
  history([['2026-11-22', 'work item created; spec-v1 approved.'], ['2026-11-26', 'verification accepted; stage 8. Product review.']]));

// 916: long next step (first sentence about 200 characters with a ~70-character code span), Claude at 3. Specification
const longPath = 'docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt';
const longFirst = `Claude: regenerate the evidence index for the dashboard fixtures under \`${longPath}\` and compare it line by line with the previous index before drafting`;
put('916/status.md', head('916', 'Fixture G: long next step', '3. Specification', `${longFirst}. Then wait for the requester.`) +
  evidence([R('1. Intake', 'Fixture request', '2026-11-28', 'n/a (requester)', 'n/a'), R('2. Triage', 'Fixture triage', '2026-11-28')]) +
  history([['2026-11-28', 'work item created; specification in progress.']]));
put('916/spec-v1.md', spec('916'));

for (const root of roots) for (const [rel, text] of Object.entries(files)) {
  const f = path.join(root, rel);
  mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(f, text);
}
console.log(`wrote ${Object.keys(files).length} files under each of:\n  ${roots.join('\n  ')}`);
console.log(Object.keys(files).join('\n'));
console.log(`916 first sentence (with "Claude: "): ${longFirst.length} characters; without the "Claude: " prefix: ${longFirst.length - 8}; code span: ${longPath.length} characters`);
