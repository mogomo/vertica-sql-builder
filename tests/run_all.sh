#!/bin/bash
# Tests vertica_sql_builder_26_3.html (or another page: run_all.sh NAME.html) in headless Chrome: 8 independent parts at the same time, about 20 seconds.
# Needs Node 22+ and Google Chrome (Mac path). Screenshots and logs go to a new temporary folder.
cd "$(dirname "$0")" || exit 1
out=$(mktemp -d); fail=0; T="nav edit combo tour topic build tree all"
for t in $T; do node $t.mjs "$out" $1 > "$out/$t.txt" 2>&1 & done; wait
for t in $T; do
  echo "[$t] $(tail -1 "$out/$t.txt")"; tail -1 "$out/$t.txt" | grep -q "ALL PASSED" || { fail=1; grep -E "FAIL|Error" "$out/$t.txt"; }
done
echo "Screenshots and logs: $out"; exit $fail
