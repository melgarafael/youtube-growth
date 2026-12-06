import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";

export const prazoQueimaSchema = z.object({
  durF: z.number().default(132),
  brasaFrame: z.number().default(12),
  quebra1Frame: z.number().default(35),
  quebra2Frame: z.number().default(72),
  aquecFrame: z.number().default(89),
  cx: z.number().default(1540),
  fichaY: z.number().default(716),
  passo: z.number().default(150),
  fichaW: z.number().default(132),
  fichaH: z.number().default(78),

  propostaBase: z.array(z.number()).default([400, 520, 440, 390]),
  propostaH: z.number().default(92),
  quente: z.number().default(1),
  corMorna: z.string().default(KIN.gold),
  corBrasa: z.string().default(KIN.red),
  scrim: z.number().default(0.88),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof prazoQueimaSchema>;

export const MotionPrazoQueimaSemNinguemVer: React.FC<Props> = ({
  durF, brasaFrame, quebra1Frame, quebra2Frame, aquecFrame, cx, fichaY, passo, fichaW, fichaH,
  propostaBase, propostaH, quente, corMorna, corBrasa, scrim, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, quebra1Frame, { shake: 2.6, pulse: 0.05 });

  const saida = interpolate(frame, [durF - 7, durF - 1], [1, 0], clamp);

  const N = 4;
  const topo = fichaY - fichaH / 2;
  const fichas = Array.from({ length: N }, (_, i) => {
    const x = cx + (i - (N - 1) / 2) * passo;
    const base = propostaBase[i] ?? 391;
    return { x, base, pavio: topo - base };
  });

  const quebraDe = (i: number) => (i === 0 ? quebra1Frame : i === 2 ? quebra2Frame : null);

  const progressoBrasa = (i: number) => {
    const nasce = brasaFrame + i * 2;
    const q = quebraDe(i);
    if (q !== null) return interpolate(frame, [nasce, q], [0, 1], { ...clamp, easing: SUCK });
    if (i === quente) {
      return interpolate(frame, [nasce, aquecFrame - 10, aquecFrame + 8, durF + 2],
        [0, 0.10, 0.35, 0.985], clamp);
    }
    return interpolate(frame, [nasce, durF], [0, 0.55], { ...clamp, easing: SUCK });
  };

  const halo = "drop-shadow(0 0 3px rgba(0,0,0,1)) drop-shadow(0 0 9px rgba(0,0,0,0.95)) drop-shadow(0 0 22px rgba(0,0,0,0.8))";

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>

      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: saida }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, filter: halo }}>
          <defs>
            <GlowDefs id="pqGlow" std={5} />
            <GlowDefs id="pqGlowFino" std={2.2} />
            <filter id="pqScrim" x="-40%" y="-40%" width="180%" height="180%">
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
          <use href="#pq-desenho" filter="url(#pqScrim)" />
          <g id="pq-desenho">

          {fichas.map((f, i) => {
            const nasceF = i * 2;
            const nasce = interpolate(frame - nasceF, [0, 8], [0, 1], { ...clamp, easing: OUT });
            const escala = interpolate(nasce, [0, 1], [0.6, 1], clamp);
            const eQuente = i === quente;
            const q = quebraDe(i);
            const caiu = q !== null && frame >= q;
            const cai = q === null ? 0 : interpolate(frame - q, [0, 22], [0, 1], { ...clamp, easing: SUCK });

            const p = progressoBrasa(i);
            const brasaY = f.base + f.pavio * p;
            const brasaViva = frame >= brasaFrame + i * 2 && !caiu;

            const bat = eQuente
              ? Math.sin((frame - 6) * 0.34) * 0.055 * interpolate(p, [0.1, 0.98], [1, 0.25], clamp)
              : 0;
            const s = escala * (1 + bat + (eQuente ? pulse * 0.3 : 0));

            const fecha = q === null ? 0 : interpolate(frame - q, [0, 7], [0, 1], { ...clamp, easing: SNAP });
            const propH = propostaH - (propostaH - 12) * fecha;
            const propY = f.base - propH;
            const corProp = caiu ? corBrasa : corMorna;

            return (
              <g key={i} opacity={nasce}>
                <g opacity={interpolate(frame - (2 + i * 2), [0, 8], [0, 1], clamp) * (1 - cai * 0.9)}>
                  <rect x={f.x - 61} y={propY} width={122} height={propH} rx={9}
                    fill="rgba(11,13,18,0.6)" stroke={corProp} strokeWidth={caiu ? 3.4 : 2.6}
                    opacity={caiu ? 0.95 : 0.72} filter="url(#pqGlowFino)" />
                  {[0, 1, 2].map((k) => (
                    <rect key={k} x={f.x - 44} y={propY + 20 + k * 20} width={k === 2 ? 52 : 88} height={6}
                      rx={3} fill={corMorna} opacity={(1 - fecha) * (eQuente ? 0.85 : 0.5)} />
                  ))}
                  {fecha > 0.02 && (
                    <rect x={f.x - 68} y={propY - 9} width={136} height={11} rx={5}
                      fill={corBrasa} opacity={fecha * 0.95} filter="url(#pqGlowFino)" />
                  )}
                </g>

                {!caiu && (
                  <>
                    <line x1={f.x} y1={f.base} x2={f.x} y2={brasaY} stroke="#3A2622"
                      strokeWidth={2.6} strokeDasharray="7 6" opacity={0.85} />
                    <line x1={f.x} y1={brasaY} x2={f.x} y2={topo} stroke="#8D9AAB"
                      strokeWidth={eQuente ? 3.6 : 3} opacity={0.95} />
                  </>
                )}
                {caiu && cai < 1 && (
                  <>
                    <line x1={f.x} y1={f.base} x2={f.x} y2={f.base + 26 - cai * 22} stroke="#6E7A8A"
                      strokeWidth={2.6} opacity={(1 - cai) * 0.8} />
                    <line x1={f.x} y1={topo - 30 + cai * 60} x2={f.x} y2={topo + cai * 60}
                      stroke="#6E7A8A" strokeWidth={2.6} opacity={(1 - cai) * 0.6} />
                  </>
                )}

                {brasaViva && p > 0.001 && (
                  <g>
                    <ellipse cx={f.x} cy={brasaY - 16} rx={4} ry={13} fill={corBrasa}
                      opacity={0.35} filter="url(#pqGlow)" />
                    <circle cx={f.x} cy={brasaY} r={eQuente ? 11 : 9} fill={corBrasa}
                      opacity={0.95} filter="url(#pqGlow)" />
                    <circle cx={f.x} cy={brasaY} r={eQuente ? 5 : 4} fill={KIN.gold} />
                  </g>
                )}

                <g transform={`translate(${f.x} ${fichaY + cai * 190}) rotate(${cai * 15}) scale(${s})`}
                  opacity={1 - cai}>
                  <rect x={-fichaW / 2} y={-fichaH / 2} width={fichaW} height={fichaH} rx={14}
                    fill={eQuente ? "rgba(255,194,75,0.20)" : "rgba(11,13,18,0.62)"}
                    stroke={corMorna} strokeWidth={eQuente ? 3.6 : 2.4}
                    opacity={eQuente ? 1 : 0.5}
                    filter={eQuente ? "url(#pqGlow)" : "url(#pqGlowFino)"} />
                  <circle cx={-38} cy={-10} r={12} fill={corMorna} opacity={eQuente ? 0.95 : 0.45} />
                  <rect x={-16} y={-16} width={50} height={7} rx={3.5} fill={corMorna}
                    opacity={eQuente ? 0.9 : 0.42} />
                  <rect x={-16} y={-2} width={32} height={7} rx={3.5} fill={corMorna}
                    opacity={eQuente ? 0.7 : 0.32} />
                  <rect x={-38} y={16} width={76} height={7} rx={3.5} fill={corMorna}
                    opacity={eQuente ? 0.55 : 0.24} />
                </g>
              </g>
            );
          })}
          </g>
        </svg>

        <div style={{ position: "absolute", left: fichas[0].x, top: fichaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={quebra1Frame} colors={[corBrasa, corMorna]}
            count={9} spread={78} />
        </div>
      </AbsoluteFill>

      <div style={{
        position: "absolute", left: fichas[0].x - 300, top: fichaY - 300, width: 600, height: 600,
        background: `radial-gradient(50% 50% at 50% 50%, ${corBrasa}, transparent 62%)`,
        opacity: flash * 0.7, mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

export const prazoQueimaDefaults: Props = prazoQueimaSchema.parse({});
