import type { ReactNode } from 'react';
import { KONSYSTENCJE, laserunek } from '@/lib/akwarela';
import { blaszka } from '@/lib/geometria';
import { KOLO } from '@/lib/kolor';
import { bezPatrzenia, linia, LISCIE_SZKICU, os, profil, reka, zarysLiscia, type LiscSzkicu } from '@/lib/szkice';
import { Strzalka, Tekst } from './rysunek';
import { FiltrAkwareli, ZIELEN_LISCIA } from './SchematyAkwarela';
import { FiltrGrafitu, ton } from './SchematyGrafit';

/**
 * Examples for the exercises: what a page may look like when the task is done.
 * They are pencil pages on light paper in both colour modes, and unfinished on
 * purpose, so a first try can be compared with them.
 */

const OLOWEK = '#4b4945';
const LISC = LISCIE_SZKICU.find((l) => l.nazwa === 'brzoza') as LiscSzkicu;
const z = (v: number) => Math.round(v * 10) / 10;

/** Side veins from the midrib towards the edge. */
function nerwyBoczne(l: LiscSzkicu, dl: number, ile: number, siegaj = 0.8) {
  return Array.from({ length: ile }, (_, i) => {
    const t = 0.1 + (0.72 * i) / ile;
    const [x0, y0] = os(l, dl, t);
    return [1, -1]
      .map((k) => {
        const t1 = t + 0.13;
        const [x1, y1] = os(l, dl, t1);
        const w = profil(l, t1) * l.szer * dl * siegaj;
        return `M${z(x0)},${z(y0)} Q${z(x0 + k * w * 0.5)},${z(y0 - dl * 0.03)} ${z(x1 + k * w)},${z(y1)}`;
      })
      .join(' ');
  }).join(' ');
}

const srodek = (l: LiscSzkicu, dl: number, od = 0, doT = 1) => Array.from({ length: 13 }, (_, i) => os(l, dl, od + ((doT - od) * i) / 12));
const ogonek = (l: LiscSzkicu, dl: number) => `M0,0 Q${z(-l.wygiecie * dl * 0.6)},${z(l.ogonek * dl * 0.6)} ${z(-l.wygiecie * dl * 1.8)},${z(l.ogonek * dl)}`;

/** The leaf on the table. */
function Okaz({ l, dl }: { l: LiscSzkicu; dl: number }) {
  return (
    <g stroke="#3b5a30" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={linia(zarysLiscia(l, dl)) + 'Z'} fill="#9dbb83" strokeWidth={1.4} />
      <path d={linia(srodek(l, dl))} strokeWidth={1.6} />
      <path d={ogonek(l, dl)} strokeWidth={2.4} />
      <path d={nerwyBoczne(l, dl, 6)} strokeWidth={0.8} />
    </g>
  );
}

function Kartka({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#fffdf6" stroke="#cfc8b6" strokeWidth={1} />
      {children}
    </g>
  );
}

/** A1, lesson 1: the first leaf, and the same task at the end of the module. */
function PierwszyLisc() {
  return (
    <svg viewBox="0 0 640 340" role="img" aria-labelledby="sch-pierwszy-t" className="sch--papier">
      <title id="sch-pierwszy-t">
        Dwie kartki tej samej osoby. Na pierwszej, z datą 4 maja, liść narysowany bez wskazówek: migdał z prostą kreską. Na drugiej, z datą 1 czerwca, ten sam liść narysowany po module: wygięta oś, nierówne połówki, ząbkowany brzeg i ogonek.
      </title>
      <Kartka x={50} y={24} w={230} h={260} />
      <g fill="none" stroke={OLOWEK} strokeWidth={1.8} strokeLinecap="round">
        <path d={blaszka(165, 230, 150, 44, 0.5)} />
        <path d="M165,250 V86 M165,200 L190,182 M165,200 L140,182 M165,165 L194,147 M165,165 L136,147 M165,130 L186,113 M165,130 L144,113" />
      </g>
      <Tekst x={262} y={270} kotwica="end" klasa="sch__tekst--kursywa">
        4 maja
      </Tekst>
      <Kartka x={360} y={24} w={230} h={260} />
      <g transform="translate(478 206) rotate(-7)" fill="none" stroke={OLOWEK} strokeLinecap="round" strokeLinejoin="round">
        <path d={linia(reka(zarysLiscia(LISC, 150), 0.4, 1))} strokeWidth={1.5} />
        <path d={linia(srodek(LISC, 150))} strokeWidth={1.4} />
        <path d={ogonek(LISC, 150)} strokeWidth={2} />
        <path d={nerwyBoczne(LISC, 150, 6)} strokeWidth={0.8} />
      </g>
      <Tekst x={572} y={270} kotwica="end" klasa="sch__tekst--kursywa">
        1 czerwca
      </Tekst>
      <Tekst x={165} y={316}>
        dziś: tak, jak umiesz
      </Tekst>
      <Tekst x={475} y={316}>
        na końcu modułu: ten sam liść
      </Tekst>
    </svg>
  );
}

/** A1, lesson 2: the leaf, its blind contour, then the drawing made looking at both. */
function KonturBezPatrzenia() {
  const dl = 190;
  const zarys = zarysLiscia(LISC, dl);
  const slepy = bezPatrzenia(zarys, dl);
  const koniec = slepy[slepy.length - 1];
  return (
    <svg viewBox="0 0 900 400" role="img" aria-labelledby="sch-slepy-t" className="sch--papier">
      <title id="sch-slepy-t">
        Trzy obrazy tego samego liścia brzozy. Okaz ze strzałkami, którędy oko wędruje po krawędzi. Kontur bez patrzenia na kartkę: wszystkie ząbki są, ale kształt jest przekrzywiony, a linia nie wraca do początku. Drugi rysunek, z patrzeniem na liść i na kartkę: proporcje już się zgadzają.
      </title>
      <g transform="translate(140 270)">
        <Okaz l={LISC} dl={dl} />
      </g>
      <Strzalka x1={228} y1={262} x2={238} y2={206} />
      <Strzalka x1={212} y1={150} x2={176} y2={96} />
      <Strzalka x1={92} y1={92} x2={60} y2={150} />
      <Strzalka x1={40} y1={204} x2={58} y2={256} />
      <Tekst x={140} y={372}>
        okaz: wzrok idzie powoli po krawędzi
      </Tekst>

      <Kartka x={310} y={30} w={270} h={310} />
      <g transform="translate(425 292)" fill="none" stroke={OLOWEK} strokeLinecap="round" strokeLinejoin="round">
        <path d={linia(slepy)} strokeWidth={1.5} />
        <path d={linia(reka(srodek(LISC, dl * 0.8), 2.5, 4).map(([x, y]) => [z(x + 24), z(y - 6)]))} strokeWidth={1.3} />
        <circle cx={slepy[0][0]} cy={slepy[0][1]} r={4} fill="#8a5f12" stroke="none" />
        <circle cx={koniec[0]} cy={koniec[1]} r={4} stroke="#8a5f12" strokeWidth={1.6} />
      </g>
      <Tekst x={326} y={328} kotwica="start" klasa="sch__tekst--akcent">
        początek i koniec się nie spotkały
      </Tekst>
      <Tekst x={445} y={372}>
        1. bez patrzenia na kartkę, 3 minuty
      </Tekst>

      <Kartka x={610} y={30} w={270} h={310} />
      <g transform="translate(748 262)" fill="none" stroke={OLOWEK} strokeLinecap="round" strokeLinejoin="round">
        <path d={linia(reka(zarys, 0.6, 2))} strokeWidth={1.5} />
        <path d={linia(srodek(LISC, dl))} strokeWidth={1.3} />
        <path d={ogonek(LISC, dl)} strokeWidth={2} />
        <path d={nerwyBoczne(LISC, dl, 6)} strokeWidth={0.7} />
      </g>
      <Tekst x={745} y={372}>
        2. patrząc na liść i na kartkę
      </Tekst>
    </svg>
  );
}

const GRAB = LISCIE_SZKICU.find((l) => l.nazwa === 'grab') as LiscSzkicu;

/** A1, lesson 2: what to draw first when there are only two minutes. */
function DwieMinuty() {
  const dl = 170;
  const kroki = [
    { czas: '0:20', co: 'oś i ogonek' },
    { czas: '0:40', co: 'najszersze miejsce' },
    { czas: '1:20', co: 'obrys' },
    { czas: '2:00', co: 'kawałek brzegu i nerwów' },
  ];
  const w = GRAB.szer * dl;
  const [sx, sy] = os(GRAB, dl, GRAB.poz);
  return (
    <svg viewBox="0 0 900 330" role="img" aria-labelledby="sch-dwie-t" className="sch--papier">
      <title id="sch-dwie-t">
        Szkic liścia grabu w dwie minuty, w czterech krokach: do 20 sekundy oś i ogonek, do 40 sekundy najszersze miejsce i końce, do 1 minuty i 20 sekund cały obrys, do dwóch minut ząbki i nerwy tylko na kawałku brzegu.
      </title>
      {kroki.map((k, i) => (
        <g key={k.czas}>
          <g transform={`translate(${118 + i * 222} 232)`} fill="none" stroke={OLOWEK} strokeLinecap="round" strokeLinejoin="round">
            <path d={linia(srodek(GRAB, dl))} strokeWidth={i === 0 ? 2 : 1.2} />
            <path d={ogonek(GRAB, dl)} strokeWidth={i === 0 ? 2.4 : 1.8} />
            {i >= 1 && i < 3 && (
              <g stroke="#8a5f12" strokeWidth={i === 1 ? 2 : 1}>
                <path d={`M${z(sx - w * 0.9)},${z(sy)} H${z(sx + w)} M${z(sx - w * 0.9)},${z(sy - 7)} v14 M${z(sx + w)},${z(sy - 7)} v14 M-8,0 H8 M-8,${-dl} H8`} />
              </g>
            )}
            {i === 2 && <path d={linia(reka(zarysLiscia(GRAB, dl, [2, 2]), 0.8, 3))} strokeWidth={2} />}
            {i === 3 && (
              <>
                <path d={linia(reka(zarysLiscia(GRAB, dl, [0.3, 0.75], false), 0.8, 3))} strokeWidth={1.5} />
                <path d={nerwyBoczne(GRAB, dl, 7, 0.85).split(' M').filter((_, j) => j % 2 === 0).map((d, j) => (j ? `M${d}` : d)).join(' ')} strokeWidth={1} />
              </>
            )}
          </g>
          <Tekst x={118 + i * 222} y={288} klasa="sch__tekst--duzy sch__tekst--akcent">
            {k.czas}
          </Tekst>
          <Tekst x={118 + i * 222} y={312}>
            {k.co}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

/** A1, lesson 2: the finished sheet, ten leaves twice each. */
function ArkuszSzkicow() {
  const dl = 104;
  return (
    <svg viewBox="0 0 1000 560" role="img" aria-labelledby="sch-arkusz20-t" className="sch--papier">
      <title id="sch-arkusz20-t">
        {`Arkusz dwudziestu szybkich szkiców ołówkiem: ${LISCIE_SZKICU.map((l) => l.nazwa).join(', ')}. Każdy liść narysowany dwa razy obok siebie i podpisany; drugi szkic jest pewniejszy od pierwszego.`}
      </title>
      <Kartka x={16} y={16} w={968} h={528} />
      {LISCIE_SZKICU.map((l, i) => {
        const x = 20 + (i % 5) * 192;
        const y = i < 5 ? 176 : 432;
        // the first try: a little off in width and lean, the line gone over twice
        const pierwszy = { ...l, szer: l.szer * (i % 2 ? 1.14 : 0.86), wygiecie: l.wygiecie * 0.3 };
        const L = l.nazwa === 'osika' || l.nazwa === 'lipa' ? dl * 0.86 : dl;
        return (
          <g key={l.nazwa}>
            <g transform={`translate(${x + 48} ${y}) rotate(${i % 3 === 0 ? -5 : 4})`} fill="none" stroke={OLOWEK} strokeLinecap="round" strokeLinejoin="round" opacity={0.75}>
              <path d={linia(reka(zarysLiscia(pierwszy, L, [2, 2]), 1.3, i))} strokeWidth={1} />
              <path d={linia(reka(zarysLiscia(pierwszy, L * 1.02, [2, 2]), 1.5, i + 5))} strokeWidth={0.7} />
              <path d={linia(srodek(pierwszy, L))} strokeWidth={1} />
              <path d={ogonek(pierwszy, L)} strokeWidth={1.2} />
            </g>
            <g transform={`translate(${x + 142} ${y}) rotate(${i % 2 ? 6 : -4})`} fill="none" stroke={OLOWEK} strokeLinecap="round" strokeLinejoin="round">
              <path d={linia(reka(zarysLiscia(l, L, [0.25, 0.7], false), 0.5, i))} strokeWidth={1.4} />
              <path d={linia(srodek(l, L))} strokeWidth={1.1} />
              <path d={ogonek(l, L)} strokeWidth={1.6} />
              <path d={nerwyBoczne(l, L, 4, 0.7)} strokeWidth={0.6} />
            </g>
            <Tekst x={x + 96} y={y + 86} klasa="sch__tekst--kursywa">
              {l.nazwa}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

const JAJKO = 'M0,-74 C34,-74 56,-22 56,14 C56,50 32,70 0,70 C-32,70 -56,50 -56,14 C-56,-22 -34,-74 0,-74Z';

/** A2, lesson 2: the egg by the lamp, layer after layer. */
function JajkoKroki() {
  const kroki = ['kontur i cień na blacie', 'granica cienia', 'jasne tony', 'ciemne tony i blik'];
  return (
    <svg viewBox="0 0 900 280" role="img" aria-labelledby="sch-jajko-t" className="sch--papier">
      <title id="sch-jajko-t">
        Jajko w świetle z lewej strony, w czterech krokach: cienki kontur z zarysem cienia na blacie, lekko zaznaczona granica cienia, jasne tony, na końcu ciemny pas granicy cienia, spokojny refleks przy krawędzi i cień rzucony najciemniejszy przy styku z blatem.
      </title>
      <defs>
        <FiltrGrafitu id="sch-jajko-ziarno" />
        <clipPath id="sch-jajko-ksztalt">
          <path d={JAJKO} />
        </clipPath>
        <radialGradient id="sch-jajko-jasne" cx="0.32" cy="0.34" r="0.8">
          <stop offset="0.12" stopColor={ton(1)} />
          <stop offset="0.55" stopColor={ton(2)} />
          <stop offset="1" stopColor={ton(4)} />
        </radialGradient>
        <radialGradient id="sch-jajko-ciemne" cx="0.3" cy="0.32" r="0.84">
          <stop offset="0.1" stopColor={ton(1)} />
          <stop offset="0.45" stopColor={ton(3)} />
          <stop offset="0.76" stopColor={ton(7)} />
          <stop offset="0.95" stopColor={ton(5)} />
        </radialGradient>
        <linearGradient id="sch-jajko-rzucony">
          <stop offset="0" stopColor={ton(8)} />
          <stop offset="1" stopColor={ton(4)} />
        </linearGradient>
      </defs>
      {kroki.map((k, i) => (
        <g key={k} transform={`translate(${104 + i * 222} 118)`}>
          <ellipse cx={42} cy={66} rx={74} ry={13} fill={i === 3 ? 'url(#sch-jajko-rzucony)' : i === 2 ? ton(3) : 'none'} stroke={i < 2 ? OLOWEK : 'none'} strokeWidth={0.8} strokeDasharray="4 4" filter={i > 1 ? 'url(#sch-jajko-ziarno)' : undefined} />
          <path d={JAJKO} fill={ton(1)} />
          {i > 1 && (
            <g clipPath="url(#sch-jajko-ksztalt)" filter="url(#sch-jajko-ziarno)">
              <rect x={-60} y={-78} width={120} height={152} fill={i === 2 ? 'url(#sch-jajko-jasne)' : 'url(#sch-jajko-ciemne)'} />
            </g>
          )}
          {(i === 1 || i === 2) && <path d="M22,-62 C38,-20 34,34 -14,68" fill="none" stroke="#8a5f12" strokeWidth={1.4} strokeDasharray="5 4" />}
          {i === 3 && <ellipse cx={-20} cy={-26} rx={8} ry={12} fill="#fffdf6" />}
          <path d={JAJKO} fill="none" stroke={OLOWEK} strokeWidth={i === 0 ? 1.4 : 0.9} />
          <Tekst x={0} y={116} klasa="sch__tekst--duzy sch__tekst--akcent">
            {i + 1}
          </Tekst>
          <Tekst x={0} y={140}>
            {k}
          </Tekst>
        </g>
      ))}
      <circle cx={22} cy={24} r={9} className="sch__slonce" />
      <Strzalka x1={33} y1={33} x2={54} y2={52} />
    </svg>
  );
}

/** A4, lesson 1: the wheel in pencil, names in, colour still to come. */
function KoloOlowkiem() {
  const [cx, cy, R, r] = [320, 240, 200, 78];
  const p = (stopnie: number, promien: number) => `${z(cx + promien * Math.cos((stopnie * Math.PI) / 180))},${z(cy + promien * Math.sin((stopnie * Math.PI) / 180))}`;
  return (
    <svg viewBox="0 0 640 480" role="img" aria-labelledby="sch-kolo-ol-t" className="sch--papier">
      <title id="sch-kolo-ol-t">
        {`Koło barw przygotowane ołówkiem: dwa okręgi, dwanaście równych pól po 30 stopni, w każdym nazwa barwy: ${KOLO.map((k) => k.nazwa).join(', ')}. Trójkąt łączy trzy barwy podstawowe, a przerywana linia jedną parę dopełniającą: niebieski i pomarańczowy.`}
      </title>
      <g fill="none" stroke={OLOWEK} strokeWidth={1.3}>
        <circle cx={cx} cy={cy} r={R} />
        <circle cx={cx} cy={cy} r={r} />
        {KOLO.map((k, i) => (
          <path key={k.nazwa} d={`M${p(i * 30 - 105, r)} L${p(i * 30 - 105, R)}`} />
        ))}
      </g>
      <path d={`M${p(-90, r - 6)} L${p(30, r - 6)} L${p(150, r - 6)}Z`} fill="none" stroke={OLOWEK} strokeWidth={1.1} />
      <path d={`M${p(-30, r - 4)} L${p(150, r - 4)}`} stroke="#8a5f12" strokeWidth={1.6} strokeDasharray="6 5" />
      <circle cx={cx} cy={cy} r={2.5} fill={OLOWEK} />
      {KOLO.map((k, i) => {
        const a = i * 30 - 90;
        const podstawowa = i % 4 === 0;
        // read outwards on the right half, inwards on the left, never upside down
        const obrot = Math.cos((a * Math.PI) / 180) < -0.01 ? a + 180 : a;
        const [x, y] = p(a, (R + r) / 2).split(',').map(Number);
        const czesci = k.nazwa.match(/^(żółto|czerwono|niebiesko)(.+)$/);
        const wiersze = czesci ? [`${czesci[1]}-`, czesci[2]] : [k.nazwa];
        return (
          <g key={k.nazwa} transform={`rotate(${obrot} ${x} ${y})`}>
            {wiersze.map((t, j) => (
              <text key={t} x={x} y={y + 5 + (j - (wiersze.length - 1) / 2) * 17} textAnchor="middle" className="sch__tekst sch__tekst--kursywa" fontWeight={podstawowa ? 700 : undefined}>
                {t}
              </text>
            ))}
          </g>
        );
      })}
      <Tekst x={320} y={468}>
        pogrubione: barwy podstawowe, co cztery pola
      </Tekst>
    </svg>
  );
}

/** A5, lesson 1: the taped sheet with four strokes, from the most water to the least. */
function KartkaKonsystencji() {
  const tasma = { fill: '#e6d9ae', opacity: 0.85 };
  return (
    <svg viewBox="0 0 640 420" role="img" aria-labelledby="sch-kartka-t" className="sch--papier">
      <title id="sch-kartka-t">
        {`Gotowe ćwiczenie: kartka przyklejona taśmą do deski, na niej cztery zielone pociągnięcia pędzla jedno pod drugim, od najjaśniejszego do najciemniejszego, podpisane ołówkiem: ${KONSYSTENCJE.map((k) => k.nazwa).join(', ')}.`}
      </title>
      <defs>
        <FiltrAkwareli id="sch-kartka-akw" />
      </defs>
      <rect x={60} y={14} width={520} height={392} rx={6} fill="#cfa878" stroke="#8f6b41" />
      <path d="M60,96 C200,88 420,104 580,94 M60,214 C240,222 400,206 580,216 M60,338 C220,330 440,346 580,336" fill="none" stroke="#b58c5c" strokeWidth={1.2} />
      <rect x={106} y={44} width={428} height={332} fill="#fffdf6" />
      {KONSYSTENCJE.map((k, i) => {
        const y = 98 + i * 72;
        return (
          <g key={k.nazwa}>
            <path
              d={`M146,${y - 14} C210,${y - 20} 290,${y - 15} 372,${y - 18} C384,${y - 6} 382,${y + 10} 370,${y + 17} C290,${y + 14} 220,${y + 20} 148,${y + 15} C140,${y + 6} 140,${y - 6} 146,${y - 14}Z`}
              fill={laserunek([{ kolor: ZIELEN_LISCIA, woda: k.woda }])}
              filter="url(#sch-kartka-akw)"
            />
            <Tekst x={400} y={y + 6} kotwica="start" klasa="sch__tekst--kursywa">
              {k.nazwa}
            </Tekst>
          </g>
        );
      })}
      <rect x={92} y={32} width={456} height={20} {...tasma} />
      <rect x={92} y={368} width={456} height={20} {...tasma} />
      <rect x={94} y={34} width={20} height={352} {...tasma} />
      <rect x={526} y={34} width={20} height={352} {...tasma} />
    </svg>
  );
}

export const schematyCwiczenia: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'przyklad-pierwszy-lisc': { rysunek: PierwszyLisc, podpis: 'Przykład: pierwszy liść i ten sam liść po module. Data pozwala je porównać.' },
  'przyklad-kontur': { rysunek: KonturBezPatrzenia, podpis: 'Przykład: krzywy kontur jest w tym ćwiczeniu dobrym wynikiem. Liczy się każdy zauważony ząbek.' },
  'przyklad-dwie-minuty': { rysunek: DwieMinuty, podpis: 'Jak podzielić dwie minuty: ząbki zaznaczasz tylko na kawałku brzegu.' },
  'przyklad-arkusz-szkicow': { rysunek: ArkuszSzkicow, podpis: 'Przykład: arkusz 20 szkiców. Z lewej pierwsza próba, z prawej druga.' },
  'przyklad-jajko': { rysunek: JajkoKroki, podpis: 'Przykład: jajko przy lampce z lewej, od konturu do najciemniejszych tonów.' },
  'przyklad-kolo': { rysunek: KoloOlowkiem, podpis: 'Przykład: koło gotowe do malowania.' },
  'przyklad-konsystencje': { rysunek: KartkaKonsystencji, podpis: 'Przykład: cztery pociągnięcia na kartce przyklejonej taśmą.' },
};
