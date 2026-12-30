import { renderToStaticMarkup } from 'react-dom/server';
import { App } from './App.tsx';
import { PAGES, type Page } from './pages.ts';

export { PAGES };
export const render = (page: Page) => renderToStaticMarkup(<App page={page} />);
