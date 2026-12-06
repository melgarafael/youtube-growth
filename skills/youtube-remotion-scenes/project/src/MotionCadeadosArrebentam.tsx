import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { Traco, useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const cadeadosSchema = z.object({
  durF: z.number().default(84),
  impactFrame: z.number().default(12),
  lajes: z.number().default(6),
  cadeados: z.number().default(6),

  fAvanca: z.number().default(18),

  escalaFinal: z.number().default(1.22),

  fRicocheteCadeados: z.number().default(40),

  fCamadasAcendem: z.number().default(57),
  corLaje: z.string().default(KIN.gold),
  corTrava: z.string().default(KIN.red),

  rotulos: z.array(z.string()).default([]),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof cadeadosSchema>;

const X0 = 420;
const X1 = 1400;
const Y0 = 130;
const Y1 = 891;
const LOCK_X = 1452;
const CX = (X0 + X1) / 2;
const CY = 510;
const CENTRO = 960;
const CHAO = 985;

const Cadeado: React.FC<{ cor: string; abre: number }> = ({ cor, abre }) => (
  <g>
    <g transform={`rotate(${78 * abre} 17 -2) translate(0 ${-13 * abre})`}>
      <path d="M -17 -2 L -17 -16 A 17 17 0 0 1 17 -16 L 17 -2" fill="none" stroke={cor}
            strokeWidth={12} strokeLinecap="round" opacity={0.18} />
      <path d="M -17 -2 L -17 -16 A 17 17 0 0 1 17 -16 L 17 -2" fill="none" stroke={cor}
            strokeWidth={7} strokeLinecap="round" />
    </g>
    <rect x={-29} y={-2} width={58} height={48} rx={8} fill={cor} fillOpacity={0.14}
          stroke={cor} strokeWidth={11} opacity={0.18} />
    <rect x={-29} y={-2} width={58} height={48} rx={8} fill={cor} fillOpacity={0.14}
          stroke={cor} strokeWidth={5} />
    <circle cx={0} cy={17} r={5.5} fill="none" stroke={cor} strokeWidth={4} />
    <path d="M 0 22 L 0 33" stroke={cor} strokeWidth={4} strokeLinecap="round" />
  </g>
);

const voo = (t: number, vx: number, vy: number, g: number, py: number) => {
  const disc = vy * vy + 2 * g * (CHAO - py);
  const tHit = disc > 0 ? (-vy + Math.sqrt(disc)) / g : 1e6;
  if (t <= tHit) {
    return { x: vx * t, y: vy * t + 0.5 * g * t * t, vy: vy + g * t, tHit };
  }

  const vyHit = -(vy + g * tHit) * 0.3;
  const dt = t - tHit;
  return {
    x: vx * tHit + vx * 3 * dt,
    y: CHAO - py + vyHit * dt + 0.5 * g * dt * dt,
    vy: vyHit + g * dt,
    tHit,
  };
};

export const MotionCadeadosArrebentam: React.FC<Props> = ({
  durF, impactFrame, lajes, cadeados, fAvanca, escalaFinal,
  fRicocheteCadeados, fCamadasAcendem, corLaje, corTrava, rotulos, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(durF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 4.2, pulse: 0.14 });

  const flashPico = interpolate(frame, [impactFrame - 4, impactFrame, impactFrame + 8], [0, 0.42, 0], clamp);

  const n = Math.max(2, Math.round(lajes));
  const total = Y1 - Y0;
  const gap = total * 0.048;
  const h = (total - gap * (n - 1)) / n;
  const w = X1 - X0;

  const av = (f: number) =>
    interpolate(f, [fAvanca, fAvanca + 42], [0, 1], { ...clamp, easing: SUCK });

  const resid = (f: number) => av(f) + Math.max(0, f - (fAvanca + 40)) * 0.004;
  const tAv = resid(frame);
  const dAv = tAv - resid(frame - 1);
  const recentra = (CENTRO - CX) * Math.min(1, tAv);

  const pulseS = 1 + pulse;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corLaje} />}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", inset: 0 }}>
        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>

          {(() => {
            const p = interpolate(frame, [2, 11], [0, 1], clamp);

            const op = frame < impactFrame - 1
              ? Math.min(1, interpolate(frame, [2, 8], [0.5, 0.8], clamp)
                          + interpolate(frame, [impactFrame - 5, impactFrame - 1], [0, 0.2], clamp))
              : 0;
            return op <= 0.01 ? null : (
              <Traco x1={LOCK_X} y1={96} x2={LOCK_X} y2={926} p={p} w={4} cor={corTrava}
                     opacity={op} halo />
            );
          })()}

          {Array.from({ length: n }, (_, i) => {
            const yc = Y0 + i * (h + gap) + h / 2;

            const e = spring({ frame: frame - i, fps, config: { damping: 14, mass: 0.55, stiffness: 210 } });
            const sEnt = interpolate(e, [0, 1], [0.92, 1], clamp);
            const opEnt = interpolate(frame, [i, i + 5], [0, 1], clamp);

            const k = 1 + 0.55 * (i / (n - 1));
            const sAdv = 1 + (escalaFinal - 1) * k * tAv;
            const dy = (yc - CY) * 0.14 * k * tAv;
            const blur = Math.min(6, k * dAv * 45);

            const ordem = n - 1 - i;
            const fAcende = fAvanca + (fCamadasAcendem - fAvanca) * (ordem / (n - 1));
            const glow = interpolate(frame, [fAcende, fAcende + 7], [0, 1], { ...clamp, easing: OUT });

            const strokeOp = 0.62 + 0.38 * glow;
            const fillOp = 0.045 + 0.075 * glow;
            const sw = 6 + 3.5 * glow;

            const seams = Array.from({ length: 5 }, (_, j) => {
              const x = X0 + (w * (j + 1)) / 6;
              return `M ${x} ${yc - h / 2} L ${x} ${yc - h / 2 + 22} M ${x} ${yc + h / 2} L ${x} ${yc + h / 2 - 22}`;
            }).join(" ");

            return (
              <g key={i}
                 opacity={opEnt}
                 style={blur > 0.15 ? { filter: `blur(${blur}px)` } : undefined}
                 transform={`translate(${recentra} ${dy}) translate(${CX} ${CY}) scale(${sEnt * sAdv * pulseS}) translate(${-CX} ${-CY})`}>
                <rect x={X0} y={yc - h / 2} width={w} height={h} rx={10} fill="none"
                      stroke={corLaje} strokeWidth={18 + 8 * glow} opacity={(0.07 + 0.30 * glow) * strokeOp} />
                <rect x={X0} y={yc - h / 2} width={w} height={h} rx={10}
                      fill={corLaje} fillOpacity={fillOp}
                      stroke={corLaje} strokeWidth={sw} opacity={strokeOp} />
                <path d={seams} stroke={corLaje} strokeWidth={3} opacity={strokeOp * 0.7} fill="none" />
                <circle cx={X0} cy={yc} r={9} fill={corLaje} opacity={strokeOp} />
                {rotulos[i] ? (
                  <text x={X0 + 34} y={yc + 13} fill={corLaje} opacity={strokeOp}
                        fontFamily={SANS} fontWeight={800} fontSize={38} letterSpacing={1}>
                    {rotulos[i].toUpperCase()}
                  </text>
                ) : null}
              </g>
            );
          })}

          {Array.from({ length: Math.min(cadeados, n) }, (_, i) => {
            const yc = Y0 + i * (h + gap) + h / 2;
            const py = yc - 22;

            const e = spring({ frame: frame - i * 0.8 - 1, fps, config: { damping: 15, mass: 0.5, stiffness: 240 } });
            const opEnt = interpolate(frame, [i * 0.8 + 1, i * 0.8 + 5], [0, 1], clamp);
            const sEnt = interpolate(e, [0, 1], [0.7, 1], clamp);

            const abre = interpolate(frame, [impactFrame - 2, impactFrame + 2], [0, 1], { ...clamp, easing: OUT });
            const tv = Math.max(0, frame - impactFrame);
            const vx = 3 + i * 1.7;

            const tAlvo = Math.max(6, fRicocheteCadeados - impactFrame);
            const vy = -14;
            const dMeio = CHAO - (Y0 + ((n - 1) / 2) * (h + gap) + h / 2 - 22);
            const g = (2 * (dMeio - vy * tAlvo)) / (tAlvo * tAlvo);
            const { x, y, vy: vyN, tHit } = frame > impactFrame ? voo(tv, vx, vy, g, py)
              : { x: 0, y: 0, vy: 0, tHit: 1e6 };
            const spin = tv * (6 + i * 2);
            const mb = Math.min(5, Math.hypot(vx, vyN) / 6);

            const opVoo = interpolate(tv, [tAlvo + 10, tAlvo + 24], [1, 0], clamp);

            const est = interpolate(frame, [impactFrame - 2, impactFrame + 9], [0, 1], { ...clamp, easing: OUT });

            const bate = tHit > 1e5 ? 0 : interpolate(tv, [tHit, tHit + 9], [0, 1], clamp);

            return (
              <g key={i} opacity={opEnt * opVoo}>
                <g transform={`translate(${LOCK_X + x} ${py + y}) rotate(${spin}) scale(${sEnt})`}
                   style={tv > 0 && mb > 0.6 ? { filter: `blur(${mb}px)` } : undefined}>
                  <Cadeado cor={corLaje} abre={abre} />
                </g>
                {frame >= impactFrame - 2 && est < 1 ? (
                  <circle cx={LOCK_X} cy={py + 22} r={14 + 76 * est} fill="none"
                          stroke={corLaje} strokeWidth={6 * (1 - est)} opacity={(1 - est) * 0.9} />
                ) : null}
                {bate > 0 && bate < 1 ? (
                  <g opacity={(1 - bate) * 0.95}>
                    <ellipse cx={LOCK_X + vx * tHit} cy={CHAO + 46} rx={16 + 62 * bate} ry={5 + 12 * bate}
                             fill="none" stroke={corLaje} strokeWidth={5 * (1 - bate)} />
                    <path d={`M ${LOCK_X + vx * tHit - 40} ${CHAO + 46} L ${LOCK_X + vx * tHit + 40} ${CHAO + 46}`}
                          stroke={corLaje} strokeWidth={5} strokeLinecap="round" />
                  </g>
                ) : null}
              </g>
            );
          })}
        </g>
      </svg>

      <div style={{ position: "absolute", left: CX, top: CY, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                  colors={[corLaje, corTrava]} count={18} spread={230} />
      </div>
      <Flash opacity={Math.max(flash, flashPico)} color={corLaje} at="62% 47%" />
    </AbsoluteFill>
  );
};

export const cadeadosDefaults: Props = {
  durF: 84,
  impactFrame: 12,
  lajes: 6,
  cadeados: 6,
  fAvanca: 18,
  escalaFinal: 1.22,
  fRicocheteCadeados: 40,
  fCamadasAcendem: 57,
  corLaje: KIN.gold,
  corTrava: KIN.red,
  rotulos: [],
};
