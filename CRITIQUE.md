# Critique of the first main.ts (three chained replaces)

Correctness: matches the brief by construction (same regexes, same order). Passes all 4 examples. One risk: utf8 decode/encode is lossless for valid UTF-8, so no issue.

Speed (4 MB generated log, in-process, latin1 string): keys 7 ms, emails ~70 ms, cards ~23 ms. The email regex is the hot spot: it starts an attempt at every character of a word and scans to the end of the word before failing, so cost grows with word length squared. Decoding as utf8 vs latin1 is a small extra cost too.

Plan for revision: read/write as latin1 (byte exact, bytes >= 0x80 are non-word as in the non-`u` patterns), skip passes with indexOf prefilters, and replace the email regex with an indexOf('@') scanner that reads back for the local part and forward for the domain, reproducing the regex's greedy/backtracking result (largest dot followed by two letters). Verify against the reference regexes by fuzzing.
