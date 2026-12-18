/** One quiz question; `poprawna` is the index into `odpowiedzi`. */
export type PytanieQuizu = { pytanie: string; odpowiedzi: string[]; poprawna: number };

/** A lesson's step-by-step quiz; `prog` is the pass mark in percent. */
export type Quiz = { prog: number; pytania: PytanieQuizu[] };

export type Sciezka = { id: 'A' | 'B' | 'P'; nazwa: string; opis: string };

export type LekcjaModulu = { slug: string; tytul: string };

/**
 * A module of `content/moduly.json`. Only modules with `gotowy: true` and a
 * `lekcje` list get pages; the others show on the plan as "w przygotowaniu".
 */
export type Modul = {
  id: string;
  sciezka: Sciezka['id'];
  slug: string;
  tytul: string;
  /** A few words for the cards. */
  krotko: string;
  /** What the student hands in at the end: it goes to "Moje prace". */
  praca: string;
  /** The plant this module adds to the herbarium ("Zielnik"). */
  roslina: string;
  /** The technique badge it earns. */
  odznaka: string;
  /** Historical illustrator the module opens with. */
  patron: string;
  gotowy: boolean;
  lekcje?: LekcjaModulu[];
};
