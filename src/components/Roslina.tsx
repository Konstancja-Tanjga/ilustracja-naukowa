import { ROSLINY, type Lisc } from '@/lib/rosliny';

/**
 * A herbarium plant drawn from its traits (src/lib/rosliny.ts): a stem,
 * leaves along it and the flower on top, as a pressed specimen. Not yet
 * earned, it is the faint pencil outline the plate starts as. `barwy` replaces
 * the theme's inks where CSS variables do not reach (the share card).
 */
export function Roslina({
  id,
  kwitnie,
  klasa = 'roslina',
  barwy = { tusz: 'var(--in-tusz)', olowek: 'var(--in-olowek)', ziel: 'var(--in-ziel)' },
}: {
  id: string;
  kwitnie: boolean;
  klasa?: string;
  barwy?: { tusz: string; olowek: string; ziel: string };
}) {
  const r = ROSLINY[id];
  if (!r) throw new Error(`Nieznana roślina zielnika: ${id}`);
  const tusz = kwitnie ? barwy.tusz : barwy.olowek;
  const ziel = kwitnie ? barwy.ziel : 'none';
  const W = 120;
  const H = 200;
  const lodyga = `M60 192 C 58 150, 63 110, 60 ${r.kwiat ? 52 : 26}`;
  const liscie = Array.from({ length: r.liscie }, (_, i) => {
    const t = (i + 1) / (r.liscie + 1);
    const y = 185 - t * (r.kwiat ? 125 : 150);
    const strona = i % 2 === 0 ? 1 : -1;
    return <path key={i} d={lisc(r.lisc, 60, y, strona, 1 - t * 0.35)} fill={ziel} fillOpacity={0.55} stroke={tusz} strokeWidth={1.1} strokeLinejoin="round" />;
  });

  return (
    <svg className={klasa} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${r.nazwa} (${r.lacina})${kwitnie ? '' : ', jeszcze szkic'}`}>
      <path d={lodyga} fill="none" stroke={tusz} strokeWidth={1.4} strokeLinecap="round" />
      {liscie}
      {r.kwiat && kwiat(r.kwiat, kwitnie, tusz)}
      {!r.kwiat && r.lisc === 'igla' && (
        <ellipse cx={60} cy={22} rx={7} ry={11} fill={kwitnie ? '#8a5a35' : 'none'} fillOpacity={0.7} stroke={tusz} strokeWidth={1.1} />
      )}
    </svg>
  );
}

function lisc(ksztalt: Lisc, x: number, y: number, s: number, k: number) {
  const L = 34 * k;
  switch (ksztalt) {
    case 'igla':
      return `M${x} ${y} l${s * L * 0.8} ${-L * 0.45} M${x} ${y} l${s * L * 0.7} ${-L * 0.15}`;
    case 'trawa':
      return `M${x} ${y} C ${x + s * L * 0.3} ${y - L}, ${x + s * L * 0.7} ${y - L * 1.6}, ${x + s * L * 0.9} ${y - L * 2.1} C ${x + s * L * 0.5} ${y - L * 1.3}, ${x + s * L * 0.15} ${y - L * 0.7}, ${x} ${y} Z`;
    case 'pierzasty': {
      const czesci = [0.25, 0.5, 0.75, 1]
        .map((t) => {
          const px = x + s * L * t;
          const py = y - L * 0.35 * t;
          const l = 7 * k * (1.2 - t * 0.5);
          return `M${px} ${py} q ${s * l * 0.2} ${-l} ${s * l * 0.9} ${-l * 0.9} q ${-s * l * 0.1} ${l * 0.6} ${-s * l * 0.9} ${l * 0.9} M${px} ${py} q ${s * l * 0.6} ${l * 0.2} ${s * l * 0.9} ${l * 0.9} q ${-s * l * 0.6} ${-l * 0.1} ${-s * l * 0.9} ${-l * 0.9}`;
        })
        .join(' ');
      return `M${x} ${y} L${x + s * L} ${y - L * 0.35} ${czesci}`;
    }
    case 'sercowaty':
      return `M${x} ${y} l${s * L * 0.4} ${-L * 0.2} c ${s * 6} ${-12}, ${s * 20} ${-8}, ${s * 14} 2 c ${s * 8} ${4}, ${s * 4} ${16}, ${-s * 6} ${10} c ${-s * 4} ${-2}, ${-s * 6} ${-6}, ${-s * 8} ${-12} Z`;
    case 'jajowaty':
      return `M${x} ${y} C ${x + s * L * 0.3} ${y - L * 0.55}, ${x + s * L * 0.95} ${y - L * 0.55}, ${x + s * L * 1.05} ${y - L * 0.25} C ${x + s * L * 0.85} ${y + L * 0.05}, ${x + s * L * 0.35} ${y + L * 0.1}, ${x} ${y} Z M${x} ${y} L${x + s * L * 0.95} ${y - L * 0.25}`;
    default:
      return `M${x} ${y} C ${x + s * L * 0.35} ${y - L * 0.35}, ${x + s * L * 0.9} ${y - L * 0.55}, ${x + s * L * 1.2} ${y - L * 0.7} C ${x + s * L * 0.8} ${y - L * 0.25}, ${x + s * L * 0.3} ${y - L * 0.02}, ${x} ${y} Z M${x} ${y} L${x + s * L * 1.15} ${y - L * 0.68}`;
  }
}

function kwiat(k: NonNullable<(typeof ROSLINY)[string]['kwiat']>, kwitnie: boolean, tusz: string) {
  const fill = kwitnie ? k.kolor : 'none';
  const cx = 60;
  const cy = 40;
  if (k.ksztalt === 'kolos') {
    return (
      <g>
        {Array.from({ length: 9 }, (_, i) => (
          <ellipse key={i} cx={cx + (i % 2 === 0 ? -4 : 4)} cy={cy + 14 - i * 5} rx={5.5 - i * 0.35} ry={3.6} fill={fill} stroke={tusz} strokeWidth={0.9} />
        ))}
      </g>
    );
  }
  if (k.ksztalt === 'dzwonek') {
    return (
      <g>
        <path d={`M${cx - 14} ${cy - 10} C ${cx - 16} ${cy + 8}, ${cx - 6} ${cy + 14}, ${cx} ${cy + 13} C ${cx + 6} ${cy + 14}, ${cx + 16} ${cy + 8}, ${cx + 14} ${cy - 10} C ${cx + 8} ${cy - 4}, ${cx + 4} ${cy - 2}, ${cx} ${cy - 14} C ${cx - 4} ${cy - 2}, ${cx - 8} ${cy - 4}, ${cx - 14} ${cy - 10} Z`} fill={fill} stroke={tusz} strokeWidth={1.1} />
        <path d={`M${cx} ${cy + 12} L${cx} ${cy - 12}`} stroke={tusz} strokeWidth={0.7} />
      </g>
    );
  }
  const n = k.platki;
  const dl = k.ksztalt === 'waski' ? 17 : 15;
  const sz = k.ksztalt === 'waski' ? Math.max(2.2, 20 / n) : 9;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <ellipse key={i} cx={cx} cy={cy - dl / 2} rx={sz} ry={dl / 2} transform={`rotate(${(360 / n) * i} ${cx} ${cy})`} fill={fill} stroke={tusz} strokeWidth={0.9} />
      ))}
      <circle cx={cx} cy={cy} r={k.ksztalt === 'waski' ? 4.5 : 5} fill={kwitnie ? k.srodek : 'none'} stroke={tusz} strokeWidth={0.9} />
    </g>
  );
}
