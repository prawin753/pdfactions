export const LEVELS = {
  low: { name: 'Low', preset: '/printer', note: 'Keeps print quality. Images up to 300 dpi.' },
  medium: { name: 'Medium', preset: '/ebook', note: 'Good for reading on screen. Images up to 150 dpi.' },
  high: { name: 'High', preset: '/screen', note: 'Smallest file. Images drop to 72 dpi and can look soft.' },
} as const;

export type Level = keyof typeof LEVELS;

export const gsArgs = (level: Level) => [
  '-dBATCH',
  '-dNOPAUSE',
  '-sDEVICE=pdfwrite',
  '-dCompatibilityLevel=1.6',
  `-dPDFSETTINGS=${LEVELS[level].preset}`,
  '-dDetectDuplicateImages=true',
  '-sOutputFile=output.pdf',
  'input.pdf',
];
