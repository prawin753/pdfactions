import { ArrowLeft, ArrowRight, RotateCw, Trash2 } from 'lucide-react';
import { useState } from 'react';

export interface SortableItem {
  id: string;
  name: string;
  meta: string;
  thumbnail: string;
  /** Degrees to show the thumbnail turned by. */
  turn?: number;
}

interface Props {
  items: SortableItem[];
  disabled: boolean;
  onMove: (from: number, to: number) => void;
  onRemove: (id: string) => void;
  onRotate?: (id: string) => void;
}

export function SortableList({ items, disabled, onMove, onRemove, onRotate }: Props) {
  const [dragged, setDragged] = useState<number | null>(null);

  return (
    <ol className="pages">
      {items.map((item, index) => (
        <li
          key={item.id}
          draggable={!disabled}
          className={dragged === index ? 'dragged' : undefined}
          onDragStart={(e) => {
            e.dataTransfer.setData('text/plain', item.id);
            setDragged(index);
          }}
          onDragEnd={() => setDragged(null)}
          onDragOver={(e) => dragged !== null && e.preventDefault()}
          onDrop={(e) => {
            if (dragged === null) return;
            e.preventDefault();
            onMove(dragged, index);
            setDragged(null);
          }}
        >
          <div className="thumb"><img src={item.thumbnail} alt="" draggable={false} style={item.turn ? { rotate: `${item.turn}deg`, scale: item.turn % 180 ? '0.75' : '1' } : undefined} /></div>
          <span className="name" title={item.name}>{item.name}</span>
          <span className="meta">{item.meta}</span>
          <span className="controls">
            <button disabled={disabled || index === 0} aria-label={`Move ${item.name} earlier`} onClick={() => onMove(index, index - 1)}><ArrowLeft size={16} aria-hidden /></button>
            <button disabled={disabled || index === items.length - 1} aria-label={`Move ${item.name} later`} onClick={() => onMove(index, index + 1)}><ArrowRight size={16} aria-hidden /></button>
            {onRotate && <button disabled={disabled} aria-label={`Rotate ${item.name}`} onClick={() => onRotate(item.id)}><RotateCw size={16} aria-hidden /></button>}
            <button disabled={disabled} aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)}><Trash2 size={16} aria-hidden /></button>
          </span>
        </li>
      ))}
    </ol>
  );
}
