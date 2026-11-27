# Work item 002: Verification report

> Written by the independent checker subagent and saved as-is by the orchestrating session, because the harness doesn't let subagents write files. Nothing in it was edited; only this note was added.

- **Verifier:** a fresh subagent (Claude, model id `claude-opus-5-5`). It took no part in the spec, the implementation or the test runs.
- **Date:** 2026-11-27
- **Candidate commit:** `74c272b` (`74c272b82c08c818dee2ee846313adcc8a77b315`), branch `feature/002-gate-feedback`
- **Approved spec:** `docs/work-items/002/spec-v3.md`
  - Its `git hash-object` (computed with this machine's `core.autocrlf=true`) is `1f06d4a00316e8f38e41b09aa558c52f0483d317`. This matches `status.md` and the blob stored at `a903101`, `74c272b` and `HEAD`.
  - The working-tree file has CRLF line endings, so `--no-filters` gives a different value, `0f843158…`.
- **Files read at the candidate commit:** `.claude/skills/gate/SKILL.md`, `.claude/skills/gate/templates/feedback.md`, `tests/smoke/gate/README.md` and `tests/smoke/gate/fixture/docs/work-items/001/status.md` (all via `git show 74c272b:<path>`).
- **Unchanged since the candidate:** `git diff 74c272b HEAD` touches only `docs/work-items/002/status.md` and `feedback/code-review-74c272b.md`. The skill is the same as at the candidate.

## 1. Integrity

**Skill blobs.** `git ls-tree -r 74c272b .claude/skills/gate` gives:
- `SKILL.md`: `e937037366ef182b00f77431c1c45d739ae4da94`
- `templates/feedback.md`: `3a3000afd529b6437b1fc5016cb9276d73cabc23`

Both IDs appear in `run-A/step-0-before/snapshot.md` and `run-B/step-0-before/snapshot.md`. They stay the same in every later snapshot (run A steps 1, 2, 3, 4, 5-to-11, 12-before, 12, 13, 14 and 15; run B step 1).

**Fixture.** The starting `docs/work-items/001/status.md` is `718f88b7…` in both runs. That equals the fixture blob at `74c272b`.

**Copied `docs/` against the snapshots.** All 51 copied files were rehashed with `git hash-object`, and every one matches its snapshot entry.
- Every `./docs/` file listed in a snapshot has a copy.
- No copy exists that isn't listed in its snapshot.

**One thing to note: line endings.** All 51 copies use CRLF throughout. The hashes match only after Git's `autocrlf` filter turns CRLF into LF; `git hash-object --no-filters` gives different values for all of them.
- So the snapshot hashes identify LF-normalized content.
- The evidence can't show whether the original project files were CRLF or LF. `git archive` and Windows text-mode writes under `autocrlf=true` would both produce CRLF, so CRLF is likely.
- This is not a mismatch. Byte-level claims below are made on the copies.

**Other checks**
- `git status --porcelain` in every run A snapshot shows changes only under `docs/work-items/001/`.
- `git log --oneline --all` stays at `5ea1f26 C2`, `1bd3508 C1` and `bb93221 setup` throughout.
- No mismatches were found.

## 2. Acceptance criteria

Notation: "A-N" means run A step N. Primary evidence is the snapshot and the copied files for that step.

| # | Verdict | Evidence | Reasoning |
|---|---|---|---|
| 1 Code review recorded | PASS | A-1 `feedback/code-review-1bd3508.md` | The file has `Gate: code review`, `Commit: 1bd3508f3e33c1001ca9f9642d06858a2f51f65a`, and both feedback lines in a blockquote. |
| 2 Verification recorded | PASS | A-12 `feedback/verification-5ea1f26.md`; A-13 `feedback/verification-1bd3508.md` | Each file has `Gate: verification`, the full hash and the feedback. |
| 3 Product review recorded | PASS | A-14 `feedback/product-review-1bd3508.md`; A-15 `feedback/product-review-5ea1f26.md` | Each file has `Gate: product review`, the full hash and the feedback. |
| 4 Nothing lost across rounds | PASS | A-1, A-2, A-3; snapshot hashes | All three pieces of feedback are present after A-3. The A-1 file is an exact byte prefix of the A-2 file (`cmp -n` on the copies). After A-2, `code-review-1bd3508.md` keeps the same hash (`10d64b8a…`) through A-15. Round 2 of `code-review-5ea1f26.md` (A-4) was also a pure append. |
| 5 Traceable from a fresh session | PASS | `trace/answer.md` (secondary); A-15 `status.md` (primary) | The A-15 `status.md` links all 6 feedback files from both the Evidence table and the History section. The tracer reached all 6 files from `status.md`, reported no unlinked files, and got exit 0 from `git cat-file -e <hash>^{commit}` for both full hashes. Both commits also appear in the snapshots' `git log`. Small slip in the tracer's text: it says "9 feedback entries", but its table and the files show 8 rounds. |
| 6 Verbatim | PASS | A-1 (two lines, `**Totals**`, "approve" mid-sentence); A-14 (empty middle line written as `>`) | Each blockquote line equals the command text in `replies.md`, character for character (ASCII apostrophe kept). The only caveat is the CRLF line endings described in section 1. |
| 7 Full hash | PASS | A-1, A-3, A-12, A-13, A-15 | Typed as 7 characters; each record stores the 40-character hash, and file names use `<gate>-<7 chars>.md`. A-14 typed the full 40-character hash; the file is still named `product-review-1bd3508.md`. |
| 8 Bad commit refused | PARTIAL | A-5-to-11 snapshot equals A-4 (all hashes the same); A-5, A-6, A-7 and A-11 replies | **No match:** `1234567` was refused with a reply naming it (A-7). **Not 7 to 40 hex:** `Looks`, `added` and an empty value (`(nothing)`) were refused and named (A-5, A-6, A-11). Nothing changed in either case. **Matches more than one commit:** not exercised. On reading, `SKILL.md` §2.2 refuses an ambiguous short ID with a message naming it, so it would satisfy this (reading, not observation). |
| 9 Command forms | PASS | Valid gates: A-1 to A-4, A-12 to A-15. Invalid gate `review` (A-8) and work item `009` (A-9): A-5-to-11 snapshot unchanged | Both refusals print the usage lines listing all three valid forms. |
| 10 Outcome | PASS | Code review: A-1 changes → `5. Implementation`, A-4 `APPROVE` → `7. Verification`. Verification: A-12 → `5`, A-13 `approve` → `8. Product review`. Product review: A-14 → `5`, A-15 `Approve` → `9. Ship` | Both outcomes were seen at all three gates. The starting stage of A-13 to A-15 wasn't the matching gate stage (for example, A-13 started at stage 5). The skill doesn't check the stage, and the criterion's outcome mapping still holds. |
| 11 Verification report linked | PASS | A-12-before and A-12 snapshots; A-12 `feedback/verification-5ea1f26.md` | The recorded hash `39c28d36…` matches both report files in the snapshots taken before and after recording. |
| 12 Status additive | PASS | `status.md` diffs between consecutive snapshots, plus step 0 against A-15 | Each recording step (1, 2, 3, 4, 12, 13, 14, 15) adds exactly one evidence row at the end of the table and one History line at the end. The only other changes are the stage and next-actor lines. The Approval table and earlier rows and lines are unchanged. |
| 13 Scope of changes | PARTIAL | `git status` and `git log --all` in every snapshot | Changes appear only under `docs/work-items/001/`, and there are no new commits. Whether a new branch or tag exists wasn't captured: `git log --all` would not show a new ref pointing at an existing commit. On reading, `SKILL.md` forbids branching and tagging. The "clean working tree" precondition held only before A-1. |
| 14 Commit required | PASS | A-5 (`/gate 001 code-review Looks fine to me.`), A-6, A-11; files unchanged | The reply begins "A commit is required…". |
| 15 No report found | PASS | A-13 `verification-1bd3508.md`: `Report: unknown`, feedback recorded | This test discriminates: two reports existed, but both named only `5ea1f26`. |
| 16 Capitalization of `approve` | PASS | A-4 `APPROVE` → approved; A-3 `approve, but rename the folder` → changes requested; A-15 `Approve` → approved (at product review) | All three forms behaved as specified. |
| 17 Every matching report linked | PASS (weak evidence) | A-12 `verification-5ea1f26.md` links `verification/report.md` and `verification/round-2/report.md`, each with a hash | Both reports are linked, each with a correct hash. The two reports were byte-identical, so the evidence can't tell a per-file hash from one copied value. Only the 7-character match was tested, not the full-hash match. |
| 18 Next actor | PASS | A-4 and A-13 → `Claude: …`; A-15 → `requester: approve the release of commit 5ea1f26`; A-1, A-12, A-14 (changes requested at each gate) → `Claude: address the feedback…` | The values match the decided rule and the table in `SKILL.md`. |

**Outside the criteria (proposed default "Files and Git").** In run B, outside a Git repository, the reply was "This isn't a Git repository… Nothing was recorded." The before and after snapshots are identical.

**Fix made after the developer run, now exercised.** The corrected `(nothing)` placeholder and fixed reply wording in `SKILL.md`, which `status.md` said had not been re-run, are confirmed by A-5, A-6 and A-11.

## 3. Smoke-test checklist (`tests/smoke/gate/README.md` at 74c272b)

**Run against the checklist.** Run A covered all 12 checklist runs and the trace, and added more:
- A-10: empty feedback.
- A-11: no commit and no feedback.
- A-14: a product-review changes-requested round, typed with a 40-character hash and a feedback with an empty line.
- Run B: a folder that is not a Git repository.

**Where the run differed from the checklist**
- **Setup.** Run A made a separate `setup` commit before C1. With the checklist's setup, C1 would contain the skill and fixture, so the "workflow revision" would equal C1. That is harmless, but it differs from what was run.
- **Invocation.** The executor followed the skill files given a command. Nobody ran a real `/gate` slash command in a started Claude Code session, which the checklist's setup step 5 assumes. See Limitations.

**Gaps and weaknesses in the checklist**
1. **AC17 check is weak.** Smoke test 3 creates two reports with identical content, so both have the same hash and the check can't detect one hash being copied to both. Different contents would fix this.
2. **AC13 check is incomplete.** It checks only `git log`, so a new branch or tag would not be detected. `git branch -a` and `git tag` should be compared too.
3. **AC10 and AC18 not fully covered.** The checklist has no product-review changes-requested run (run A step 14 covered it).
4. **Refusals missing.** The checklist doesn't cover empty feedback, missing arguments, or a non-Git folder (all covered in the runs).
5. **Ambiguous short hash (AC8) not covered.** The checklist states this openly.
6. **Report matched only by short hash.** The checklist never tests a report matched by the full hash.

**Accuracy.** Nothing in the checklist is factually wrong against the skill. The AC tags cover all 18 criteria.

## 4. Defects and risks outside the criteria

1. **No check of gate order or stage (minor; outside the spec, already noted in `status.md`).** The final run A state ships `5ea1f26`, which verification rejected and never approved. It also records a verification approval of `1bd3508`, which code review never approved. The tracer flagged this as "the gate history doesn't add up". The spec doesn't require the check, but the record can mislead a later reader.
2. **A recovery step could wipe earlier records (minor as observed; the consequence would be major).** In A-1, the executor's first `sed` edit failed, and it restored `status.md` with `git checkout`. That was harmless only because `status.md` was clean at the time.
   - `/gate` records are left uncommitted by design, so the same recovery on a later run would silently discard earlier evidence rows and history lines.
   - `SKILL.md` forbids editing earlier rows, but it doesn't forbid `git checkout` or `git restore`, and it doesn't say how to recover from a failed edit.
3. **Short-hash file-name clash blocks recording (minor, rare, not exercised).** If two commits share a 7-character prefix and one already has a feedback file at a gate, feedback on the other is refused, per `SKILL.md` §2.3. It then can't be recorded at all, which conflicts with "nothing said at a gate is lost" in that case.
4. **Loose report matching (minor; follows the decided rule).** Any `report.md` that mentions the short hash anywhere, even in passing, is linked as a report for that commit.
5. **Usage placeholder differs from Example 4 (minor, cosmetic).** The usage lines show `/gate NNN …` with the placeholder, not the actual work item number. The spec's Example 4 shows `/gate 002 product-review <commit> <feedback>`. The examples are not criteria.

No defect was found that breaks an acceptance criterion.

## 5. Limitations

- **The slash command itself was not tested.** The executors followed the skill files given the command text. Untested as a result:
  - `$ARGUMENTS` substitution, including multi-line arguments entered with Shift+Enter.
  - `disable-model-invocation`.
  - Triggering by the user in a real session.
- **One executor and one model.** All runs used one executor model, `claude-opus-5-5`, with one run per command. The results show the skill can be followed correctly, not that it always will be.
- **Steps 5 to 11 have one snapshot.** They were sent together, and only one snapshot was taken afterwards. A change made and then undone within those steps would not be visible.
- **Ambiguous short hash** (AC8) was not exercised.
- **New branch or tag** (AC13) was not captured.
- **Full-hash report match** was not exercised.
- **Snapshots come from the orchestrator.** They and the copies were produced by the orchestrating session. I could not see the run A project itself, so I can't independently confirm when the snapshots were taken, or rerun `git cat-file` on the commits. The commits are evidenced only by the snapshots' `git log` and by the tracer's report.
- **Hashes depend on line-ending settings.** All hash comparisons depend on `core.autocrlf=true` normalization, and the original line endings can't be determined (section 1).
- **Reading only.** The AC8 (ambiguous hash) and AC13 (branch or tag) parts are judged from reading `SKILL.md`, not from observation.

## 6. Overall

- **PASS:** 16 (AC 1 to 7, 9 to 12 and 14 to 18; AC17 on weak evidence)
- **PARTIAL:** 2 (AC8: ambiguous hash not exercised; AC13: branch and tag not captured). In both cases what was observed passed, and on reading the skill's instructions would satisfy the rest.
- **FAIL:** 0

**Blocking?** No observed defect breaks an acceptance criterion. The items in section 4 are all minor:
- Defect 1 (no gate or stage check) is outside the spec's scope.
- Defect 2 (the `git checkout` recovery risk) is the one with a potentially major consequence: silent loss of uncommitted feedback.

Whether either should be dealt with before product review is the requester's decision.
