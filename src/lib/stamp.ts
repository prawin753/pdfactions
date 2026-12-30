import { degrees, PDFDocument, rgb, StandardFonts, type PDFPage } from 'pdf-lib';
import { toPage, visualSize } from './geometry.ts';

type Bytes = ArrayBuffer | Uint8Array;

export type Position = 'bottom-center' | 'bottom-right' | 'top-right';

export interface NumberOptions { position: Position; start: number; total: boolean }

/** Where a page sits and which way up it is read. */
function frame(page: PDFPage) {
  const box = page.getCropBox();
  const rotation = page.getRotation().angle;
  return { ...visualSize(box, rotation), rotation, at: (u: number, v: number) => toPage(box, rotation, u, v) };
}

export async function addPageNumbers(input: Bytes, { position, start, total }: NumberOptions) {
  const doc = await PDFDocument.load(input);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const last = start + doc.getPageCount() - 1;
  doc.getPages().forEach((page, i) => {
    const text = total ? `${start + i} of ${last}` : `${start + i}`;
    const { width, height, rotation, at } = frame(page);
    const size = 11;
    const textWidth = font.widthOfTextAtSize(text, size);
    const u = position === 'bottom-center' ? (width - textWidth) / 2 : width - textWidth - 36;
    const v = position === 'top-right' ? height - 36 : 24;
    page.drawText(text, { ...at(u, v), size, font, rotate: degrees(rotation) });
  });
  return doc.save();
}

/** A diagonal line of text across the middle of every page. */
export async function addWatermark(input: Bytes, text: string, opacity: number) {
  const doc = await PDFDocument.load(input);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  for (const page of doc.getPages()) {
    const { width, height, rotation, at } = frame(page);
    const angle = Math.atan2(height, width);
    const size = Math.min(96, (Math.hypot(width, height) * 0.7) / font.widthOfTextAtSize(text, 1));
    const halfWidth = font.widthOfTextAtSize(text, size) / 2;
    const halfHeight = size * 0.35;
    const u = width / 2 - (Math.cos(angle) * halfWidth - Math.sin(angle) * halfHeight);
    const v = height / 2 - (Math.sin(angle) * halfWidth + Math.cos(angle) * halfHeight);
    page.drawText(text, {
      ...at(u, v), size, font, opacity, color: rgb(0.45, 0.45, 0.45),
      rotate: degrees(rotation + (angle * 180) / Math.PI),
    });
  }
  return doc.save();
}

export interface Placement {
  page: number;
  /** Centre of the signature, as fractions of the page from its top-left corner. */
  x: number;
  y: number;
  /** Signature width as a fraction of the page width. */
  width: number;
}

export async function addSignature(input: Bytes, png: Bytes, place: Placement) {
  const doc = await PDFDocument.load(input);
  const image = await doc.embedPng(png);
  const page = doc.getPage(place.page);
  const { width, height, rotation, at } = frame(page);
  const w = width * place.width;
  const h = (w * image.height) / image.width;
  page.drawImage(image, {
    ...at(place.x * width - w / 2, (1 - place.y) * height - h / 2),
    width: w, height: h, rotate: degrees(rotation),
  });
  return doc.save();
}

/** Lays invisible, searchable text (one single-page PDF per page, or null) over the original pages. */
export async function addTextLayers(input: Bytes, layers: (Uint8Array | null)[]) {
  const doc = await PDFDocument.load(input);
  for (const [i, layer] of layers.entries()) {
    if (!layer) continue;
    const [text] = await doc.embedPdf(layer);
    const page = doc.getPage(i);
    const { width, height, rotation, at } = frame(page);
    page.drawPage(text, { ...at(0, 0), width, height, rotate: degrees(rotation) });
  }
  return doc.save();
}
