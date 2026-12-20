#!/bin/bash
# Run main.ts on each example and compare bytes with the expected output.
# /input and /output are rewritten to temp dirs in a temp copy of main.ts.
# Usage: tests/run_examples.sh <examples dir>
EX=${1:?examples dir}
HERE=$(cd "$(dirname "$0")/.." && pwd)
T=$(mktemp -d)
sed "s#'/input'#'$T/in'#; s#/output/#$T/out/#" "$HERE/main.ts" > "$T/main.ts"
fail=0
for f in "$EX"/input/*.in; do
  id=$(basename "$f" .in)
  rm -rf "$T/in" "$T/out"; mkdir -p "$T/in" "$T/out"
  cp "$f" "$T/in/$id.in"
  node "$T/main.ts" </dev/null
  if cmp -s "$T/out/$id.out" "$EX/reference/$id.out"; then echo "PASS $id"; else echo "FAIL $id"; fail=1; fi
done
rm -rf "$T"
exit $fail
