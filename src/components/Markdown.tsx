import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { resolveContentHref } from '@/lib/links';
import { idNaglowkow } from '@/lib/naglowki';
import { znajdzRycine } from '@/lib/ryciny';
import { ArticleMargin } from './ds';
import { Karuzela } from './Karuzela';
import { RycinaView } from './RycinaView';
import { Schemat } from './Schematy';

type Attrs = Record<string, unknown> & { children?: ReactNode };
type HastNode = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: HastNode[] };

const attr = (props: Attrs, name: string) => {
  const node = props.node as { properties?: Attrs } | undefined;
  const camel = name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  const v = props[name] ?? node?.properties?.[name] ?? node?.properties?.[camel];
  return typeof v === 'string' || typeof v === 'number' ? String(v) : '';
};

const tekstWezla = (n: HastNode): string => (n.type === 'text' ? (n.value ?? '') : (n.children ?? []).map(tekstWezla).join(''));

/** Gives every h2 the id the table of contents links to (same rule as the server's `toc`). */
function rehypeIdNaglowkow() {
  return (drzewo: HastNode) => {
    const h2: HastNode[] = [];
    const zbierz = (n: HastNode) => {
      if (n.type === 'element' && n.tagName === 'h2') h2.push(n);
      n.children?.forEach(zbierz);
    };
    zbierz(drzewo);
    const ids = idNaglowkow(h2.map((n) => tekstWezla(n).trim()));
    h2.forEach((n, i) => (n.properties = { ...n.properties, id: ids[i] }));
  };
}

/**
 * Lesson tags, each with the opening tag on its own line and blank lines
 * inside so the content stays Markdown:
 *
 *   <margines>          a side note beside the next paragraph (above it on a phone)
 *   <zadanie data-czas="20 min">   an exercise box: what to do, with a time
 *   <paleta data-kolory="#f2d43d Żółta cytrynowa;#c22e2e Karmin">   colour swatches
 *   <mistrz data-id="durer">       a link card to an illustrator of the gallery
 *   <rycina data-id="…">           a historic plate from content/ryciny.json, with its credit
 *   <ryciny data-id="… …">         several plates side by side (ids separated by spaces)
 *   <karuzela data-id="… …" data-tytul="…">   many plates in a horizontal carousel
 *   <schemat data-id="…">          an instructional drawing from Schematy.tsx
 */
const lessonTags = {
  schemat: (props: Attrs) => <Schemat id={attr(props, 'data-id')} />,
  rycina: (props: Attrs) => <RycinaView r={znajdzRycine(attr(props, 'data-id'))} rozmiar="mala" />,
  ryciny: (props: Attrs) => {
    const ids = attr(props, 'data-id').split(/\s+/).filter(Boolean);
    return (
      <div className="ryciny ryciny--lekcja" style={{ '--ile': ids.length } as CSSProperties}>
        {ids.map((id) => (
          <RycinaView key={id} r={znajdzRycine(id)} rozmiar="mala" />
        ))}
      </div>
    );
  },
  karuzela: (props: Attrs) => (
    <Karuzela
      tytul={attr(props, 'data-tytul')}
      ryciny={attr(props, 'data-id')
        .split(/\s+/)
        .filter(Boolean)
        .map((id) => znajdzRycine(id))}
    />
  ),
  margines: ({ children }: { children?: ReactNode }) => (
    <ArticleMargin>
      <div className="margines">{children}</div>
    </ArticleMargin>
  ),
  zadanie: (props: Attrs) => (
    <aside className="zadanie" aria-label="Ćwiczenie">
      <p className="zadanie__etykieta">
        Ćwiczenie{attr(props, 'data-czas') && <span className="zadanie__czas"> · {attr(props, 'data-czas')}</span>}
      </p>
      <div className="zadanie__tresc">{props.children}</div>
    </aside>
  ),
  paleta: (props: Attrs) => {
    const kolory = attr(props, 'data-kolory')
      .split(';')
      .map((k) => k.trim())
      .filter(Boolean)
      .map((k) => {
        const [hex, ...nazwa] = k.split(' ');
        return { hex, nazwa: nazwa.join(' ') };
      });
    return (
      <ul className="paleta" aria-label="Paleta">
        {kolory.map((k) => (
          <li key={k.hex + k.nazwa}>
            <span className="paleta__probka" style={{ background: k.hex }} aria-hidden="true" />
            <span>{k.nazwa}</span>
          </li>
        ))}
      </ul>
    );
  },
  mistrz: (props: Attrs) => (
    <Link className="mistrz-link" href={`/mistrzowie#${attr(props, 'data-id')}`}>
      {props.children ?? 'Zobacz w galerii mistrzów'}
    </Link>
  ),
};

const link = (baseDir: string): Components['a'] =>
  function MarkdownLink({ href = '', children }) {
    const target = resolveContentHref(href, baseDir);
    if (/^https?:/.test(target)) {
      return (
        <a href={target} target="_blank" rel="noreferrer">
          {children}
        </a>
      );
    }
    return <Link href={target}>{children}</Link>;
  };

/**
 * Renders lesson Markdown from `content/`. Raw HTML is allowed for the lesson
 * tags: the content is authored in this repository, never taken from users.
 */
export function Markdown({ source, baseDir, quiz }: { source: string; baseDir: string; quiz?: ReactNode }) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeIdNaglowkow]}
        components={{
          a: link(baseDir),
          table: ({ children }) => (
            <div className="prose__table" role="region" aria-label="Tabela" tabIndex={0}>
              <table>{children}</table>
            </div>
          ),
          ...(lessonTags as unknown as Components),
          ...({ 'quiz-krokowy': () => quiz ?? null } as unknown as Components),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}

/** One paragraph of Markdown rendered without its <p>, for a slot that is already one. */
export function MarkdownInline({ source, baseDir }: { source: string; baseDir: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} disallowedElements={['p']} unwrapDisallowed components={{ a: link(baseDir) }}>
      {source}
    </ReactMarkdown>
  );
}
