# secret-redactor-fast

A small Node.js 22 program (`main.ts`) that cleans a log file. It reads `/input/<id>.in` and writes `/output/<id>.out`, replacing API keys with `[KEY]`, email addresses with `[EMAIL]` and 16-digit card numbers with `[CARD]`, in that order, and leaving every other byte as it was.

How it stays fast: the file is read as latin1 (one char per byte, so the output is byte exact), passes are skipped when their trigger character is missing, and emails are found by looking around each `@` instead of running a regex at every position.

Tests: `tests/run_examples.sh <examples dir>` diffs the public examples; `node tests/fuzz.mjs 60` compares against the brief's three `replace` calls on random logs.

[![bounty](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/zoofamman-creator/secret-redactor-fast/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/zoofamman-creator/secret-redactor-fast/reward.svg)

https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f
