import { ImageResponse } from 'next/og';
import { cloneElement } from 'react';
import { Roslina } from '@/components/Roslina';
import { AUTORKA, NAZWA } from '@/lib/marka';

/**
 * The card a link to the course shows when shared (LinkedIn, messengers): the
 * home page's paper with a herbarium sheet, from a pencil outline to painted
 * plants, drawn by the same code as the herbarium. Drawn once, at build.
 */

const size = { width: 1200, height: 630 };

/**
 * The card's address ends with its version. LinkedIn kept showing a blurred
 * thumbnail of the first one although the file was sharp; a new `id` gives
 * the card a new address, so previews have to fetch it again.
 */
export function generateImageMetadata() {
  return [
    {
      id: 'karta-2',
      alt: `Arkusz zielnika: szkic ołówkiem, a obok namalowane chaber i mak. ${NAZWA}, kurs ilustracji naukowej, autorka: ${AUTORKA}.`,
      size,
      contentType: 'image/png',
    },
  ];
}

const RODZAJ = 'Kurs ilustracji naukowej';
const PODTYTUL = 'Rysunek i malarstwo przyrody, od\u00a0szkicu do\u00a0planszy';

// The light theme's colours (motyw.css): ImageResponse cannot read CSS variables, so a change to the palette is made in both places.
const TLO = '#fbf8f1';
const ARKUSZ = '#f4eedf';
const TEKST = '#1f2620';
const TEKST_DRUGI = '#3f4a41';
const AKCENT = '#2f5d3a';
const BARWY = { tusz: '#28332a', olowek: '#a7a99c', ziel: '#6f9a5e' };

// A plant is drawn in a 120 × 200 box; these are its size on the card, where its stem stands (`lodyga`) and the top of its box (`y`).
const ROSLINA = { width: 276, height: 460 };
const ROSLINY_KARTY = [
  { id: 'rumianek', kwitnie: false, lodyga: 92, y: 34 },
  { id: 'chaber-blawatek', kwitnie: true, lodyga: 228, y: 14 },
  { id: 'mak-polny', kwitnie: true, lodyga: 366, y: 34 },
];

// Every font gets every letter on the card, so moving a line to the other font cannot leave a letter out.
const LITERY = [NAZWA, RODZAJ, PODTYTUL, AUTORKA].join('');

/**
 * A Google font as TrueType (ImageResponse cannot read woff2), subset to the
 * card's letters, fetched once at build like next/font's own fonts. Any
 * failure stops the build: a card that failed later would fail every share.
 */
async function krojGoogle(rodzina: string) {
  const pobierz = async (adres: string) => {
    const odpowiedz = await fetch(adres, { cache: 'force-cache', signal: AbortSignal.timeout(15_000) });
    if (!odpowiedz.ok) throw new Error(`opengraph-image: Google Fonts odpowiedział ${odpowiedz.status} dla ${rodzina}`);
    return odpowiedz;
  };
  const css = await (await pobierz(`https://fonts.googleapis.com/css2?family=${rodzina}&text=${encodeURIComponent(LITERY)}`)).text();
  const plik = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!plik) throw new Error(`opengraph-image: Google Fonts nie zwrócił pliku TTF dla ${rodzina}: ${css.slice(0, 200)}`);
  return (await pobierz(plik)).arrayBuffer();
}

export default async function ObrazDoUdostepniania() {
  const [poltawski, newsreader] = await Promise.all([krojGoogle('Poltawski+Nowy:wght@600'), krojGoogle('Newsreader:wght@400')]);

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', padding: 56, gap: 48, background: TLO, color: TEKST }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'Poltawski Nowy', fontSize: 32, color: AKCENT }}>{RODZAJ}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <span style={{ fontFamily: 'Poltawski Nowy', fontSize: 118, lineHeight: 1, letterSpacing: '-0.022em' }}>{NAZWA}</span>
            <span style={{ maxWidth: 500, fontFamily: 'Newsreader', fontSize: 34, lineHeight: 1.3, color: TEKST_DRUGI }}>{PODTYTUL}</span>
          </div>
          <span style={{ fontFamily: 'Poltawski Nowy', fontSize: 27, color: AKCENT }}>{AUTORKA}</span>
        </div>
        <div
          style={{
            position: 'relative', display: 'flex', width: 460, height: 518, overflow: 'hidden',
            borderRadius: 24, background: ARKUSZ, border: '1px solid #ddd6c6',
          }}
        >
          {ROSLINY_KARTY.map((r) => (
            <div key={r.id} style={{ position: 'absolute', left: r.lodyga - ROSLINA.width / 2, top: r.y, display: 'flex' }}>
              {cloneElement(Roslina({ id: r.id, kwitnie: r.kwitnie, barwy: BARWY }), ROSLINA)}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Poltawski Nowy', data: poltawski, style: 'normal', weight: 600 },
        { name: 'Newsreader', data: newsreader, style: 'normal', weight: 400 },
      ],
    },
  );
}
