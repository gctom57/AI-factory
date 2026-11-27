# 001: product review evidence

- **Candidate tried:** `08db389`, with skill files extracted by `git archive 08db389 .claude/skills/spec` into two fresh projects under `H:\dev\spec-product-review-001\`. Neither project was a Git repository.
- **Run by:** the requester, in new Claude Code sessions, following `CHECKLIST.md` (`tests/smoke/spec/README.md` at `08db389`).
- **Outcome:** accepted by the requester on 2026-11-27. Requester's words (verbatim): `Accept`.
- **Contents:** each project's `docs/` folder, copied unchanged after the run.
  - `smoke-1-docs/`: smoke test 1 (create, revise, "looks good", approve). The recorded approval hash `fa05dc8917a0f95b660507c720a53d79ce675926` matches `git hash-object` of its `spec-v2.md` (checked by the orchestrator).
  - `smoke-2-docs/`: smoke test 2 (decided rules), in a separate fresh project.
