# Snapshot step-6

## git status --porcelain
```
 M docs/work-items/001/status.md
?? docs/work-items/001/feedback/
```
## git log --oneline --all
```
404e30a C2
eaca20d C1
```
## git branch -a
```
* master
```
## git tag
```
```
## git hash-object of files under docs/ (sorted)
```
docs/work-items/001/feedback/code-review-404e30a.md cf09e4461a2874da0f120951c70ac42816a0484a
docs/work-items/001/feedback/code-review-eaca20d.md 9bb32dba50bf4db67b40747025da1146441952ef
docs/work-items/001/status.md 6d36ce79e491ac8b1c5486bb265a9e49da24b3e4
```
## git ls-tree -r HEAD .claude/skills/gate
```
100644 blob 9f5c63881cc1cdc4d49adac4d19958c2f277d3a5	.claude/skills/gate/SKILL.md
100644 blob 3a3000afd529b6437b1fc5016cb9276d73cabc23	.claude/skills/gate/templates/feedback.md
```
