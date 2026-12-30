import { useState } from 'react';
import { SourceView } from '../components/SourceView.tsx';
import { pdfJob } from '../lib/pdfJob.ts';
import type { Position } from '../lib/stamp.ts';
import { usePdfTool } from '../lib/usePdfTool.ts';

export function PageNumbers() {
  const tool = usePdfTool();
  const [position, setPosition] = useState<Position>('bottom-center');
  const [start, setStart] = useState(1);
  const [total, setTotal] = useState(false);

  return (
    <SourceView tool={tool}>
      <label className="field">
        Position
        <select value={position} onChange={(e) => { tool.clear(); setPosition(e.target.value as Position); }}>
          <option value="bottom-center">Bottom centre</option>
          <option value="bottom-right">Bottom right</option>
          <option value="top-right">Top right</option>
        </select>
      </label>
      <label className="field">
        First number
        <input type="number" min={0} value={start} onChange={(e) => { tool.clear(); setStart(Math.max(0, Math.floor(Number(e.target.value)))); }} />
      </label>
      <label className="check">
        <input type="checkbox" checked={total} onChange={(e) => { tool.clear(); setTotal(e.target.checked); }} />
        Show the total, as in 1 of 8
      </label>
      <div className="actions">
        <button className="primary" disabled={tool.busy} onClick={() => tool.save(pdfJob({ op: 'numbers', file: tool.source!.file, options: { position, start, total } }), 'numbered')}>
          Add numbers and download
        </button>
        <span role="status">{tool.done}</span>
      </div>
    </SourceView>
  );
}
