import React from "react";
import { interpolate } from "remotion";
import { clamp, OUT, SUCK } from "./fx";
import { ScrimBox } from "./scrimBox";

export type Rect = { x: number; y: number; w: number; h: number };
export type Orient = "paisagem" | "retrato";
export type Fase = "varredura" | "perda";
export type Ponto = { x: number; y: number };

export const RADAR = {

  varredura: { hz: 0.5, cor: "#4DD0E1", sw: 2, setor: 96, esteira: 70 },

  ponto: { r: 6, quente: "#FFC24B", frio: "#4A5160" },

  scrim: { op: { paisagem: 0.88, retrato: 0.82 }, r: 12 },

  moldura: { cor: "#FFC24B", sw: 3, op: 0.62 },
  alarme: "#E4574C",
  dinheiro: "#3BD07A",
  bolso: "#8E97A3",
} as const;

export const ZONAS: Record<Orient, Rect> = {
  paisagem: { x: 880, y: 620, w: 480, h: 320 },
  retrato: { x: 1600, y: 0, w: 320, h: 460 },
};

export const poseRadar = (zona: Rect, orient: Orient): Rect =>
  orient === "paisagem"
    ? { x: zona.x + 5, y: zona.y + 5, w: zona.w - 10, h: zona.h - 10 }
    : { x: zona.x + 12, y: zona.y + 18, w: zona.w - 24, h: zona.h - 36 };

const rnd = (s: number) => {
  let t = (s + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const campoPontos = (p: Rect, orient: Orient, n: number, seed = 7): Ponto[] => {
  const cols = orient === "paisagem" ? 7 : 4;
  const rows = Math.max(1, Math.ceil(n / cols));
  const padX = orient === "paisagem" ? 40 : 58;
  const padT = orient === "paisagem" ? 34 : 34;
  const usoH = (orient === "paisagem" ? p.h - 70 : p.h - 64) * (orient === "paisagem" ? 1 : 0.64);
  const cw = (p.w - padX * 2) / cols;
  const ch = usoH / rows;
  const out: Ponto[] = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    out.push({
      x: p.x + padX + c * cw + cw / 2 + (rnd(seed + i * 5) - 0.5) * cw * 0.6,
      y: p.y + padT + r * ch + ch / 2 + (rnd(seed + i * 5 + 2) - 0.5) * ch * 0.6,
    });
  }
  return out;
};

export const pivoDe = (p: Rect) => ({ x: p.x + 20, y: p.y + p.h - 20 });
const grau = Math.PI / 180;
const naBorda = (o: { x: number; y: number }, ang: number, R: number) => ({
  x: o.x + Math.cos(ang * grau) * R,
  y: o.y - Math.sin(ang * grau) * R,
});

export const Moldura: React.FC<{ p: Rect; op: number }> = ({ p, op }) => {
  if (op <= 0.005) return null;
  const o = pivoDe(p);
  const R = Math.hypot(p.w, p.h);
  const arcos = [0.32, 0.58, 0.84, 1.06];
  const raios = [0, 24, 48, 72, 96];
  return (
    <g opacity={op}>
      <rect
        x={p.x + 1} y={p.y + 1} width={p.w - 2} height={p.h - 2} rx={RADAR.scrim.r}
        fill="none" stroke={RADAR.moldura.cor} strokeWidth={RADAR.moldura.sw}
        opacity={RADAR.moldura.op}
      />
      {arcos.map((k, i) => (
        <circle key={`a${i}`} cx={o.x} cy={o.y} r={R * k} fill="none"
          stroke={RADAR.varredura.cor} strokeWidth={3.1} opacity={0.54} />
      ))}
      {raios.map((a, i) => {
        const e = naBorda(o, a, R * 1.1);
        return (
          <line key={`r${i}`} x1={o.x} y1={o.y} x2={e.x} y2={e.y}
            stroke={RADAR.varredura.cor} strokeWidth={2.8} opacity={0.48} />
        );
      })}
    </g>
  );
};

export const Varredor: React.FC<{ p: Rect; ang: number; op: number; vel: number; aceso: number }> = ({
  p, ang, op, vel, aceso,
}) => {
  if (op <= 0.005) return null;
  const o = pivoDe(p);
  const R = Math.hypot(p.w, p.h) * 1.15;
  const N = 12;
  const passo = RADAR.varredura.esteira / N;
  const ponta = naBorda(o, ang, R);
  return (
    <g opacity={op}>
      <g style={{ filter: `blur(${Math.min(3.2, vel * 0.18)}px)` }}>
        {Array.from({ length: N }, (_, i) => {
          const a0 = ang - (i + 1) * passo;
          const a1 = ang - i * passo;
          const q0 = naBorda(o, a0, R);
          const q1 = naBorda(o, a1, R);
          return (
            <path key={i} d={`M ${o.x} ${o.y} L ${q1.x} ${q1.y} L ${q0.x} ${q0.y} Z`}
              fill={RADAR.varredura.cor} opacity={0.46 * (1 - i / N) ** 1.5} />
          );
        })}
      </g>
      <line x1={o.x} y1={o.y} x2={ponta.x} y2={ponta.y}
        stroke={RADAR.varredura.cor} strokeWidth={RADAR.varredura.sw} opacity={0.95} />
      <circle cx={o.x} cy={o.y} r={13} fill="none" stroke={RADAR.varredura.cor}
        strokeWidth={3} opacity={0.5 + 0.5 * aceso} />
      <circle cx={o.x} cy={o.y} r={5.5} fill={RADAR.varredura.cor} opacity={0.35 + 0.65 * aceso} />
    </g>
  );
};

export const PontoRadar: React.FC<{
  x: number; y: number; r: number; t: number; op: number; lido?: number; anel?: number;
}> = ({ x, y, r, t, op, lido = 0, anel = 0 }) => {
  if (op <= 0.005 || r <= 0.2) return null;
  const cor = t > 0.5 ? RADAR.ponto.quente : RADAR.ponto.frio;
  const q = c01(t);
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r * 2.0} fill={cor} opacity={(0.16 + 0.22 * q) * (1 + lido)} />
      <circle cx={x} cy={y} r={r} fill={cor} opacity={0.55 + 0.45 * q} />
      {q < 0.5 ? (
        <circle cx={x} cy={y} r={r + 1.4} fill="none" stroke="#7C8798" strokeWidth={1.6} opacity={0.85 * (1 - q * 2)} />
      ) : null}
      {lido > 0.01 ? (
        <circle cx={x} cy={y} r={r + 5} fill="none" stroke={RADAR.varredura.cor}
          strokeWidth={2} opacity={lido} />
      ) : null}
      {anel > 0.01 ? (
        <circle cx={x} cy={y} r={r + 6 + 4 * (1 - anel)} fill="none" stroke={RADAR.alarme}
          strokeWidth={2} opacity={anel} />
      ) : null}
    </g>
  );
};

export const friosDe = (n: number, q: number): number[] =>
  Array.from({ length: n }, (_, i) => i)
    .sort((a, b) => rnd(a * 13 + 3) - rnd(b * 13 + 3))
    .slice(0, q)
    .sort((a, b) => a - b);

const FaseVarredura: React.FC<{ p: Rect; pontos: Ponto[]; f: number; imp: number }> = ({
  p, pontos, f, imp,
}) => {
  const F = { campo: imp - 8, volta: imp + 19, esfria: imp + 51, pico: imp + 74, suga: imp + 97 };
  const SET = RADAR.varredura.setor;
  const passoLento = (SET * RADAR.varredura.hz * 2) / 60;
  const ang =
    f <= imp
      ? 0
      : f < F.volta
        ? interpolate(f, [imp, F.volta], [0, SET], { ...clamp, easing: OUT })
        : ((f - F.volta) * passoLento) % SET;
  const vel = f < F.volta ? SET / (F.volta - imp) : passoLento;
  const braco = c01((f - (imp - 4)) / 4);
  const aceso = c01((f - F.volta) / 6);
  const flash = interpolate(f - F.pico, [-1, 0, 1, 6], [0, 0.5, 0.32, 0], clamp);

  const frios = friosDe(pontos.length, 9);
  const colX = p.x + p.w - 136;
  const colW = 108;
  const fichaH = 8;
  const base = p.y + p.h - 34;
  const slotY = (k: number) => base - k * (fichaH + 3);
  const o = pivoDe(p);

  return (
    <>
      <Varredor p={p} ang={ang} op={braco} vel={vel} aceso={aceso} />
      {pontos.map((pt, i) => {
        const nasce = c01((f - (F.campo + i)) / 6);
        if (nasce <= 0.01) return null;
        const k = frios.indexOf(i);
        const frio = k >= 0 ? c01((f - (F.esfria + k * 2)) / 12) : 0;
        const t = 1 - frio;
        const r = (7 - 3 * frio) * (0.5 + 0.5 * nasce);
        const anel = k >= 0 ? interpolate(f - F.pico, [-3, 0, 12], [0, 1, 0.62], clamp) : 0;

        const aP = (Math.atan2(o.y - pt.y, pt.x - o.x) / grau + 360) % 360;
        const d = Math.abs((((ang % 360) - aP + 540) % 360) - 180);
        const lido = braco > 0.5 ? c01(1 - d / 5) : 0;

        const sug = k >= 0 ? c01((f - (F.suga + k * 2)) / 18) : 0;
        const sp = sug <= 0 ? 0 : interpolate(sug, [0, 1], [0, 1], { ...clamp, easing: SUCK });
        if (sp >= 1) return null;
        const alvoX = colX + colW / 2;
        const alvoY = slotY(k) - fichaH / 2;
        const x = pt.x + (alvoX - pt.x) * sp;
        const y = pt.y + 6 * frio + (alvoY - (pt.y + 6)) * sp;
        return (
          <g key={i} style={sp > 0.05 ? { filter: `blur(${Math.min(3, sp * 3.4)}px)` } : undefined}>
            <PontoRadar x={x} y={y} r={r * (1 - 0.45 * sp)} t={t} op={nasce} lido={lido} anel={anel} />
          </g>
        );
      })}
      {frios.map((_, k) => {
        const cheia = c01((f - (F.suga + k * 2 + 18)) / 4);
        if (cheia <= 0.01) return null;
        return (
          <g key={`fi${k}`} opacity={cheia}>
            <rect x={colX} y={slotY(k) - fichaH} width={colW} height={fichaH} rx={3}
              fill={RADAR.alarme} opacity={0.9} />
            <rect x={colX} y={slotY(k) - fichaH} width={colW * 0.26} height={fichaH} rx={3}
              fill={RADAR.ponto.quente} opacity={0.85} />
          </g>
        );
      })}
      {flash > 0.01 ? (
        <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={RADAR.varredura.cor} opacity={flash * 0.14} />
      ) : null}
    </>
  );
};

const FasePerda: React.FC<{ p: Rect; f: number; imp: number; durF: number }> = ({ p, f, imp, durF }) => {
  const G = {
    campo: imp - 11,
    cascata: imp + 35,
    comprime: imp + 58,
    bolsoF: imp + 176,
    moedas: imp + 185,
    pisca: imp + 204,
  };
  const vazas = [104, 116, 122, 132, 151, 154, 167].map((d) => imp + d);
  const estouram = [0, 3, 5, 9];

  const campoA = campoPontos(p, "retrato", 14, 7);
  const campoB = campoPontos(p, "retrato", 12, 31).map((q) => ({ x: q.x, y: q.y + 34 }));
  const extras = Math.max(0, Math.floor((f - G.comprime) / 8) + 1);
  const nExtra = Math.min(extras, Math.floor((durF - 12 - G.comprime) / 8) + 1);

  type Item = { x: number; y: number; nasce: number; estoura: boolean };
  const itens: Item[] = [
    ...campoA.map((q, i) => ({ x: q.x, y: q.y, nasce: G.campo + i * 0.8, estoura: estouram.includes(i) })),
    ...campoB.map((q, i) => ({ x: q.x, y: q.y, nasce: G.cascata + i * 2, estoura: false })),
    ...Array.from({ length: Math.max(0, nExtra) }, (_, j) => ({
      x: p.x + 44 + rnd(j * 17 + 5) * (p.w - 150),
      y: p.y + 60 + rnd(j * 17 + 9) * 90,
      nasce: G.comprime + j * 8,
      estoura: false,
    })),
  ];

  const pBase = p.y + p.h - 52;
  const slot = (m: number) => {
    const fila = Math.floor(m / 4);
    return {
      x: p.x + 54 + (m % 4) * 28 + (fila % 2 ? 14 : 0),
      y: pBase - fila * 19,
    };
  };

  const bx = p.x + 218;
  const by = p.y + p.h - 128;
  const bolsoP = c01((f - G.bolsoF) / 4);
  const piscaB = interpolate(f - G.pisca, [-1, 0, 2, 4], [0, 1, 1, 0], clamp);
  const L = 190;

  return (
    <>
      {itens.map((it, m) => {
        const nasce = c01((f - it.nasce) / 6);
        if (nasce <= 0.01) return null;

        const ex = it.estoura ? c01((f - imp) / 3) : 0;
        const s = slot(m);
        const comp =
          it.nasce >= G.comprime
            ? c01((f - (it.nasce + 5)) / 20)
            : c01((f - G.comprime) / 14);
        const cp = interpolate(comp, [0, 1], [0, 1], { ...clamp, easing: SUCK });

        const entra = interpolate(nasce, [0, 1], [-46, 0], { ...clamp, easing: SUCK });
        const baseX = it.x + (s.x - it.x) * cp;
        const baseY = it.y + entra + (s.y - (it.y + entra)) * cp;

        const kv = m < vazas.length ? m : -1;
        const vaz = kv >= 0 ? c01((f - vazas[kv]) / 14) : 0;
        const vp = vaz <= 0 ? 0 : interpolate(vaz, [0, 1], [0, 1], { ...clamp, easing: SUCK });
        const y = baseY + vp * (p.y + p.h + 16 - baseY);
        const op = nasce * (1 - ex) * (1 - c01((vp - 0.55) / 0.45));
        if (op <= 0.01) return null;
        const r = 12.2 * (0.55 + 0.45 * nasce) * (1 + 0.6 * ex);
        return (
          <g key={m}>
            {vp > 0.04 ? (
              <line x1={baseX} y1={y - 26} x2={baseX} y2={y} stroke={RADAR.ponto.quente}
                strokeWidth={2.4} opacity={op * 0.5} strokeLinecap="round" />
            ) : null}
            <PontoRadar x={baseX} y={y} r={r} t={1} op={op} />
          </g>
        );
      })}
      {estouram.map((i) => {
        const on = c01((f - (imp + 3)) / 5);
        if (on <= 0.01) return null;
        const comp = interpolate(c01((f - G.comprime) / 14), [0, 1], [0, 1], { ...clamp, easing: SUCK });
        const x = campoA[i].x;
        const y = campoA[i].y + 40 * comp;
        return (
          <g key={`h${i}`} opacity={on * 0.85}>
            <circle cx={x} cy={y} r={10.5} fill="#05070B" opacity={0.75} />
            <circle cx={x} cy={y} r={10.5} fill="none" stroke={RADAR.ponto.frio} strokeWidth={2.6} opacity={0.8} />
          </g>
        );
      })}
      {bolsoP > 0.01 ? (
        <g>
          <path
            d={`M ${bx - 35} ${by} C ${bx - 35} ${by + 54}, ${bx + 35} ${by + 54}, ${bx + 35} ${by}`}
            fill="none" stroke={piscaB > 0.02 ? RADAR.alarme : RADAR.bolso} strokeWidth={3}
            strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - bolsoP)}
            opacity={0.85 + 0.15 * piscaB}
          />
          <line x1={bx - 35} y1={by} x2={bx - 35} y2={by - 16} stroke={piscaB > 0.02 ? RADAR.alarme : RADAR.bolso}
            strokeWidth={3} strokeLinecap="round" opacity={bolsoP * 0.85} />
          <line x1={bx + 35} y1={by} x2={bx + 35} y2={by - 16} stroke={piscaB > 0.02 ? RADAR.alarme : RADAR.bolso}
            strokeWidth={3} strokeLinecap="round" opacity={bolsoP * 0.85} />
        </g>
      ) : null}
      {[0, 1, 2].map((i) => {
        const t = c01((f - (G.moedas + i * 3)) / 20);
        if (t <= 0.01 || t >= 1) return null;
        const tp = interpolate(t, [0, 1], [0, 1], { ...clamp, easing: SUCK });

        const y = p.y + 130 + tp * (p.h - 144);
        const x = bx + 46 + Math.sin(t * 3) * 3;
        return (
          <g key={`c${i}`} style={{ filter: `blur(${Math.min(2.6, tp * 3)}px)` }}>
            <circle cx={x} cy={y} r={9.5} fill={RADAR.dinheiro} opacity={0.96} />
            <circle cx={x} cy={y} r={18} fill={RADAR.dinheiro} opacity={0.26} />
          </g>
        );
      })}
      {interpolate(f - imp, [-1, 0, 1, 6], [0, 0.5, 0.3, 0], clamp) > 0.01 ? (
        <rect x={p.x} y={p.y} width={p.w} height={p.h}
          fill={RADAR.ponto.quente}
          opacity={interpolate(f - imp, [-1, 0, 1, 6], [0, 0.5, 0.3, 0], clamp) * 0.16} />
      ) : null}
    </>
  );
};

export const Radar: React.FC<{
  p: Rect;
  fase: Fase;
  pontos: Ponto[];
  frame: number;
  fps: number;
  impactFrame: number;
  durF: number;
  fade: number;
  scrimOp: number;
  entrada: number;
  shakeX?: number;
  shakeY?: number;
}> = ({ p, fase, pontos, frame, impactFrame, durF, fade, scrimOp, entrada, shakeX = 0, shakeY = 0 }) => {
  const id = `radarClip-${fase}-${Math.round(p.x)}-${Math.round(p.y)}`;
  const op = scrimOp * fade;
  return (
    <>
      {fase === "varredura" ? (

        <div
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            width: p.w,
            height: p.h,
            borderRadius: RADAR.scrim.r,
            background: `rgba(7,9,14,${op})`,
            clipPath: `inset(0 0 0 ${(1 - entrada) * 100}%)`,
            pointerEvents: "none",
          }}
        />
      ) : (

        <ScrimBox
          x={p.x - 12} y={p.y - 38} w={p.w + 44} h={p.h + 76}
          fadeL={64} fadeR={20} fadeT={20} fadeB={64} op={op * entrada}
        />
      )}
      <svg
        width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <defs>
          <clipPath id={id}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={RADAR.scrim.r} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id})`} opacity={fade}>
          <g transform={`translate(${shakeX} ${shakeY})`}>
            <Moldura p={p} op={entrada} />
            {fase === "varredura" ? (
              <FaseVarredura p={p} pontos={pontos} f={frame} imp={impactFrame} />
            ) : (
              <FasePerda p={p} f={frame} imp={impactFrame} durF={durF} />
            )}
          </g>
        </g>
      </svg>
    </>
  );
};

