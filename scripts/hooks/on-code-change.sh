#!/usr/bin/env bash
# Hook: a .ts/.vue file changed -> ESLint on that file, then the project type-check.
cd "$(dirname "$0")/../.." || exit 0
file=$(cat | sed -n 's/.*"\(file_\)\?path"[^"]*"\([^"]*\.\(ts\|vue\)\)".*/\2/p' | head -1)
lint_target=${file:-src server}
lint=$(npx eslint $lint_target 2>&1); l=$?
types=$(npx vue-tsc --noEmit 2>&1); t=$?
[ $l -ne 0 ] && { echo "ESLINT ERRORS:"; echo "$lint" | tail -20; }
[ $t -ne 0 ] && { echo "TYPE ERRORS:"; echo "$types" | head -20; }
[ $l -eq 0 ] && [ $t -eq 0 ] && echo "lint + types OK"
exit 0
