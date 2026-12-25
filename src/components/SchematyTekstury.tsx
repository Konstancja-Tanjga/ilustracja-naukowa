import type { ReactNode } from 'react';
import { kropla, nerwyRzedu, wloski } from '@/lib/tekstury';
import { blaszka } from '@/lib/geometria';
import { Tekst } from './rysunek';

/**
 * Drawings for module A7 (textures): gloss, drops, hairs, veins and
 * translucency, each shown as the few marks a scientific illustrator uses.
 */

export const LISC = '#4f8a3c';
export const LISC_CIEN = '#2f5d27';
export const BIEL = '#fbf8f0';

/** A water drop: cast shadow, the drop, a light crescent on the shadow side and the highlight. */
export function Kropla({ cx, cy, r, kat, id, etap = 4 }: { cx: number; cy: number; r: number; kat: number; id: string; etap?: number }) {
  const d = kropla(cx, cy, r, kat);
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      {etap >= 2 && <ellipse cx={d.cien.x} cy={d.cien.y} rx={d.cien.rx} ry={d.cien.ry} fill={LISC_CIEN} opacity={0.75} />}
      {etap >= 2 && <circle cx={cx} cy={cy} r={r} fill={LISC} />}
      {etap >= 3 && (
        <g clipPath={`url(#${id})`}>
          <circle cx={cx} cy={cy} r={r} fill="#b4da98" />
          <circle cx={d.sierp.x} cy={d.sierp.y} r={d.sierp.r} fill={LISC} />
        </g>
      )}
      {etap >= 4 && <circle cx={d.blask.x} cy={d.blask.y} r={d.blask.r} fill={BIEL} />}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={LISC_CIEN} strokeWidth={etap === 1 ? 1.4 : 0.8} />
    </g>
  );
}

/** A sphere of fruit: matte gets one soft transition, gloss a sharp highlight and a reflected rim. */
function Owoc({ cx, cy, r, kolor, ciemny, polysk, id }: { cx: number; cy: number; r: number; kolor: string; ciemny: string; polysk: boolean; id: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.36" cy="0.34" r="0.75">
          <stop offset="0" stopColor={kolor} />
          <stop offset={polysk ? 0.62 : 0.8} stopColor={ciemny} />
          <stop offset="1" stopColor={polysk ? kolor : ciemny} stopOpacity={polysk ? 0.85 : 1} />
        </radialGradient>
      </defs>
      <ellipse cx={cx + r * 0.3} cy={cy + r * 0.95} rx={r * 0.9} ry={r * 0.18} fill="#2b2a28" opacity={0.14} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
      {polysk && (
        <g>
          <ellipse cx={cx - r * 0.38} cy={cy - r * 0.4} rx={r * 0.16} ry={r * 0.11} fill="#ffffff" transform={`rotate(-35 ${cx - r * 0.38} ${cy - r * 0.4})`} />
          <circle cx={cx - r * 0.12} cy={cy - r * 0.5} r={r * 0.04} fill="#ffffff" />
        </g>
      )}
    </g>
  );
}

function Polysk() {
  return (
    <svg viewBox="0 0 640 280" role="img" aria-labelledby="sch-polysk-t" className="sch--papier">
      <title id="sch-polysk-t">
        Ten sam owoc matowy i błyszczący. Matowy ma łagodne przejście od światła do cienia. Błyszczący ma ostry, biały blask od strony światła, ciemniejszy
        cień i jaśniejszy brzeg od światła odbitego.
      </title>
      <Owoc cx={170} cy={120} r={80} kolor="#b9455a" ciemny="#5e1a2b" polysk={false} id="sch-polysk-mat" />
      <Owoc cx={470} cy={120} r={80} kolor="#c8344f" ciemny="#4a0f1f" polysk id="sch-polysk-blysk" />
      <path d="M380,48 L346,22" className="sch__pomoc" />
      <Tekst x={340} y={18} kotwica="end" klasa="sch__tekst--akcent">
        blask: czysty papier
      </Tekst>
      <path d="M540,168 L586,196" className="sch__pomoc" />
      <Tekst x={590} y={210} kotwica="middle" klasa="sch__tekst--akcent">
        światło odbite
      </Tekst>
      <Tekst x={170} y={244} klasa="sch__tekst--duzy">
        matowy
      </Tekst>
      <Tekst x={170} y={268}>
        śliwka z nalotem, brzoskwinia
      </Tekst>
      <Tekst x={470} y={244} klasa="sch__tekst--duzy">
        błyszczący
      </Tekst>
      <Tekst x={470} y={268}>
        wiśnia, jagoda, liść ostrokrzewu
      </Tekst>
    </svg>
  );
}

function KroplaKroki() {
  const kroki = ['obrys na liściu', 'cień pod kroplą', 'jasny sierp w środku', 'blask od światła'];
  return (
    <svg viewBox="0 0 640 240" role="img" aria-labelledby="sch-kropla-kroki-t" className="sch--papier">
      <title id="sch-kropla-kroki-t">
        Kropla wody w czterech krokach: obrys na zielonym liściu, cień rzucony przez kroplę na liść, jasny sierp światła przechodzącego przez kroplę po stronie
        cienia i mały biały blask od strony światła.
      </title>
      {kroki.map((k, i) => {
        const cx = 80 + i * 160;
        const cy = 100;
        return (
          <g key={k}>
            <rect x={cx - 66} y={34} width={132} height={132} rx={12} fill={LISC} />
            <Kropla cx={cx} cy={cy} r={34} kat={-135} id={`sch-kropla-krok-${i}`} etap={i + 1} />
            <Tekst x={cx} y={196} klasa="sch__tekst--duzy">
              {String(i + 1)}
            </Tekst>
            <Tekst x={cx} y={220}>
              {k}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function Przejrzystosc() {
  const platek = (x: number, y: number) =>
    `M${x},${y} C${x - 60},${y - 30} ${x - 70},${y - 130} ${x},${y - 150} C${x + 70},${y - 130} ${x + 60},${y - 30} ${x},${y}Z`;
  const n = nerwyRzedu(470, 230, 190, 70, 3);
  return (
    <svg viewBox="0 0 640 290" role="img" aria-labelledby="sch-przejrzystosc-t" className="sch--papier">
      <title id="sch-przejrzystosc-t">
        Przejrzystość: dwa cienkie płatki zachodzą na siebie, a tam, gdzie się nakładają, kolor jest ciemniejszy i widać krawędź dolnego płatka. Obok liść pod
        światło: jest jaśniejszy i cieplejszy, a nerwy są ciemne i dobrze widoczne.
      </title>
      <g className="sch__akw">
        <path d={platek(150, 230)} transform="rotate(-18 150 230)" fill="#d9859f" opacity={0.6} />
        <path d={platek(190, 230)} transform="rotate(16 190 230)" fill="#d9859f" opacity={0.6} />
      </g>
      <path d={platek(150, 230)} transform="rotate(-18 150 230)" fill="none" stroke="#b0577d" strokeWidth={1} strokeDasharray="3 3" />
      <Tekst x={170} y={262} klasa="sch__tekst--duzy">
        płatki zachodzą
      </Tekst>
      <Tekst x={170} y={284}>
        nakładka jest ciemniejsza, widać dolny brzeg
      </Tekst>
      <path d={blaszka(470, 230, 190, 70, 0.48)} fill="#b7d36a" />
      <g fill="none" stroke="#5e7d22" strokeLinecap="round">
        <path d={n.glowny} strokeWidth={2.4} />
        <path d={n.boczne} strokeWidth={1.3} />
        <path d={n.drobne} strokeWidth={0.7} />
      </g>
      <Tekst x={470} y={262} klasa="sch__tekst--duzy">
        liść pod światło
      </Tekst>
      <Tekst x={470} y={284}>
        jaśniejszy, cieplejszy, nerwy ciemne
      </Tekst>
    </svg>
  );
}

function ArkuszTekstur() {
  const pola = ['połysk', 'kropla', 'włoski', 'nerwy', 'przejrzystość', 'meszek'];
  const krawedz: [number, number][] = [
    [-14, 40],
    [4, -40],
  ];
  return (
    <svg viewBox="0 0 640 330" role="img" aria-labelledby="sch-arkusz-t" className="sch--papier">
      <title id="sch-arkusz-t">
        Arkusz sześciu tekstur, praca modułu: w sześciu kołach połysk owocu, kropla na liściu, włoski na łodydze, nerwy liścia, przejrzyste płatki i meszek
        liścia dziewanny.
      </title>
      {pola.map((p, i) => {
        const cx = 110 + (i % 3) * 210;
        const cy = 82 + Math.floor(i / 3) * 150;
        const n = nerwyRzedu(cx, cy + 48, 96, 38, 3, 5);
        const w = wloski(krawedz.map(([x, y]) => [cx + x, cy + y] as [number, number]), 26, 11, 40, i);
        const meszek = [-40, -20, 0, 20, 40].flatMap((o, j) =>
          wloski(
            [
              [cx - 60, cy + o + 20],
              [cx + 60, cy + o - 20],
            ],
            34,
            8,
            75,
            11 + j,
          ),
        );
        return (
          <g key={p}>
            <clipPath id={`sch-arkusz-${i}`}>
              <circle cx={cx} cy={cy} r={58} />
            </clipPath>
            <circle cx={cx} cy={cy} r={58} fill={BIEL} stroke="#c9c2b2" />
            <g clipPath={`url(#sch-arkusz-${i})`}>
              {i === 0 && <Owoc cx={cx} cy={cy} r={38} kolor="#c8344f" ciemny="#4a0f1f" polysk id="sch-arkusz-owoc" />}
              {i === 1 && (
                <g>
                  <rect x={cx - 60} y={cy - 60} width={120} height={120} fill={LISC} />
                  <Kropla cx={cx} cy={cy} r={22} kat={-135} id="sch-arkusz-kropla" />
                </g>
              )}
              {i === 2 && (
                <g>
                  <path d={`M${cx - 18},${cy + 60} L${cx},${cy - 60} L${cx + 18},${cy - 60} L${cx},${cy + 60}Z`} fill={LISC} />
                  <path d={w.map((h) => `M${h.x0},${h.y0} L${h.x1},${h.y1}`).join(' ')} stroke={LISC_CIEN} strokeWidth={0.9} />
                </g>
              )}
              {i === 3 && (
                <g fill="none" stroke={LISC_CIEN} strokeLinecap="round">
                  <path d={blaszka(cx, cy + 48, 96, 38, 0.48)} fill="#9cc46f" stroke="none" />
                  <path d={n.glowny} strokeWidth={1.8} />
                  <path d={n.boczne} strokeWidth={1} />
                  <path d={n.drobne} strokeWidth={0.5} />
                </g>
              )}
              {i === 4 && (
                <g className="sch__akw">
                  <ellipse cx={cx - 14} cy={cy} rx={30} ry={46} fill="#d9859f" opacity={0.6} transform={`rotate(-20 ${cx - 14} ${cy})`} />
                  <ellipse cx={cx + 14} cy={cy} rx={30} ry={46} fill="#d9859f" opacity={0.6} transform={`rotate(20 ${cx + 14} ${cy})`} />
                </g>
              )}
              {i === 5 && (
                <g>
                  <rect x={cx - 60} y={cy - 60} width={120} height={120} fill="#a8b89a" />
                  <path d={meszek.map((h) => `M${h.x0},${h.y0} L${h.x1},${h.y1}`).join(' ')} stroke={BIEL} strokeWidth={0.9} opacity={0.9} />
                </g>
              )}
            </g>
            <Tekst x={cx} y={cy + 76}>
              {p}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

export const schematyTekstury: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  polysk: { rysunek: Polysk, podpis: 'Połysk to kontrast: ostry blask z czystego papieru tuż przy ciemnym cieniu.' },
  'kropla-kroki': { rysunek: KroplaKroki, podpis: 'Kropla w czterech krokach. Najjaśniejsze miejsce w środku leży po stronie cienia.' },
  przejrzystosc: { rysunek: Przejrzystosc, podpis: 'Cienki płatek i liść pod światło pokazują to, co leży pod nimi.' },
  'arkusz-tekstur': { rysunek: ArkuszTekstur, podpis: 'Sześć tekstur na jednym arkuszu. To jest praca tego modułu.' },
};
