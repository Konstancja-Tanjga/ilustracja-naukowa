'use client';

import { useState } from 'react';
import { SegmentedControl, Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { Meduza, Morszczyn, Promienista } from './SchematyMorze';

/** Grow a wrack frond generation by generation: every tip forks in two. */
export function Rozwidlenia() {
  const [pokolenia, setPokolenia] = useState(4);
  const [rozwarcie, setRozwarcie] = useState(38);
  const [pecherze, setPecherze] = useState(true);
  const koncow = 2 ** (pokolenia - 1);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Morszczyn: ${pokolenia} pokoleń rozwidleń, ${koncow} końców, kąt ${rozwarcie} stopni.`} className="sch--papier">
        <Morszczyn x={300} y={286} dl={Math.round(100 - pokolenia * 9)} szer={22} pokolenia={pokolenia} rozwarcie={rozwarcie} pecherze={pecherze} />
        <Tekst x={530} y={60} klasa="sch__tekst--duzy">
          {`${koncow} ${koncow === 1 ? 'koniec' : koncow < 5 ? 'końce' : 'końców'}`}
        </Tekst>
        <Tekst x={530} y={86}>
          każdy dzieli się na dwa
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Rozwidlenia" min={1} max={6} step={1} value={pokolenia} onChange={setPokolenia} />
        <Slider label="Kąt" min={20} max={70} step={1} value={rozwarcie} onChange={setRozwarcie} formatValue={(v) => `${v}°`} />
        <Switch label="Pęcherzyki" checked={pecherze} onChange={setPecherze} />
      </div>
    </div>
  );
}

type Motyw = 'meduza' | 'okrzemka' | 'ukwial';

/** Pick the number of rays: draw one sector, the rest is turning the tracing. */
export function SymetriaPromienista() {
  const [n, setN] = useState(8);
  const [motyw, setMotyw] = useState<Motyw>('meduza');
  const [jeden, setJeden] = useState(true);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Symetria promienista: ${n} promieni, wycinek ${Math.round((360 / n) * 10) / 10} stopni.`} className="sch--papier">
        <Promienista cx={250} cy={150} r={128} n={n} motyw={motyw} jedenWycinek={jeden} />
        <Tekst x={520} y={110} klasa="sch__tekst--duzy">
          {`${n} × ${String(Math.round((360 / n) * 10) / 10).replace('.', ',')}°`}
        </Tekst>
        <Tekst x={520} y={136}>
          {jeden ? 'narysuj jeden wycinek,' : 'cały okaz z obróconych'}
        </Tekst>
        <Tekst x={520} y={156}>
          {jeden ? 'resztę obróć kalką' : 'kopii jednego wycinka'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Promienie" min={4} max={16} step={1} value={n} onChange={setN} />
        <SegmentedControl
          legend="Okaz"
          options={[
            { value: 'meduza', label: 'Meduza' },
            { value: 'okrzemka', label: 'Okrzemka' },
            { value: 'ukwial', label: 'Ukwiał' },
          ]}
          value={motyw}
          onChange={(v) => setMotyw(v as Motyw)}
          size="sm"
        />
        <Switch label="Jeden wycinek" checked={jeden} onChange={setJeden} />
      </div>
    </div>
  );
}

/** Make the bell clearer and what lies inside and behind it comes through. */
export function Przezroczystosc() {
  const [p, setP] = useState(70);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Meduza, przezroczystość ${p} procent.`} className="sch--papier">
        <rect x={0} y={0} width={640} height={300} fill="#e6eef0" />
        <path d="M0,240 C120,220 220,260 340,236 C460,212 560,250 640,232 L640,300 L0,300Z" fill="#cfdcd8" />
        <Meduza cx={250} y={130} szer={180} wys={110} przezroczystosc={p / 100} />
        <Tekst x={510} y={60} klasa="sch__tekst--duzy">
          {p > 60 ? 'jak szkło' : p > 25 ? 'mleczna' : 'kryjąca'}
        </Tekst>
        <Tekst x={510} y={86}>
          {p > 60 ? 'rysujesz to, co za nią' : p > 25 ? 'wnętrze przygaszone' : 'tak meduzy nie wyglądają'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Przezroczystość" min={0} max={100} step={5} value={p} onChange={setP} formatValue={(v) => `${v}%`} />
      </div>
    </div>
  );
}
