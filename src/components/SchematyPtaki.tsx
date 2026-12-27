import type { ReactNode } from 'react';
import { GATUNKI, pioro, skrzydlo, szkieletSkrzydla, uklad, type Gatunek, type Pioro } from '@/lib/ptaki';
import { Tekst } from './rysunek';

/**
 * Drawings for module B4 (birds), led by the common kestrel: a bird built
 * from ovals, its wing feathers, its head, eye, beak and talons, and the
 * plumage of male and female.
 */

const z = (v: number) => Math.round(v * 10) / 10;

export type Upierzenie = 'samiec' | 'samica' | 'szkic';

const BARWY: Record<Upierzenie, { grzbiet: string; glowa: string; ogon: string; piers: string; lotki: string; kreska: string }> = {
  samiec: { grzbiet: '#b8673a', glowa: '#8c939c', ogon: '#9098a2', piers: '#ecd3a4', lotki: '#3f2c22', kreska: '#3b2a20' },
  samica: { grzbiet: '#a86a40', glowa: '#a8764c', ogon: '#a8764c', piers: '#ead6b0', lotki: '#3f2c22', kreska: '#3b2a20' },
  szkic: { grzbiet: '#fbf8f0', glowa: '#fbf8f0', ogon: '#fbf8f0', piers: '#fbf8f0', lotki: '#fbf8f0', kreska: '#5c574c' },
};
const ZOLTY = '#e8b52a';

type Uklad = ReturnType<typeof uklad>;

/** The folded wing as one leaf-like shape from the shoulder to the tip. */
function sciezkaSkrzydla(u: Uklad, L: number) {
  const { bark, czubek } = u.skrzydlo;
  const dx = czubek.x - bark.x;
  const dy = czubek.y - bark.y;
  const d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d;
  const ny = dx / d;
  const w = L * 0.17;
  const p = (t: number, s: number) => `${z(bark.x + dx * t + nx * s)},${z(bark.y + dy * t + ny * s)}`;
  return `M${p(0, 0)} C${p(0.15, -w)} ${p(0.55, -w * 0.9)} ${p(1, 0)} C${p(0.6, w * 0.7)} ${p(0.2, w * 0.9)} ${p(0, 0)}Z`;
}

/** A whole bird from its construction. `owale` overlays the ovals it was built from. */
export function Ptak({ g, x, y, L, postawa, upierzenie = 'samiec', owale = false, galaz = true }: { g: Gatunek; x: number; y: number; L: number; postawa: number; upierzenie?: Upierzenie; owale?: boolean; galaz?: boolean }) {
  const u = uklad(g, x, y, L, postawa);
  const b = BARWY[upierzenie];
  const sowa = g.szlara;
  const grzbiet = sowa && upierzenie !== 'szkic' ? '#d9a95e' : b.grzbiet;
  const glowaKolor = sowa && upierzenie !== 'szkic' ? '#d9a95e' : b.glowa;
  const t = u.tulow;
  const r = u.glowa.r;
  const kier = u.dziob.x >= u.glowa.cx ? 1 : -1;
  const oko = { x: z(u.glowa.cx + kier * r * 0.32), y: z(u.glowa.cy - r * 0.05) };
  const ksztalty = (wypelnij: boolean) => (
    <g>
      <path d={`M${u.ogon.map((q) => `${q.x},${q.y}`).join(' L')}Z`} fill={wypelnij ? b.ogon : 'none'} />
      <ellipse cx={t.cx} cy={t.cy} rx={t.rx} ry={t.ry} transform={`rotate(${t.kat} ${t.cx} ${t.cy})`} fill={wypelnij ? b.piers : 'none'} />
      <circle cx={u.glowa.cx} cy={u.glowa.cy} r={r} fill={wypelnij ? glowaKolor : 'none'} />
      <path d={sciezkaSkrzydla(u, L)} fill={wypelnij ? grzbiet : 'none'} />
    </g>
  );
  const stopy = u.stopy;
  return (
    <g>
      {galaz && stopy && <path d={`M${z(stopy.x - L * 0.9)},${z(stopy.y + 3)} C${z(stopy.x - L * 0.3)},${z(stopy.y - 2)} ${z(stopy.x + L * 0.4)},${z(stopy.y + 4)} ${z(stopy.x + L)},${z(stopy.y)}`} stroke="#6b5530" strokeWidth={z(Math.max(3, L * 0.08))} fill="none" strokeLinecap="round" />}
      {stopy &&
        [-1, 1].map((k) => {
          const od = { x: z(t.cx + k * L * 0.06), y: z(t.cy + L * 0.22) };
          const do_ = { x: z(stopy.x + k * L * 0.06), y: stopy.y };
          return (
            <g key={k}>
              <path d={`M${od.x},${od.y} L${do_.x},${do_.y}`} stroke={upierzenie === 'szkic' ? b.kreska : ZOLTY} strokeWidth={z(Math.max(1.6, L * 0.045))} strokeLinecap="round" />
              <path d={`M${do_.x},${do_.y} l${z(kier * L * 0.1)},${z(L * 0.02)} M${do_.x},${do_.y} l${z(-kier * L * 0.06)},${z(L * 0.03)}`} stroke={b.kreska} strokeWidth={1.2} strokeLinecap="round" />
            </g>
          );
        })}
      {/* one outline for the whole silhouette: a thick pass under the fills */}
      <g stroke={b.kreska} strokeWidth={2} fill={b.kreska}>
        {ksztalty(true)}
      </g>
      <g stroke="none">{ksztalty(true)}</g>
      {upierzenie !== 'szkic' && (
        <g>
          {/* breast streaks and back spots */}
          {[0.1, 0.25, 0.4].flatMap((dy, i) =>
            [-0.12, 0.04, 0.2].map((dx, j) => (
              <ellipse key={`${i}${j}`} cx={z(t.cx + kier * L * (dx + 0.1) + i * 0)} cy={z(t.cy - L * 0.08 + L * dy)} rx={z(L * 0.012)} ry={z(L * 0.03)} fill={b.kreska} opacity={0.55} />
            )),
          )}
          {[0.2, 0.4, 0.6, 0.8].map((k) => {
            const { bark, czubek } = u.skrzydlo;
            return <path key={k} d={`M${z(bark.x + (czubek.x - bark.x) * k - 2)},${z(bark.y + (czubek.y - bark.y) * k)} l3,-2`} stroke={b.kreska} strokeWidth={1.6} strokeLinecap="round" />;
          })}
          <path d={`M${z(u.skrzydlo.czubek.x + (u.skrzydlo.bark.x - u.skrzydlo.czubek.x) * 0.3)},${z(u.skrzydlo.czubek.y + (u.skrzydlo.bark.y - u.skrzydlo.czubek.y) * 0.3)} L${u.skrzydlo.czubek.x},${u.skrzydlo.czubek.y}`} stroke={b.lotki} strokeWidth={z(L * 0.08)} strokeLinecap="round" />
          {!sowa && (
            <path d={`M${z(u.ogon[1].x + (u.ogon[0].x - u.ogon[1].x) * 0.12)},${z(u.ogon[1].y + (u.ogon[0].y - u.ogon[1].y) * 0.12)} L${z(u.ogon[2].x + (u.ogon[3].x - u.ogon[2].x) * 0.12)},${z(u.ogon[2].y + (u.ogon[3].y - u.ogon[2].y) * 0.12)}`} stroke="#2b2420" strokeWidth={z(L * 0.05)} />
          )}
        </g>
      )}
      {sowa && <path d={`M${z(u.glowa.cx - r * 0.75)},${z(u.glowa.cy - r * 0.5)} C${z(u.glowa.cx - r * 0.3)},${z(u.glowa.cy - r * 0.25)} ${z(u.glowa.cx + r * 0.3)},${z(u.glowa.cy - r * 0.25)} ${z(u.glowa.cx + r * 0.75)},${z(u.glowa.cy - r * 0.5)} C${z(u.glowa.cx + r * 0.85)},${z(u.glowa.cy + r * 0.4)} ${z(u.glowa.cx + r * 0.2)},${z(u.glowa.cy + r * 0.85)} ${u.glowa.cx},${z(u.glowa.cy + r * 0.9)} C${z(u.glowa.cx - r * 0.2)},${z(u.glowa.cy + r * 0.85)} ${z(u.glowa.cx - r * 0.85)},${z(u.glowa.cy + r * 0.4)} ${z(u.glowa.cx - r * 0.75)},${z(u.glowa.cy - r * 0.5)}Z`} fill="#fbf6ea" stroke={b.kreska} strokeWidth={0.8} />}
      {!sowa && upierzenie !== 'szkic' && <path d={`M${oko.x},${z(oko.y + r * 0.2)} q${z(-kier * r * 0.05)},${z(r * 0.45)} ${z(-kier * r * 0.12)},${z(r * 0.6)}`} stroke="#2b2420" strokeWidth={z(r * 0.16)} strokeLinecap="round" fill="none" />}
      {/* beak with its hook */}
      <path d={`M${z(u.glowa.cx + kier * r * 0.8)},${z(u.glowa.cy - r * 0.05)} Q${z(u.dziob.x)},${z(u.dziob.y - r * 0.35)} ${u.dziob.x},${z(u.dziob.y + r * 0.12)} L${z(u.glowa.cx + kier * r * 0.82)},${z(u.glowa.cy + r * 0.4)}Z`} fill={upierzenie === 'szkic' ? 'none' : '#4a5462'} stroke={b.kreska} strokeWidth={0.8} />
      <path d={`M${z(u.glowa.cx + kier * r * 0.72)},${z(u.glowa.cy - r * 0.08)} l${z(kier * r * 0.12)},${z(r * 0.3)}`} stroke={upierzenie === 'szkic' ? b.kreska : ZOLTY} strokeWidth={z(r * 0.18)} strokeLinecap="round" />
      {sowa ? (
        [-1, 1].map((k) => <circle key={k} cx={z(u.glowa.cx + k * r * 0.32)} cy={z(u.glowa.cy)} r={z(r * 0.13)} fill="#1c1a18" />)
      ) : (
        <g>
          <circle cx={oko.x} cy={oko.y} r={z(r * 0.24)} fill={upierzenie === 'szkic' ? 'none' : ZOLTY} stroke={b.kreska} strokeWidth={0.6} />
          <circle cx={oko.x} cy={oko.y} r={z(r * 0.17)} fill="#1c1a18" />
          <circle cx={z(oko.x + r * 0.06)} cy={z(oko.y - r * 0.07)} r={z(r * 0.055)} fill="#ffffff" />
        </g>
      )}
      {owale && (
        <g>
          <ellipse cx={t.cx} cy={t.cy} rx={t.rx} ry={t.ry} transform={`rotate(${t.kat} ${t.cx} ${t.cy})`} fill="none" className="sch__pomoc" />
          <circle cx={u.glowa.cx} cy={u.glowa.cy} r={r} fill="none" className="sch__pomoc" />
          <path d={`M${u.ogon.map((q) => `${q.x},${q.y}`).join(' L')}Z`} fill="none" className="sch__pomoc" />
          <path d={sciezkaSkrzydla(u, L)} fill="none" className="sch__pomoc" />
          <path d={`M${u.glowa.cx},${u.glowa.cy} L${t.cx},${t.cy} L${u.ogonKoniec.x},${u.ogonKoniec.y}`} fill="none" className="sch__pomoc" />
        </g>
      )}
    </g>
  );
}

const KOLOR_GRUPY: Record<Pioro['grupa'], string> = { lotki1: '#3f2c22', lotki2: '#6b4a32', pokrywy: '#b8673a' };

/** A spread or folding wing seen from above, feather by feather. `wyroznij` fades every other group. */
export function Skrzydlo({ x, y, dl, otwarcie, wyroznij }: { x: number; y: number; dl: number; otwarcie: number; wyroznij?: Pioro['grupa'] }) {
  const piora = skrzydlo(x, y, dl, otwarcie);
  const s = szkieletSkrzydla(x, y, dl, otwarcie);
  const przygas = (g: Pioro['grupa']) => (wyroznij && wyroznij !== g ? 0.25 : 1);
  const wzdluz = (p: Pioro, k: number) => {
    const a = (p.kat * Math.PI) / 180;
    return { x: z(p.x + Math.cos(a) * p.dl * k), y: z(p.y + Math.sin(a) * p.dl * k) };
  };
  const lotka = (p: Pioro, i: number, kolor: string) => {
    const f = pioro(p.x, p.y, p.kat, p.dl, p.szer, p.grupa === 'pokrywy' ? 0.15 : 0.4, p.wciecie ?? 0);
    return (
      <g key={i}>
        <path d={f.d} fill={kolor} stroke="#2b2420" strokeWidth={0.6} strokeLinejoin="round" />
        <path d={f.stosina} stroke={p.grupa === 'pokrywy' ? '#5a2f18' : '#d9c9ad'} strokeWidth={0.5} opacity={0.75} />
      </g>
    );
  };
  const lotki1 = piora.filter((p) => p.grupa === 'lotki1');
  const lotki2 = piora.filter((p) => p.grupa === 'lotki2');
  const pokrywy = piora.filter((p) => p.grupa === 'pokrywy');
  const wieksze = pokrywy.filter((p) => p.rzad === 'wieksze');
  const srednie = pokrywy.filter((p) => p.rzad === 'srednie');
  const skrzydelko = pokrywy.filter((p) => p.rzad === 'skrzydelko');
  // the primary coverts are the first ten greater coverts; in a kestrel they are dark like the primaries
  const nadLotkami1 = (p: Pioro) => wieksze.indexOf(p) < 10;
  // the lesser coverts: one band from the leading edge back over the bases of the median row
  // the lesser coverts: a rufous band from the leading edge (shoulder to wrist) back over the median row
  const tyl = srednie.map((p) => wzdluz(p, 0.4));
  const pas = [s.krawedz[0], s.krawedz[1], ...tyl];
  // on the hand the leading edge is dark, down to the middle of the primary coverts
  const dlon = [s.krawedz[1], s.krawedz[2], s.krawedz[3], ...wieksze.slice(0, 10).map((p) => wzdluz(p, 0.2))];
  // rows of small scales inside the band, between its back edge and the leading edge
  const [a0, a1] = [s.krawedz[0], s.krawedz[1]];
  const naKrawedzi = (q: { x: number; y: number }) => {
    const dx = a1.x - a0.x;
    const dy = a1.y - a0.y;
    const t = Math.max(0, Math.min(1, ((q.x - a0.x) * dx + (q.y - a0.y) * dy) / (dx * dx + dy * dy)));
    return { x: a0.x + dx * t, y: a0.y + dy * t };
  };
  const luski = [0.3, 0.6].map((k) =>
    tyl.map((q) => {
      const e = naKrawedzi(q);
      return { x: z(q.x + (e.x - q.x) * k), y: z(q.y + (e.y - q.y) * k) };
    }),
  );
  return (
    <g>
      <g opacity={przygas('lotki1')}>{lotki1.map((p, i) => lotka(p, i, KOLOR_GRUPY.lotki1))}</g>
      <g opacity={przygas('lotki2')}>
        {lotki2.map((p, i) => lotka(p, i, i < 12 ? KOLOR_GRUPY.lotki2 : '#8a5a38'))}
      </g>
      <g opacity={przygas('pokrywy')}>
        {wieksze.map((p, i) => lotka(p, i, nadLotkami1(p) ? '#4a3426' : KOLOR_GRUPY.pokrywy))}
        {srednie.map((p, i) => lotka(p, i + 100, KOLOR_GRUPY.pokrywy))}
        {/* kestrel coverts carry a dark arrowhead near the tip */}
        {[...wieksze.filter((p) => !nadLotkami1(p)), ...srednie].map((p, i) => {
          const a = wzdluz(p, p.rzad === 'srednie' ? 0.66 : 0.7);
          const b = wzdluz(p, p.rzad === 'srednie' ? 0.8 : 0.78);
          return <path key={i} d={`M${a.x},${a.y} L${b.x},${b.y}`} stroke="#2b2420" strokeWidth={z(p.szer * (p.rzad === 'srednie' ? 0.26 : 0.5))} strokeLinecap={p.rzad === 'srednie' ? 'round' : 'butt'} opacity={0.85} />;
        })}
        <path d={`M${pas.map((q) => `${q.x},${q.y}`).join(' L')}Z`} fill={KOLOR_GRUPY.pokrywy} stroke="#2b2420" strokeWidth={0.8} strokeLinejoin="round" />
        <path d={`M${dlon.map((q) => `${q.x},${q.y}`).join(' L')}Z`} fill="#4a3426" stroke="#2b2420" strokeWidth={0.8} strokeLinejoin="round" />
        {[tyl, ...luski].map((rzad, r) =>
          rzad.slice(0, -1).map((k, i) => {
            const n = rzad[i + 1];
            const sr = { x: z((k.x + n.x) / 2), y: z((k.y + n.y) / 2) };
            return (
              <g key={`${r}${i}`}>
                <path d={`M${k.x},${k.y} Q${sr.x},${z(sr.y + dl * 0.01)} ${n.x},${n.y}`} fill="none" stroke="#7a3f22" strokeWidth={0.7} />
                {r > 0 && <circle cx={sr.x} cy={z(sr.y - dl * 0.003)} r={z(dl * 0.0035)} fill="#2b2420" />}
              </g>
            );
          }),
        )}
        {skrzydelko.map((p, i) => lotka(p, i + 200, '#4a3426'))}
      </g>
    </g>
  );
}

function PtakZOwali() {
  const g = GATUNKI.pustulka;
  const kroki = ['dwa owale', 'ogon i skrzydło', 'sylwetka', 'kolor i wzór'];
  return (
    <svg viewBox="0 0 640 290" role="img" aria-labelledby="sch-ptak-z-owali-t" className="sch--papier">
      <title id="sch-ptak-z-owali-t">
        Pustułka w czterech krokach: najpierw owal tułowia i koło głowy na osi, potem ogon i złożone skrzydło, potem jedna sylwetka z dziobem, okiem i nogami,
        na końcu kolor i wzór piór.
      </title>
      {[0, 1, 2, 3].map((i) => {
        const x = 70 + i * 160;
        const u = uklad(g, x, 120, 70, 62);
        return (
          <g key={i}>
            {i === 0 && (
              <g>
                <ellipse cx={u.tulow.cx} cy={u.tulow.cy} rx={u.tulow.rx} ry={u.tulow.ry} transform={`rotate(${u.tulow.kat} ${u.tulow.cx} ${u.tulow.cy})`} fill="none" stroke="#5c574c" strokeWidth={1} />
                <circle cx={u.glowa.cx} cy={u.glowa.cy} r={u.glowa.r} fill="none" stroke="#5c574c" strokeWidth={1} />
                <path d={`M${u.glowa.cx},${u.glowa.cy} L${u.tulow.cx},${u.tulow.cy} L${u.ogonKoniec.x},${u.ogonKoniec.y}`} className="sch__pomoc" />
              </g>
            )}
            {i === 1 && <Ptak g={g} x={x} y={120} L={70} postawa={62} upierzenie="szkic" owale galaz={false} />}
            {i === 2 && <Ptak g={g} x={x} y={120} L={70} postawa={62} upierzenie="szkic" />}
            {i === 3 && <Ptak g={g} x={x} y={120} L={70} postawa={62} />}
            <Tekst x={x} y={262} klasa="sch__tekst--duzy">
              {String(i + 1)}
            </Tekst>
            <Tekst x={x} y={282}>
              {kroki[i]}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function PioroBudowa() {
  const f = pioro(60, 150, -8, 360, 70, 0.45);
  const odnosnik = (x1: number, y1: number, x2: number, y2: number, t: string) => (
    <g>
      <path d={`M${x1},${y1} L${x2},${y2}`} className="sch__pomoc" />
      <Tekst x={x2} y={y2 < y1 ? y2 - 6 : y2 + 14}>
        {t}
      </Tekst>
    </g>
  );
  return (
    <svg viewBox="0 0 640 290" role="img" aria-labelledby="sch-pioro-t" className="sch--papier">
      <title id="sch-pioro-t">
        Budowa lotki: dutka i puch u nasady, stosina biegnąca przez całe pióro, wąska chorągiewka zewnętrzna i szeroka wewnętrzna, a w powiększeniu promienie
        z haczykami, które spinają chorągiewkę jak zamek błyskawiczny.
      </title>
      <path d={f.d} fill="#6b4a32" stroke="#2b2420" strokeWidth={0.8} />
      {Array.from({ length: 22 }, (_, i) => {
        const t = 0.12 + i * 0.038;
        const x = 60 + Math.cos(-0.14) * 360 * t;
        const y = 150 + Math.sin(-0.14) * 360 * t;
        return <path key={i} d={`M${z(x)},${z(y)} l${z(16 - i * 0.4)},${z(26 - i * 0.6)} M${z(x)},${z(y)} l${z(14 - i * 0.4)},${z(-14 + i * 0.3)}`} stroke="#4a3322" strokeWidth={0.5} />;
      })}
      <path d={f.stosina} stroke="#efe4cf" strokeWidth={2} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${62 + i * 4},150 c-6,${-8 - i * 2} -14,${-6 - i} -18,${-14 - i * 2}`} stroke="#c9b597" strokeWidth={0.8} fill="none" />
      ))}
      {odnosnik(70, 150, 70, 230, 'dutka i puch')}
      {odnosnik(250, 126, 250, 60, 'stosina')}
      {odnosnik(330, 108, 380, 50, 'chorągiewka zewnętrzna, wąska')}
      {odnosnik(300, 140, 300, 240, 'chorągiewka wewnętrzna, szeroka')}
      <circle cx={560} cy={190} r={62} fill="#ffffff" stroke="#9c978c" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <path d={`M${510},${150 + i * 16} L${610},${162 + i * 16}`} stroke="#6b4a32" strokeWidth={1.6} />
          {Array.from({ length: 8 }, (_, k) => (
            <path key={k} d={`M${520 + k * 11},${152 + i * 16 + k * 1.3} l4,6`} stroke="#6b4a32" strokeWidth={0.6} />
          ))}
        </g>
      ))}
      <path d="M440,140 L506,168" className="sch__pomoc" />
      <Tekst x={560} y={274}>
        promienie z haczykami
      </Tekst>
    </svg>
  );
}

function GlowaIStopa() {
  const cx = 150;
  const cy = 140;
  const r = 80;
  return (
    <svg viewBox="0 0 640 290" role="img" aria-labelledby="sch-glowa-stopa-t" className="sch--papier">
      <title id="sch-glowa-stopa-t">
        Głowa pustułki: oko leży w górnej połowie głowy, nad nim wał brwiowy, który robi drapieżne spojrzenie, pod okiem ciemny wąs, dziób zakrzywiony w hak
        z ząbkiem, u nasady żółta woskówka. Obok stopa: trzy palce do przodu, jeden do tyłu, każdy z ostrym czarnym szponem.
      </title>
      <circle cx={cx} cy={cy} r={r} fill="#8c939c" stroke="#3b2a20" strokeWidth={1.2} />
      <path d={`M${cx - r},${cy + 20} C${cx - r + 10},${cy + r + 10} ${cx + r - 10},${cy + r + 10} ${cx + r},${cy + 20}`} fill="#ecd3a4" stroke="#3b2a20" strokeWidth={1.2} />
      <path d={`M${cx + 18},${cy + 14} q-6,40 -18,58`} stroke="#2b2420" strokeWidth={12} strokeLinecap="round" fill="none" />
      <circle cx={cx + 26} cy={cy - 6} r={22} fill="#e8b52a" stroke="#3b2a20" />
      <circle cx={cx + 26} cy={cy - 6} r={16} fill="#1c1a18" />
      <circle cx={cx + 31} cy={cy - 12} r={5} fill="#ffffff" />
      <path d={`M${cx - 4},${cy - 34} C${cx + 16},${cy - 44} ${cx + 44},${cy - 40} ${cx + 56},${cy - 26}`} stroke="#3b2a20" strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d={`M${cx + 64},${cy - 14} Q${cx + 118},${cy - 20} ${cx + 112},${cy + 34} L${cx + 104},${cy + 24} L${cx + 66},${cy + 28}Z`} fill="#4a5462" stroke="#2b2420" strokeWidth={1} />
      <path d={`M${cx + 60},${cy - 16} l10,30`} stroke="#e8b52a" strokeWidth={10} strokeLinecap="round" />
      <path d={`M${cx + 100},${cy + 12} l6,6`} stroke="#d8dde4" strokeWidth={1.4} />
      {[
        [cx - 10, cy - 70, cx - 60, cy - 110, 'wał brwiowy: spojrzenie'],
        [cx + 30, cy - 6, cx + 120, cy - 100, 'oko w górnej połowie'],
        [cx + 108, cy + 16, cx + 150, cy + 70, 'hak i ząbek'],
        [cx + 66, cy - 12, cx + 140, cy - 50, 'woskówka'],
        [cx + 4, cy + 60, cx - 40, cy + 120, 'wąs'],
      ].map(([x1, y1, x2, y2, t]) => (
        <g key={t as string}>
          <path d={`M${x1},${y1} L${x2},${y2}`} className="sch__pomoc" />
          <Tekst x={x2 as number} y={(y2 as number) + ((y2 as number) < (y1 as number) ? -4 : 14)}>
            {t as string}
          </Tekst>
        </g>
      ))}
      <path d="M380,250 C440,244 540,252 620,246" stroke="#6b5530" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M500,120 L500,226" stroke="#e8b52a" strokeWidth={12} strokeLinecap="round" />
      {[
        [-1, 'M500,226 C480,230 460,236 444,240'],
        [0, 'M500,226 C510,232 530,236 546,240'],
        [1, 'M500,226 C520,228 560,232 582,238'],
        [2, 'M500,226 C494,234 492,240 494,244'],
      ].map(([k, d]) => (
        <path key={k as number} d={d as string} stroke="#e8b52a" strokeWidth={8} strokeLinecap="round" fill="none" />
      ))}
      {[
        [444, 240, -1],
        [546, 240, 1],
        [582, 238, 1],
        [494, 244, 0],
      ].map(([x, y, k], i) => (
        <path key={i} d={`M${x},${y} q${(k as number) * 8},4 ${(k as number) * 4},14`} stroke="#1c1a18" strokeWidth={3.4} strokeLinecap="round" fill="none" />
      ))}
      <Tekst x={500} y={100}>
        trzy palce do przodu, jeden do tyłu
      </Tekst>
      <Tekst x={500} y={282}>
        szpony obejmują gałąź
      </Tekst>
    </svg>
  );
}

function SamiecSamica() {
  const g = GATUNKI.pustulka;
  return (
    <svg viewBox="0 0 640 290" role="img" aria-labelledby="sch-samiec-samica-t" className="sch--papier">
      <title id="sch-samiec-samica-t">
        Samiec i samica pustułki na gałęzi: samiec ma szarą głowę i szary ogon z czarną przepaską, samica jest cała rdzawobrązowa, z prążkowanym ogonem.
      </title>
      <Ptak g={g} x={190} y={130} L={110} postawa={64} upierzenie="samiec" />
      <Ptak g={g} x={450} y={130} L={116} postawa={64} upierzenie="samica" />
      <Tekst x={260} y={278} klasa="sch__tekst--duzy">
        samiec
      </Tekst>
      <Tekst x={520} y={278} klasa="sch__tekst--duzy">
        samica
      </Tekst>
    </svg>
  );
}

function PracaPtak() {
  const g = GATUNKI.pustulka;
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-praca-ptak-t" className="sch--papier">
      <title id="sch-praca-ptak-t">
        Plansza ptaka drapieżnego: pustułka na gałęzi w kolorze jako okaz główny, obok rozłożone skrzydło, głowa w powiększeniu i pojedyncza lotka.
      </title>
      <Ptak g={g} x={150} y={140} L={120} postawa={64} />
      <Skrzydlo x={330} y={60} dl={240} otwarcie={1} />
      <circle cx={560} cy={230} r={50} fill="#ffffff" stroke="#9c978c" />
      <g transform="translate(560 230) scale(0.32) translate(-170 -140)">
        <circle cx={150} cy={140} r={80} fill="#8c939c" stroke="#3b2a20" strokeWidth={2} />
        <circle cx={176} cy={134} r={22} fill="#e8b52a" stroke="#3b2a20" />
        <circle cx={176} cy={134} r={16} fill="#1c1a18" />
        <circle cx={181} cy={128} r={5} fill="#ffffff" />
        <path d="M214,126 Q268,120 262,174 L254,164 L216,168Z" fill="#4a5462" />
        <path d="M168,154 q-6,40 -18,58" stroke="#2b2420" strokeWidth={12} strokeLinecap="round" fill="none" />
      </g>
      <path d={pioro(330, 240, -4, 150, 22, 0.45).d} fill="#3f2c22" stroke="#2b2420" strokeWidth={0.6} />
      <path d={pioro(330, 240, -4, 150, 22, 0.45).stosina} stroke="#e9dcc4" strokeWidth={1} />
      <text x={420} y={294} textAnchor="middle" className="sch__tekst sch__tekst--kursywa">
        Falco tinnunculus L.
      </text>
    </svg>
  );
}

export const schematyPtaki: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'ptak-z-owali': { rysunek: PtakZOwali, podpis: 'Każdy ptak zaczyna się od dwóch owali na jednej osi.' },
  'pioro-budowa': { rysunek: PioroBudowa, podpis: 'Lotka: wąska chorągiewka od strony lotu, szeroka od środka.' },
  'glowa-i-stopa': { rysunek: GlowaIStopa, podpis: 'Drapieżne spojrzenie robi wał nad okiem, nie samo oko.' },
  'samiec-samica': { rysunek: SamiecSamica, podpis: 'Ten sam gatunek, dwa upierzenia. Plansza pokazuje oba.' },
  'praca-ptak': { rysunek: PracaPtak, podpis: 'Plansza ptaka drapieżnego: okaz, skrzydło, głowa i lotka.' },
};
