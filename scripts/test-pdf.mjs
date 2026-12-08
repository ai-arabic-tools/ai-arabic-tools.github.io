/* اختبار أدوات PDF في Node باستخدام pdf-lib — بيكتب preview/data/library-pdf-tests.json */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const PDFLib = require('../vendor/pdf-lib.min.js');
global.PDFLib = PDFLib;
global.LIB_REG = []; global.LIB_FILES = {};
const ENG = path.join(ROOT, 'tools/library/engines');
for (const f of fs.readdirSync(ENG).filter(f => f.endsWith('.js')).sort()) {
  await import('file://' + path.join(ENG, f));
}
const tools = global.LIB_REG.filter(t => t.tests && t.tests[0] && t.tests[0].kind === 'pdf');

const mkPdf = async (pages) => {
  const doc = await PDFLib.PDFDocument.create();
  for (let i = 0; i < pages; i++) {
    const p = doc.addPage([595.28, 841.89]);
    p.drawText('page ' + (i + 1), { x: 50, y: 700, size: 24, font: await doc.embedFont(PDFLib.StandardFonts.Helvetica) });
  }
  return new Uint8Array(await doc.save());
};
const fileOf = (bytes, name) => ({ name, size: bytes.length, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
const bytesOut = async (r) => new Uint8Array(await r.blob.arrayBuffer());

const pdf3rot = async () => {
  const doc = await PDFLib.PDFDocument.create();
  const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  for (let i = 0; i < 3; i++) {
    const p = doc.addPage([595.28, 841.89]);
    p.setRotation(PDFLib.degrees(i * 90));
    p.drawText('page ' + (i + 1), { x: 50, y: 700, size: 24, font });
  }
  return new Uint8Array(await doc.save());
};
const pdf2 = await mkPdf(2);
const f3rot = fileOf(await pdf3rot(), 'three.pdf');
const f2 = fileOf(pdf2, 'two.pdf');

const checks = {
  'pdf-merge': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 4 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-info': async (r) => (String(r.out).includes('عدد الصفحات: 2') ? [] : ['out=' + r.out]),
  'pdf-extract-pages': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 1 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-delete-pages': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 1 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-rotate': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); const a = d.getPages()[0].getRotation().angle; return a === 90 ? [] : ['rotation=' + a]; },
  'pdf-page-numbers': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 2 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-watermark': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 2 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-metadata': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getTitle() === 'تقرير' ? [] : ['title=' + d.getTitle()]; },
  'pdf-insert-blank': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 3 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-reorder': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 2 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-crop': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); const b = d.getPages()[0].getCropBox(); return Math.abs(b.width - 535.28) < 1 ? [] : ['cropW=' + b.width]; },
  'pdf-fit-a4': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); const s = d.getPages()[0].getSize(); return Math.abs(s.width - 595.28) < 1 ? [] : ['w=' + s.width]; },
  'pdf-header-footer': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 2 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-reverse': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); const a = d.getPages()[0].getRotation().angle; return (d.getPageCount() === 3 && a === 180) ? [] : ['pages=' + d.getPageCount() + ' rot=' + a]; },
  'pdf-duplicate-page': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 3 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-add-blank-pages': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 4 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-odd-even': async (r) => { const d = await PDFLib.PDFDocument.load(await bytesOut(r)); return d.getPageCount() === 2 ? [] : ['pages=' + d.getPageCount()]; },
  'pdf-validate': async (r) => (String(r.out).includes('سليم') ? [] : ['out=' + r.out])
};

const inputs = {
  'pdf-merge': { file: [f2, fileOf(pdf2, 'two-b.pdf')] },
  'pdf-info': { file: f2 },
  'pdf-extract-pages': { file: f2, pages: '2' },
  'pdf-delete-pages': { file: f2, pages: '1' },
  'pdf-rotate': { file: f2, angle: '90', pages: '' },
  'pdf-page-numbers': { file: f2, template: 'صفحة {n} من {total}', pos: 'bc', size: 10 },
  'pdf-watermark': { file: f2, text: 'سري', size: 48, opacity: 15, angle: '45' },
  'pdf-metadata': { file: f2, title: 'تقرير', author: 'أسامة', subject: '', keywords: '' },
  'pdf-insert-blank': { file: f2, after: 1, where: 'after' },
  'pdf-reorder': { file: f2, order: '2,1' },
  'pdf-crop': { file: f2, top: 50, right: 30, bottom: 50, left: 30 },
  'pdf-fit-a4': { file: f2, orient: 'p' },
  'pdf-header-footer': { file: f2, header: 'Header', footer: 'Footer', size: 9 },
  'pdf-validate': { file: f2 },
  'pdf-reverse': { file: f3rot },
  'pdf-duplicate-page': { file: f2, page: 1, times: 1 },
  'pdf-add-blank-pages': { file: f2, count: 2 },
  'pdf-odd-even': { file: f3rot, which: 'odd' }
};

const results = [];
for (const tool of tools) {
  const kind = (tool.tests && tool.tests[0] && tool.tests[0].kind) || '';
  if (kind === 'pdf-browser') { results.push({ slug: tool.slug, ok: true, skipped: 'browser' }); continue; }
  const input = inputs[tool.slug];
  if (!input) { results.push({ slug: tool.slug, ok: false, errs: ['مفيش اختبار'] }); continue; }
  try {
    const r = await tool.run(input);
    if (!r || r.error) { results.push({ slug: tool.slug, ok: false, errs: ['error: ' + (r && r.error)] }); continue; }
    const errs = await checks[tool.slug](r);
    results.push({ slug: tool.slug, ok: errs.length === 0, errs });
  } catch (e) {
    results.push({ slug: tool.slug, ok: false, errs: ['throw: ' + e.message] });
  }
}
const bad = results.filter(r => !r.ok);
const skipped = results.filter(r => r.skipped);
console.log(`PDF (Node): نجحت ${results.length - bad.length - skipped.length} | فشلت ${bad.length} | للمتصفح ${skipped.length}`);
bad.forEach(b => console.log('FAIL', b.slug, b.errs));
fs.writeFileSync(path.join(ROOT, 'preview/data/library-pdf-tests.json'), JSON.stringify(results, null, 1));
