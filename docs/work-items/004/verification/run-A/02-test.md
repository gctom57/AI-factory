# Step 2: Tests

```
$ npm test --prefix tools/dashboard

> dashboard@0.0.0 test
> node --disable-warning=ExperimentalWarning --test "server/test/*.test.ts"

▶ dashboard app
  ✔ GET /api/work-items returns the payload without caching (25.3447ms)
  ✔ API reads fresh data on every request (5.8233ms)
  ✔ GET /files serves raw bytes as text/plain (3.9293ms)
  ✔ traversal is refused: /files/../CLAUDE.md (1.7569ms)
  ✔ traversal is refused: /files/../../CLAUDE.md (1.653ms)
  ✔ traversal is refused: /files/%2e%2e/CLAUDE.md (1.3934ms)
  ✔ traversal is refused: /files/%2E%2E%2FCLAUDE.md (1.3362ms)
  ✔ traversal is refused: /files/..%5CCLAUDE.md (1.2424ms)
  ✔ traversal is refused: /files/..\CLAUDE.md (raw backslash) (1.3414ms)
  ✔ traversal is refused: /files/002/..%2F..%2FCLAUDE.md (1.4583ms)
  ✔ traversal is refused: /files/.%2e/CLAUDE.md (0.9861ms)
  ✔ traversal is refused: /files/ + encoded absolute path (1.0916ms)
  ✔ traversal is refused: /files/002/%00status.md (0.8799ms)
  ✔ traversal is refused: /files//CLAUDE.md (0.9758ms)
  ✔ traversal is refused: /files/002/ (0.9645ms)
  ✔ traversal is refused: /files/002 (2.0144ms)
  ✔ traversal is refused: /files/ (1.2628ms)
  ✔ traversal is refused: /../CLAUDE.md (1.4207ms)
  ✔ traversal is refused: /%2e%2e/CLAUDE.md (1.1979ms)
  ✔ traversal is refused: /files/002/missing.md (1.7334ms)
  ✔ non-GET methods are refused with 405 and nothing is written (9.947ms)
  ✔ SPA routes serve index.html (9.4162ms)
  ✔ unknown paths are 404 (4.4625ms)
  ✔ build assets are served with a JavaScript content type (2.6822ms)
  ✔ GET / is 404 when the app is not built (2.6345ms)
  ✔ server binds to 127.0.0.1 only (2032.7026ms)
  ✔ resolveInside returns the real path of a file inside the root (2.4233ms)
  ✔ resolveInside rejects a parent-directory segment (0.4293ms)
  ✔ resolveInside rejects a missing root (1.0107ms)
✔ dashboard app (2165.9393ms)
▶ fileHrefToViewHref
  ✔ maps a files href to a view href (1.6634ms)
  ✔ keeps the fragment (0.1822ms)
  ✔ maps null to null (0.1793ms)
  ✔ leaves other hrefs unchanged (0.1708ms)
✔ fileHrefToViewHref (4.4017ms)
▶ isSpaHref
  ✔ accepts in-app paths (0.2771ms)
  ✔ rejects other hrefs (0.7328ms)
✔ isSpaHref (3.5587ms)
▶ filesHref and viewHref
  ✔ encode each segment and join with slashes (0.3481ms)
✔ filesHref and viewHref (0.6081ms)
▶ isMarkdownPath
  ✔ matches the .md extension case-insensitively (0.3474ms)
  ✔ rejects other extensions (0.1851ms)
✔ isMarkdownPath (0.8035ms)
▶ workItemIdOf
  ✔ returns the first segment when it is a three-digit id (0.5768ms)
  ✔ returns null for other first segments and empty input (0.1863ms)
✔ workItemIdOf (0.9232ms)
▶ parsePort
  ✔ defaults to 8765 (1.1528ms)
  ✔ accepts --port N (0.2087ms)
  ✔ accepts --port=N (0.2281ms)
  ✔ rejects ["--port","abc"] (1.7374ms)
  ✔ rejects ["--port","0"] (0.2808ms)
  ✔ rejects ["--port","70000"] (0.133ms)
  ✔ rejects ["--port"] (0.1551ms)
  ✔ error names the raw value or (missing) (0.5736ms)
✔ parsePort (6.4692ms)
▶ portInUseMessage
  ✔ formats the message (0.64ms)
✔ portInUseMessage (2.8131ms)
▶ main CLI
  ✔ port in use (blocker host default) exits non-zero with message (456.4618ms)
  ✔ port in use (blocker host 127.0.0.1) exits non-zero with message (372.6971ms)
  ✔ invalid port exits 1 with message (262.6391ms)
  ✔ serves the real repo, then stops on SIGINT (383.0862ms)
✔ main CLI (1475.4998ms)
▶ resolveContentLink
  ✔ resolves relative links (3.0687ms)
  ✔ links non-Markdown files to /files (0.3032ms)
  ✔ keeps http(s) links external (0.1985ms)
  ✔ shows everything else as plain text (0.3459ms)
✔ resolveContentLink (6.7294ms)
▶ githubSlug
  ✔ matches GitHub-style slugs (2.2406ms)
✔ githubSlug (2.4505ms)
▶ renderMarkdown
  ✔ gives headings ids, unique for duplicates (4.7455ms)
  ✔ renders tables inside a focusable region (3.9266ms)
  ✔ numbers tables per render (0.7778ms)
  ✔ renders strikethrough (0.7702ms)
  ✔ makes fenced code focusable (0.587ms)
  ✔ strips a BOM (1.2594ms)
  ✔ shows raw HTML and images as text (AC5) (4.0088ms)
  ✔ uses the escaped src when an image has no alt text (0.3357ms)
  ✔ resolves links inside files (AC3) (2.813ms)
  ✔ renders the real round-2 report (AC1, read only) (10.2752ms)
✔ renderMarkdown (30.3763ms)
▶ decisionTone
  ✔ reports approved summaries (1.3314ms)
  ✔ reports changes requested summaries (0.172ms)
  ✔ reports neutral summaries (0.1773ms)
  ✔ reports unknown (0.169ms)
✔ decisionTone (3.3937ms)
▶ outcomeTone
  ✔ maps both outcomes (0.1793ms)
✔ outcomeTone (0.3578ms)
▶ splitInlineText
  ✔ splits code, text and a date (1.7435ms)
  ✔ splits trailing code (0.2554ms)
  ✔ keeps an unbalanced backtick as text (0.2655ms)
  ✔ handles a second code span and an unbalanced tail (0.2942ms)
  ✔ returns no parts for empty text (0.2393ms)
✔ splitInlineText (3.3697ms)
▶ splitDates
  ✔ splits a date with a time (0.2277ms)
✔ splitDates (0.5646ms)
▶ fixture snapshot (docs/work-items copy)
  ✔ reports readAt and the three work item ids (1.7423ms)
  ▶ 001
    ✔ has title, stage and short next actor (0.3952ms)
    ✔ records spec review decisions and summary (0.306ms)
    ✔ marks code review, verification and product review as not in a structured record (0.2393ms)
    ✔ reports the evidence summary and keeps anchors in links (0.2068ms)
    ✔ keeps run-A and run-B directory links with null href (0.2504ms)
    ✔ has no link with a non-null href in the last evidence row (0.1996ms)
  ✔ 001 (2.2583ms)
  ▶ 002
    ✔ has stage, short and full next actor (0.289ms)
    ✔ records spec decisions: two changes requested, then spec-v3 approved (0.2408ms)
    ✔ records code review decisions by commit hash, in evidence order (0.2297ms)
    ✔ records verification decisions: 74c272b changes requested, then b1b5c98 approved (0.1462ms)
    ✔ records one product review decision (0.1164ms)
    ✔ links every feedback decision to an existing file under feedback/ (1.1244ms)
    ✔ reports 18 evidence rows, latest 9. Ship (0.1371ms)
    ✔ links verification/report.md from row 10 (0-based) (0.1934ms)
  ✔ 002 (3.0487ms)
  ▶ 003
    ✔ has the stage copied from the status snapshot (0.1632ms)
    ✔ records three spec changes requested, then spec-v4 approved (0.1912ms)
    ✔ reports none for code review, verification and product review (0.1372ms)
    ✔ reports 10 evidence rows, latest 4. Spec review (0.1247ms)
  ✔ 003 (0.8767ms)
  ✔ readWorkItem returns the same item as the list for 002 (19.4468ms)
✔ fixture snapshot (docs/work-items copy) (82.5754ms)
▶ synthetic work items
  ✔ lists only 3-digit directories (0.3816ms)
  ✔ 004 with idea.md only is unknown with note status.md missing (0.1592ms)
  ✔ 005 with CRLF and BOM: title has no CR, next actor unknown, spec-v1 no decision yet (0.1516ms)
  ✔ 006 with status.md as a directory has note status.md unreadable (0.1099ms)
  ✔ 007 with spec-v1 approved and spec-v2 newer reports both (0.1007ms)
  ✔ 008 at stage 7 without feedback: code review not recorded, others none (0.1168ms)
  ✔ 009 verification decisions are in round order and summary is the last round (0.1285ms)
  ✔ 009 unlinked code review file shows its decision (0.0978ms)
✔ synthetic work items (35.4015ms)
▶ firstSentence
  ✔ returns the first sentence (0.2383ms)
  ✔ ignores periods inside code spans (0.1075ms)
  ✔ returns the whole text when there is no sentence end (0.1151ms)
✔ firstSentence (0.7373ms)
▶ toFileUrl (work item 002)
  ✔ maps "idea.md#triage" to "/files/002/idea.md#triage" (0.2439ms)
  ✔ maps "a.md?x=1#frag" to "/files/002/a.md#frag" (0.0833ms)
  ✔ maps "idea.md#" to "/files/002/idea.md" (0.0703ms)
  ✔ maps "feedback/x.md" to "/files/002/feedback/x.md" (0.081ms)
  ✔ maps "../001/status.md" to "/files/001/status.md" (0.0749ms)
  ✔ maps "../../CLAUDE.md" to null (0.0756ms)
  ✔ maps "verification/run-A/" to null (0.0687ms)
  ✔ maps "/abs" to null (0.07ms)
  ✔ maps "#x" to null (0.0718ms)
  ✔ maps "https://e.x/y" to "https://e.x/y" (0.0665ms)
✔ toFileUrl (work item 002) (1.3258ms)
▶ splitTableRow
  ✔ keeps pipes inside code spans and unescapes \| (0.1698ms)
✔ splitTableRow (0.2703ms)
▶ formatReadAt
  ✔ formats local date and time as YYYY-MM-DD HH:MM (0.1324ms)
✔ formatReadAt (0.2222ms)
▶ parseInline
  ✔ returns code, link and text segments, keeping anchors (0.1633ms)
✔ parseInline (0.2764ms)
▶ evidence links with fragments still order gate decisions
  ✔ orders verification decisions by evidence order despite the fragments (0.2954ms)
✔ evidence links with fragments still order gate decisions (23.6977ms)
▶ real repository work items
  ✔ lists 001, 002 and 003 in ascending order (22.9569ms)
✔ real repository work items (23.2648ms)
ℹ tests 125
ℹ suites 28
ℹ pass 125
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2658.0827
exit code: 0
```

