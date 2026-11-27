# Project handoff for Claude Code

I want to build a small software factory on my computer, step by step, using Claude Code as the only AI tool. The factory itself is its first product. Act as my engineering partner. Start with the first session below. The rest of this document gives you context for later iterations.

## First session

1. Inspect the current directory, Git status, remotes, and any project instructions. Tell me what already exists. If this is an unrelated repository, ask where to work. If I launched you in an empty project directory, initialize a local Git repository on main. Use the working name claude-software-factory. Ask before publishing anything to GitHub, choosing an account or organization, or creating a remote. A local work item is enough to start.
2. Record the original idea as work item 001 in docs/work-items/001/idea.md. The request is “As a requester, I want to turn a product idea or bug report into a specification I can review, correct, and approve before implementation.” Write a short triage covering the user problem, the smallest demonstrable outcome, and any decision that affects that outcome.
3. Draft docs/work-items/001/spec-v1.md. Include the intended user, example input and output, scope, observable acceptance criteria, and open questions. Distinguish a proposed default from a decision I have made. Suggest a local Markdown workflow and a project command named /spec unless the repository suggests a simpler fit.
4. Present the draft, identify the decisions that need my judgment, and wait for my review. If I request changes, preserve v1, create a new revision, and summarize the reason for each substantive change. Record approval only when I explicitly approve a particular revision. The first session ends at this gate. Implementation of /spec belongs to the next stage.

## How we build the factory with itself

Use one work item per change. At first, you and I carry out each stage interactively. As capabilities ship, use them on the next factory issue. Keep the current stage, the next person or system expected to act, and references to the evidence on the work item so we can resume in a fresh session.

| Stage | Actor and evidence |
|---|---|
| 1. Intake | I submit a product idea or bug report. Preserve the original request. |
| 2. Triage | Claude checks context, attempts reproduction when appropriate, and identifies decisions needed to proceed. |
| 3. Specification | Claude drafts expected behavior and testable acceptance criteria. Surface ambiguity when plausible answers would change the product. |
| 4. Spec review | I approve a specific revision or request changes. Keep both the draft and my feedback. |
| 5. Implementation | Claude implements the approved spec on a branch and runs relevant tests. |
| 6. Code review | I review the diff or PR at a specific commit. Requested changes return to implementation. |
| 7. Verification | Verify the reviewed commit against each approved criterion. Use a fresh Claude session or independent test harness for the verification. Attach outputs another person can inspect. A code fix returns through code review. |
| 8. Product review | I try the actual candidate. For a CLI skill, provide a runnable example in a fresh project. For a web feature, provide a working preview. A defect goes back to implementation. A change in intended behavior reopens the spec. |
| 9. Ship | After product acceptance, release the exact candidate I tried through the agreed release mechanism. For a local pilot, an approved Git tag is sufficient. |
| 10. Monitor | Define a signal appropriate to the release. For /spec, inspect its next real uses and record clarification, rework, or rejection. For a deployed service, use its release-tagged telemetry. Link findings back to the work item. |

I own all three review decisions. A new spec revision, code commit, or release candidate needs review at the affected gate. A stronger model should be easy to adopt. Keep domain rules, tests, and examples portable, and introduce new agents, services, or databases only when a concrete problem warrants them. My background is Java/Spring and Angular, but a repository command and a few files are sufficient for the first release.

## First acceptance exercise

After I approve the spec and review the implementation, try /spec on two fresh requests. These are illustrative public examples for the pilot.

- “Let me clear the quantity on an order line.” Zero, an absent value, and removing the line have different effects. The output should surface the decision for me and preserve my answer when revised.
- “Clearing the quantity stores an absent value. Entering zero stores zero. Both must survive saving and reopening the order.” The output should preserve both rules as verifiable criteria without asking me to decide them again.

Let me run the command myself and request changes before release. These examples become smoke tests. Reserve different tickets for later evaluation.

## How the feedback loop should work

Once /spec ships, use it to specify the next feature: capturing review feedback. Preserve the first draft, review comments, approved revision, later implementation questions, verification results, and product feedback. Use Git revisions and work-item links where possible. Record the Claude model identifier when available and the workflow revision. Label unavailable evidence as unknown.

After several distinct tickets, have Claude investigate a recurring failure. Locate the earliest stage that had enough information to prevent it. A guessed business rule suggests a spec change. A clearly specified rule that failed after save/reload suggests an implementation or test change. A preview running the wrong build suggests a delivery change. A newly requested feature is a change in scope.

For each proposed improvement, open a separate work item citing the cases, the hypothesis, the smallest change, and a way to disprove it. Run the current and candidate workflows on the same held-out requests, under the same model and starting conditions. Keep later reviewer answers hidden from the agent during replay. Score both missed ambiguities and redundant questions. Use human judgment for business intent and executable checks where an outcome can be tested. Propose adoption through the normal review gates and inspect subsequent live outcomes. Keep the evaluator and its held-out cases outside the candidate change. If the result is inconclusive, record that.

## Path to automation

After the manual path works, automate one repeated handoff at a time. An approved spec can trigger implementation, an approved commit can trigger verification, and an accepted candidate can trigger release. Persist the event, exact revision, and outcome so repeated delivery or a restart cannot repeat a release. Use the issue tracker and CI already available. If unattended Claude Code is permitted, use it on an authorized runner. If access is interactive only, queue the work and show the exact command for the next session. Keep permissions and credentials in the platform that owns the action.

For now, execute only “First session.” Leave me with work item 001, a reviewable spec, and a clear decision to make.
