import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { download } from '../lib/download.ts';
import { formatSize, outputName } from '../lib/format.ts';
import { inspect, type PdfInfo } from '../lib/inspect.ts';
import { pdfJob } from '../lib/pdfJob.ts';
import { parseRanges } from '../lib/ranges.ts';

const MAX_SIZE = 200 * 1024 * 1024;

export function Split() {
  const [source, setSource] = useState<(PdfInfo & { file: File }) | null>(null);
  const [ranges, setRanges] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const cancel = useRef<() => void>(undefined);

  useEffect(() => () => cancel.current?.(), []);

  async function choose([file]: File[]) {
    if (!file) return;
    setSource(null);
    setError('');
    setDone('');
    if (file.size > MAX_SIZE) return setError(`${file.name} is too large. The limit is ${formatSize(MAX_SIZE)}.`);
    setBusy(true);
    try {
      const info = await inspect(file);
      setSource({ ...info, file });
      setRanges(info.pages > 1 ? `1-${info.pages}` : '1');
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  async function extract(event: FormEvent) {
    event.preventDefault();
    if (!source) return;
    setError('');
    setDone('');
    let indices: number[];
    try {
      indices = parseRanges(ranges, source.pages);
    } catch (e) {
      return setError((e as Error).message);
    }
    setBusy(true);
    const job = pdfJob({ op: 'extract', file: source.file, indices });
    cancel.current = job.cancel;
    try {
      const bytes = await job.result;
      const name = outputName(source.file.name, 'pages');
      download(bytes, name);
      setDone(`Saved ${indices.length} ${indices.length === 1 ? 'page' : 'pages'} to ${name} (${formatSize(bytes.length)}).`);
    } catch (e) {
      console.warn(e);
      setError(`${source.file.name} couldn't be split. It may be damaged.`);
    }
    setBusy(false);
  }

  return (
    <>
      <DropZone disabled={busy} label={source ? 'Choose a different PDF' : 'Choose a PDF'} hint="or drop it here" onFiles={choose} />
      {error && <p className="error" role="alert">{error}</p>}

      {source && (
        <div className="bench">
          <figure>
            <div className="thumb"><img src={source.thumbnail} alt="First page of your PDF" /></div>
            <figcaption>
              <span className="name" title={source.file.name}>{source.file.name}</span>
              <span className="meta">{source.pages} {source.pages === 1 ? 'page' : 'pages'}, {formatSize(source.file.size)}</span>
            </figcaption>
          </figure>
          <form onSubmit={extract}>
            <label className="field">
              Pages to keep
              <input value={ranges} onChange={(e) => { setRanges(e.target.value); setError(''); setDone(''); }} placeholder="1-3, 5" disabled={busy} />
            </label>
            <p className="meta">Separate pages and ranges with commas. They are saved in the order you type them.</p>
            <div className="actions">
              <button className="primary" disabled={busy}>{busy ? 'Extracting…' : 'Extract and download'}</button>
              <span role="status">{done}</span>
            </div>
          </form>
        </div>
      )}
      {busy && !source && <p className="note" role="status">Reading file…</p>}
    </>
  );
}
