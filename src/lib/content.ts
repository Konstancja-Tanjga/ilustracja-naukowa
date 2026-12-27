import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import modulyJson from '../../content/moduly.json';
import mistrzowieJson from '../../content/mistrzowie.json';
import { idNaglowkow } from './naglowki';
import type { Modul, PytanieQuizu, Quiz, Sciezka } from './types';

/**
 * Whether the assistant answers on this deploy: the switch its route checks
 * (src/app/api/asystent/route.ts). Read when the pages are built, so turning
 * it on takes a new deploy; until then the pages say it is not on yet.
 */
export const asystentWlaczony = process.env.ASYSTENT_WLACZONY === 'true';

const CONTENT_DIR = path.join(process.cwd(), 'content');

export const sciezki = modulyJson.sciezki as Sciezka[];
export const moduly = modulyJson.moduly as Modul[];

export type Mistrz = {
  id: string;
  imie: string;
  lata: string;
  kraj: string;
  technika: string;
  opis: string;
  czego_sie_uczyc: string;
  szukaj: string;
};
export const mistrzowie = mistrzowieJson.mistrzowie as Mistrz[];

export const gotoweModuly = moduly.filter(
  (m): m is Modul & { lekcje: NonNullable<Modul['lekcje']> } => m.gotowy && Array.isArray(m.lekcje),
);

export function znajdzModul(slug: string) {
  return gotoweModuly.find((m) => m.slug === slug);
}

export function znajdzMistrza(id: string) {
  return mistrzowie.find((m) => m.id === id);
}

export async function czytajMarkdown(relPath: string) {
  return readFile(path.join(CONTENT_DIR, relPath), 'utf8');
}

const QUIZ_NAGLOWEK = /^##\s.*Quiz.*próg zaliczenia:\s*(\d+)\s*%/;
const PYTANIE = /^(\d+)\.\s+(.+)$/;
const ODPOWIEDZ = /(?:^|\s)[a-h]\)\s+/;
const POGRUBIONA = /^\*\*[^*]+\*\*$/;
const bezPogrubien = (s: string) => s.replace(/\*+/g, '').trim();

/**
 * Takes the quiz out of a lesson: the `## … Quiz (próg zaliczenia: N%)`
 * section's numbered questions (`1. …`), each followed by an indented
 * `a) … b) … c) …` line with the correct option in bold. The questions are
 * replaced with a `<quiz-krokowy>` tag. The build fails on a malformed quiz.
 */
export function wyodrebnijQuiz(md: string, plik: string): { md: string; quiz: Quiz | null } {
  const linie = md.split('\n');
  const start = linie.findIndex((l) => QUIZ_NAGLOWEK.test(l));
  if (start < 0) return { md, quiz: null };
  const prog = Number(QUIZ_NAGLOWEK.exec(linie[start])![1]);
  if (prog < 1 || prog > 100) throw new Error(`${plik}: próg zaliczenia quizu musi być od 1 do 100%`);

  const pytania: { pytanie: string; opcje: string[] }[] = [];
  let pierwsza = -1;
  let ostatnia = -1;
  for (let i = start + 1; i < linie.length && !/^#{1,2}\s/.test(linie[i]); i++) {
    const m = PYTANIE.exec(linie[i]);
    if (m) {
      if (pierwsza < 0) pierwsza = i;
      pytania.push({ pytanie: bezPogrubien(m[2]), opcje: [] });
      ostatnia = i;
    } else if (/^\s+\S/.test(linie[i]) && pytania.length > 0) {
      pytania[pytania.length - 1].opcje.push(...linie[i].trim().split(ODPOWIEDZ).map((o) => o.trim()).filter(Boolean));
      ostatnia = i;
    } else if (linie[i].trim() !== '' && pierwsza >= 0) {
      throw new Error(`${plik}: linia ${i + 1} w quizie nie jest ani pytaniem, ani wciętą linią odpowiedzi`);
    }
  }
  if (pytania.length === 0) throw new Error(`${plik}: sekcja quizu nie ma pytań`);

  const gotowe = pytania.map(({ pytanie, opcje }, i): PytanieQuizu => {
    const poprawne = opcje.flatMap((o, j) => (POGRUBIONA.test(o) ? [j] : []));
    if (opcje.length < 2 || poprawne.length !== 1) {
      throw new Error(`${plik}: pytanie ${i + 1} quizu musi mieć odpowiedzi i dokładnie jedną pogrubioną`);
    }
    return { pytanie, odpowiedzi: opcje.map(bezPogrubien), poprawna: poprawne[0] };
  });

  const wynik = [...linie.slice(0, pierwsza), '<quiz-krokowy>', '</quiz-krokowy>', ...linie.slice(ostatnia + 1)];
  return { md: wynik.join('\n'), quiz: { prog, pytania: gotowe } };
}

export function progQuizu(md: string, plik: string) {
  return wyodrebnijQuiz(md, plik).quiz?.prog ?? null;
}

function minutyCzytania(md: string) {
  const slowa = md.replace(/<[^>]*>/g, ' ').split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
  return Math.max(1, Math.round(slowa / 200));
}

/**
 * The exercise checklist of a lesson: the bullet list under `## Lista kontrolna`.
 * The assistant judges a photo of the work against it.
 */
export function listaKontrolna(md: string) {
  const linie = md.split('\n');
  const start = linie.findIndex((l) => /^##\s+Lista kontrolna/.test(l));
  if (start < 0) return [];
  const punkty: string[] = [];
  for (let i = start + 1; i < linie.length && !/^#{1,2}\s/.test(linie[i]); i++) {
    const m = /^\s*[-*]\s+(?:\[ \]\s+)?(.+)$/.exec(linie[i]);
    if (m) punkty.push(m[1].replace(/\*+/g, '').trim());
  }
  return punkty;
}

/**
 * Everything a lesson page shows, from its Markdown: the `#` title is dropped,
 * a one-line paragraph right under it becomes the lead, the quiz is taken out,
 * and the `##` headings become the table of contents.
 */
export function przygotujStroneLekcji(zrodlo: string, plik: string) {
  const bloki = zrodlo.replace(/^#\s.*\n+/, '').split(/\n\s*\n/);
  const pierwszy = bloki[0]?.trim() ?? '';
  const lead = /^(?!\*\s)[\p{L}„(*]/u.test(pierwszy) && !pierwszy.includes('\n') ? pierwszy : null;
  const { md: zQuizem, quiz } = wyodrebnijQuiz((lead ? bloki.slice(1) : bloki).join('\n\n'), plik);
  // The checklist is shown under the lesson, with the way to the assistant (ListaKontrolna).
  const md = zQuizem.replace(/^##\s+Lista kontrolna[^\n]*\n[\s\S]*?(?=^#{1,2}\s|<quiz-krokowy>|(?![\s\S]))/m, '');
  const naglowki = md
    .split('\n')
    .filter((l) => /^##\s/.test(l))
    .map((l) => l.replace(/^##\s+/, '').replace(/\s+#*\s*$/, ''));
  const ids = idNaglowkow(naglowki);
  return {
    md,
    lead,
    quiz,
    lista: listaKontrolna(zrodlo),
    toc: naglowki.map((label, i) => ({ id: ids[i], label })),
    minuty: minutyCzytania(zrodlo),
  };
}

/** A module's overview: its README without the title, and the hook (first `> ` block) apart. */
export async function przegladModulu(slug: string) {
  const md = await czytajMarkdown(`moduly/${slug}/README.md`);
  const bezTytulu = md.replace(/^#\s.*\n+/, '');
  const m = /^((?:>.*\n?)+)\n*/.exec(bezTytulu);
  const zajawka = m ? m[1].replace(/^>\s?/gm, '').trim() : null;
  return { zajawka, md: m ? bezTytulu.slice(m[0].length) : bezTytulu };
}

/** The outline the navigation needs: ready modules with their lessons and quiz marks. */
export async function konspekt() {
  return Promise.all(
    gotoweModuly.map(async ({ id, slug, tytul, lekcje }) => ({
      id,
      slug,
      tytul,
      lekcje: await Promise.all(
        lekcje.map(async (l) => {
          const plik = `moduly/${slug}/${l.slug}.md`;
          return { slug: l.slug, tytul: l.tytul, progQuizu: progQuizu(await czytajMarkdown(plik), plik) };
        }),
      ),
    })),
  );
}

/** Every lesson's checklist, keyed "modul/lekcja", for the assistant's page. */
export async function listyKontrolne() {
  const wynik: { modul: string; modulTytul: string; lekcja: string; tytul: string; lista: string[] }[] = [];
  for (const m of gotoweModuly) {
    for (const l of m.lekcje) {
      const lista = listaKontrolna(await czytajMarkdown(`moduly/${m.slug}/${l.slug}.md`));
      if (lista.length > 0) wynik.push({ modul: m.slug, modulTytul: `${m.id} ${m.tytul}`, lekcja: l.slug, tytul: l.tytul, lista });
    }
  }
  return wynik;
}
