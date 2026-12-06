import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const PW = 560;
const PH = 380;
const VOO = 10;

export const benchmarkPraCaPraLaSchema = z.object({
  durF: z.number().int().default(78),

  beats: z.array(z.number().int()).default([12, 26, 50]),
  rotulo: z.string().default("BENCHMARK"),
});
export type BenchmarkPraCaPraLaProps = z.infer<typeof benchmarkPraCaPraLaSchema>;
export const benchmarkPraCaPraLaDefaults: BenchmarkPraCaPraLaProps = {
  durF: 78,
  beats: [12, 26, 50],
  rotulo: "BENCHMARK",
};

type P = { de: -1 | 1; x: number; y: number; rot: number; s: number; cor: string; pousa: number; seed: number };

const Placar: React.FC<{ cor: string; frame: number; seed: number; rotulo?: string; rotOp?: number }> = ({
  cor, frame, seed, rotulo, rotOp = 0,
}) => (
  <g>
    <rect x={-PW / 2} y={-PH / 2} width={PW} height={PH} rx={20} fill={KIN.bg} fillOpacity={0.93} stroke={cor} strokeWidth={6} />
    {rotulo && rotOp > 0 ? (
      <text x={-PW / 2 + 34} y={-PH / 2 + 62} fontFamily={SANS} fontWeight={800} fontSize={42} letterSpacing={3}
            fill={KIN.paper} opacity={rotOp}>{rotulo}</text>
    ) : (
      <path d={`M${-PW / 2 + 34} ${-PH / 2 + 46}h170M${-PW / 2 + 224} ${-PH / 2 + 46}h70`} stroke={cor} strokeWidth={10}
            strokeLinecap="round" opacity={0.55} />
    )}
    <path d={`M${-PW / 2 + 34} ${PH / 2 - 34}H${PW / 2 - 34}`} stroke={cor} strokeWidth={4} strokeLinecap="round" />
    {Array.from({ length: 6 }, (_, k) => {
      const h = (0.22 + 0.7 * Math.abs(Math.sin(frame * 0.33 + k * 1.7 + seed))) * (PH - 150);
      return (
        <rect key={k} x={-PW / 2 + 52 + k * 80} y={PH / 2 - 36 - h} width={54} height={h} rx={6}
              fill={cor} fillOpacity={0.28} stroke={cor} strokeWidth={4} />
      );
    })}
  </g>
);

export const MotionBenchmarkPraCaPraLa: React.FC<BenchmarkPraCaPraLaProps> = ({ durF, beats, rotulo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fRot = beats[0] ?? 12;
  const fCa = beats[1] ?? 26;
  const fLa = beats[2] ?? 50;

  const resto = Math.max(3, Math.floor((durF - 2 - (fLa + 6)) / 3));

  const voadores: P[] = [
    { de: -1, x: 1370, y: 470, rot: 8, s: 1, cor: KIN.cyan, pousa: fCa + 6, seed: 1.3 },
    { de: 1, x: 540, y: 600, rot: -9, s: 1, cor: KIN.gold, pousa: fLa + 6, seed: 4.1 },
    { de: -1, x: 1150, y: 800, rot: -6, s: 0.82, cor: KIN.red, pousa: fLa + 6 + resto, seed: 2.2 },
    { de: 1, x: 760, y: 270, rot: 7, s: 0.82, cor: KIN.cyan, pousa: fLa + 6 + resto * 2, seed: 5.7 },
    { de: -1, x: 1010, y: 520, rot: 13, s: 0.9, cor: KIN.gold, pousa: fLa + 6 + resto * 3, seed: 0.4 },
  ];

  const iCa = useImpact(frame, fps, voadores[0].pousa, { shake: 6 });
  const iLa = useImpact(frame, fps, voadores[1].pousa, { shake: 6 });

  const tranco = (desde: number) =>
    voadores.reduce((acc, v) => {
      const t = frame - v.pousa;
      return v.pousa > desde && t >= 0 ? acc + v.de * -1 * Math.exp(-t / 6) * Math.cos(t * 0.8) : acc;
    }, 0);

  const rotOp = interpolate(frame, [fRot, fRot + 3], [0, 1], clamp);
  const rotPop = 1 + interpolate(frame, [fRot, fRot + 3, fRot + 9], [0, 0.08, 0], clamp);
  const t0 = tranco(-1);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.red} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="bcl-glow" filterUnits="userSpaceOnUse" x={-900} y={-300} width={3720} height={1680}>
            <feGaussianBlur stdDeviation={3} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${iCa.shakeX + iLa.shakeX} ${iCa.shakeY + iLa.shakeY})`} filter="url(#bcl-glow)">
          <g transform={`translate(${960 + t0 * 46} ${540 + Math.sin(frame * 0.5) * 3}) rotate(${-2 + t0 * 5}) scale(${1.22 * rotPop})`}>
            <Placar cor="#9AA8BC" frame={frame} seed={0} rotulo={rotulo} rotOp={rotOp} />
          </g>

          {voadores.map((v, i) => {
            const ini = v.pousa - VOO;
            if (frame < ini) return null;
            const p = interpolate(frame, [ini, v.pousa], [0, 1], { ...clamp, easing: OUT });
            const t = frame - v.pousa;
            const quica = t >= 0 ? Math.exp(-t / 5) * Math.sin(t * 0.9) : 0;
            const emp = tranco(v.pousa);
            const pos = (q: number) => ({
              x: v.x + v.de * (1 - q) * 1500 + emp * 40,

              y: v.y - Math.sin(q * Math.PI) * 130,
              r: v.rot + v.de * (1 - q) * -70 + quica * 9 + emp * 4,
            });
            const a = pos(p);
            return (
              <g key={i}>
                {p < 1 ? [0.1, 0.2].map((d) => {
                  const g = pos(Math.max(0, p - d));
                  return (
                    <g key={d} transform={`translate(${g.x} ${g.y}) rotate(${g.r}) scale(${v.s})`} opacity={0.3 - d}>
                      <rect x={-PW / 2} y={-PH / 2} width={PW} height={PH} rx={20} fill="none" stroke={v.cor} strokeWidth={4} />
                    </g>
                  );
                }) : null}
                <g transform={`translate(${a.x} ${a.y}) rotate(${a.r}) scale(${v.s})`}>
                  <Placar cor={v.cor} frame={frame} seed={v.seed} />
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {voadores.map((v, i) =>
          frame >= v.pousa && frame < v.pousa + 24 ? (
            <div key={i} style={{ position: "absolute", left: v.x - v.de * 200, top: v.y, width: 0, height: 0 }}>
              <Ricochet frame={frame} fps={fps} impactFrame={v.pousa} colors={[v.cor, KIN.paper]} count={10} spread={150} />
            </div>
          ) : null,
        )}
      </div>
      {Math.max(iCa.flash, iLa.flash) > 0.004 ? (
        <Flash opacity={Math.max(iCa.flash, iLa.flash) * 0.45} color={KIN.paper} at="50% 50%" />
      ) : null}
    </AbsoluteFill>
  );
};
