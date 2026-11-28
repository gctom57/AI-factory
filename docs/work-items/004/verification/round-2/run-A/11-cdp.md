# Step 11: CDP interaction script

`11-cdp.mjs` (own script, uses `cdplib.mjs`): one headless Chrome with a throwaway profile, cache disabled; clicks are real `Input.dispatchMouseEvent` presses at the element's centre (after `scrollIntoView({block:'center'})`), Tab presses are `Input.dispatchKeyEvent` keyDown/keyUp. Full transcript in `11-cdp.log`.

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ MSYS_NO_PATHCONV=1 node 11-cdp.mjs http://127.0.0.1:8765
chrome PID started by this script: 13804; profile: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\chrome-prof\cdp-NBLV5B
browser: Chrome/158.0.8127.88

## A. 390 px wide (viewport 390x844)
/: {"innerWidth":390,"docScrollWidth":375,"docClientWidth":375,"bodyScrollWidth":375,"rowDisplays":["grid"],"stationRowTops":[182,306],"distinctStationRows":2,"stationLabelsOverflowing":[{"text":"Implementation","scrollWidth":91,"clientWidth":91,"overflowX":"visible","textOverflow":"clip","whiteSpace":"normal"}],"elementsPastViewport":[],"innerHorizontalScrollers":[]}
/work-items/002: {"innerWidth":390,"docScrollWidth":375,"docClientWidth":375,"bodyScrollWidth":375,"elementsPastViewport":[],"innerHorizontalScrollers":[]}
/view/002/status.md: {"innerWidth":390,"docScrollWidth":375,"docClientWidth":375,"bodyScrollWidth":375,"rowDisplays":["table-row"],"elementsPastViewport":["table. right=618","thead. right=617","tr. right=617","th. right=400","th. right=505","th. right=617","tbody. right=617","tr. right=617","td. right=400","td. right=505"],"innerHorizontalScrollers":["div.md-table sw=606 cw=351"]}

## B. 1366 px wide (viewport 1366x900)

### B1. click Shipped, click it again
  start: {"url":"/","rows":["004","003","002","001"],"pressedStations":[],"shippedPressed":"false","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":false,"message":null}
  CLICK Shipped station (.sf-station[data-station="shipped"], text "Shipped3") at (1259, 225)
  after 1st click: {"url":"/?stage=shipped","rows":["003","002","001"],"pressedStations":["shipped"],"shippedPressed":"true","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":true,"message":null}
  CLICK Shipped station (.sf-station[data-station="shipped"], text "Shipped3") at (1259, 225)
  after 2nd click: {"url":"/","rows":["004","003","002","001"],"pressedStations":[],"shippedPressed":"false","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":false,"message":null}

### B2. click Shipped, then Waiting on you, then Clear filters
  CLICK Shipped station (.sf-station[data-station="shipped"], text "Shipped3") at (1259, 225)
  after Shipped: {"url":"/?stage=shipped","rows":["003","002","001"],"pressedStations":["shipped"],"shippedPressed":"true","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":true,"message":null}
  CLICK Waiting on you (.sf-seg-btn[data-who="you"], text "Waiting on you 1") at (157, 319)
  after Waiting on you: {"url":"/?stage=shipped&who=you","rows":[],"pressedStations":["shipped"],"shippedPressed":"true","who":["All 4=false","Waiting on you 1=true","With Claude 0=false"],"clear":true,"message":"No items match these filters."}
  CLICK Clear filters (.sf-clear, text "Clear filters") at (406, 319)
  after Clear filters: {"url":"/","rows":["004","003","002","001"],"pressedStations":[],"shippedPressed":"false","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":false,"message":null}

### B3. load /?stage=shipped, then reload
  loaded: {"url":"/?stage=shipped","rows":["003","002","001"],"pressedStations":["shipped"],"shippedPressed":"true","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":true,"message":null}
  after Page.reload: {"url":"/?stage=shipped","rows":["003","002","001"],"pressedStations":["shipped"],"shippedPressed":"true","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":true,"message":null}

### B4. / -> click Shipped -> click Shipped -> history.back()
  start: {"url":"/","rows":["004","003","002","001"],"pressedStations":[],"shippedPressed":"false","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":false,"message":null}
  CLICK Shipped station (.sf-station[data-station="shipped"], text "Shipped3") at (1259, 225)
  after 1st click: {"url":"/?stage=shipped","rows":["003","002","001"],"pressedStations":["shipped"],"shippedPressed":"true","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":true,"message":null}
  CLICK Shipped station (.sf-station[data-station="shipped"], text "Shipped3") at (1259, 225)
  after 2nd click: {"url":"/","rows":["004","003","002","001"],"pressedStations":[],"shippedPressed":"false","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":false,"message":null}
  after history.back(): {"url":"/?stage=shipped","rows":["003","002","001"],"pressedStations":["shipped"],"shippedPressed":"true","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":true,"message":null}
  after history.forward() (added): {"url":"/","rows":["004","003","002","001"],"pressedStations":[],"shippedPressed":"false","who":["All 4=true","Waiting on you 1=false","With Claude 0=false"],"clear":false,"message":null}

### B5. click 002 Verification gate link on the overview
  CLICK 002 Verification status (tr[data-id="002"] td[data-gate="verification"] a, text "Passed") at (1041, 654)
  {"url":"/work-items/002#verification","cardTop":15.703125,"scrollY":1152,"maxScroll":2832,"isTarget":true,"outline":"none 3px rgb(29, 29, 27) 0px","boxShadow":"rgb(29, 29, 27) 0px 0px 0px 1px","borderColor":"rgb(29, 29, 27)","otherCardsWithIsTarget":["verification"]}

### B6. /view/001/idea.md#triage (direct load) and via the link on /work-items/001
  direct load: {"url":"/view/001/idea.md#triage","found":true,"headingTop":80.90625,"text":"Triage","scrollY":362,"maxScroll":362}
  CLICK idea.md#triage link on /work-items/001 (a[href="/view/001/idea.md#triage"], text "idea.md") at (96, 450)
  via link: {"url":"/view/001/idea.md#triage","found":true,"headingTop":80.90625,"text":"Triage","scrollY":362,"maxScroll":362}

### B7. Tab order and focus outline

/: visible a[href]/button/[tabindex] elements: 35
  1. <A> "004" href=/work-items/004 pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [div.page.sf-view > p#summary.sf-lede > a.sf-id.sf-link]
  2. <BUTTON> "Specification0" href=null pressed=false :focus-visible=true outline="solid 2px rgb(29, 29, 27) -3px" box-shadow="none" [div.page.sf-view > div.sf-line > button.sf-station]
  3. <BUTTON> "Spec review0" href=null pressed=false :focus-visible=true outline="solid 2px rgb(29, 29, 27) -3px" box-shadow="none" [div.page.sf-view > div.sf-line > button.sf-station]
  4. <BUTTON> "Implementation11 on you" href=null pressed=false :focus-visible=true outline="solid 2px rgb(29, 29, 27) -3px" box-shadow="none" [div.page.sf-view > div.sf-line > button.sf-station]
  5. <BUTTON> "Code review0" href=null pressed=false :focus-visible=true outline="solid 2px rgb(29, 29, 27) -3px" box-shadow="none" [div.page.sf-view > div.sf-line > button.sf-station]
  6. <BUTTON> "Verification0" href=null pressed=false :focus-visible=true outline="solid 2px rgb(29, 29, 27) -3px" box-shadow="none" [div.page.sf-view > div.sf-line > button.sf-station]
  7. <BUTTON> "Product review0" href=null pressed=false :focus-visible=true outline="solid 2px rgb(29, 29, 27) -3px" box-shadow="none" [div.page.sf-view > div.sf-line > button.sf-station]
  8. <BUTTON> "Ship0" href=null pressed=false :focus-visible=true outline="solid 2px rgb(29, 29, 27) -3px" box-shadow="none" [div.page.sf-view > div.sf-line > button.sf-station]
  9. <BUTTON> "Shipped3" href=null pressed=false :focus-visible=true outline="solid 2px rgb(29, 29, 27) -3px" box-shadow="none" [div.page.sf-view > div.sf-line > button.sf-station]
  10. <BUTTON> "All 4" href=null pressed=true :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [div.sf-bar > div.sf-seg > button.sf-seg-btn]
  11. <BUTTON> "Waiting on you 1" href=null pressed=false :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [div.sf-bar > div.sf-seg > button.sf-seg-btn]
  12. <BUTTON> "With Claude 0" href=null pressed=false :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [div.sf-bar > div.sf-seg > button.sf-seg-btn]
  13. <A> "Dashboard UX/UI refresh and rendered Markdown" href=/work-items/004 pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [tr > td.sf-c-title > a.sf-title-link]
  14. <A> "Passed" href=/work-items/004#spec-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate.sf-gate-first > app-gate-status > a.sf-st.sf-st-passed]
  15. <A> "Passed" href=/work-items/004#code-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-passed]
  16. <A> "Failed" href=/work-items/004#verification pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-failed]
  17. <A> "All evidence" href=/work-items/004 pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [tr > td.sf-c-ev > a.sf-link]
  18. <A> "Local work-item dashboard" href=/work-items/003 pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [tr.is-shipped > td.sf-c-title > a.sf-title-link]
  19. <A> "Passed" href=/work-items/003#spec-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate.sf-gate-first > app-gate-status > a.sf-st.sf-st-passed]
  20. <A> "Passed" href=/work-items/003#code-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-passed]
  21. <A> "Passed" href=/work-items/003#verification pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-passed]
  22. <A> "Passed" href=/work-items/003#product-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-passed]
  23. <A> "All evidence" href=/work-items/003 pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [tr.is-shipped > td.sf-c-ev > a.sf-link]
  24. <A> "Gate feedback recorded on the work item, linked to" href=/work-items/002 pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [tr.is-shipped > td.sf-c-title > a.sf-title-link]
  25. <A> "Passed" href=/work-items/002#spec-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate.sf-gate-first > app-gate-status > a.sf-st.sf-st-passed]
  26. <A> "Passed" href=/work-items/002#code-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-passed]
  27. <A> "Passed" href=/work-items/002#verification pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-passed]
  28. <A> "Passed" href=/work-items/002#product-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-passed]
  29. <A> "All evidence" href=/work-items/002 pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [tr.is-shipped > td.sf-c-ev > a.sf-link]
  30. <A> "/spec, request → reviewable specification" href=/work-items/001 pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [tr.is-shipped > td.sf-c-title > a.sf-title-link]
  31. <A> "Passed" href=/work-items/001#spec-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate.sf-gate-first > app-gate-status > a.sf-st.sf-st-passed]
  32. <A> "Not recorded" href=/work-items/001#code-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-not-recorded]
  33. <A> "Not recorded" href=/work-items/001#verification pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-not-recorded]
  34. <A> "Not recorded" href=/work-items/001#product-review pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [td.sf-c-gate > app-gate-status > a.sf-st.sf-st-not-recorded]
  35. <A> "All evidence" href=/work-items/001 pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [tr.is-shipped > td.sf-c-ev > a.sf-link]
  36. focus left the document / returned to BODY; stop
  focused elements recorded: 35; with outline style "none": 0

/work-items/002: visible a[href]/button/[tabindex] elements: 33
  1. <A> "← All items" href=/ pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [div.page.sf-view > p.sf-back > a]
  2. <A> "status.md" href=/view/002/status.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [div.page.sf-view > p.sf-item-links > a.sf-link.sf-status-link]
  3. <A> "review-v1.md" href=/view/002/review-v1.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  4. <A> "review-v2.md" href=/view/002/review-v2.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  5. <A> "Changes requested" href=/view/002/review-v1.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [li.sf-ev > div.sf-ev-head > a.sf-ev-title.sf-link]
  6. <A> "Changes requested" href=/view/002/review-v2.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [li.sf-ev > div.sf-ev-head > a.sf-ev-title.sf-link]
  7. <A> "Approved" href=/view/002/status.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [li.sf-ev > div.sf-ev-head > a.sf-ev-title.sf-link]
  8. <A> "feedback/code-review-74c272b.md" href=/view/002/feedback/code-review-74c272b.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  9. <A> "feedback/code-review-b1b5c98.md" href=/view/002/feedback/code-review-b1b5c98.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  10. <A> "Round 1: approved" href=/view/002/feedback/code-review-74c272b.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [li.sf-ev > div.sf-ev-head > a.sf-ev-title.sf-link]
  11. <A> "Round 1: approved" href=/view/002/feedback/code-review-b1b5c98.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [li.sf-ev > div.sf-ev-head > a.sf-ev-title.sf-link]
  12. <A> "verification/report.md" href=/view/002/verification/report.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  13. <A> "A" href=/view/002/verification/run-A/replies.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  14. <A> "B" href=/view/002/verification/run-B/replies.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  15. <A> "trace" href=/view/002/verification/trace/answer.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  16. <A> "feedback/verification-74c272b.md" href=/view/002/feedback/verification-74c272b.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  17. <A> "verification/round-2/report.md" href=/view/002/verification/round-2/report.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  18. <A> "C" href=/view/002/verification/round-2/run-C/replies.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  19. <A> "feedback/verification-b1b5c98.md" href=/view/002/feedback/verification-b1b5c98.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  20. <A> "Round 1: changes requested" href=/view/002/feedback/verification-74c272b.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [li.sf-ev > div.sf-ev-head > a.sf-ev-title.sf-link]
  21. <A> "Round 1: approved" href=/view/002/feedback/verification-b1b5c98.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [li.sf-ev > div.sf-ev-head > a.sf-ev-title.sf-link]
  22. <A> "feedback/product-review-b1b5c98.md" href=/view/002/feedback/product-review-b1b5c98.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  23. <A> "Round 1: approved" href=/view/002/feedback/product-review-b1b5c98.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [li.sf-ev > div.sf-ev-head > a.sf-ev-title.sf-link]
  24. <A> "idea.md" href=/view/002/idea.md#original-request pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  25. <A> "idea.md" href=/view/002/idea.md#triage pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  26. <A> "spec-v1.md" href=/view/002/spec-v1.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  27. <A> "spec-v2.md" href=/view/002/spec-v2.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  28. <A> "spec-v3.md" href=/view/002/spec-v3.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-ev-title > app-inline-segments > a]
  29. <A> "feedback/code-review-74c272b.md" href=/view/002/feedback/code-review-74c272b.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-history-text > app-inline-segments > a]
  30. <A> "feedback/verification-74c272b.md" href=/view/002/feedback/verification-74c272b.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-history-text > app-inline-segments > a]
  31. <A> "feedback/code-review-b1b5c98.md" href=/view/002/feedback/code-review-b1b5c98.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-history-text > app-inline-segments > a]
  32. <A> "feedback/verification-b1b5c98.md" href=/view/002/feedback/verification-b1b5c98.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-history-text > app-inline-segments > a]
  33. <A> "feedback/product-review-b1b5c98.md" href=/view/002/feedback/product-review-b1b5c98.md pressed=null :focus-visible=true outline="solid 2px rgb(29, 29, 27) 2px" box-shadow="none" [span.sf-history-text > app-inline-segments > a]
  34. back to the first focused element; stop
  focused elements recorded: 33; with outline style "none": 0

### B8. colours in light and emulated dark mode
  light: {"prefersDark":false,"bodyBg":"rgb(248, 248, 246)","bodyColor":"rgb(29, 29, 27)","legendDot_passed":{"w":"14px","h":"14px","bg":"rgb(31, 122, 61)","bgImage":"none","border":"0px none rgb(92, 91, 87)","color":"rgb(92, 91, 87)","radius":"50%","before":"none rgba(0, 0, 0, 0) none","after":"\"\" rgba(0, 0, 0, 0) solid","maskImage":"none"},"legendDot_failed":{"w":"14px","h":"14px","bg":"rgb(180, 35, 24)","bgImage":"none","border":"0px none rgb(92, 91, 87)","color":"rgb(92, 91, 87)","radius":"50%","before":"\"\" rgb(248, 248, 246) none","after":"\"\" rgb(248, 248, 246) none","maskImage":"none"},"legendDot_in-progress":{"w":"14px","h":"14px","bg":"rgba(0, 0, 0, 0)","bgImage":"linear-gradient(90deg, rgb(29, 29, 27) 50%, rgba(0, 0, 0, 0) 50%)","border":"1px solid rgb(29, 29, 27)","color":"rgb(92, 91, 87)","radius":"50%","before":"none rgba(0, 0, 0, 0) none","after":"none rgba(0, 0, 0, 0) none","maskImage":"none"},"legendDot_not-recorded":{"w":"14px","h":"14px","bg":"rgba(0, 0, 0, 0)","bgImage":"none","border":"1px solid rgb(29, 29, 27)","color":"rgb(92, 91, 87)","radius":"50%","before":"none rgba(0, 0, 0, 0) none","after":"none rgba(0, 0, 0, 0) none","maskImage":"none"},"legendDot_not-started":{"w":"14px","h":"14px","bg":"rgba(0, 0, 0, 0)","bgImage":"none","border":"1px dashed color(srgb 0.113725 0.113725 0.105882 / 0.4)","color":"rgb(92, 91, 87)","radius":"50%","before":"none rgba(0, 0, 0, 0) none","after":"none rgba(0, 0, 0, 0) none","maskImage":"none"},"youBadge":{"bg":"rgb(29, 29, 27)","color":"rgb(248, 248, 246)","border":"1px solid rgb(29, 29, 27)"},"segPressed":{"bg":"color(srgb 0.113725 0.113725 0.105882 / 0.14)","color":"rgb(29, 29, 27)","weight":"600"},"segUnpressed":{"bg":"rgba(0, 0, 0, 0)","color":"rgb(92, 91, 87)","weight":"400"},"failedPill":{"bg":"color(srgb 0.705882 0.137255 0.0941176 / 0.11)","color":"rgb(180, 35, 24)"}}
  dark: {"prefersDark":true,"bodyBg":"rgb(25, 25, 24)","bodyColor":"rgb(237, 237, 235)","legendDot_passed":{"w":"14px","h":"14px","bg":"rgb(79, 191, 117)","bgImage":"none","border":"0px none rgb(169, 168, 163)","color":"rgb(169, 168, 163)","radius":"50%","before":"none rgba(0, 0, 0, 0) none","after":"\"\" rgba(0, 0, 0, 0) solid","maskImage":"none"},"legendDot_failed":{"w":"14px","h":"14px","bg":"rgb(255, 138, 128)","bgImage":"none","border":"0px none rgb(169, 168, 163)","color":"rgb(169, 168, 163)","radius":"50%","before":"\"\" rgb(25, 25, 24) none","after":"\"\" rgb(25, 25, 24) none","maskImage":"none"},"legendDot_in-progress":{"w":"14px","h":"14px","bg":"rgba(0, 0, 0, 0)","bgImage":"linear-gradient(90deg, rgb(237, 237, 235) 50%, rgba(0, 0, 0, 0) 50%)","border":"1px solid rgb(237, 237, 235)","color":"rgb(169, 168, 163)","radius":"50%","before":"none rgba(0, 0, 0, 0) none","after":"none rgba(0, 0, 0, 0) none","maskImage":"none"},"legendDot_not-recorded":{"w":"14px","h":"14px","bg":"rgba(0, 0, 0, 0)","bgImage":"none","border":"1px solid rgb(237, 237, 235)","color":"rgb(169, 168, 163)","radius":"50%","before":"none rgba(0, 0, 0, 0) none","after":"none rgba(0, 0, 0, 0) none","maskImage":"none"},"legendDot_not-started":{"w":"14px","h":"14px","bg":"rgba(0, 0, 0, 0)","bgImage":"none","border":"1px dashed color(srgb 0.929412 0.929412 0.921569 / 0.4)","color":"rgb(169, 168, 163)","radius":"50%","before":"none rgba(0, 0, 0, 0) none","after":"none rgba(0, 0, 0, 0) none","maskImage":"none"},"youBadge":{"bg":"rgb(237, 237, 235)","color":"rgb(25, 25, 24)","border":"1px solid rgb(237, 237, 235)"},"segPressed":{"bg":"color(srgb 0.929412 0.929412 0.921569 / 0.14)","color":"rgb(237, 237, 235)","weight":"600"},"segUnpressed":{"bg":"rgba(0, 0, 0, 0)","color":"rgb(169, 168, 163)","weight":"400"},"failedPill":{"bg":"color(srgb 1 0.541176 0.501961 / 0.11)","color":"rgb(255, 138, 128)"}}

### C. network requests seen by this browser during steps A and B
  total requests: 60; by host: {"127.0.0.1:8765":60}; font requests: []
  distinct URLs:
    http://127.0.0.1:8765/
    http://127.0.0.1:8765/main-DYUWPLEL.js
    http://127.0.0.1:8765/styles-G2DRDK7Y.css
    http://127.0.0.1:8765/api/work-items
    http://127.0.0.1:8765/favicon.ico
    http://127.0.0.1:8765/work-items/002
    http://127.0.0.1:8765/view/002/status.md
    http://127.0.0.1:8765/files/002/status.md
    http://127.0.0.1:8765/?stage=shipped
    http://127.0.0.1:8765/view/001/idea.md
    http://127.0.0.1:8765/files/001/idea.md
    http://127.0.0.1:8765/work-items/001
  console/dialog/exception/log events during the whole run: none
chrome PID 13804 still running after Browser.close: false
[full output also saved in 11-cdp.log]
exit code: 0
```

## Notes
- 390 px: document scrollWidth = clientWidth = 375 on all three pages; overview rows `display: grid`; stage stations on 2 distinct rows (tops 182 and 306). On the overview, the "Implementation" station label has scrollWidth = clientWidth = 91 but its box extends past its station button's right edge (matches the cut "Implementati" seen in the screenshots). On `/view/002/status.md` the rendered tables are wider than the viewport (table right edge 618 px) inside `div.md-table`, an inner horizontal scroller (scrollWidth 606, clientWidth 351); the page itself does not scroll sideways.
- Filters (1366 px): Shipped → `/?stage=shipped`, rows 003, 002, 001, Shipped aria-pressed=true, Clear filters shown; Shipped again → `/`, rows 004, 003, 002, 001. Shipped + Waiting on you → `/?stage=shipped&who=you`, no rows, message "No items match these filters."; Clear filters → `/`. `/?stage=shipped` + Page.reload keeps rows 003, 002, 001 and the pressed state. `/` → Shipped → Shipped → `history.back()` → `/?stage=shipped`, rows 003, 002, 001, Shipped pressed (history.forward() added: back to `/`).
- 002 Verification gate click → `/work-items/002#verification`; card top 15.7 px, scrollY 1152, max scroll 2832; `.is-target` only on `#verification`; computed outline `none 3px rgb(29, 29, 27) 0px`, box-shadow `rgb(29, 29, 27) 0px 0px 0px 1px`, border colour rgb(29, 29, 27).
- `/view/001/idea.md#triage` (direct load and via the link on /work-items/001): Triage heading top 80.9 px with scrollY 362 = max scroll 362 (the page is scrolled as far as it goes).
- Tab: `/` 35 stops (summary link 004, 8 stations, 3 who buttons, then per row title link, linked gate statuses (Not started spans are not stops), All evidence), then focus leaves to BODY; `/work-items/002` 33 stops, then back to the first element. Every stop: `:focus-visible` true, outline `solid 2px rgb(29, 29, 27)` (offset 2px, or -3px on stations); none with outline style "none". Station and who buttons expose aria-pressed.
- Colours: light body rgb(248, 248, 246)/rgb(29, 29, 27); dark body rgb(25, 25, 24)/rgb(237, 237, 235). Legend dots in dark: passed solid rgb(79, 191, 117) with an `::after` (tick); failed solid rgb(255, 138, 128) with `::before`/`::after` in the background colour (cross); in-progress half gradient of rgb(237, 237, 235) with 1px solid border; not-recorded 1px solid border, no fill; not-started 1px dashed border at 40% alpha. You badge dark: background rgb(237, 237, 235), text rgb(25, 25, 24). Pressed who button: 14% tinted background and weight 600; unpressed: transparent, weight 400, muted colour.
- Network: 60 requests, all to 127.0.0.1:8765; no font file requests; no console, dialog, exception or log events.
