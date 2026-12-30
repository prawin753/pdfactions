import { useEffect, useRef, useState } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { SortableList } from '../components/SortableList.tsx';
import { download } from '../lib/download.ts';
import { formatSize, move } from '../lib/format.ts';
import { inspect, type PdfInfo } from '../lib/inspect.ts';
import { pdfJob } from '../lib/pdfJob.ts';

const MAX_TOTAL = 300 * 1024 * 1024;

interface Item extends PdfInfo {
  id: string;
  file: File;
}

export function Merge() {
  const [items, setItems] = useState<Item[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState<'reading' | 'merging' | null>(null);
  const [done, setDone] = useState('');
  const cancel = useRef<() => void>(undefined);

  useEffect(() => () => cancel.current?.(), []);

  const update = (next: (current: Item[]) => Item[]) => {
    setDone('');
    setItems(next);
  };

  async function add(files: File[]) {
    setBusy('reading');
    setErrors([]);
    let total = items.reduce((sum, i) => sum + i.file.size, 0);
    for (const file of files) {
      if (total + file.size > MAX_TOTAL) {
        setErrors((e) => [...e, `${file.name} wasn't added: the files together can be at most ${formatSize(MAX_TOTAL)}.`]);
        continue;
      }
      try {
        const info = await inspect(file);
        total += file.size;
        update((current) => [...current, { ...info, file, id: crypto.randomUUID() }]);
      } catch (error) {
        setErrors((e) => [...e, (error as Error).message]);
      }
    }
    setBusy(null);
  }

  async function merge() {
    setBusy('merging');
    setErrors([]);
    const job = pdfJob({ op: 'merge', files: items.map((i) => i.file) });
    cancel.current = job.cancel;
    try {
      const bytes = await job.result;
      download(bytes, 'merged.pdf');
      setDone(`Merged ${items.length} files into merged.pdf (${formatSize(bytes.length)}).`);
    } catch (error) {
      console.warn(error);
      setErrors(["These files couldn't be merged. One of them may be damaged. Remove files one at a time to find it."]);
    }
    setBusy(null);
  }

  const pages = items.reduce((sum, i) => sum + i.pages, 0);

  return (
    <>
      <DropZone
        multiple
        disabled={busy !== null}
        label={items.length ? 'Add more PDFs' : 'Choose PDFs'}
        hint="or drop them here"
        onFiles={add}
      />

      {errors.map((message) => <p key={message} className="error" role="alert">{message}</p>)}

      {items.length > 0 && (
        <>
          <p className="note">Files are joined left to right. Drag a page, or use its arrows, to change the order.</p>
          <SortableList
            items={items.map((i) => ({ id: i.id, name: i.file.name, meta: `${i.pages} ${i.pages === 1 ? 'page' : 'pages'}, ${formatSize(i.file.size)}`, thumbnail: i.thumbnail }))}
            disabled={busy !== null}
            onMove={(from, to) => update((c) => move(c, from, to))}
            onRemove={(id) => update((c) => c.filter((i) => i.id !== id))}
          />
        </>
      )}

      <div className="actions">
        <button className="primary" disabled={busy !== null || items.length < 2} onClick={merge}>
          {busy === 'merging' ? 'Merging…' : 'Merge and download'}
        </button>
        <span role="status">
          {busy === 'reading' ? 'Reading files…' : done || (items.length < 2 ? 'Add at least two PDFs.' : `${items.length} files, ${pages} pages`)}
        </span>
      </div>
    </>
  );
}
