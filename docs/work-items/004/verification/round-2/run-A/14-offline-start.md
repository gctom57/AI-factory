# Step 14: Approximate offline start

## Stop the step-3 server by PID

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep '127.0.0.1:8765' | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       1700
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ taskkill //PID 1700 //F
OpÇration rÇussieˇ: le processus avec PID 1700 a ÇtÇ terminÇ.
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ curl -s -m 3 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8765/
000
exit code: 7
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep '127.0.0.1:8765' | grep LISTENING
exit code: 1
```

Step-3 background wrapper recorded: `npm start exited with code 1`. Final step-3 server log (03-start-server.log):
```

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

Application bundle generation complete. [2.751 seconds] - 2026-11-28T16:25:57.491Z

Output location: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\repo\tools\dashboard\dist\dashboard

Dashboard at http://127.0.0.1:8765/
```

## Start with proxies pointed at a dead port and npm offline

The network was NOT physically disconnected. Command, run in the background with cwd = clone root, stdin from /dev/null:

```
$ HTTP_PROXY=http://127.0.0.1:9 HTTPS_PROXY=http://127.0.0.1:9 http_proxy=http://127.0.0.1:9 https_proxy=http://127.0.0.1:9 npm_config_offline=true NO_PROXY= npm start --prefix tools/dashboard < /dev/null > run-A/14-offline-start.log 2>&1
```

Log once the `Dashboard at` line appeared (full: `14-offline-start.log`):
```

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

Application bundle generation complete. [2.196 seconds] - 2026-11-28T16:42:22.195Z

Output location: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\repo\tools\dashboard\dist\dashboard

Dashboard at http://127.0.0.1:8765/
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep '127.0.0.1:8765' | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       3864
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/
200 text/html; charset=utf-8
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ curl -s -o 14-api-raw.json -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/api/work-items
200 application/json; charset=utf-8
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ cmp <(sed 's/"readAt":"[^"]*"//' 14-api-raw.json) <(sed 's/"readAt":"[^"]*"//' 04-api-raw.json) && echo 'same as step 4 apart from readAt'; grep -o '"readAt":"[^"]*"' 04-api-raw.json 14-api-raw.json
same as step 4 apart from readAt
04-api-raw.json:"readAt":"2026-11-28 17:26"
14-api-raw.json:"readAt":"2026-11-28 17:42"
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ MSYS_NO_PATHCONV=1 node 06-dom.mjs 14-dom http://127.0.0.1:8765 / /work-items/002 /view/002/verification/round-2/report.md && mv 14-dom-extract.json 14-extract.json
chrome PID started by this script: 32652; profile: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\chrome-prof\cdp-llg8Uc
browser: Chrome/158.0.8127.88

[... excerpt: lines 1-3 and the last 15 of 957 lines; full output in 14-dom.log ...]
  ],
  "textHasPipeDashes": false,
  "textHasDoubleStar": false,
  "firstTableBorder": "1px solid",
  "codeFont": "ui-monospace, \"Cascadia Mono\", Consolas, monospace",
  "firstBlockquote": "Written by the independent checker subagent. The orchestrating session saves it as-is, because the harness doesn't let subagents write files.",
  "textPre": false,
  "alert": null
}
events:
  REQUEST GET http://127.0.0.1:8765/view/002/verification/round-2/report.md
  REQUEST GET http://127.0.0.1:8765/main-DYUWPLEL.js
  REQUEST GET http://127.0.0.1:8765/styles-G2DRDK7Y.css
  REQUEST GET http://127.0.0.1:8765/files/002/verification/round-2/report.md
chrome PID 32652 still running after Browser.close: false
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ node -e 'for(const x of require("./14-extract.json"))console.log(x.path, x.page, "rows:", (x.rows||[]).map(r=>r.id).join(","), "cards:", (x.cards||[]).length, "h1:", x.h1||x.firstHeading||x.title, "| requests:", x.events.filter(e=>e.startsWith("REQUEST")).map(e=>e.split(" ")[2]).join(" "))'
/ overview rows: 004,003,002,001 cards: 0 h1: AI Software Factory | requests: http://127.0.0.1:8765/ http://127.0.0.1:8765/main-DYUWPLEL.js http://127.0.0.1:8765/styles-G2DRDK7Y.css http://127.0.0.1:8765/api/work-items http://127.0.0.1:8765/favicon.ico
/work-items/002 evidence rows:  cards: 4 h1: Gate feedback recorded on the work item, linked to commits | requests: http://127.0.0.1:8765/work-items/002 http://127.0.0.1:8765/main-DYUWPLEL.js http://127.0.0.1:8765/styles-G2DRDK7Y.css http://127.0.0.1:8765/api/work-items
/view/002/verification/round-2/report.md file rows:  cards: 0 h1: Work item 002: Verification report, round 2 | requests: http://127.0.0.1:8765/view/002/verification/round-2/report.md http://127.0.0.1:8765/main-DYUWPLEL.js http://127.0.0.1:8765/styles-G2DRDK7Y.css http://127.0.0.1:8765/files/002/verification/round-2/report.md
exit code: 0
```

## Notes
- The network was NOT physically disconnected. Only HTTP(S) proxies were pointed at 127.0.0.1:9 (nothing listens there), `npm_config_offline=true`, `NO_PROXY` empty.
- Step-3 server PID 1700 stopped by `taskkill //PID 1700 //F`; port then refused (curl exit 7); its wrapper recorded `npm start exited with code 1` (npm's exit after its node child was killed).
- With the proxy/offline settings, the build completed (same bundle names and sizes as step 3) and the server listened on 127.0.0.1:8765 (PID 3864). `/` 200 text/html; `/api/work-items` 200 JSON, byte-identical to step 4 apart from `readAt` (17:26 vs 17:42).
- Pages loaded in headless Chrome against this server (added for context): `/` rows 004, 003, 002, 001; `/work-items/002` 4 gate cards; the round-2 report rendered with its h1. All requests went to 127.0.0.1:8765.
