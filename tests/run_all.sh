#!/bin/bash
# Tests vertica_sql_builder_26_3.html (or another page: run_all.sh NAME.html) in headless Chrome: independent parts at the same time, about 20 seconds.
# Needs Node 22+ and Google Chrome (Mac path). Screenshots and logs go to a new temporary folder.
cd "$(dirname "$0")" || exit 1
P=${1:-vertica_sql_builder_26_3.html}; out=$(mktemp -d); fail=0; T="nav edit tour topic build tree all plus nest lists clauses"; R="$T combo0 combo1 tabs1500 tabs1000 tabs380"
for t in $T; do node $t.mjs "$out" $P > "$out/$t.txt" 2>&1 & done
for i in 0 1; do node combo.mjs "$out" $P $i 2 > "$out/combo$i.txt" 2>&1 & done
n=0; for w in 1500 1000 380; do node tabs.mjs "$out" $P $((9471+n)) $w > "$out/tabs$w.txt" 2>&1 & n=$((n+1)); done
n=0; for w in 1500 1000 560 380; do node layout.mjs "$out" $P $((9433+n)) $w > "$out/layout$w.txt" 2>&1 & n=$((n+1)); R="$R layout$w"; done; wait
for t in $R; do
  echo "[$t] $(tail -1 "$out/$t.txt")"; tail -1 "$out/$t.txt" | grep -q "ALL PASSED" || { fail=1; grep -E "FAIL|Error|problems" "$out/$t.txt"; }
done
echo "Screenshots and logs: $out"; exit $fail
