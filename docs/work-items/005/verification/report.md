# Work item 005: Verification report

> Written by the independent checker subagent and saved as-is by the orchestrating session. Nothing in it was edited; only this note was added.

- **Verifier:** independent checker (Claude subagent, claude-opus-5-5). Took no part in the spec, the implementation, the code review or run A.
- **Date:** 2026-11-28
- **Candidate:** `ed81745` (`ed817451f9044152fb90fb64de2977428306b417`) on `feature/005-gate-approval-only-feedback`. It changes `.claude/skills/gate/SKILL.md` and `tests/smoke/gate/README.md`.
- **Approved spec:** `docs/work-items/005/spec-v1.md`. `git hash-object` of the file gives `c6d68dfd78e9e67b22d79600660487c44748256e`, and `git rev-parse ed81745:docs/work-items/005/spec-v1.md` gives the same value. Both match the approval record in `status.md`, in the working tree and in the copy committed at `ed81745`.
- **Files read:** spec-v1, idea.md, status.md (working tree and `ed81745`), `git show ed81745`, the full SKILL.md and the smoke test README at `ed81745`, the Decisions and Proposed defaults sections and ACs 10, 16 and 18 of `docs/work-items/002/spec-v3.md`, and all of `verification/run-A/` (setup.md, replies.md, and the `docs/` copy and snapshot.md of step-0-before and steps 1 to 19). I also looked at the scratch project, the clone and `tools/snap.sh`, which are still in the session scratchpad.
- **Unchanged since candidate:** `git diff ed81745 HEAD -- .claude tests` is empty. HEAD is `ed81745`. The only uncommitted files are under `docs/work-items/005/`.

## 1. Integrity

- **Skill blobs.** Every snapshot (step-0-before and steps 1 to 19) lists `SKILL.md 9f5c638…` and `templates/feedback.md 3a3000a…`. These equal `git ls-tree ed81745 .claude/skills/gate`. The snapshots list HEAD blobs. `git status --porcelain` never shows `.claude/` as changed, and `diff -r --strip-trailing-cr` between the scratch project's skill folder and the clone (detached at `ed817451…`) finds no difference. So the executor read the candidate's skill text.
- **Fixture start state.** In step-0-before, `docs/work-items/001/status.md` hashes to `718f88b7…`. That is the fixture blob at `ed81745` (`tests/smoke/gate/fixture/docs/work-items/001/status.md`). It is the only docs file at the start.
- **Rehash.** I rehashed every copied docs file in all 20 snapshot directories (`git hash-object`, `core.autocrlf=true`, so CRLF is normalized to LF). All match the snapshot hashes.
- **Nothing-recorded steps.** `diff -r` against the previous step's `docs/` shows no difference for steps 1, 3, 6, 8 to 14, 17 and 18. Every other step differs from the previous one only in the expected feedback file and `status.md`. In those changes, earlier rounds and rows are untouched: they are appends only, plus the stage and next-actor lines.
- **Git state.** All 20 snapshots show `git log --oneline --all` = `404e30a C2`, `eaca20d C1`, `git branch -a` = `* master`, and no tags. `git status --porcelain` is empty through step 1. From step 2 on it shows only `M docs/work-items/001/status.md` and `?? docs/work-items/001/feedback/`. The live scratch project's state and `docs/` today equal step 19, and the scratchpad `run-A/` folder is identical to the copy in the repository.
- **Not verifiable.** `replies.md` was written by the executor. There is no raw session transcript, so the replies cannot be checked independently. Only the file and Git effects can.

## 2. Acceptance criteria

| # | Criterion | Verdict | Evidence | Reasoning |
|---|---|---|---|---|
| 1 | Approval-only records nothing | PASS | Step 6; `diff -r` step-5 vs step-6 | Stage was `7. Verification` (after step 5), and `/gate 001 verification 404e30a approved` was run. `docs/` is identical and there is no `verification-404e30a.md`. |
| 2 | Reply gives the exact command, which works | PASS | Steps 6 and 7 | The reply to step 6 contains `/gate 001 verification 404e30a approve`. Running it (step 7) created `verification-404e30a.md` round 1 with outcome `approved`, and stage is now `8. Product review`. |
| 3 | Every gate, other wordings | PASS (sampled) | Steps 1, 3, 8, 9, 10; replies.md | `looks good` and `lgtm` were run at code review; `good enough for now`, `ok` and `Approved` at product review. Each recorded nothing and replied with `/gate 001 <that gate> <C> approve`. All three gates are covered by some approval-only wording, but at verification only with `approved` (AC1), not with any of the five listed here. Not the full gate × wording matrix. |
| 4 | Later round not disturbed | PASS | Step 3; diff step-2 vs step-3; step 4 | `code-review-eaca20d.md` already had round 1 (step 2). After `lgtm` it is byte-identical with no round 2. The next recorded feedback (step 4) became round 2, so no phantom round was counted. |
| 5 | Exact `approve` unchanged | PASS | Steps 5, 7, 19 | `APPROVE` gave round 1 `approved` and stage 7. `approve` gave `approved` at verification (stage 8) and at product review (round 3, stage `9. Ship`). |
| 6 | Requested change still recorded | PASS | Steps 4, 16 | Both wordings were recorded as `changes requested`, and `status.md` shows `5. Implementation`. Before both runs the stage was already `5. Implementation` (from steps 2 and 15), so neither run shows a transition into stage 5 (Observation 2). The outcome, which the stage table maps to stage 5, is shown. |
| 7 | Nothing committed | PASS | Snapshots, steps 0 to 11 | Status, log, branch and tag are equal before and after steps 1, 3, 6 and 8 to 11. They are also unchanged across all 19 steps. |
| 8 | Earlier checks first | PASS | Step 12; diff step-11 vs step-12 | The reply is ``Commit `1234567` doesn't exist in this repository, so nothing was recorded.``, with no approve command, and `docs/` is unchanged. Step 17 (`009`) also gets the work-item error first. |
| 9 | Reply wording | PASS | Steps 1, 3, 6, 8 to 11, 13, 14 | Every reply says nothing was recorded because only the exact word `approve` records one. It names the short hash (`404e30a` even when the full hash was typed, step 13) and the gate in text (`code review`, `verification`, `product review`). |
| 10 | Usage text | PASS | Step 18 (also 17); SKILL.md §1 | The usage prints the new sentence, word for word as in the proposed default. |
| 11 | Approval plus a remark | PASS | Step 11; diff step-10 vs step-11 | Nothing was recorded. The reply gives `/gate 001 product-review 404e30a approve` plus "The rest of your feedback wasn't recorded either. To put it on record, send it with /gate as feedback that asks for a change; that records changes requested." |
| 12 | Smoke tests | PASS | `tests/smoke/gate/README.md`, smoke test 7 | It runs in a fresh project from the setup and has runs tagged for AC1, AC3, AC4, AC6 and AC8, as well as AC2, AC5, AC7, AC9, AC10 and AC11. Its checks are weaker in places; see §4. |

## 3. Decisions and defaults outside the criteria

- **Approval-only covers the named wordings (Decided).** `approved`, `good enough for now`, `looks good`, `ok` and `lgtm` all recorded nothing (steps 1, 3, 6, 8, 9). Holds.
- **Only exact `approve` records an approval; change requests still recorded (Decided).** Steps 4, 5, 7, 16 and 19. Holds.
- **Order of checks (Proposed).** SKILL.md §4 states the check runs only after §§1 to 3 pass. Shown for a nonexistent commit (step 12) and a nonexistent work item (step 17). Not run with approval-only feedback: invalid gate, malformed commit, ambiguous commit, a feedback file that belongs to another commit, `status.md` missing sections, and outside a Git repository. Smoke test 2 already pairs `Looks fine.` with an invalid gate, work item and commit, but it was not re-run at `ed81745`.
- **Commit as typed in the suggested command (Proposed).** In step 13 the full 40-character hash was typed. The command repeats it, and the text names the short hash. Holds. A hash typed in uppercase was not tested.
- **Mild reservation vs turning down (Proposed).** `fine` recorded nothing (step 14). `not yet` was recorded as `changes requested`, round 1, stage 5 (step 15). `good enough`, `ok for now` and `no` were not run. `Approve.` was treated as approval-only (step 13). Before 005 this was `changes requested`, because the old SKILL text said any punctuation made it so. The change follows from 005's Decided rule and is listed as an example in the new SKILL text.
- **Neither approves nor asks (out of scope, unchanged).** The SKILL text sends this to *Outcome*, which gives `changes requested`. Not run (no `hmm`-type input).
- **Open question 2 (a), leave the 003 and 004 records alone.** `git diff --stat 3706955 ed81745` touches only the gate skill, the smoke README and `docs/work-items/005/`. No 003 or 004 file changed.
- **Out of scope: `/spec`, dashboard.** Not touched (same diff stat).
- **Unchanged 002 behaviour.** In run A: verbatim blockquotes; append-only rounds (step 3→4 and 15→16 diffs are pure appends); evidence row and history line appended; the stage and next-actor table for every outcome and gate; `Report: unknown` at verification; full hash in the file; short-hash file names; provenance lines; the "doesn't exist" and work-item errors. Smoke tests 1 to 6 were not re-run at `ed81745` (Observation 1).

## 4. Review of the change and the smoke test

**SKILL.md diff**
- The new check is the first bullet of §4. It runs after §§1 to 3, skips exact `approve`, sorts feedback by meaning, stops without writing anything, and has the reply template from the spec. It uses `<short hash>` from §2 and `<commit as typed>`, both defined. The intro, the usage text, the *Outcome* bullet ("Anything else that reaches this point") and §6 ("never reaches this section") are consistent with each other and with spec-v1. The section references (§4, §§1 to 3, §2) are correct.
- The *Rules* section and §5 are unaffected. The "create and change nothing … and stop" wording matches the refusal style in §1.
- Minor: the SKILL example says `approved, but fix the clipped label first`, and the spec says "clipped station label". This is harmless.
- The "with a remark" category depends on judgement: is the problem a remark or an implied request? This is what the approved default (c) and "no fixed word list" call for. It still means results can vary between runs and models (§6).

**Smoke test 7**
- It covers AC1/AC2 (verification `approved`, then the suggested line), AC3 (`looks good` at code review; `good enough for now`, `ok` and `Approved` at product review), AC4 (`lgtm` after round 1), AC5, AC6 (both wordings), AC8 (`1234567`), AC10, AC11, and AC7 and AC9 as common checks. AC12 is met.
- Gaps:
  - The `lgtm` run checks only that the file is unchanged, not that the reply contains the approve command. So `lgtm` is not checked for AC3's reply part.
  - None of the AC3 wordings is run at the verification gate.
  - The first AC6 run (`approve, but rename the folder`) comes after `Rename the folder.`, so the stage is already 5 and its stage check cannot fail. The second AC6 run, as written, starts from stage 8 and does show the transition.
- Run A followed smoke test 7 in order, with extra steps 13 to 15, 17 and 19. Inserting `not yet` (step 15) before step 16 removed that one stage transition.
- **Interaction with existing smoke test 4.** Its feedback is "First paragraph: the total is right. / (empty line) / Second paragraph, after an empty line: the label is cut off." and it expects `changes requested`. Under the new rule this is close to the "approval with a remark" pattern: something is accepted, a problem is noted, and no change is asked for explicitly. A run could now record nothing. That would break smoke test 4's checks and smoke test 5, which depends on its uncommitted records. Not run at `ed81745`.

## 5. Observations

1. **Medium. Existing smoke tests not re-run; smoke test 4 may now be read as approval with a remark.** Smoke tests 1 to 6 (002) were not run at `ed81745`. Smoke test 4's feedback ("the total is right … the label is cut off") is close to the new "approval-only with a remark" rule and expects `changes requested`. Smoke test 5 depends on it. Suggest re-running smoke tests 1 to 6. If smoke test 4 is now ambiguous, reword its feedback so it clearly asks for a change. This is a test-suite consistency risk, not a demonstrated failure against spec-v1.
2. **Low. AC6 stage transition not shown in run A.** Both AC6 runs (steps 4 and 16) started at `5. Implementation`. The outcome `changes requested` is shown. The move into stage 5 is shown only for other wordings (steps 2 and 15). The same weakness is built into smoke test 7's first AC6 run.
3. **Low. AC3 not run as a full matrix.** No AC3 wording was run at verification, and each wording ran at one gate only. The SKILL rule does not depend on the gate, so the risk is low.
4. **Low. Smoke test 7 `lgtm` run does not check the reply's command.** The AC3 reply check is missing for that wording.
5. **Low. Order of checks only partly exercised.** Only the nonexistent-commit and nonexistent-work-item paths were run with approval-only feedback. The others rest on the SKILL text (and on smoke test 2, which was not re-run).
6. **Low (informational). Workflow revision in scratch records is `eaca20d` (C1).** The smoke setup's `git add -A` commits the skill together with C1. The provenance rule worked correctly. This comes from the setup that predates 005 and is not a 005 defect.

## 6. Limitations

- The executor followed SKILL.md as text in a scratch project. It did not invoke a real `/gate` slash command in a Claude Code session started in that project. Argument substitution (`$ARGUMENTS`), `disable-model-invocation` and the skill-loading path were not exercised.
- Author, code-review recorder, executor and verifier are all the same model (claude-opus-5-5). A shared bias in how "approval-only" and "remark" are read would not be caught.
- One run per input, no repetitions. Because the classification depends on judgement, results for borderline wording can vary between runs.
- `replies.md` was written by the executor, with no raw transcript. I could confirm the file and Git effects, not the reply texts. The executor knew the step list, and it is not recorded whether it knew the expected results.
- `git status --porcelain` collapses untracked directories (`?? docs/work-items/001/feedback/`). Whether new files appeared under `feedback/` rests on the `docs/` copies and `diff -r`, which do cover it.
- Single environment: Windows, Git Bash, git 2.45.1, `core.autocrlf=true`. The scratch skill files were CRLF in the working tree. Newly created feedback files were LF while `status.md` stayed CRLF. Hashes are LF-normalized, so this does not affect the comparisons.
- I re-ran no `/gate` commands myself. My checks are integrity checks on the saved evidence plus reading the text.

## 7. Recommendation

**Approve.** The approved spec's hash matches the file and the candidate's blob. All 12 acceptance criteria pass on the saved evidence, which is consistent across all 20 snapshots and still matches the live scratch project. The SKILL.md change is consistent with spec-v1 and with the rest of the skill. No 002 behaviour exercised in run A changed. Before release, address Observation 1: re-run smoke tests 1 to 6 at `ed81745`, and reword smoke test 4's feedback if it is now read as approval with a remark. Observations 2 to 5 are small test-coverage improvements and do not block.
