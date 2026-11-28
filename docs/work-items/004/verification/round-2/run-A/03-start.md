# Step 3: Start

Started in the background (Bash tool background job), cwd = `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`:

```
$ npm start > run-A/03-start-server.log 2>&1 < /dev/null; echo "npm start exited with code $?" > run-A/03-start-server.exit.txt
```

Started at 17:25:52 local time; a polling loop waited until the log contained `Dashboard at` (about 7 s).

Log at that point (full, `03-start-server.log`):

```

> dashboard@0.0.0 start
> npm run build && node --disable-warning=ExperimentalWarning server/main.ts


> dashboard@0.0.0 build
> ng build && tsc -p tsconfig.server.json

â¯ Building...
âœ” Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-DYUWPLEL.js    | main          | 391.50 kB |               115.93 kB
styles-G2DRDK7Y.css | styles        |  13.57 kB |                 2.96 kB

                    | Initial total | 405.07 kB |               118.89 kB

Application bundle generation complete. [2.751 seconds] - 2026-11-28T16:25:57.491Z

Output location: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\repo\tools\dashboard\dist\dashboard

Dashboard at http://127.0.0.1:8765/
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep ':8765' | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       1700
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ tasklist //FI "PID eq 1700"

Nom de l'image                 PID Nom de la sessio Num‚ro de s Utilisation 
========================= ======== ================ =========== ============
node.exe                      1700 Console                    1    88ÿ748 Ko
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ grep -i -E 'warn|error' 03-start-server.log || echo '(no warning or error lines)'
grep: 03-start-server.log: No such file or directory
(no warning or error lines)
exit code: 0
```

(Slip: the previous command ran with the wrong cwd, so grep found no file; rerun below with cwd = run-A.)

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ grep -i -E 'warn|error' 03-start-server.log || echo '(no warning or error lines)'
> npm run build && node --disable-warning=ExperimentalWarning server/main.ts
exit code: 0
```

## Notes
- Listening PID 1700 (node.exe), address 127.0.0.1:8765 only.
- Build output: main-DYUWPLEL.js 391.50 kB raw / 115.93 kB transfer; styles-G2DRDK7Y.css 13.57 kB / 2.96 kB; initial total 405.07 kB / 118.89 kB. The only grep match for warn|error is the `--disable-warning=ExperimentalWarning` flag in the npm script line; the build printed no warnings.
- One slip in this step: a grep was first run in the wrong directory (recorded above) and rerun.
