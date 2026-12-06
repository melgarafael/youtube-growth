import React from "react";
import {
  AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const sat = (v: number) => Math.max(0, Math.min(1, v));

export const ultimoPorCentoSchema = z.object({
  durF: z.number().default(144),
  impactFrame: z.number().default(12),
  transparent: z.boolean().default(false),
  fundo: z.string().default(KIN.bg),

  barraCaixa: z.array(z.number()).default([260, 200, 1660, 310]),
  barraPct: z.number().default(99),

  lascaPx: z.number().default(8),
  tiquesPasso: z.number().default(81),
  rotulo: z.string().default("99%"),
  rotuloPx: z.number().default(96),
  rotuloY: z.number().default(420),

  agenteCaixa: z.array(z.number()).default([700, 600, 1220, 980]),
  vaos: z.number().default(4),
  vaosCheiosInicial: z.number().default(3),
  placaGlifo: z.enum(["gradeCalendario4x3"]).default("gradeCalendario4x3"),
  placaCelulaMarcada: z.boolean().default(true),
  placaW: z.number().default(180),
  placaH: z.number().default(140),
  placaFrameEntra: z.number().default(40),
  placaFrameAcopla: z.number().default(110),
  acoplamento: z.enum(["magnetico"]).default("magnetico"),
  aneisCampo: z.number().default(2),
  corBarra: z.string().default(KIN.gold),
  corAgente: z.string().default(KIN.cyan),
  corLasca: z.string().default(KIN.cyan),
});
type Props = z.infer<typeof ultimoPorCentoSchema>;

const PlacaAgenda: React.FC<{
  x: number; y: number; w: number; h: number;
  cor: string; corMarca: string; marcada: boolean; aceso: number;
}> = ({ x, y, w, h, cor, corMarca, marcada, aceso }) => {
  const cw = 32, ch = 30, gx = 8, gy = 3;
  const x0 = x + (w - (4 * cw + 3 * gx)) / 2;
  const y0 = y + 38;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill="#0B0D12" opacity={0.94} />
      <rect x={x} y={y} width={w} height={h} rx={12} fill={cor} fillOpacity={0.06 + 0.08 * aceso} />
      <rect x={x} y={y} width={w} height={h} rx={12} fill="none" stroke={cor}
            strokeWidth={3} opacity={0.9 + 0.1 * aceso} />
      <line x1={x + 52} y1={y - 13} x2={x + 52} y2={y + 12} stroke={cor} strokeWidth={4.5} strokeLinecap="round" />
      <line x1={x + w - 52} y1={y - 13} x2={x + w - 52} y2={y + 12} stroke={cor} strokeWidth={4.5} strokeLinecap="round" />
      <line x1={x + 12} y1={y + 30} x2={x + w - 12} y2={y + 30} stroke={cor} strokeWidth={2.5} opacity={0.7} />
      {Array.from({ length: 12 }, (_, i) => {
        const c = i % 4, r = (i - c) / 4;
        const cx = x0 + c * (cw + gx), cy = y0 + r * (ch + gy);
        return marcada && i === 5 ? (
          <rect key={i} x={cx} y={cy} width={cw} height={ch} rx={4} fill={corMarca} />
        ) : (
          <rect key={i} x={cx} y={cy} width={cw} height={ch} rx={4}
                fill={cor} fillOpacity={0.1 + 0.06 * aceso}
                stroke={cor} strokeWidth={1.5} strokeOpacity={0.45 + 0.25 * aceso} />
        );
      })}
    </g>
  );
};

const Modulo: React.FC<{ x: number; y: number; w: number; h: number; cor: string; aceso: number; p: number }> =
  ({ x, y, w, h, cor, aceso, p }) => (
    <g opacity={p}>
      <rect x={x} y={y} width={w} height={h} rx={12}
            fill={cor} fillOpacity={0.14 + 0.12 * aceso}
            stroke={cor} strokeWidth={2.5} strokeOpacity={0.7 + 0.3 * aceso} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={x + 20} y1={y + 44 + i * 26} x2={x + w - 44} y2={y + 44 + i * 26}
              stroke={cor} strokeWidth={2.5} opacity={0.3 + 0.25 * aceso} />
      ))}
      <circle cx={x + w - 24} cy={y + 24} r={5.5} fill={cor} opacity={0.45 + 0.55 * aceso} />
    </g>
  );

export const MotionUltimoPorCento: React.FC<Props> = ({
  durF, impactFrame, transparent, fundo, barraCaixa, barraPct, lascaPx, tiquesPasso,
  rotulo, rotuloPx, rotuloY, agenteCaixa, vaos, vaosCheiosInicial, placaGlifo,
  placaCelulaMarcada, placaW, placaH, placaFrameEntra, placaFrameAcopla, acoplamento,
  aneisCampo, corBarra, corAgente, corLasca,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(durF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3, pulse: 0.1 });

  const [bx0, by0, bx1, by1] = barraCaixa;
  const bw = bx1 - bx0, bh = by1 - by0, bcy = (by0 + by1) / 2;
  const fim = (bw * barraPct) / 100;
  const lascaW = Math.max(lascaPx, bw - fim);
  const cravaX = bx0 + fim;

  const chassi = interpolate(frame, [1, 7], [0, 1], clamp);
  const varre = interpolate(frame, [2, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const lascaViva = frame < impactFrame ? 0
    : 0.42 + 0.38 * (0.5 + 0.5 * Math.sin(((frame - impactFrame) / fps) * Math.PI * 1.1));

  const [ax0, ay0, ax1, ay1] = agenteCaixa;
  const aw = ax1 - ax0, ah = ay1 - ay0;
  const PAD = 30, GAP = 16, COLS = 2;
  const linhas = Math.ceil(vaos / COLS);
  const vw = (aw - 2 * PAD - GAP * (COLS - 1)) / COLS;
  const vh = (ah - 2 * PAD - GAP * (linhas - 1)) / linhas;
  const vao = (i: number) => ({
    x: ax0 + PAD + (i % COLS) * (vw + GAP),
    y: ay0 + PAD + Math.floor(i / COLS) * (vh + GAP),
  });
  const alvo = vao(vaos - 1);
  const placaX = alvo.x + (vw - placaW) / 2;
  const placaY = alvo.y + (vh - placaH) / 2;
  const vazioCx = alvo.x + vw / 2, vazioCy = alvo.y + vh / 2;

  const corpoIn = spring({ frame: frame - 24, fps, config: { damping: 14, mass: 0.7, stiffness: 160 } });
  const corpoOp = interpolate(frame, [24, 34], [0, 1], clamp);
  const respira = 0.02 * Math.sin(sat((frame - 114) / 20) * Math.PI);
  const corpoScale = interpolate(corpoIn, [0, 1], [0.9, 1], clamp) + respira;

  const pulsoVao = 0.4 + 0.26 * (0.5 + 0.5 * Math.sin(((frame - 24) / fps) * Math.PI * 1.5));

  const fEntra = placaFrameEntra, fAcopla = placaFrameAcopla;
  const fSeg = fAcopla - 10;
  const restanteEm = (f: number) =>
    f < fSeg
      ? interpolate(f, [fEntra, fSeg], [1, 0.14], { ...clamp, easing: OUT })
      : interpolate(f, [fSeg, fAcopla], [0.14, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const X_FORA = 1980;
  const posEm = (f: number) => {
    const r = restanteEm(f);
    return { x: placaX + (X_FORA - placaX) * r, y: placaY - 34 * Math.sin(r * Math.PI), r };
  };
  const pos = posEm(frame);
  const vel = Math.abs(pos.x - posEm(frame - 1).x);
  const placaOp = interpolate(frame, [fEntra, fEntra + 6], [0, 1], clamp);
  const grudou = spring({ frame: frame - fAcopla, fps, config: { damping: 11, mass: 0.4, stiffness: 260 } });
  const placaScale = 1 + interpolate(grudou, [0, 0.4, 1], [0, 0.05, 0], clamp);
  const aceso = interpolate(frame, [fAcopla, fAcopla + 12], [0, 1], clamp);

  const label = spring({ frame: frame - impactFrame + 3, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } });

  const tiques: number[] = [];
  for (let t = 0; t <= bw + 0.5; t += tiquesPasso) tiques.push(t);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : fundo, overflow: "hidden" }}>
      {!transparent && <Vignette color={corBarra} />}
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <GlowDefs id="upcGlow" std={5} />
          <GlowDefs id="upcGlowS" std={2.6} />
          <linearGradient id="upcFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={corBarra} stopOpacity={1} />
            <stop offset="100%" stopColor={corBarra} stopOpacity={0.74} />
          </linearGradient>
          <radialGradient id="upcHalo">
            <stop offset="0%" stopColor={corAgente} stopOpacity={0.34} />
            <stop offset="55%" stopColor={corAgente} stopOpacity={0.12} />
            <stop offset="100%" stopColor={corAgente} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          <g opacity={chassi}>
            {tiques.map((t, i) => (
              <line key={i} x1={bx0 + t} y1={by1 + 6} x2={bx0 + t} y2={by1 + 26}
                    stroke={corBarra} strokeWidth={3} opacity={0.34} strokeLinecap="round" />
            ))}
            <rect x={bx0} y={by0} width={bw} height={bh} rx={8} fill="none"
                  stroke={corBarra} strokeWidth={2.5} opacity={0.42} />
          </g>
          <g transform={`translate(${bx0 + fim / 2} ${bcy}) scale(${1 + pulse * 0.25} ${1 + pulse}) translate(${-(bx0 + fim / 2)} ${-bcy})`}>
            <clipPath id="upcClip">
              <rect x={bx0} y={by0} width={Math.max(0.01, fim * varre)} height={bh} />
            </clipPath>
            <g clipPath="url(#upcClip)">
              <rect x={bx0} y={by0} width={fim} height={bh} rx={8} fill="url(#upcFill)" />
              {tiques.map((t, i) => (
                <line key={i} x1={bx0 + t} y1={by0} x2={bx0 + t} y2={by1}
                      stroke="#0B0D12" strokeWidth={2} opacity={0.28} />
              ))}
            </g>
            {varre < 1 && varre > 0 && (
              <rect x={bx0 + fim * varre - 5} y={by0 - 6} width={6} height={bh + 12} rx={3}
                    fill={corBarra} filter="url(#upcGlow)" />
            )}
            <rect x={cravaX - 3} y={by0 - 3} width={lascaW + 6} height={bh + 6} rx={6} fill="none"
                  stroke={corLasca} strokeWidth={9} opacity={lascaViva * 0.2} />
            <rect x={cravaX} y={by0} width={lascaW} height={bh} rx={4}
                  fill={corLasca} opacity={lascaViva * 0.26} />
            <rect x={cravaX} y={by0} width={lascaW} height={bh} rx={4} fill="none"
                  stroke={corLasca} strokeWidth={4} opacity={lascaViva} />
            <line x1={cravaX} y1={by0 - 30} x2={cravaX} y2={by1 + 38}
                  stroke={corBarra} strokeWidth={3.5} strokeLinecap="round"
                  opacity={interpolate(frame, [impactFrame - 2, impactFrame + 3], [0, 1], clamp)} />
          </g>

          <g opacity={corpoOp}
             transform={`translate(${ax0 + aw / 2} ${ay0 + ah / 2}) scale(${corpoScale}) translate(${-(ax0 + aw / 2)} ${-(ay0 + ah / 2)})`}>
            <rect x={ax0} y={ay0} width={aw} height={ah} rx={30}
                  fill={corAgente} fillOpacity={0.045}
                  stroke={corAgente} strokeWidth={3.5} opacity={0.8 + 0.2 * aceso} />
            <line x1={ax0 - 22} y1={ay0 + ah * 0.32} x2={ax0} y2={ay0 + ah * 0.32}
                  stroke={corAgente} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
            <line x1={ax1} y1={ay0 + ah * 0.68} x2={ax1 + 22} y2={ay0 + ah * 0.68}
                  stroke={corAgente} strokeWidth={4} strokeLinecap="round" opacity={0.7} />

            {Array.from({ length: vaos }, (_, i) => {
              const v = vao(i);
              const cheio = i < vaosCheiosInicial;
              const nasce = interpolate(frame, [24 + i * 4, 34 + i * 4], [0, 1], clamp);
              if (cheio) {
                return (
                  <Modulo key={i} x={v.x + (vw - placaW) / 2} y={v.y + (vh - placaH) / 2}
                          w={placaW} h={placaH} cor={corAgente} aceso={aceso} p={nasce} />
                );
              }

              const morre = 1 - sat((frame - (fAcopla - 4)) / 6);
              return (
                <rect key={i} x={v.x} y={v.y} width={vw} height={vh} rx={14} fill="none"
                      stroke={corAgente} strokeWidth={3} strokeDasharray="14 11"
                      opacity={nasce * morre * pulsoVao} />
              );
            })}

            {Array.from({ length: aneisCampo }, (_, i) => {
              const t = interpolate(frame, [fAcopla + i * 5, fAcopla + 20 + i * 5], [0, 1], { ...clamp, easing: OUT });
              if (t <= 0 || t >= 1) return null;
              return (
                <circle key={i} cx={vazioCx} cy={vazioCy} r={12 + t * 205} fill="none"
                        stroke={corAgente} strokeWidth={3.5} opacity={(1 - t) * 0.8} />
              );
            })}
            <circle cx={vazioCx} cy={vazioCy} r={118} fill="url(#upcHalo)"
                    opacity={(1 - sat((frame - fAcopla) / 22)) * sat((frame - fAcopla + 4) / 6)} />

            {frame >= fEntra && (
              <g opacity={placaOp}
                 transform={`translate(${pos.x + placaW / 2} ${pos.y + placaH / 2}) rotate(${-7 * pos.r}) scale(${placaScale}) translate(${-(pos.x + placaW / 2)} ${-(pos.y + placaH / 2)})`}>
                {vel > 1.5 && [0.55, 1.15].map((k, i) => (
                  <g key={i} opacity={Math.min(0.3, vel * 0.012) / (i + 1)}
                     transform={`translate(${vel * k} 0)`}>
                    <rect x={pos.x} y={pos.y} width={placaW} height={placaH} rx={12}
                          fill={corAgente} opacity={0.5} />
                  </g>
                ))}
                <PlacaAgenda x={pos.x} y={pos.y} w={placaW} h={placaH}
                             cor={corAgente} corMarca={corBarra}
                             marcada={placaCelulaMarcada && placaGlifo === "gradeCalendario4x3"}
                             aceso={acoplamento === "magnetico" ? aceso : aceso} />
              </g>
            )}
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: 0, top: rotuloY, width: 1920, textAlign: "center",
        pointerEvents: "none",
      }}>
        <div style={{
          display: "inline-block",
          transform: `translateY(-50%) translate(${shakeX}px, ${shakeY}px) scale(${interpolate(label, [0, 1], [0.8, 1], clamp) + pulse})`,
          opacity: fade * interpolate(label, [0, 1], [0, 1], clamp),
          fontFamily: SANS, fontWeight: 800, fontSize: rotuloPx, lineHeight: 1,
          color: corBarra, letterSpacing: -1.5,
          textShadow: `0 0 34px ${corBarra}66, 0 8px 26px rgba(0,0,0,0.7)`,
        }}>
          {rotulo}
        </div>
      </div>

      <div style={{ position: "absolute", left: cravaX, top: bcy, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                  colors={[corBarra, corLasca]} count={14} spread={165} />
      </div>
      <Flash opacity={flash * fade} color={corBarra}
             at={`${((cravaX / 1920) * 100).toFixed(1)}% ${((bcy / 1080) * 100).toFixed(1)}%`} />
    </AbsoluteFill>
  );
};

export const ultimoPorCentoDefaults: Props = {
  durF: 144,
  impactFrame: 12,
  transparent: false,
  fundo: KIN.bg,
  barraCaixa: [260, 200, 1660, 310],
  barraPct: 99,
  lascaPx: 8,
  tiquesPasso: 81,
  rotulo: "99%",
  rotuloPx: 96,
  rotuloY: 420,
  agenteCaixa: [700, 600, 1220, 980],
  vaos: 4,
  vaosCheiosInicial: 3,
  placaGlifo: "gradeCalendario4x3",
  placaCelulaMarcada: true,
  placaW: 180,
  placaH: 140,
  placaFrameEntra: 40,
  placaFrameAcopla: 110,
  acoplamento: "magnetico",
  aneisCampo: 2,
  corBarra: KIN.gold,
  corAgente: KIN.cyan,
  corLasca: KIN.cyan,
};
