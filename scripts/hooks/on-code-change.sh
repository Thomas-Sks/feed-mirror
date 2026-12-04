#!/usr/bin/env bash
# Hook: a .ts/.vue file changed -> ESLint on that file (or src + server), then the project type-check.
HOOK=lint-and-types; source "$(dirname "$0")/lib.sh"
case "$HOOK_FILE" in *.ts|*.vue) target="$HOOK_FILE" ;; *) target="src server" ;; esac
lint=$(npx eslint $target 2>&1); l=$?
types=$(npx vue-tsc --noEmit 2>&1); t=$?
msg=""
[ $l -ne 0 ] && msg+="ESLint:"$'\n'"$(echo "$lint" | tail -20)"$'\n'
[ $t -ne 0 ] && msg+="Types:"$'\n'"$(echo "$types" | head -20)"
[ -n "$msg" ] && fail "$msg"
ok "lint + types OK ($target)"
