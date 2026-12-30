import type { ReactNode } from 'react';
import { formatSize, plural } from '../lib/format.ts';
import type { Source } from '../lib/usePdfTool.ts';
import { DropZone } from './DropZone.tsx';

interface Props {
  tool: { source: Source | null; busy: boolean; error: string; choose: (files: File[]) => void };
  children: ReactNode;
}

/** File picker, then the chosen file beside the tool's options. */
export function SourceView({ tool: { source, busy, error, choose }, children }: Props) {
  return (
    <>
      <DropZone disabled={busy} label={source ? 'Choose a different PDF' : 'Choose a PDF'} hint="or drop it here" onFiles={choose} />
      {error && <p className="error" role="alert">{error}</p>}
      {busy && !source && <p className="note" role="status">Reading file…</p>}
      {source && (
        <div className="bench">
          <figure>
            <div className="thumb"><img src={source.thumbnail} alt="First page of your PDF" /></div>
            <figcaption>
              <span className="name" title={source.file.name}>{source.file.name}</span>
              <span className="meta">{plural(source.pages, 'page')}, {formatSize(source.file.size)}</span>
            </figcaption>
          </figure>
          <div>{children}</div>
        </div>
      )}
    </>
  );
}
