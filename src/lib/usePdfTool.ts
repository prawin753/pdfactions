import { useEffect, useRef, useState } from 'react';
import { download } from './download.ts';
import { formatSize, outputName } from './format.ts';
import { inspect, type PdfInfo } from './inspect.ts';

export const MAX_SIZE = 200 * 1024 * 1024;

export type Source = PdfInfo & { file: File };

/** State shared by tools that take one PDF and give back one file. */
export function usePdfTool() {
  const [source, setSource] = useState<Source | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const cancel = useRef<() => void>(undefined);

  useEffect(() => () => cancel.current?.(), []);

  const clear = () => {
    setError('');
    setDone('');
  };

  async function choose([file]: File[]) {
    if (!file) return;
    setSource(null);
    clear();
    if (file.size > MAX_SIZE) return setError(`${file.name} is too large. The limit is ${formatSize(MAX_SIZE)}.`);
    setBusy(true);
    try {
      setSource({ ...(await inspect(file)), file });
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  /** Runs a job and downloads the result as `<name>-<suffix>.<extension>`. */
  async function save(job: { result: Promise<Uint8Array>; cancel: () => void }, suffix: string, extension = 'pdf') {
    if (!source) return;
    clear();
    setBusy(true);
    cancel.current = job.cancel;
    try {
      const bytes = await job.result;
      const name = outputName(source.file.name, suffix).replace(/pdf$/, extension);
      download(bytes, name);
      setDone(`Saved ${name} (${formatSize(bytes.length)}).`);
    } catch (e) {
      console.warn(e);
      setError(`That didn't work. ${source.file.name} may be damaged, or too large for this device's memory.`);
    }
    setBusy(false);
  }

  return { source, busy, error, done, choose, save, clear, setError };
}
