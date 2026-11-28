# Step 12: Port options

The step-3 server (PID 1700) is listening on 127.0.0.1:8765 during this step.

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep ':8765' | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       1700
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`
```
$ timeout 120 npm start < /dev/null

> dashboard@0.0.0 start
> npm run build && node --disable-warning=ExperimentalWarning server/main.ts


> dashboard@0.0.0 build
> ng build && tsc -p tsconfig.server.json

‚ùØ Building...
‚úî Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-DYUWPLEL.js    | main          | 391.50 kB |               115.93 kB
styles-G2DRDK7Y.css | styles        |  13.57 kB |                 2.96 kB

                    | Initial total | 405.07 kB |               118.89 kB

Application bundle generation complete. [2.235 seconds] - 2026-11-28T16:41:06.644Z

Output location: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\repo\tools\dashboard\dist\dashboard

Port 8765 is in use; try --port <another port>
[full output also saved in 12-second-start-same-port.log]
exit code: 1
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`
```
$ timeout 30 node --disable-warning=ExperimentalWarning server/main.ts < /dev/null
Port 8765 is in use; try --port <another port>
exit code: 1
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`
```
$ timeout 30 node --disable-warning=ExperimentalWarning server/main.ts --port 8765 < /dev/null; echo '---'; timeout 30 node --disable-warning=ExperimentalWarning server/main.ts --port abc < /dev/null
Port 8765 is in use; try --port <another port>
---
Invalid --port value: abc; use a number from 1 to 65535
exit code: 1
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep ':8765' | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       1700
exit code: 0
```

## --port 9000

Pre-check: `netstat -ano | grep ':9000 '` printed nothing (grep exit 1). Started in the background, cwd = `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`:

```
$ npm start -- --port 9000 > run-A/12-start-9000.log 2>&1 < /dev/null; echo "npm start -- --port 9000 exited with code $?" > run-A/12-start-9000.exit.txt
```

Log when the address appeared (full: `12-start-9000.log`):

```

> dashboard@0.0.0 start
> npm run build && node --disable-warning=ExperimentalWarning server/main.ts --port 9000


> dashboard@0.0.0 build
> ng build && tsc -p tsconfig.server.json

‚ùØ Building...
‚úî Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-DYUWPLEL.js    | main          | 391.50 kB |               115.93 kB
styles-G2DRDK7Y.css | styles        |  13.57 kB |                 2.96 kB

                    | Initial total | 405.07 kB |               118.89 kB

Application bundle generation complete. [2.196 seconds] - 2026-11-28T16:41:23.159Z

Output location: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\repo\tools\dashboard\dist\dashboard

Dashboard at http://127.0.0.1:9000/
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep ':9000' | grep LISTENING
  TCP    127.0.0.1:9000         0.0.0.0:0              LISTENING       6120
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ curl -s -o /dev/null -w '%{http_code} %{content_type} %{size_download}\n' http://127.0.0.1:9000/; curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:9000/api/work-items
200 text/html; charset=utf-8 1543
200 application/json; charset=utf-8
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ taskkill //PID 6120 //F
OpÇration rÇussieˇ: le processus avec PID 6120 a ÇtÇ terminÇ.
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ curl -s -m 3 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:9000/
000
exit code: 7
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep ':9000' | grep LISTENING
exit code: 1
```

Background wrapper after the kill: `npm start -- --port 9000 exited with code 1`.

## Notes
- Second `npm start` on the busy port 8765: rebuilt, then printed `Port 8765 is in use; try --port <another port>`; npm exit code 1. Running `server/main.ts` directly (no build) printed the same line, exit code 1. The `--port 8765` and `--port abc` block shows one exit code (1, of the last command); `--port abc` printed `Invalid --port value: abc; use a number from 1 to 65535` (the `--port abc` run was added for context).
- `--port 9000`: listening on 127.0.0.1:9000 (PID 6120), `/` 200 text/html 1543 bytes, `/api/work-items` 200 JSON; stopped by `taskkill //PID 6120 //F`; afterwards curl exit 7 (000) and nothing listening on 9000.
- The step-3 server (PID 1700) kept listening on 8765 throughout.
