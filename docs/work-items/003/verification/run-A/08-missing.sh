#!/bin/bash
R=C:/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-003/repo
O=C:/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-003/run-A
W=$R/docs/work-items
CR=$(printf '\r')
echo "# Step 8: incomplete work items (script: O/08-missing.sh)"
echo "Note: try 1 aborted with a shell quoting error after creating 004/ and 005/ (both deleted, git status clean)."
echo "Try 2 built 005/status.md with grep -v, but the result was LF-only (Git Bash grep dropped the CRs); 004/005 deleted again (git status clean)."
echo "This is try 3: 005/status.md is built with node (O/08-make005.cjs), which keeps the CRLF line endings."
echo
echo "\$ mkdir R/docs/work-items/004 && printf '# 004 — Idea\n' > R/docs/work-items/004/idea.md"
mkdir "$W/004" && printf '# 004 — Idea\n' > "$W/004/idea.md"; echo "exit code: $?"
echo "\$ mkdir R/docs/work-items/005 && node O/08-make005.cjs R/docs/work-items/003/status.md R/docs/work-items/005/status.md   (copy, dropping lines matching /^- \*\*Next actor:\*\*/)"
mkdir "$W/005" && node "$O/08-make005.cjs" "$W/003/status.md" "$W/005/status.md"; echo "exit code: $?"
n3=$(wc -l < "$W/003/status.md"); n5=$(wc -l < "$W/005/status.md"); na=$(grep -c 'Next actor' "$W/005/status.md"); nc3=$(grep -c "${CR}\$" "$W/003/status.md"); nc5=$(grep -c "${CR}\$" "$W/005/status.md")
echo "Lines: 003/status.md=$n3 (CRLF $nc3), 005/status.md=$n5 (CRLF $nc5); lines containing 'Next actor' in 005: $na"
echo "\$ diff R/docs/work-items/003/status.md R/docs/work-items/005/status.md"
diff "$W/003/status.md" "$W/005/status.md" | tr -d '\r'; echo "diff exit code: ${PIPESTATUS[0]}"
echo
echo "\$ curl --path-as-is -s http://127.0.0.1:8765/api/work-items   (ids, then full objects for 004 and 005)"
curl --path-as-is -s http://127.0.0.1:8765/api/work-items > "$O/.api08.json"; echo "curl exit code: $?"
node "$O/08-extract.cjs" "$O/.api08.json"; echo "exit code: $?"
rm -f "$O/.api08.json"
echo
echo "\$ rm -rf R/docs/work-items/004 R/docs/work-items/005"
rm -rf "$W/004" "$W/005"; echo "exit code: $?"
echo "\$ git -C R status --porcelain"
git -C "$R" status --porcelain; echo "exit code: $?"
