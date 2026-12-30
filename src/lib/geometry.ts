export interface Box { x: number; y: number; width: number; height: number }

/** Page size as a reader sees it, after the page's rotation. */
export const visualSize = (box: Box, rotation: number) =>
  rotation % 180 === 0 ? { width: box.width, height: box.height } : { width: box.height, height: box.width };

/** Converts a point measured from the visible bottom-left corner into page coordinates. */
export function toPage(box: Box, rotation: number, u: number, v: number) {
  const { x, y, width, height } = box;
  switch (((rotation % 360) + 360) % 360) {
    case 90: return { x: x + width - v, y: y + u };
    case 180: return { x: x + width - u, y: y + height - v };
    case 270: return { x: x + v, y: y + height - u };
    default: return { x: x + u, y: y + v };
  }
}
