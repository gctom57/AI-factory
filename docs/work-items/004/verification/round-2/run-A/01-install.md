# Step 1: Install

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`
```
$ npm ci

added 331 packages, and audited 332 packages in 12s

113 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node scripts/build-from-source.js)
npm warn install-scripts   esbuild@0.28.2 (postinstall: node install.js)
npm warn install-scripts   lmdb@3.5.9 (install: node-gyp-build-optional-packages)
npm warn install-scripts   msgpackr-extract@3.0.7 (install: node-gyp-build-optional-packages)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
[full output also saved in 01-npm-ci.log]
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git status --porcelain
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`
```
$ ls node_modules/@angular
build
cli
common
compiler
compiler-cli
core
forms
platform-browser
router
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`
```
$ grep -n -E '@angular/(material|cdk)' package.json package-lock.json
exit code: 1
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`
```
$ cat package.json
{
  "name": "dashboard",
  "version": "0.0.0",
  "scripts": {
    "ng": "ng",
    "build": "ng build && tsc -p tsconfig.server.json",
    "start": "npm run build && node --disable-warning=ExperimentalWarning server/main.ts",
    "test": "node --disable-warning=ExperimentalWarning --test \"server/test/*.test.ts\"",
    "check:ui": "npm run build && node --disable-warning=ExperimentalWarning scripts/check-ui.ts"
  },
  "private": true,
  "type": "module",
  "packageManager": "npm@11.19.0",
  "dependencies": {
    "@angular/common": "^22.3.0",
    "@angular/compiler": "^22.3.0",
    "@angular/core": "^22.3.0",
    "@angular/forms": "^22.3.0",
    "@angular/platform-browser": "^22.3.0",
    "@angular/router": "^22.3.0",
    "express": "^5.3.0",
    "markdown-it": "^15.0.3",
    "markdown-it-anchor": "^10.1.0",
    "rxjs": "~7.8.0",
    "tslib": "^2.3.0"
  },
  "devDependencies": {
    "@angular/build": "^22.3.0",
    "@angular/cli": "^22.3.0",
    "@angular/compiler-cli": "^22.3.0",
    "@types/express": "^5.0.6",
    "@types/markdown-it": "^14.2.0",
    "@types/node": "^24.19.4",
    "axe-core": "^4.14.1",
    "prettier": "^3.8.1",
    "typescript": "~6.0.2"
  }
}
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`
```
$ find node_modules -maxdepth 3 -type d \( -path '*@angular/material' -o -path '*@angular/cdk' \) | head
exit code: 0
```

## Notes
- `npm ci` printed `npm warn install-scripts` lines for 4 packages (@parcel/watcher, esbuild, lmdb, msgpackr-extract) whose install scripts are "not yet covered by allowScripts"; exit code 0.
- `grep -E '@angular/(material|cdk)' package.json package-lock.json` matched nothing (exit code 1); no `@angular/material` or `@angular/cdk` directory under node_modules (find printed nothing).
- `git status --porcelain` after install printed nothing.
