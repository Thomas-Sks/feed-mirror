#!/usr/bin/env bash
# Hook: the simulation engine changed -> engine tests + calibration of the 3 feeds (brief: verify every model change).
cd "$(dirname "$0")/../.." || exit 0
tests=$(npx vitest run tests/engine.test.ts 2>&1); t=$?
cal=$(npx tsx scripts/calibrate.ts 2>&1 | sed 's/| tunnel.*grade/| grade/')
[ $t -ne 0 ] && { echo "ENGINE TESTS FAILED:"; echo "$tests" | grep -E "FAIL|AssertionError|expected" | head -15; } || echo "engine tests OK"
echo "$cal"
exit 0
