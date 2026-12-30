import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/geist';
import './styles.css';
import { App } from './App.tsx';
import { findPage } from './pages.ts';

// Loaded on demand, so each page downloads only its own tool.
const loaders: Record<string, () => Promise<ComponentType>> = {
  '/merge-pdf': () => import('./tools/Merge.tsx').then((m) => m.Merge),
  '/compress-pdf': () => import('./tools/Compress.tsx').then((m) => m.Compress),
  '/split-pdf': () => import('./tools/Split.tsx').then((m) => m.Split),
  '/jpg-to-pdf': () => import('./tools/ImagesToPdf.tsx').then((m) => m.ImagesToPdf),
  '/organize-pdf': () => import('./tools/Organize.tsx').then((m) => m.Organize),
  '/pdf-to-jpg': () => import('./tools/PdfToImages.tsx').then((m) => m.PdfToImages),
  '/add-page-numbers': () => import('./tools/PageNumbers.tsx').then((m) => m.PageNumbers),
  '/watermark-pdf': () => import('./tools/Watermark.tsx').then((m) => m.Watermark),
  '/sign-pdf': () => import('./tools/Sign.tsx').then((m) => m.Sign),
  '/protect-pdf': () => import('./tools/Password.tsx').then((m) => m.Protect),
  '/unlock-pdf': () => import('./tools/Password.tsx').then((m) => m.Unlock),
  '/ocr-pdf': () => import('./tools/Ocr.tsx').then((m) => m.Ocr),
};

// The "All tools" menu closes on an outside click or Escape.
const closeMenus = (except?: Node) =>
  document.querySelectorAll<HTMLDetailsElement>('details.menu[open]').forEach((menu) => {
    if (!except || !menu.contains(except)) menu.open = false;
  });
addEventListener('click', (e) => closeMenus(e.target as Node));
addEventListener('keydown', (e) => e.key === 'Escape' && closeMenus());

const page = findPage(location.pathname);
document.title = page.title;
const Tool = await loaders[page.path]?.();

// The built HTML already holds this page's text. It stays on screen until the tool has loaded.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App page={page}>{Tool && <Tool />}</App>
  </StrictMode>,
);
