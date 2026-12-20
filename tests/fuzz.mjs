// Fuzz: compare main.ts output with the brief's three replace calls on generated logs.
// Usage: node tests/fuzz.mjs [rounds]
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const T = mkdtempSync(join(tmpdir(), 'fz-'));
mkdirSync(join(T, 'in')); mkdirSync(join(T, 'out'));
const src = readFileSync(join(here, '..', 'main.ts'), 'utf8').replaceAll("'/input'", `'${T}/in'`).replaceAll('/output/', `${T}/out/`);
writeFileSync(join(T, 'main.ts'), src);
const ref = (t) => t
  .replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');
const rounds = Number(process.argv[2] || 30);
let bad = 0;
for (let i = 1; i <= rounds; i++) {
  const size = i % 3 === 0 ? 3000 : i % 3 === 1 ? 200000 : 1500000;
  const input = execFileSync('node', [join(here, 'gen.mjs'), String(size), String(i)], { maxBuffer: 1 << 28 });
  writeFileSync(join(T, 'in', 'x.in'), input);
  execFileSync('node', [join(T, 'main.ts')], { stdio: 'ignore' });
  const got = readFileSync(join(T, 'out', 'x.out'));
  const want = Buffer.from(ref(input.toString('utf8')), 'utf8');
  if (!got.equals(want)) { bad++; console.log('MISMATCH seed', i); }
}
rmSync(T, { recursive: true });
console.log(bad ? `${bad} mismatches` : `fuzz ok (${rounds} rounds)`);
process.exit(bad ? 1 : 0);
