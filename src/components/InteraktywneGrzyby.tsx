'use client';

import { useState } from 'react';
import { GRZYBY } from '@/lib/grzyby';
import { SegmentedControl, Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { Grzyb, Spod, Wysyp } from './SchematyGrzyby';

const etap = (w: number) => (w < 15 ? ['jajo', 'osłona okrywa cały grzyb'] : w < 40 ? ['osłona pęka', 'zostaje z niej pochwa i łuski'] : w < 75 ? ['kapelusz się otwiera', 'druga osłona zostaje pierścieniem'] : ['dojrzały', 'blaszki odsłonięte, sypią zarodniki']);

/** Grow a fly agaric from its egg; cut it open at any stage. */
export function RozwojGrzyba() {
  const [wiek, setWiek] = useState(60);
  const [przekroj, setPrzekroj] = useState(false);
  const [a, b] = etap(wiek);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Muchomor: ${a}, ${b}${przekroj ? ', w przekroju' : ''}.`} className="sch--papier">
        <path d="M40,262 L600,262" stroke="#9c8f78" strokeWidth={1} />
        <Grzyb g={GRZYBY.muchomor} x={240} ziemia={262} R={115} wiek={wiek / 100} przekroj={przekroj} id="rozwoj" />
        <Tekst x={510} y={110} klasa="sch__tekst--duzy">
          {a}
        </Tekst>
        <Tekst x={510} y={136}>
          {b}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Wzrost" min={0} max={100} step={1} value={wiek} onChange={setWiek} formatValue={(v) => `${v}%`} />
        <Switch label="Przekrój" checked={przekroj} onChange={setPrzekroj} />
      </div>
    </div>
  );
}

type Rodzaj = keyof typeof GRZYBY;

/** Four mushrooms: the side, the cut and the underside of the cap together. */
export function PodKapeluszem() {
  const [rodzaj, setRodzaj] = useState<Rodzaj>('muchomor');
  const g = GRZYBY[rodzaj];
  const spod = { blaszki: 'blaszki', rurki: 'rurki zakończone porami', kolce: 'kolce' }[g.spod];
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`${g.nazwa}: z boku w przekroju i od spodu. Pod kapeluszem ${spod}.`} className="sch--papier">
        <path d="M40,262 L380,262" stroke="#9c8f78" strokeWidth={1} />
        <Grzyb g={g} x={200} ziemia={262} R={rodzaj === 'muchomor' ? 112 : 120} przekroj id="pod" grzybnia={false} />
        <Spod g={g} cx={500} cy={130} R={92} />
        <Tekst x={500} y={250} klasa="sch__tekst--duzy">
          {spod}
        </Tekst>
        <text x={500} y={274} textAnchor="middle" className="sch__tekst sch__tekst--kursywa">
          {g.lacina}
        </text>
      </svg>
      <div className="interaktywny__sterowanie">
        <div style={{ gridColumn: '1 / -1' }}>
          <SegmentedControl
            legend="Grzyb"
            options={[
              { value: 'muchomor', label: 'Muchomor' },
              { value: 'pieczarka', label: 'Pieczarka' },
              { value: 'borowik', label: 'Borowik' },
              { value: 'kolczak', label: 'Kolczak' },
            ]}
            value={rodzaj}
            onChange={(v) => setRodzaj(v as Rodzaj)}
            size="sm"
          />
        </div>
      </div>
    </div>
  );
}

const JASNY: Record<Rodzaj, boolean> = { muchomor: true, kolczak: true, pieczarka: false, borowik: false };

/** Leave a cap overnight: the print grows; on the wrong paper a white print disappears. */
export function WysypZarodnikow() {
  const [godziny, setGodziny] = useState(6);
  const [rodzaj, setRodzaj] = useState<Rodzaj>('muchomor');
  const [czarny, setCzarny] = useState(false);
  const g = GRZYBY[rodzaj];
  const widac = JASNY[rodzaj] === czarny;
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Wysyp zarodników: ${g.nazwa} po ${godziny} godzinach na ${czarny ? 'czarnym' : 'białym'} papierze. ${widac ? 'Odcisk dobrze widać.' : 'Odcisk prawie niewidoczny.'}`} className="sch--papier">
        <rect x={110} y={30} width={240} height={240} fill={czarny ? '#1f1c19' : '#ffffff'} stroke="#9c978c" />
        <Wysyp g={g} cx={230} cy={150} R={105} godziny={godziny} czarny={czarny} />
        <Tekst x={510} y={110} klasa="sch__tekst--duzy">
          {godziny < 2 ? 'za wcześnie' : widac ? 'dobrze widać' : 'zmień papier'}
        </Tekst>
        <Tekst x={510} y={136}>
          {`zarodniki: ${JASNY[rodzaj] ? 'jasne' : 'ciemne'}`}
        </Tekst>
        <circle cx={510} cy={170} r={12} fill={g.wysyp} stroke="#9c978c" />
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Czas" min={0} max={12} step={1} value={godziny} onChange={setGodziny} formatValue={(v) => `${v} h`} />
        <Switch label="Czarny papier" checked={czarny} onChange={setCzarny} />
        <div style={{ gridColumn: '1 / -1' }}>
          <SegmentedControl
            legend="Grzyb"
            options={[
              { value: 'muchomor', label: 'Muchomor' },
              { value: 'pieczarka', label: 'Pieczarka' },
              { value: 'borowik', label: 'Borowik' },
              { value: 'kolczak', label: 'Kolczak' },
            ]}
            value={rodzaj}
            onChange={(v) => setRodzaj(v as Rodzaj)}
            size="sm"
          />
        </div>
      </div>
    </div>
  );
}
