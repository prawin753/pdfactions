import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export interface PdfInfo {
  pages: number;
  /** Data URL of the first page. */
  thumbnail: string;
}

const LOCKED = 'is password-protected or restricted. Use the Unlock PDF tool first.';

const asset = (dir: string) => new URL(`/pdfjs/${dir}/`, location.origin).href;

export const loadPdf = (data: Uint8Array) =>
  pdfjs.getDocument({ data, cMapUrl: asset('cmaps'), standardFontDataUrl: asset('standard_fonts'), wasmUrl: asset('wasm') });

export type PdfDocument = Awaited<ReturnType<typeof loadPdf>['promise']>;

export async function renderPage(doc: PdfDocument, number: number, scaleFor: (width: number, height: number) => number) {
  const page = await doc.getPage(number);
  const { width, height } = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: scaleFor(width, height) });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  // "print" draws without waiting for animation frames, which background tabs don't get.
  await page.render({ canvas, viewport, intent: 'print' }).promise;
  return canvas;
}

/** Opens a PDF, runs `use` on it and closes it. Throws an Error whose message can be shown to the user. */
export async function withPdf<T>(file: File, use: (doc: PdfDocument) => Promise<T>): Promise<T> {
  const task = loadPdf(new Uint8Array(await file.arrayBuffer()));
  try {
    let doc: PdfDocument;
    try {
      doc = await task.promise;
    } catch (error) {
      if ((error as Error).name === 'PasswordException') throw new Error(`${file.name} ${LOCKED}`);
      throw new Error(`${file.name} couldn't be read. It may be damaged or not a PDF.`);
    }
    const { info } = await doc.getMetadata();
    if ((info as { EncryptFilterName?: string }).EncryptFilterName) throw new Error(`${file.name} ${LOCKED}`);
    return await use(doc);
  } finally {
    await task.destroy();
  }
}

/** Page count and a picture of the first page. */
export const inspect = (file: File): Promise<PdfInfo> =>
  withPdf(file, async (doc) => {
    const canvas = await renderPage(doc, 1, (width) => 320 / width);
    return { pages: doc.numPages, thumbnail: canvas.toDataURL('image/png') };
  });
