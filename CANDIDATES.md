# Candidate approaches

1. **Three chained `replace` calls on a UTF-8 string** (the brief verbatim). + Obviously correct. - Decodes/encodes UTF-8; regex engine tries every position.
2. **Same, but read/write as latin1** (bytes map 1:1 to chars). + One-byte strings are faster, no decode cost, byte-exact round trip; bytes >= 0x80 are non-word chars as in the non-`u` patterns. - Need care that nothing else assumes Unicode.
3. **Combined alternation in one pass.** + One scan. - Wrong: later passes must see earlier output (brief forbids it).
4. **Per-line regex with a skip when a line has no `_`, `@` or digit.** + Skips boring lines. - Line splitting overhead; measured slower in the rules text.
5. **exec loop collecting matches, rebuild from pieces.** + Avoids replace overhead. - About the same speed as 1.
6. **Hand-written byte scanner per pass.** + No regex engine. - Slow in JS (about 0.49s CPU per the rules), more bug risk.
7. **Sticky regex tried at every position.** - Far too slow.
8. **Prefilter with `indexOf`**: skip the key pass if the text has no `_`, the email pass if no `@`, the card pass if no digit. + Free on tiny inputs. - No help on big real logs.
9. **Anchor on rare characters**: find `@` or `_` with indexOf, expand outward manually. + Touches few bytes. - Backward expansion of emails and greedy backtracking details are easy to get wrong.
10. **Chunked reading in pieces.** - Risks cutting characters and matches across chunk borders; no gain.
11. **Worker threads for parallel passes.** - Passes are sequentially dependent; 1 CPU; start-up cost.
12. **Rewrite regexes to be cheaper for V8** (e.g. email as `[..]+@` leading to heavy backtracking vs. keying on `@`). + Possible gains. - Must keep identical semantics; test against the reference regex on random input.

Choice: 1 first, then 2 + 8 (and 12 only if measured to help).
