import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const quatroGbVinteFuncionariosSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),

  impactFrame: z.number(),
  labels: z.array(z.string()),
});
export type QuatroGbVinteFuncionariosProps = z.infer<typeof quatroGbVinteFuncionariosSchema>;
export const quatroGbVinteFuncionariosDefaults: QuatroGbVinteFuncionariosProps = {
  durF: 159,
  beats: [17, 28, 36, 62, 101, 118],
  impactFrame: 96,
  labels: ["VPS", "4 GB", "FUNCIONÁRIOS"],
};

const SW = 4;
const PENTES = 4;
const MESAS = 20;
const CH = { x: 110, y: 150, w: 1700, h: 780 };
const PENTE = { x0: 176, passo: 76, y: 290, w: 56, h: 380 };
const COLS = [620, 780, 940, 1100, 1260];
const ROWS = [272, 437, 602, 767];
const VISOR = { x: 1390, y: 250, w: 380, h: 520 };

export const MotionQuatroGbVinteFuncionarios: React.FC<QuatroGbVinteFuncionariosProps> = ({
  durF, beats, impactFrame, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bVps = 17, bPente = 28, bGb = 36, bMesa = 62, bFunc = 101, bTrab = 118] = beats;
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 5, pulse: 0.16 });

  const aceso = interpolate(frame - bVps, [0, 6], [0, 1], clamp);
  const corCh = aceso > 0.5 ? KIN.gold : KIN.ink;
  const mesaF = (i: number) => Math.round(bMesa + ((imp - bMesa) * i) / (MESAS - 1));
  let ocupadas = 0;
  for (let i = 0; i < MESAS; i++) if (frame >= mesaF(i)) ocupadas++;
  const trabalhando = frame >= bTrab;
  const gb = spring({ frame: frame - bGb, fps, config: { damping: 10, mass: 0.5, stiffness: 180 } });
  const func = interpolate(frame - bFunc, [0, 7], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="qg-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <g filter="url(#qg-glow)" fontFamily={SANS} fontWeight={800}>
            <g fill="none" stroke={corCh} strokeWidth={SW + 1} strokeLinejoin="round" strokeLinecap="round"
              opacity={0.55 + 0.45 * aceso}>
              <rect x={CH.x} y={CH.y} width={CH.w} height={CH.h} rx={26} fill={`${KIN.gold}0A`} />
              <path d={`M ${CH.x} ${CH.y + CH.h - 56} H ${CH.x + CH.w}`} strokeWidth={3} />
              <path d={`M 505 ${CH.y + 30} V ${CH.y + CH.h - 86} M 1362 ${CH.y + 30} V ${CH.y + CH.h - 86}`}
                strokeWidth={3} opacity={0.5} />
              {Array.from({ length: 9 }, (_, k) => (
                <path key={k} d={`M ${1420 + k * 38} ${CH.y + CH.h - 40} v 24`} strokeWidth={3} opacity={0.6} />
              ))}
            </g>
            {[0, 1, 2, 3, 4].map((k) => (
              <circle key={k} cx={CH.x + 60 + k * 44} cy={CH.y + CH.h - 28} r={8}
                fill={k % 2 ? KIN.green : KIN.cyan}
                opacity={(0.25 + 0.75 * aceso) * (0.45 + 0.55 * (Math.sin(frame * 0.5 + k * 1.7) > 0 ? 1 : 0.2))} />
            ))}
            <text x={CH.x + CH.w} y={96} textAnchor="end" dominantBaseline="central" fontSize={76}
              letterSpacing={6} fill={KIN.gold} opacity={aceso}
              transform={`translate(0 ${interpolate(aceso, [0, 1], [18, 0])})`}>
              {labels[0] ?? ""}
            </text>

            {Array.from({ length: PENTES }, (_, i) => {
              const x = PENTE.x0 + i * PENTE.passo;
              const t0 = bPente + i * 2;
              const p = interpolate(frame - t0, [0, 9], [0, 1], { ...clamp, easing: SNAP });
              const dy = interpolate(p, [0, 1], [-250, 0]);
              const estalo = interpolate(frame - t0 - 8, [0, 2, 10], [0, 1, 0], clamp);
              const vivo = 0.45 + 0.55 * Math.max(0, Math.sin(frame * 0.3 - i * 1.1));
              return (
                <g key={i}>
                  <rect x={x - 5} y={PENTE.y + PENTE.h - 8} width={PENTE.w + 10} height={20} rx={5}
                    fill="none" stroke={KIN.ink} strokeWidth={3} opacity={0.7} />
                  <rect x={x} y={PENTE.y} width={PENTE.w} height={PENTE.h} rx={6} fill="none"
                    stroke={KIN.grid} strokeWidth={3} strokeDasharray="10 12" opacity={frame < t0 ? 1 : 0} />
                  {frame >= t0 ? (
                    <g transform={`translate(0 ${dy})`} opacity={Math.min(1, (frame - t0) / 3)}>
                      <rect x={x} y={PENTE.y} width={PENTE.w} height={PENTE.h} rx={6}
                        fill={`${KIN.gold}26`} stroke={KIN.gold} strokeWidth={SW} />
                      {[0, 1, 2, 3].map((c) => (
                        <rect key={c} x={x + 11} y={PENTE.y + 26 + c * 80} width={PENTE.w - 22} height={54} rx={4}
                          fill={KIN.cyan} opacity={p >= 1 ? 0.25 + 0.6 * vivo : 0.25} />
                      ))}
                      {[0, 1, 2, 3, 4].map((c) => (
                        <path key={c} d={`M ${x + 10 + c * 9} ${PENTE.y + PENTE.h - 22} v 16`}
                          stroke={KIN.gold} strokeWidth={3} />
                      ))}
                      <rect x={x - 6} y={PENTE.y - 6} width={PENTE.w + 12} height={PENTE.h + 12} rx={9}
                        fill="none" stroke={KIN.paper} strokeWidth={6} opacity={estalo} />
                    </g>
                  ) : null}
                </g>
              );
            })}
            <text x={PENTE.x0 + (PENTE.passo * (PENTES - 1) + PENTE.w) / 2} y={782} textAnchor="middle"
              dominantBaseline="central" fontSize={84} letterSpacing={2} fill={KIN.gold}
              opacity={Math.min(1, gb * 1.5)}
              transform={`translate(0 ${interpolate(gb, [0, 1], [-26, 0])})`}>
              {labels[1] ?? ""}
            </text>

            {ROWS.flatMap((cy, r) => COLS.map((cx, c) => {
              const i = r * COLS.length + c;
              const t0 = mesaF(i);
              const on = frame >= t0;
              const ent = spring({ frame: frame - t0, fps, config: { damping: 9, mass: 0.45, stiffness: 190 } });
              const pisca = trabalhando ? (Math.sin(frame * 0.7 + i * 2.3) > 0 ? 1 : 0.35) : 0.5;
              const bob = trabalhando ? Math.sin(frame * 0.55 + i) * 2.5 : 0;
              const boost = on ? interpolate(frame - imp, [0, 3, 16], [0, 1, 0], clamp) : 0;
              return (
                <g key={i} transform={`translate(${cx} ${cy})`}>
                  <g fill="none" stroke={on ? KIN.gold : KIN.ink} strokeWidth={on ? SW : 3}
                    strokeLinecap="round" opacity={on ? 1 : 0.42}>
                    <path d="M -60 6 H 60 M -48 6 V 44 M 48 6 V 44" />
                  </g>
                  {on ? (
                    <g>
                      <g transform={`translate(0 ${bob + 6}) scale(${interpolate(ent, [0, 1], [0.2, 1])}) translate(0 -6)`}
                        fill={`${KIN.cyan}26`} stroke={KIN.cyan} strokeWidth={SW + boost * 3}
                        strokeLinecap="round" strokeLinejoin="round">
                        <path d="M -34 6 Q -34 -30 0 -30 Q 34 -30 34 6" />
                        <circle cx={0} cy={-50} r={17} />
                      </g>
                      <rect x={-22} y={-20} width={44} height={26} rx={4} fill={KIN.bg} stroke={KIN.gold} strokeWidth={3} />
                      <rect x={-16} y={-15} width={32} height={16} rx={2} fill={trabalhando ? KIN.green : KIN.gold}
                        opacity={pisca} />
                    </g>
                  ) : null}
                </g>
              );
            }))}

            <rect x={VISOR.x} y={VISOR.y} width={VISOR.w} height={VISOR.h} rx={18} fill={`${KIN.cyan}0D`}
              stroke={ocupadas > 0 ? KIN.cyan : KIN.ink} strokeWidth={SW} opacity={ocupadas > 0 ? 1 : 0.5} />
            {ocupadas === 0 ? (

              <path d={`M ${VISOR.x + 40} ${VISOR.y + 60 + ((frame * 9) % (VISOR.h - 120))} h ${VISOR.w - 80}`}
                stroke={KIN.ink} strokeWidth={3} opacity={0.5} />
            ) : (
              <text x={VISOR.x + VISOR.w / 2} y={VISOR.y + 215} textAnchor="middle" dominantBaseline="central"
                fontSize={230} fill={ocupadas >= MESAS ? KIN.gold : KIN.paper}
                transform={`translate(${VISOR.x + VISOR.w / 2} ${VISOR.y + 215}) scale(${1 + pulse * 1.6}) translate(${-(VISOR.x + VISOR.w / 2)} ${-(VISOR.y + 215)})`}>
                {ocupadas}
              </text>
            )}
            <text x={VISOR.x + VISOR.w / 2} y={VISOR.y + 425} textAnchor="middle" dominantBaseline="central"
              fontSize={42} letterSpacing={1} fill={KIN.paper} opacity={func}>
              {labels[2] ?? ""}
            </text>
            <rect x={VISOR.x + 40} y={VISOR.y + 352} width={VISOR.w - 80} height={10} rx={5} fill={KIN.grid} />
            <rect x={VISOR.x + 40} y={VISOR.y + 352} width={((VISOR.w - 80) * ocupadas) / MESAS} height={10} rx={5}
              fill={ocupadas >= MESAS ? KIN.gold : KIN.cyan} />
          </g>
        </svg>
        <AbsoluteFill style={{ transform: "translate(620px, -75px)" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.gold, KIN.cyan]} count={16} spread={230} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash opacity={flash * 0.75} color={KIN.gold} at="82% 44%" />
    </AbsoluteFill>
  );
};
