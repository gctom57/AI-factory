# Step 0: Environment

Work folder: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`. Every command runs through `bash -o pipefail -c` (helper `rec.sh` in run-A) and the block shows its cwd, output and exit code.
Date of run start: 2026-11-28 17:25:02 +0100

## Port check before anything starts

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep ':8765'
exit code: 1
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ git clone -q /h/dev/AI-factory /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git checkout -q --detach 4c4d6b9
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git rev-parse HEAD
4c4d6b9c320171712599a5047501d0b862c0adee
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git status --porcelain
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git log --oneline -3
4c4d6b9 Work item 004: rebuild the dashboard to the reference design (spec-v2)
129f7d4 Work item 004: verification of c8605d7 sent back; spec-v2 approved
c8605d7 Work item 004: implement dashboard UX/UI refresh
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ node -v
v24.21.0
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ npm -v
11.19.0
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git config core.autocrlf
true
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git ls-tree -r --name-only HEAD tools/dashboard | grep -v node_modules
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
tools/dashboard/server/test/derive.test.ts
tools/dashboard/server/test/fixtures/README.md
tools/dashboard/server/test/fixtures/render/links.md
tools/dashboard/server/test/fixtures/render/unsafe.md
tools/dashboard/server/test/fixtures/ui/misc/906/status.md
tools/dashboard/server/test/fixtures/ui/misc/907/status.md
tools/dashboard/server/test/fixtures/ui/order/901/status.md
tools/dashboard/server/test/fixtures/ui/order/902/spec-v1.md
tools/dashboard/server/test/fixtures/ui/order/902/status.md
tools/dashboard/server/test/fixtures/ui/order/903/status.md
tools/dashboard/server/test/fixtures/ui/order/904/feedback/code-review-ddddddd.md
tools/dashboard/server/test/fixtures/ui/order/904/feedback/verification-ddddddd.md
tools/dashboard/server/test/fixtures/ui/order/904/status.md
tools/dashboard/server/test/fixtures/ui/order/905/status.md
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
tools/dashboard/shared/derive.ts
tools/dashboard/shared/links.ts
tools/dashboard/shared/markdown.ts
tools/dashboard/shared/presentation.ts
tools/dashboard/src/app/app.config.ts
tools/dashboard/src/app/app.routes.ts
tools/dashboard/src/app/app.ts
tools/dashboard/src/app/details-page.html
tools/dashboard/src/app/details-page.ts
tools/dashboard/src/app/file-view-page.html
tools/dashboard/src/app/file-view-page.ts
tools/dashboard/src/app/fragment-scroll.ts
tools/dashboard/src/app/gate-status.ts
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
[full output also saved in 00-ls-tree.txt]
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git rev-parse HEAD:docs/work-items/004/spec-v2.md
20b77e09cb13d4f719085fd4dba1ecee3e17c2e0
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git hash-object /h/dev/AI-factory/docs/work-items/004/spec-v2.md
20b77e09cb13d4f719085fd4dba1ecee3e17c2e0
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git ls-tree HEAD docs/work-items/004/
040000 tree aae598fb30782ea6d0ecd92c1c53074c800a5f7b	docs/work-items/004/feedback
100644 blob 46aad6b645145b1502992bf2af8651950417b785	docs/work-items/004/idea.md
100644 blob 4d367a600628ea1e05b7ee2f8146e8ad59f506de	docs/work-items/004/review-v1.md
100644 blob 2c75bf00645c63a11cb5e886f102c67f62e52f2e	docs/work-items/004/spec-v1.md
100644 blob 20b77e09cb13d4f719085fd4dba1ecee3e17c2e0	docs/work-items/004/spec-v2.md
100644 blob cc49516a598c06399f985e9f733e1d6484c5f3a8	docs/work-items/004/status.md
040000 tree 703a534994f4818518fd8d539cf58e749f8b8365	docs/work-items/004/verification
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ tasklist //FI "IMAGENAME eq chrome.exe" | grep -c chrome.exe
21
exit code: 0
```

## Notes
- Port 8765 was free at the start (`netstat | grep :8765` printed nothing, exit code 1), so 8765 is used throughout.
- `git hash-object` of the requester's working copy of spec-v2.md was added for context: it equals the blob at HEAD (20b77e0…).
- The chrome.exe count (21) is the baseline of the requester's own Chrome before this run started any Chrome.
