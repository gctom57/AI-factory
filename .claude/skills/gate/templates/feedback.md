# Templates for /gate

Placeholders are in `<angle brackets>`. Gate names: `code-review` is written *code review* in text, `verification` *verification*, `product-review` *product review*.

## Feedback file header (new file only)

```markdown
# NNN — <Gate in text, capitalized> of <short hash>

- **Work item:** NNN ([status](../status.md))
- **Gate:** <gate in text>
- **Commit:** `<full 40-character hash>`
<Only for a work item with a Projects table:>
- **Project:** <project ID> (`<repository path searched>`)

Every round of feedback on this commit at this gate is appended below. Earlier rounds are never edited. Don't amend, rebase or squash this commit away: this file links to it.
```

## Round section (appended for every round, including the first)

```markdown

## Feedback (verbatim), <YYYY-MM-DD>

- **Round:** <N>
- **Outcome:** <approved | changes requested>
- **Commit as typed:** `<commit as typed>`
- **Report:** <verification only, see below>
- **Recorded by:** /gate, model <model | unknown>, workflow revision <workflow revision | unknown>

> <feedback, line by line, exactly as given>
```

The **Report** line appears for the verification gate only. With one report:
```markdown
- **Report:** [<path relative to the work item>](../<path relative to the work item>), `git hash-object` `<40-character hash>`
```
With several, one sub-bullet each:
```markdown
- **Report:**
  - [verification/report.md](../verification/report.md), `git hash-object` `<40-character hash>`
  - [verification/round-2/report.md](../verification/round-2/report.md), `git hash-object` `<40-character hash>`
```
With none:
```markdown
- **Report:** unknown
```

## `status.md` evidence row

Appended as the last row of the `## Evidence` table:

```markdown
| <6. Code review | 7. Verification | 8. Product review> | [feedback/<gate>-<short hash>.md](feedback/<gate>-<short hash>.md), round <N>: commit `<short hash>`, <approved | changes requested> | <YYYY-MM-DD> | n/a (requester); recorded by /gate, <model | unknown> | <workflow revision | unknown> |
```

## `status.md` history line

Appended as the last line of `## History`:

```markdown
- <YYYY-MM-DD>: <gate in text> of `<short hash>`, round <N>: <approved | changes requested> (recorded with /gate in [feedback/<gate>-<short hash>.md](feedback/<gate>-<short hash>.md)); stage <new stage>.
```
