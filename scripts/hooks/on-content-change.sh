#!/usr/bin/env bash
# Hook: a post batch changed -> rebuild the catalog and enforce the safety rules.
cd "$(dirname "$0")/../.." || exit 0
out=$(npx tsx scripts/build-catalog.ts 2>&1 && npx tsx scripts/validate-posts.ts 2>&1)
code=$?
if [ $code -ne 0 ]; then echo "CATALOG CHECK FAILED (fix before continuing):"; echo "$out" | tail -20; else echo "$out" | tail -2; fi
exit 0
