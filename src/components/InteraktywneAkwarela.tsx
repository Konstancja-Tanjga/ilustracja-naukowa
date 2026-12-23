'use client';

import { useState } from 'react';
import { ETAPY, laserunek, rozlanie } from '@/lib/akwarela';
import { PALETA, walor } from '@/lib/kolor';
import { SegmentedControl, Slider } from './ds';
import { Tekst } from './rysunek';
import { FiltrAkwareli } from './SchematyAkwarela';

/**
 * Glazes as a staircase: every layer starts further right, so each step to
 * the right lies under one more layer. The learner picks the paint, the
 * number of layers and how much water each one has.
 */
export function Laserunki() {
  const [farba, setFarba] = useState('ultramaryna');
  const [warstwy, setWarstwy] = useState(3);
  const [woda, setWoda] = useState(75);
  const kolor = PALETA.find((p) => p.id === farba)!.hex;
  const krok = 100;
  const pasy = Array.from({ length: 5 }, (_, i) => laserunek(Array(i + 1).fill({ kolor, woda: woda / 100 })));
  return (
    <div className="interaktywny">
      <svg
        viewBox="0 0 640 250"
        role="img"
        aria-label={`${warstwy} warstwy laserunku, ${woda}% wody. Najciemniejszy stopień to ton ${walor(pasy[warstwy - 1])}.`}
        className="sch--papier"
      >
        <defs>
          <FiltrAkwareli id="sch-akw-schody" brzeg={1.6} />
        </defs>
        {Array.from({ length: warstwy }, (_, i) => (
          <rect
            key={i}
            x={40 + i * krok}
            y={40 + i * 6}
            width={560 - i * krok}
            height={150 - i * 12}
            rx={4}
            fill={laserunek([{ kolor, woda: woda / 100 }])}
            filter="url(#sch-akw-schody)"
            className="sch__akw"
          />
        ))}
        {Array.from({ length: warstwy }, (_, i) => (
          <Tekst key={i} x={90 + i * krok} y={222}>
            {i === 0 ? '1 warstwa' : `${i + 1} warstwy`}
          </Tekst>
        ))}
        <Tekst x={620} y={244} kotwica="end" klasa="sch__tekst--akcent">
          {`najciemniej: ton ${walor(pasy[warstwy - 1])}`}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl
          legend="Farba"
          options={[
            { value: 'ultramaryna', label: 'Ultramaryna' },
            { value: 'roz', label: 'Róż' },
            { value: 'gumiguta', label: 'Gumiguta' },
          ]}
          value={farba}
          onChange={setFarba}
          size="sm"
        />
        <Slider label="Warstwy" min={1} max={5} step={1} value={warstwy} onChange={setWarstwy} />
        <Slider label="Woda w każdej warstwie" min={30} max={92} step={2} value={woda} onChange={setWoda} formatValue={(v) => `${v}%`} />
      </div>
    </div>
  );
}

/** One drop of paint on paper of a chosen wetness: how far it spreads and what edge it leaves. */
export function MokreNaMokrym() {
  const [wilgotnosc, setWilgotnosc] = useState(10);
  const r = rozlanie(wilgotnosc / 100);
  const opis = ETAPY[r.etap];
  const kolor = laserunek([{ kolor: '#c41a68', woda: 0.15 + (wilgotnosc / 100) * 0.45 }]);
  const promien = Math.round(34 * r.zasieg);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 260" role="img" aria-label={`${opis.nazwa}: ${opis.opis}.`} className="sch--papier">
        <defs>
          <FiltrAkwareli id="sch-akw-kropla" brzeg={r.blask ? 3.4 : 1.6} />
          <filter id="sch-akw-rozmycie" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={r.rozmycie} />
          </filter>
        </defs>
        {/* the sheet; a wet one gets a soft sheen */}
        <rect x={30} y={24} width={360} height={212} rx={6} fill="#ffffff" stroke="#c9c2b2" />
        <rect x={30} y={24} width={360} height={212} rx={6} fill="#8fb6d8" opacity={(wilgotnosc / 100) * 0.22} />
        <g filter={r.twarda ? 'url(#sch-akw-kropla)' : 'url(#sch-akw-rozmycie)'}>
          <circle cx={210} cy={130} r={promien} fill={kolor} />
        </g>
        {r.blask && <circle cx={210} cy={130} r={promien - 4} fill="none" stroke={laserunek([{ kolor: '#c41a68', woda: 0.2 }])} strokeWidth={3} opacity={0.7} filter="url(#sch-akw-kropla)" />}
        <Tekst x={418} y={110} kotwica="start" klasa="sch__tekst--duzy">
          {opis.nazwa}
        </Tekst>
        <Tekst x={418} y={138} kotwica="start">
          {opis.opis}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider
          label="Wilgotność papieru"
          min={0}
          max={100}
          step={1}
          value={wilgotnosc}
          onChange={setWilgotnosc}
          formatValue={(v) => (v < 15 ? 'sucho' : v < 50 ? 'wilgotno' : v < 85 ? 'mokro' : 'kałuża')}
        />
      </div>
    </div>
  );
}
