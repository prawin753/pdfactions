// Copies files that libraries fetch at run time into public/, so nothing comes from a CDN.
import { cpSync, mkdirSync } from 'node:fs';

export function copyAssets() {
  mkdirSync('public/ocr', { recursive: true });
  const ocr = [
    'tesseract.js/dist/worker.min.js',
    'tesseract.js-core/tesseract-core-lstm.wasm.js',
    'tesseract.js-core/tesseract-core-simd-lstm.wasm.js',
    'tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js',
    '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
  ];
  for (const file of ocr) cpSync(`node_modules/${file}`, `public/ocr/${file.split('/').pop()}`);
  for (const dir of ['cmaps', 'standard_fonts', 'wasm']) {
    cpSync(`node_modules/pdfjs-dist/${dir}`, `public/pdfjs/${dir}`, { recursive: true });
  }
}
