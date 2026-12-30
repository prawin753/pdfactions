import { useState } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { SortableList } from '../components/SortableList.tsx';
import { move, plural } from '../lib/format.ts';
import { renderPage, withPdf } from '../lib/inspect.ts';
import { pdfJob } from '../lib/pdfJob.ts';
import { usePdfTool } from '../lib/usePdfTool.ts';

const MAX_PAGES = 300;

interface PageItem { index: number; turn: number; thumbnail: string }

export function Organize() {
  const tool = usePdfTool();
  const [pages, setPages] = useState<PageItem[]>([]);
  const [reading, setReading] = useState(false);
  const busy = tool.busy || reading;

  async function choose(files: File[]) {
    const [file] = files;
    if (!file) return;
    setPages([]);
    setReading(true);
    await tool.choose(files);
    try {
      await withPdf(file, async (doc) => {
        if (doc.numPages > MAX_PAGES) throw new Error(`${file.name} has ${doc.numPages} pages. This tool handles up to ${MAX_PAGES}.`);
        const list: PageItem[] = [];
        for (let n = 1; n <= doc.numPages; n++) {
          const canvas = await renderPage(doc, n, (w) => 220 / w);
          list.push({ index: n - 1, turn: 0, thumbnail: canvas.toDataURL('image/png') });
        }
        setPages(list);
      });
    } catch (e) {
      tool.setError((e as Error).message);
    }
    setReading(false);
  }

  const update = (next: (current: PageItem[]) => PageItem[]) => {
    tool.clear();
    setPages(next);
  };

  return (
    <>
      <DropZone disabled={busy} label={pages.length ? 'Choose a different PDF' : 'Choose a PDF'} hint="or drop it here" onFiles={choose} />
      {tool.error && <p className="error" role="alert">{tool.error}</p>}
      {reading && <p className="note" role="status">Drawing pages…</p>}

      {pages.length > 0 && (
        <>
          <p className="note">Drag pages or use the arrows to reorder. Rotate turns a page to the right.</p>
          <SortableList
            items={pages.map((p) => ({ id: String(p.index), name: `Page ${p.index + 1}`, meta: p.turn ? `Turned ${p.turn}°` : '', thumbnail: p.thumbnail, turn: p.turn }))}
            disabled={busy}
            onMove={(from, to) => update((c) => move(c, from, to))}
            onRemove={(id) => update((c) => c.filter((p) => String(p.index) !== id))}
            onRotate={(id) => update((c) => c.map((p) => (String(p.index) === id ? { ...p, turn: (p.turn + 90) % 360 } : p)))}
          />
          <div className="actions">
            <button
              className="primary"
              disabled={busy}
              onClick={() => tool.save(pdfJob({ op: 'extract', file: tool.source!.file, indices: pages.map((p) => p.index), turns: pages.map((p) => p.turn) }), 'organized')}
            >
              Save and download
            </button>
            <span role="status">{tool.done || plural(pages.length, 'page')}</span>
          </div>
        </>
      )}
    </>
  );
}
