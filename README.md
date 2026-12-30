# PDF Actions

Twelve PDF tools that run entirely in the browser: merge, compress, split, organize pages,
images to PDF, PDF to images, page numbers, watermark, sign, protect, unlock and OCR.
Files are never uploaded.

```bash
npm install
npm run dev      # local development
npm test         # unit and compression tests
npm run build    # static site in dist/
```

## Deploying

Upload `dist/` to a static host that serves `/merge-pdf` from `merge-pdf.html`
(Netlify and Cloudflare Pages do; `vercel.json` sets it up for Vercel). The site
must sit at the root of its domain.

Set `VITE_SITE_URL` (for example `https://example.com`) when building to add
canonical links, `sitemap.xml` and `robots.txt`. Page titles and text are in
`src/pages.ts`.

This project is licensed under the AGPL 3.0 because it uses Ghostscript. A public
deployment must offer its source code: set `VITE_SOURCE_URL` to the repository
address when building, and the footer links to it.

## Known limits

- Merging does not keep bookmarks, and fillable form fields may stop working.
- Password-protected and restricted PDFs are rejected.
- Size limits: 300 MB in total for merging, 200 MB for the other tools.
- Page limits: 300 for organizing, 200 for PDF to images, 100 for OCR.
- OCR reads English only. Watermarks use Latin characters only.
- Signing adds a picture, not a certificate-based digital signature.
