/** Every page of the site. The build writes one HTML file per entry. */
export interface Page {
  path: string;
  title: string;
  description: string;
  heading: string;
  /** Short name for the navigation and long name for the home page. Tools only. */
  tool?: { name: string; card: string; blurb: string };
  steps?: string[];
  faq?: [question: string, answer: string][];
}

const PRIVATE: [string, string] = ['Are my files uploaded?', 'No. The work happens in your browser, on your own device.'];
const FREE: [string, string] = ['Is it free?', 'Yes. There is no sign-up and no watermark.'];

export const HOME: Page = {
  path: '/',
  title: 'Merge & Compress PDF Free, No Upload | PDF Actions',
  description: 'Merge, compress and split PDFs and turn images into PDF, free. Everything runs in your browser, so your files are never uploaded.',
  heading: 'PDF tools that keep your files private',
};

export const TOOLS: Page[] = [
  {
    path: '/merge-pdf',
    title: 'Merge PDF Files Free, No Upload | PDF Actions',
    description: 'Combine several PDF files into one, in the order you choose. Free, no sign-up, and your files never leave your device.',
    heading: 'Merge PDFs',
    tool: { name: 'Merge', card: 'Merge PDFs', blurb: 'Combine several files into one, in the order you choose.' },
    steps: ['Choose two or more PDFs, or drop them onto the page.', 'Drag them into the order you want.', 'Select Merge and download.'],
    faq: [
      PRIVATE,
      FREE,
      ['Are bookmarks and forms kept?', 'Bookmarks are not kept, and fillable form fields may stop working.'],
      ['Is there a size limit?', 'The files together can be at most 300 MB.'],
    ],
  },
  {
    path: '/compress-pdf',
    title: 'Compress PDF Free, No Upload | PDF Actions',
    description: 'Make a PDF smaller for email or upload limits. Choose from three quality levels. Free, and your file never leaves your device.',
    heading: 'Compress a PDF',
    tool: { name: 'Compress', card: 'Compress a PDF', blurb: 'Make a file smaller so it fits an upload or email limit.' },
    steps: ['Choose a PDF, or drop it onto the page.', 'Pick Low, Medium or High compression.', 'Select Compress, then download the smaller file.'],
    faq: [
      PRIVATE,
      FREE,
      ['How much smaller will my PDF be?', 'It depends on what is inside. Scans and photos shrink the most. A file that is mostly text may not shrink at all.'],
      ['Is there a size limit?', 'A file can be at most 200 MB.'],
    ],
  },
  {
    path: '/split-pdf',
    title: 'Split PDF Free, Extract Pages With No Upload | PDF Actions',
    description: 'Save just the pages you need from a PDF as a new file. Free, no sign-up, and your file never leaves your device.',
    heading: 'Split a PDF',
    tool: { name: 'Split', card: 'Split a PDF', blurb: 'Save just the pages you need as a new file.' },
    steps: ['Choose a PDF, or drop it onto the page.', 'Type the pages you want, such as 1-3, 5.', 'Select Extract and download.'],
    faq: [
      PRIVATE,
      FREE,
      ['Can I change the page order?', 'Yes. Pages are saved in the order you type them, so 3, 1 puts page 3 first.'],
      ['Is there a size limit?', 'A file can be at most 200 MB.'],
    ],
  },
  {
    path: '/jpg-to-pdf',
    title: 'JPG to PDF Free, No Upload | PDF Actions',
    description: 'Turn JPG and PNG images into one PDF, one image per page. Free, and your photos never leave your device.',
    heading: 'Images to PDF',
    tool: { name: 'JPG to PDF', card: 'Images to PDF', blurb: 'Turn JPG or PNG photos into one PDF.' },
    steps: ['Choose your JPG or PNG images, or drop them onto the page.', 'Drag them into order and pick a page size.', 'Select Create PDF and download.'],
    faq: [
      PRIVATE,
      FREE,
      ['Which images can I use?', 'JPG and PNG. HEIC photos need to be saved as JPG first.'],
      ['Is there a size limit?', 'The images together can be at most 200 MB.'],
    ],
  },
  {
    path: '/organize-pdf',
    title: 'Rotate, Reorder & Delete PDF Pages Free | PDF Actions',
    description: 'Rotate, rearrange and remove the pages of a PDF, then save it. Free, and your file never leaves your device.',
    heading: 'Organize PDF pages',
    tool: { name: 'Organize', card: 'Organize pages', blurb: 'Rotate, reorder or delete pages.' },
    steps: ['Choose a PDF, or drop it onto the page.', 'Drag pages into order, and rotate or remove any of them.', 'Select Save and download.'],
    faq: [
      PRIVATE,
      FREE,
      ['Is there a page limit?', 'This tool handles up to 300 pages and files up to 200 MB.'],
      ['Are bookmarks kept?', 'No. Bookmarks are dropped and fillable form fields may stop working.'],
    ],
  },
  {
    path: '/pdf-to-jpg',
    title: 'PDF to JPG Free, No Upload | PDF Actions',
    description: 'Save every page of a PDF as a JPG or PNG image. Free, and your file never leaves your device.',
    heading: 'PDF to images',
    tool: { name: 'PDF to JPG', card: 'PDF to JPG', blurb: 'Save each page as a JPG or PNG image.' },
    steps: ['Choose a PDF, or drop it onto the page.', 'Pick JPG or PNG.', 'Select Convert. More than one page downloads as a zip.'],
    faq: [
      PRIVATE,
      FREE,
      ['How sharp are the images?', 'Pages are drawn at 150 dots per inch, which suits screens and everyday printing.'],
      ['Is there a page limit?', 'This tool handles up to 200 pages and files up to 200 MB.'],
    ],
  },
  {
    path: '/add-page-numbers',
    title: 'Add Page Numbers to PDF Free | PDF Actions',
    description: 'Number the pages of a PDF, choosing the position and first number. Free, and your file never leaves your device.',
    heading: 'Add page numbers',
    tool: { name: 'Page numbers', card: 'Page numbers', blurb: 'Number every page of a PDF.' },
    steps: ['Choose a PDF, or drop it onto the page.', 'Pick the position and the first number.', 'Select Add numbers and download.'],
    faq: [
      PRIVATE,
      FREE,
      ['Can I show the total?', 'Yes. Tick Show the total to get numbers such as 1 of 8.'],
    ],
  },
  {
    path: '/watermark-pdf',
    title: 'Add Watermark to PDF Free, No Upload | PDF Actions',
    description: 'Stamp text such as CONFIDENTIAL or DRAFT across every page of a PDF. Free, and your file never leaves your device.',
    heading: 'Watermark a PDF',
    tool: { name: 'Watermark', card: 'Watermark', blurb: 'Stamp text across every page.' },
    steps: ['Choose a PDF, or drop it onto the page.', 'Type the text and set how strong it looks.', 'Select Add watermark and download.'],
    faq: [
      PRIVATE,
      FREE,
      ['Which letters can I use?', 'English and Western European letters, numbers and punctuation.'],
      ['Can the watermark be removed?', 'Someone with a PDF editor can remove it, so do not rely on it for security.'],
    ],
  },
  {
    path: '/sign-pdf',
    title: 'Sign PDF Free Online, No Upload | PDF Actions',
    description: 'Draw your signature or add a picture of it, and place it on a PDF. Free, and your file never leaves your device.',
    heading: 'Sign a PDF',
    tool: { name: 'Sign', card: 'Sign a PDF', blurb: 'Draw your signature and place it on a page.' },
    steps: ['Choose a PDF, or drop it onto the page.', 'Draw your signature, or add a picture of it.', 'Click the page where it should go, then select Sign and download.'],
    faq: [
      PRIVATE,
      FREE,
      ['Is this a certified digital signature?', 'No. It places a picture of your signature on the page. It does not use a certificate to prove who signed.'],
    ],
  },
  {
    path: '/protect-pdf',
    title: 'Password Protect PDF Free, No Upload | PDF Actions',
    description: 'Add a password to a PDF with AES 256-bit encryption. Free, and your file and password never leave your device.',
    heading: 'Protect a PDF',
    tool: { name: 'Protect', card: 'Protect with password', blurb: 'Add a password to a PDF.' },
    steps: ['Choose a PDF, or drop it onto the page.', 'Type a password twice.', 'Select Protect and download.'],
    faq: [
      PRIVATE,
      FREE,
      ['What if I forget the password?', 'It cannot be recovered. Keep the original file somewhere safe.'],
      ['How is the file encrypted?', 'With AES 256-bit encryption. A long password is much harder to guess.'],
    ],
  },
  {
    path: '/unlock-pdf',
    title: 'Unlock PDF Free: Remove a Known Password | PDF Actions',
    description: 'Remove the password from a PDF you can open. Free, and your file and password never leave your device.',
    heading: 'Unlock a PDF',
    tool: { name: 'Unlock', card: 'Unlock a PDF', blurb: 'Remove a password you know.' },
    steps: ['Choose the protected PDF.', 'Type its password. Leave it empty if the file opens but blocks printing or copying.', 'Select Unlock and download.'],
    faq: [
      PRIVATE,
      FREE,
      ['Can it crack a forgotten password?', 'No. You need the password to open a locked file.'],
      ['Whose files can I unlock?', 'Only unlock files that are yours or that you have permission to change.'],
    ],
  },
  {
    path: '/ocr-pdf',
    title: 'OCR PDF Free: Make Scans Searchable | PDF Actions',
    description: 'Add searchable, selectable text to a scanned PDF. English, free, and your file never leaves your device.',
    heading: 'Make a scan searchable',
    tool: { name: 'OCR', card: 'OCR scanned pages', blurb: 'Make scanned text searchable.' },
    steps: ['Choose a scanned PDF, or drop it onto the page.', 'Select Make searchable.', 'Keep the tab open until the download starts.'],
    faq: [
      PRIVATE,
      FREE,
      ['Which languages work?', 'English only for now.'],
      ['Will the pages look different?', 'No. An invisible text layer is added on top. Pages that already contain text are left alone.'],
      ['How accurate is it?', 'Clear, straight scans read well. Check anything important, especially numbers.'],
    ],
  },
];

export const PAGES = [HOME, ...TOOLS];

export const findPage = (pathname: string) => {
  const path = pathname.replace(/(\.html|\/)$/, '') || '/';
  return PAGES.find((p) => p.path === path) ?? HOME;
};
