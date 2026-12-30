import { useRef, type PointerEvent } from 'react';

/** Draw a signature with a mouse, finger or pen. Reports a transparent PNG cut to the ink. */
export function SignaturePad({ onChange }: { onChange: (png: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ink = useRef<{ left: number; top: number; right: number; bottom: number } | null>(null);
  const drawing = useRef(false);

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) * e.currentTarget.width) / rect.width, y: ((e.clientY - rect.top) * e.currentTarget.height) / rect.height };
  };

  const grow = ({ x, y }: { x: number; y: number }) => {
    const b = ink.current ?? { left: x, top: y, right: x, bottom: y };
    ink.current = { left: Math.min(b.left, x), top: Math.min(b.top, y), right: Math.max(b.right, x), bottom: Math.max(b.bottom, y) };
  };

  function down(e: PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const context = e.currentTarget.getContext('2d')!;
    const p = point(e);
    Object.assign(context, { lineWidth: 4, lineCap: 'round', lineJoin: 'round', strokeStyle: '#14213d' });
    context.beginPath();
    context.moveTo(p.x, p.y);
    grow(p);
  }

  function drag(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const context = e.currentTarget.getContext('2d')!;
    const p = point(e);
    context.lineTo(p.x, p.y);
    context.stroke();
    grow(p);
  }

  function up() {
    if (!drawing.current) return;
    drawing.current = false;
    const b = ink.current!;
    const out = document.createElement('canvas');
    out.width = Math.ceil(b.right - b.left) + 8;
    out.height = Math.ceil(b.bottom - b.top) + 8;
    out.getContext('2d')!.drawImage(canvas.current!, b.left - 4, b.top - 4, out.width, out.height, 0, 0, out.width, out.height);
    onChange(out.toDataURL('image/png'));
  }

  function clear() {
    const c = canvas.current!;
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    ink.current = null;
    onChange('');
  }

  return (
    <div className="pad">
      <canvas ref={canvas} width={600} height={200} aria-label="Draw your signature here" onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} />
      <button type="button" onClick={clear}>Clear</button>
    </div>
  );
}
