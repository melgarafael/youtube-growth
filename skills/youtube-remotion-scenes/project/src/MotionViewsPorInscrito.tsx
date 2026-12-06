import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { AUREOLA, Rot } from "./kitB3";

const BEATS = [39, 51, 90, 222, 297, 345, 360, 387, 426, 459, 486, 537, 612, 630, 645];

export const viewsPorInscritoSchema = z.object({
  durF: z.number().int().default(672),
  beats: z.array(z.number()).default(BEATS),
  rotuloGrande: z.string().default("1 MILHÃO"),
  rotuloViews: z.string().default("200 MIL"),
  rotuloPequeno: z.string().default("6 MIL"),
  rotuloBolha: z.string().default("BOLHA"),
  razao: z.number().default(41.5),
});
export type ViewsPorInscritoProps = z.infer<typeof viewsPorInscritoSchema>;
export const viewsPorInscritoDefaults: ViewsPorInscritoProps = {
  durF: 672,
  beats: BEATS,
  rotuloGrande: "1 MILHÃO",
  rotuloViews: "200 MIL",
  rotuloPequeno: "6 MIL",
  rotuloBolha: "BOLHA",
  razao: 41.5,
};

const A = { x: 1040, y: 550, R: 430 };
const B = { x: 230, y: 660, R: 36, h: 64 };
const NPONTOS = 150;

export const MotionViewsPorInscrito: React.FC<ViewsPorInscritoProps> = ({
  durF, beats, rotuloGrande, rotuloViews, rotuloPequeno, rotuloBolha, razao,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = (i: number) => beats[i] ?? BEATS[i];
  const on = (f: number, d = 10, e = OUT) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: e });

  const iPico = useImpact(frame, fps, b(10), { shake: 7, pulse: 0.22 });
  const iViral = useImpact(frame, fps, b(14), { shake: 5, pulse: 0.16 });
  const shakeX = iPico.shakeX + iViral.shakeX;
  const shakeY = iPico.shakeY + iViral.shakeY;
  const flash = Math.max(iPico.flash, iViral.flash);

  const sai = on(b(6), 18, SUCK);
  const escA = interpolate(sai, [0, 1], [1, 0.2]);
  const axA = interpolate(sai, [0, 1], [A.x, 1740]);
  const ayA = interpolate(sai, [0, 1], [A.y, 170]);
  const cresce = interpolate(frame, [0, b(0), b(1) + 10], [0.55, 0.62, 1], { ...clamp, easing: OUT });
  const barra1 = on(b(2), 10, SNAP);

  const investe = interpolate(frame, [b(3) - 30, b(3) - 8, b(3) + 14], [0, 1, 0], { ...clamp, easing: OUT });
  const len1 = A.R * 0.2 * barra1 * (1 + investe * 0.9);

  const nasce = on(b(6) + 6, 12, SNAP);
  const semente = on(b(7), 8, SNAP);
  const sobe = interpolate(frame, [b(9), b(10)], [0, 1], { ...clamp, easing: SUCK });
  const valor = 0.5 * semente + (razao - 0.5) * sobe;
  const len2 = valor * B.R;
  const rompe = on(b(9) + 4, 22);
  const cor2 = interpolateColors(on(b(14), 8), [0, 1], [KIN.gold, KIN.green]);
  const numTxt = `${(razao * sobe).toFixed(1).replace(".", ",")}×`;
  const ponta = B.x + len2;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="vpi-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${shakeX} ${shakeY})`}>
          <g filter={sai < 1 ? "url(#vpi-glow)" : undefined}>
          <g transform={`translate(${axA} ${ayA}) scale(${escA * cresce})`} opacity={1 - sai * 0.45}>
            <circle r={A.R} fill={KIN.cyan} fillOpacity={0.05} stroke={KIN.cyan}
                    strokeWidth={7 / (escA * cresce)} />
            {Array.from({ length: NPONTOS }, (_, i) => {
              const r = A.R * 0.93 * Math.sqrt((i + 0.5) / NPONTOS);
              const a = i * 2.39996;
              const v = interpolate(frame, [b(0) + i * 0.12, b(0) + i * 0.12 + 8], [0.25, 1], clamp);
              return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={6}
                             fill={KIN.cyan} opacity={v * (0.22 + 0.16 * Math.sin(frame * 0.14 + i * 1.7))} />;
            })}
            {[0, 1, 2, 3].map((k) => {
              const v = k === 0 ? 1 : on(k === 3 ? b(5) : b(4) + (k - 1) * 20, 8, SNAP);
              if (barra1 <= 0 || v <= 0) return null;
              const l = k === 0 ? len1 : A.R * 0.2 * v * (1 + 0.06 * Math.sin(frame * 0.2 + k));
              return <rect key={k} x={0} y={-22 + k * 62} width={l} height={44} rx={8}
                           fill={KIN.ink} fillOpacity={k === 0 ? 0.95 : 0.5} stroke={AUREOLA} strokeWidth={4} />;
            })}
            {investe > 0.05 ? (
              <path d={`M${len1 + 14} -30L${len1 + 44} 0L${len1 + 14} 30`} fill="none" stroke={AUREOLA}
                    strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={investe} />
            ) : null}
          </g>
          </g>
          <Rot t={rotuloGrande} x={300} y={A.y} fs={76} anchor="middle" fill={KIN.cyan}
               o={on(b(1), 8) * (1 - on(b(6), 8))} />
          <Rot t={rotuloViews} x={A.x + 46} y={A.y - 84} fs={58} anchor="middle" fill={AUREOLA}
               o={on(b(2), 8) * (1 - on(b(6), 8))} />

          {nasce > 0 ? (
            <g filter="url(#vpi-glow)">
              {Array.from({ length: 42 }, (_, k) => {
                const x = B.x + k * B.R;
                const aceso = x <= ponta ? 1 : 0;
                const onda = Math.max(0, 1 - Math.abs(((frame - b(11)) * 1.2) % 60 - k) / 3);
                const alto = k % 10 === 0 ? 44 : 22;
                return <line key={k} x1={x} y1={B.y + 62} x2={x} y2={B.y + 62 + alto + (frame >= b(11) ? onda * 22 : 0)}
                             stroke={aceso ? cor2 : KIN.ink} strokeWidth={4} strokeLinecap="round"
                             opacity={nasce * (aceso ? 1 : 0.45)} />;
              })}
              {len2 > 0 ? (
                <g>
                  <rect x={B.x} y={B.y - B.h / 2} width={len2} height={B.h} rx={10}
                        fill={cor2} fillOpacity={0.28} stroke={cor2} strokeWidth={6} />
                  {sobe > 0 ? Array.from({ length: 9 }, (_, k) => {
                    const u = ((frame * 0.012 + k / 9) % 1);
                    const x = B.x + u * len2;
                    return x < ponta - 30 ? <rect key={k} x={x} y={B.y - 14} width={34} height={28} rx={8}
                                                   fill={cor2} opacity={0.75 * (1 - u * 0.4)} /> : null;
                  }) : null}
                  <circle cx={ponta} cy={B.y} r={18 + iPico.pulse * 90 + iViral.pulse * 90} fill={AUREOLA} />
                </g>
              ) : null}
              {Array.from({ length: 6 }, (_, k) => {
                const a0 = (k * 60 + 4) * (Math.PI / 180), a1 = (k * 60 + 56) * (Math.PI / 180);
                const am = (a0 + a1) / 2;
                const d = rompe * (30 + (k % 3) * 16);
                const R = B.R * nasce;
                return <path key={k}
                             d={`M${B.x + Math.cos(a0) * R} ${B.y + Math.sin(a0) * R}A${R} ${R} 0 0 1 ${B.x + Math.cos(a1) * R} ${B.y + Math.sin(a1) * R}`}
                             transform={`translate(${Math.cos(am) * d} ${Math.sin(am) * d}) rotate(${rompe * (k % 2 ? 40 : -40)} ${B.x + Math.cos(am) * R} ${B.y + Math.sin(am) * R})`}
                             fill="none" stroke={rompe > 0 ? KIN.red : KIN.cyan} strokeWidth={7} strokeLinecap="round"
                             opacity={1 - rompe * 0.25} />;
              })}
              {frame >= b(10) ? [0, 1].map((k) => {
                const t = ((frame - b(10) + k * 20) % 40) / 40;
                return <circle key={k} cx={ponta} cy={B.y} r={24 + t * 110} fill="none" stroke={cor2}
                               strokeWidth={4} opacity={(1 - t) * 0.7} />;
              }) : null}
            </g>
          ) : null}

          <Rot t={rotuloPequeno} x={B.x} y={B.y + 190} fs={64} anchor="middle" fill={KIN.cyan} o={on(b(8), 8)} />
          <Rot t={rotuloBolha} x={B.x} y={B.y - 150} fs={48} anchor="middle" fill={KIN.red} o={on(b(13), 8)} />
          {frame >= b(13) ? (
            <line x1={B.x} y1={B.y - 118} x2={B.x} y2={B.y - 74} stroke={KIN.red} strokeWidth={4}
                  strokeLinecap="round" opacity={on(b(13), 8)} />
          ) : null}
          {sobe > 0 ? (
            <g transform={`translate(1000 350) scale(${1 + iPico.pulse + iViral.pulse * 0.5}) translate(-1000 -350)`}>
              <Rot t={numTxt} x={1000} y={350} fs={270} anchor="middle" fill={cor2} />
            </g>
          ) : null}
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {[b(10), b(14)].map((f) => frame >= f && frame < f + 28 ? (
          <div key={f} style={{ position: "absolute", left: ponta, top: B.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={f} colors={[KIN.gold, KIN.green]} count={18} spread={240} />
          </div>
        ) : null)}
      </div>
      {flash > 0.004 ? <Flash opacity={flash * 0.7} color={cor2} at="80% 60%" /> : null}
    </AbsoluteFill>
  );
};
