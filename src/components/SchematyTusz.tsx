import type { ReactNode } from 'react';
import { liniaZmienna, paproc, type Odcinek, type Punkt } from '@/lib/geometria';
import { kropkiKuli } from '@/lib/tusz';
import { Tekst } from './rysunek';

/**
 * Drawings for module A3 (ink). Ink sits on light paper in both themes,
 * like a sheet of drawing paper. The fern frond comes from `paproc()`.
 */

/** A wavy horizontal stroke from x0 to x1 at y, as points. */
const fala = (x0: number, x1: number, y: number, amp = 3, n = 40): Punkt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [x0 + (x1 - x0) * t, y + Math.round(Math.sin(t * Math.PI * 2) * amp * 10) / 10];
  });

function NarzedziaTuszu() {
  const cienkopisy = [
    { nazwa: '0,05', w: 0.6 },
    { nazwa: '0,1', w: 1 },
    { nazwa: '0,3', w: 2 },
    { nazwa: '0,5', w: 3.2 },
    { nazwa: '0,8', w: 5 },
  ];
  return (
    <svg viewBox="0 0 640 330" role="img" aria-labelledby="sch-narzedzia-t" className="sch--papier">
      <title id="sch-narzedzia-t">
        Linie pięciu cienkopisów od 0,05 do 0,8 mm, każda tej samej grubości na całej długości. Pod nimi linia stalówki: cienka na końcach, gruba pośrodku,
        tam gdzie nacisk był największy. Na dole kreska pędzelka.
      </title>
      {cienkopisy.map((c, i) => (
        <g key={c.nazwa}>
          <path d={`M90,${40 + i * 34} L560,${40 + i * 34}`} stroke="currentColor" strokeWidth={c.w} strokeLinecap="round" />
          <Tekst x={74} y={44 + i * 34} kotwica="end">
            {c.nazwa}
          </Tekst>
        </g>
      ))}
      <Tekst x={590} y={110} kotwica="start" klasa="sch__tekst--akcent">
        mm
      </Tekst>
      <path d={liniaZmienna(fala(90, 560, 232, 6), (t) => 0.6 + 6.5 * Math.sin(Math.PI * t) ** 2)} fill="currentColor" />
      <Tekst x={74} y={236} kotwica="end">
        stalówka
      </Tekst>
      <Tekst x={325} y={210} klasa="sch__tekst--akcent">
        mocniejszy nacisk, szersza linia
      </Tekst>
      <path d={liniaZmienna(fala(90, 560, 292, 4), (t) => (t < 0.1 ? t * 90 : 9 * (1 - t) + 1))} fill="currentColor" />
      <Tekst x={74} y={296} kotwica="end">
        pędzelek
      </Tekst>
    </svg>
  );
}

/** One pinna of a fern as an outline path made of its pinnules (for the triptych). */
function PinnaObrys({ o, klasa }: { o: Odcinek; klasa: string }) {
  return (
    <g>
      <path d={`M${o.x0},${o.y0} L${o.x1},${o.y1}`} className="sch__tusz" />
      {o.listki.map((l, i) => (
        <ellipse key={i} cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} transform={`rotate(${l.kat} ${l.cx} ${l.cy})`} className={klasa} />
      ))}
    </g>
  );
}

function LiniaPewna() {
  const drzaca = Array.from({ length: 14 }, (_, i) => {
    const t0 = i / 14;
    const t1 = (i + 1.4) / 14;
    const p = (t: number) => {
      const a = Math.PI * t;
      return `${Math.round(160 + Math.sin(a) * 60 + (i % 3) * 1.4)},${Math.round(270 - t * 220 + (i % 2) * 2)}`;
    };
    return `M${p(t0)} L${p(t1)}`;
  }).join(' ');
  const krzywa: Punkt[] = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return [Math.round((470 + Math.sin(Math.PI * t) * 60) * 10) / 10, Math.round((270 - t * 220) * 10) / 10];
  });
  return (
    <svg viewBox="0 0 640 320" role="img" aria-labelledby="sch-pewna-t" className="sch--papier">
      <title id="sch-pewna-t">
        Po lewej łuk złożony z wielu krótkich, nachodzących kresek: wygląda włochato i niepewnie. Po prawej ten sam łuk jedną płynną linią, cieńszą na końcach.
      </title>
      <path d={drzaca} className="sch__tusz" />
      <Tekst x={190} y={300}>
        wiele krótkich kresek
      </Tekst>
      <path d={liniaZmienna(krzywa, (t) => 0.8 + 1.8 * Math.sin(Math.PI * t))} fill="currentColor" />
      <Tekst x={500} y={300}>
        jedna pewna linia
      </Tekst>
      <path d="M220,40 L250,60 M250,40 L220,60" className="sch__zle" />
      <path d="M520,52 L530,62 L552,38" className="sch__dobrze" />
    </svg>
  );
}

function KropkiZasady() {
  const dobre = Array.from({ length: 36 }, (_, i) => [60 + (i % 6) * 22 + ((i * 7) % 5), 60 + Math.floor(i / 6) * 22 + ((i * 3) % 4)]);
  return (
    <svg viewBox="0 0 640 260" role="img" aria-labelledby="sch-kropki-zasady-t" className="sch--papier">
      <title id="sch-kropki-zasady-t">
        Po lewej dobre kropki: okrągłe, osobne, stawiane pionowo. Po prawej złe: przecinki z ogonkami i kropki sklejone w linie.
      </title>
      {dobre.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.4} fill="currentColor" />
      ))}
      <Tekst x={120} y={230}>
        okrągłe i osobne
      </Tekst>
      <path d="M150,26 L160,36 L182,12" className="sch__dobrze" />
      {dobre.map(([x, y], i) => (
        <path key={i} d={`M${x + 380},${y} q${3 + (i % 3)},${2} ${5 + (i % 4)},${7}`} className="sch__tusz sch__tusz--gruby" />
      ))}
      <path d="M400,200 L520,196 M410,210 L500,212" className="sch__tusz sch__tusz--gruby" strokeDasharray="1 3" />
      <Tekst x={500} y={240}>
        przecinki i linie
      </Tekst>
      <path d="M540,14 L560,34 M560,14 L540,34" className="sch__zle" />
    </svg>
  );
}

function FoliaWarstwy() {
  const { sciezkaOsi, odcinki } = paproc(200, 290, 250, 70, 6);
  return (
    <svg viewBox="0 0 640 320" role="img" aria-labelledby="sch-folia-t" className="sch--papier">
      <title id="sch-folia-t">
        Trzy kroki: szkic ołówkiem na papierze, na nim półprzezroczysta folia kreślarska, na folii linia tuszem. Folia zdjęta odsłania czysty rysunek tuszem.
      </title>
      {/* pencil sketch */}
      <g className="sch__olowkowy">
        <path d={sciezkaOsi} />
        {odcinki.map((o, i) => (
          <path key={i} d={`M${o.x0},${o.y0} L${o.x1},${o.y1}`} />
        ))}
      </g>
      {/* drafting film */}
      <rect x={70} y={20} width={270} height={290} rx={4} className="sch__folia sch__anim-folia" />
      {/* ink on the film */}
      <g className="sch__anim-tusz">
        <path d={sciezkaOsi} className="sch__tusz sch__tusz--gruby" pathLength={1} />
        {odcinki.map((o, i) => (
          <PinnaObrys key={i} o={o} klasa="sch__tusz-listek" />
        ))}
      </g>
      {['szkic ołówkiem', 'folia na wierzch', 'tusz na folii'].map((k, i) => (
        <g key={k} className={`sch__krok sch__krok--${i + 2}`}>
          <circle cx={420} cy={92 + i * 52} r={13} className="sch__krok-kolo" />
          <Tekst x={420} y={97 + i * 52}>
            {i + 1}
          </Tekst>
          <Tekst x={444} y={97 + i * 52} kotwica="start">
            {k}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

function PaprocKroki() {
  const kroki = ['oś liścia', 'miejsca odcinków', 'odcinki', 'listki'];
  return (
    <svg viewBox="0 0 640 330" role="img" aria-labelledby="sch-paproc-t" className="sch--papier">
      <title id="sch-paproc-t">
        Liść paproci w czterech krokach: wygięta oś, kreski w miejscach odcinków na przemian w lewo i w prawo, obrysy odcinków, na końcu drobne listki.
      </title>
      {kroki.map((k, i) => {
        const x = 80 + i * 160;
        const { sciezkaOsi, odcinki } = paproc(x, 290, 250, 58, 6, 10);
        return (
          <g key={k}>
            <Tekst x={x - 60} y={28} kotwica="start" klasa="sch__numer">
              {i + 1}
            </Tekst>
            <path d={sciezkaOsi} className={i === 0 ? 'sch__tusz sch__tusz--gruby' : 'sch__tusz'} />
            {i >= 1 &&
              odcinki.map((o, j) =>
                i === 1 ? (
                  <path key={j} d={`M${o.x0},${o.y0} L${o.x1},${o.y1}`} className="sch__pomoc sch__pomoc--ciagla" />
                ) : i === 2 ? (
                  <path
                    key={j}
                    d={`M${o.x0},${o.y0} L${o.x1},${o.y1}`}
                    className="sch__tusz"
                    strokeWidth={Math.max(3, o.dl / 4.5)}
                    strokeLinecap="round"
                    opacity={0.18}
                  />
                ) : (
                  <PinnaObrys key={j} o={o} klasa="sch__tusz-listek" />
                ),
              )}
            {i === 2 &&
              odcinki.map((o, j) => (
                <path key={`k${j}`} d={`M${o.x0},${o.y0} L${o.x1},${o.y1}`} className="sch__tusz" />
              ))}
            <Tekst x={x} y={318}>
              {k}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

/** The same pinna in line, hatching and stipple: the module's piece of work in miniature. */
function TrzyTechniki() {
  const { odcinki } = paproc(0, 0, 400, 160, 3);
  const najdluzszy = odcinki.reduce((a, b) => (b.dl > a.dl && b.kat === -32 ? b : a), odcinki[0]);
  // Move the longest right-hand pinna so it starts at the origin.
  const o = {
    ...najdluzszy,
    x0: 0,
    y0: 0,
    x1: Math.round((najdluzszy.x1 - najdluzszy.x0) * 10) / 10,
    y1: Math.round((najdluzszy.y1 - najdluzszy.y0) * 10) / 10,
    listki: najdluzszy.listki.map((l) => ({ ...l, cx: Math.round((l.cx - najdluzszy.x0) * 10) / 10, cy: Math.round((l.cy - najdluzszy.y0) * 10) / 10 })),
  };
  const przesun = (dx: number, dy: number, rot: number, tresc: ReactNode) => <g transform={`translate(${dx} ${dy}) rotate(${rot}) scale(1.6)`}>{tresc}</g>;
  const kropki = kropkiKuli(5000, 11);
  return (
    <svg viewBox="0 0 640 330" role="img" aria-labelledby="sch-trzy-t" className="sch--papier">
      <title id="sch-trzy-t">Ten sam odcinek liścia paproci trzy razy: samą linią, z cieniem z kresek i z cieniem z kropek.</title>
      <defs>
        <clipPath id="sch-trzy-cien">
          <rect x={-200} y={0} width={400} height={200} />
        </clipPath>
      </defs>
      {przesun(110, 290, -58, <PinnaObrys o={o} klasa="sch__tusz-listek" />)}
      {przesun(
        320,
        290,
        -58,
        <>
          <PinnaObrys o={o} klasa="sch__tusz-listek" />
          {o.listki
            .filter((_, i) => i % 2 === 1)
            .map((l, i) => (
              <path
                key={i}
                d={`M${l.cx - l.rx * 0.5},${l.cy + 1} l${l.rx * 0.4},${-l.ry * 0.7} M${l.cx - l.rx * 0.1},${l.cy + 2} l${l.rx * 0.4},${-l.ry * 0.7} M${l.cx + l.rx * 0.3},${l.cy + 1.5} l${l.rx * 0.4},${-l.ry * 0.7}`}
                transform={`rotate(${l.kat} ${l.cx} ${l.cy})`}
                className="sch__tusz"
              />
            ))}
        </>,
      )}
      {przesun(
        530,
        290,
        -58,
        <>
          <PinnaObrys o={o} klasa="sch__tusz-listek" />
          {o.listki
            .filter((_, i) => i % 2 === 1)
            .flatMap((l, i) =>
              kropki.slice(i * 9, i * 9 + 9).map(([kx, ky], j) => (
                <circle
                  key={`${i}-${j}`}
                  cx={l.cx + kx * l.rx * 0.8}
                  cy={l.cy + Math.abs(ky) * l.ry * 0.7}
                  r={0.9}
                  fill="currentColor"
                  transform={`rotate(${l.kat} ${l.cx} ${l.cy})`}
                />
              )),
            )}
        </>,
      )}
      <Tekst x={110} y={320}>
        linia
      </Tekst>
      <Tekst x={320} y={320}>
        kreskowanie
      </Tekst>
      <Tekst x={530} y={320}>
        puentylizm
      </Tekst>
    </svg>
  );
}

export const schematyTusz: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'narzedzia-tuszu': { rysunek: NarzedziaTuszu, podpis: 'Cienkopis daje linię równą, stalówka i pędzelek zmienną.' },
  'linia-pewna': { rysunek: LiniaPewna, podpis: 'Tuszu nie da się zetrzeć. Linię prowadzisz raz, pewnie, z ruchu całej ręki.' },
  'kropki-zasady': { rysunek: KropkiZasady, podpis: 'Kropka to dotknięcie pionowo trzymanym piórkiem, bez ruchu w bok.' },
  'folia-warstwy': { rysunek: FoliaWarstwy, podpis: 'Szkic zostaje pod folią. Na planszy jest tylko czysty tusz.' },
  'paproc-kroki': { rysunek: PaprocKroki, podpis: 'Liść paproci od osi do listków.' },
  'trzy-techniki': { rysunek: TrzyTechniki, podpis: 'Praca modułu w miniaturze: ten sam okaz w trzech technikach.' },
};
