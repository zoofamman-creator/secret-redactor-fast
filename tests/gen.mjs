// Generates a random log (default ~4 MiB) full of matches and near-misses. Usage: node tests/gen.mjs <bytes> <seed> > file
let s = Number(process.argv[3] || 1) >>> 0;
const r = (n) => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0), (s >>> 8) % n);
const pick = (a) => a[r(a.length)];
const AL = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const str = (cs, n) => { let o = ''; for (let i = 0; i < n; i++) o += cs[r(cs.length)]; return o; };
const dig = (n) => str('0123456789', n);
const gap = () => pick(['', '-', ' ', '', '-']);
const card = () => dig(4) + gap() + dig(4) + gap() + dig(4) + gap() + dig(4);
const key = () => pick(['sk', 'pk', 'mfk', 'SK', 'sk-', 'sk.']) + pick(['_', '_', '_live_', '_test_']) + str(AL + '_-', r(30));
const email = () => str(AL + '._%+-', 1 + r(12)) + '@' + str(AL + '.-', 1 + r(10)) + pick(['.com', '.CO', '.org1', '.x', '.museum', '.com.x']);
const words = ['user', 'GET', '/api/v1', 'disk_usage_total', 'ok=200', 'é', '日本', '😀', 'id=', 'Ünï', 'bob@localhost', '@h', 'tok', ' ', '"', '{', '}', ',', '='];
const target = Number(process.argv[2] || 4e6);
const out = [];
let n = 0;
while (n < target) {
  let l = '';
  const k = 2 + r(8);
  for (let i = 0; i < k; i++) {
    const t = r(10);
    l += t < 2 ? key() : t < 4 ? email() : t < 6 ? card() : t < 7 ? dig(15 + r(4)) : pick(words);
    l += pick(['', ' ', ' ', '=', '"', ',']);
  }
  l += pick(['\n', '\n', '\r\n']);
  out.push(l);
  n += l.length;
}
let o = out.join('');
if (r(2)) o = o.replace(/\r?\n$/, '');
process.stdout.write(o);
