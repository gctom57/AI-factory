# Recording helper. Source it, then:
#   rec <md-file> <cwd> '<command>'          runs the command with bash -o pipefail -c in <cwd>,
#                                            appends command, cwd, output and exit code to <md-file>
#   LOG=<file> HEAD=<n> rec ...              also saves the full output to <file> and puts only the
#                                            first <n> lines (plus the last 15) in the Markdown, marked as an excerpt
W=/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2
R=$W/run-A
C=$W/repo
D=$C/tools/dashboard
rec() {
  local md="$1" cwd="$2" cmd="$3" out code tmp
  tmp=$(mktemp)
  ( cd "$cwd" && bash -o pipefail -c "$cmd" ) > "$tmp" 2>&1
  code=$?
  {
    echo
    echo "cwd: \`$cwd\`"
    echo '```'
    echo "\$ $cmd"
    if [ -n "$LOG" ]; then
      cp "$tmp" "$LOG"
      local n; n=$(wc -l < "$tmp")
      if [ "$n" -gt "${HEAD:-40}" ]; then
        head -n "${HEAD:-40}" "$tmp"
        echo "[... excerpt: lines 1-${HEAD:-40} and the last 15 of $n lines; full output in $(basename "$LOG") ...]"
        tail -n 15 "$tmp"
      else
        cat "$tmp"
        echo "[full output also saved in $(basename "$LOG")]"
      fi
    else
      cat "$tmp"
    fi
    echo "exit code: $code"
    echo '```'
  } >> "$md"
  cat "$tmp" | head -c "${ECHO:-6000}"
  echo "[exit $code]"
  rm -f "$tmp"
  return 0
}
