import React from "react";
import {
  AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { BLOCO, Bloco, EstadoPauta, ORDEM, PAUTA, Peca } from "./blocoDeNotas";
import { Cunho } from "./fichasSupabase";

export const CHAVE = {
  cabeca: { cy: -27, r: 21, sw: 4.4 },
  haste: { y0: -6, y1: 120, w: 26, sw: 4.4 },

  dente: { n: 4, y0: 24, passo: 27, w: 44, h: 19, r: 5, sw: 3.6 },
} as const;

export const denteXY = (i: number) => ({
  x: CHAVE.haste.w / 2,
  y: CHAVE.dente.y0 + i * CHAVE.dente.passo,
});

export const PONTA = { x: 0, y: CHAVE.haste.y1 } as const;

export const chaveMestraSchema = z.object({
  durF: z.number().default(132),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeOutF: z.number().default(9),

  estado: z.enum(["absorve", "vaza"]).default("absorve"),

  zonaX: z.number().default(1520),
  zonaY: z.number().default(280),
  zonaW: z.number().default(280),
  zonaH: z.number().default(340),

  poseX: z.number().default(1536),
  poseY: z.number().default(340),
  poseEsc: z.number().default(0.47),

  chaveX: z.number().default(1734),
  chaveY: z.number().default(380),
  chaveDeitadaX: z.number().default(1582),
  chaveDeitadaY: z.number().default(452),

  corDentes: z.array(z.string()).default([KIN.gold, KIN.cyan, KIN.gold, KIN.green]),
  corChave: z.string().default(KIN.gold),
  corFalha: z.string().default(KIN.red),

  fAbre: z.number().default(24),
  fAcende: z.number().default(35),
  staggerAcende: z.number().default(8),
  fPulsoHaste: z.number().default(69),
  tiltBloco: z.number().default(6),
  soldas: z.array(z.number()).default([85, 95, 102, 109]),
  vooF: z.number().default(9),
  fMorreBloco: z.number().default(116),

  fGira: z.number().default(35),
  fGiraDur: z.number().default(20),
  fDegrau: z.number().default(59),
  staggerDegrau: z.number().default(6),
  fEscorrega: z.number().default(159),
  fLacre: z.number().default(178),
  fPulsoFinal: z.number().default(193),
  tombo: z.number().default(22),
  quedaPx: z.number().default(40),

  portX: z.number().default(1724),
  portW: z.number().default(52),
  portH: z.number().default(60),
  portYs: z.array(z.number()).default([360, 450, 540]),
  lequeX: z.number().default(1776),
});

export type ChaveMestraProps = z.infer<typeof chaveMestraSchema>;
export const chaveMestraDefaults: ChaveMestraProps = chaveMestraSchema.parse({});

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const arco = (t: number, ax: number, ay: number, cx: number, cy: number, bx: number, by: number) => ({
  x: (1 - t) ** 2 * ax + 2 * (1 - t) * t * cx + t * t * bx,
  y: (1 - t) ** 2 * ay + 2 * (1 - t) * t * cy + t * t * by,
});

const Chave: React.FC<{
   p: number;
   dentes: number[];
  cores: string[]; cor: string; glow: string;
   brilho?: number;
   pulso?: number;
  op?: number;
}> = ({ p, dentes, cores, cor, glow, brilho = 0, pulso = -1, op = 1 }) => {
  if (p <= 0.004 || op <= 0.004) return null;
  const { cabeca, haste, dente } = CHAVE;
  const hy1 = haste.y0 + (haste.y1 - haste.y0) * Math.min(1, p);
  return (
    <g opacity={op}>
      <circle cx={0} cy={cabeca.cy} r={cabeca.r} fill={KIN.bg} opacity={0.96} />
      <circle cx={0} cy={cabeca.cy} r={cabeca.r} fill="none" stroke={cor}
              strokeWidth={cabeca.sw} filter={glow} />
      <circle cx={0} cy={cabeca.cy} r={cabeca.r * 0.44} fill="none" stroke={cor}
              strokeWidth={2} strokeOpacity={0.8} />
      <rect x={-haste.w / 2} y={haste.y0} width={haste.w} height={Math.max(1, hy1 - haste.y0)}
            rx={haste.w / 2} fill={KIN.bg} opacity={0.96} />
      <rect x={-haste.w / 2} y={haste.y0} width={haste.w} height={Math.max(1, hy1 - haste.y0)}
            rx={haste.w / 2} fill="none" stroke={cor} strokeWidth={haste.sw} filter={glow} />
      {pulso >= 0 && pulso <= 1 && (
        <rect x={-haste.w / 2 - 1} y={haste.y1 - (haste.y1 - haste.y0) * pulso - 9}
              width={haste.w + 2} height={18} rx={5} fill={cor}
              opacity={0.75 * Math.sin(Math.PI * Math.min(1, Math.max(0, pulso)))} filter={glow} />
      )}
      {dentes.map((d, i) => {
        if (d <= 0.01) return null;
        const c = cores[i] ?? cor;
        const o = denteXY(i);
        const s = Math.min(1.14, d);
        return (
          <g key={i} transform={`translate(${o.x} ${o.y}) scale(${s.toFixed(3)} 1)`}>
            <rect x={0} y={-dente.h / 2} width={dente.w} height={dente.h} rx={dente.r}
                  fill={KIN.bg} opacity={0.96} />
            <rect x={0} y={-dente.h / 2} width={dente.w} height={dente.h} rx={dente.r}
                  fill={c} fillOpacity={0.3} stroke={c} strokeWidth={dente.sw} filter={glow} />
          </g>
        );
      })}
      {brilho > 0.01 && (
        <g opacity={Math.min(0.85, brilho)}>
          <rect x={-haste.w / 2 - 2} y={haste.y0 - 2} width={haste.w + 4}
                height={hy1 - haste.y0 + 4} rx={haste.w / 2 + 2} fill="#FFFFFF" />
          <circle cx={0} cy={cabeca.cy} r={cabeca.r + 1} fill="#FFFFFF" />
        </g>
      )}
    </g>
  );
};

export const MotionChaveMestra: React.FC<ChaveMestraProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "url(#cmz-glow)";
  const vaza = p.estado === "vaza";
  const fPico = vaza ? p.fEscorrega : (p.soldas[3] ?? 109);

  const fade = interpolate(
    frame, [0, 3, p.durF - p.fadeOutF - 1, p.durF - 1], [0, 1, 1, 0],
    { ...clamp, easing: OUT },
  );
  if (fade <= 0.004) return null;

  const imp = useImpact(frame, fps, fPico, { shake: vaza ? 3 : 2.4, pulse: 0.08 });
  const esc = p.poseEsc;
  const pose = { x: p.poseX, y: p.poseY, esc };
  const cxL = BLOCO.w / 2, cyL = BLOCO.h / 2;

  const fEnt = p.impactFrame;
  const pBloco = interpolate(frame, [0, fEnt], [0, 1], { ...clamp, easing: OUT });
  const dyEnt = interpolate(frame, [0, fEnt], [54, 0], { ...clamp, easing: SUCK });

  const abre = interpolate(frame, [p.fAbre, p.fAbre + 10], [0, 1], { ...clamp, easing: SNAP });

  const acesas = Array.from({ length: 4 }, (_, i) =>
    interpolate(frame, [p.fAcende + i * p.staggerAcende, p.fAcende + i * p.staggerAcende + 8],
      [0, 1], { ...clamp, easing: OUT }));

  const pulsoHaste = frame >= p.fPulsoHaste && frame <= p.fPulsoHaste + 14
    ? interpolate(frame, [p.fPulsoHaste, p.fPulsoHaste + 14], [0, 1], clamp) : -1;
  const tilt = vaza ? 0
    : interpolate(frame, [p.fPulsoHaste, p.fPulsoHaste + 10], [0, p.tiltBloco * 0.66], clamp)
      + p.tiltBloco * 0.34 * bump(frame, p.fPulsoHaste, 16);

  const morte = interpolate(frame, [fPico, fPico + 10], [0, 1], { ...clamp, easing: OUT });
  const corBloco = interpolateColors(morte, [0, 1], [p.corChave, BLOCO.corMorta]);
  const opBloco = vaza ? 0
    : fade * (1 - interpolate(frame, [p.fMorreBloco, p.fMorreBloco + 9], [0, 1], clamp));
  const dyBloco = dyEnt + 20 * morte;

  const rad = (tilt * Math.PI) / 180;
  const noQuadro = (lx: number, ly: number) => {
    const dx = lx - cxL, dy = ly - cyL;
    return {
      x: pose.x + (cxL + dx * Math.cos(rad) - dy * Math.sin(rad)) * esc,
      y: pose.y + (cyL + dx * Math.sin(rad) + dy * Math.cos(rad)) * esc + dyBloco,
    };
  };

  const soldas = Array.from({ length: 4 }, (_, i) => {
    const che = p.soldas[i] ?? 85 + i * 8;
    const dep = che - p.vooF;
    const o = noQuadro(PAUTA.x + PAUTA.w / 2, PAUTA.y0 + i * PAUTA.passo);
    const d = denteXY(i);
    const alvo = { x: p.chaveX + d.x + CHAVE.dente.w / 2, y: p.chaveY + d.y };
    const u = interpolate(frame, [dep, che], [0, 1], { ...clamp, easing: SUCK });
    const uPrev = interpolate(frame - 1, [dep, che], [0, 1], { ...clamp, easing: SUCK });
    const c = { x: (o.x + alvo.x) / 2, y: Math.min(o.y, alvo.y) - 46 };
    const q = arco(u, o.x, o.y, c.x, c.y, alvo.x, alvo.y);
    const qP = arco(Math.max(0, uPrev), o.x, o.y, c.x, c.y, alvo.x, alvo.y);
    const vx = q.x - qP.x, vy = q.y - qP.y;
    const vel = Math.hypot(vx, vy);
    return {
      ...q, che, dep,
      ang: (Math.atan2(vy, vx) * 180) / Math.PI,
      squash: Math.min(0.6, vel / 16),
      vivo: frame >= dep && frame < che,
      ent: interpolate(frame, [dep, dep + 2], [0, 1], clamp),

      flash: frame === che ? 1 : frame === che + 1 ? 0.5 : 0,
    };
  });

  const pVolta = interpolate(frame, [fEnt - 8, fEnt], [0, 1], { ...clamp, easing: OUT });
  const overshoot = 1 + 0.1 * bump(frame, fEnt - 2, 12);
  const dyVolta = interpolate(frame, [fEnt - 8, fEnt], [58, 0], { ...clamp, easing: SUCK });

  const gira = interpolate(frame, [p.fGira, p.fGira + p.fGiraDur], [0, 1], { ...clamp, easing: SNAP });

  const tombo = interpolate(frame, [p.fEscorrega - 5, p.fEscorrega], [0, 1], { ...clamp, easing: SUCK });
  const deriva = vaza
    ? 10 * interpolate(frame, [Math.min(p.fPulsoFinal, p.durF - 2), p.durF - 1], [0, 1], clamp)
    : 0;

  const respiro = vaza
    ? 2.2 * Math.sin((frame - (p.fDegrau + 12)) / 20)
      * interpolate(frame,
        [p.impactFrame + 6, p.impactFrame + 16, p.fEscorrega - 16, p.fEscorrega - 6],
        [0, 1, 1, 0], clamp)
    : 0;
  const chvX = vaza ? p.chaveX + (p.chaveDeitadaX - p.chaveX) * gira : p.chaveX;
  const chvY = vaza
    ? p.chaveY + (p.chaveDeitadaY - p.chaveY) * gira + dyVolta + p.quedaPx * tombo
      + deriva + respiro
    : p.chaveY;
  const chvAng = vaza ? -90 * gira + p.tombo * tombo : 0;
  const chvEsc = vaza ? overshoot : 1;

  const pHaste = vaza ? pVolta
    : interpolate(frame, [fEnt - 6, fEnt], [0, 1], { ...clamp, easing: OUT });
  const dxHaste = vaza ? 0
    : interpolate(frame, [fEnt - 6, fEnt], [-30, 0], { ...clamp, easing: SUCK })
      + 3.6 * bump(frame, fEnt, 10);
  const dentes = Array.from({ length: 4 }, (_, i) =>
    vaza ? 1 : interpolate(frame, [(p.soldas[i] ?? 0) - 3, p.soldas[i] ?? 0], [0, 1],
      { ...clamp, easing: SNAP }));
  const brilho = vaza
    ? (frame === p.fEscorrega ? 0.45 : frame === p.fEscorrega + 1 ? 0.2 : 0)
    : Math.max(...soldas.map((s) => s.flash)) * 0.8 + (frame === fPico ? 0.2 : 0);

  const apexX = chvX + PONTA.y * Math.cos(((chvAng + 90) * Math.PI) / 180);
  const apexY = chvY + PONTA.y * Math.sin(((chvAng + 90) * Math.PI) / 180);
  const degraus = p.portYs.map((cy, i) => {
    const at = p.fDegrau + i * p.staggerDegrau;
    const abrir = interpolate(frame, [at - 6, at], [0, 1], { ...clamp, easing: OUT });
    const fechar = interpolate(frame, [p.fEscorrega - 3, p.fEscorrega], [0, 1], { ...clamp, easing: SUCK });

    const nasce = interpolate(frame, [at - 15, at - 7], [0, 1], { ...clamp, easing: OUT });
    return { cy, at, aberto: Math.max(0, abrir - fechar), abrir, nasce };
  });
  const varre = 6 * tombo;

  const garra = interpolate(frame, [p.fEscorrega - 4, p.fEscorrega], [0, 1], { ...clamp, easing: SNAP });
  const dreno = interpolate(frame, [p.fLacre - 8, p.fLacre], [1, 0], clamp);
  const corGarra = interpolateColors(1 - dreno, [0, 1], [p.corFalha, p.corChave]);
  const lacre = interpolate(frame, [p.fLacre - 8, p.fLacre], [0, 1], { ...clamp, easing: SNAP });
  const dyLacre = interpolate(frame, [p.fLacre - 8, p.fLacre], [-34, 0], { ...clamp, easing: SUCK });

  const pulsoFinal = bump(frame, p.fPulsoFinal, 14);

  const lacreResid = vaza ? bump(frame, p.fLacre + 1, 16) : 0;
  const flashPico = frame === fPico ? 1 : frame === fPico + 1 ? 0.45 : 0;

  const estados: EstadoPauta[] = Array.from({ length: 5 }, (_, i) =>
    i === 4 ? "cheia" : frame >= (p.soldas[i] ?? 1e9) ? "vazia" : "cheia");

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs>
            <GlowDefs id="cmz-glow" std={3.4} />
            <clipPath id="cmz-zona">
              <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
            </clipPath>
            <filter id="cmz-mb" x="-70%" y="-70%" width="240%" height="240%">
              <feGaussianBlur stdDeviation="6 1.4" />
            </filter>
            <filter id="cmz-mbq" x="-70%" y="-70%" width="240%" height="240%">
              <feGaussianBlur stdDeviation="1.6 5" />
            </filter>
            <radialGradient id="cmz-flash">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} />
              <stop offset="55%" stopColor="#FFFFFF" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="cmz-flash-r">
              <stop offset="0%" stopColor={p.corFalha} stopOpacity={0.9} />
              <stop offset="55%" stopColor={p.corFalha} stopOpacity={0.22} />
              <stop offset="100%" stopColor={p.corFalha} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g clipPath="url(#cmz-zona)">
            <g transform={`translate(${imp.shakeX.toFixed(2)} ${imp.shakeY.toFixed(2)})`}>

              {opBloco > 0.01 && (
                <g opacity={opBloco / Math.max(0.01, fade)}>
                  <g transform={`translate(0 ${dyBloco.toFixed(2)})`}>
                    <Bloco pose={pose} p={pBloco} abre={abre} pautas={estados} tilt={tilt}
                           cor={corBloco} glow={morte > 0.5 ? undefined : G} />
                  </g>
                  <g transform={
                    `translate(${pose.x} ${pose.y + dyBloco}) scale(${esc}) ` +
                    `rotate(${tilt.toFixed(2)} ${cxL} ${cyL}) ` +
                    `scale(${Math.min(1.08, pBloco).toFixed(4)}) ` +
                    `translate(${(cxL * (1 / Math.min(1.08, pBloco) - 1)).toFixed(2)} ` +
                    `${(cyL * (1 / Math.min(1.08, pBloco) - 1)).toFixed(2)})`
                  }>
                    {[0, 1, 2, 3].map((i) => {
                      const yy = PAUTA.y0 + i * PAUTA.passo;
                      const vivo = frame < (p.soldas[i] ?? 1e9);
                      const c = p.corDentes[i] ?? p.corChave;
                      return (
                        <g key={i}>
                          <rect x={BLOCO.w - 3} y={yy - 12} width={14} height={24} rx={4}
                                fill={KIN.bg} opacity={0.95 * (vivo ? 1 : 0.25)} />
                          <rect x={BLOCO.w - 3} y={yy - 12} width={14} height={24} rx={4}
                                fill="none" stroke={vivo ? c : BLOCO.corMorta} strokeWidth={2.2}
                                strokeOpacity={(vivo ? 0.95 : 0.4) * (1 - morte)} />
                          {acesas[i]! > 0.01 && vivo && abre > 0.9 && (
                            <g opacity={acesas[i]}>
                              <rect x={PAUTA.x} y={yy - PAUTA.h / 2} width={PAUTA.w} height={PAUTA.h}
                                    rx={PAUTA.r} fill={c} fillOpacity={0.2} stroke={c}
                                    strokeWidth={PAUTA.sw + 1} filter={G} />
                              <g transform={`translate(${PAUTA.x + PAUTA.w / 2} ${yy})`}>
                                <Peca tipo={ORDEM[i]!} tam={BLOCO.peca} cor={c} glow={G} />
                              </g>
                            </g>
                          )}
                        </g>
                      );
                    })}
                  </g>
                </g>
              )}

              {!vaza && soldas.map((s, i) => (!s.vivo || s.ent <= 0.01 ? null : (
                <g key={`voo${i}`}
                   transform={`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${s.ang.toFixed(1)}) ` +
                     `scale(${(1 + s.squash).toFixed(3)} ${(1 - s.squash * 0.5).toFixed(3)}) ` +
                     `rotate(${(-s.ang).toFixed(1)})`}
                   opacity={s.ent} filter={s.squash > 0.22 ? "url(#cmz-mb)" : undefined}>
                  <circle cx={0} cy={0} r={17} fill={KIN.bg} opacity={0.95} />
                  <Peca tipo={ORDEM[i]!} tam={26} cor={p.corDentes[i] ?? p.corChave} glow={G} />
                </g>
              )))}

              {vaza && degraus.map((d, i) => {
                const meia = p.portH / 2;
                const y = d.cy;
                const x2 = p.lequeX;
                const alcance = apexX + (x2 - apexX) * Math.min(1, d.abrir);
                const k = Math.min(1, d.abrir);

                const meiaK = meia * k * (1 + 0.06 * Math.sin((frame - d.at) / 10 + i * 0.7));
                const u = ((((frame - d.at + i * 9) % 26) + 26) % 26) / 26;

                const opPulso = d.aberto * Math.sin(Math.PI * u);
                return (
                  <g key={`lq${i}`}>
                    {k > 0.02 && (
                      <path
                        d={`M${apexX.toFixed(1)} ${(apexY - 5).toFixed(1)} L${alcance.toFixed(1)} ${(y + varre - meiaK).toFixed(1)} ` +
                          `L${alcance.toFixed(1)} ${(y + varre + meiaK).toFixed(1)} L${apexX.toFixed(1)} ${(apexY + 5).toFixed(1)} Z`}
                        fill={p.corChave}
                        fillOpacity={(0.42 + 0.2 * k) * d.aberto
                          * (1 + 0.14 * Math.sin((frame - d.at) / 11 + i * 1.1))}
                        stroke={KIN.bg} strokeWidth={2.2} strokeOpacity={0.55 * d.aberto}
                        filter={tombo > 0.15 && tombo < 0.95 ? "url(#cmz-mbq)" : undefined} />
                    )}
                    {k > 0.15 && opPulso > 0.02 && (
                      <circle cx={(apexX + (alcance - apexX) * u).toFixed(1)}
                              cy={(apexY + (y + varre - apexY) * u).toFixed(1)}
                              r={6.5} fill={KIN.bg} fillOpacity={0.88 * opPulso}
                              stroke={p.corChave} strokeWidth={2.2} strokeOpacity={0.95 * opPulso} />
                    )}
                    <rect x={p.portX} y={y - meia} width={p.portW} height={p.portH} rx={5}
                          fill={KIN.bg} opacity={0.94 * d.nasce} />
                    <rect x={p.portX} y={y - meia} width={p.portW} height={p.portH} rx={5}
                          fill={p.corChave} fillOpacity={0.55 * d.aberto * d.nasce}
                          stroke={p.corChave} strokeWidth={2.6}
                          strokeOpacity={(0.35 + 0.65 * d.aberto) * d.nasce}
                          filter={d.aberto > 0.4 ? G : undefined} />
                    <rect x={p.portX + 2} y={y - meia + 2}
                          width={p.portW - 4} height={(p.portH - 4) * (1 - d.aberto)} rx={4}
                          fill={KIN.bg} opacity={0.96 * d.nasce} />
                  </g>
                );
              })}

              <g transform={
                `translate(${(chvX + dxHaste).toFixed(2)} ${chvY.toFixed(2)}) ` +
                `rotate(${chvAng.toFixed(2)}) scale(${(chvEsc * (1 + imp.pulse * 0.5)).toFixed(4)})`
              }>
                <Chave p={vaza ? 1 : pHaste} dentes={dentes} cores={p.corDentes} cor={p.corChave}
                       glow={G} brilho={brilho} pulso={vaza ? -1 : pulsoHaste}
                       op={Math.min(1, (vaza ? pVolta : pHaste) * 1.7)} />

                {vaza && lacre > 0.01 && (
                  <g transform={`translate(${CHAVE.haste.w / 2 + 21} ${denteXY(3).y + 26 + dyLacre})`}
                     opacity={Math.min(1, lacre)}>
                    <circle cx={0} cy={0} r={13} fill={KIN.bg} opacity={0.92} />
                    <Cunho x={0} y={0} tam={24} cor={p.corChave} op={Math.min(1, lacre)} glow={G} />
                    {lacreResid > 0.01 && (
                      <circle cx={0} cy={0} r={14 + 10 * lacreResid} fill="none"
                              stroke={p.corChave} strokeWidth={2.4}
                              strokeOpacity={0.6 * lacreResid} filter={G} />
                    )}
                  </g>
                )}

                {vaza && garra > 0.02 && (
                  <g opacity={Math.min(1, garra) * (1 - 0.65 * (1 - dreno))}>
                    <path d={`M${-CHAVE.haste.w / 2 - 5} ${CHAVE.haste.y1 * 0.34} l6 -7 l-4 -6`}
                          fill="none" stroke={corGarra} strokeWidth={3} strokeLinecap="round" filter={G} />
                    <path d={`M${CHAVE.haste.w / 2 + 5} ${CHAVE.haste.y1 * 0.34} l-6 7 l4 6`}
                          fill="none" stroke={corGarra} strokeWidth={3} strokeLinecap="round" filter={G} />
                  </g>
                )}

                {vaza && pulsoFinal > 0.01 && (
                  <circle cx={0} cy={CHAVE.haste.y1 / 2} r={54 + 10 * pulsoFinal} fill="none"
                          stroke={p.corChave} strokeWidth={2.4} strokeOpacity={0.55 * pulsoFinal} />
                )}
              </g>

              {vaza && garra > 0.01 && (() => {
                const cx = chvX + (PONTA.y / 2) * Math.cos(((chvAng + 90) * Math.PI) / 180);
                const cy = chvY + (PONTA.y / 2) * Math.sin(((chvAng + 90) * Math.PI) / 180);
                const W = 88, H = 30, L = 24;
                const g = Math.min(1, garra);
                const off = (1 - g) * 40;
                return (
                  <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${(p.tombo * tombo).toFixed(1)})`}
                     opacity={g}>
                    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => (
                      <path key={`${sx}${sy}`}
                            d={`M${(sx! * (W - L)).toFixed(1)} ${(sy! * H).toFixed(1)} H${(sx! * W).toFixed(1)} V${(sy! * (H - L)).toFixed(1)}`}
                            transform={`translate(${(sx! * off).toFixed(1)} ${(sy! * off).toFixed(1)})`}
                            fill="none" stroke={corGarra} strokeWidth={4.6}
                            strokeLinecap="round" strokeLinejoin="round" filter={G} />
                    ))}
                  </g>
                );
              })()}

              {frame > fPico && frame < fPico + 16 && Array.from({ length: 7 }, (_, i) => {
                const t = interpolate(frame, [fPico + (i % 3), fPico + 13 + (i % 3)], [0, 1],
                  { ...clamp, easing: OUT });
                const a = (i / 7) * Math.PI * 2 + 0.4;
                const d = t * (13 + (i % 3) * 8);
                const op = interpolate(t, [0, 0.18, 1], [0, 1, 0], clamp);
                return op <= 0.02 ? null : (
                  <circle key={`fx${i}`} cx={chvX + Math.cos(a) * d}
                          cy={chvY + (vaza ? 0 : CHAVE.haste.y1 / 2) + Math.sin(a) * d - t * 9}
                          r={3.4 * (1 - 0.55 * t)} opacity={op}
                          fill={i % 2 ? (vaza ? p.corFalha : p.corChave) : (vaza ? p.corChave : KIN.green)}
                          filter={G} />
                );
              })}

              {flashPico > 0.01 && (
                <circle cx={chvX + (vaza ? 40 : 6)} cy={chvY + (vaza ? 0 : CHAVE.haste.y1 / 2)} r={34}
                        fill={vaza ? "url(#cmz-flash-r)" : "url(#cmz-flash)"} opacity={flashPico} />
              )}
            </g>
          </g>
        </svg>
      </div>

    </AbsoluteFill>
  );
};
