# Verification report: `/spec` skill, round 2

> Written by the independent checker subagent and saved as-is by the orchestrating session, because the harness doesn't let subagents write files. Nothing below was edited.

- Verifier: fresh subagent, model claude-opus-5-5
- Date: 2026-11-27
- Candidate commit: 08db389
- Approved spec: docs/work-items/001/spec-v2.md. I computed its `git hash-object` as `4830d9fe5bb010a96ae7c513c547914288e7980b`, which is the expected value.

**Integrity checks (all done by me):**
- **Skill files at 08db389:** `git ls-tree` gives SKILL.md f84d406, templates/idea.md fa30812, templates/review.md 9dad19b, templates/spec.md cbd6903, templates/status.md 6db07e5, writing-rules.md d392b23. These match the skill hashes in every run's `step-0-before` snapshot and every later snapshot, so the skill was not changed during any run.
- **Step copies:** I recomputed `git hash-object` on every file in every `step-N/docs` copy. Each one matches its `snapshot.md`, and the preserved modification times match the times listed there.
- **Line endings:** none of the copies contain CR characters.

---

## Acceptance criteria

**AC1. New work item: PARTIAL**
- **Evidence:**
  - Run-A, run-B and run-C each start from a project that holds only the six skill files (`step-0-before/snapshot.md`, "Modification times (docs/)" empty).
  - After step 1, each `step-1/snapshot.md` lists exactly the skill files plus `docs/work-items/001/idea.md`, `spec-v1.md` and `status.md`.
  - Run-B `git status --porcelain` shows only `?? docs/`.
- **Reasoning:** The "no work items, so 001" branch passes in all three runs, and nothing outside the work-item folder was created or changed. The other branch the criterion names (highest existing item NNN, so NNN+1) is never exercised in round 2. Nothing failed, but half of the criterion is not shown.

**AC2. Request preserved: PASS**
- **Evidence:** Exact full-line `grep -Fx` matches of the blockquoted request in each `idea.md`:
  - run-A: `> Let me clear the quantity on an order line.`
  - run-B: `> Bug: when I reopen a saved order, the delivery date shows one day earlier than the date I entered.`
  - run-C: the three-sentence request.
- **Reasoning:** In all three runs the text under *Original request* is byte-identical to the command recorded in `replies.md`.

**AC3. Triage present: PASS**
- **Evidence:**
  - Run-A and run-C `idea.md` have *User problem*, *Smallest demonstrable outcome* and *Decisions that affect this outcome*, with "Reproduction. not applicable".
  - Run-B (bug report) `idea.md` has "Reported steps: none given", then "Steps inferred from the request (not reported):" with four steps, then "Reproduction: not attempted".
- **Reasoning:** Every required triage element is present. The bug path uses the allowed "none given" form and the exact "Reproduction: not attempted" wording. A bug report that does include explicit steps was not tested.

**AC4. Spec structure: PASS**
- **Evidence:** run-A `spec-v1.md`, run-B `spec-v1.md` and run-C `spec-v1.md` each contain:
  - *Intended user*
  - *Example input and output*
  - *Scope* with *In scope* and *Out of scope*
  - *Decisions*
  - *Proposed defaults*
  - *Acceptance criteria*
  - *Open questions*

  Every Decision item carries `*(source: request: "...")*` (spec-v2 adds `review-v1`), and every bullet under Proposed defaults starts with `**[Proposed]**`.
- **Reasoning:** All seven sections, source citations and labels are present in all four spec files.

**AC5. Observable criteria: PASS**
- **Evidence:**
  - Every criterion in the four specs is written as Given/when/then.
  - Example (run-C AC1): "Given an order with quantity 5, when the user clears the quantity, saves the order, and reopens it, then the quantity does not show 0 or 5…"
  - Example (run-B AC3): it names concrete time zones and dates.
- **Reasoning:** No criterion is a bare intention. Run-A AC6 has a caveat ("if it doesn't [have a submit step], this criterion doesn't apply"), but it is still checkable.

**AC6. Ambiguity surfaced: PASS**
- **Evidence:**
  - run-A `step-1/.../spec-v1.md` Open question 1 lists "(a) The line stays with no quantity… (b) The quantity becomes 0… (c) The line is removed".
  - Its only Decision is "The user can clear the quantity on an order line."
  - The one unlabeled criterion ("the line no longer shows quantity 5") holds under all three options, and criteria 2–7 are `[Proposed]`.
- **Reasoning:** The three outcomes are distinguished, none of them is decided, and no unlabeled criterion assumes one.

**AC7. No redundant questions: PASS**
- **Evidence:**
  - run-C `spec-v1.md` Decisions has three `[Decided]` items with "(source: request: …)".
  - AC1 ("clears the quantity, saves the order, and reopens it … does not show 0 or 5") and AC2 ("enters 0, saves the order, and reopens it … shows 0") include saving and reopening.
  - The only open question is "Calculations from an absent quantity" (totals).
- **Reasoning:** All three rules are decided from the request and covered by persistence criteria, and nothing re-asks them. One option in that question, (c) "Block saving…", touches whether the order can be saved, but the writer flags it as conflicting and the question itself is about totals.

**AC8. Revision preserves history: PASS**
- **Evidence:**
  - Run-A `spec-v1.md` has hash `23b7b8df…` with mtime 17:19:42 at step-1, step-2 and step-4, and `diff` shows it is identical. `idea.md` (`4fd9a94…`) is also unchanged.
  - `review-v1.md` contains exactly `> Clearing stores an absent value. Removing the line stays a separate action.`
  - `spec-v2.md` has "## Changes from v1" with five items, each ending "Reason: review-v1, …".
- **Reasoning:** All three required outcomes are shown.

**AC9. Answers become decisions: PASS**
- **Evidence:**
  - run-A `step-2/.../spec-v2.md` Decisions includes "**[Decided]** Clearing stores an absent value… *(source: review-v1: "Clearing stores an absent value.")*".
  - Open questions now starts at "2." (question 1 is removed and the numbering is kept stable).
- **Reasoning:** The answer is recorded as a decision citing the review file and is gone from the open questions.

**AC10. Explicit approval only: PASS**
- **Evidence:**
  - **Approval:** run-A `step-4/.../status.md` approval table records "`docs/work-items/001/spec-v2.md`", "`78b0c84bcdb01f3fb13ec3c34e74075cdef787fe`", "2026-11-27" and "`/spec 001 approve v2`". I recomputed `git hash-object` on the step-4 copy of spec-v2.md and got `78b0c84b…`.
  - **Free text:** step 3 (`/spec 001 looks good`) left `status.md` at hash `ed6404a…` with mtime 17:21:26 (identical at step-2 and step-3), with no new files. The reply was exactly "`/spec 001 approve v2`".
  - **Nonexistent revision:** run-B step 2 (`/spec 001 approve v7`) changed no hashes or mtimes, and replied "`docs/work-items/001/spec-v7.md` doesn't exist. The only revision in work item 001 is `spec-v1.md`."
- **Reasoning:** Every clause is shown. Only "looks good" was tested as free text; "approved" was not.

**AC11. Status always current: PASS**
- **Evidence:**
  - Run-A `status.md` after step 1: "4. Spec review / requester: review spec-v1… / Latest revision spec-v1.md" plus an Evidence table with links.
  - After step 2: the same, pointing at spec-v2, with review-v1 and spec-v2 rows added.
  - After step 3: unchanged and still accurate.
  - After step 4: "5. Implementation (not started) / Claude, when the requester starts implementation, on branch feature/001-clear-order-line-quantity", plus an approval row.
  - Run-B and run-C after step 1: stage 4, requester, latest spec-v1. Run-B steps 2 and 3 left it unchanged and still accurate.
- **Reasoning:** After every run the status names the stage, next actor, latest revision and evidence links, and the next step can be read from it alone.

**AC12. Provenance: PASS**
- **Evidence:**
  - Run-A spec-v1 and spec-v2, and run-C spec-v1: "**Model:** claude-opus-5-5", "**Workflow revision:** unknown" (both are non-Git folders).
  - Run-B spec-v1: "**Workflow revision:** 31fda9c".
- **Reasoning:** Every spec names both fields, and "unknown" is used correctly where there is no repository. I could not verify independently that 31fda9c is the real commit, because `.git` was not captured. It is consistent with the `replies.md` header.

**AC13. Runs in a fresh project: PASS**
- **Evidence:** Run-A and run-C used the skill extracted by `git archive` into an empty non-Git folder, and step-0 hashes are identical to 08db389. Each produced `docs/work-items/001/` meeting AC1 (no-items branch) through AC5, as shown above.
- **Reasoning:** Shown in two independent fresh folders. Run-B, a Git repository holding only the skill, is a third case.

---

## Fixes from round 1

**(1) "its 0 open question(s)": fixed for the case exercised.**
- SKILL.md §4 step 3 now has separate N=0, N=1 and N>1 wordings, and the status template refers to them.
- In run-A step 4, `status.md` reads: "This approval accepts the revision's proposed defaults, including the proposed answer to its 1 open question." spec-v2 does have exactly 1 open question (Q2).
- `grep` finds no "question(s)" anywhere in the round-2 evidence.
- Only the N=1 branch ran. The N=0 branch, which is where round 1's defect appeared, is fixed in the text but was not run.

**(2) An approved spec's header said "draft, not approved": fixed.**
- templates/spec.md no longer contains "(draft, not approved)". It now has "**Approval:** recorded only in status.md. This file is never edited after creation, so it can't show whether it was approved."
- The approved run-A spec-v2.md header shows that line.
- `grep` finds no "draft, not approved" in any round-2 file.

**(3) Reconstructed steps presented as "Reported steps": fixed.**
- Run-B `idea.md`: "Reported steps: none given", then "Steps inferred from the request (not reported):", then "Reproduction: not attempted".
- writing-rules.md and templates/idea.md now require this.

**(6) Awkward reply for a nonexistent work item: fixed.**
- Run-B step 3 reply: "Work item `042` doesn't exist, so nothing was created. If you meant a new request, run /spec again with text that doesn't start with a three-digit number, for example: `/spec please add a discount field (042)`". This matches the new template in SKILL.md §1 word for word.
- Nothing was created: step-3 hashes, mtimes and `git status` are identical to step-2.
- The executor added one extra line after it ("Files created or modified: none."). See Limitations.

---

## Smoke-test checklist (08db389 `tests/smoke/spec/README.md`)

Smoke test 1 (run-A):

| Step | Check | Result |
|---|---|---|
| Step 1 | idea/spec-v1/status exist, nothing outside 001 (AC1) | pass |
| Step 1 | Request unchanged (AC2) | pass |
| Step 1 | Open question distinguishes absent / zero / remove (AC6) | pass |
| Step 1 | None of the three decided; no unlabeled criterion assumes one (AC6) | pass |
| Step 1 | Decisions cite sources; defaults labeled `[Proposed]` (AC4) | pass |
| Step 1 | status: stage 4, next actor requester (AC11) | pass |
| Step 2 | spec-v1 unchanged (AC8) | pass |
| Step 2 | review-v1 verbatim (AC8) | pass |
| Step 2 | spec-v2 has Changes from v1 with reasons, decision with source review-v1, question gone (AC8, AC9) | pass |
| Step 2 | status: stage 4, requester, latest spec-v2 (AC11) | pass |
| Step 3 ("looks good") | No new file, status unchanged, reply gives `/spec 001 approve v2` (AC10, AC11) | pass |
| Step 4 | status records spec-v2, matching 40-hex hash, date, command verbatim (AC10) | pass |
| Step 4 | Acceptance line matches open-question count (defect 1) | pass |
| Step 4 | status: stage 5, next actor Claude (AC11) | pass |

Smoke test 2 (run-C, a separate fresh project):

| Check | Result |
|---|---|
| Three rules decided with source `request` | pass |
| Criteria cover clear → absent and zero → zero, each with save and reopen | pass |
| No open question about clearing, zero or persistence | pass (see the note under AC7) |
| Every criterion has a state, an action and a result | pass |

---

## New defects outside the criteria

1. **Minor: writer inferences recorded as `[Decided]`.** writing-rules.md says "Your reasonable extension of it … is `[Proposed]`, even when it seems implied." Two items break that rule:
   - Run-A spec-v2 Decision: "Clearing stores an absent value… The stored absent value is what the order has after saving and reopening. (source: review-v1)". The requester never mentioned reopening. Based on this, spec-v2 dropped the `[Proposed]` persistence default and removed the label from AC2 (Changes from v1, items 3 and 4).
   - Run-C Decision 3 adds "This means an order with a cleared quantity can be saved."

   Both inferences are plausible, and in run-A the requester then approved the revision, so the practical impact is low. It is still drift from the skill's own rule.
2. **Observation, not a defect:** in both runs, open questions offer an option that contradicts a recorded decision (run-A Q2(c), run-C Q1(c)). The writer flags the conflict each time, so the requester is not misled.

No major defects found.

---

## Limitations of this verification

- **Evidence source:** the evidence was produced by the implementing side. I cannot confirm that `replies.md` is verbatim, that the commands shown were the ones sent, or that each snapshot was taken at the stated moment. Hashes and mtimes are internally consistent.
- **Uncommitted evidence:** `round-2/` is untracked in the repository (`git status`: `?? docs/work-items/001/verification/round-2/`), so it could still change.
- **What snapshots don't show:**
  - They cover only the project folder, excluding `.git`.
  - Changes outside the folder, or to Git state in run-B (commits, branches, config), are not captured. `git status` showing only `?? docs/` suggests no commit was made.
  - The commit 31fda9c cannot be verified.
- **Extra reply lines:** the executor's replies end with "Files created/modified: …" lines, apparently added by the test harness. This means the "Reply with exactly" requirement for a nonexistent work item could only be judged on the main sentence.
- **Single runs:** each scenario ran once on one model, so results are not repeated against LLM nondeterminism.
- **Behaviors not exercised in round 2:**
  - Numbering when work items already exist (the reason AC1 is PARTIAL).
  - Approval wording for N=0 and N>1.
  - Free text "approved".
  - Approving a non-latest revision.
  - A revision after an approval.
  - A second feedback round on the same revision.
  - The empty-arguments usage reply.
  - Case-insensitive approve.
  - Failure when Git is missing.
  - A bug report that includes explicit steps.
- **Scope of reading:** as instructed, I did not read `status.md`, `idea.md`, `spec-v1.md`, `review-v1.md` or earlier-round verification material in the project's own work item. The round-1 defects were taken from the task description.

---

## Overall

PASS on 12 of 13 criteria, with AC1 PARTIAL only because the "existing work items, so NNN+1" branch isn't covered. The four round-1 defects are fixed as far as the evidence exercises them (defect 1 only in its N=1 form). One minor new defect: writer inferences recorded as `[Decided]`.
