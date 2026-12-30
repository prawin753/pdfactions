import { CloudUpload } from 'lucide-react';
import { useState, type DragEvent } from 'react';

interface Props {
  multiple?: boolean;
  accept?: string;
  label: string;
  hint: string;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

const hasFiles = (e: DragEvent) => e.dataTransfer.types.includes('Files');

export function DropZone({ multiple, accept = 'application/pdf,.pdf', label, hint, disabled, onFiles }: Props) {
  const [over, setOver] = useState(false);

  return (
    <label
      className={`drop${over ? ' over' : ''}`}
      onDragOver={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        setOver(false);
        const files = [...e.dataTransfer.files];
        if (!disabled) onFiles(multiple ? files : files.slice(0, 1));
      }}
    >
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = '';
        }}
      />
      <CloudUpload className="drop-icon" size={40} strokeWidth={1.5} aria-hidden />
      <strong>{label}</strong>
      <span>{hint}</span>
    </label>
  );
}
