import { ChevronDown, FileStack, Gift, ShieldCheck, UserRoundX } from 'lucide-react';
import type { ReactNode } from 'react';
import { CATALOG } from './components/catalog.ts';
import { HOME, TOOLS, type Page } from './pages.ts';

const SOURCE_URL: string | undefined = import.meta.env.VITE_SOURCE_URL;
const PINNED = ['/merge-pdf', '/compress-pdf', '/split-pdf', '/sign-pdf'];

/** The page around a tool. It is also rendered at build time, so it must not need a browser. */
export function App({ page, children }: { page: Page; children?: ReactNode }) {
  return (
    <>
      <Header page={page} />
      <main>
        {page === HOME ? <Home /> : <ToolPage page={page}>{children}</ToolPage>}
      </main>
      <Footer />
    </>
  );
}

function Header({ page }: { page: Page }) {
  return (
    <header className="topbar">
      <div className="wrap">
        <a className="brand" href="/">
          <span className="brand-mark"><FileStack size={18} aria-hidden /></span>
          PDF Actions
        </a>
        <nav aria-label="Tools">
          {PINNED.map((path) => (
            <a key={path} className="pinned" href={path} aria-current={path === page.path ? 'page' : undefined}>
              {TOOLS.find((t) => t.path === path)!.tool!.name}
            </a>
          ))}
          <details className="menu">
            <summary>All tools <ChevronDown size={16} aria-hidden /></summary>
            <div className="menu-panel">
              {CATALOG.map((group) => (
                <div key={group.name}>
                  <p className="menu-title">{group.name}</p>
                  {group.tools.map(({ page: t, Icon }) => (
                    <a key={t.path} href={t.path} aria-current={t === page ? 'page' : undefined}>
                      <Icon size={16} className={group.colour} aria-hidden /> {t.tool!.card}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </details>
        </nav>
      </div>
    </header>
  );
}

const PROMISES = [
  { Icon: ShieldCheck, text: 'Files stay on your device' },
  { Icon: Gift, text: 'Free to use' },
  { Icon: UserRoundX, text: 'No sign-up' },
];

function Promises() {
  return (
    <ul className="promises">
      {PROMISES.map(({ Icon, text }) => (
        <li key={text}><Icon size={16} aria-hidden /> {text}</li>
      ))}
    </ul>
  );
}

function Home() {
  return (
    <>
      <section className="hero">
        <h1>{HOME.heading}</h1>
        <p>Merge, compress, convert and sign right in your browser. Nothing is uploaded.</p>
        <Promises />
      </section>

      <div className="wrap catalog">
        {CATALOG.map((group) => (
          <section key={group.name}>
            <h2>{group.name}</h2>
            <ul>
              {group.tools.map(({ page: t, Icon }) => (
                <li key={t.path}>
                  <a className="tile" href={t.path}>
                    <span className={`icon ${group.colour}`}><Icon size={22} aria-hidden /></span>
                    <span>
                      <strong>{t.tool!.card}</strong>
                      <span>{t.tool!.blurb}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function ToolPage({ page, children }: { page: Page; children?: ReactNode }) {
  const group = CATALOG.find((g) => g.tools.some((t) => t.page === page))!;
  const { Icon } = group.tools.find((t) => t.page === page)!;

  return (
    <>
      <section className="tool-head">
        <span className={`icon ${group.colour}`}><Icon size={28} aria-hidden /></span>
        <h1>{page.heading}</h1>
        <p>{page.tool!.blurb}</p>
      </section>

      <div className="wrap narrow">
        <div className="workspace">{children ?? <p className="note">Loading the tool…</p>}</div>
        <Promises />

        <section className="about">
          <h2>How it works</h2>
          <ol className="steps">{page.steps?.map((step) => <li key={step}>{step}</li>)}</ol>
          <h2>Questions</h2>
          <div className="faq">
            {page.faq?.map(([question, answer]) => (
              <details key={question}>
                <summary>{question} <ChevronDown size={18} aria-hidden /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function Footer() {
  return (
    <footer>
      <div className="wrap">
        <nav aria-label="All tools">
          {CATALOG.map((group) => (
            <div key={group.name}>
              <p>{group.name}</p>
              {group.tools.map(({ page }) => <a key={page.path} href={page.path}>{page.tool!.card}</a>)}
            </div>
          ))}
        </nav>
        <p className="legal">
          Free software under the GNU AGPL 3.0. Built with Ghostscript, qpdf, Tesseract and PDF.js.
          {SOURCE_URL && <> <a href={SOURCE_URL}>Get the source code</a></>}
        </p>
      </div>
    </footer>
  );
}
