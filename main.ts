import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const dir = '/input';
const id = readdirSync(dir).find((f) => f.endsWith('.in'))!.slice(0, -3);
// latin1: one char per byte, so the round trip is byte exact. Every byte >= 0x80 is a
// non-word, non-pattern character, which is how the (non-u) patterns see non-ASCII text.
let s = readFileSync(`${dir}/${id}.in`, 'latin1');

if (s.indexOf('_') !== -1) s = s.replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
if (s.indexOf('@') !== -1) s = redactEmails(s);
s = s.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');
writeFileSync(`/output/${id}.out`, s, 'latin1');

// Same result as .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]'),
// but only looks around each '@'.
function redactEmails(t: string): string {
  const LOCAL = new Uint8Array(256); // [A-Za-z0-9._%+-]
  const DOM = new Uint8Array(256); // [A-Za-z0-9.-]
  const ALPHA = new Uint8Array(256); // [A-Za-z]
  for (let c = 48; c < 58; c++) LOCAL[c] = DOM[c] = 1;
  for (let c = 65; c < 91; c++) LOCAL[c] = DOM[c] = ALPHA[c] = ALPHA[c + 32] = LOCAL[c + 32] = DOM[c + 32] = 1;
  for (const ch of '._%+-') LOCAL[ch.charCodeAt(0)] = 1;
  for (const ch of '.-') DOM[ch.charCodeAt(0)] = 1;

  const n = t.length;
  const parts: string[] = [];
  let copied = 0; // output is written up to here
  let minStart = 0; // end of the previous match: matches cannot overlap
  let pos = 0;
  for (;;) {
    const at = t.indexOf('@', pos);
    if (at === -1) break;
    pos = at + 1;
    let st = at;
    while (st > minStart && LOCAL[t.charCodeAt(st - 1)]) st--;
    if (st === at) continue;
    let e = at + 1;
    while (e < n && DOM[t.charCodeAt(e)]) e++;
    // greedy domain gives back characters: the last '.' (not first char) followed by two letters
    let p = e - 3;
    for (; p > at + 1; p--) {
      if (t.charCodeAt(p) === 46 && ALPHA[t.charCodeAt(p + 1)] && ALPHA[t.charCodeAt(p + 2)]) break;
    }
    if (p <= at + 1) continue;
    let q = p + 3;
    while (q < e && ALPHA[t.charCodeAt(q)]) q++;
    if (st > copied) parts.push(t.slice(copied, st));
    parts.push('[EMAIL]');
    copied = minStart = pos = q;
  }
  if (copied === 0) return t;
  parts.push(t.slice(copied));
  return parts.join('');
}
