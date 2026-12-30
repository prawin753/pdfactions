import { extractPages, imagesToPdf, mergePdfs, type PageSize } from './merge.ts';
import { addPageNumbers, addSignature, addTextLayers, addWatermark, type NumberOptions, type Placement } from './stamp.ts';

export type Job =
  | { op: 'merge'; files: Blob[] }
  | { op: 'extract'; file: Blob; indices: number[]; turns?: number[] }
  | { op: 'images'; files: Blob[]; size: PageSize }
  | { op: 'numbers'; file: Blob; options: NumberOptions }
  | { op: 'watermark'; file: Blob; text: string; opacity: number }
  | { op: 'sign'; file: Blob; png: Uint8Array; place: Placement }
  | { op: 'textLayers'; file: Blob; layers: (Uint8Array | null)[] };

const read = (blob: Blob) => blob.arrayBuffer();

async function run(job: Job) {
  switch (job.op) {
    case 'merge': return mergePdfs(await Promise.all(job.files.map(read)));
    case 'images': return imagesToPdf(await Promise.all(job.files.map(async (f) => ({ bytes: await read(f), type: f.type }))), job.size);
    case 'extract': return extractPages(await read(job.file), job.indices, job.turns);
    case 'numbers': return addPageNumbers(await read(job.file), job.options);
    case 'watermark': return addWatermark(await read(job.file), job.text, job.opacity);
    case 'sign': return addSignature(await read(job.file), job.png, job.place);
    case 'textLayers': return addTextLayers(await read(job.file), job.layers);
  }
}

self.onmessage = async (event: MessageEvent<Job>) => {
  try {
    const bytes = await run(event.data);
    self.postMessage({ type: 'done', bytes }, { transfer: [bytes.buffer as ArrayBuffer] });
  } catch (error) {
    self.postMessage({ type: 'error', message: (error as Error).message });
  }
};
