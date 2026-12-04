#!/usr/bin/env bash
# Hook: a post batch changed -> rebuild the catalog and enforce the safety rules.
HOOK=catalog-check; source "$(dirname "$0")/lib.sh"
out=$(npx tsx scripts/build-catalog.ts 2>&1 && npx tsx scripts/validate-posts.ts 2>&1) || fail "$(echo "$out" | tail -20)"
ok "$(echo "$out" | grep -E '^posts:' | head -1) - catalog OK"
