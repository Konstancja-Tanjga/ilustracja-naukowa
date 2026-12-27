import type { ReactNode } from 'react';
import { blaszki, GRZYBY, luski, owocnik, pory, wysyp, type Gatunek } from '@/lib/grzyby';
import { Tekst } from './rysunek';

/**
 * Drawings for module B6 (fungi), led by the fly agaric: the parts of a
 * fruiting body, a cut through the middle, what lines the underside of a cap,
 * a spore print and a watercolour plate.
 */

const z = (v: number) => Math.round(v * 10) / 10;
export const TUSZ = '#2b2420';
const MIAZSZ = '#fbf6ea';

export type CzescGrzyba = 'kapelusz' | 'spod' | 'pierscien' | 'trzon' | 'bulwa' | 'grzybnia';

/**
 * A mushroom from the side. `przekroj` cuts its right half open (give it an
 * `id` for the clip), `wiek` grows it from the button, `wyroznij` fades the rest.
 */
export function Grzyb({ g, x, ziemia, R, wiek = 1, przekroj = false, id = 'g', wyroznij, luskiOn = true, grzybnia = true }: { g: Gatunek; x: number; ziemia: number; R: number; wiek?: number; przekroj?: boolean; id?: string; wyroznij?: CzescGrzyba; luskiOn?: boolean; grzybnia?: boolean }) {
  const o = owocnik(g, x, ziemia, R, wiek);
  const przygas = (c: CzescGrzyba) => (wyroznij && wyroznij !== c ? 0.22 : 1);
  const muchomor = g === GRZYBY.muchomor;
  const trzonKolor = g === GRZYBY.borowik ? '#e8d9b8' : g === GRZYBY.kolczak ? '#efd9b0' : '#f6f1e4';
  const spodKolor = g.spod === 'rurki' ? '#cdb85a' : g === GRZYBY.pieczarka ? '#c98a8a' : g.spod === 'kolce' ? '#ecc98f' : '#f5efdf';
  const l = muchomor && luskiOn ? luski(x, o.szczyt, o.brzeg, o.W, Math.round(26 * Math.max(0.5, wiek)), 11) : [];
  // gill edges seen from the side run from the rim to the top of the stem
  const krawedzie = Array.from({ length: 13 }, (_, i) => {
    const u = -1 + (2 * i) / 12;
    return `M${z(x + u * o.W * 0.96)},${z(o.brzeg + o.H * 0.06 * (1 - Math.abs(u)) + 1)} L${z(x + u * o.w)},${z(o.gTrzon)}`;
  });
  const calosc = (
    <g>
      <g opacity={przygas('trzon')}>
        <path d={o.trzon} fill={trzonKolor} stroke={TUSZ} strokeWidth={1} strokeLinejoin="round" />
        {g === GRZYBY.borowik &&
          Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${z(x - o.w * 0.8)},${z(o.gTrzon + 8 + i * 7)} q${z(o.w * 0.8)},5 ${z(o.w * 1.6)},0`} fill="none" stroke="#a8875a" strokeWidth={0.6} />
          ))}
        <path d={`M${z(x - o.w * 0.4)},${z(o.gTrzon + 6)} L${z(x - o.w * 0.5)},${z(ziemia - o.bulwa * 1.2)}`} stroke="#d8cdb6" strokeWidth={1.2} />
      </g>
      {g.bulwa && (
        <g opacity={przygas('bulwa')}>
          {muchomor &&
            [0.55, 0.85, 1.15].map((k) => (
              <path key={k} d={`M${z(x - o.bulwa * 0.95)},${z(ziemia - o.bulwa * k)} q${z(o.bulwa * 0.95)},${z(o.bulwa * 0.3)} ${z(o.bulwa * 1.9)},0`} fill="none" stroke="#b5ab96" strokeWidth={0.9} />
            ))}
        </g>
      )}
      {o.pierscien && (
        <g opacity={przygas('pierscien')}>
          <path d={o.pierscien} fill="#fbf8ef" stroke={TUSZ} strokeWidth={0.9} strokeLinejoin="round" />
          {[-0.9, -0.45, 0, 0.45, 0.9].map((k) => (
            <path key={k} d={`M${z(x + k * o.w)},${z(o.gTrzon + (ziemia - o.gTrzon) * 0.22 + 1)} l${z(k * o.w * 0.3)},${z(o.w * 0.9)}`} stroke="#c9bfa9" strokeWidth={0.7} />
          ))}
        </g>
      )}
      <g opacity={przygas('spod')}>
        <path d={o.spod} fill={spodKolor} stroke={TUSZ} strokeWidth={0.8} />
        {g.spod === 'blaszki' && krawedzie.map((d, i) => <path key={i} d={d} stroke="#a89c84" strokeWidth={0.6} />)}
      </g>
      <g opacity={przygas('kapelusz')}>
        <path d={o.gora} fill={g.barwa} stroke={TUSZ} strokeWidth={1.1} strokeLinejoin="round" />
        <ellipse cx={z(x - o.W * 0.28)} cy={z(o.szczyt + o.H * 0.3)} rx={z(o.W * 0.32)} ry={z(o.H * 0.16)} fill="#ffffff" opacity={0.16} />
        {l.map((w, i) => (
          <ellipse key={i} cx={w.cx} cy={w.cy} rx={w.rx} ry={w.ry} fill="#fbf8ef" stroke="#8c7f6a" strokeWidth={0.5} />
        ))}
      </g>
      {muchomor && wiek < 0.35 && (
        // the universal veil still wraps the button like an eggshell, then tears into the warts
        <g opacity={z(Math.min(1, (0.35 - wiek) / 0.15))}>
          <ellipse cx={x} cy={z((o.szczyt + ziemia) / 2)} rx={z(o.W * 1.3)} ry={z((ziemia - o.szczyt) / 2 + 2)} fill="#f8f4ea" stroke={TUSZ} strokeWidth={1} />
          <path d={`M${z(x - o.W * 0.5)},${z(o.szczyt + o.H * 0.5)} l${z(o.W * 0.2)},-4 l${z(o.W * 0.18)},5 l${z(o.W * 0.2)},-3`} fill="none" stroke="#b0a48c" strokeWidth={0.8} />
        </g>
      )}
    </g>
  );
  return (
    <g>
      {grzybnia && (
        <g opacity={przygas('grzybnia')}>
          {[-1, -0.6, -0.2, 0.25, 0.7, 1].map((k, i) => (
            <path key={i} d={`M${z(x + k * o.bulwa * 0.6)},${z(ziemia - 1)} q${z(k * R * 0.25)},${z(10 + i * 2)} ${z(k * R * 0.55 + (i % 2 ? 6 : -6))},${z(16 + i * 3)}`} fill="none" stroke="#b9ad95" strokeWidth={0.8} />
          ))}
        </g>
      )}
      {calosc}
      {przekroj && (
        <g clipPath={`url(#${id}-pol)`}>
          <clipPath id={`${id}-pol`}>
            <rect x={x} y={o.szczyt - 10} width={R * 1.5} height={ziemia - o.szczyt + 20} />
          </clipPath>
          <path d={o.trzon} fill={MIAZSZ} stroke={TUSZ} strokeWidth={1} />
          {[0.25, 0.55, 0.8].map((k) => (
            <path key={k} d={`M${z(x + o.w * k)},${z(o.gTrzon + 4)} L${z(x + o.w * k * (g.bulwa ? 1.4 : 1))},${z(ziemia - 6)}`} stroke="#e0d6c2" strokeWidth={0.8} />
          ))}
          <path d={o.gora} fill={MIAZSZ} stroke={g.barwa} strokeWidth={3.2} strokeLinejoin="round" />
          <path d={o.gora} fill="none" stroke={TUSZ} strokeWidth={0.9} />
          {/* under the flesh, the gills or tubes show as a comb */}
          <path d={o.spod} fill={spodKolor} stroke={TUSZ} strokeWidth={0.8} />
          {Array.from({ length: 16 }, (_, i) => {
            const xx = x + o.w + ((o.W - o.w) * (i + 0.5)) / 16;
            const u = (xx - x) / o.W;
            const y0 = o.brzeg - o.H * 0.02 * (1 - u) + 1;
            const y1 = o.brzeg + o.H * (o.g2 + (o.g1 - o.g2) * (1 - u)) - 1;
            return <path key={i} d={`M${z(xx)},${z(y0)} L${z(xx)},${z(y1)}`} stroke={g.spod === 'rurki' ? '#8a7a2c' : '#b0a48c'} strokeWidth={g.spod === 'rurki' ? 0.5 : 0.7} />;
          })}
          {o.pierscien && <path d={o.pierscien} fill="#fbf8ef" stroke={TUSZ} strokeWidth={0.9} />}
        </g>
      )}
    </g>
  );
}

/** A cap seen from below: gills, pores or spines between the stem and the rim. */
export function Spod({ g, cx, cy, R }: { g: Gatunek; cx: number; cy: number; R: number }) {
  const r0 = R * g.grubosc * 0.9;
  return (
    <g>
      <circle cx={cx} cy={cy} r={R} fill={g.spod === 'rurki' ? '#d9c766' : g === GRZYBY.pieczarka ? '#b77a76' : g.spod === 'kolce' ? '#f0d39f' : '#f6f0e0'} stroke={TUSZ} strokeWidth={1} />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={g.barwa} strokeWidth={2.4} opacity={0.7} />
      {g.spod === 'blaszki' && blaszki(cx, cy, r0, R - 1, 16).map((b, i) => <path key={i} d={b.d} stroke="#8f826b" strokeWidth={b.dlugosc === 1 ? 0.8 : 0.55} />)}
      {g.spod === 'rurki' && pory(cx, cy, r0, R, R * 0.085).map((p, i) => <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill="#8c7b2a" opacity={0.75} />)}
      {g.spod === 'kolce' &&
        pory(cx, cy, r0, R, R * 0.1, 5).map((p, i) => (
          <g key={i}>
            <circle cx={p.cx} cy={p.cy} r={z(p.r * 1.2)} fill="#d8a964" />
            <circle cx={z(p.cx - p.r * 0.3)} cy={z(p.cy - p.r * 0.3)} r={z(p.r * 0.45)} fill="#fff6e2" />
          </g>
        ))}
      <circle cx={cx} cy={cy} r={r0} fill={g === GRZYBY.borowik ? '#e8d9b8' : '#f6f1e4'} stroke={TUSZ} strokeWidth={0.9} />
    </g>
  );
}

/** A spore print: streaks under every gill, laid on white or black paper. */
export function Wysyp({ g, cx, cy, R, godziny = 8, czarny = false }: { g: Gatunek; cx: number; cy: number; R: number; godziny?: number; czarny?: boolean }) {
  return (
    <g>
      {wysyp(cx, cy, R * 0.16, R * 0.95, 16, godziny).map((s, i) => (
        <path key={i} d={s.d} stroke={g.wysyp} strokeWidth={z(R * 0.035)} strokeLinecap="round" opacity={s.krycie} />
      ))}
      <circle cx={cx} cy={cy} r={z(R * 0.14)} fill={czarny ? '#1f1c19' : '#ffffff'} />
    </g>
  );
}

function Czesci() {
  const g = GRZYBY.muchomor;
  const o = owocnik(g, 250, 250, 110);
  const etykiety: [string, number, number, number, number][] = [
    ['kapelusz', o.W * 0.5, o.szczyt + 14, 470, o.szczyt + 10],
    ['łuski (resztki osłony)', o.W * 0.15, o.szczyt + 30, 470, o.szczyt + 36],
    ['blaszki', o.W * 0.7, o.brzeg + 6, 470, o.brzeg + 4],
    ['pierścień', o.w * 1.6, o.gTrzon + (250 - o.gTrzon) * 0.22 + 8, 470, o.gTrzon + 40],
    ['trzon', o.w * 0.6, o.gTrzon + 70, 470, o.gTrzon + 72],
    ['bulwa z pochwą', o.bulwa * 0.9, 250 - o.bulwa * 0.8, 470, 238],
  ];
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-grzyb-czesci-t" className="sch--papier">
      <title id="sch-grzyb-czesci-t">
        Muchomor czerwony z boku z podpisanymi częściami: kapelusz z białymi łuskami, blaszki pod kapeluszem, pierścień na trzonie, trzon i bulwa z pochwą u podstawy, pod ziemią grzybnia.
      </title>
      <path d="M40,250 L600,250" stroke="#9c8f78" strokeWidth={1} />
      <Grzyb g={g} x={250} ziemia={250} R={110} />
      {etykiety.map(([t, dx, y, tx, ty]) => (
        <g key={t}>
          <path d={`M${z(250 + dx)},${z(y)} L${tx - 6},${z(ty - 4)}`} className="sch__pomoc" />
          <Tekst x={tx} y={z(ty)} kotwica="start">
            {t}
          </Tekst>
        </g>
      ))}
      <Tekst x={110} y={288} kotwica="start">
        grzybnia w ziemi: właściwy grzyb; owocnik to tylko jego „owoc”
      </Tekst>
    </svg>
  );
}

function Przekroj() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-grzyb-przekroj-t" className="sch--papier">
      <title id="sch-grzyb-przekroj-t">
        Muchomor i borowik przecięte wzdłuż przez środek: z lewej widok z zewnątrz, z prawej przekrój. Biały miąższ, cienka skórka kapelusza, pod nim grzebień blaszek albo rurek, włóknisty trzon.
      </title>
      <path d="M30,262 L610,262" stroke="#9c8f78" strokeWidth={1} />
      <Grzyb g={GRZYBY.muchomor} x={170} ziemia={262} R={100} przekroj id="pk1" grzybnia={false} />
      <Grzyb g={GRZYBY.borowik} x={450} ziemia={262} R={105} przekroj id="pk2" grzybnia={false} />
      <path d="M170,20 L170,272" className="sch__pomoc" />
      <path d="M450,20 L450,272" className="sch__pomoc" />
      <Tekst x={170} y={290}>
        muchomor: blaszki
      </Tekst>
      <Tekst x={450} y={290}>
        borowik: rurki
      </Tekst>
    </svg>
  );
}

function SpodKapelusza() {
  const typy: [Gatunek, string, string][] = [
    [GRZYBY.muchomor, 'blaszki', 'muchomor, pieczarka'],
    [GRZYBY.borowik, 'rurki i pory', 'borowik, podgrzybek'],
    [GRZYBY.kolczak, 'kolce', 'kolczak'],
  ];
  return (
    <svg viewBox="0 0 640 280" role="img" aria-labelledby="sch-spod-kapelusza-t" className="sch--papier">
      <title id="sch-spod-kapelusza-t">Spód kapelusza w trzech odmianach: promieniste blaszki z krótszymi między nimi, sitko porów i gęste kolce.</title>
      {typy.map(([g, t, p], i) => (
        <g key={t}>
          <Spod g={g} cx={110 + i * 210} cy={120} R={88} />
          <Tekst x={110 + i * 210} y={238} klasa="sch__tekst--duzy">
            {t}
          </Tekst>
          <Tekst x={110 + i * 210} y={260}>
            {p}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

function WysypKroki() {
  const g = GRZYBY.muchomor;
  const kroki = ['odetnij trzon', 'połóż na kartce', 'przykryj miską', 'po nocy: wysyp'];
  return (
    <svg viewBox="0 0 640 280" role="img" aria-labelledby="sch-wysyp-kroki-t" className="sch--papier">
      <title id="sch-wysyp-kroki-t">
        Wysyp zarodników w czterech krokach: odcięty kapelusz kładziesz blaszkami w dół na kartce pół białej, pół czarnej, przykrywasz miską i po nocy zdejmujesz. Zostaje promienisty odcisk z białych zarodników, widoczny na czarnej połowie.
      </title>
      {kroki.map((k, i) => {
        const x = 85 + i * 157;
        return (
          <g key={k}>
            {i === 0 && (
              <g>
                <Grzyb g={g} x={x} ziemia={200} R={56} grzybnia={false} />
                <path d={`M${x - 40},120 L${x + 40},112`} stroke="#5c574c" strokeWidth={1.4} strokeDasharray="5 3" />
              </g>
            )}
            {i > 0 && (
              <g>
                <rect x={x - 62} y={140} width={62} height={60} fill="#ffffff" stroke="#9c978c" />
                <rect x={x} y={140} width={62} height={60} fill="#1f1c19" stroke="#9c978c" />
              </g>
            )}
            {(i === 1 || i === 2) && <path d={`M${x - 46},170 Q${x},${120} ${x + 46},170 Z`} fill={g.barwa} stroke={TUSZ} strokeWidth={1} />}
            {i === 2 && <path d={`M${x - 58},176 Q${x - 58},96 ${x},96 Q${x + 58},96 ${x + 58},176`} fill="#dfe6ea" fillOpacity={0.45} stroke="#7d8790" strokeWidth={1.2} />}
            {i === 3 && (
<Wysyp g={g} cx={x} cy={170} R={46} czarny />
            )}
            <Tekst x={x} y={236} klasa="sch__tekst--duzy">
              {String(i + 1)}
            </Tekst>
            <Tekst x={x} y={258}>
              {k}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function MuchomorAkwarela() {
  const g = GRZYBY.muchomor;
  const kroki = ['szkic, łuski wolne', 'mokre w mokre', 'brzeg ciemniej', 'cienie'];
  return (
    <svg viewBox="0 0 640 290" role="img" aria-labelledby="sch-muchomor-akwarela-t" className="sch--papier">
      <title id="sch-muchomor-akwarela-t">
        Muchomor akwarelą w czterech krokach: szkic ołówkiem z zostawionymi łuskami, jasna czerwień kładziona na mokro z jaśniejszym środkiem, druga ciemniejsza warstwa przy brzegu kapelusza, na końcu szare cienie pod łuskami, pod kapeluszem i na trzonie.
      </title>
      {kroki.map((k, i) => {
        const x = 82 + i * 158;
        const o = owocnik(g, x, 228, 70);
        const l = luski(x, o.szczyt, o.brzeg, o.W, 20, 11);
        return (
          <g key={k}>
            {i === 0 ? (
              <g fill="none" stroke="#6f6a60" strokeWidth={0.8}>
                <path d={o.gora} />
                <path d={o.trzon} />
                {o.pierscien && <path d={o.pierscien} />}
                {l.map((w, j) => (
                  <ellipse key={j} cx={w.cx} cy={w.cy} rx={w.rx} ry={w.ry} />
                ))}
              </g>
            ) : (
              <g>
                <path d={o.trzon} fill={i === 3 ? '#efe9dc' : '#fbf8f0'} stroke="#9c978c" strokeWidth={0.6} />
                {i === 3 && <path d={`M${z(x + o.w * 0.2)},${z(o.gTrzon + 4)} L${z(x + o.w * 0.6)},${z(226)}`} stroke="#c9c0ae" strokeWidth={z(o.w * 0.8)} opacity={0.6} />}
                {o.pierscien && <path d={o.pierscien} fill="#fbf8f0" stroke="#9c978c" strokeWidth={0.6} />}
                <path d={o.spod} fill={i === 3 ? '#e6dcc6' : '#f6f0e2'} stroke="#9c978c" strokeWidth={0.6} />
                <path d={o.gora} fill="#e0573c" opacity={0.85} />
                <ellipse cx={x} cy={z(o.szczyt + o.H * 0.35)} rx={z(o.W * 0.5)} ry={z(o.H * 0.3)} fill="#f08a4a" opacity={0.55} />
                {i >= 2 && <path d={o.gora} fill="none" stroke="#a8241a" strokeWidth={z(o.H * 0.22)} opacity={0.5} />}
                {l.map((w, j) => (
                  <g key={j}>
                    {i === 3 && <ellipse cx={z(w.cx + 0.8)} cy={z(w.cy + w.ry * 0.6)} rx={w.rx} ry={w.ry} fill="#7a2016" opacity={0.35} />}
                    <ellipse cx={w.cx} cy={w.cy} rx={w.rx} ry={w.ry} fill="#fffdf6" />
                  </g>
                ))}
              </g>
            )}
            <Tekst x={x} y={256} klasa="sch__tekst--duzy">
              {String(i + 1)}
            </Tekst>
            <Tekst x={x} y={278}>
              {k}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function PracaMuchomor() {
  const g = GRZYBY.muchomor;
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-praca-muchomor-t" className="sch--papier">
      <title id="sch-praca-muchomor-t">
        Plansza muchomora czerwonego: dojrzały owocnik w kolorze jako okaz główny, obok młody owocnik w osłonie, przekrój podłużny, spód kapelusza z blaszkami, wysyp zarodników na czarnym papierze, podziałka i nazwa łacińska.
      </title>
      <Grzyb g={g} x={140} ziemia={262} R={100} grzybnia={false} />
      <Grzyb g={g} x={262} ziemia={262} R={40} wiek={0.1} grzybnia={false} />
      <Grzyb g={g} x={335} ziemia={262} R={46} wiek={0.55} grzybnia={false} />
      <Grzyb g={g} x={456} ziemia={262} R={58} przekroj id="pm" grzybnia={false} />
      <Spod g={g} cx={578} cy={74} R={42} />
      <rect x={538} y={140} width={80} height={80} fill="#1f1c19" />
      <Wysyp g={g} cx={578} cy={180} R={36} czarny />
      <path d="M40,262 L120,262 M40,257 L40,267 M80,259 L80,265 M120,257 L120,267" stroke={TUSZ} strokeWidth={1} fill="none" />
      <Tekst x={80} y={282}>
        2 cm
      </Tekst>
      <text x={420} y={292} textAnchor="middle" className="sch__tekst sch__tekst--kursywa">
        Amanita muscaria (L.) Lam.
      </text>
    </svg>
  );
}

export const schematyGrzyby: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'grzyb-czesci': { rysunek: Czesci, podpis: 'Owocnik muchomora: kapelusz, blaszki, pierścień, trzon i bulwa.' },
  'grzyb-przekroj': { rysunek: Przekroj, podpis: 'Przekrój przez środek pokazuje miąższ i to, co jest pod kapeluszem.' },
  'spod-kapelusza': { rysunek: SpodKapelusza, podpis: 'Pod kapeluszem: blaszki, rurki albo kolce. To pierwsze, co rysujesz po kształcie.' },
  'wysyp-kroki': { rysunek: WysypKroki, podpis: 'Wysyp zarodników: kapelusz na kartce na całą noc.' },
  'muchomor-akwarela': { rysunek: MuchomorAkwarela, podpis: 'Muchomor akwarelą: łuski zostają papierem od pierwszego kroku.' },
  'praca-muchomor': { rysunek: PracaMuchomor, podpis: 'Plansza muchomora: to jest praca tego modułu.' },
};

