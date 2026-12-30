import { createWorker } from 'tesseract.js';
import { renderPage, withPdf } from './inspect.ts';

const DPI = 200;
const path = (name: string) => new URL(`/ocr/${name}`, location.origin).href;

/**
 * Recognises the pages that have no text yet. Returns one text-only PDF per page, or null for
 * pages left alone. Aborting `signal` stops it.
 */
export async function ocrLayers(file: File, signal: AbortSignal, onProgress: (page: number) => void) {
  const worker = await createWorker('eng', 1, {
    workerPath: path('worker.min.js'),
    corePath: path(''),
    langPath: path('').replace(/\/$/, ''),
    workerBlobURL: false,
  });
  const stop = () => void worker.terminate();
  signal.addEventListener('abort', stop);
  try {
    signal.throwIfAborted();
    await worker.setParameters({ user_defined_dpi: String(DPI) });
    return await withPdf(file, async (doc) => {
      const layers: (Uint8Array | null)[] = [];
      for (let number = 1; number <= doc.numPages; number++) {
        signal.throwIfAborted();
        onProgress(number);
        const page = await doc.getPage(number);
        const existing = (await page.getTextContent()).items.map((i) => ('str' in i ? i.str : '')).join('').trim();
        if (existing.length > 20) {
          layers.push(null);
          continue;
        }
        const canvas = await renderPage(doc, number, (w, h) => Math.min(DPI / 72, 4000 / Math.max(w, h)));
        const { data } = await worker.recognize(canvas, { pdfTextOnly: true }, { pdf: true, text: false });
        layers.push(new Uint8Array(data.pdf!));
      }
      return layers;
    });
  } finally {
    signal.removeEventListener('abort', stop);
    await worker.terminate();
  }
}
