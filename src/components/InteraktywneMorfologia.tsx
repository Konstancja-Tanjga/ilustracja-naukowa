'use client';

import { useState } from 'react';
import { KWIATY } from '@/lib/morfologia';
import { SegmentedControl, Slider } from './ds';
import { Tekst } from './rysunek';
import { Diagram, Kwiat3d, PrzekrojTulipana, type Czesc } from './SchematyMorfologia';

const OPISY: Record<Czesc, { nazwa: string; opis: string }> = {
  okwiat: { nazwa: 'okwiat', opis: 'sześć listków w dwóch okółkach, wszystkie podobne' },
  preciki: { nazwa: 'pręciki', opis: 'nitka i pylnik z pyłkiem, sześć w dwóch okółkach' },
  slupek: { nazwa: 'słupek', opis: 'znamię siedzi wprost na zalążni, szyjki prawie nie ma' },
  zalazania: { nazwa: 'zalążnia', opis: 'trzy komory z zalążkami; z niej będzie owoc' },
  szypulka: { nazwa: 'szypułka i dno kwiatowe', opis: 'na dnie kwiatowym siedzą wszystkie części' },
};

/** A tulip section: pick a part and the rest fades back. */
export function CzesciKwiatu() {
  const [czesc, setCzesc] = useState<Czesc>('slupek');
  const o = OPISY[czesc];
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Przekrój tulipana, wyróżniona część: ${o.nazwa}, ${o.opis}.`} className="sch--papier">
        <PrzekrojTulipana x={220} y={230} s={1.25} wyroznij={czesc} />
        <Tekst x={380} y={120} kotwica="start" klasa="sch__tekst--duzy">
          {o.nazwa}
        </Tekst>
        {o.opis.match(/.{1,34}(\s|$)/g)?.map((w, i) => (
          <Tekst key={i} x={380} y={150 + i * 22} kotwica="start">
            {w.trim()}
          </Tekst>
        ))}
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl
          legend="Część kwiatu"
          options={[
            { value: 'okwiat', label: 'Okwiat' },
            { value: 'preciki', label: 'Pręciki' },
            { value: 'slupek', label: 'Słupek' },
            { value: 'zalazania', label: 'Zalążnia' },
            { value: 'szypulka', label: 'Dno' },
          ]}
          value={czesc}
          onChange={(v) => setCzesc(v as Czesc)}
          size="sm"
        />
      </div>
    </div>
  );
}

type Rodzaj = keyof typeof KWIATY;

/** Three families, three diagrams: count the members whorl by whorl. */
export function DiagramyKwiatowe() {
  const [rodzaj, setRodzaj] = useState<Rodzaj>('tulipan');
  const k = KWIATY[rodzaj];
  const opis = {
    tulipan: 'liczba 3: okwiat 3+3, pręciki 3+3, słupek z 3 owocolistków. Tak mają liliowate.',
    kapusta: 'liczba 4: działki, płatki na krzyż, pręcików 2 krótkie i 4 długie. Kapustowate.',
    jablon: 'liczba 5: zrośnięty kielich, 5 płatków, wiele pręcików, zalążnia dolna. Różowate.',
  }[rodzaj];
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 280" role="img" aria-label={`Diagram kwiatowy: ${k.nazwa}. ${opis}`} className="sch--papier">
        <Diagram kwiat={k} cx={180} cy={120} r={90} />
        <Tekst x={340} y={60} kotwica="start" klasa="sch__tekst--duzy">
          {k.nazwa}
        </Tekst>
        <text x={340} y={84} className="sch__tekst sch__tekst--kursywa">
          {k.lacina}
        </text>
        {opis.match(/.{1,40}(\s|$)/g)?.map((w, i) => (
          <Tekst key={i} x={340} y={120 + i * 22} kotwica="start">
            {w.trim()}
          </Tekst>
        ))}
        <Tekst x={340} y={240} kotwica="start" klasa="sch__tekst--akcent">
          kropka u góry: strona łodygi
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl
          legend="Kwiat"
          options={[
            { value: 'tulipan', label: 'Tulipan' },
            { value: 'kapusta', label: 'Kapusta' },
            { value: 'jablon', label: 'Jabłoń' },
          ]}
          value={rodzaj}
          onChange={(v) => setRodzaj(v as Rodzaj)}
          size="sm"
        />
      </div>
    </div>
  );
}

/** A tulip you can tip from a side view to a top view, and turn. */
export function ObrotKwiatu() {
  const [pochylenie, setPochylenie] = useState(20);
  const [obrot, setObrot] = useState(0);
  const widok = pochylenie < 15 ? 'z boku' : pochylenie > 75 ? 'z góry' : 'z ukosa';
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 290" role="img" aria-label={`Tulipan widziany ${widok}.`} className="sch--papier">
        <Kwiat3d cx={300} cy={210 - Math.round(pochylenie * 0.9)} wys={140} szer={120} pochylenie={pochylenie} obrot={obrot} lodyga={120} />
        <Tekst x={540} y={60} klasa="sch__tekst--duzy">
          {widok}
        </Tekst>
        <Tekst x={540} y={86}>
          {pochylenie > 75 ? 'widać okółki i liczbę' : pochylenie < 15 ? 'widać kształt i wysokość' : 'widać i kształt, i wnętrze'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Pochylenie" min={0} max={90} step={1} value={pochylenie} onChange={setPochylenie} formatValue={(v) => `${v}°`} />
        <Slider label="Obrót" min={0} max={60} step={1} value={obrot} onChange={setObrot} formatValue={(v) => `${v}°`} />
      </div>
    </div>
  );
}
