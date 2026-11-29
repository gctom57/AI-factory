# NNN — Status

- **Title:** <short title>
<Jira work items only:>
- **Jira:** [<KEY>](<ticket url>)
- **Current stage:** <4. Spec review | 5. Implementation (not started)>
- **Next actor:** <requester: review spec-vK, then `/spec NNN approve vK` or `/spec NNN <feedback>` | Claude, when the requester starts implementation, on branch feature/NNN-slug>
- **Latest revision:** [spec-vK.md](spec-vK.md)
- **Approved revision:** <none | spec-vK, see Approval>

<Jira and multi-project work items only. One row per project affected; the Jira poller fills worktree, commit and PR:>
## Projects

| Project | Branch | Worktree | Commit | PR | State |
|---|---|---|---|---|---|
| <registry project ID> | <— until approval, then `feature/NNN-slug`> | — | — | — | <spec | ready> |

## Approval

<"none" until an approval is recorded. Each approval appends one table:>

| Field | Value |
|---|---|
| Approved file | `docs/work-items/NNN/spec-vK.md` |
| Content hash (`git hash-object`) | `<40-hex hash>` |
| Date | <YYYY-MM-DD> |
| Approved by | requester |
| Requester's words (verbatim) | `</spec NNN approve vK, exactly as typed>` |

The approval covers this exact content only. Any new revision returns the work item to stage 4 (spec review).
<If the revision had [Proposed] items or open questions: the acceptance line from SKILL.md section 4, step 3, worded for the actual number of open questions.>
<If a newer revision exists: "Note: spec-vM is newer than the approved revision.">

<Write the sentence "The approval covers…" only once an approval exists.>

## Evidence

| Stage | Evidence | Date | Model | Workflow revision |
|---|---|---|---|---|
| 1. Intake | [idea.md](idea.md#original-request) | <date> | n/a (requester) | n/a |
| 2. Triage | [idea.md](idea.md#triage) | <date> | <model> | <workflow revision> |
| 3. Specification | [spec-v1.md](spec-v1.md) | <date> | <model> | <workflow revision> |
| 4. Spec review | [review-v1.md](review-v1.md): changes requested | <date> | n/a (requester) | n/a |
| 3. Specification | [spec-v2.md](spec-v2.md) | <date> | <model> | <workflow revision> |
| 4. Spec review | Approval of spec-vK (see Approval) | <date> | n/a (requester) | n/a |

## History

- <YYYY-MM-DD>: <event>
