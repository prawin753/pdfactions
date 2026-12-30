import { jpegOrientation } from './exif.ts';

export interface ImageInfo {
  /** The image as it should go into the PDF: a JPEG or PNG, the right way up. */
  data: Blob;
  width: number;
  height: number;
  thumbnail: string;
}

function draw(bitmap: ImageBitmap, width: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.max(1, Math.round((bitmap.height / bitmap.width) * width));
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Throws an Error whose message can be shown to the user. */
export async function readImage(file: File): Promise<ImageInfo> {
  const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const type = head[0] === 0xff && head[1] === 0xd8 ? 'image/jpeg' : head[0] === 0x89 && head[1] === 0x50 ? 'image/png' : null;
  if (!type) throw new Error(`${file.name} isn't a JPG or PNG image.`);
  try {
    // createImageBitmap turns the picture upright according to its EXIF data.
    const bitmap = await createImageBitmap(file);
    let data: Blob = file.slice(0, file.size, type);
    // PDF ignores EXIF, so a rotated photo has to be redrawn. Upright ones are kept byte for byte.
    if (type === 'image/jpeg' && jpegOrientation(await file.arrayBuffer()) !== 1) {
      data = await new Promise<Blob>((resolve, reject) =>
        draw(bitmap, bitmap.width).toBlob((b) => (b ? resolve(b) : reject(new Error('encode failed'))), type, 0.92),
      );
    }
    const info = { data, width: bitmap.width, height: bitmap.height, thumbnail: draw(bitmap, 320).toDataURL('image/png') };
    bitmap.close();
    return info;
  } catch {
    throw new Error(`${file.name} couldn't be read. It may be damaged or too large.`);
  }
}
