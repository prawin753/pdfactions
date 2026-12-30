/** Turns "1-3, 5" into zero-based page indices. Throws an Error whose message can be shown to the user. */
export function parseRanges(text: string, pageCount: number): number[] {
  const indices: number[] = [];
  for (const part of text.split(',').map((p) => p.trim()).filter(Boolean)) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) throw new Error(`"${part}" isn't a page or a range. Write them like 1-3, 5.`);
    const from = Number(match[1]);
    const to = Number(match[2] ?? match[1]);
    if (from < 1 || to < 1 || from > pageCount || to > pageCount) {
      throw new Error(`"${part}" is outside this file, which has pages 1 to ${pageCount}.`);
    }
    const step = from <= to ? 1 : -1;
    for (let page = from; page !== to + step; page += step) indices.push(page - 1);
  }
  if (!indices.length) throw new Error('Type at least one page number.');
  return indices;
}
