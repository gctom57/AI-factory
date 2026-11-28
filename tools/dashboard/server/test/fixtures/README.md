Snapshots of docs/work-items taken 2026-11-28 (branch base 0e7575f plus working tree).
Used so the tests do not follow live changes to the real work items.
Files under work-items/ are byte copies (status, reviews, feedback) or one-line placeholders (spec-vN.md).
`render/`: hand-written Markdown inputs for `shared/markdown.ts` tests and `npm run check:ui`; not copies of work items.
`ui/`: hand-written work items for the overview rules (stage, actor, wait, order) used by `work-items.test.ts` and `npm run check:ui` with a fixed date of 2026-12-10; not copies.
