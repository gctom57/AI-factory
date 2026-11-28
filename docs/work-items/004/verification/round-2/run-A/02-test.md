# Step 2: Tests

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`
```
$ npm test

> dashboard@0.0.0 test
> node --disable-warning=ExperimentalWarning --test "server/test/*.test.ts"

▶ dashboard app
  ✔ GET /api/work-items returns the payload without caching (15.08ms)
  ✔ readAt uses the injected clock (4.4032ms)
  ✔ API reads fresh data on every request (3.3564ms)
  ✔ GET /files serves raw bytes as text/plain (2.5516ms)
  ✔ traversal is refused: /files/../CLAUDE.md (1.1739ms)
  ✔ traversal is refused: /files/../../CLAUDE.md (0.8438ms)
  ✔ traversal is refused: /files/%2e%2e/CLAUDE.md (0.829ms)
  ✔ traversal is refused: /files/%2E%2E%2FCLAUDE.md (0.7773ms)
  ✔ traversal is refused: /files/..%5CCLAUDE.md (0.893ms)
  ✔ traversal is refused: /files/..\CLAUDE.md (raw backslash) (0.8427ms)
  ✔ traversal is refused: /files/002/..%2F..%2FCLAUDE.md (0.7005ms)
  ✔ traversal is refused: /files/.%2e/CLAUDE.md (0.6003ms)
  ✔ traversal is refused: /files/ + encoded absolute path (0.6318ms)
  ✔ traversal is refused: /files/002/%00status.md (0.5884ms)
  ✔ traversal is refused: /files//CLAUDE.md (0.6623ms)
  ✔ traversal is refused: /files/002/ (0.7371ms)
  ✔ traversal is refused: /files/002 (0.9777ms)
  ✔ traversal is refused: /files/ (0.5845ms)
  ✔ traversal is refused: /../CLAUDE.md (0.8437ms)
  ✔ traversal is refused: /%2e%2e/CLAUDE.md (0.6677ms)
  ✔ traversal is refused: /files/002/missing.md (0.8243ms)
  ✔ non-GET methods are refused with 405 and nothing is written (5.7045ms)
  ✔ SPA routes serve index.html (5.3386ms)
  ✔ unknown paths are 404 (2.3465ms)
  ✔ build assets are served with a JavaScript content type (1.4373ms)
[... excerpt: lines 1-30 and the last 15 of 282 lines; full output in 02-test.log ...]
✔ parseInline (0.2066ms)
▶ evidence links with fragments still order gate decisions
  ✔ orders verification decisions by evidence order despite the fragments (0.174ms)
✔ evidence links with fragments still order gate decisions (10.5847ms)
▶ real repository work items
  ✔ lists 001, 002 and 003 in ascending order (15.3181ms)
✔ real repository work items (15.4822ms)
ℹ tests 176
ℹ suites 47
ℹ pass 176
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2459.3065
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ grep -E '^ℹ' 02-test.log; echo "lines with ✖: $(grep -c '✖' 02-test.log)"
ℹ tests 176
ℹ suites 47
ℹ pass 176
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2459.3065
lines with ✖: 0
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ grep -E '^(▶|✔) ' 02-test.log | grep -E '^▶' | sed 's/^▶ //'
dashboard app
stageNumber
stationOf
actorOf
nextStepText
daysBetween
formatDays and waitInfo
shortDate
gateStatus
gateStatusText
compareUrgency
summarize
stationCounts
parseFilters and matchesFilters
gateEntries
decisionTitle
groupOtherStages
fileHrefToViewHref
isSpaHref
filesHref and viewHref
isMarkdownPath
workItemIdOf
parsePort
portInUseMessage
main CLI
resolveContentLink
githubSlug
renderMarkdown
decisionTone
outcomeTone
splitInlineText
splitDates
fixture snapshot (docs/work-items copy)
derived values (fixtures 001 and 002, fixed clock)
ui fixtures at 2026-12-10 12:00
History parsing edge cases
synthetic work items
firstSentence
toFileUrl (work item 002)
splitTableRow
formatReadAt
parseInline
evidence links with fragments still order gate decisions
real repository work items
exit code: 0
```

## Notes
- Summary: tests 176, suites 47, pass 176, fail 0, cancelled 0, skipped 0, todo 0. No line with ✖.
