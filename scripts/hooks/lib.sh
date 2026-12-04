# Shared helpers for the Kiro hooks. Success: one line on stdout, exit 0.
# Failure: details on stderr and exit 1, which Kiro shows as a warning (stdout is not guaranteed to reach the agent).
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 0
mkdir -p "$ROOT/.cache"; LOG="$ROOT/.cache/hook-runs.log" # outside .kiro: nothing under .kiro may be git-ignored
INPUT="$(cat 2>/dev/null || true)"
# File path from the hook's JSON on stdin (path, file_path or tool_input.path), if any.
HOOK_FILE="$(printf '%s' "$INPUT" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s);const p=j.path??j.file_path??j.tool_input?.path??j.tool_input?.file_path??"";process.stdout.write(String(p))}catch{}})' 2>/dev/null)"
log() { printf '%s %s %s %s\n' "$(date -Iseconds)" "$1" "$2" "${HOOK_FILE:--}" >> "$LOG"; }
ok() { log "$HOOK" OK; echo "$HOOK: $1"; exit 0; }
fail() { log "$HOOK" FAIL; { echo "$HOOK FAILED: fix before continuing"; echo "$1"; } >&2; exit 1; }
