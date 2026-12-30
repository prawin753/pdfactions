import { useEffect, useRef, useState } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { SortableList } from '../components/SortableList.tsx';
import { download } from '../lib/download.ts';
import { formatSize, move } from '../lib/format.ts';
import { readImage, type ImageInfo } from '../lib/image.ts';
import type { PageSize } from '../lib/merge.ts';
import { pdfJob } from '../lib/pdfJob.ts';

const MAX_TOTAL = 200 * 1024 * 1024;

interface Item extends ImageInfo {
  id: string;
  file: File;
}

export function ImagesToPdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [size, setSize] = useState<PageSize>('a4');
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState<'reading' | 'creating' | null>(null);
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
        setErrors((e) => [...e, `${file.name} wasn't added: the images together can be at most ${formatSize(MAX_TOTAL)}.`]);
        continue;
      }
      try {
        const info = await readImage(file);
        total += file.size;
        update((current) => [...current, { ...info, file, id: crypto.randomUUID() }]);
      } catch (error) {
        setErrors((e) => [...e, (error as Error).message]);
      }
    }
    setBusy(null);
  }

  async function create() {
    setBusy('creating');
    setErrors([]);
    const job = pdfJob({ op: 'images', files: items.map((i) => i.data), size });
    cancel.current = job.cancel;
    try {
      const bytes = await job.result;
      download(bytes, 'images.pdf');
      setDone(`Saved images.pdf (${formatSize(bytes.length)}).`);
    } catch (error) {
      console.warn(error);
      setErrors(["The PDF couldn't be created. One of the images may be damaged. Remove images one at a time to find it."]);
    }
    setBusy(null);
  }

  return (
    <>
      <DropZone
        multiple
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        disabled={busy !== null}
        label={items.length ? 'Add more images' : 'Choose images'}
        hint="or drop them here"
        onFiles={add}
      />

      {errors.map((message) => <p key={message} className="error" role="alert">{message}</p>)}

      {items.length > 0 && (
        <>
          <p className="note">Each image becomes one page. Drag an image, or use its arrows, to change the order.</p>
          <SortableList
            items={items.map((i) => ({ id: i.id, name: i.file.name, meta: `${i.width} × ${i.height}, ${formatSize(i.file.size)}`, thumbnail: i.thumbnail }))}
            disabled={busy !== null}
            onMove={(from, to) => update((c) => move(c, from, to))}
            onRemove={(id) => update((c) => c.filter((i) => i.id !== id))}
          />
          <label className="field">
            Page size
            <select value={size} disabled={busy !== null} onChange={(e) => { setDone(''); setSize(e.target.value as PageSize); }}>
              <option value="a4">A4</option>
              <option value="letter">US Letter</option>
              <option value="fit">Same size as each image</option>
            </select>
          </label>
        </>
      )}

      <div className="actions">
        <button className="primary" disabled={busy !== null || !items.length} onClick={create}>
          {busy === 'creating' ? 'Creating…' : 'Create PDF and download'}
        </button>
        <span role="status">
          {busy === 'reading' ? 'Reading images…' : done || (items.length ? `${items.length} ${items.length === 1 ? 'page' : 'pages'}` : 'Add at least one image.')}
        </span>
      </div>
    </>
  );
}
