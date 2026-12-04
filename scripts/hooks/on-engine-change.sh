#!/usr/bin/env bash
# Hook: the simulation engine changed -> engine tests + calibration of the 3 feeds (brief: verify every model change).
HOOK=engine-calibration; source "$(dirname "$0")/lib.sh"
tests=$(npx vitest run tests/engine.test.ts 2>&1) || fail "$(echo "$tests" | grep -E 'FAIL|AssertionError|expected' | head -15)"
cal=$(npx tsx scripts/calibrate.ts 2>&1 | sed 's/| segregation.*grade/| grade/')
ok "engine tests OK"$'\n'"$cal"
