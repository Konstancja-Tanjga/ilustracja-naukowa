'use client';

import { useEffect, useState } from 'react';
import { Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { Jaszczurka, Walec, Zaba } from './SchematyGady';

/** A lizard walking: the spine swings in an S and the legs step in diagonal pairs. */
export function RuchJaszczurki() {
  const [faza, setFaza] = useState(0);
  const [fala, setFala] = useState(4);
  const [szkielet, setSzkielet] = useState(false);
  const [idzie, setIdzie] = useState(false);
  useEffect(() => {
    if (!idzie) return;
    const t = setInterval(() => setFaza((f) => (f + 8) % 360), 60);
    return () => clearInterval(t);
  }, [idzie]);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 240" role="img" aria-label={`Jaszczurka z góry, wygięcie ${fala}, faza kroku ${faza} stopni${szkielet ? ', widać tylko kręgosłup i stawy' : ''}.`} className="sch--papier">
        <Jaszczurka x={40} y={120} L={560} fala={fala / 100} faza={(faza * Math.PI) / 180} szkielet={szkielet} />
        <Tekst x={320} y={226}>
          lewa przednia idzie razem z prawą tylną
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Krok" min={0} max={359} step={1} value={faza} onChange={setFaza} formatValue={(v) => `${v}°`} />
        <Slider label="Wygięcie" min={0} max={8} step={1} value={fala} onChange={setFala} />
        <Switch label="Idzie" checked={idzie} onChange={setIdzie} />
        <Switch label="Kręgosłup i stawy" checked={szkielet} onChange={setSzkielet} />
      </div>
    </div>
  );
}

/** Turn a length of scaly body: scales slide round and narrow as they turn away. */
export function LuskiNaWalcu() {
  const [obrot, setObrot] = useState(0);
  const [cien, setCien] = useState(true);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 260" role="img" aria-label={`Walec pokryty łuskami, obrócony o ${obrot} stopni${cien ? ', z cieniowaniem' : ''}. Łuski na brzegach są węższe.`} className="sch--papier">
        <Walec x={60} y={130} dl={380} R={100} obrot={(obrot * Math.PI) / 180} cien={cien} kolumny={20} rzedy={20} />
        <Tekst x={545} y={110} klasa="sch__tekst--duzy">
          walec
        </Tekst>
        <Tekst x={545} y={136}>
          w środku pełne łuski,
        </Tekst>
        <Tekst x={545} y={154}>
          na brzegach wąskie paski
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Obrót" min={0} max={360} step={1} value={obrot} onChange={setObrot} formatValue={(v) => `${v}°`} />
        <Switch label="Cieniowanie" checked={cien} onChange={setCien} />
      </div>
    </div>
  );
}

/** Move the light over a frog: wet skin keeps sharp highlights, dry skin only tone. */
export function WilgotnaSkora() {
  const [swiatlo, setSwiatlo] = useState(135);
  const [mokra, setMokra] = useState(true);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Żaba z góry, światło pod kątem ${swiatlo} stopni, skóra ${mokra ? 'mokra, z ostrymi blaskami' : 'sucha, bez blasków'}.`} className="sch--papier">
        <Zaba x={130} y={150} L={200} mokra={mokra} swiatlo={swiatlo} />
        <circle cx={z(250 + Math.cos((swiatlo * Math.PI) / 180) * 150)} cy={z(150 - Math.sin((swiatlo * Math.PI) / 180) * 140)} r={9} fill="#f2c94c" />
        <Tekst x={545} y={130} klasa="sch__tekst--duzy">
          {mokra ? 'mokra skóra' : 'sucha skóra'}
        </Tekst>
        <Tekst x={545} y={156}>
          {mokra ? 'blaski od strony światła' : 'tylko ton, bez blasku'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Światło" min={20} max={160} step={1} value={swiatlo} onChange={setSwiatlo} formatValue={(v) => `${v}°`} />
        <Switch label="Mokra skóra" checked={mokra} onChange={setMokra} />
      </div>
    </div>
  );
}

const z = (v: number) => Math.round(v * 10) / 10;
