/** The app's sections, shared by the top bar and the menu. */
export type LinkNawigacji = { href: string; etykieta: string; aktywny: (p: string) => boolean };

const pod = (...sciezki: string[]) => (p: string) => sciezki.some((s) => p === s || p.startsWith(`${s}/`));

const KONTA = process.env.NEXT_PUBLIC_ACCOUNTS_ENABLED === 'true';

export const LINKI: LinkNawigacji[] = [
  { href: '/plan', etykieta: 'Kurs', aktywny: (p) => p === '/plan' || p.startsWith('/moduly') },
  { href: '/mistrzowie', etykieta: 'Mistrzowie', aktywny: pod('/mistrzowie') },
  { href: '/moje-prace', etykieta: 'Moje prace', aktywny: pod('/moje-prace') },
  { href: '/asystent', etykieta: 'Asystent', aktywny: pod('/asystent') },
  { href: '/zielnik', etykieta: 'Zielnik', aktywny: pod('/zielnik') },
  ...(KONTA ? [{ href: '/konto', etykieta: 'Konto', aktywny: pod('/konto') }] : []),
];

/** `aria-current` for a link: the page itself, or a page inside its section. */
export const biezacy = (l: LinkNawigacji, p: string) => (p === l.href ? 'page' : l.aktywny(p) ? 'true' : undefined);
