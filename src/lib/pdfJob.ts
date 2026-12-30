import type { Job } from './pdf.worker.ts';
import { runWorker } from './runWorker.ts';

export const pdfJob = (job: Job) =>
  runWorker(new Worker(new URL('./pdf.worker.ts', import.meta.url), { type: 'module' }), job);
