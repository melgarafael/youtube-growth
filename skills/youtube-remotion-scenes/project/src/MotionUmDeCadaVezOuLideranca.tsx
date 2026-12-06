import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { AUREOLA, MORTO, Rot } from "./kitB3";

const B = [
  39,
  48,
  95,
  119,
  167,
  184,
  206,
  248,
  278,
  302,
  330,
  348,
  385,
  430,
  481,
  515,
  539,
  556,
  587,
  605,
  645,
];
export const umDeCadaVezOuLiderancaSchema = z.object({
  durF: z.number().int().default(670),
  beats: z.array(z.number().int()).default(B),
});
export type UmDeCadaVezOuLiderancaProps = z.infer<typeof umDeCadaVezOuLiderancaSchema>;
export const umDeCadaVezOuLiderancaDefaults: UmDeCadaVezOuLiderancaProps = { durF: 670, beats: B };

const LX = 280;
const LANES = [340, 550, 760];
const LEAD = { x: 1427, y: 370, r: 66 };
const TEAM = [1167, 1427, 1687].map((x) => ({ x, y: 800 }));

const No: React.FC<{ x: number; y: number; r: number; cor: string; s?: number; frame: number }> = ({
  x, y, r, cor, s = 1, frame,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r} fill={KIN.bg} stroke={cor} strokeWidth={6} />
    <circle r={r} fill={cor} fillOpacity={0.08} />
    <circle r={r * 0.56} fill="none" stroke={cor} strokeWidth={3} opacity={0.55}
            strokeDasharray="10 9" transform={`rotate(${frame * 1.4})`} />
    <circle r={r * 0.2 * (1 + 0.18 * Math.sin(frame * 0.3 + x))} fill={cor} />
  </g>
);

const Ficha: React.FC<{ x: number; y: number; s?: number; o?: number; cor: string }> = ({ x, y, s = 1, o = 1, cor }) =>
  o <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <rect x={-27} y={-35} width={54} height={70} rx={7} fill={KIN.bg} stroke={cor} strokeWidth={5} />
      <path d="M-14 -15L14 -15M-14 0L14 0M-14 15L4 15" stroke={cor} strokeWidth={4} strokeLinecap="round" />
    </g>
  );

export const MotionUmDeCadaVezOuLideranca: React.FC<UmDeCadaVezOuLiderancaProps> = ({ durF, beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = (i: number) => beats[i] ?? B[i];
  const at = (f: number, d = 10, e = OUT) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: e });
  void durF;

  const iAmb = useImpact(frame, fps, b(11), { shake: 3.4 });
  const iLid = useImpact(frame, fps, b(15), { shake: 3.6 });
  const iTar = useImpact(frame, fps, b(17), { shake: 3.2 });
  const iA = [b(1), b(3), b(7)].map((f) => useImpact(frame, fps, f, { shake: 2.2 }));
  const sx = iAmb.shakeX + iLid.shakeX + iTar.shakeX + iA[0].shakeX + iA[1].shakeX + iA[2].shakeX;
  const sy = iAmb.shakeY + iLid.shakeY + iTar.shakeY + iA[0].shakeY + iA[1].shakeY + iA[2].shakeY;
  const flash = Math.max(iAmb.flash, iLid.flash, iTar.flash);

  const fNasce = [b(1), b(3), b(7)];
  const fFicha = [b(2), b(3) + 22, b(8)];
  const fRoda = [b(3), b(3) + 40, b(9)];

  const kf: [number, number, number][] = [
    [0, 620, 250],
    [b(0), LX + 40, LANES[0] + 40], [fNasce[0] + 8, LX + 40, LANES[0] + 40],
    [fFicha[0] - 16, 130, LANES[0] - 110], [fFicha[0], LX - 20, LANES[0] - 10],
    [fNasce[1] - 2, LX + 40, LANES[1] + 40], [fNasce[1] + 6, LX + 40, LANES[1] + 40],
    [fFicha[1] - 12, 130, LANES[1] - 110], [fFicha[1], LX - 20, LANES[1] - 10],
    [fNasce[2] - 30, 470, LANES[2] - 120],
    [fNasce[2] - 2, LX + 40, LANES[2] + 40], [fNasce[2] + 6, LX + 40, LANES[2] + 40],
    [fFicha[2] - 14, 130, LANES[2] - 110], [fFicha[2], LX - 20, LANES[2] - 10],
    [b(10), 640, 655],
  ];
  const kfF = kf.map((k, i) => k[0] + i * 0.001);
  const cur = {
    x: interpolate(frame, kfF, kf.map((k) => k[1]), clamp),
    y: interpolate(frame, kfF, kf.map((k) => k[2]), clamp),
  };
  const clique = fNasce.some((f) => frame >= f && frame < f + 5) ? 0.82 : 1;

  const ambos = at(b(10), 10);
  const focoDir = at(b(14), 14);
  const opEsq = 1 - 0.5 * focoDir;
  const acorda = at(b(12), 14);
  const lider = at(b(15), 8);
  const corLider = interpolateColors(lider, [0, 1], [interpolateColors(acorda, [0, 1], [MORTO, KIN.ink]), KIN.gold]);
  const leque = at(b(16), 14);
  const pensa = at(b(18) - 14, 10);
  const corPainel = (lado: number) =>
    interpolateColors(lado < 0 ? ambos * (1 - focoDir * 0.7) : Math.max(ambos, focoDir), [0, 1], [KIN.grid, KIN.gold]);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="ucv-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={3} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${sx} ${sy})`}>
          <g filter="url(#ucv-glow)">
            {[-1, 1].map((s) => (
              <rect key={s} x={s < 0 ? 46 : 986} y={34} width={888} height={1012} rx={30} fill="none"
                    stroke={corPainel(s)} strokeWidth={4 + 3 * iAmb.pulse * 6}
                    opacity={0.7 + 0.3 * Math.sin(frame * 0.12 + s)} />
            ))}

            <g opacity={opEsq}>
              {LANES.map((y, i) => {
                const nasce = at(fNasce[i], 9, SNAP);
                const treinado = at(fFicha[i], 8);
                const roda = frame >= fRoda[i];
                const cor = interpolateColors(treinado, [0, 1], [MORTO, KIN.cyan]);
                return (
                  <g key={i}>
                    <line x1={LX + 70} y1={y} x2={850} y2={y} stroke={roda ? KIN.cyan : KIN.grid} strokeWidth={4}
                          strokeDasharray="14 12" strokeDashoffset={roda ? -frame * 2.2 : 0} opacity={roda ? 0.8 : 0.9} />
                    <path d={`M850 ${y - 26}L876 ${y - 26}L876 ${y + 26}L850 ${y + 26}`} fill="none"
                          stroke={roda ? KIN.cyan : KIN.grid} strokeWidth={4} />
                    {roda
                      ? [0, 1, 2].map((k) => {
                          const t = (((frame - fRoda[i]) * 1.0 + k * 20 + i * 7) % 60) / 60;
                          return (
                            <rect key={k} x={LX + 84 + t * 470 - 13} y={y - 13} width={26} height={26} rx={5}
                                  fill={KIN.bg} stroke={KIN.gold} strokeWidth={4}
                                  opacity={Math.min(1, t * 8, (1 - t) * 8)} />
                          );
                        })
                      : null}
                    {nasce < 1 ? (
                      <circle cx={LX} cy={y} r={56} fill="none" stroke={KIN.grid} strokeWidth={3} strokeDasharray="8 10"
                              transform={`rotate(${frame * 0.8} ${LX} ${y})`} />
                    ) : null}
                    {nasce > 0 ? <No x={LX} y={y} r={56} cor={cor} s={nasce * (1 + iA[i].pulse)} frame={frame} /> : null}
                    <Ficha x={LX - 78} y={y - 52} s={0.62} o={treinado} cor={KIN.gold} />
                  </g>
                );
              })}

              {[
                { i: 0, f0: b(4), f1: b(5) },
                { i: 0, f0: b(6), f1: b(6) + 14 },
                { i: 1, f0: b(9) + 4, f1: b(9) + 20 },
              ].map(({ i, f0, f1 }, k) => {
                const g = interpolate(frame, [f0, f1], [0, 0.5], clamp);
                const morre = at(f1, 14);
                if (frame < f0 || morre >= 1) return null;
                const y0 = LANES[i] + 64;
                const y1 = LANES[i + 1] - 64;
                const L = y1 - y0;
                const cor = interpolateColors(morre, [0, 0.3], [KIN.ink, KIN.red]);
                return (
                  <g key={k} opacity={1 - morre * morre} stroke={cor} strokeWidth={7} strokeLinecap="round" fill="none">
                    <line x1={LX - morre * 26} y1={y0} x2={LX - morre * 26} y2={y0 + L * g} />
                    <line x1={LX + morre * 26} y1={y1} x2={LX + morre * 26} y2={y1 - L * g} />
                    {morre > 0 ? (
                      <path d={`M${LX - 20} ${y0 + L / 2 - 20}L${LX + 20} ${y0 + L / 2 + 20}M${LX + 20} ${y0 + L / 2 - 20}L${LX - 20} ${y0 + L / 2 + 20}`}
                            strokeWidth={8} />
                    ) : null}
                  </g>
                );
              })}

              {fFicha.map((f, i) =>
                frame >= f - 16 && frame < f ? <Ficha key={i} x={cur.x - 30} y={cur.y - 34} cor={KIN.gold} /> : null,
              )}
              {frame < b(10) + 10 ? (
                <path d="M0 0L0 46L12 35L21 56L31 52L22 31L38 31Z" fill={AUREOLA} stroke={KIN.bg} strokeWidth={3}
                      strokeLinejoin="round" opacity={1 - at(b(10), 10)}
                      transform={`translate(${cur.x} ${cur.y}) scale(${1.5 * clique})`} />
              ) : null}
            </g>

            <g opacity={0.5 + 0.5 * Math.max(acorda, ambos)}>
              {TEAM.map((p, k) => {
                const dx = p.x - LEAD.x;
                const dy = p.y - LEAD.y;
                const len = Math.hypot(dx, dy);
                const ux = dx / len;
                const uy = dy / len;
                const a = { x: LEAD.x + ux * 76, y: LEAD.y + uy * 76 };
                const z = { x: p.x - ux * 62, y: p.y - uy * 62 };
                const chegou = at(b(17) + k * 4, 8);
                const corAg = interpolateColors(chegou, [0, 1], [interpolateColors(acorda, [0, 1], [MORTO, KIN.ink]), KIN.cyan]);
                return (
                  <g key={k}>
                    <line x1={a.x} y1={a.y} x2={z.x} y2={z.y} stroke={KIN.grid} strokeWidth={4} strokeDasharray="6 12" />
                    <line x1={a.x} y1={a.y} x2={a.x + (z.x - a.x) * leque} y2={a.y + (z.y - a.y) * leque}
                          stroke={KIN.gold} strokeWidth={6} strokeLinecap="round" />
                    {leque >= 1 ? (
                      <path d="M-20 -14L4 0L-20 14" fill="none" stroke={KIN.gold} strokeWidth={6} strokeLinecap="round"
                            strokeLinejoin="round"
                            transform={`translate(${z.x} ${z.y}) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI})`} />
                    ) : null}
                    {frame >= b(16)
                      ? [0, 1].map((w) => {
                          const age = frame - b(16) - k * 5 - w * 19;
                          if (age < 0) return null;
                          const t = (age % 38) / 30;
                          if (t > 1) return null;
                          const x = a.x + (z.x - a.x) * t;
                          const y = a.y + (z.y - a.y) * t;
                          return (
                            <g key={w} transform={`translate(${x} ${y})`} opacity={Math.min(1, t * 8, (1 - t) * 8)}>
                              {k === 0 ? <rect x={-15} y={-15} width={30} height={30} rx={5} fill={KIN.bg} stroke={KIN.gold} strokeWidth={5} />
                                : k === 1 ? <circle r={16} fill={KIN.bg} stroke={KIN.gold} strokeWidth={5} />
                                : <path d="M0 -18L17 13L-17 13Z" fill={KIN.bg} stroke={KIN.gold} strokeWidth={5} strokeLinejoin="round" />}
                            </g>
                          );
                        })
                      : null}
                    <No x={p.x} y={p.y} r={54} cor={corAg} s={1 + iTar.pulse * 0.8} frame={frame} />
                    <Ficha x={p.x + 74} y={p.y + 46} s={0.62 * at(b(20) + k * 3, 8, SNAP)} o={at(b(20) + k * 3, 6)} cor={KIN.gold} />
                  </g>
                );
              })}

              {frame >= b(15) - 18 && frame < b(16) ? (() => {
                const t = at(b(15) - 18, 18, OUT);
                return (
                  <g transform={`translate(${1090 + (LEAD.x - 1090) * t} ${250 + (LEAD.y - 250) * t}) scale(${1.25 - 0.45 * t})`}
                     opacity={1 - at(b(16) - 8, 8)}>
                    <rect x={-34} y={-34} width={68} height={68} rx={10} fill={KIN.bg} stroke={KIN.gold} strokeWidth={6} />
                    <path d="M-16 -2L-4 11L18 -13" fill="none" stroke={KIN.gold} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                );
              })() : null}

              {pensa > 0 ? (
                <circle cx={LEAD.x} cy={LEAD.y} r={96} fill="none" stroke={KIN.gold} strokeWidth={5} opacity={pensa}
                        strokeDasharray="34 22" transform={`rotate(${frame * 5} ${LEAD.x} ${LEAD.y})`} />
              ) : null}
              <No x={LEAD.x} y={LEAD.y} r={LEAD.r} cor={corLider} s={1 + iLid.pulse * 1.2} frame={frame} />
              <path d={`M${LEAD.x - 34} ${LEAD.y - 76}L${LEAD.x - 44} ${LEAD.y - 118}L${LEAD.x - 16} ${LEAD.y - 96}L${LEAD.x} ${LEAD.y - 128}L${LEAD.x + 16} ${LEAD.y - 96}L${LEAD.x + 44} ${LEAD.y - 118}L${LEAD.x + 34} ${LEAD.y - 76}Z`}
                    fill={corLider} fillOpacity={0.15 + 0.5 * lider} stroke={corLider} strokeWidth={5} strokeLinejoin="round" />
            </g>

            <line x1={960} y1={60} x2={960} y2={1020} stroke={KIN.grid} strokeWidth={3} strokeDasharray="4 16"
                  strokeDashoffset={-frame * 0.8} />
          </g>

          <Rot t="OPENBOT" x={490} y={100} fs={56} anchor="middle" fill={AUREOLA} o={opEsq} />
          <Rot t="PAPERCLIP" x={1430} y={100} fs={56} anchor="middle" fill={AUREOLA} o={0.6 + 0.4 * Math.max(acorda, ambos)} />
          <Rot t="UM DE CADA VEZ" x={490} y={930} fs={50} anchor="middle" fill={KIN.cyan} o={at(b(1), 8) * opEsq} />
          <Rot t="AUTONOMIA" x={490} y={184} fs={46} anchor="middle" fill={KIN.gold} o={at(b(11), 6) * opEsq} />
          <Rot t="AUTONOMIA" x={1430} y={184} fs={46} anchor="middle" fill={KIN.gold} o={at(b(11), 6)} />
          <Rot t="LIDERANÇA" x={LEAD.x + 126} y={LEAD.y} fs={50} fill={KIN.gold} o={at(b(15), 6)} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {fNasce.map((f, i) =>
          frame >= f && frame < f + 26 ? (
            <div key={i} style={{ position: "absolute", left: LX, top: LANES[i], width: 0, height: 0 }}>
              <Ricochet frame={frame} fps={fps} impactFrame={f} colors={[KIN.cyan, KIN.gold]} count={10} spread={110} />
            </div>
          ) : null,
        )}
        {frame >= b(15) && frame < b(15) + 28 ? (
          <div style={{ position: "absolute", left: LEAD.x, top: LEAD.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={b(15)} colors={[KIN.gold, KIN.cyan]} count={14} spread={170} />
          </div>
        ) : null}
      </div>
      {flash > 0.004 ? <Flash opacity={flash * 0.55} color={KIN.gold} at="50% 50%" /> : null}
    </AbsoluteFill>
  );
};
