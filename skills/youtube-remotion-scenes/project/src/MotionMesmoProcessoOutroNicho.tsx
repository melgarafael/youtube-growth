import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";

export const mesmoProcessoSchema = z.object({
  durF: z.number().default(141),
  soltaFrame: z.number().default(12),
  travas: z.array(z.number()).default([47, 78, 99]),
  entradas: z.array(z.number()).default([37, 70, 91]),
  picoFrame: z.number().default(115),
  cx: z.number().default(1520),
  cy: z.number().default(430),
  fileiraY: z.number().default(596),
  passo: z.number().default(162),
  escMini: z.number().default(0.34),
  corElo: z.string().default(KIN.gold),
  corBase: z.string().default(KIN.cyan),
  corPulso: z.string().default(KIN.green),
  scrim: z.number().default(0.88),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof mesmoProcessoSchema>;

const ELO_W = 84, ELO_H = 54, ELO_PASSO = 102, MEIA = 195;
const ELOS_X = [-153, -51, 51, 153];

const glifo = (i: number, cor: string, k = 1) => {
  if (i === 0) return <path d="M -13 6 h 26 v 12 h -26 z M -16 -8 h 32 l -5 14 h -22 z" fill="none" stroke={cor} strokeWidth={2.6 * k} />;
  if (i === 1) return <path d="M -5 -14 h 10 v 9 h 9 v 10 h -9 v 9 h -10 v -9 h -9 v -10 h 9 z" fill="none" stroke={cor} strokeWidth={2.6 * k} />;
  if (i === 2) return (
    <g fill="none" stroke={cor} strokeWidth={2.6 * k}>
      <circle cx={0} cy={0} r={9} />
      {[0, 60, 120, 180, 240, 300].map((g) => {
        const r = (g * Math.PI) / 180;
        return <line key={g} x1={Math.cos(r) * 11} y1={Math.sin(r) * 11} x2={Math.cos(r) * 16} y2={Math.sin(r) * 16} />;
      })}
    </g>
  );
  return <path d="M -15 2 l 15 -14 l 15 14 v 14 h -30 z" fill="none" stroke={cor} strokeWidth={2.6 * k} />;
};

export const MotionMesmoProcessoOutroNicho: React.FC<Props> = ({
  durF, soltaFrame, travas, entradas, picoFrame, cx, cy, fileiraY, passo, escMini,
  corElo, corBase, corPulso, scrim, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, picoFrame, { shake: 2.2, pulse: 0.06 });

  const entra = interpolate(frame, [0, 6], [0, 1], { ...clamp, easing: OUT });
  const saida = interpolate(frame, [durF - 6, durF - 1], [1, 0], clamp);

  const lift = interpolate(
    frame,
    [0, soltaFrame, soltaFrame + 5, entradas[0] + 5, travas[0], travas[0] + 15,
      entradas[1] - 4, travas[1] - 4, travas[1], travas[1] + 8, entradas[2] - 2, travas[2] - 3,
      travas[2], durF],
    [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    { ...clamp, easing: SNAP },
  );
  const alturaLift = Math.max(-4, lift * 46);

  const corridas: [number, number][] = [[2, 14], [travas[0] + 6, travas[0] + 26],
    [travas[1] + 5, travas[1] + 21], [travas[2] + 4, travas[2] + 17]];
  const pulsoCorrente = (() => {
    for (const [a, b] of corridas) {
      if (frame >= a && frame <= b) return interpolate(frame, [a, b], [0, 1], { ...clamp, easing: OUT });
    }
    return null;
  })();

  const junta = interpolate(frame - picoFrame, [0, 11], [0, 1], { ...clamp, easing: OUT });
  const slotX = (i: number) => cx + (i - 1.5) * passo;
  const escala = interpolate(junta, [0, 1], [1, escMini], clamp);
  const vivaX = interpolate(junta, [0, 1], [cx, slotX(3)], clamp);
  const vivaY = interpolate(junta, [0, 1], [cy, fileiraY], clamp);

  const varre = interpolate(frame - (picoFrame + 4), [0, 12], [0, 1], { ...clamp, easing: OUT });
  const varreX = interpolate(varre, [0, 1], [slotX(0) - MEIA * escMini, slotX(3) + MEIA * escMini], clamp);
  const pulsoNoSlot = (i: number) => {
    if (varre <= 0.001 || varre >= 0.999) return null;
    const hw = MEIA * escMini;
    const p = (varreX - (slotX(i) - hw)) / (2 * hw);
    return p >= 0 && p <= 1 ? p : null;
  };

  const saiEm = (i: number) => (i === 3 ? null : i === 0 ? entradas[0] : entradas[i]);
  const baseDX = (i: number) => {
    const ent = i === 0 ? null : entradas[i - 1];
    const durEnt = [10, 10, 8, 6][i];
    return ent === null ? 0 : interpolate(frame - ent, [0, durEnt], [900, 0], { ...clamp, easing: SNAP });
  };
  const baseDY = (i: number) => {
    const sai = saiEm(i);
    return sai === null ? 0 : interpolate(frame - sai, [0, 11], [0, 170], { ...clamp, easing: SUCK });
  };
  const baseOp = (i: number) => {
    const sai = saiEm(i);
    const orfa = i === 0 ? interpolate(frame - soltaFrame, [0, 8], [1, 0.42], clamp) : 1;
    const some = sai === null ? 1 : interpolate(frame - sai, [1, 10], [1, 0], clamp);
    return orfa * some;
  };

  const halo = "drop-shadow(0 0 3px rgba(0,0,0,1)) drop-shadow(0 0 9px rgba(0,0,0,0.95)) drop-shadow(0 0 22px rgba(0,0,0,0.8))";

  const Corrente = ({ p, op = 1, k = 1 }: { p: number | null; op?: number; k?: number }) => (
    <g opacity={op}>
      {[0, 1, 2].map((j) => (
        <rect key={j} x={ELOS_X[j] + ELO_W / 2 - 2} y={-7} width={ELO_PASSO - ELO_W + 4} height={14}
          rx={7} fill="rgba(255,194,75,0.35)" stroke={corElo} strokeWidth={2 * k} />
      ))}
      {ELOS_X.map((ex, j) => {
        const aceso = p === null ? 0 : Math.max(0, 1 - Math.abs(p - (j + 0.5) / 4) * 5.2);
        return (
          <rect key={j} x={ex - ELO_W / 2} y={-ELO_H / 2} width={ELO_W} height={ELO_H} rx={14}
            fill={aceso > 0.05 ? "rgba(59,208,122,0.24)" : "rgba(255,194,75,0.14)"}
            stroke={aceso > 0.05 ? corPulso : corElo} strokeWidth={3.4 * k}
            filter="url(#mpGlowFino)" />
        );
      })}
      {p !== null && (
        <circle cx={-MEIA + 2 * MEIA * p} cy={0} r={13 * Math.min(k, 1.7)} fill={corPulso} opacity={0.95}
          filter="url(#mpGlow)" />
      )}
    </g>
  );

  const Base = ({ i, op = 1, k = 1 }: { i: number; op?: number; k?: number }) => (
    <g opacity={op}>
      <rect x={-220} y={40} width={440} height={30} rx={11} fill="rgba(11,13,18,0.6)"
        stroke={corBase} strokeWidth={2.8 * k} filter="url(#mpGlowFino)" />
      {[-170, 170].map((px) => (
        <rect key={px} x={px - 7} y={26} width={14} height={16} rx={4} fill={corBase} opacity={0.75} />
      ))}
      <g transform="translate(0 110)">
        <circle cx={0} cy={0} r={27} fill="rgba(11,13,18,0.55)" stroke={corBase} strokeWidth={2.4 * k}
          opacity={0.8} />
        {glifo(i, corBase, k)}
      </g>
    </g>
  );

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>

      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: saida }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, filter: halo }}>
          <defs>
            <GlowDefs id="mpGlow" std={5} />
            <GlowDefs id="mpGlowFino" std={2.2} />
            <filter id="mpScrim" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur in="SourceAlpha" stdDeviation={13} result="b1" />
              <feComponentTransfer in="b1" result="d1">
                <feFuncA type="linear" slope={7} />
              </feComponentTransfer>
              <feGaussianBlur in="SourceAlpha" stdDeviation={62} result="b2" />
              <feComponentTransfer in="b2" result="d2">
                <feFuncA type="linear" slope={9} />
              </feComponentTransfer>
              <feComposite in="d1" in2="d2" operator="over" result="d" />
              <feFlood floodColor="#07090E" floodOpacity={scrim} result="c" />
              <feComposite in="c" in2="d" operator="in" />
            </filter>
          </defs>
          <use href="#mp-desenho" filter="url(#mpScrim)" />
          <g id="mp-desenho">

          {junta > 0.01 && [0, 1, 2].map((i) => {
            const n = interpolate(frame - (picoFrame + i * 2), [0, 9], [0, 1], { ...clamp, easing: OUT });
            if (n < 0.01) return null;
            return (
              <g key={`u${i}`} opacity={n}
                transform={`translate(${slotX(i)} ${fileiraY}) scale(${escMini * interpolate(n, [0, 1], [0.72, 1], clamp)})`}>
                <Base i={i} k={1 / escMini} />
                <Corrente p={pulsoNoSlot(i)} k={1 / escMini} />
              </g>
            );
          })}

          <g transform={`translate(${vivaX} ${vivaY}) scale(${escala * (1 + pulse * 0.5)})`}
            opacity={interpolate(frame, [0, 8], [0, 1], clamp)}>
            {[0, 1, 2, 3].map((i) => {
              const op = junta > 0.01 ? (i === 3 ? 1 : 0) : baseOp(i);
              if (op < 0.02) return null;
              return (
                <g key={`b${i}`}
                  transform={`translate(${junta > 0.01 ? 0 : baseDX(i)} ${junta > 0.01 ? 0 : baseDY(i)})`}>
                  <Base i={i} op={op} k={1 / escala} />
                </g>
              );
            })}
            <g transform={`translate(0 ${-alturaLift * (1 - junta)})`}>
              <Corrente p={junta > 0.01 ? pulsoNoSlot(3) : pulsoCorrente} k={1 / escala} />
            </g>
          </g>
          </g>
        </svg>

        <div style={{ position: "absolute", left: slotX(3) + MEIA * escMini, top: fileiraY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoFrame + 12} colors={[corPulso, corElo]}
            count={12} spread={120} />
        </div>
      </AbsoluteFill>

      <div style={{
        position: "absolute", left: cx - 420, top: fileiraY - 360, width: 840, height: 720,
        background: `radial-gradient(50% 50% at 50% 50%, ${corPulso}, transparent 62%)`,
        opacity: flash * 0.55, mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

export const mesmoProcessoDefaults: Props = mesmoProcessoSchema.parse({});
