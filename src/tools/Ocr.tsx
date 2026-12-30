import { useState } from 'react';
import { SourceView } from '../components/SourceView.tsx';
import { plural } from '../lib/format.ts';
import { ocrLayers } from '../lib/ocr.ts';
import { pdfJob } from '../lib/pdfJob.ts';
import { usePdfTool } from '../lib/usePdfTool.ts';

const MAX_PAGES = 100;

export function Ocr() {
  const tool = usePdfTool();
  const [page, setPage] = useState(0);
  const [note, setNote] = useState('');
  const [stopper, setStopper] = useState<AbortController | null>(null);
  const pages = tool.source?.pages ?? 0;

  async function recognise() {
    const file = tool.source!.file;
    const abort = new AbortController();
    let save: ReturnType<typeof pdfJob> | undefined;
    setStopper(abort);
    setNote('');
    const result = (async () => {
      const layers = await ocrLayers(file, abort.signal, setPage);
      abort.signal.throwIfAborted();
      const read = layers.filter(Boolean).length;
      setNote(read ? `Read ${plural(read, 'page')}.` : 'Every page already had text, so nothing was added.');
      save = pdfJob({ op: 'textLayers', file, layers });
      return save.result;
    })().finally(() => {
      setPage(0);
      setStopper(null);
    });
    await tool.save({ result, cancel: () => { abort.abort(); save?.cancel(); } }, 'searchable');
  }

  return (
    <SourceView tool={tool}>
      <p className="note">Reads English text. The first run downloads the reader, so it takes longer.</p>
      {pages > MAX_PAGES && <p className="error">This tool handles up to {MAX_PAGES} pages. Use Split PDF to take a part first.</p>}
      <div className="actions">
        <button className="primary" disabled={tool.busy || pages > MAX_PAGES} onClick={recognise}>Make searchable and download</button>
        {stopper && <button onClick={() => stopper.abort()}>Cancel</button>}
      </div>
      {stopper && (
        <div role="status">
          <progress max={pages} value={page || undefined} />
          <p className="meta">{page ? `Reading page ${page} of ${pages}` : 'Loading the text reader…'}</p>
        </div>
      )}
      {!stopper && tool.done && <p role="status">{note} {tool.done}</p>}
    </SourceView>
  );
}
