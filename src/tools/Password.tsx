import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { download } from '../lib/download.ts';
import { formatSize, outputName } from '../lib/format.ts';
import { inspect } from '../lib/inspect.ts';
import type { PasswordJob } from '../lib/password.ts';
import { runWorker } from '../lib/runWorker.ts';
import { MAX_SIZE } from '../lib/usePdfTool.ts';

function PasswordTool({ op }: { op: PasswordJob['op'] }) {
  const protect = op === 'protect';
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const cancel = useRef<() => void>(undefined);

  useEffect(() => () => cancel.current?.(), []);

  async function choose([next]: File[]) {
    if (!next) return;
    setFile(null);
    setError('');
    setDone('');
    if (next.size > MAX_SIZE) return setError(`${next.name} is too large. The limit is ${formatSize(MAX_SIZE)}.`);
    // A file to be unlocked can't be opened yet, so only one to be protected is checked here.
    if (protect) {
      try {
        await inspect(next);
      } catch (e) {
        return setError((e as Error).message);
      }
    }
    setFile(next);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setDone('');
    if (protect && password !== again) return setError("The two passwords don't match.");
    setBusy(true);
    const job = runWorker(new Worker(new URL('../lib/password.worker.ts', import.meta.url), { type: 'module' }), { op, file, password });
    cancel.current = job.cancel;
    try {
      const bytes = await job.result;
      const name = outputName(file!.name, protect ? 'protected' : 'unlocked');
      download(bytes, name);
      setDone(`Saved ${name} (${formatSize(bytes.length)}).`);
    } catch (e) {
      console.warn(e);
      setError(
        (e as Error).message === 'invalid password'
          ? "That password didn't open the file. Check it and try again."
          : `${file!.name} couldn't be processed. It may be damaged or not a PDF.`,
      );
    }
    setBusy(false);
  }

  const edit = (set: (value: string) => void) => (e: { target: { value: string } }) => {
    set(e.target.value);
    setError('');
    setDone('');
  };

  return (
    <>
      <DropZone disabled={busy} label={file ? 'Choose a different PDF' : 'Choose a PDF'} hint="or drop it here" onFiles={choose} />
      {error && <p className="error" role="alert">{error}</p>}
      {file && (
        <form onSubmit={submit}>
          <p className="note">{file.name}, {formatSize(file.size)}</p>
          <label className="field">
            {protect ? 'New password' : 'Password (leave empty if the file opens without one)'}
            <input type="password" value={password} required={protect} autoComplete={protect ? 'new-password' : 'off'} onChange={edit(setPassword)} />
          </label>
          {protect && (
            <label className="field">
              Type it again
              <input type="password" value={again} required autoComplete="new-password" onChange={edit(setAgain)} />
            </label>
          )}
          <div className="actions">
            <button className="primary" disabled={busy}>{protect ? 'Protect and download' : 'Unlock and download'}</button>
            <span role="status">{busy ? 'Working…' : done}</span>
          </div>
        </form>
      )}
    </>
  );
}

export const Protect = () => <PasswordTool op="protect" />;
export const Unlock = () => <PasswordTool op="unlock" />;
