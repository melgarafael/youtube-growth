import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";

export const timeAssumeOsPostosSchema = z.object({
  durF: z.number().default(96),
  ocupaFrame: z.number().default(12),
  ocupa2Frame: z.number().default(21),
  impactFrame: z.number().default(39),
  chaoFrame: z.number().default(69),
  cx: z.number().default(1505),
  cy: z.number().default(500),
  colGap: z.number().default(212),
  rowGap: z.number().default(92),
  postoW: z.number().default(168),
  postoH: z.number().default(116),
  pernaF: z.number().default(9),
  corPosto: z.string().default(KIN.cyan),
  corFicha: z.string().default(KIN.gold),
  scrim: z.number().default(0.9),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof timeAssumeOsPostosSchema>;

const ORDEM = [0, 2, 4, 5, 3, 1];
const PRIMEIRA_LEVA = [0, 2, 4];

export const MotionTimeAssumeOsPostos: React.FC<Props> = ({
  durF, ocupaFrame, ocupa2Frame, impactFrame, chaoFrame, cx, cy, colGap, rowGap,
  postoW, postoH, pernaF, corPosto, corFicha, scrim, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.0, pulse: 0.06 });

  const entra = interpolate(frame, [0, 6], [0, 1], { ...clamp, easing: OUT });
  const saida = interpolate(frame, [durF - 8, durF - 1], [1, 0], clamp);

  const postos = Array.from({ length: 6 }, (_, i) => ({
    x: cx + ((i % 3) - 1) * colGap,
    y: cy + (i < 3 ? -rowGap : rowGap),
  }));

  const SEGUNDA_LEVA = [1, 3, 5];
  const chegaEm = (i: number) =>
    PRIMEIRA_LEVA.includes(i) ? ocupaFrame : ocupa2Frame + SEGUNDA_LEVA.indexOf(i) * 3;

  const emVoo = [0, 1, 2].map((k) => {
    const t0 = impactFrame + k * 3;
    const dt = frame - t0;
    if (dt < 0) return null;
    const leg = k * 2 + Math.floor(dt / pernaF);
    const u = (dt % pernaF) / pernaF;
    const de = postos[ORDEM[leg % 6]];
    const para = postos[ORDEM[(leg + 1) % 6]];
    const e = interpolate(u, [0, 1], [0, 1], { easing: SUCK, ...clamp });
    const arco = Math.sin(Math.PI * e) * 74;
    const x = de.x + (para.x - de.x) * e;
    const y = de.y + (para.y - de.y) * e - arco;
    const vel = Math.hypot(para.x - de.x, para.y - de.y) / pernaF;
    const ang = (Math.atan2(para.y - de.y, para.x - de.x) * 180) / Math.PI;
    return { x, y, vel, ang, nasce: interpolate(dt, [0, 5], [0, 1], clamp) };
  });

  const recebeu = (p: number) => {
    let m = 0;
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 10; j++) {
        if (ORDEM[(k * 2 + j + 1) % 6] !== p) continue;
        const at = impactFrame + k * 3 + (j + 1) * pernaF;
        m = Math.max(m, interpolate(frame - at, [0, 3, 14], [0, 1, 0], clamp));
      }
    }
    return m;
  };

  const chao = interpolate(frame - chaoFrame, [0, 16], [0, 1], { ...clamp, easing: OUT });
  const chaoW = (colGap * 2 + postoW + 64) * chao;

  const halo = "drop-shadow(0 0 12px rgba(0,0,0,0.9)) drop-shadow(0 0 4px rgba(0,0,0,0.95))";

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <div style={{
        position: "absolute", left: cx - 420, top: cy - 380, width: 840, height: 760,
        background: `radial-gradient(50% 50% at 50% 50%, rgba(7,9,14,${scrim}) 40%, rgba(7,9,14,0) 78%)`,
        opacity: entra * saida, pointerEvents: "none",
      }} />

      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: saida }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, filter: halo }}>
          <defs>
            <GlowDefs id="postoGlow" std={5} />
            <GlowDefs id="postoGlowFino" std={2.2} />
          </defs>

          {chao > 0.01 && (
            <g opacity={chao}>
              <rect x={cx - chaoW / 2} y={cy - rowGap - postoH / 2 - 34}
                width={chaoW} height={rowGap * 2 + postoH + 68} rx={26}
                fill="rgba(255,194,75,0.10)" stroke={corFicha} strokeWidth={3}
                filter="url(#postoGlowFino)" />
            </g>
          )}

          {postos.map((p, i) => {
            const ch = chegaEm(i);
            const trava = interpolate(frame - ch, [0, 9], [0, 1], { ...clamp, easing: SNAP });
            const ocupado = frame >= ch;
            const rec = recebeu(i);
            const s = 1 + rec * 0.07 + (ocupado ? pulse * 0.5 : 0);

            const fromX = 2040 + (i % 3) * 60;
            const fromY = 150 + (i % 2) * 90;
            const fx = fromX + (p.x - fromX) * trava;
            const fy = fromY + (p.y - fromY) * trava;
            return (
              <g key={i}>
                <rect x={p.x - postoW / 2} y={p.y - postoH / 2} width={postoW} height={postoH} rx={16}
                  fill="rgba(11,13,18,0.55)" stroke={ocupado ? corPosto : KIN.ink}
                  strokeWidth={ocupado ? 3.4 : 3}
                  strokeDasharray={ocupado ? "none" : "13 11"}
                  opacity={(ocupado ? 0.55 + 0.45 * trava : 0.72) * entra}
                  filter={ocupado ? "url(#postoGlowFino)" : undefined} />
                {trava > 0.01 && (
                  <g transform={`translate(${fx} ${fy}) scale(${s})`} opacity={Math.min(1, trava * 2.4)}>
                    <rect x={-52} y={-32} width={104} height={64} rx={13}
                      fill="rgba(77,208,225,0.22)" stroke={corPosto} strokeWidth={3.2}
                      filter="url(#postoGlow)" />
                    <circle cx={-22} cy={-4} r={13} fill={corPosto} opacity={0.95} />
                    <path d={`M -40 22 q 18 -20 36 0`} fill="none" stroke={corPosto}
                      strokeWidth={3.2} strokeLinecap="round" />
                    <rect x={6} y={-14} width={36} height={5} rx={2.5} fill={corPosto} opacity={0.85} />
                    <rect x={6} y={0} width={26} height={5} rx={2.5} fill={corPosto} opacity={0.6} />
                  </g>
                )}
                {rec > 0.02 && (
                  <rect x={p.x - postoW / 2 - 7} y={p.y - postoH / 2 - 7} width={postoW + 14}
                    height={postoH + 14} rx={20} fill="none" stroke={corFicha} strokeWidth={3.4}
                    opacity={rec * 0.9} filter="url(#postoGlow)" />
                )}
              </g>
            );
          })}

          {emVoo.map((f, k) =>
            !f ? null : (
              <g key={`v${k}`} transform={`translate(${f.x} ${f.y}) rotate(${f.ang})`} opacity={f.nasce}>
                <ellipse cx={0} cy={0} rx={13 + f.vel * 0.42} ry={11} fill="rgba(255,194,75,0.45)"
                  filter="url(#postoGlow)" />
                <ellipse cx={0} cy={0} rx={12} ry={11} fill={corFicha} />
                <ellipse cx={0} cy={0} rx={5} ry={5} fill="#FFF3D4" />
              </g>
            ),
          )}
        </svg>

        <div style={{ position: "absolute", left: postos[4].x, top: postos[4].y, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.cyan]}
            count={12} spread={140} />
        </div>
      </AbsoluteFill>
      <div style={{
        position: "absolute", left: cx - 360, top: cy - 360, width: 720, height: 720,
        background: `radial-gradient(50% 50% at 50% 50%, ${corPosto}, transparent 62%)`,
        opacity: flash * 0.85, mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

export const timeAssumeOsPostosDefaults: Props = timeAssumeOsPostosSchema.parse({});
