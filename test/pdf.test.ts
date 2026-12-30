import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deflateSync } from 'node:zlib';
import { randomBytes } from 'node:crypto';
import loadGhostscript from '@okathira/ghostpdl-wasm';
import { PDFDocument, PDFName } from 'pdf-lib';
import { move, outputName } from '../src/lib/format.ts';
import { gsArgs, LEVELS, type Level } from '../src/lib/ghostscript.ts';
import { extractPages, imagesToPdf, mergePdfs } from '../src/lib/merge.ts';
import { jpegOrientation } from '../src/lib/exif.ts';
import { toPage } from '../src/lib/geometry.ts';
import { qpdfArgs } from '../src/lib/password.ts';
import { addPageNumbers, addSignature, addTextLayers, addWatermark } from '../src/lib/stamp.ts';
import createQpdf from '@neslinesli93/qpdf-wasm';
import { findPage, PAGES } from '../src/pages.ts';
import { parseRanges } from '../src/lib/ranges.ts';

async function blank(...widths: number[]) {
  const doc = await PDFDocument.create();
  for (const width of widths) doc.addPage([width, 800]);
  return doc.save();
}

/** A page holding one large, noisy, losslessly stored image. */
async function photo() {
  const doc = await PDFDocument.create();
  const size = 1600;
  const image = doc.context.stream(deflateSync(randomBytes(size * size * 3)), {
    Type: 'XObject', Subtype: 'Image', Width: size, Height: size,
    ColorSpace: 'DeviceRGB', BitsPerComponent: 8, Filter: 'FlateDecode',
  });
  const page = doc.addPage([400, 400]);
  page.node.setXObject(PDFName.of('Im0'), doc.context.register(image));
  page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.stream('q 400 0 0 400 0 0 cm /Im0 Do Q')));
  return doc.save();
}

async function compress(input: Uint8Array, level: Level) {
  const gs = await loadGhostscript({ print: () => {}, printErr: () => {} });
  gs.FS.writeFile('input.pdf', input);
  assert.equal(gs.callMain(gsArgs(level)), 0);
  return gs.FS.readFile('output.pdf');
}

test('merge keeps the given file and page order', async () => {
  const merged = await PDFDocument.load(await mergePdfs([await blank(100, 200), await blank(300)]));
  assert.deepEqual(merged.getPages().map((p) => p.getWidth()), [100, 200, 300]);
});

test('medium and high shrink an image-heavy PDF, and every level keeps its page', async () => {
  const input = await photo();
  for (const level of Object.keys(LEVELS) as Level[]) {
    const output = await compress(input, level);
    // Low leaves this 288 dpi image at full resolution, so it need not shrink.
    if (level !== 'low') assert.ok(output.length < input.length, `${level}: ${input.length} -> ${output.length}`);
    assert.equal((await PDFDocument.load(output)).getPageCount(), 1);
  }
});

test('helpers', () => {
  assert.deepEqual(move(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(move(['a', 'b'], 0, -1), ['a', 'b']);
  assert.equal(outputName('Report.PDF', 'compressed'), 'Report-compressed.pdf');
});

test('page ranges keep the typed order and reject bad input', () => {
  assert.deepEqual(parseRanges('3, 1-2', 3), [2, 0, 1]);
  assert.deepEqual(parseRanges('3-1', 3), [2, 1, 0]);
  for (const bad of ['', '0', '4', '2-9', 'a', '1-2-3']) assert.throws(() => parseRanges(bad, 3), bad);
});

test('extract keeps the chosen pages', async () => {
  const out = await PDFDocument.load(await extractPages(await blank(100, 200, 300), [2, 0]));
  assert.deepEqual(out.getPages().map((p) => p.getWidth()), [300, 100]);
});

test('images become pages of the chosen size', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  const images = [{ bytes: new Uint8Array(png), type: 'image/png' }];
  const size = async (s: 'fit' | 'a4') => (await PDFDocument.load(await imagesToPdf(images, s))).getPage(0).getSize();
  assert.deepEqual(await size('fit'), { width: 0.75, height: 0.75 });
  assert.equal(Math.round((await size('a4')).height), 842);
});

test('EXIF orientation is read, and defaults to upright', () => {
  // SOI, then an APP1 block: "Exif", a little-endian TIFF header and one orientation entry.
  const jpeg = Buffer.from('ffd8ffe100224578696600004949 2a00 08000000 0100 1201 0300 01000000 06000000 00000000 ffd9'.replace(/ /g, ''), 'hex');
  assert.equal(jpegOrientation(new Uint8Array(jpeg).buffer), 6);
  assert.equal(jpegOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]).buffer), 1);
});

test('every page has its own title and is found by its address', () => {
  assert.equal(new Set(PAGES.map((p) => p.title)).size, PAGES.length);
  for (const page of PAGES) assert.equal(findPage(page.path), page);
  assert.equal(findPage('/merge-pdf/').path, '/merge-pdf');
});

test('visible corners map to the right page corners at every rotation', () => {
  const box = { x: 0, y: 0, width: 100, height: 200 };
  assert.deepEqual(toPage(box, 0, 0, 0), { x: 0, y: 0 });
  assert.deepEqual(toPage(box, 90, 0, 0), { x: 100, y: 0 });
  assert.deepEqual(toPage(box, 180, 0, 0), { x: 100, y: 200 });
  assert.deepEqual(toPage(box, 270, 0, 0), { x: 0, y: 200 });
});

test('stamping and turning keep the page count', async () => {
  const input = await blank(300, 400);
  const png = new Uint8Array(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
  // A blank page has no content stream, which pdf-lib cannot embed. OCR output always has one.
  const layer = await PDFDocument.create();
  layer.addPage([50, 800]).drawText('text');
  const outputs = [
    await addPageNumbers(input, { position: 'bottom-center', start: 5, total: true }),
    await addWatermark(input, 'DRAFT', 0.3),
    await addSignature(input, png, { page: 1, x: 0.5, y: 0.5, width: 0.2 }),
    await addTextLayers(input, [null, await layer.save()]),
  ];
  for (const out of outputs) assert.equal((await PDFDocument.load(out)).getPageCount(), 2);
  const turned = await PDFDocument.load(await extractPages(input, [0, 1], [90, 0]));
  assert.deepEqual(turned.getPages().map((p) => p.getRotation().angle), [90, 0]);
});

test('a protected file needs its password to unlock', async () => {
  async function run(args: string[], input: Uint8Array) {
    const options = { locateFile: () => 'node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.wasm', noInitialRun: true };
    const qpdf = await createQpdf(options);
    const fs = qpdf.FS as unknown as { writeFile(p: string, d: Uint8Array): void; readFile(p: string): Uint8Array };
    fs.writeFile('input.pdf', input);
    return { status: qpdf.callMain(args), read: () => fs.readFile('output.pdf') };
  }
  // Leading dashes and spaces must not be read as options.
  const password = '-pa ss@word';
  const locked = (await run(qpdfArgs('protect', password, 'owner'), await blank(100))).read();
  await assert.rejects(PDFDocument.load(locked), /encrypted/);
  assert.equal((await run(qpdfArgs('unlock', 'wrong', ''), locked)).status, 2);
  const open = (await run(qpdfArgs('unlock', password, ''), locked)).read();
  assert.equal((await PDFDocument.load(open)).getPageCount(), 1);
});
