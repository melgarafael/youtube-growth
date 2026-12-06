import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { Check, Doc, Lb, LGlow, Lock, pop, ramp } from "./kitLicenca";

export const mitTudoLivreSchema = z.object({
  durF: z.number().int().default(275),

  beats: z.array(z.number().int()).default([61, 94, 128, 164, 176, 194, 217, 254]),
  rotulos: z.array(z.string()).default(["COMERCIAL", "INTELECTUAL", "CÓPIA"]),
  titulo: z.string().default("MIT"),
});
export type MitTudoLivreProps = z.infer<typeof mitTudoLivreSchema>;
export const mitTudoLivreDefaults: MitTudoLivreProps = {
  durF: 275,
  beats: [61, 94, 128, 164, 176, 194, 217, 254],
  rotulos: ["COMERCIAL", "INTELECTUAL", "CÓPIA"],
  titulo: "MIT",
};

const DOC = { x: 960, y: 395, w: 330, h: 430 };
const LX = [480, 960, 1440];
const LY = 800;
const COPIA = { x: 1420, y: 395 };
const CRIADOR = { x: 470, y: 400 };

export const MotionMitTudoLivre: React.FC<MitTudoLivreProps> = ({ beats, rotulos, titulo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [b0, b1, b2, fCopiar, fColar, fSoNao, fEncher, fCriou] = beats;
  const fl = [b0, b1, b2];

  const imp = fl.map((f) => useImpact(frame, fps, f, { shake: 2.6 }));
  const iColar = useImpact(frame, fps, fColar, { shake: 2.2 });
  const iNao = useImpact(frame, fps, fSoNao, { shake: 3.4 });
  const all = [...imp, iColar, iNao];
  const shakeX = all.reduce((s, i) => s + i.shakeX, 0) * 0.8;
  const shakeY = all.reduce((s, i) => s + i.shakeY, 0) * 0.8;
  const flashV = Math.max(...imp.map((i) => i.flash), iColar.flash);

  const docPulse = 1 + all.reduce((s, i) => s + i.pulse, 0) * 0.35 + Math.sin(frame * 0.09) * 0.008;

  const cp = interpolate(frame, [fCopiar, fColar], [0, 1], { ...clamp, easing: OUT });
  const colou = pop(frame, fps, fColar, 9);
  const cx = DOC.x + (COPIA.x - DOC.x) * cp;

  const esc = pop(frame, fps, fSoNao, 9);
  const escPulse = 1 + iNao.pulse * 0.6 + useImpact(frame, fps, fCriou, {}).pulse * 0.8;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><LGlow id="mtl-glow" /></defs>
        <g transform={`translate(${shakeX} ${shakeY})`} filter="url(#mtl-glow)">
          {LX.map((x, i) => {
            const ab = ramp(frame, fl[i], fl[i] + 8);
            const cor = interpolateColors(ab, [0, 1], [KIN.grid, KIN.green]);
            return (
              <path key={i} d={`M${DOC.x} ${DOC.y + DOC.h / 2}C${DOC.x} ${LY - 130} ${x} ${LY - 190} ${x} ${LY - 96}`}
                    fill="none" stroke={cor} strokeWidth={4} strokeDasharray="14 12"
                    strokeDashoffset={-frame * (ab > 0 ? 3 : 0.6)} />
            );
          })}

          {frame >= fCopiar ? (
            <g transform={`translate(${cx} ${COPIA.y}) scale(${1 + (colou > 0 ? (1 - colou) * 0.12 : 0)})`}>
              <Doc x={0} y={0} w={DOC.w} h={DOC.h} frame={frame + 9} titulo={titulo} fs={72}
                   cor={colou > 0.2 ? KIN.gold : KIN.cyan} o={0.55 + 0.45 * Math.min(1, colou)} />
            </g>
          ) : null}

          <g transform={`translate(${DOC.x} ${DOC.y}) scale(${docPulse})`}>
            <Doc x={0} y={0} w={DOC.w} h={DOC.h} cor={KIN.gold} titulo={titulo} frame={frame} fs={72} />
          </g>

          {LX.map((x, i) => {
            const ab = pop(frame, fps, fl[i], 8);
            const cor = interpolateColors(Math.min(1, ab), [0, 1], [KIN.ink, KIN.green]);
            const treme = frame < fl[i] ? Math.sin(frame * 0.5 + i * 2) * 2.2 : 0;
            return (
              <g key={i}>
                <Lock x={x + treme} y={LY} cor={cor} aberto={Math.min(1.1, ab)} s={1.25 + imp[i].pulse} />
                <Check x={x + 84} y={LY - 62} cor={KIN.green} p={ramp(frame, fl[i] + 3, fl[i] + 12)} />
                <Lb t={rotulos[i] ?? ""} x={x} y={LY + 118} fs={40} cor={cor}
                    o={0.25 + 0.75 * Math.min(1, ab)} />
              </g>
            );
          })}

          {frame >= fSoNao ? (
            <g transform={`translate(${CRIADOR.x} ${CRIADOR.y}) scale(${Math.min(1.08, esc) * escPulse})`}>
              <circle cx={-60} cy={-70} r={46} fill={KIN.paper} fillOpacity={0.1} stroke={KIN.paper} strokeWidth={5} />
              <path d="M-150 110C-150 20 -110 -6 -60 -6C-10 -6 30 20 30 110Z" fill={KIN.paper}
                    fillOpacity={0.1} stroke={KIN.paper} strokeWidth={5} strokeLinejoin="round" />
              <path d="M40 -120L130 -92V10C130 76 86 118 40 140C-6 118 -50 76 -50 10V-92Z"
                    fill={KIN.bg} stroke={KIN.red} strokeWidth={8} strokeLinejoin="round" />
              <path d="M40 -120L130 -92V10C130 76 86 118 40 140C-6 118 -50 76 -50 10V-92Z"
                    fill={KIN.red} fillOpacity={0.16} />
              <path d="M12 -22L68 34M68 -22L12 34" stroke={KIN.red} strokeWidth={9} strokeLinecap="round" />
            </g>
          ) : null}

          {frame >= fEncher
            ? [0, 1, 2, 3].map((k) => {
                const t = (((frame - fEncher) + k * 9) % 36) / 36;
                const ida = Math.min(1, t / 0.55);
                const volta = Math.max(0, (t - 0.55) / 0.45);
                const x0 = DOC.x - DOC.w / 2 - 10, x1 = CRIADOR.x + 150;
                const y0 = DOC.y - 120 + k * 80;
                const x = x0 + (x1 - x0) * ida + volta * 150;
                const y = y0 + volta * (k % 2 ? 190 : -190) + volta * volta * 60;
                return (
                  <path key={k} d="M-22 0L8 0M-2 -10L10 0L-2 10" fill="none" stroke={KIN.red} strokeWidth={5}
                        strokeLinecap="round" strokeLinejoin="round" opacity={1 - volta}
                        transform={`translate(${x} ${y}) rotate(${180 + volta * (k % 2 ? -200 : 200)})`} />
                );
              })
            : null}
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {LX.map((x, i) =>
          frame >= fl[i] && frame < fl[i] + 28 ? (
            <div key={i} style={{ position: "absolute", left: x, top: LY - 50, width: 0, height: 0 }}>
              <Ricochet frame={frame} fps={fps} impactFrame={fl[i]} colors={[KIN.green, KIN.gold]}
                        count={11} spread={120} />
            </div>
          ) : null,
        )}
      </div>
      {flashV > 0.004 ? <Flash opacity={flashV * 0.55} color={KIN.green} at="50% 60%" /> : null}
      {iNao.flash > 0.004 ? <Flash opacity={iNao.flash * 0.6} color={KIN.red} at="25% 38%" /> : null}
    </AbsoluteFill>
  );
};
