/** One plate (content/ryciny.json), historic or from the author's own sketchbook; safe to import in client code. */
export type Rycina = {
  id: string;
  /** Master in content/mistrzowie.json whose gallery shows it, if any. */
  mistrz?: string;
  /** Polish caption: what the plate shows. */
  podpis: string;
  alt: string;
  autor: string;
  /** The work the plate comes from, as published. */
  dzielo: string;
  /** Missing only on the author's own undated pages. */
  rok?: string;
  licencja: string;
  /** Where the scan comes from: its Commons file page or the book on the Internet Archive. The author's own pages have none. */
  strona?: string;
  /** A 960 px Commons thumbnail (960, 1280 and 1920 are the sizes it serves), or our own copy in /ryciny/. The author's own pages are in /szkicowniki/, saved 960 and 1920 px wide under Commons-like names. */
  miniatura: string;
  szer: number;
  wys: number;
};

/** Widths Commons serves thumbnails in. */
const SZEROKOSCI = [3840, 1920, 1280, 960];

/** The same Commons thumbnail at most `px` wide, in a size Commons serves and the original has. */
export function wSzerokosci(r: Rycina, px: number) {
  const w = SZEROKOSCI.find((s) => s <= px && s < r.szer);
  return w ? r.miniatura.replace(/\/\d+px-/, `/${w}px-`) : r.miniatura;
}
