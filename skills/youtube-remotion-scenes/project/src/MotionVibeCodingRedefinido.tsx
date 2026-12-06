import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

export const vibeCodingRedefinidoSchema = z.object({
  durF: z.number(), transparent: z.boolean(), impactFrame: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  cx: z.number(), cy: z.number(), rNucleo: z.number(), rSatelite: z.number(), rAnel: z.number(),
  scrimOp: z.number(), fadeOutF: z.number(),
  rotulo: z.string(), rotuloPx: z.number(), rotuloY: z.number(),
  corPeca: z.string(), corPulso: z.string(), corMorto: z.string(),
});
export type VibeCodingRedefinidoProps = z.infer<typeof vibeCodingRedefinidoSchema>;
export const vibeCodingRedefinidoDefaults: VibeCodingRedefinidoProps = {
  durF: 297, transparent: true, impactFrame: 252,
  zonaX: 0, zonaY: 0, zonaW: 440, zonaH: 520,
  cx: 220, cy: 250, rNucleo: 46, rSatelite: 144, rAnel: 184,
  scrimOp: 0.62, fadeOutF: 11,
  rotulo: "vibe coding", rotuloPx: 40, rotuloY: 478,
  corPeca: KIN.gold, corPulso: KIN.cyan, corMorto: "#5A626D",
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const p01 = (f: number, f0: number, n: number, e = SUCK) =>
  interpolate(f - f0, [0, n], [0, 1], { ...clamp, easing: e });
const SANS = "Inter, system-ui, sans-serif";

const SATS = [
  { ang: -90, glifo: "terminal", encaixa: 106 },
  { ang: -30, glifo: "engrenagem", encaixa: 164 },
  { ang: 60, glifo: "pagina", encaixa: 191 },
  { ang: 120, glifo: "balao-fala", encaixa: 223 },
  { ang: -150, glifo: "bloco", encaixa: 252 },
] as const;

export const MotionVibeCodingRedefinido: React.FC<VibeCodingRedefinidoProps> = ({
  durF, transparent, impactFrame, zonaX, zonaY, zonaW, zonaH, cx, cy, rNucleo, rSatelite, rAnel,
  scrimOp, fadeOutF, rotulo, rotuloPx, rotuloY, corPeca, corPulso, corMorto,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = c01((durF - 1 - frame) / Math.max(1, fadeOutF));
  const imp = useImpact(frame, fps, impactFrame, { shake: 3, pulse: 0.14 });
  const G = "url(#vc-glow)";

  const nasceNucleo = p01(frame, 0, 10, SUCK);
  const respiro = 1 + 0.04 * Math.sin((frame / 30) * 0.9 * Math.PI * 2);
  const pulsoSo = frame >= 55 && frame < 69 ? 0.1 * Math.sin(((frame - 55) / 14) * Math.PI) : 0;
  const cotos = p01(frame, 124, 6, OUT);
  const rot = p01(frame, 12, 6, OUT);
  const anel = p01(frame, 274, 10, OUT);
  const pulsoAnel = frame >= 280 ? ((frame - 280) / 16) % 1 : -1;

  const xy = (ang: number, r: number) => {
    const a = (ang * Math.PI) / 180;
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  };

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={0} fadeT={0} fadeR={40} fadeB={40}
        op={scrimOp * fade} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} opacity={fade}
        transform={`translate(${imp.shakeX},${imp.shakeY})`}>
        <defs><GlowDefs id="vc-glow" std={3.6} /></defs>

        {anel > 0.01 ? (
          <circle cx={cx} cy={cy} r={rAnel} fill="none" stroke={corPeca} strokeWidth={2.2}
            strokeOpacity={0.85} pathLength={1000}
            strokeDasharray={anel < 0.999 ? 1000 : undefined}
            strokeDashoffset={anel < 0.999 ? 1000 * (1 - anel) : undefined} filter={G} />
        ) : null}
        {pulsoAnel >= 0 && pulsoAnel <= 1 && anel > 0.9 ? (() => {
          const p = xy(-90 + pulsoAnel * 360, rAnel);
          return <circle cx={p.x} cy={p.y} r={5} fill={corPulso} filter={G} />;
        })() : null}

        {SATS.map((s, i) => {
          const enc = p01(frame, s.encaixa, 6, SNAP);
          const coto = i === 0 ? 1 : cotos;
          if (coto <= 0.01) return null;
          const rIn = rNucleo + 4;
          const rOut = rIn + (i === 0 ? 70 : 24 + 46 * enc) * (i === 0 ? enc : 1) || rIn;
          const compr = i === 0 ? rIn + 70 * enc : rIn + 24 * coto + 46 * enc;
          const a = xy(s.ang, rIn);
          const b = xy(s.ang, compr);
          const cSat = xy(s.ang, rSatelite);
          const pulso = frame >= s.encaixa && frame < s.encaixa + 10
            ? (frame - s.encaixa) / 10 : -1;
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={enc > 0.05 ? corPeca : corMorto} strokeWidth={enc > 0.05 ? 3 : 2.4}
                strokeLinecap="round" opacity={enc > 0.05 ? 0.95 : 0.75} />
              {pulso >= 0 ? (() => {
                const p = xy(s.ang, rIn + (rSatelite - rIn) * pulso);
                return <circle cx={p.x} cy={p.y} r={4.5} fill={corPulso} opacity={1 - pulso} filter={G} />;
              })() : null}
              {enc > 0.02 ? (
                <g transform={`translate(${cSat.x} ${cSat.y}) scale(${Math.min(1.08, enc) * (i === 4 ? 1 + imp.pulse : 1)})`}
                  opacity={enc}>
                  <Glifo nome={s.glifo} cor={corPeca} tam={56} peso={2.1} filtro={G} />
                </g>
              ) : null}
            </g>
          );
        })}

        <g transform={`translate(${cx} ${cy}) scale(${nasceNucleo * (respiro + pulsoSo + imp.pulse * 0.5)})`}
          opacity={nasceNucleo}>
          <circle cx={0} cy={0} r={rNucleo} fill={corPulso} fillOpacity={0.1} stroke={corPulso}
            strokeWidth={3} filter={G} />
          <Glifo nome="nucleo" cor={corPulso} tam={rNucleo * 1.5} peso={2} filtro={G} />
        </g>

        {rot > 0.02 ? (
          <g opacity={rot}>
            <ellipse cx={cx} cy={rotuloY} rx={130} ry={30} fill="#0B0D12" opacity={0.55} />
            <text x={cx} y={rotuloY} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
              fontWeight={800} fontSize={rotuloPx} fill={corPeca}
              style={{ paintOrder: "stroke", stroke: "#0B0D12", strokeWidth: 7, strokeLinejoin: "round" }}>
              {rotulo}
            </text>
          </g>
        ) : null}
      </svg>
      <AbsoluteFill style={{
        background: `radial-gradient(18% 22% at 11% 24%, rgba(255,194,75,${imp.flash * fade}), transparent 62%)`,
        mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};
