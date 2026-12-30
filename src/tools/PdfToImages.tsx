import { zipSync } from 'fflate';
import { useState } from 'react';
import { SourceView } from '../components/SourceView.tsx';
import { renderPage, withPdf } from '../lib/inspect.ts';
import { usePdfTool } from '../lib/usePdfTool.ts';

const MAX_PAGES = 200;

export function PdfToImages() {
  const tool = usePdfTool();
  const [type, setType] = useState<'jpg' | 'png'>('jpg');
  const [page, setPage] = useState(0);
  const pages = tool.source?.pages ?? 0;

  function convert() {
    const file = tool.source!.file;
    let cancelled = false;
    const result = withPdf(file, async (doc) => {
      const images: Record<string, Uint8Array> = {};
      for (let n = 1; n <= doc.numPages; n++) {
        if (cancelled) throw new Error('cancelled');
        setPage(n);
        const canvas = await renderPage(doc, n, (w, h) => Math.min(150 / 72, 4000 / Math.max(w, h)));
        const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type === 'jpg' ? 'image/jpeg' : 'image/png', 0.9));
        if (!blob) throw new Error('The browser could not encode the image.');
        images[`page-${String(n).padStart(3, '0')}.${type}`] = new Uint8Array(await blob.arrayBuffer());
      }
      const all = Object.values(images);
      // Images are already compressed, so the zip only stores them.
      return all.length === 1 ? all[0] : zipSync(images, { level: 0 });
    }).finally(() => setPage(0));
    tool.save({ result, cancel: () => { cancelled = true; } }, 'images', pages === 1 ? type : 'zip');
  }

  return (
    <SourceView tool={tool}>
      <label className="field">
        Image format
        <select value={type} disabled={tool.busy} onChange={(e) => { tool.clear(); setType(e.target.value as 'jpg' | 'png'); }}>
          <option value="jpg">JPG, smaller files</option>
          <option value="png">PNG, sharper text</option>
        </select>
      </label>
      {pages > MAX_PAGES && <p className="error">This tool handles up to {MAX_PAGES} pages. Use Split PDF to take a part first.</p>}
      <div className="actions">
        <button className="primary" disabled={tool.busy || pages > MAX_PAGES} onClick={convert}>
          {pages > 1 ? 'Convert and download zip' : 'Convert and download'}
        </button>
        <span role="status">{page ? `Page ${page} of ${pages}` : tool.done}</span>
      </div>
    </SourceView>
  );
}
