import type { ReactNode } from 'react';
import { blaszka } from '@/lib/geometria';
import type { IdWyroznienia } from '@/lib/odznaki';

/**
 * The picture of an achievement. As with the herbarium's plants, an earned one
 * is inked and coloured, and one still to earn is the pencil outline a plate
 * starts as. Counts are drawn, not decorative: ten leaves for ten lessons,
 * fifty in the tree's crown, twelve rings for twelve weeks. The ink and colours
 * are fixed, so an earned one lies on light paper in the dark theme too. The name beside it
 * says what it is, so the picture is hidden from screen readers.
 */
export function RysunekWyroznienia({ id, zdobyte }: { id: IdWyroznienia; zdobyte: boolean }) {
  const f: Farba = (kolor) => (zdobyte ? kolor : 'none');
  return (
    <svg
      viewBox="0 0 120 120"
      className="wyroznienie__rysunek"
      data-zdobyte={zdobyte ? '' : undefined}
      aria-hidden="true"
      fill="none"
      stroke={zdobyte ? '#28332a' : 'var(--in-olowek)'}
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {RYSUNKI[id](f)}
    </svg>
  );
}

/** The colour when earned, no fill otherwise. */
type Farba = (kolor: string) => string;

const ZIEL = '#8fb07a';
const DREWNO = '#d9a85c';
const KARTKA = '#fffdf6';
const CZERWIEN = '#d2553c';
const z = (v: number) => Math.round(v * 10) / 10;

function Lisc({ x, y, dl, kat, f, kolor = ZIEL }: { x: number; y: number; dl: number; kat: number; f: Farba; kolor?: string }) {
  return (
    <g transform={`rotate(${kat} ${x} ${y})`}>
      <path d={blaszka(x, y, dl, dl * 0.27, 0.45)} fill={f(kolor)} />
      <path d={`M${x},${y} L${x},${z(y - dl * 0.8)}`} strokeWidth={0.8} />
    </g>
  );
}

function Olowek({ x, y, dl, kat, f }: { x: number; y: number; dl: number; kat: number; f: Farba }) {
  return (
    <g transform={`rotate(${kat} ${x} ${y})`}>
      <path d={`M${x - 4},${y - 11} V${y - dl} H${x + 4} V${y - 11}Z`} fill={f('#e0b34a')} />
      <path d={`M${x - 4},${y - dl} v-6 h8 v6Z`} fill={f(CZERWIEN)} />
      <path d={`M${x - 4},${y - 11} L${x},${y} L${x + 4},${y - 11}Z`} fill={f('#f0dcb4')} />
      <path d={`M${x - 1.4},${y - 4} L${x},${y} L${x + 1.4},${y - 4}Z`} fill={f('#2b2a28')} />
    </g>
  );
}

const RYSUNKI: Record<IdWyroznienia, (f: Farba) => ReactNode> = {
  // a seedling: seed leaves above the ground, roots below
  'pierwsza-lekcja': (f) => (
    <>
      <path d="M16,80 C36,75 84,75 104,80 C98,98 78,106 60,106 C42,106 22,98 16,80Z" fill={f('#b98f62')} />
      <path d="M60,84 C58,92 62,96 59,102 M60,88 C54,90 52,94 47,95 M60,90 C66,91 68,95 73,95" strokeWidth={0.9} />
      <path d="M60,84 C61,68 58,58 60,46" strokeWidth={1.8} />
      <path d="M60,48 C48,50 32,42 30,26 C46,24 58,34 60,48Z" fill={f(ZIEL)} />
      <path d="M60,48 C70,50 86,40 88,22 C74,22 62,34 60,48Z" fill={f('#a9c58d')} />
      <path d="M60,48 C52,42 42,34 36,30 M60,48 C68,40 78,30 83,26" strokeWidth={0.8} />
    </>
  ),
  // ten leaves on a twig
  'dziesiec-lekcji': (f) => (
    <>
      <path d="M60,112 C57,88 63,60 60,34" strokeWidth={1.8} />
      {[0, 1, 2, 3].flatMap((i) => [-1, 1].map((k) => <Lisc key={`${i}${k}`} x={60} y={96 - i * 17 - (k > 0 ? 6 : 0)} dl={34 - i * 3} kat={k * (62 - i * 6)} f={f} kolor={k > 0 ? ZIEL : '#a9c58d'} />))}
      <Lisc x={60} y={36} dl={26} kat={-16} f={f} />
      <Lisc x={60} y={36} dl={24} kat={22} f={f} kolor="#a9c58d" />
    </>
  ),
  // fifty leaves in the crown
  'piecdziesiat-lekcji': (f) => (
    <>
      <path d="M52,112 C56,96 55,84 53,66 M68,112 C65,96 66,84 68,66 M44,113 C52,110 68,110 76,113" strokeWidth={1.6} />
      <path d="M52,112 C56,96 55,84 53,60 H68 C66,84 65,96 68,112Z" fill={f('#a97f55')} stroke="none" />
      {Array.from({ length: 50 }, (_, i) => {
        const r = 5.7 * Math.sqrt(i + 0.5);
        const a = i * 2.39996;
        const x = z(60 + r * 1.12 * Math.cos(a));
        const y = z(45 + r * 0.92 * Math.sin(a));
        return <ellipse key={i} cx={x} cy={y} rx={5.6} ry={3.1} transform={`rotate(${Math.round((a * 180) / Math.PI) % 360} ${x} ${y})`} fill={f(i % 3 === 0 ? '#a9c58d' : i % 3 === 1 ? ZIEL : '#769a63')} strokeWidth={0.8} />;
      })}
    </>
  ),
  // the first pressed specimen, taped to its sheet
  'pierwszy-modul': (f) => (
    <g transform="rotate(-5 60 60)">
      <path d="M24,8 H96 V112 H24Z" fill={f(KARTKA)} />
      <path d="M60,98 C56,80 63,64 60,46" strokeWidth={1.6} />
      <Lisc x={60} y={86} dl={26} kat={58} f={f} />
      <Lisc x={60} y={76} dl={24} kat={-56} f={f} />
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx={60} cy={27} rx={5} ry={9} transform={`rotate(${i * 45} 60 37)`} fill={f('#7f93cf')} strokeWidth={0.9} />
      ))}
      <circle cx={60} cy={37} r={5.5} fill={f('#efc531')} />
      <path d="M50,66 L70,62 L71,67 L51,71Z M51,92 L69,90 L69,95 L51,97Z" fill={f('#efe3c2')} strokeWidth={0.8} />
      <path d="M76,100 h14 M76,104 h10" strokeWidth={0.8} />
    </g>
  ),
  // the workshop: pencil, brush and pen in a jar
  'sciezka-a': (f) => (
    <>
      <Olowek x={38} y={12} dl={80} kat={166} f={f} />
      <path d="M59,88 L57,42 H64 L63,88Z" fill={f('#9c5b3b')} />
      <path d="M56,42 L57,32 H64 L65,42Z" fill={f('#c9c6bd')} />
      <path d="M57,32 C52,22 58,14 61,6 C64,14 69,22 64,32Z" fill={f('#3d63b8')} />
      <g transform="rotate(16 74 88)">
        <path d="M71,88 V40 H77 V88Z" fill={f('#3d4a3f')} />
        <path d="M71,40 C70,32 73,27 74,20 C75,27 78,32 77,40Z" fill={f('#d9d4c5')} />
        <path d="M74,22 V33" strokeWidth={0.8} />
      </g>
      <path d="M34,62 H86 V104 C86,109 82,111 78,111 H42 C38,111 34,109 34,104Z" fill={f('#dfeae6')} />
      <path d="M31,56 H89 V63 H31Z" fill={f('#c3d6cf')} />
      <path d="M41,72 V98" strokeWidth={0.8} />
      <path d="M48,78 H76 V96 H48Z" fill={f(KARTKA)} strokeWidth={0.9} />
      <path d="M53,84 h18 M53,89 h12" strokeWidth={0.8} />
    </>
  ),
  // the naturalist: a beetle under the lens
  'sciezka-b': (f) => (
    <>
      <g transform="rotate(-45 50 50)">
        <path d="M46,88 H54 V122 C54,126 46,126 46,122Z" fill={f('#9c5b3b')} />
        <path d="M47,82 H53 V89 H47Z" fill={f('#c9a24a')} />
      </g>
      <circle cx={50} cy={50} r={37} fill={f('#c9a24a')} />
      <circle cx={50} cy={50} r={32} fill={f('#f1f6f2')} />
      <path d="M40,46 L29,39 L24,42 M39,55 L27,57 L23,63 M41,63 L32,72 L32,77 M60,46 L71,39 L76,42 M61,55 L73,57 L77,63 M59,63 L68,72 L68,77" />
      <path d="M46,30 C43,24 38,23 34,25 M54,30 C57,24 62,23 66,25" strokeWidth={0.9} />
      <path d="M44,33 C44,27 56,27 56,33Z" fill={f('#24433a')} />
      <path d="M39,42 C39,32 61,32 61,42Z" fill={f('#2f5d4c')} />
      <path d="M38,43 H62 C65,60 59,73 50,76 C41,73 35,60 38,43Z" fill={f('#4c8a6b')} />
      <path d="M50,43 V76 M44,46 C42,56 44,65 47,70 M56,46 C58,56 56,65 53,70" strokeWidth={0.8} />
    </>
  ),
  // a leaf half finished on the sheet, the pencil still at work
  'pierwsza-praca': (f) => (
    <>
      <path d="M14,22 L84,14 L94,104 L24,112Z" fill={f(KARTKA)} />
      <g transform="rotate(14 50 94)">
        <path d={blaszka(50, 90, 62, 18, 0.45)} fill={f('#c9dab6')} />
        <path d="M50,98 V34 M50,78 L62,68 M50,78 L38,68 M50,66 L64,54 M50,66 L36,54 M50,54 L60,43 M50,54 L40,43" strokeWidth={0.8} />
      </g>
      <Olowek x={71} y={52} dl={54} kat={42} f={f} />
    </>
  ),
  // a portfolio with sheets looking out
  'dziesiec-prac': (f) => (
    <>
      <path d="M26,42 L32,10 L82,18 L78,46Z" fill={f(KARTKA)} />
      <path d="M44,44 L50,16 L98,28 L92,52Z" fill={f('#f3e9cf')} />
      <path d="M64,42 C62,34 66,28 72,26 M66,36 C72,36 76,34 78,30 M42,32 C44,24 52,20 58,22" strokeWidth={0.9} />
      <path d="M12,40 H108 V106 H12Z" fill={f('#5d7f6b')} />
      <path d="M12,40 H26 L12,54Z M108,40 H94 L108,54Z M12,106 H26 L12,92Z M108,106 H94 L108,92Z" fill={f(DREWNO)} />
      <path d="M36,62 H84 V84 H36Z" fill={f(KARTKA)} />
      <path d="M44,70 H76 M50,77 H70" strokeWidth={0.8} />
      <path d="M60,106 C52,98 46,102 48,108 C50,113 57,110 60,106 C68,98 74,102 72,108 C70,113 63,110 60,106" fill={f(CZERWIEN)} />
    </>
  ),
  // five paints on a palette
  'piec-technik': (f) => (
    <>
      <path d="M60,18 C92,18 112,38 110,64 C109,82 94,84 84,80 C74,77 68,84 72,92 C76,101 68,106 56,104 C28,102 10,84 10,60 C10,36 32,18 60,18Z" fill={f('#e6c48e')} />
      <ellipse cx={56} cy={86} rx={7} ry={6} fill={f('var(--in-ton-1)')} />
      {(
        [
          [28, 68, '#d2553c'],
          [31, 45, '#efc531'],
          [53, 32, '#8fb07a'],
          [77, 36, '#3d63b8'],
          [93, 55, '#7b4ba8'],
        ] as const
      ).map(([x, y, k]) => (
        <path key={k} d={`M${x - 9},${y} C${x - 10},${y - 8} ${x - 2},${y - 10} ${x + 3},${y - 8} C${x + 11},${y - 7} ${x + 10},${y + 5} ${x + 4},${y + 7} C${x - 2},${y + 10} ${x - 9},${y + 7} ${x - 9},${y}Z`} fill={f(k)} />
      ))}
    </>
  ),
  // a swallowtail, five spots on each hindwing for five badges
  'piec-odznak': (f) => (
    <>
      {[1, -1].map((k) => (
        <g key={k} transform={k < 0 ? 'translate(120 0) scale(-1 1)' : undefined}>
          <path d="M62,58 C72,58 96,62 98,76 C99,86 92,90 90,94 C91,100 92,106 88,108 C84,106 84,100 80,97 C70,96 64,80 62,66Z" fill={f('#efd06a')} />
          <path d="M62,56 C68,36 90,14 112,16 C114,34 102,56 84,62 C74,64 66,62 62,60Z" fill={f('#f4dc85')} />
          <path d="M112,16 C113,34 102,56 84,62 M106,18 C104,34 96,48 82,55 M62,57 L104,20 M63,58 L96,42" strokeWidth={0.9} />
          {[
            [75, 91],
            [83, 88],
            [89, 82],
            [91, 74],
            [86, 68],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={2.6} fill={f(x === 75 ? CZERWIEN : '#3d63b8')} strokeWidth={0.8} />
          ))}
        </g>
      ))}
      <path d="M60,48 C64,52 63,82 60,92 C57,82 56,52 60,48Z" fill={f('#3a332c')} />
      <path d="M60,48 C58,38 52,30 46,26 M60,48 C62,38 68,30 74,26" strokeWidth={0.9} />
    </>
  ),
  // a four-leaf clover, a leaf for each week
  'seria-4': (f) => (
    <>
      <path d="M60,54 C62,76 56,94 48,112" strokeWidth={1.8} />
      {[45, 135, 225, 315].map((kat) => (
        <g key={kat} transform={`rotate(${kat} 60 52)`}>
          <path d="M60,52 C46,42 36,24 48,16 C54,12 59,16 60,21 C61,16 66,12 72,16 C84,24 74,42 60,52Z" fill={f(kat % 180 === 45 ? ZIEL : '#7fa468')} />
          <path d="M60,52 V26" strokeWidth={0.8} />
          <path d="M49,30 C54,22 66,22 71,30" stroke={f('#dbe8cc') === 'none' ? undefined : '#dbe8cc'} strokeWidth={2} />
        </g>
      ))}
    </>
  ),
  // twelve rings of a trunk, a ring for each week
  'seria-12': (f) => (
    <>
      <path d="M60,10 C90,8 112,32 110,60 C110,90 88,110 60,110 C32,111 10,90 10,62 C9,32 32,10 60,10Z" fill={f('#8a6542')} />
      {Array.from({ length: 12 }, (_, i) => {
        const r = 45 - i * 3.6;
        return <ellipse key={i} cx={60 + i * 0.35} cy={60 - i * 0.3} rx={r} ry={z(r * (i % 2 ? 0.97 : 0.99))} fill={f(i % 2 ? '#e8c792' : '#dcb47a')} strokeWidth={0.9} />;
      })}
      <path d="M64,57 L103,45 L104,49Z" fill={f('#8a6542')} strokeWidth={0.8} />
    </>
  ),
  // the eraser over a corrected line
  'pierwsza-korekta': (f) => (
    <>
      <path d="M12,24 L92,14 L104,102 L24,112Z" fill={f(KARTKA)} />
      <path d="M30,88 C40,40 70,30 88,34" strokeWidth={1.8} />
      <path d="M30,88 C48,70 60,58 88,34" strokeDasharray="3 4" strokeWidth={0.9} />
      <g transform="rotate(-32 74 74)">
        <path d="M54,62 H78 V86 H54Z" fill={f('#e7a3a0')} />
        <path d="M74,62 H104 V86 H74Z" fill={f('#3d63b8')} />
      </g>
      <path d="M42,96 h5 M52,99 h3 M38,91 h3" strokeWidth={0.9} />
    </>
  ),
};
