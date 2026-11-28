# Step 0: Environment

Work folder: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004`. Clone created with:

```
$ git clone -q /h/dev/AI-factory /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/repo
exit code: 0
$ git -C /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/repo checkout -q --detach c8605d7
exit code: 0
```

Commands below run with cwd = `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/repo`, via `bash -o pipefail -c` (so a pipeline's exit code is the first failing stage, not only the last).
Date of run: 2026-11-28 13:45:54 +0100

Pre-check: `netstat -ano | grep ':8765'` printed nothing (grep exit code 1), so port 8765 was free at the start.

```
$ git rev-parse HEAD
c8605d710ed68e32da5fa8429cc90afe098dc1db
exit code: 0
```

```
$ git status --porcelain
exit code: 0
```

```
$ git log --oneline -3
c8605d7 Work item 004: implement dashboard UX/UI refresh
ed46ac1 Work item 004: dashboard UX/UI refresh spec; spec-v1 approved
75754d2 Merge feature/003-work-item-dashboard: local work-item dashboard (work item 003)
exit code: 0
```

```
$ node -v
v24.21.0
exit code: 0
```

```
$ npm -v
11.19.0
exit code: 0
```

```
$ git config core.autocrlf
true
exit code: 0
```

```
$ git ls-tree -r --name-only HEAD tools/dashboard | grep -v fixtures/0
tools/dashboard/.editorconfig
tools/dashboard/.gitignore
tools/dashboard/.prettierrc
tools/dashboard/.vscode/extensions.json
tools/dashboard/.vscode/launch.json
tools/dashboard/.vscode/tasks.json
tools/dashboard/README.md
tools/dashboard/angular.json
tools/dashboard/package-lock.json
tools/dashboard/package.json
tools/dashboard/public/favicon.ico
tools/dashboard/scripts/check-ui.ts
tools/dashboard/server/app.ts
tools/dashboard/server/listen.ts
tools/dashboard/server/main.ts
tools/dashboard/server/test/app.test.ts
tools/dashboard/server/test/fixtures/README.md
tools/dashboard/server/test/fixtures/render/links.md
tools/dashboard/server/test/fixtures/render/unsafe.md
tools/dashboard/server/test/fixtures/work-items/001/review-v1.md
tools/dashboard/server/test/fixtures/work-items/001/spec-v1.md
tools/dashboard/server/test/fixtures/work-items/001/spec-v2.md
tools/dashboard/server/test/fixtures/work-items/001/status.md
tools/dashboard/server/test/fixtures/work-items/002/feedback/code-review-74c272b.md
tools/dashboard/server/test/fixtures/work-items/002/feedback/code-review-b1b5c98.md
tools/dashboard/server/test/fixtures/work-items/002/feedback/product-review-b1b5c98.md
tools/dashboard/server/test/fixtures/work-items/002/feedback/verification-74c272b.md
tools/dashboard/server/test/fixtures/work-items/002/feedback/verification-b1b5c98.md
tools/dashboard/server/test/fixtures/work-items/002/review-v1.md
tools/dashboard/server/test/fixtures/work-items/002/review-v2.md
tools/dashboard/server/test/fixtures/work-items/002/spec-v1.md
tools/dashboard/server/test/fixtures/work-items/002/spec-v2.md
tools/dashboard/server/test/fixtures/work-items/002/spec-v3.md
tools/dashboard/server/test/fixtures/work-items/002/status.md
tools/dashboard/server/test/fixtures/work-items/003/review-v1.md
tools/dashboard/server/test/fixtures/work-items/003/review-v2.md
tools/dashboard/server/test/fixtures/work-items/003/review-v3.md
tools/dashboard/server/test/fixtures/work-items/003/spec-v1.md
tools/dashboard/server/test/fixtures/work-items/003/spec-v2.md
tools/dashboard/server/test/fixtures/work-items/003/spec-v3.md
tools/dashboard/server/test/fixtures/work-items/003/spec-v4.md
tools/dashboard/server/test/fixtures/work-items/003/status.md
tools/dashboard/server/test/links.test.ts
tools/dashboard/server/test/main.test.ts
tools/dashboard/server/test/markdown.test.ts
tools/dashboard/server/test/presentation.test.ts
tools/dashboard/server/test/work-items.test.ts
tools/dashboard/server/work-items.ts
tools/dashboard/shared/api-types.ts
tools/dashboard/shared/links.ts
tools/dashboard/shared/markdown.ts
tools/dashboard/shared/presentation.ts
tools/dashboard/src/app/app.config.ts
tools/dashboard/src/app/app.routes.ts
tools/dashboard/src/app/app.ts
tools/dashboard/src/app/decision-chip.ts
tools/dashboard/src/app/details-page.html
tools/dashboard/src/app/details-page.ts
tools/dashboard/src/app/file-view-page.html
tools/dashboard/src/app/file-view-page.ts
tools/dashboard/src/app/fragment-scroll.ts
tools/dashboard/src/app/header-state.ts
tools/dashboard/src/app/inline-code.ts
tools/dashboard/src/app/inline-segments.ts
tools/dashboard/src/app/overview-page.html
tools/dashboard/src/app/overview-page.ts
tools/dashboard/src/app/work-items.service.ts
tools/dashboard/src/index.html
tools/dashboard/src/main.ts
tools/dashboard/src/styles.scss
tools/dashboard/tsconfig.app.json
tools/dashboard/tsconfig.json
tools/dashboard/tsconfig.server.json
tools/dashboard/tsconfig.spec.json
exit code: 0
```

```
$ tasklist //FI "IMAGENAME eq chrome.exe" | grep -c "chrome.exe"
32
exit code: 0
```

Note: the chrome.exe count above is the baseline before this run started any Chrome; the requester's own Chrome is running and accounts for these processes.
(An earlier count, taken a minute before the clone with the same tasklist command, printed 29; the requester's Chrome process count fluctuates on its own.)
