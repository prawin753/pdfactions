type Reply = { type: 'progress'; page: number } | { type: 'done'; bytes: Uint8Array } | { type: 'error'; message: string };

/** Runs one job in a fresh worker. `cancel` stops it; the promise then never settles. */
export function runWorker(worker: Worker, input: unknown, onProgress?: (page: number) => void) {
  const result = new Promise<Uint8Array>((resolve, reject) => {
    const fail = (message: string) => {
      worker.terminate();
      reject(new Error(message));
    };
    worker.onmessage = ({ data }: MessageEvent<Reply>) => {
      if (data.type === 'progress') return onProgress?.(data.page);
      if (data.type === 'error') return fail(data.message);
      worker.terminate();
      resolve(data.bytes);
    };
    worker.onerror = (event) => fail(event.message || 'The worker stopped unexpectedly.');
    worker.postMessage(input);
  });
  return { result, cancel: () => worker.terminate() };
}
