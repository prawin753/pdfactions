import { degrees, PDFDocument } from 'pdf-lib';

type Bytes = ArrayBuffer | Uint8Array;

export async function mergePdfs(inputs: Bytes[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const input of inputs) {
    const source = await PDFDocument.load(input);
    const pages = await out.copyPages(source, source.getPageIndices());
    for (const page of pages) out.addPage(page);
  }
  return out.save();
}

/** `indices` are zero-based, and the output keeps their order. */
export async function extractPages(input: Bytes, indices: number[], turns: number[] = []): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  const pages = await out.copyPages(await PDFDocument.load(input), indices);
  pages.forEach((page, i) => {
    if (turns[i]) page.setRotation(degrees((page.getRotation().angle + turns[i]) % 360));
    out.addPage(page);
  });
  return out.save();
}

export type PageSize = 'fit' | 'a4' | 'letter';

const SIZES = { a4: [595.28, 841.89], letter: [612, 792] } as const;
const MARGIN = 24;

export async function imagesToPdf(images: { bytes: Bytes; type: string }[], size: PageSize): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const { bytes, type } of images) {
    const image = type === 'image/png' ? await out.embedPng(bytes) : await out.embedJpg(bytes);
    if (size === 'fit') {
      // Treat image pixels as CSS pixels: 96 to the inch, against 72 PDF points.
      const width = image.width * 0.75;
      const height = image.height * 0.75;
      out.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height });
      continue;
    }
    const [short, long] = SIZES[size];
    const [pageWidth, pageHeight] = image.width > image.height ? [long, short] : [short, long];
    const scale = Math.min((pageWidth - 2 * MARGIN) / image.width, (pageHeight - 2 * MARGIN) / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    out.addPage([pageWidth, pageHeight]).drawImage(image, {
      x: (pageWidth - width) / 2,
      y: (pageHeight - height) / 2,
      width,
      height,
    });
  }
  return out.save();
}
