import type { ReactNode } from 'react';
import { farba, mieszaj, PALETA, rozcienczaj } from '@/lib/kolor';
import { Tekst } from './rysunek';

/**
 * Drawings for module A4 (colour). Every swatch is computed from the
 * six-paint palette in `src/lib/kolor.ts`, so the grids and mixes shown
 * agree with the mixer the learner plays with.
 */

/** A swatch that looks a little like a brushed patch of paint. */
function Plama({ x, y, w, h, kolor, id }: { x: number; y: number; w: number; h: number; kolor: string; id?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={Math.min(w, h) * 0.18} fill={kolor} className="sch__plama" data-kolor={id} />;
}

function PaletaSzesciu() {
  const rzedy: { rodzina: string; nazwa: string }[] = [
    { rodzina: 'zolty', nazwa: 'żółcie' },
    { rodzina: 'czerwony', nazwa: 'czerwienie' },
    { rodzina: 'niebieski', nazwa: 'błękity' },
  ];
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-paleta6-t" className="sch--papier">
      <title id="sch-paleta6-t">
        Paleta sześciu farb: dla każdej barwy podstawowej jedna ciepła i jedna zimna. Żółć cytrynowa i gumiguta, róż chinakrydonowy i szkarłat pirolowy, błękit
        ftalowy i ultramaryna.
      </title>
      <Tekst x={185} y={28} klasa="sch__tekst--akcent">
        zimna
      </Tekst>
      <Tekst x={435} y={28} klasa="sch__tekst--akcent">
        ciepła
      </Tekst>
      {rzedy.map((r, i) => {
        const y = 48 + i * 82;
        const zimna = PALETA.find((p) => p.rodzina === r.rodzina && !p.ciepla)!;
        const ciepla = PALETA.find((p) => p.rodzina === r.rodzina && p.ciepla)!;
        return (
          <g key={r.rodzina}>
            <Tekst x={100} y={y + 36} kotwica="end">
              {r.nazwa}
            </Tekst>
            {[zimna, ciepla].map((f, j) => (
              <g key={f.id}>
                <Plama x={140 + j * 250} y={y} w={90} h={58} kolor={f.hex} />
                <Tekst x={240 + j * 250} y={y + 26} kotwica="start">
                  {f.nazwa}
                </Tekst>
                <Tekst x={240 + j * 250} y={y + 46} kotwica="start" klasa="sch__tekst--akcent">
                  {f.pigment}
                </Tekst>
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function SiatkaMieszanin() {
  const bok = 44;
  const x0 = 236;
  const y0 = 66;
  return (
    <svg viewBox="0 0 640 344" role="img" aria-labelledby="sch-siatka-t" className="sch--papier">
      <title id="sch-siatka-t">
        Siatka 6 × 6: każda farba z palety zmieszana z każdą inną po równo. Na przekątnej czyste farby. Widać zielenie, fiolety, pomarańcze i złamane szarości.
      </title>
      {PALETA.map((a, i) => (
        <g key={a.id}>
          <Plama x={x0 - bok - 16} y={y0 + i * bok} w={bok - 6} h={bok - 6} kolor={a.hex} />
          <Plama x={x0 + i * bok} y={y0 - bok - 6} w={bok - 6} h={bok - 6} kolor={a.hex} />
          <Tekst x={x0 - bok - 24} y={y0 + i * bok + 24} kotwica="end">
            {a.nazwa}
          </Tekst>
          {PALETA.map((b, j) => (
            <Plama
              key={b.id}
              x={x0 + j * bok}
              y={y0 + i * bok}
              w={bok - 4}
              h={bok - 4}
              kolor={i === j ? a.hex : mieszaj([[a.hex, 1], [b.hex, 1]])}
            />
          ))}
        </g>
      ))}
      <path d={`M${x0 - 4},${y0 - 4} L${x0 + 6 * bok},${y0 + 6 * bok}`} className="sch__pomoc" />
      <Tekst x={x0 + 6 * bok + 8} y={y0 + 6 * bok + 12} kotwica="start" klasa="sch__tekst--akcent">
        czyste farby
      </Tekst>
    </svg>
  );
}

function CzystaCzyBrudna() {
  const pary = [
    { a: 'cytrynowa', b: 'ftalowy', wynik: 'czysta zieleń', opis: 'obie farby „patrzą” w stronę zieleni' },
    { a: 'gumiguta', b: 'ultramaryna', wynik: 'oliwkowa', opis: 'ciepła żółć ma w sobie czerwień' },
  ];
  return (
    <svg viewBox="0 0 640 260" role="img" aria-labelledby="sch-czysta-t" className="sch--papier">
      <title id="sch-czysta-t">
        Żółć cytrynowa z błękitem ftalowym daje czystą zieleń. Gumiguta z ultramaryną daje zieleń oliwkową, bo obie mają w sobie trochę czerwieni.
      </title>
      {pary.map((p, i) => {
        const y = 30 + i * 112;
        const m = mieszaj([[farba(p.a).hex, 1], [farba(p.b).hex, 1]]);
        return (
          <g key={p.wynik}>
            <Plama x={30} y={y} w={80} h={64} kolor={farba(p.a).hex} />
            <Tekst x={130} y={y + 38}>
              +
            </Tekst>
            <Plama x={150} y={y} w={80} h={64} kolor={farba(p.b).hex} />
            <Tekst x={250} y={y + 38}>
              =
            </Tekst>
            <Plama x={270} y={y} w={120} h={64} kolor={m} />
            <Tekst x={410} y={y + 28} kotwica="start" klasa="sch__tekst--duzy">
              {p.wynik}
            </Tekst>
            <Tekst x={410} y={y + 52} kotwica="start">
              {p.opis}
            </Tekst>
            <Tekst x={70} y={y + 84}>
              {farba(p.a).nazwa}
            </Tekst>
            <Tekst x={190} y={y + 84}>
              {farba(p.b).nazwa}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function Dopelniajace() {
  const blekit = farba('ultramaryna').hex;
  const pomarancz = mieszaj([[farba('gumiguta').hex, 1], [farba('szkarlat').hex, 1]]);
  const kroki = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 1];
  return (
    <svg viewBox="0 0 640 200" role="img" aria-labelledby="sch-dopelniajace-t" className="sch--papier">
      <title id="sch-dopelniajace-t">
        Ultramaryna z coraz większą ilością pomarańczu: niebieski traci nasycenie, przechodzi przez szarość i staje się złamanym brązem.
      </title>
      {kroki.map((k, i) => (
        <Plama key={k} x={30 + i * 84} y={40} w={72} h={90} kolor={mieszaj([[blekit, 1 - k], [pomarancz, k]])} />
      ))}
      <Tekst x={66} y={156}>
        ultramaryna
      </Tekst>
      <Tekst x={318} y={156} klasa="sch__tekst--akcent">
        szarość
      </Tekst>
      <Tekst x={570} y={156}>
        pomarańcz
      </Tekst>
      <Tekst x={320} y={24}>
        dopełniająca gasi kolor zamiast go zabrudzić
      </Tekst>
    </svg>
  );
}

function Rozcienczanie() {
  const kroki = [0, 0.3, 0.5, 0.7, 0.85, 0.94];
  return (
    <svg viewBox="0 0 640 220" role="img" aria-labelledby="sch-woda-t" className="sch--papier">
      <title id="sch-woda-t">Róż chinakrydonowy i błękit ftalowy rozcieńczane wodą w sześciu krokach, od pełnej farby do ledwie widocznego laseru.</title>
      {['roz', 'ftalowy'].map((id, r) => (
        <g key={id}>
          {kroki.map((w, i) => (
            <Plama key={w} x={150 + i * 78} y={30 + r * 86} w={68} h={64} kolor={rozcienczaj(farba(id).hex, w)} />
          ))}
          <Tekst x={136} y={68 + r * 86} kotwica="end">
            {farba(id).nazwa}
          </Tekst>
        </g>
      ))}
      <Tekst x={184} y={206}>
        mało wody
      </Tekst>
      <Tekst x={570} y={206}>
        dużo wody
      </Tekst>
    </svg>
  );
}

export const schematyKolor: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'paleta-szesciu': { rysunek: PaletaSzesciu, podpis: 'Sześć farb wystarczy: ciepła i zimna wersja każdej barwy podstawowej.' },
  'siatka-mieszanin': { rysunek: SiatkaMieszanin, podpis: 'Siatka 6 × 6: każda farba z każdą. To jest praca tego modułu.' },
  'czysta-czy-brudna': { rysunek: CzystaCzyBrudna, podpis: 'Wybór farb decyduje, czy zieleń będzie czysta, czy oliwkowa.' },
  dopelniajace: { rysunek: Dopelniajace, podpis: 'Barwa dopełniająca to najlepszy sposób na złamanie koloru.' },
  rozcienczanie: { rysunek: Rozcienczanie, podpis: 'W akwareli jaśniej znaczy więcej wody, a nie biała farba.' },
};
