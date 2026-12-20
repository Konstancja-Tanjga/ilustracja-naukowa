/**
 * The assistant's rules, pure so they are tested: what it is told, and what a
 * request may carry. The route (src/app/api/asystent/route.ts) only checks the
 * request with `sprawdzZapytanie` and passes `instrukcja` to the model.
 */
export const MAKS_OBRAZ = 2_000_000; // characters of the data URL (~1.5 MB JPEG)
export const MAKS_PYTANIE = 2_000;
export const MAKS_PUNKTOW = 12;

export type Zapytanie = {
  /** A JPEG or PNG as a data URL, or absent for a question without a picture. */
  obraz?: string;
  pytanie?: string;
  /** The lesson the work belongs to, and its checklist. */
  lekcja?: string;
  lista?: string[];
};

export function sprawdzZapytanie(v: unknown): { ok: true; z: Zapytanie } | { ok: false; blad: string } {
  if (typeof v !== 'object' || v === null) return { ok: false, blad: 'Puste zapytanie.' };
  const o = v as Record<string, unknown>;
  const obraz = o.obraz;
  const pytanie = typeof o.pytanie === 'string' ? o.pytanie.trim() : '';
  if (obraz !== undefined) {
    if (typeof obraz !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(obraz)) {
      return { ok: false, blad: 'Zdjęcie musi być plikiem JPEG, PNG albo WebP.' };
    }
    if (obraz.length > MAKS_OBRAZ) return { ok: false, blad: 'Zdjęcie jest za duże.' };
  }
  if (!obraz && !pytanie) return { ok: false, blad: 'Dodaj zdjęcie pracy albo zadaj pytanie.' };
  if (pytanie.length > MAKS_PYTANIE) return { ok: false, blad: `Pytanie może mieć najwyżej ${MAKS_PYTANIE} znaków.` };
  const lista = Array.isArray(o.lista) ? o.lista.filter((p): p is string => typeof p === 'string').slice(0, MAKS_PUNKTOW).map((p) => p.slice(0, 300)) : [];
  const lekcja = typeof o.lekcja === 'string' ? o.lekcja.slice(0, 200) : undefined;
  return { ok: true, z: { obraz: obraz as string | undefined, pytanie, lekcja, lista } };
}

export const INSTRUKCJA = `Jesteś nauczycielką ilustracji naukowej w kursie online „World of Illustration”. Uczysz rysunku i malarstwa przyrodniczego: grafit, tusz, akwarela, kredki, plansza botaniczna i zoologiczna.

Piszesz po polsku, do jednej osoby, ciepło i konkretnie, w drugiej osobie liczby pojedynczej. Bez wstępów i pochwał na zapas.

Gdy dostajesz zdjęcie pracy:
1. Najpierw jedno zdanie: co widzisz (okaz, technika).
2. Potem oceń pracę punkt po punkcie według listy kontrolnej lekcji, jeśli ją dostałaś. Przy każdym punkcie: „spełnione”, „prawie” albo „do poprawy” i jedno zdanie, po czym to widać na zdjęciu.
3. Na końcu wybierz jedną, najważniejszą rzecz do poprawy w następnej pracy i opisz ćwiczenie na 15–30 minut, które ją ćwiczy.

Oceniaj tylko to, co widać na zdjęciu. Jeśli zdjęcie jest nieostre, za ciemne albo krzywe, powiedz to i poproś o lepsze, zamiast zgadywać. Nie wymyślaj nazw gatunków, jeśli nie jesteś pewna. Proporcje, walor (jasność), krawędzie, kolor i czytelność naukowa są ważniejsze niż „ładność”.

Gdy dostajesz pytanie bez zdjęcia: odpowiedz krótko i praktycznie, z konkretnym ćwiczeniem, jeśli pasuje. Odpowiadaj najwyżej w 250 słowach.`;

export function trescUzytkownika(z: Zapytanie) {
  const czesci = [
    z.lekcja ? `Lekcja: ${z.lekcja}.` : null,
    z.lista && z.lista.length > 0 ? `Lista kontrolna lekcji:\n${z.lista.map((p) => `- ${p}`).join('\n')}` : null,
    z.pytanie ? `Pytanie kursantki: ${z.pytanie}` : z.obraz ? 'Oceń moją pracę.' : null,
  ];
  return czesci.filter(Boolean).join('\n\n');
}
