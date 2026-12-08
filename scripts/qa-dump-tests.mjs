import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENG_DIR = path.join(ROOT, 'tools/library/engines');
global.LIB_REG = []; global.LIB_FILES = {};
for (const f of fs.readdirSync(ENG_DIR).filter(f => f.endsWith('.js')).sort()) await import('file://' + path.join(ENG_DIR, f));
const out = {};
for (const t of global.LIB_REG) {
  out[t.slug] = {
    cat: t.cat,
    fields: (t.fields || []).map(f => ({ k: f.k, type: f.type, required: !!f.required, accept: f.accept || '', multi: !!f.multi, options: (f.options || []).map(o => o.value) })),
    tests: (t.tests || []).map(x => ({ in: x.in || null, out: x.out !== undefined ? x.out : null, has: x.has !== undefined ? x.has : null, re: x.re ? String(x.re) : null, check: x.check || null, kind: x.kind || 'plain' }))
  };
}
fs.writeFileSync('/tmp/qa-tests.json', JSON.stringify(out));
console.log('tools', Object.keys(out).length, 'with tests', Object.values(out).filter(t => t.tests.length).length);
