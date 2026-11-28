# Step 4: API

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ curl -s -D 04-api-headers.txt -o 04-api-raw.json -w '%{http_code}\n' http://127.0.0.1:8765/api/work-items
200
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ cat 04-api-headers.txt
HTTP/1.1 200 OK
Cache-Control: no-store
Content-Type: application/json; charset=utf-8
Content-Length: 50986
ETag: W/"c72a-HRmhLY74BGXf/2LQeoaChVQs3Jc"
Date: Sat, 28 Nov 2026 16:26:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5

exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ node -e 'const fs=require("fs");fs.writeFileSync("04-api-work-items.json",JSON.stringify(JSON.parse(fs.readFileSync("04-api-raw.json","utf8")),null,2))' && wc -c 04-api-raw.json 04-api-work-items.json
 50986 04-api-raw.json
100245 04-api-work-items.json
151231 total
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ node 04-table.mjs 04-api-raw.json
readAt: 2026-11-28 17:26; items in payload: 4 (001, 002, 003, 004)

| id | stage | station | stationLabel | actor | nextStep | wait | shipped | history count |
|---|---|---|---|---|---|---|---|---|
| 001 | 10. Monitor | shipped | Shipped | you | "" | null | {"date":"2026-11-27","label":"Shipped 27 Nov"} | 13 |
| 002 | 10. Monitor | shipped | Shipped | you | "" | null | {"date":"2026-11-27","label":"Shipped 27 Nov"} | 15 |
| 003 | 10. Monitor | shipped | Shipped | you | "" | null | {"date":"2026-11-28","label":"Shipped 28 Nov"} | 16 |
| 004 | 5. Implementation | implementation | Implementation | you | "try the dashboard (`npm start --prefix tools/dashboard`), then ask for the spec-v2 implementation to be committed for code review" | {"days":0,"duration":"today","label":"waiting today","late":false} | null | 12 |

| id | gate | status | statusText | decisions (label outcome date round) |
|---|---|---|---|---|
| 001 | spec-review | passed | "Spec review: Passed, spec-v2 approved, 2026-11-27" | spec-v1 changes requested 2026-11-27 r=null; spec-v2 approved 2026-11-27 r=null |
| 001 | code-review | not-recorded | "Code review: Not recorded, no structured decision" |  |
| 001 | verification | not-recorded | "Verification: Not recorded, no structured decision" |  |
| 001 | product-review | not-recorded | "Product review: Not recorded, no structured decision" |  |
| 002 | spec-review | passed | "Spec review: Passed, spec-v3 approved, 2026-11-27" | spec-v1 changes requested 2026-11-27 r=null; spec-v2 changes requested 2026-11-27 r=null; spec-v3 approved 2026-11-27 r=null |
| 002 | code-review | passed | "Code review: Passed, b1b5c98 approved, 2026-11-27" | 74c272b approved 2026-11-27 r=1; b1b5c98 approved 2026-11-27 r=1 |
| 002 | verification | passed | "Verification: Passed, b1b5c98 approved, 2026-11-27" | 74c272b changes requested 2026-11-27 r=1; b1b5c98 approved 2026-11-27 r=1 |
| 002 | product-review | passed | "Product review: Passed, b1b5c98 approved, 2026-11-27" | b1b5c98 approved 2026-11-27 r=1 |
| 003 | spec-review | passed | "Spec review: Passed, spec-v4 approved, 2026-11-27" | spec-v1 changes requested 2026-11-27 r=null; spec-v2 changes requested 2026-11-27 r=null; spec-v3 changes requested 2026-11-27 r=null; spec-v4 approved 2026-11-27 r=null |
| 003 | code-review | passed | "Code review: Passed, 9e5fa9a approved, 2026-11-28" | 9e5fa9a approved 2026-11-28 r=1 |
| 003 | verification | passed | "Verification: Passed, 9e5fa9a approved, 2026-11-28" | 9e5fa9a changes requested 2026-11-28 r=1; 9e5fa9a approved 2026-11-28 r=2 |
| 003 | product-review | passed | "Product review: Passed, 9e5fa9a approved, 2026-11-28" | 9e5fa9a approved 2026-11-28 r=1 |
| 004 | spec-review | passed | "Spec review: Passed, spec-v2 approved, 2026-11-28" | spec-v1 changes requested 2026-11-28 r=null; spec-v1 approved 2026-11-28 r=null; spec-v2 approved 2026-11-28 r=null |
| 004 | code-review | passed | "Code review: Passed, c8605d7 approved, 2026-11-28" | c8605d7 approved 2026-11-28 r=1 |
| 004 | verification | failed | "Verification: Failed, c8605d7 changes requested, 2026-11-28" | c8605d7 changes requested 2026-11-28 r=1 |
| 004 | product-review | not-started | "Product review: Not started" |  |

| id | nextActor (full) |
|---|---|
| 001 | "requester. Use `/spec` on real requests. If a problem shows up, report it, and it becomes a new work item that links back to 001. Watch especially for the known minor issue below." |
| 002 | "requester. Use `/gate` at real code-review, verification and product-review gates. If a problem shows up, report it, and it becomes a new work item that links back to 002. Watch especially for the known minor issues below." |
| 003 | "requester. Use the dashboard with `npm start --prefix tools/dashboard`. If a problem shows up, report it, and it becomes a new work item that links back to 003. The known minor issues are listed below." |
| 004 | "requester: try the dashboard (`npm start --prefix tools/dashboard`), then ask for the spec-v2 implementation to be committed for code review. Two manual checks remain (AC13 offline, AC14 clean clone)." |
exit code: 0
```

## Notes
- HTTP 200, `Cache-Control: no-store`, `application/json; charset=utf-8`, 50986 bytes. Pretty-printed copy: `04-api-work-items.json`.
- At the candidate commit, 004's own record is at `5. Implementation` with next actor starting `requester:` (not the `4. Spec review` used in the spec's examples).
