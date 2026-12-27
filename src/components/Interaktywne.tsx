'use client';

import { useState } from 'react';
import { blaszka, dab, nerwy } from '@/lib/geometria';
import { nazwaKsztaltu, opisProporcji } from '@/lib/ksztalty';
import { SegmentedControl, Slider } from './ds';
import { Strzalka, Tekst } from './rysunek';

/** Two sliders shape a leaf blade; its botanical name and proportions follow. */
export function KsztaltLiscia() {
  const [poz, setPoz] = useState(0.35);
  const [proporcja, setProporcja] = useState(2);
  const y = 300;
  const dl = 240;
  const szer = dl / proporcja / 2;
  const x = 200;
  const yw = y - dl * poz;
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 340" role="img" aria-label={`Liść: ${nazwaKsztaltu(poz, proporcja)}, ${opisProporcji(poz, proporcja)}`}>
        <path d={blaszka(x, y, dl, szer, poz)} className="sch__lisc" />
        <path d={`M${x},${y + 24} L${x},${y - dl * 0.97}`} className="sch__kontur" />
        <path d={nerwy(x, y, dl, szer, poz, 7)} className="sch__cienka" />
        <path d={`M${x - szer - 30},${yw} L${x + szer + 30},${yw}`} className="sch__pomoc" />
        <path d={`M${x - szer},${yw + 10} L${x - szer},${yw - 10} M${x + szer},${yw + 10} L${x + szer},${yw - 10}`} className="sch__pomoc sch__pomoc--ciagla" />
        <Tekst x={400} y={130} kotwica="start" klasa="sch__tekst--duzy">
          {nazwaKsztaltu(poz, proporcja)}
        </Tekst>
        {opisProporcji(poz, proporcja)
          .split(', ')
          .map((linia, i) => (
            <Tekst key={linia} x={400} y={162 + i * 20} kotwica="start">
              {linia}
            </Tekst>
          ))}
        <Strzalka x1={396} y1={190} x2={x + szer + 34} y2={yw} />
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider
          label="Najszersze miejsce, od nasady"
          min={0.25}
          max={0.75}
          step={0.01}
          value={poz}
          onChange={setPoz}
          formatValue={(v) => `${Math.round(v * 100)}%`}
        />
        <Slider
          label="Długość do szerokości"
          min={1.1}
          max={4.5}
          step={0.1}
          value={proporcja}
          onChange={setProporcja}
          formatValue={(v) => `${v.toFixed(1).replace('.', ',')} : 1`}
        />
      </div>
    </div>
  );
}

type Widok = 'lisc' | 'luki' | 'razem';

/** An oak leaf seen three ways: the leaf, only the gaps around it, or both. */
export function PrzestrzenNegatywna() {
  const [widok, setWidok] = useState<Widok>('razem');
  const x = 320;
  const y = 300;
  const d = dab(x, y, 250, 92, 4);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 340" role="img" aria-label="Liść dębu. Luki między klapami są zakreskowane: to przestrzenie negatywne.">
        <defs>
          <pattern id="sch-kreski-dab" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0,0 L0,6" className="sch__kreska" />
          </pattern>
        </defs>
        {widok !== 'lisc' && <path d={d.obwiednia} className="sch__pomoc" />}
        {widok !== 'lisc' && d.luki.map((l) => <path key={l} d={l} fill="url(#sch-kreski-dab)" className="sch__luka sch__luka--bez-obrysu" />)}
        {widok !== 'luki' && (
          <>
            <path d={d.obrys} className="sch__lisc" />
            <path d={`M${x},${y + 26} L${x},${y - 244}`} className="sch__kontur" />
          </>
        )}
        {widok === 'luki' && <path d={d.obrys} className="sch__pomoc sch__pomoc--ciagla" fill="none" />}
        <Tekst x={500} y={300} kotwica="start" klasa="sch__tekst--akcent">
          {widok === 'lisc' ? 'tak widzi liść mózg' : 'luki to też kształty'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl
          legend="Co pokazać"
          options={[
            { value: 'lisc', label: 'Liść' },
            { value: 'luki', label: 'Luki' },
            { value: 'razem', label: 'Razem' },
          ]}
          value={widok}
          onChange={(v) => setWidok(v as Widok)}
          size="sm"
        />
      </div>
    </div>
  );
}
