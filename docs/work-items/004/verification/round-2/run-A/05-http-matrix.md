# Step 5: HTTP matrix

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ for p in / "/?stage=shipped" "/?stage=bogus" /work-items/001 /work-items/002 /work-items/004 /work-items/999 /view/002/status.md /view/002/verification/round-2/report.md /view/003/verification/run-A/02-test.log /files/002/status.md /files/002/verification/round-2/report.md; do printf "%-48s %s\n" "$p" "$(curl -s -o /dev/null -w "%{http_code} %{content_type} %{size_download}" "http://127.0.0.1:8765$p")"; done
/                                                200 text/html; charset=utf-8 1543
/?stage=shipped                                  200 text/html; charset=utf-8 1543
/?stage=bogus                                    200 text/html; charset=utf-8 1543
/work-items/001                                  200 text/html; charset=utf-8 1543
/work-items/002                                  200 text/html; charset=utf-8 1543
/work-items/004                                  200 text/html; charset=utf-8 1543
/work-items/999                                  200 text/html; charset=utf-8 1543
/view/002/status.md                              200 text/html; charset=utf-8 1543
/view/002/verification/round-2/report.md         200 text/html; charset=utf-8 1543
/view/003/verification/run-A/02-test.log         200 text/html; charset=utf-8 1543
/files/002/status.md                             200 text/plain; charset=utf-8 11292
/files/002/verification/round-2/report.md        200 text/plain; charset=utf-8 16907
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ curl -s -o 05-files-002-status.md http://127.0.0.1:8765/files/002/status.md && cmp 05-files-002-status.md ../repo/docs/work-items/002/status.md && echo "identical: /files/002/status.md vs clone file"
identical: /files/002/status.md vs clone file
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ curl -s -o 05-files-002-round2-report.md http://127.0.0.1:8765/files/002/verification/round-2/report.md && cmp 05-files-002-round2-report.md ../repo/docs/work-items/002/verification/round-2/report.md && echo "identical: /files/002/verification/round-2/report.md vs clone file"
identical: /files/002/verification/round-2/report.md vs clone file
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ wc -c 05-files-002-status.md ../repo/docs/work-items/002/status.md; grep -c $'\r' ../repo/docs/work-items/002/status.md || true
11292 05-files-002-status.md
11292 ../repo/docs/work-items/002/status.md
22584 total
0
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ curl -s -i http://127.0.0.1:8765/files/..%2f..%2fCLAUDE.md | head -20; echo
HTTP/1.1 404 Not Found
Content-Type: text/plain; charset=utf-8
Content-Length: 13
ETag: W/"d-W2UDc1HK6w5aSNlj1/+ojQJx1UY"
Date: Sat, 28 Nov 2026 16:26:59 GMT
Connection: keep-alive
Keep-Alive: timeout=5

404 Not Found
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ curl -s -i --path-as-is http://127.0.0.1:8765/files/../package.json | head -20; echo
HTTP/1.1 404 Not Found
Content-Type: text/plain; charset=utf-8
Content-Length: 13
ETag: W/"d-W2UDc1HK6w5aSNlj1/+ojQJx1UY"
Date: Sat, 28 Nov 2026 16:26:59 GMT
Connection: keep-alive
Keep-Alive: timeout=5

404 Not Found
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ for m in POST PUT DELETE; do for p in /api/work-items /files/002/status.md; do printf "%-7s %-24s %s\n" $m $p "$(curl -s -o /dev/null -w "%{http_code}" -X $m -d x=1 http://127.0.0.1:8765$p)"; done; done
POST    /api/work-items          405
POST    /files/002/status.md     405
PUT     /api/work-items          405
PUT     /files/002/status.md     405
DELETE  /api/work-items          405
DELETE  /files/002/status.md     405
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ curl -s -i -X POST -d x=1 http://127.0.0.1:8765/files/002/status.md | head -12; echo
HTTP/1.1 405 Method Not Allowed
Allow: GET
Content-Type: text/plain; charset=utf-8
Content-Length: 22
ETag: W/"16-oRbi35s5Ads6CX3b/W6jGy41dFg"
Date: Sat, 28 Nov 2026 16:27:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

405 Method Not Allowed
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git status --porcelain
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ cat .gitattributes 2>&1; od -c docs/work-items/002/status.md | head -3
cat: .gitattributes: No such file or directory
0000000   #       0   0   2     342 200 224       S   t   a   t   u   s
0000020  \r  \n  \r  \n   -       *   *   T   i   t   l   e   :   *   *
0000040       G   a   t   e       f   e   e   d   b   a   c   k       r
exit code: 0
```

## Notes
- Every SPA path including `/?stage=bogus` and `/work-items/999` returns 200 text/html (index.html, 1543 bytes); the server does not distinguish unknown work items (the app decides what to show; see step 6).
- Both `/files/...` bodies are byte-identical to the clone files (`cmp` silent, exit 0). My CR count command printed `0`, but `od -c` shows the clone file has CRLF line endings (no .gitattributes; core.autocrlf=true), so the count command was wrong (a quoting slip); the served bytes are the CRLF bytes on disk.
- Traversal attempts: 404 for both. POST/PUT/DELETE: 405 with `Allow: GET` for all six; `git status --porcelain` stayed empty.

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ tr -cd '\r' < docs/work-items/002/status.md | wc -c; tr -cd '\r' < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A/05-files-002-status.md | wc -c
78
78
exit code: 0
```
- Recount added after the notes (block above): 78 CR bytes in the clone file and 78 in the served body.
