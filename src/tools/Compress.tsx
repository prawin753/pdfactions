import { useEffect, useRef, useState } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { download } from '../lib/download.ts';
import { formatSize, outputName } from '../lib/format.ts';
import { LEVELS, type Level } from '../lib/ghostscript.ts';
import { inspect, type PdfInfo } from '../lib/inspect.ts';
import { runWorker } from '../lib/runWorker.ts';

const MAX_SIZE = 200 * 1024 * 1024;

type State =
  | { step: 'idle' }
  | { step: 'working'; page: number }
  | { step: 'done'; bytes: Uint8Array };

export function Compress() {
  const [source, setSource] = useState<(PdfInfo & { file: File }) | null>(null);
  const [level, setLevel] = useState<Level>('medium');
  const [state, setState] = useState<State>({ step: 'idle' });
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const cancel = useRef<() => void>(undefined);

  useEffect(() => () => cancel.current?.(), []);

  const reset = () => {
    cancel.current?.();
    setState({ step: 'idle' });
    setError('');
  };

  async function choose([file]: File[]) {
    if (!file) return;
    reset();
    setSource(null);
    if (file.size > MAX_SIZE) return setError(`${file.name} is too large. The limit is ${formatSize(MAX_SIZE)}.`);
    setReading(true);
    try {
      setSource({ ...(await inspect(file)), file });
    } catch (e) {
      setError((e as Error).message);
    }
    setReading(false);
  }

  async function compress() {
    if (!source) return;
    reset();
    setState({ step: 'working', page: 0 });
    const worker = new Worker(new URL('../lib/compress.worker.ts', import.meta.url), { type: 'module' });
    const job = runWorker(worker, { file: source.file, level }, (page) => setState({ step: 'working', page }));
    cancel.current = job.cancel;
    try {
      const bytes = await job.result;
      // Ghostscript can exit cleanly after skipping pages it couldn't read.
      const check = await inspect(new File([bytes as Uint8Array<ArrayBuffer>], source.file.name));
      if (check.pages !== source.pages) throw new Error(`Output has ${check.pages} of ${source.pages} pages`);
      setState({ step: 'done', bytes });
    } catch (e) {
      console.warn(e);
      setState({ step: 'idle' });
      setError(`${source.file.name} couldn't be compressed. It may be damaged or too large for this device's memory.`);
    }
  }

  const working = state.step === 'working';
  const saved = state.step === 'done' && source ? source.file.size - state.bytes.length : 0;

  return (
    <>
      <DropZone
        disabled={working || reading}
        label={source ? 'Choose a different PDF' : 'Choose a PDF'}
        hint="or drop it here"
        onFiles={choose}
      />

      {reading && <p className="note" role="status">Reading file…</p>}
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

          <div>
            <fieldset disabled={working}>
              <legend>Compression level</legend>
              {(Object.keys(LEVELS) as Level[]).map((key) => (
                <label key={key} className="level">
                  <input type="radio" name="level" checked={level === key} onChange={() => { reset(); setLevel(key); }} />
                  <strong>{LEVELS[key].name}</strong>
                  <span>{LEVELS[key].note}</span>
                </label>
              ))}
            </fieldset>

            <div className="actions">
              {state.step !== 'done' && (
                <button className="primary" disabled={working} onClick={compress}>
                  {working ? 'Compressing…' : 'Compress'}
                </button>
              )}
              {working && <button onClick={reset}>Cancel</button>}
            </div>

            {working && (
              <div role="status">
                <progress max={source.pages} value={state.page || undefined} />
                <p className="meta">{state.page ? `Page ${state.page} of ${source.pages}` : 'Loading the compressor…'}</p>
              </div>
            )}

            {state.step === 'done' && (saved > 0 ? (
              <div className="result" role="status">
                <p>
                  <s>{formatSize(source.file.size)}</s> <mark>{formatSize(state.bytes.length)}</mark>
                </p>
                <p>
                  {saved / source.file.size < 0.01 ? 'Less than 1% smaller.' : `${Math.round((saved / source.file.size) * 100)}% smaller.`}
                </p>
                <button className="primary" onClick={() => download(state.bytes, outputName(source.file.name, 'compressed'))}>
                  Download compressed PDF
                </button>
              </div>
            ) : (
              <p className="note" role="status">
                This level wouldn't make the file any smaller, so keep your original.
                {level !== 'high' && ' A higher level may help.'}
              </p>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
