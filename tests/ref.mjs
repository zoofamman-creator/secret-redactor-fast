// Reference: the brief's three replace calls. Usage: node tests/ref.mjs <in> <out>
import { readFileSync, writeFileSync } from 'node:fs';
const t = readFileSync(process.argv[2], 'utf8');
writeFileSync(process.argv[3], t
  .replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]'));
