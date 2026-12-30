import { useEffect, useState } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { SignaturePad } from '../components/SignaturePad.tsx';
import { readImage } from '../lib/image.ts';
import { renderPage, withPdf } from '../lib/inspect.ts';
import { pdfJob } from '../lib/pdfJob.ts';
import { usePdfTool } from '../lib/usePdfTool.ts';

async function toPng(blob: Blob) {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
  return canvas.toDataURL('image/png');
}

export function Sign() {
  const tool = usePdfTool();
  const [signature, setSignature] = useState('');
  const [page, setPage] = useState(1);
  const [preview, setPreview] = useState('');
  const [spot, setSpot] = useState({ x: 0.7, y: 0.85 });
  const [width, setWidth] = useState(30);
  const file = tool.source?.file;

  useEffect(() => setPage(1), [file]);

  useEffect(() => {
    if (!file) return;
    let current = true;
    setPreview('');
    withPdf(file, async (doc) => {
      if (page > doc.numPages) return;
      const canvas = await renderPage(doc, page, (w) => 900 / w);
      if (current) setPreview(canvas.toDataURL('image/png'));
    }).catch((e) => tool.setError((e as Error).message));
    return () => { current = false; };
  }, [file, page]);

  async function upload([image]: File[]) {
    if (!image) return;
    tool.clear();
    try {
      setSignature(await toPng((await readImage(image)).data));
    } catch (e) {
      tool.setError((e as Error).message);
    }
  }

  function sign() {
    // Decoded by hand: the content security policy blocks fetch() of data: addresses.
    const png = Uint8Array.from(atob(signature.split(',')[1]), (c) => c.charCodeAt(0));
    tool.save(pdfJob({ op: 'sign', file: file!, png, place: { page: page - 1, ...spot, width: width / 100 } }), 'signed');
  }

  const place = (next: Partial<typeof spot>) => {
    tool.clear();
    setSpot((s) => ({ ...s, ...next }));
  };

  return (
    <>
      <DropZone disabled={tool.busy} label={file ? 'Choose a different PDF' : 'Choose a PDF'} hint="or drop it here" onFiles={tool.choose} />
      {tool.error && <p className="error" role="alert">{tool.error}</p>}

      {tool.source && (
        <>
          <h2>Your signature</h2>
          <SignaturePad onChange={(png) => { tool.clear(); setSignature(png); }} />
          <label className="field">
            Or use a picture of it (a PNG with a transparent background looks best)
            <input type="file" accept="image/png,image/jpeg" onChange={(e) => upload([...(e.target.files ?? [])])} />
          </label>

          <h2>Where it goes</h2>
          <p className="note">Click the page to place your signature.</p>
          {tool.source.pages > 1 && (
            <label className="field">
              Page (1 to {tool.source.pages})
              <input type="number" min={1} max={tool.source.pages} value={page} onChange={(e) => { tool.clear(); setPage(Math.min(tool.source!.pages, Math.max(1, Math.floor(Number(e.target.value))))); }} />
            </label>
          )}
          {preview && (
            <div
              className="sheet"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                place({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
              }}
            >
              <img src={preview} alt={`Page ${page}`} />
              {signature && <img className="signature" src={signature} alt="Your signature" style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, width: `${width}%` }} />}
            </div>
          )}
          <label className="field">
            Size
            <input type="range" min={10} max={70} value={width} onChange={(e) => { tool.clear(); setWidth(Number(e.target.value)); }} />
          </label>
          <label className="field">
            Left to right
            <input type="range" min={0} max={100} value={Math.round(spot.x * 100)} onChange={(e) => place({ x: Number(e.target.value) / 100 })} />
          </label>
          <label className="field">
            Top to bottom
            <input type="range" min={0} max={100} value={Math.round(spot.y * 100)} onChange={(e) => place({ y: Number(e.target.value) / 100 })} />
          </label>

          <div className="actions">
            <button className="primary" disabled={tool.busy || !signature || !preview} onClick={sign}>Sign and download</button>
            <span role="status">{tool.done || (!signature && 'Draw or add a signature first.')}</span>
          </div>
        </>
      )}
    </>
  );
}
