/**
 * A module's technique badge as the stamp of a herbarium sheet: its number in
 * a scalloped seal, inked when earned and a pencil outline until then. Its
 * name is written beside it, so the seal is hidden from screen readers.
 */
const ZABKI = 20;
const OBRYS =
  'M' +
  Array.from({ length: ZABKI }, (_, i) => {
    const p = (k: number, r: number) => {
      const a = (k / ZABKI) * 2 * Math.PI - Math.PI / 2;
      return `${(32 + r * Math.cos(a)).toFixed(1)},${(32 + r * Math.sin(a)).toFixed(1)}`;
    };
    return `${i === 0 ? p(0, 27) : ''} Q${p(i + 0.5, 32.5)} ${p(i + 1, 27)}`;
  }).join('') +
  'Z';

export function Pieczec({ znak, zdobyta }: { znak: string; zdobyta: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="pieczec" data-zdobyta={zdobyta ? '' : undefined} aria-hidden="true">
      <path d={OBRYS} />
      <circle cx={32} cy={32} r={21} />
      <text x={32} y={39} textAnchor="middle">
        {znak}
      </text>
    </svg>
  );
}
