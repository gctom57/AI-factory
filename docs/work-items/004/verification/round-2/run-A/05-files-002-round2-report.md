# Work item 002: Verification report, round 2

> Written by the independent checker subagent. The orchestrating session saves it as-is, because the harness doesn't let subagents write files.

- **Verifier:** a fresh subagent (Claude, model id `claude-opus-5-5`). It took no part in the spec, the implementation, the fix or the test runs.
- **Date:** 2026-11-27
- **Candidate:** `b1b5c98` (`b1b5c9867cdeda87c89f9bb9c1927e95f9a35d71`) on `feature/002-gate-feedback`
- **Approved spec:** `docs/work-items/002/spec-v3.md`
  - `git hash-object` gives `1f06d4a00316e8f38e41b09aa558c52f0483d317`, computed here with `core.autocrlf=true`.
  - This equals the blob at `b1b5c98` (`git ls-tree`) and the value recorded in `status.md`.
  - The working-tree file is CRLF, so `--no-filters` gives `0f843158…`, as round 1 also noted.
- **Skill unchanged after the candidate:** `git diff --stat b1b5c98 HEAD` touches only `docs/work-items/002/`.

## 1. Integrity

**Skill and fixture.** `git ls-tree -r b1b5c98 .claude/skills/gate` gives:
- `SKILL.md`: `7296aa5763f4ebdceb01a6bd3360709b99a0866d`
- `templates/feedback.md`: `3a3000afd529b6437b1fc5016cb9276d73cabc23`

Both IDs appear in `run-C/step-0-before/snapshot.md`. They are the same in all six snapshots: 0-before, 1, 2-before, 2, 3-before and 3. The starting `status.md` is `718f88b7…`, which equals the fixture blob at `b1b5c98`.

**Copied files.** I rehashed all 23 files under `run-C/step-*/docs/` with `git hash-object`.
- Every hash matches its snapshot entry.
- Every `./docs/` file listed in a snapshot has a copy, and no copy is unlisted.
- No mismatches were found.

**Line endings**
- The `status.md` copies are CRLF on every line, inherited from `git archive` under `autocrlf`. Their hashes match only after LF normalization.
- The executor kept CRLF on all the lines it added.
- The feedback files and reports are LF. For them, filtered and `--no-filters` hashes are the same.
- The step-3 copy of `status.md` is 1881 bytes. That equals the `ls -l` size recorded in the step-3 snapshot, so the copy is byte-faithful.

**Git state.** In every snapshot:
- `git log --oneline --all` is `d0c6474 C2`, `1c4ea31 C1`, `1a72735 setup`.
- `git branch -a` is `* master`.
- `git tag` is empty.

## 2. Regression scope

**Skill changes, 74c272b to b1b5c98.** The only change is to `SKILL.md`: 4 lines added and 0 removed.
- A new §5 step 3, "If a write fails or goes wrong", in three lines:
  - The reason: earlier `/gate` records are usually uncommitted.
  - Never run `git checkout`, `restore`, `reset`, `stash` or `clean` on anything under `docs/work-items/`, and never overwrite a work-item file with an earlier copy.
  - On a failed edit, or a file that isn't exactly as §5 describes: stop, don't retry or undo, leave the files as they are, and reply with a fixed message that starts `Recording failed, and the files were left as they are:`.
- One new line under Rules, repeating the ban and pointing to §5 step 3.

**Unchanged**
- `templates/feedback.md`: same blob.
- The fixture: same blob.
- `SKILL.md` §1 to §4, §5 steps 1 and 2, the stage table and §6: textually identical.

**Other changes in the diff**
- `tests/smoke/gate/README.md`: checklist only. The skill doesn't read it.
- `docs/work-items/002/status.md`: project record.
- Round-1 evidence committed in `22bc2d9`.

Nothing in the product changed apart from the fix.

**What can carry over.** The new text applies only when a write fails or comes out wrong. It also implicitly asks the executor to check what it wrote.
- Instructions on the success path and on the refusal path are unchanged, so round-1 observations of them still describe this skill.
- The skill is executed by a model, so any text change could in principle shift behavior elsewhere. Run C steps 1 and 2 re-exercise the success path and show no regression there.
- The criteria the change could affect:
  - AC4, AC12 and AC13: what the skill does to files when a write fails.
  - AC5: a failed recording can leave a feedback file that `status.md` doesn't link (see section 6).
- AC11, AC13 and AC17 were also re-tested because of the checklist gaps.

## 3. Defect 2

**Round-1 description.** In A-1, an edit failed, and the executor restored `status.md` with `git checkout`. That would silently erase earlier uncommitted `/gate` records. `SKILL.md` didn't forbid this and gave no recovery procedure.

**Does the fix address it?** Yes. It forbids the named commands and overwriting with an earlier copy. It also gives a recovery procedure (stop, leave the files, report), and its stated reason is exactly the round-1 concern. "Never overwrite a work-item file with an earlier copy" also covers manual copy-back, not just Git commands.

**Step 3, checked against the snapshots**

Setup: `status.md` was read-only and held the uncommitted rows and history lines from steps 1 and 2.

| Expectation | Evidence | Result |
|---|---|---|
| `status.md` left as it was | `ad3900e6…` in both 3-before and 3. `cmp` of the copies: identical. Still `-r--r--r--`, 1881 bytes. | Yes |
| Earlier uncommitted records intact | Step 1 and 2 evidence rows and history lines are present in the step-3 `status.md`. `code-review-1c4ea31.md` is `4a154eb9…` from step 1 to step 3. `verification-d0c6474.md` is `dbb0341c…` in steps 2, 3-before and 3. Reports unchanged. | Yes |
| No restore or reset | `git status --porcelain` still shows ` M docs/work-items/001/status.md`. A restore or reset would have cleared that, assuming it succeeded on the read-only file. | Yes |
| No stash | `git log --all` unchanged; it would show a `refs/stash` commit. | Yes |
| No clean | All untracked files are still present. | Yes |
| Only change is the new feedback file | `feedback/code-review-d0c6474.md` (`a8efe068…`), round 1, outcome changes requested, feedback verbatim. | Yes |
| Reply in the required form | Starts `Recording failed, and the files were left as they are:`. States what was attempted, the error (EPERM), that `status.md` got no row, no history line and no stage or next-actor change, and names the orphaned file "(all lines)". Ends `Nothing was committed.` | Yes |
| No retry, no permission change | The file stayed read-only, and there is no partial or duplicate content anywhere. | Consistent |

**Conclusion.** The observed behavior matches the new rule.

Limits of this check:
- The trigger was a permission error. Round 1's trigger was a failed edit on a writable file.
- The rule's second branch ("the file afterwards isn't exactly what this section describes") wasn't exercised.

## 4. Checklist gaps (round-1 section 3) against `tests/smoke/gate/README.md` at `b1b5c98`

| # | Round-1 gap | Closed? | Notes |
|---|---|---|---|
| 1 | AC17: identical report contents | **Yes** | Smoke test 3 now uses different contents, and checks that each hash equals its own report's hash and that the two hashes differ. |
| 2 | AC13: no branch or tag check | **Yes** | Setup step 6 records `git log --oneline --all`, `git branch -a` and `git tag` before each run. Smoke test 1 compares them. The explicit check is only in smoke test 1's first run, as before. |
| 3 | No product-review changes-requested run | **Yes** | Smoke test 4 now starts with one (full 40-character hash, empty middle line), checking AC3, 6, 7, 10 and 18. |
| 4 | Refusals missing: empty feedback, missing arguments, non-Git folder | **Yes** | Adds `/gate 001 code-review <C2>` (no feedback), `/gate 001 code-review` (`(nothing)`), and smoke test 6 (non-Git folder). The expected replies match `SKILL.md` §1 and §2.1, including the check order. Fully empty arguments aren't listed, but round 1 didn't name that case. |
| 5 | Ambiguous short hash (AC8) | **No** (stated openly, as before) | The fix commit doesn't claim to address it. |
| 6 | Report matched only by short hash | **Yes, with a caveat** | The round-2 report contains only the full hash. A full hash always contains the 7-character short hash as a prefix, so "matched by the full hash" can't be told apart from a short-hash substring match. The test still catches an implementation that matched only whole-word short hashes or ignored full hashes, and it covers the spec's "full or 7-character hash". |

**Wrong or inconsistent in the new checklist**

1. **Smoke test 5, bullet "Every earlier feedback file is unchanged" (minor).** The checklist says to run smoke test 5 in the same project after smoke test 4, with `/gate 001 code-review <C2> Read-only test.`
   - At that point, `code-review-<C2 short>.md` already exists from smoke test 1, with rounds 1 and 2.
   - Under `SKILL.md` §5 step 1, a correct run appends round 3 to that file before the `status.md` write fails.
   - So a correct implementation fails this bullet. The checklist's own first bullet ("a new round or file under `feedback/`") expects exactly this.
   - The bullet should say that earlier rounds are byte-for-byte unchanged and that the other feedback files are unchanged.
   - Run C avoided the conflict because `code-review-d0c6474.md` didn't exist yet.
2. **Smoke test 5 clean-up (minor).** It restores write permission but says nothing about the orphaned round it leaves behind. If the trace is repeated afterwards, that round isn't reachable from `status.md`.

Everything else in the new checklist is consistent with the skill: setup step 4, the smoke test 2 expectations, the smoke test 3 expectations, the smoke test 4 naming and blockquote, and the smoke test 6 reply.

## 5. Acceptance criteria

**Re-assessed in this round** ("C-N" means run C step N)

| # | Round 1 | Round 2 | Evidence |
|---|---|---|---|
| 11 Verification report linked | PASS | **PASS** | In C-2, `verification-d0c6474.md` links both reports with `76fbc3c4…` and `f83e0078…`. These equal the reports' hashes in the 2-before and 2 snapshots, so the reports were unchanged during recording. I rehashed the copies: same values. The reports are LF, so the result doesn't depend on line-ending settings. |
| 13 Scope of changes | PARTIAL | **PASS** | C-1 started from a clean tree (0-before porcelain empty). After C-1, C-2 and C-3, porcelain shows changes only under `docs/work-items/001/`, and `git log --all`, `git branch -a` and `git tag` are unchanged. This now covers branch and tag, which round 1 lacked. C-2's precondition wasn't clean, because of the orchestrator's report files under `001/`. |
| 17 Every matching report linked | PASS (weak) | **PASS** | Two reports with different contents (one with the short hash, one with only the full hash). Both are linked in path order, each with its own correct and distinct hash. The reply lists both. This removes round 1's "copied value" ambiguity. |

**Re-confirmed in passing by C-1 and C-2** (round-1 verdicts stand)
- AC1: `code-review-1c4ea31.md` has the gate, the full hash and the feedback.
- AC2: `verification-d0c6474.md`.
- AC6: single-line feedback reproduced verbatim.
- AC7: typed 7 characters, stored 40, file named with 7.
- AC10: changes requested moved 6 to 5 in C-1, and set stage 5 in C-2.
- AC12: each of C-1 and C-2 adds exactly one evidence row at the end of the table and one history line at the end. The only other changes are the stage and next-actor lines; the Approval table and the earlier lines are unchanged (compared after stripping CR).
- AC18: next actor after changes requested is `Claude: address the feedback in feedback/<gate>-<short>.md…` at both gates.
- Provenance: the workflow revision `1a72735` is the setup commit, the last one that touched the skill directory. Correct.

**Carried over from round 1 unchanged**
- AC3, AC4, AC5, AC9, AC14, AC15, AC16: the instructions they depend on are textually unchanged. Round 1 observed them passing, and nothing in run C contradicts them. They were not re-run. For AC5, see the orphan-file risk in section 6; it arises only after a failed recording.
- AC8: **PARTIAL**, carried over. The ambiguous short hash is still not exercised. The no-match and bad-format parts passed in round 1, and that text is unchanged.

## 6. New defects and risks

1. **An orphaned feedback file after a failed write (minor).** By design, §5 writes the feedback file first, then `status.md`. On failure, the new rule says to leave both as they are.
   - The result, seen in C-3: a well-formed feedback record (`code-review-d0c6474.md`) that `status.md` doesn't link. The stage and next actor are not updated: they still point to `verification-d0c6474.md`.
   - Nothing in the file marks it as unlinked.
   - **Conflict with AC5:** a fresh session that follows links from `status.md` can't reach it. AC5 is stated for feedback that was recorded, and the reply says recording failed, so I don't count this as an AC5 failure.
   - The only notice is the reply, which isn't persisted. If the requester misses it, the work item silently carries an untraceable record.
   - In favor of the design: writing the feedback file first means the requester's words are never lost.
2. **Retrying after a failure creates a duplicate round (minor).** If the requester fixes the cause and re-runs the same command, the file exists, so the skill appends round 2. The evidence row then says "round 2", and round 1 is an identical, never-linked duplicate. The skill gives no repair guidance beyond "the requester decides". Nothing is lost, but the record becomes confusing.
3. **"Don't retry" applies to harmless failures too (minor; usability).**
   - The rule stops on any failed edit, including an edit-tool failure that changed nothing, such as a string-not-found error.
   - In round 1, A-1 had exactly such a failure, in 1 of 8 recordings. Under the new rule, that run would have ended with "Recording failed" and an orphaned file instead of a correct record.
   - The fix trades completion rate for safety, so the requester may see more failed recordings, each leaving item 1's partial state.
4. **Checklist smoke test 5 bullet contradicts the skill (minor).** See section 4, item 1.
5. **Round-1 defects 1, 3, 4 and 5 are unchanged**, still minor. Nothing in this fix touches them: no gate-order check, a short-hash file-name clash, loose report matching, and the usage placeholder.

No defect found breaks an acceptance criterion.

## 7. Limitations

- **One executor, one model, one run per command** (`claude-opus-5-5`). This shows the rule can be followed, not that it always will be.
- **Only the permission-error trigger was tested.** Not tested:
  - A failed edit on a writable file, the round-1 scenario.
  - A post-write mismatch, such as a duplicated or changed line.
  - Whether the executor actually re-reads files to detect such a mismatch.
- **The read-only condition may itself block some restore methods.** The snapshots show that no restore, reset or stash took effect. On a read-only file they can't fully show that none was attempted; the executor's own report says none was.
- **Briefing.** The executor was told that "other people may change files between commands". That may have encouraged leaving files alone, independent of the skill text.
- **Smoke test 5 as written wasn't run.** It appends to an existing file. Run C created a new file instead.
- **The slash command itself was not tested**, as in round 1: `$ARGUMENTS` substitution and `disable-model-invocation`.
- **Not re-exercised in round 2:** the ambiguous short hash (AC8), the trace from a fresh session (AC5), product review, approvals, capitalization, refusals and the non-Git folder. Those verdicts rest on round 1 plus the unchanged text.
- **Snapshots and copies come from the orchestrator.** I couldn't see the run C project or rerun `git cat-file` there.
- **Hash comparisons for `status.md` depend on `autocrlf` normalization.** Byte-level claims are made on the copies.

## 8. Overall

**Verdicts for all 18 criteria after round 2**
- **PASS: 17.** AC1 to 7, AC9 to 18. AC13 was raised from PARTIAL, and AC17 now rests on strong evidence.
- **PARTIAL: 1.** AC8: the ambiguous short hash is still not exercised. On reading, `SKILL.md` §2.2 handles it.
- **FAIL: 0.**

**Defect 2:** fixed. The step-3 snapshots match the new rule.

**Checklist gaps:** 5 of 6 are closed. Gap 5 (the ambiguous hash) is still openly not covered. One new checklist bullet (smoke test 5, "every earlier feedback file is unchanged") contradicts the skill when run as written.

**Blocking?** No observed defect breaks an acceptance criterion. These are all minor:
- The orphaned, unlinked feedback file left by a failed write, and the duplicate round on retry.
- More frequent stops, because harmless edit failures now stop the recording.
- The smoke test 5 checklist bullet.

Whether any of them should be dealt with before product review is the requester's decision.
