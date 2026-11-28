# Step 4: API

Files: `04-api-raw.json` (body as received), `04-api-work-items.json` (pretty-printed with `JSON.stringify(...,null,2)`), `04-api-headers.txt` (response headers).

```
$ curl -s -D /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/04-api-headers.txt -o /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/04-api-raw.json -w '%{http_code}\n' http://127.0.0.1:8765/api/work-items
200
exit code: 0
```

```
$ cat /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/04-api-headers.txt
HTTP/1.1 200 OK
Cache-Control: no-store
Content-Type: application/json; charset=utf-8
Content-Length: 26730
ETag: W/"686a-DMGkUNcqG56j7zUg5Q3kIapkKs4"
Date: Sat, 28 Nov 2026 12:47:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

exit code: 0
```

```
$ cmp /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/04-api-raw.json <(curl -s http://127.0.0.1:8765/api/work-items) && echo identical-to-second-fetch
identical-to-second-fetch
exit code: 0
```

Distinct href values containing '#':
```
$ grep -o '"href": *"[^"]*#[^"]*"' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/04-api-work-items.json | sort | uniq -c
      1 "href": "/files/001/idea.md#original-request"
      1 "href": "/files/001/idea.md#triage"
      1 "href": "/files/002/idea.md#original-request"
      1 "href": "/files/002/idea.md#triage"
      1 "href": "/files/003/idea.md#original-request"
      1 "href": "/files/003/idea.md#triage"
      1 "href": "/files/004/idea.md#original-request"
      1 "href": "/files/004/idea.md#triage"
exit code: 0
```

All distinct href values (for context):
```
$ grep -o '"href": *"[^"]*"' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/04-api-work-items.json | sort | uniq -c
      1 "href": "/files/001/idea.md#original-request"
      1 "href": "/files/001/idea.md#triage"
      1 "href": "/files/001/product-review/README.md"
      2 "href": "/files/001/review-v1.md"
      1 "href": "/files/001/spec-v1.md"
      1 "href": "/files/001/spec-v2.md"
      5 "href": "/files/001/status.md"
      1 "href": "/files/001/verification/report.md"
      1 "href": "/files/001/verification/round-2/report.md"
      2 "href": "/files/002/feedback/code-review-74c272b.md"
      3 "href": "/files/002/feedback/code-review-b1b5c98.md"
      3 "href": "/files/002/feedback/product-review-b1b5c98.md"
      2 "href": "/files/002/feedback/verification-74c272b.md"
      3 "href": "/files/002/feedback/verification-b1b5c98.md"
      1 "href": "/files/002/idea.md#original-request"
      1 "href": "/files/002/idea.md#triage"
      2 "href": "/files/002/review-v1.md"
      2 "href": "/files/002/review-v2.md"
      1 "href": "/files/002/spec-v1.md"
      1 "href": "/files/002/spec-v2.md"
      1 "href": "/files/002/spec-v3.md"
      2 "href": "/files/002/status.md"
      1 "href": "/files/002/verification/report.md"
      1 "href": "/files/002/verification/round-2/report.md"
      1 "href": "/files/002/verification/round-2/run-C/replies.md"
      1 "href": "/files/002/verification/run-A/replies.md"
      1 "href": "/files/002/verification/run-B/replies.md"
      1 "href": "/files/002/verification/trace/answer.md"
      3 "href": "/files/003/feedback/code-review-9e5fa9a.md"
      3 "href": "/files/003/feedback/product-review-9e5fa9a.md"
      5 "href": "/files/003/feedback/verification-9e5fa9a.md"
      1 "href": "/files/003/idea.md#original-request"
      1 "href": "/files/003/idea.md#triage"
      2 "href": "/files/003/review-v1.md"
      2 "href": "/files/003/review-v2.md"
      2 "href": "/files/003/review-v3.md"
      1 "href": "/files/003/spec-v1.md"
      1 "href": "/files/003/spec-v2.md"
      1 "href": "/files/003/spec-v3.md"
      1 "href": "/files/003/spec-v4.md"
      2 "href": "/files/003/status.md"
      1 "href": "/files/003/verification/report.md"
      1 "href": "/files/004/idea.md#original-request"
      1 "href": "/files/004/idea.md#triage"
      1 "href": "/files/004/spec-v1.md"
      2 "href": "/files/004/status.md"
exit code: 0
```

