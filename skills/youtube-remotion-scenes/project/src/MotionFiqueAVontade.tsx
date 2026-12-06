import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, useImpact, Vignette } from "./fx";
import { Cloud, Doc, Lb, LGlow, pop, ramp, Tag } from "./kitLicenca";

export const fiqueAVontadeSchema = z.object({
  durF: z.number().int().default(269),

  beats: z.array(z.number().int()).default([31, 50, 71, 140, 157, 246]),
  rotulos: z.array(z.string()).default(["VENDER", "CLONAR", "OUTRO PRODUTO", "SAAS"]),
  titulo: z.string().default("MIT"),
});
export type FiqueAVontadeProps = z.infer<typeof fiqueAVontadeSchema>;
export const fiqueAVontadeDefaults: FiqueAVontadeProps = {
  durF: 269,
  beats: [31, 50, 71, 140, 157, 246],
  rotulos: ["VENDER", "CLONAR", "OUTRO PRODUTO", "SAAS"],
  titulo: "MIT",
};

const RY = 540;
const BX = 270;
const IX = [620, 900, 1180, 1460];
const IY = [330, 750, 330, 750];
const GX = 1700;

export const MotionFiqueAVontade: React.FC<FiqueAVontadeProps> = ({ beats, rotulos, titulo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fi = beats.slice(0, 4);
  const fAbre = beats[4];
  const fLivre = beats[5];

  const imp = fi.map((f) => useImpact(frame, fps, f, { shake: 2.2 }));
  const iA = useImpact(frame, fps, fAbre, { shake: 5 });
  const iL = useImpact(frame, fps, fLivre, { shake: 1.6 });
  const shakeX = imp.reduce((s, i) => s + i.shakeX, 0) * 0.8 + iA.shakeX + iL.shakeX;
  const shakeY = imp.reduce((s, i) => s + i.shakeY, 0) * 0.8 + iA.shakeY + iL.shakeY;

  const abre = frame < fAbre ? 0
    : spring({ frame: frame - fAbre, fps, config: { damping: 9, mass: 0.7, stiffness: 150 } });
  const livre = Math.min(1, abre);
  const corEstrada = interpolateColors(livre, [0, 1], [KIN.gold, KIN.green]);
  const corCancela = interpolateColors(livre, [0, 1], [KIN.red, KIN.green]);
  const blocoPulse = 1 + imp.reduce((s, i) => s + i.pulse, 0) * 0.5 + iA.pulse * 0.5 + Math.sin(frame * 0.1) * 0.008;

  const anda = interpolate(frame, [fAbre, fAbre + 90], [0, 46], clamp);

  const mo = pop(frame, fps, fi[2] + 10, 10);
  const hex = (m: number) => {
    const R = 86;
    const pts = [[-0.62, -1], [0.62, -1], [0.62 + 0.5 * m, 0 - (1 - m) * 0], [0.62, 1], [-0.62, 1], [-0.62 - 0.5 * m, 0]];
    return pts.map(([x, y], i) => `${i ? "L" : "M"}${(x * R).toFixed(1)} ${(y * R).toFixed(1)}`).join("") + "Z";
  };

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><LGlow id="fav-glow" /></defs>
        <g transform={`translate(${shakeX} ${shakeY})`} filter="url(#fav-glow)">
          <line x1={BX + 130} x2={GX - 14 + livre * 260} y1={RY} y2={RY} stroke={corEstrada} strokeWidth={6}
                strokeDasharray="26 16" strokeDashoffset={-frame * (2 + livre * 7)} />
          {[0, 1, 2].map((k) => {
            const t = ((frame * (livre > 0.5 ? 2.2 : 1) + k * 30) % 90) / 90;
            const lim = livre > 0.5 ? 1960 : GX - 40;
            const x = BX + 130 + t * (lim - BX - 130);
            return <circle key={k} cx={x} cy={RY} r={9} fill={corEstrada} opacity={livre > 0.5 ? 0.95 : 0.9 * (1 - t)} />;
          })}

          <g transform={`translate(${BX} ${RY}) scale(${blocoPulse})`}>
            <Doc x={0} y={0} w={250} h={330} cor={KIN.gold} titulo={titulo} frame={frame} fs={62} />
          </g>

          {IX.map((x0, i) => {
            const p = pop(frame, fps, fi[i], 9);
            if (p <= 0.001) return null;
            const x = x0 + anda;
            const y = IY[i] + Math.sin(frame * 0.08 + i) * 6;
            const up = IY[i] < RY;
            const cor = interpolateColors(livre, [0, 1], [i === 3 ? KIN.cyan : KIN.gold, KIN.green]);
            const s = Math.min(1.1, p) * (1 + imp[i].pulse * 0.6);
            return (
              <g key={i}>
                <line x1={x} x2={x} y1={RY} y2={RY + (y - RY) * 0.5 * Math.min(1, p)} stroke={cor}
                      strokeWidth={4} opacity={0.7} />
                <circle cx={x} cy={RY} r={10} fill={cor} />
                <g transform={`translate(${x} ${y}) scale(${s})`}>
                  {i === 0 ? <Tag x={0} y={0} cor={KIN.green} s={1.35} rot={-12 + Math.sin(frame * 0.12) * 5} /> : null}
                  {i === 1
                    ? [2, 1, 0].map((k) => {
                        const d = ramp(frame, fi[1] + k * 5, fi[1] + 10 + k * 5);
                        return <Doc key={k} x={(k - 1) * 62 * d} y={(1 - k) * 22 * d} w={112} h={150} cor={cor}
                                    frame={frame + k * 7} linhas={3} o={k === 0 ? 1 : 0.75} />;
                      })
                    : null}
                  {i === 2 ? (
                    <g transform={`rotate(${mo * 180})`}>
                      <path d={hex(Math.min(1, mo))} fill={cor} fillOpacity={0.1} stroke={cor} strokeWidth={6}
                            strokeLinejoin="round" />
                      <path d={hex(Math.min(1, mo) * 0.6)} fill="none" stroke={cor} strokeWidth={3} opacity={0.5}
                            transform="scale(0.5)" />
                    </g>
                  ) : null}
                  {i === 3 ? <Cloud x={0} y={0} cor={cor} s={1.5} frame={frame} /> : null}
                </g>
                <Lb t={rotulos[i] ?? ""} x={x} y={up ? IY[i] - 150 : IY[i] + 150} fs={40} cor={cor}
                    o={ramp(frame, fi[i] + 2, fi[i] + 8)} />
              </g>
            );
          })}

          <g transform={`translate(${GX} ${RY - 250})`}>
            <rect x={-26} y={-26} width={52} height={52} rx={10} fill={KIN.bg} stroke={corCancela} strokeWidth={7} />
            <g transform={`rotate(${-abre * 88})`}>
              <rect x={-13} y={0} width={26} height={500} rx={10} fill={corCancela} fillOpacity={0.14}
                    stroke={corCancela} strokeWidth={6} />
              {[0, 1, 2, 3, 4].map((k) => (
                <rect key={k} x={-13} y={46 + k * 92} width={26} height={40} fill={corCancela} opacity={0.85} />
              ))}
            </g>
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {frame >= fAbre && frame < fAbre + 30 ? (
          <div style={{ position: "absolute", left: GX, top: RY, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fAbre} colors={[KIN.green, KIN.gold]}
                      count={18} spread={230} />
          </div>
        ) : null}
      </div>
      {iA.flash + iL.flash > 0.004 ? (
        <Flash opacity={iA.flash * 0.9 + iL.flash * 0.4} color={KIN.green} at="86% 50%" />
      ) : null}
    </AbsoluteFill>
  );
};
