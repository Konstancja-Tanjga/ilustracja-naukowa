import type { ReactNode } from 'react';
import { lustro, owad, puentylizm, RZEDY, tonKopuly, type Rzad } from '@/lib/owady';
import { Tekst } from './rysunek';

/**
 * Drawings for module B5 (insects), led by a ground beetle seen from above:
 * three body parts and six legs, a set butterfly, a specimen under the lens,
 * and stippling a shiny shell dot by dot.
 */

const z = (v: number) => Math.round(v * 10) / 10;
export const TUSZ = '#24211d';
const PANCERZ = '#3a4a3c';

type Punkt = { x: number; y: number };
const linia = (p: Punkt[]) => 'M' + p.map((q) => `${q.x},${q.y}`).join(' L');

export type CzescOwada = 'glowa' | 'tulow' | 'odwlok' | 'nogi';

/** An insect from above. `polowa` draws the left half and only ghosts the mirrored right. */
export function Owad({ r, x, y, L, polowa = false, wyroznij, kolor = true }: { r: Rzad; x: number; y: number; L: number; polowa?: boolean; wyroznij?: CzescOwada; kolor?: boolean }) {
  const o = owad(r, x, y, L);
  const przygas = (c: CzescOwada) => (wyroznij && wyroznij !== c ? 0.25 : 1);
  const wypelnienie = (n: string) => (!kolor ? '#fbf8f0' : n === 'odwlok' && r === RZEDY.chrzaszcz ? PANCERZ : n === 'odwlok' && r === RZEDY.pszczola ? '#d6a23a' : '#2f2b26');
  const strony = (pkt: Punkt[]) => [pkt, lustro(pkt, x)];
  const noga = (pkt: Punkt[], k: number, duch: boolean) => (
    <g key={k} opacity={duch ? 0.22 : 1}>
      <path d={linia(pkt)} fill="none" stroke={TUSZ} strokeWidth={z(Math.max(1.2, L * 0.022))} strokeLinejoin="round" strokeLinecap="round" />
      {pkt.slice(1, -1).map((q, i) => (
        <circle key={i} cx={q.x} cy={q.y} r={z(Math.max(1, L * 0.012))} fill={TUSZ} />
      ))}
    </g>
  );
  return (
    <g>
      <g opacity={przygas('nogi')}>
        {o.nogi.flatMap((n, i) => strony(n).map((p, s) => noga(p, i * 2 + s, polowa && s === 1)))}
        {strony(o.czulek).map((p, s) => (
          <path key={s} d={linia(p)} fill="none" stroke={TUSZ} strokeWidth={z(Math.max(0.9, L * 0.014))} strokeLinecap="round" opacity={polowa && s === 1 ? 0.22 : 1} />
        ))}
      </g>
      {r.przewezenie && <path d={`M${x},${z(o.czesci[1].cy + o.czesci[1].ry)} L${x},${z(o.czesci[2].cy - o.czesci[2].ry)}`} stroke={TUSZ} strokeWidth={z(L * 0.04)} />}
      {o.czesci.map((c) => (
        <g key={c.nazwa} opacity={przygas(c.nazwa)}>
          <ellipse cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry} fill={wypelnienie(c.nazwa)} stroke={TUSZ} strokeWidth={1} />
          {polowa && <rect x={x} y={z(c.cy - c.ry - 1)} width={z(c.rx + 2)} height={z(c.ry * 2 + 2)} fill="#fbf8f0" opacity={0.75} />}
        </g>
      ))}
      {r === RZEDY.chrzaszcz && (
        <g opacity={przygas('odwlok')}>
          <path d={`M${x},${z(o.czesci[2].cy - o.czesci[2].ry)} L${x},${z(o.czesci[2].cy + o.czesci[2].ry)}`} stroke={kolor ? '#11160f' : TUSZ} strokeWidth={0.9} />
          {[-0.5, -0.25, 0.25, 0.5].map((k) => (
            <path key={k} d={`M${z(x + o.czesci[2].rx * k)},${z(o.czesci[2].cy - o.czesci[2].ry * 0.85)} Q${z(x + o.czesci[2].rx * k * 1.15)},${o.czesci[2].cy} ${z(x + o.czesci[2].rx * k * 0.6)},${z(o.czesci[2].cy + o.czesci[2].ry * 0.85)}`} fill="none" stroke={kolor ? '#5e7563' : '#9c978c'} strokeWidth={0.6} />
          ))}
          {kolor && <ellipse cx={z(x - o.czesci[2].rx * 0.4)} cy={z(o.czesci[2].cy - o.czesci[2].ry * 0.45)} rx={z(o.czesci[2].rx * 0.12)} ry={z(o.czesci[2].ry * 0.22)} fill="#d8e6da" opacity={0.7} />}
        </g>
      )}
      {r === RZEDY.pszczola && kolor && [0.1, 0.4, 0.7].map((k) => <path key={k} d={`M${z(x - o.czesci[2].rx * 0.9)},${z(o.czesci[2].cy - o.czesci[2].ry + o.czesci[2].ry * 2 * k)} l${z(o.czesci[2].rx * 1.8)},0`} stroke="#2f2b26" strokeWidth={z(L * 0.05)} />)}
      {polowa && <path d={`M${x},${z(y - L * 0.35)} L${x},${z(y + L * 1.08)}`} className="sch__pomoc" />}
    </g>
  );
}

/** Dots drawn for a tone inside an ellipse. */
export function Kropki({ cx, cy, rx, ry, ton, proby, odstep, r = 0.9, ziarno = 1 }: { cx: number; cy: number; rx: number; ry: number; ton: (u: number, v: number) => number; proby: number; odstep: number; r?: number; ziarno?: number }) {
  const k = puentylizm(cx, cy, rx, ry, ton, proby, odstep, ziarno);
  return (
    <g>
      {k.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={r} fill={TUSZ} />
      ))}
    </g>
  );
}

/** A butterfly from above, forewings turned so their hind margins make `kat` with the body (90 = set). */
export function Motyl({ x, y, dl, kat }: { x: number; y: number; dl: number; kat: number }) {
  const d = (fi: number, r: number, s: 1 | -1) => {
    const a = (fi * Math.PI) / 180;
    return { x: z(x + s * -Math.sin(a) * r), y: z(y + Math.cos(a) * r) };
  };
  const p = (q: Punkt) => `${q.x},${q.y}`;
  const skrzydla = ([1, -1] as const).map((s) => {
    const nasada = { x, y };
    const katTylny = kat;
    const wierzcholek = d(katTylny + 62, dl, s);
    const katZew = d(katTylny + 8, dl * 0.78, s);
    const przednie = `M${p(nasada)} Q${p(d(katTylny + 80, dl * 0.6, s))} ${p(wierzcholek)} Q${p(d(katTylny + 30, dl * 0.98, s))} ${p(katZew)} L${p(nasada)}Z`;
    // hindwing hangs below the forewing and follows it a little
    const tyl = katTylny * 0.5 + 25;
    const nasada2 = { x, y: z(y + dl * 0.06) };
    const d2 = (fi: number, r: number) => {
      const a = (fi * Math.PI) / 180;
      return { x: z(nasada2.x + s * -Math.sin(a) * r), y: z(nasada2.y + Math.cos(a) * r) };
    };
    const tylne = `M${p(nasada2)} Q${p(d2(tyl + 50, dl * 0.7))} ${p(d2(tyl + 25, dl * 0.68))} Q${p(d2(tyl - 15, dl * 0.75))} ${p(d2(tyl - 40, dl * 0.45))} L${p(nasada2)}Z`;
    return { przednie, tylne, s, katZew };
  });
  return (
    <g>
      {skrzydla.map((k) => (
        <path key={`t${k.s}`} d={k.tylne} fill="#e8a33a" stroke={TUSZ} strokeWidth={0.9} />
      ))}
      {skrzydla.map((k) => (
        <g key={`p${k.s}`}>
          <path d={k.przednie} fill="#f0b648" stroke={TUSZ} strokeWidth={0.9} />
          <path d={`M${x},${y} L${k.katZew.x},${k.katZew.y}`} stroke="#b3471f" strokeWidth={1.4} />
        </g>
      ))}
      <ellipse cx={x} cy={z(y + dl * 0.22)} rx={z(dl * 0.05)} ry={z(dl * 0.32)} fill="#3b2f25" stroke={TUSZ} />
      <circle cx={x} cy={z(y - dl * 0.12)} r={z(dl * 0.06)} fill="#3b2f25" />
      {[-1, 1].map((s) => (
        <path key={s} d={`M${x},${z(y - dl * 0.16)} q${z(s * dl * 0.1)},${z(-dl * 0.3)} ${z(s * dl * 0.18)},${z(-dl * 0.4)}`} stroke={TUSZ} strokeWidth={1} fill="none" />
      ))}
    </g>
  );
}

function TrzyCzesci() {
  const r = RZEDY.chrzaszcz;
  const o = owad(r, 320, 82, 185);
  const odnosnik = (x1: number, y1: number, x2: number, y2: number, t: string, kotwica: 'start' | 'end') => (
    <g>
      <path d={`M${x1},${y1} L${x2},${y2}`} className="sch__pomoc" />
      <Tekst x={kotwica === 'start' ? x2 + 6 : x2 - 6} y={y2 + 4} kotwica={kotwica}>
        {t}
      </Tekst>
    </g>
  );
  const n = o.nogi[1];
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-trzy-czesci-t" className="sch--papier">
      <title id="sch-trzy-czesci-t">
        Biegacz z góry: głowa z czułkami, przedplecze i pokrywy skrzydeł na odwłoku. Wszystkie sześć odnóży wyrasta z tułowia, każde ma biodro, udo, goleń i
        stopę.
      </title>
      <Owad r={r} x={320} y={82} L={185} />
      {odnosnik(o.czulek[2].x, o.czulek[2].y, 200, 20, 'czułki', 'end')}
      {odnosnik(320, o.czesci[0].cy, 440, 40, 'głowa', 'start')}
      {odnosnik(350, o.czesci[1].cy, 460, 90, 'przedplecze (tułów)', 'start')}
      {odnosnik(360, o.czesci[2].cy, 460, 190, 'pokrywy na odwłoku', 'start')}
      {odnosnik(n[1].x, n[1].y, 160, 120, 'udo', 'end')}
      {odnosnik(n[2].x, n[2].y, 160, 160, 'goleń', 'end')}
      {odnosnik(n[3].x, n[3].y, 160, 200, 'stopa', 'end')}
      <Tekst x={320} y={292}>
        3 części, 6 odnóży, wszystkie z tułowia
      </Tekst>
    </svg>
  );
}

function LupaISkala() {
  const r = RZEDY.chrzaszcz;
  return (
    <svg viewBox="0 0 640 290" role="img" aria-labelledby="sch-lupa-skala-t" className="sch--papier">
      <title id="sch-lupa-skala-t">
        Chrząszcz długości 12 milimetrów na szpilce, obok lupa, a po prawej ten sam chrząszcz narysowany w skali 5:1 z podziałką 5 milimetrów i zapisem skali.
      </title>
      <rect x={40} y={160} width={140} height={90} fill="#efe4cc" stroke="#c9c2b2" />
      <path d="M110,150 L110,200" stroke="#7d786c" strokeWidth={1} />
      <circle cx={110} cy={148} r={3} fill="#b3471f" />
      <Owad r={r} x={110} y={186} L={24} />
      <circle cx={170} cy={130} r={40} fill="#e8f0f2" fillOpacity={0.5} stroke="#7d786c" strokeWidth={4} />
      <path d="M198,158 L232,192" stroke="#6b5530" strokeWidth={9} strokeLinecap="round" />
      <Tekst x={110} y={272}>
        okaz: 12 mm
      </Tekst>
      <path d="M260,145 l40,0 l-8,-6 m8,6 l-8,6" stroke="#7d786c" fill="none" />
      <Owad r={r} x={460} y={78} L={170} />
      <path d="M560,250 L560,210" stroke={TUSZ} strokeWidth={2} />
      <path d="M554,250 L566,250 M554,210 L566,210" stroke={TUSZ} strokeWidth={1.4} />
      <Tekst x={590} y={234} kotwica="start">
        5 mm
      </Tekst>
      <Tekst x={460} y={278} klasa="sch__tekst--akcent">
        rysunek w skali 5:1
      </Tekst>
    </svg>
  );
}

function KropkiKroki() {
  const ton = tonKopuly(135);
  const kroki = ['kontur cienkopisem', 'najciemniej gęsto', 'półtony rzadziej', 'blask zostaje pusty'];
  return (
    <svg viewBox="0 0 640 280" role="img" aria-labelledby="sch-kropki-kroki-t" className="sch--papier">
      <title id="sch-kropki-kroki-t">
        Puentylizm w czterech krokach na pokrywie chrząszcza: najpierw kontur, potem gęste kropki w najciemniejszym cieniu, potem rzadsze w półtonach, a blask
        zostaje czystym papierem.
      </title>
      {kroki.map((k, i) => {
        const cx = 85 + i * 160;
        return (
          <g key={k}>
            <ellipse cx={cx} cy={120} rx={56} ry={86} fill="none" stroke={TUSZ} strokeWidth={1} />
            {i >= 1 && <Kropki cx={cx} cy={120} rx={54} ry={84} ton={(u, v) => (ton(u, v) > 0.62 ? 1 : 0)} proby={3000} odstep={2.6} ziarno={3} />}
            {i >= 2 && <Kropki cx={cx} cy={120} rx={54} ry={84} ton={(u, v) => (ton(u, v) > 0.25 && ton(u, v) <= 0.62 ? ton(u, v) * 0.7 : 0)} proby={3000} odstep={3.6} ziarno={5} />}
            {i >= 3 && <Kropki cx={cx} cy={120} rx={54} ry={84} ton={(u, v) => (ton(u, v) > 0.08 && ton(u, v) <= 0.25 ? 0.25 : 0)} proby={2500} odstep={5} ziarno={7} />}
            <Tekst x={cx} y={236} klasa="sch__tekst--duzy">
              {String(i + 1)}
            </Tekst>
            <Tekst x={cx} y={258}>
              {k}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function PolyskPancerza() {
  return (
    <svg viewBox="0 0 640 280" role="img" aria-labelledby="sch-polysk-t" className="sch--papier">
      <title id="sch-polysk-t">
        Połysk pancerza grafitem w trzech wersjach: matowy z łagodnym przejściem, lśniący z ostrym białym blaskiem i ciemnym rdzeniem obok, oraz lśniący z
        odbitym światłem przy dolnym brzegu, które oddziela pancerz od cienia.
      </title>
      <defs>
        <radialGradient id="sch-mat" cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#d9d5cc" />
          <stop offset="1" stopColor="#5f5a52" />
        </radialGradient>
        <radialGradient id="sch-lsk" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.12" stopColor="#ffffff" />
          <stop offset="0.16" stopColor="#4a463f" />
          <stop offset="0.7" stopColor="#24211d" />
          <stop offset="1" stopColor="#3a3630" />
        </radialGradient>
      </defs>
      {[0, 1, 2].map((i) => {
        const cx = 110 + i * 210;
        return (
          <g key={i}>
            <ellipse cx={cx + 10} cy={214} rx={70} ry={12} fill="#b9b2a2" opacity={0.6} />
            <ellipse cx={cx} cy={130} rx={64} ry={84} fill={i === 0 ? 'url(#sch-mat)' : 'url(#sch-lsk)'} stroke={TUSZ} />
            {i === 2 && <path d={`M${cx - 52},${170} Q${cx},${222} ${cx + 52},${170}`} fill="none" stroke="#8d877c" strokeWidth={6} opacity={0.9} />}
            <Tekst x={cx} y={250} klasa="sch__tekst--duzy">
              {['matowy', 'lśniący', 'z odbitym światłem'][i]}
            </Tekst>
            <Tekst x={cx} y={270}>
              {['łagodne przejście', 'ostry blask, ciemny rdzeń', 'jasny pas przy cieniu'][i]}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function PracaChrzaszcz() {
  const r = RZEDY.chrzaszcz;
  const o = owad(r, 230, 78, 196);
  const ton = tonKopuly(135);
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-praca-chrzaszcz-t" className="sch--papier">
      <title id="sch-praca-chrzaszcz-t">
        Chrząszcz w puentylizmie: kontur i odnóża cienkopisem, pokrywy i przedplecze wycieniowane samymi kropkami, gęsto w cieniu, rzadko w półtonach, blask
        pusty. Obok podziałka i podpis.
      </title>
      <Owad r={r} x={230} y={78} L={196} kolor={false} />
      {o.czesci.map((c, i) => (
        <Kropki key={c.nazwa} cx={c.cx} cy={c.cy} rx={c.rx - 1.5} ry={c.ry - 1.5} ton={(u, v) => Math.min(1, ton(u, v) * 1.35)} proby={c.nazwa === 'odwlok' ? 40000 : 12000} odstep={2.3} r={0.75} ziarno={i + 2} />
      ))}
      <path d={`M230,${z(o.czesci[2].cy - o.czesci[2].ry)} L230,${z(o.czesci[2].cy + o.czesci[2].ry)}`} stroke={TUSZ} strokeWidth={1} />
      <path d="M440,250 L540,250" stroke={TUSZ} strokeWidth={2} />
      <path d="M440,244 L440,256 M540,244 L540,256 M490,247 L490,253" stroke={TUSZ} strokeWidth={1.2} />
      <Tekst x={490} y={274}>
        5 mm
      </Tekst>
      <text x={490} y={120} textAnchor="middle" className="sch__tekst sch__tekst--kursywa">
        Carabus nemoralis
      </text>
      <Tekst x={490} y={142}>
        biegacz gajowy, 5:1
      </Tekst>
    </svg>
  );
}

export const schematyOwady: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'trzy-czesci': { rysunek: TrzyCzesci, podpis: 'Owad to trzy części i sześć odnóży. Wszystkie odnóża wyrastają z tułowia.' },
  'lupa-i-skala': { rysunek: LupaISkala, podpis: 'Mały okaz, duży rysunek: zawsze z podziałką i zapisem skali.' },
  'kropki-kroki': { rysunek: KropkiKroki, podpis: 'Puentylizm: ton robi gęstość kropek, nie ich wielkość.' },
  'polysk-pancerza': { rysunek: PolyskPancerza, podpis: 'Lśniący pancerz ma ostry blask i ciemny rdzeń tuż obok.' },
  'praca-chrzaszcz': { rysunek: PracaChrzaszcz, podpis: 'Chrząszcz w puentylizmie: to jest praca tego modułu.' },
};
