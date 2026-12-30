// Writes one HTML file per page, with its own title, description and text, for search engines.
// VITE_SITE_URL (for example https://example.com) also adds canonical links and a sitemap.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { loadEnv } from 'vite';
import { PAGES, render } from '../dist-ssr/prerender.js';

const site = loadEnv('production', process.cwd()).VITE_SITE_URL?.replace(/\/$/, '');
const template = readFileSync('dist/index.html', 'utf8');
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const page of PAGES) {
  const head = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}" />`,
    `<meta property="og:title" content="${escape(page.title)}" />`,
    `<meta property="og:description" content="${escape(page.description)}" />`,
    site && `<link rel="canonical" href="${escape(site + page.path)}" />`,
  ].filter(Boolean).join('\n    ');

  // Functions as replacements, so "$" in page text is not read as a pattern.
  const html = template
    .replace('<!--head-->', () => head)
    .replace('<div id="root"></div>', () => `<div id="root">${render(page)}</div>`);
  writeFileSync(`dist${page.path === '/' ? '/index' : page.path}.html`, html);
}

if (site) {
  const urls = PAGES.map((p) => `  <url><loc>${escape(site + p.path)}</loc></url>`).join('\n');
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
}
rmSync('dist-ssr', { recursive: true });
