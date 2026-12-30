import { useState } from 'react';
import { SourceView } from '../components/SourceView.tsx';
import { pdfJob } from '../lib/pdfJob.ts';
import { usePdfTool } from '../lib/usePdfTool.ts';

// The built-in PDF font only has Latin characters.
const SUPPORTED = /^[\x20-\x7e\xa0-\xff]*$/;

export function Watermark() {
  const tool = usePdfTool();
  const [text, setText] = useState('CONFIDENTIAL');
  const [opacity, setOpacity] = useState(30);
  const unsupported = !SUPPORTED.test(text);

  return (
    <SourceView tool={tool}>
      <label className="field">
        Watermark text
        <input value={text} maxLength={60} onChange={(e) => { tool.clear(); setText(e.target.value); }} />
      </label>
      {unsupported && <p className="error" role="alert">Use English or Western European letters, numbers and punctuation.</p>}
      <label className="field">
        Strength: {opacity}%
        <input type="range" min={10} max={80} step={5} value={opacity} onChange={(e) => { tool.clear(); setOpacity(Number(e.target.value)); }} />
      </label>
      <div className="actions">
        <button
          className="primary"
          disabled={tool.busy || unsupported || !text.trim()}
          onClick={() => tool.save(pdfJob({ op: 'watermark', file: tool.source!.file, text: text.trim(), opacity: opacity / 100 }), 'watermarked')}
        >
          Add watermark and download
        </button>
        <span role="status">{tool.done}</span>
      </div>
    </SourceView>
  );
}
