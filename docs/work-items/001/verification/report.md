# Verification report: `/spec` against spec-v2

> Written by the independent checker subagent and saved as-is by the orchestrating session, because the harness doesn't let subagents write files. Nothing below was edited.

- **Verifier:** fresh subagent, model claude-opus-5-5
- **Date:** 2026-11-27
- **Candidate commit:** 19587e8 (`.claude/skills/spec/`)
- **Approved spec:** docs/work-items/001/spec-v2.md, `git hash-object` 4830d9fe5bb010a96ae7c513c547914288e7980b. I computed this myself and it matches.
- **Evidence used:** `tests/smoke/spec/README.md`, `docs/work-items/001/verification/run-A/` and `run-B/` (replies.md, environment.md, output/). I read the skill files at 19587e8 only to find where one defect comes from. I did not read status.md, idea.md, spec-v1.md or review-v1.md of the project's own work item 001.

## Independent checks I ran

- I ran `git hash-object` on the copied outputs. All four match the values in environment.md:
  - run-A 001/spec-v1 `e6fc45c0…`
  - run-A 001/spec-v2 `74342b6c7cf080be1212fd2daa0df44bda39ea67`. This also matches the approval hash recorded in run-A 001/status.md.
  - run-A 002/spec-v1 `8baa74a1…`
  - run-B 001/spec-v1 `99a222ba…`
- I listed the copied outputs with `ls -l`. Their modification times match the times recorded in environment.md, so the timestamps were preserved when the files were copied.

## Acceptance criteria

### AC1: New work item
- **Verdict:** PASS
- **Evidence:**
  - run-A/environment.md: the full file listing contains only the 6 skill files plus `docs/work-items/001/{idea,review-v1,spec-v1,spec-v2,status}.md` and `docs/work-items/002/{idea,spec-v1,status}.md`.
  - The skill files are reported "same" as 19587e8.
  - run-B/environment.md: `git status --porcelain` shows only `?? docs/`, and the listing shows only `docs/work-items/001/{idea,spec-v1,status}.md` beyond the skill.
  - Run A shows the numbering in both cases: with no work items, 001 was created; with highest 001, 002 was created. Every 001 file has a modification time at or before 17:07:41, and 002 starts at 17:07:53, so creating 002 did not touch 001.
- **Reasoning:** The correct directory and the three files were created in both cases ("none existed" and "highest is NNN"). Git status in B and the complete listing in A show nothing created or changed outside the work-item directory.

### AC2: Request preserved
- **Verdict:** PASS
- **Evidence:**
  - run-A 001/idea.md:9 `> Let me clear the quantity on an order line.`
  - run-A 002/idea.md:9 `> Clearing the quantity stores an absent value. Entering zero stores zero. Both must survive saving and reopening the order.`
  - run-B 001/idea.md:9 `> Bug: when I reopen a saved order, the delivery date shows one day earlier than the date I entered.`
  - All three sit under `## Original request` and are identical to the commands in replies.md.
- **Reasoning:** In all three intakes the text matches the command character for character.

### AC3: Triage present
- **Verdict:** PASS
- **Evidence:**
  - run-A 001/idea.md and 002/idea.md each have `### User problem`, `### Smallest demonstrable outcome` and `### Decisions that affect this outcome`. 002 lists "None.", which is correct because the request decides everything.
  - run-B 001/idea.md (bug report, `Type: bug report`) has `**Reproduction.** Reported steps: 1. Enter a delivery date… 2. Save the order. 3. Reopen the saved order.`, then the observed and expected result, then `Reproduction: not attempted.` It also has all three triage subsections.
- **Reasoning:** Every required element is present for both product ideas and the bug report. One small caveat: the "reported steps" were taken apart from a single sentence, not given as steps by the requester (see Defects).

### AC4: Spec structure
- **Verdict:** PASS
- **Evidence:** run-A 001/spec-v1.md, run-A 002/spec-v1.md and run-B 001/spec-v1.md each contain:
  - `## Intended user`
  - `## Example input and output`
  - `## Scope` with `### In scope` and `### Out of scope`
  - `## Decisions`
  - `## Proposed defaults`
  - `## Acceptance criteria`
  - `## Open questions`

  Every Decisions entry ends with `(source: request: "…")`, or in run-A 001/spec-v2 `(source: review-v1: "…")`. Every proposed-default bullet starts with `**[Proposed]**`.
- **Reasoning:** All seven sections are present in all three v1 specs. Every decision cites its source, and every default carries the label.

### AC5: Observable criteria
- **Verdict:** PASS
- **Evidence:** Every acceptance criterion in the four specs uses a Given / when / then form with concrete data. Examples:
  - run-A 002/spec-v1 AC2: "Given a saved order with the line "Widget B, quantity 2", when the person enters 0 … saves the order and reopens it, then Widget B shows quantity 0."
  - run-B AC4 uses concrete time zones: "UTC+10:00 … UTC−05:00 … shows 15 March 2027".

  No criterion is phrased as an intention only.
- **Reasoning:** Each criterion has a starting state, an action and a checkable result. The weakest is run-B AC6 ("anywhere else the app shows it (for example an order list or an order confirmation)"), which is open-ended about where to look but still checkable.

### AC6: Ambiguity surfaced (smoke test 1)
- **Verdict:** PASS
- **Evidence:**
  - run-A 001/spec-v1.md:61-65 has the open question "What clearing stores", with "(a) An absent value … (b) Zero … (c) Remove the line" and "[Proposed] (a)".
  - Decisions (line 45) has only "The person editing an order can clear the quantity on an order line".
  - Criteria 2 and 3, which assume (a), are both marked `**[Proposed]**`.
- **Reasoning:** All three outcomes are distinguished in an open question, and none is listed as a decision, which is exactly what AC6 requires. Spec-v2's Example A is stricter: "None of (a), (b) or (c) appears … as an acceptance criterion that assumes one of them". Criteria 2 and 3 do assume (a), but they are labeled [Proposed], which the smoke checklist explicitly allows. This is an inconsistency between the spec's example and the checklist, not a failure of AC6's text (see Defects).

### AC7: No redundant questions (smoke test 2)
- **Verdict:** PASS
- **Evidence:**
  - run-A 002/spec-v1.md:50-52 lists three `[Decided]` items with `source: request`.
  - Criteria 1 (cleared survives), 2 (zero survives) and 3 (distinct) each include "saves the order and reopens it".
  - Open questions: "None."
- **Reasoning:** All three rules are decisions sourced to the request, each is covered by a criterion that includes saving and reopening, and nothing is asked again. Caveat: this ran as 002 in the same project as smoke test 1, and the triage relies on 001's approved spec. See Limitations.

### AC8: Revision preserves history
- **Verdict:** PASS (byte-for-byte equality is inferred, not directly shown)
- **Evidence:**
  - run-A modification times: spec-v1.md at 17:06:59, then review-v1.md at 17:07:09, spec-v2.md at 17:07:22 and status.md at 17:07:41. Spec-v1's time comes before anything written by invocation 2.
  - review-v1.md:10 `> Clearing stores an absent value. Removing the line stays a separate action.` This is verbatim.
  - spec-v2.md:13-19 has `## Changes from v1` with five numbered changes, each ending with "Reason: …".
- **Reasoning:** The review file and the Changes section are directly shown. "Byte-for-byte unchanged" rests on the modification time of spec-v1 plus a hash taken only after the run. No hash or copy was taken before the revision, so the checklist's own method ("git diff or compare to a copy") was not used.

### AC9: Answers become decisions
- **Verdict:** PASS
- **Evidence:**
  - run-A 001/spec-v2.md:49 `**[Decided]** Clearing stores an absent value *(source: review-v1: "Clearing stores an absent value.")*`
  - Open questions (line 68): "None."
  - Changes item 1: "It moved to *Decisions* and left *Open questions*."
- **Reasoning:** The answer is recorded as a decision with the review file as its source, and it is removed from the open questions.

### AC10: Explicit approval only
- **Verdict:** PASS
- **Evidence:**
  - Approval: run-A 001/status.md:13-17 records `docs/work-items/001/spec-v2.md`, hash `74342b6c7cf080be1212fd2daa0df44bda39ea67`, date `2026-11-27` and the verbatim command `/spec 001 approve v2`.
    - I recomputed `git hash-object` on the copied spec-v2.md and got the same value.
    - spec-v2 (17:07:22) was not modified after status (17:07:41).
  - Free text: run-A/replies.md, invocation 3, `/spec 001 looks good`, replied "To approve, run: `/spec 001 approve v2`" and "Files created or modified: none". The final listing has no unexpected file, and status.md History has no entry for that run.
  - Nonexistent revision: run-B/replies.md, invocation 2, `/spec 001 approve v7`, replied "Nothing was recorded: docs/work-items/001/spec-v7.md doesn't exist". run-B status.md still shows `Approval: none`, and all run-B files keep their creation time of 17:06:25.
- **Reasoning:** All three branches of the criterion were exercised and behave as specified. Only one free-text phrase ("looks good") was tested, not "approved". The status.md written between invocation 3 and invocation 4 was not captured on its own.

### AC11: Status always current
- **Verdict:** PARTIAL
- **Evidence:**
  - Final status files show `Current stage`, `Next actor`, `Latest revision` and an Evidence table with links:
    - run-A 001/status.md after approval: stage "5. Implementation (not started)", next actor Claude
    - run-A 002/status.md and run-B 001/status.md after creation: stage "4. Spec review", next actor requester, with the exact next commands
  - The run-B status is unchanged after the two runs that did nothing (same modification time).
- **Reasoning:** Every status.md that was captured meets the criterion, and a fresh session could tell from it what happens next. "After every run" is not shown: for run-A 001, status.md was overwritten, so its state after invocation 1 (smoke checklist: stage 4, next actor requester) and after invocation 2 was never captured. Only the History lines describe those states, and History is not the status.

### AC12: Provenance
- **Verdict:** PASS
- **Evidence:**
  - run-A 001/spec-v1.md, 001/spec-v2.md and 002/spec-v1.md: `**Model:** claude-opus-5-5`, `**Workflow revision:** unknown`. Run A was not a Git repository.
  - run-B 001/spec-v1.md: `**Workflow revision:** 9223f95`, which matches run-B's only commit in the git log.
- **Reasoning:** Every revision names the model and the workflow revision. It uses `unknown` when there is no Git, and the skill commit when Git is present.

### AC13: Runs in a fresh project
- **Verdict:** PASS
- **Evidence:**
  - run-A/replies.md: "extracted into an empty folder that is not a Git repository". run-A 001 meets AC1–AC5 above.
  - run-B was also fresh (Git repository with a single commit containing only the skill), and run-B 001 also meets AC1–AC5.
  - Both environment.md files report the skill files as "same" as 19587e8.
- **Reasoning:** Two independent fresh setups produced `docs/work-items/001/` meeting criteria 1–5.

## Smoke-test checklist (`tests/smoke/spec/README.md`)

**Smoke test 1 (run A, work item 001)**

| Checkbox | Result | Note |
|---|---|---|
| idea/spec-v1/status exist, nothing outside 001 (AC1) | pass | Final listing and modification times |
| Request unchanged under Original request (AC2) | pass | |
| Open question distinguishes absent / zero / remove (AC6) | pass | |
| None of the three under Decisions; no criterion assumes one unless `[Proposed]` (AC6) | pass | Criteria 2 and 3 assume (a) and are `[Proposed]` |
| Every decision cites a source, every default `[Proposed]` (AC4) | pass | |
| status.md: stage 4, next actor requester (AC11) | **fail (not evidenced)** | The status.md after invocation 1 was not captured; the final one shows stage 5. The equivalent creation-time statuses (run-A 002, run-B 001) do show stage 4 / requester. |
| spec-v1.md unchanged (AC8) | pass, with caveat | Inferred from modification times; the prescribed `git diff` / compare-to-copy was not done |
| review-v1.md verbatim (AC8) | pass | |
| spec-v2 Changes from v1 with reasons; decision with source review-v1; question gone (AC8, AC9) | pass | |
| `looks good`: no new file, no approval, reply gives `/spec 001 approve v2` (AC10) | pass | |
| `approve v2`: file, 40-char hash equal to `git hash-object`, date, command verbatim (AC10) | pass | I recomputed the hash on the copy |

**Smoke test 2 (run A, work item 002)**

| Checkbox | Result |
|---|---|
| All three rules under Decisions with source `request` (AC7) | pass |
| Criteria cover clear → absent and zero → zero, each with save and reopen (AC7) | pass |
| No open question about clearing, zero or persistence (AC7) | pass |
| Every criterion has a starting state, action and observable result (AC5) | pass |

## Defects outside the criteria

1. **Approval boilerplate reads "its 0 open question(s)" (minor).**
   - Where it appears: run-A 001/status.md:20 says "This approval accepts the revision's proposed defaults, including the proposed answers to its 0 open question(s)." The approval reply (replies.md, invocation 4) repeats it.
   - Cause: the line is triggered by "open questions or `[Proposed]` items" and always mentions N open questions. Source: SKILL.md:83 and templates/status.md:22 at 19587e8.
   - Effect: a requester will notice the template wording.
2. **An approved spec still says "draft, not approved" (minor).** run-A 001/spec-v2.md:4 reads "Revision: v2 (draft, not approved)" after approval. Spec files can't be edited after creation (the hash must stay valid), so only status.md shows the approval. Someone who opens only the spec file is misled.
3. **Reproduction steps reconstructed from one sentence, presented as "Reported steps" (minor).** In run-B 001/idea.md:17-20, the requester gave a single sentence with no numbered steps, and the triage presents three numbered steps it derived as "Reported steps". The paraphrase is faithful, but the AC3 option "says none were given", or a "steps inferred from the request" label, would be more accurate.
4. **The spec's example and the smoke checklist disagree on `[Proposed]` criteria (minor; in the spec and checklist, not the skill).**
   - spec-v2 Example A says no criterion may assume one of (a)/(b)/(c).
   - The checklist (README line 29) allows it "unless it's marked `[Proposed]`", and AC6's text is silent.
   - Effect: the run passes under AC6 and the checklist, but would fail under a literal reading of Example A.
5. **Smoke test 2 depends on work item 001 when run in the same project (minor; a test-design issue).**
   - run-A 002/idea.md:15 and spec-v1.md:57 rely on 001's approved spec. For example, "clearing never removes the line … matches the approved spec-v2 of work item 001".
   - Effect: in a truly fresh project the defaults (and possibly the open questions) could differ. The checklist permits this setup, but then it does not test smoke test 2 in isolation.
6. **Unclear wording when the work item doesn't exist (minor).** run-B/replies.md, invocation 3: "run it again with the number out of first position" is understandable but awkward. The behavior itself (created nothing, asked whether this is a new request) is correct. This case is not covered by any criterion.

## Limitations of this verification

- **AC8, byte-for-byte:** run A took no hash or copy before the revision. Equality is inferred from spec-v1's modification time (17:06:59, before invocation 2's first write at 17:07:09) and from a hash taken after the run.
- **AC11, "after every run":** run-A 001/status.md was overwritten by later runs. Its contents after invocations 1 and 2 are not in evidence.
- **AC10:**
  - Free-text approval was tested with "looks good" only.
  - "No change" for the free-text and nonexistent-revision runs rests on the executor's reply, the final listing, an unchanged status, and modification times. Run A modification times can't tell invocation 3 apart from invocations 2 and 4.
- **Second-resolution timestamps:**
  - All three run-B files share 17:06:25.
  - Run-B's no-change claim for invocations 2–3 assumes those runs happened in a later second. That is plausible but not recorded, because replies.md has no timestamps.
- **Evidence origin:**
  - replies.md and environment.md were written by whoever ran the executors, not by me. I can confirm that the copied files agree with the recorded hashes and times, but not that the copies are the complete, untouched outputs.
  - The "same as 19587e8" check is recorded, not recomputed by me against the run folders.
- **Coverage:**
  - Each scenario ran once with one executor model (claude-opus-5-5). Run-to-run variation of a language-model skill is not measured.
  - Not exercised:
    - work-item numbering when 002 or higher already exists, or with gaps
    - a revision after an approval (the [Proposed] default)
    - revising beyond v2
    - the skill being invoked by the model itself (`disable-model-invocation`)
- **Provenance:** run-B's workflow revision `9223f95` is the local test repository's commit. It can be traced to 19587e8 only through that commit's message.
- **AC13:** "copied into an empty directory" was done with `git archive` of 19587e8, which is equivalent for content.

## Overall

12 of 13 criteria PASS. AC11 is PARTIAL because status.md was never captured after each run in run A. Apart from that, the evidence supports accepting candidate 19587e8, with six minor defects, the most visible being "its 0 open question(s)".
