import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";

export const umEventoQuatroLivrosSchema = z.object({
  durF: z.number().default(126),
  parteFrame: z.number().default(12),
  picoFrame: z.number().default(108),
  chegadas: z.array(z.number()).default([31, 52, 73, 97]),
  origemX: z.number().default(1500),
  origemY: z.number().default(200),
  colX: z.number().default(1570),
  linhaY: z.array(z.number()).default([378, 553, 728, 903]),
  larg: z.number().default(400),
  alt: z.number().default(104),
  corEvento: z.string().default(KIN.gold),
  corLivro: z.string().default(KIN.cyan),
  scrim: z.number().default(0.62),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof umEventoQuatroLivrosSchema>;

export const MotionUmEventoQuatroLivros: React.FC<Props> = ({
  durF, parteFrame, picoFrame, chegadas, origemX, origemY, colX, linhaY, larg, alt,
  corEvento, corLivro, scrim, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, picoFrame, { shake: 2.4, pulse: 0.06 });

  const saida = interpolate(frame, [durF - 6, durF - 1], [1, 0], clamp);

  const pulsoJuntos = interpolate(frame - picoFrame, [0, 2, 14], [0, 1, 0], clamp);
  const fio = interpolate(frame - picoFrame, [0, 10], [0, 1], { ...clamp, easing: OUT });

  const meia = larg / 2;
  const esq = colX - meia;

  const copias = chegadas.map((ch, i) => {
    const parte = parteFrame + i * 3;
    const t = interpolate(frame, [parte, ch], [0, 1], { ...clamp, easing: SUCK });
    const alvoX = esq + 64 + i * 22;
    const alvoY = linhaY[i];
    const x = origemX + (alvoX - origemX) * t;
    const y = origemY + (alvoY - origemY) * t;
    const vel = Math.hypot(alvoX - origemX, alvoY - origemY) / Math.max(1, ch - parte);
    const ang = (Math.atan2(alvoY - origemY, alvoX - origemX) * 180) / Math.PI;
    return { x, y, t, vel, ang, viva: frame >= parte && frame < ch + 2, alvoX, alvoY };
  });

  const chegou = (i: number) => interpolate(frame - chegadas[i], [0, 10], [0, 1], { ...clamp, easing: SNAP });

  const partiu = frame >= parteFrame;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>

      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: saida }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}>
          <defs>
            <GlowDefs id="evGlow" std={5} />
            <GlowDefs id="evGlowFino" std={2.2} />
            <filter id="evScrim" x="-14%" y="-9%" width="128%" height="118%">
              <feGaussianBlur in="SourceAlpha" stdDeviation={8} result="b" />
              <feComponentTransfer in="b" result="d">
                <feFuncA type="linear" slope={4.2} />
              </feComponentTransfer>
              <feFlood floodColor="#07090E" floodOpacity={scrim} result="c" />
              <feComposite in="c" in2="d" operator="in" />
            </filter>
          </defs>
          <use href="#ev-desenho" filter="url(#evScrim)" />
          <g id="ev-desenho">

          {fio > 0.01 && (() => {
            const bx = esq - 42, by = origemY + 100;
            return (
              <g opacity={fio}>
                <path d={`M ${origemX} ${origemY + 36} L ${origemX} ${by - 30}
                          Q ${origemX} ${by} ${origemX - 34} ${by} L ${bx} ${by}`}
                  fill="none" stroke={corLivro} strokeWidth={2.8} opacity={0.6}
                  filter="url(#evGlowFino)" />
                <line x1={bx} y1={by} x2={bx} y2={linhaY[3]} stroke={corLivro} strokeWidth={2.8}
                  opacity={0.6} strokeDasharray={900} strokeDashoffset={900 * (1 - fio)}
                  filter="url(#evGlowFino)" />
                {linhaY.map((y, i) => (
                  <line key={`d${i}`} x1={bx} y1={y} x2={esq - 6} y2={y} stroke={corLivro}
                    strokeWidth={2.8} opacity={0.6 * interpolate(frame - (picoFrame + 4 + i * 2), [0, 6], [0, 1], clamp)} />
                ))}
              </g>
            );
          })()}

          {linhaY.map((y, i) => {
            const nasce = interpolate(frame - (1 + i * 3), [0, 9], [0, 1], { ...clamp, easing: OUT });
            if (nasce < 0.01) return null;
            const c = chegou(i);
            const acende = Math.max(c * 0.55, pulsoJuntos);
            const s = interpolate(nasce, [0, 1], [0.7, 1], clamp) * (1 + pulsoJuntos * 0.06 + pulse * 0.4);
            const cor = c > 0.05 ? corEvento : corLivro;
            return (
              <g key={i} opacity={nasce} transform={`translate(${colX} ${y}) scale(${s}) translate(${-colX} ${-y})`}>
                <rect x={esq} y={y - alt / 2} width={larg} height={alt} rx={16}
                  fill="rgba(11,13,18,0.58)" stroke={corLivro} strokeWidth={2.6}
                  opacity={0.45 + acende * 0.55} filter="url(#evGlowFino)" />
                {pulsoJuntos > 0.02 && (
                  <rect x={esq - 9} y={y - alt / 2 - 9} width={larg + 18} height={alt + 18} rx={22}
                    fill="none" stroke={corEvento} strokeWidth={3.6} opacity={pulsoJuntos * 0.95}
                    filter="url(#evGlow)" />
                )}

                {i === 0 && (
                  <>
                    {[0, 1].map((k) => (
                      <rect key={k} x={esq + 116} y={y - 28 + k * 20} width={150} height={7} rx={3.5}
                        fill={corLivro} opacity={0.3} />
                    ))}
                    <rect x={esq + 116} y={y + 14} width={222 * c} height={9} rx={4.5}
                      fill={corEvento} opacity={0.95} filter="url(#evGlowFino)" />
                  </>
                )}

                {i === 1 && (
                  <>
                    {[0, 1, 2].map((k) => (
                      <rect key={k} x={esq + 116 + k * 92} y={y - 34} width={78} height={68} rx={9}
                        fill="none" stroke={corLivro} strokeWidth={2.2}
                        strokeDasharray={k === 1 ? "none" : "9 8"} opacity={k === 1 ? 0.75 : 0.35} />
                    ))}
                    <rect x={esq + 116 + 92 + 8} y={y - 26 - (1 - c) * 26} width={62} height={30} rx={7}
                      fill="rgba(255,194,75,0.22)" stroke={corEvento} strokeWidth={2.8}
                      opacity={c} filter="url(#evGlowFino)" />
                  </>
                )}

                {i === 2 && (
                  <>
                    <line x1={esq + 116} y1={y} x2={esq + 344} y2={y} stroke={corLivro}
                      strokeWidth={2.4} opacity={0.5} />
                    {[0, 1, 2, 3].map((k) => (
                      <circle key={k} cx={esq + 116 + k * 76} cy={y} r={7} fill="none"
                        stroke={corLivro} strokeWidth={2.4} opacity={0.55} />
                    ))}
                    <circle cx={esq + 116 + 76 + 76 * c} cy={y} r={15}
                      fill={corEvento} opacity={0.4 + c * 0.6} filter="url(#evGlow)" />
                  </>
                )}

                {i === 3 && (() => {
                  const fx = esq + 168, fw = 150, fh = 74;
                  const nivel = 0.3 + 0.34 * c;
                  const topoY = y - fh / 2 + fh * (1 - nivel);
                  const wTopo = fw - (fw - 44) * (1 - nivel);
                  return (
                    <>
                      <path d={`M ${fx} ${y - fh / 2} L ${fx + fw} ${y - fh / 2} L ${fx + fw / 2 + 22} ${y + fh / 2} L ${fx + fw / 2 - 22} ${y + fh / 2} Z`}
                        fill="none" stroke={corLivro} strokeWidth={2.6} opacity={0.6} />
                      <path d={`M ${fx + (fw - wTopo) / 2} ${topoY} L ${fx + (fw + wTopo) / 2} ${topoY} L ${fx + fw / 2 + 22} ${y + fh / 2} L ${fx + fw / 2 - 22} ${y + fh / 2} Z`}
                        fill="rgba(255,194,75,0.30)" stroke={corEvento} strokeWidth={2.4}
                        opacity={0.55 + c * 0.45} filter="url(#evGlowFino)" />
                    </>
                  );
                })()}
              </g>
            );
          })}

          <g opacity={interpolate(frame, [0, 8], [0, 1], clamp)}>
            <rect x={origemX - 62} y={origemY - 34} width={124} height={68} rx={14}
              fill={partiu ? "rgba(11,13,18,0.5)" : "rgba(255,194,75,0.22)"}
              stroke={corEvento} strokeWidth={3.2}
              opacity={(partiu ? 0.4 : 1) + fio * 0.5 + (partiu ? 0 : Math.sin(frame * 0.3) * 0.12)}
              strokeDasharray={partiu && fio < 0.5 ? "10 8" : "none"} filter="url(#evGlow)" />
            <rect x={origemX - 34} y={origemY - 12} width={68} height={8} rx={4} fill={corEvento}
              opacity={partiu ? 0.35 + fio * 0.5 : 0.9} />
            <rect x={origemX - 34} y={origemY + 4} width={42} height={8} rx={4} fill={corEvento}
              opacity={partiu ? 0.25 + fio * 0.4 : 0.65} />
          </g>

          {copias.map((c, i) =>
            !c.viva ? null : (
              <g key={`c${i}`} transform={`translate(${c.x} ${c.y}) rotate(${c.ang})`}
                opacity={interpolate(c.t, [0, 0.06, 0.92, 1], [0, 1, 1, 0], clamp)}>
                <ellipse cx={0} cy={0} rx={16 + c.vel * 1.5} ry={13} fill="rgba(255,194,75,0.4)"
                  filter="url(#evGlow)" />
                <ellipse cx={0} cy={0} rx={15} ry={13} fill={corEvento} />
                <ellipse cx={0} cy={0} rx={6} ry={6} fill="#FFF3D4" />
              </g>
            ),
          )}
          </g>
        </svg>

        <div style={{ position: "absolute", left: esq + 116 + 152, top: linhaY[2], width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoFrame} colors={[KIN.gold, KIN.cyan]}
            count={12} spread={130} />
        </div>
      </AbsoluteFill>

      <div style={{
        position: "absolute", left: colX - 400, top: linhaY[1] + 90 - 400, width: 800, height: 800,
        background: `radial-gradient(50% 50% at 50% 50%, ${corEvento}, transparent 62%)`,
        opacity: flash * 0.6, mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

export const umEventoQuatroLivrosDefaults: Props = umEventoQuatroLivrosSchema.parse({});
