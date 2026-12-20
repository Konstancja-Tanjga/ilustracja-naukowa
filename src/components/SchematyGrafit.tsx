import type { ReactNode } from 'react';
import { Tekst } from './rysunek';

/**
 * Drawings for module A2 (graphite and value). Graphite is shown on light
 * paper in both themes, like a photo of a sheet, because a value scale only
 * makes sense from light to dark. Tones come from `ton()`.
 */

/** Tone n of the 9-step scale: 1 is the paper, 9 the darkest graphite. */
export const ton = (n: number) => `var(--in-ton-${Math.min(9, Math.max(1, Math.round(n)))})`;

/** A grain filter that makes flat fills look like graphite on paper. */
export function FiltrGrafitu({ id, ziarno = 1.1 }: { id: string; ziarno?: number }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency={ziarno} numOctaves={2} seed={3} result="szum" />
      <feColorMatrix in="szum" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.4" result="alfa" />
      <feComposite in="SourceGraphic" in2="alfa" operator="in" />
    </filter>
  );
}

function TwardosciOlowkow() {
  const olowki = [
    { nazwa: '4H', ton: 2 },
    { nazwa: '2H', ton: 3 },
    { nazwa: 'HB', ton: 4.5 },
    { nazwa: '2B', ton: 6 },
    { nazwa: '4B', ton: 7.5 },
    { nazwa: '6B', ton: 8.6 },
  ];
  return (
    <svg viewBox="0 0 640 230" role="img" aria-labelledby="sch-twardosci-t" className="sch--papier">
      <title id="sch-twardosci-t">
        Sześć próbek grafitu przy tym samym nacisku, od 4H do 6B. Ołówki H są twarde i jasne, ołówki B miękkie i ciemne, HB jest pośrodku.
      </title>
      <defs>
        <FiltrGrafitu id="sch-grafit-tw" />
      </defs>
      {olowki.map((o, i) => {
        const x = 24 + i * 102;
        return (
          <g key={o.nazwa}>
            <rect x={x} y={40} width={86} height={110} rx={6} fill={ton(o.ton)} filter="url(#sch-grafit-tw)" />
            <Tekst x={x + 43} y={178} klasa="sch__tekst--duzy">
              {o.nazwa}
            </Tekst>
          </g>
        );
      })}
      <path d="M24,206 L616,206" className="sch__pomoc sch__pomoc--ciagla" />
      <path d="M24,200 L24,212 M616,200 L616,212" className="sch__pomoc sch__pomoc--ciagla" />
      <Tekst x={24} y={26} kotwica="start" klasa="sch__tekst--akcent">
        twardy, jasny
      </Tekst>
      <Tekst x={616} y={26} kotwica="end" klasa="sch__tekst--akcent">
        miękki, ciemny
      </Tekst>
    </svg>
  );
}

function SkalaDziewieciu() {
  return (
    <svg viewBox="0 0 640 170" role="img" aria-labelledby="sch-skala-t" className="sch--papier">
      <title id="sch-skala-t">Skala dziewięciu tonów: od 1, czystego papieru, do 9, najciemniejszego grafitu. Ton 5 jest dokładnie pośrodku.</title>
      <defs>
        <FiltrGrafitu id="sch-grafit-sk" />
      </defs>
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <rect x={20 + i * 67} y={30} width={66} height={90} fill={ton(i + 1)} filter={i === 0 ? undefined : 'url(#sch-grafit-sk)'} />
          <Tekst x={53 + i * 67} y={146} klasa={i === 4 ? 'sch__tekst--akcent' : ''}>
            {i + 1}
          </Tekst>
        </g>
      ))}
      <rect x={20} y={30} width={603} height={90} className="sch__obwodka" />
      <Tekst x={20} y={20} kotwica="start">
        papier
      </Tekst>
      <Tekst x={321} y={20} klasa="sch__tekst--akcent">
        środek
      </Tekst>
      <Tekst x={623} y={20} kotwica="end">
        najciemniej
      </Tekst>
    </svg>
  );
}

/** Straight lines clipped to a rectangle: one hatching layer at `kat` degrees. */
function warstwa(x: number, y: number, w: number, h: number, kat: number, odstep: number) {
  const r = Math.hypot(w, h);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const a = (kat * Math.PI) / 180;
  const d: string[] = [];
  for (let s = -r; s <= r; s += odstep) {
    const px = cx + s * Math.cos(a + Math.PI / 2);
    const py = cy + s * Math.sin(a + Math.PI / 2);
    d.push(`M${px - r * Math.cos(a)},${py - r * Math.sin(a)} L${px + r * Math.cos(a)},${py + r * Math.sin(a)}`);
  }
  return d.join(' ');
}

function Kreskowanie() {
  const w = 120;
  const h = 120;
  const proba = (i: number, nazwa: string, tresc: ReactNode) => {
    const x = 20 + i * 155;
    return (
      <g key={nazwa}>
        <clipPath id={`sch-kresk-${i}`}>
          <rect x={x} y={30} width={w} height={h} rx={6} />
        </clipPath>
        <g clipPath={`url(#sch-kresk-${i})`}>{tresc}</g>
        <rect x={x} y={30} width={w} height={h} rx={6} className="sch__obwodka" />
        <Tekst x={x + w / 2} y={176}>
          {nazwa}
        </Tekst>
      </g>
    );
  };
  const kolka = Array.from({ length: 140 }, (_, k) => {
    const los = (m: number) => {
      const v = Math.sin(k * 12.9898 + m * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    const x = Math.round(330 + los(1) * 120);
    const y = Math.round(30 + los(2) * 120);
    return <ellipse key={k} cx={x} cy={y} rx={5 + (k % 3)} ry={4 + (k % 2)} className="sch__grafit-linia" />;
  });
  return (
    <svg viewBox="0 0 640 200" role="img" aria-labelledby="sch-kreskowanie-t" className="sch--papier">
      <title id="sch-kreskowanie-t">
        Cztery sposoby budowania tonu: kreski równoległe, kreski krzyżowe, drobne kółeczka i roztarty grafit.
      </title>
      <defs>
        <FiltrGrafitu id="sch-grafit-kr" />
        <filter id="sch-roztarcie">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {proba(0, 'równoległe', <path d={warstwa(20, 30, w, h, -60, 6)} className="sch__grafit-linia" />)}
      {proba(
        1,
        'krzyżowe',
        <>
          <path d={warstwa(175, 30, w, h, -60, 7)} className="sch__grafit-linia" />
          <path d={warstwa(175, 30, w, h, 30, 7)} className="sch__grafit-linia" />
        </>,
      )}
      {proba(2, 'kółeczka', <g transform="translate(0 0)">{kolka}</g>)}
      {proba(
        3,
        'roztarcie',
        <g filter="url(#sch-roztarcie)">
          <rect x={475} y={40} width={110} height={100} fill={ton(5)} />
          <rect x={510} y={40} width={60} height={100} fill={ton(6.5)} />
        </g>,
      )}
    </svg>
  );
}

/** Hatching that follows the form: meridians of a sphere on its shadow side, denser towards the edge. */
function KreskaPoBryle() {
  const cx = 470;
  const cy = 150;
  const r = 95;
  const poludniki = Array.from({ length: 16 }, (_, i) => {
    const rx = Math.round(r * (0.12 + (0.88 * i) / 15));
    return `M${cx},${cy - r} A${rx},${r} 0 0 1 ${cx},${cy + r}`;
  });
  const drugaWarstwa = Array.from({ length: 7 }, (_, i) => {
    const y = cy - r * 0.15 + i * 16;
    const pol = Math.round(Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)));
    return `M${cx + Math.round(pol * 0.55)},${y + 4} Q${cx + Math.round(pol * 0.8)},${y + 10} ${cx + pol},${y + 6}`;
  });
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-pobryle-t" className="sch--papier">
      <title id="sch-pobryle-t">
        Po lewej kula kreskowana prostymi kreskami: wygląda płasko. Po prawej kreski wyginają się po kształcie kuli i gęstnieją w cieniu: kula ma bryłę.
      </title>
      <defs>
        <clipPath id="sch-kula-l">
          <circle cx={170} cy={cy} r={r} />
        </clipPath>
        <clipPath id="sch-kula-p">
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <g clipPath="url(#sch-kula-l)">
        <path d={warstwa(110, 55, 160, 190, 90, 7.5)} className="sch__grafit-linia" />
      </g>
      <circle cx={170} cy={cy} r={r} className="sch__obwodka" />
      <Tekst x={170} y={280}>
        kreski proste: płasko
      </Tekst>
      <g clipPath="url(#sch-kula-p)">
        <path d={poludniki.join(' ')} className="sch__grafit-linia" />
        <path d={drugaWarstwa.join(' ')} className="sch__grafit-linia" />
      </g>
      <circle cx={cx} cy={cy} r={r} className="sch__obwodka" />
      <Tekst x={cx} y={280}>
        kreski po bryle
      </Tekst>
    </svg>
  );
}

function BrylyOwocow() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-bryly-t" className="sch--papier">
      <title id="sch-bryly-t">
        Pod każdym owocem prosta bryła: jabłko to kula, gruszka to dwie kule jedna na drugiej, szyszka to jajo. Bryły narysowane złotą linią przerywaną.
      </title>
      {/* apple over a sphere */}
      <circle cx={110} cy={160} r={70} className="sch__pomoc" />
      <path d="M112,104 C140,86 186,100 182,154 C178,206 142,232 110,226 C78,232 40,206 38,156 C36,104 82,86 108,104 Z" className="sch__obwodka sch__obwodka--gruba" />
      <path d="M110,106 C108,94 112,84 120,74" className="sch__obwodka sch__obwodka--gruba" />
      <Tekst x={110} y={276}>
        jabłko = kula
      </Tekst>
      {/* pear over two spheres */}
      <circle cx={320} cy={190} r={56} className="sch__pomoc" />
      <circle cx={320} cy={112} r={34} className="sch__pomoc" />
      <path
        d="M320,80 C344,80 352,104 350,124 C348,140 380,152 376,196 C372,236 344,248 320,248 C296,248 268,236 264,196 C260,152 292,140 290,124 C288,104 296,80 320,80 Z"
        className="sch__obwodka sch__obwodka--gruba"
      />
      <path d="M320,82 C320,70 324,62 330,56" className="sch__obwodka sch__obwodka--gruba" />
      <Tekst x={320} y={276}>
        gruszka = dwie kule
      </Tekst>
      {/* cone over an egg */}
      <ellipse cx={530} cy={160} rx={52} ry={86} className="sch__pomoc" />
      <path d="M530,72 C566,84 584,130 582,170 C580,212 560,244 530,246 C500,244 480,212 478,170 C476,130 494,84 530,72 Z" className="sch__obwodka sch__obwodka--gruba" />
      {Array.from({ length: 6 }, (_, i) => {
        const y = 100 + i * 26;
        return <path key={i} d={`M${486 + i * 1},${y + 8} Q530,${y + 22} ${574 - i * 1},${y + 8}`} className="sch__grafit-linia" />;
      })}
      <Tekst x={530} y={276}>
        szyszka = jajo
      </Tekst>
    </svg>
  );
}

/** A value drawing built in layers; the layers appear one after another (still when motion is reduced). */
function WarstwyTonu() {
  const kroki = ['obrys', 'półtony', 'cienie', 'akcenty i blik'];
  return (
    <svg viewBox="0 0 640 320" role="img" aria-labelledby="sch-warstwy-t" className="sch--papier">
      <title id="sch-warstwy-t">
        Jabłko rysowane warstwami: najpierw lekki obrys, potem półtony, potem cienie, na końcu najciemniejsze akcenty i blik wybrany gumką.
      </title>
      <defs>
        <FiltrGrafitu id="sch-grafit-wa" />
        <radialGradient id="sch-jablko-pt" cx="0.38" cy="0.36" r="0.75">
          <stop offset="0" stopColor={ton(1)} />
          <stop offset="0.45" stopColor={ton(3)} />
          <stop offset="1" stopColor={ton(4)} />
        </radialGradient>
        <radialGradient id="sch-jablko-cien" cx="0.3" cy="0.3" r="0.85">
          <stop offset="0.55" stopColor={ton(6)} stopOpacity="0" />
          <stop offset="0.8" stopColor={ton(6.5)} stopOpacity="0.9" />
          <stop offset="1" stopColor={ton(5)} stopOpacity="0.6" />
        </radialGradient>
        <clipPath id="sch-jablko-ksztalt">
          <path d="M252,96 C292,70 356,86 352,166 C348,236 296,266 252,258 C208,266 152,236 150,168 C148,92 214,70 248,96 Z" />
        </clipPath>
      </defs>
      <g className="sch__warstwa sch__warstwa--2" clipPath="url(#sch-jablko-ksztalt)" filter="url(#sch-grafit-wa)">
        <rect x={140} y={60} width={220} height={210} fill="url(#sch-jablko-pt)" />
      </g>
      <g className="sch__warstwa sch__warstwa--3" clipPath="url(#sch-jablko-ksztalt)" filter="url(#sch-grafit-wa)">
        <rect x={140} y={60} width={220} height={210} fill="url(#sch-jablko-cien)" />
      </g>
      <g className="sch__warstwa sch__warstwa--3" filter="url(#sch-grafit-wa)">
        <ellipse cx={290} cy={266} rx={96} ry={14} fill={ton(5.5)} />
      </g>
      <g className="sch__warstwa sch__warstwa--4">
        <path d="M248,96 C246,84 252,74 262,66" className="sch__grafit-linia sch__grafit-linia--gruba" />
        <ellipse cx={252} cy={100} rx={10} ry={5} fill={ton(8)} />
        <path d="M212,248 C240,262 280,262 316,248" className="sch__grafit-linia sch__grafit-linia--gruba" />
        <ellipse cx={212} cy={140} rx={14} ry={9} fill={ton(1)} />
      </g>
      <path d="M252,96 C292,70 356,86 352,166 C348,236 296,266 252,258 C208,266 152,236 150,168 C148,92 214,70 248,96 Z" className="sch__obwodka" />
      {kroki.map((k, i) => (
        <g key={k} className={`sch__krok sch__krok--${i + 1}`}>
          <circle cx={440} cy={92 + i * 48} r={13} className="sch__krok-kolo" />
          <Tekst x={440} y={97 + i * 48}>
            {i + 1}
          </Tekst>
          <Tekst x={464} y={97 + i * 48} kotwica="start">
            {k}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

export const schematyGrafit: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'twardosci-olowkow': { rysunek: TwardosciOlowkow, podpis: 'Ten sam nacisk, różne ołówki: H jaśniej, B ciemniej.' },
  'skala-dziewieciu': { rysunek: SkalaDziewieciu, podpis: 'Skala dziewięciu tonów. Każdy rysunek tonalny mieści się w tych krokach.' },
  kreskowanie: { rysunek: Kreskowanie, podpis: 'Cztery sposoby budowania tonu.' },
  'kreska-po-bryle': { rysunek: KreskaPoBryle, podpis: 'Kreska, która idzie po kształcie, buduje bryłę.' },
  'bryly-owocow': { rysunek: BrylyOwocow, podpis: 'Pod każdym owocem prosta bryła. Najpierw ją, potem szczegóły.' },
  'warstwy-tonu': { rysunek: WarstwyTonu, podpis: 'Rysunek tonalny powstaje warstwami, od jasnych do ciemnych.' },
};
