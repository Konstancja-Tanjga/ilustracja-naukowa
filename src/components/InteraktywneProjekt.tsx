'use client';

import { useState } from 'react';
import { harmonogram } from '@/lib/projekt';
import { Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { Plansza, WIDOKI } from './SchematyProjekt';

const KOLORY = ['#c9b98f', '#a9c08a', '#7f9f5c', '#b4508e', '#b8962e'];

/** Set the weeks you have: the plan shares them between the stages, execution gets the most. */
export function HarmonogramProjektu() {
  const [tygodnie, setTygodnie] = useState(8);
  const h = harmonogram(tygodnie);
  const x0 = 250;
  const szer = 360;
  const tydz = szer / tygodnie;
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 250" role="img" aria-label={`Plan na ${tygodnie} tygodni: ${h.map((e) => `${e.nazwa} ${e.tygodnie}`).join(', ')}.`} className="sch--papier">
        {Array.from({ length: tygodnie + 1 }, (_, i) => (
          <path key={i} d={`M${Math.round((x0 + i * tydz) * 10) / 10},24 L${Math.round((x0 + i * tydz) * 10) / 10},222`} stroke="#e4dcc8" />
        ))}
        <Tekst x={236} y={238} kotwica="end" klasa="sch__tekst--akcent">
          tydzień
        </Tekst>
        {Array.from({ length: tygodnie }, (_, i) => (
          <Tekst key={i} x={Math.round((x0 + (i + 0.5) * tydz) * 10) / 10} y={238}>
            {String(i + 1)}
          </Tekst>
        ))}
        {h.map((e, i) => (
          <g key={e.id}>
            <Tekst x={236} y={48 + i * 40} kotwica="end">
              {e.nazwa}
            </Tekst>
            <rect x={Math.round((x0 + e.od * tydz + 2) * 10) / 10} y={30 + i * 40} width={Math.round((e.tygodnie * tydz - 4) * 10) / 10} height={26} rx={4} fill={KOLORY[i]} stroke="#5c574c" strokeWidth={0.6} />
            <text x={Math.round((x0 + (e.od + e.tygodnie / 2) * tydz) * 10) / 10} y={48 + i * 40} textAnchor="middle" className="sch__tekst" style={{ fill: i === 3 ? '#ffffff' : '#2b2420' }}>
              {String(e.tygodnie)}
            </text>
          </g>
        ))}
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Masz tygodni" min={5} max={12} step={1} value={tygodnie} onChange={setTygodnie} formatValue={(v) => `${v}`} />
      </div>
    </div>
  );
}

const SZCZEGOLY = ['kwiat', 'przekroj', 'lisc', 'owoc'] as const;

/** Switch the views on and off: the plate reflows on its grid and numbers its figures. */
export function PlanszaProjektu() {
  const [wl, setWl] = useState<Record<(typeof SZCZEGOLY)[number], boolean>>({ kwiat: true, przekroj: true, lisc: false, owoc: false });
  const widoki = SZCZEGOLY.filter((w) => wl[w]);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 400" role="img" aria-label={`Plansza naparstnicy: pokrój i ${widoki.map((w) => WIDOKI[w].nazwa).join(', ') || 'bez detali'}.`} className="sch--papier">
        <Plansza x={130} y={10} szer={380} wys={380} widoki={widoki} />
      </svg>
      <div className="interaktywny__sterowanie">
        {SZCZEGOLY.map((w) => (
          <Switch key={w} label={WIDOKI[w].nazwa[0].toUpperCase() + WIDOKI[w].nazwa.slice(1)} checked={wl[w]} onChange={(v: boolean) => setWl((s) => ({ ...s, [w]: v }))} />
        ))}
      </div>
    </div>
  );
}
