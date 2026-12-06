import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const presidenteNaoCeoSchema = z.object({
  durF: z.number(),

  hires: z.array(z.number()),
  hiresLabelFrame: z.number(),

  shiftFrame: z.number(),
  boardFrame: z.number(),
  presidenteFrame: z.number(),
  ceoFrame: z.number(),

  coreFrame: z.number(),
  impactFrame: z.number(),

  labels: z.array(z.string()),
});
export type PresidenteNaoCeoProps = z.infer<typeof presidenteNaoCeoSchema>;
export const presidenteNaoCeoDefaults: PresidenteNaoCeoProps = {
  durF: 522,
  hires: [67, 83, 90, 131, 150, 170, 224],
  hiresLabelFrame: 83,
  shiftFrame: 285,
  boardFrame: 326,
  presidenteFrame: 349,
  ceoFrame: 402,
  coreFrame: 461,
  impactFrame: 504,
  labels: ["NOVOS FUNCIONÁRIOS", "PRESIDENTE", "CEO", "IA"],
};

type P = [number, number];
const SW = 4;
const L2X = [480, 960, 1440];
const Y2 = 620;
const Y3 = 810;
const BW = 132;
const BH = 90;
const CEO = { x: 960, y: 410, w: 260, h: 120 };
const slot = (s: number) => ({ x: L2X[Math.floor(s / 3)] + ((s % 3) - 1) * 160, px: L2X[Math.floor(s / 3)] });
const INICIAIS = [1, 7];
const ORDEM = [4, 0, 8, 2, 6, 3, 5];

const along = (pts: P[], t: number): P => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = t * segs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const k = segs[i] ? Math.min(1, d / segs[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= segs[i];
  }
  return pts[0];
};

const Fio: React.FC<{ pts: P[]; p: number; cor: string; sw?: number; op?: number }> = ({ pts, p, cor, sw = SW, op = 1 }) =>
  p <= 0 ? null : (
    <path d={`M ${pts.map((q) => q.join(" ")).join(" L ")}`} fill="none" stroke={cor} strokeWidth={sw} opacity={op}
      strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  );

const Caixa: React.FC<{ x: number; y: number; cor: string; s?: number; op?: number }> = ({ x, y, cor, s = 1, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op} fill="none" stroke={cor} strokeWidth={SW} strokeLinejoin="round">
    <rect x={-BW / 2} y={-BH / 2} width={BW} height={BH} rx={12} fill={`${cor}1C`} />
    <circle cx={0} cy={-14} r={12} />
    <path d="M -24 28 Q -24 4 0 4 Q 24 4 24 28" strokeLinecap="round" />
  </g>
);

export const MotionPresidenteNaoCeo: React.FC<PresidenteNaoCeoProps> = ({
  durF, hires, hiresLabelFrame, shiftFrame, boardFrame, presidenteFrame, ceoFrame, coreFrame, impactFrame, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 5, pulse: 0.16 });
  const boost = interpolate(frame - imp, [0, 3, 18], [0, 1, 0.4], clamp);
  const pos = frame >= imp;

  const sh = interpolate(frame, [shiftFrame, shiftFrame + 30], [0, 1], { ...clamp, easing: OUT });
  const orgT = `translate(960 ${540 + sh * 115}) scale(${1.15 - sh * 0.15}) translate(-960 -655)`;

  const ceoOn = interpolate(frame - ceoFrame, [0, 6], [0, 1], clamp);
  const ceoCor = ceoOn > 0 ? KIN.cyan : KIN.grid;
  const coreT = interpolate(frame, [coreFrame, imp], [0, 1], { ...clamp, easing: SUCK });
  const fluxoCor = pos ? KIN.cyan : KIN.gold;

  const board = spring({ frame: frame - boardFrame, fps, config: { damping: 12, mass: 0.7, stiffness: 140 } });
  const linha = interpolate(frame, [shiftFrame + 10, shiftFrame + 34], [0, 1], { ...clamp, easing: OUT });
  const pres = interpolate(frame - presidenteFrame, [0, 7], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="pnc-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="pnc-core">
              <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.6} />
              <stop offset="60%" stopColor={KIN.cyan} stopOpacity={0.15} />
              <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g filter="url(#pnc-glow)">
            <Fio pts={[[960, 290], [240, 290]]} p={linha} cor={KIN.gold} sw={3} op={0.8} />
            <Fio pts={[[960, 290], [1680, 290]]} p={linha} cor={KIN.gold} sw={3} op={0.8} />
            {frame >= boardFrame ? (
              <g transform={`translate(960 ${150 - (1 - board) * 70})`} opacity={Math.min(1, board * 1.6)}
                fill="none" strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
                <rect x={-56} y={-84} width={112} height={132} rx={22} stroke={KIN.gold} fill={`${KIN.gold}1C`} />
                <path d="M -78 14 V 62 H 78 V 14" stroke={KIN.gold} />
                <circle cx={0} cy={-36} r={24} stroke={KIN.paper} fill={KIN.bg} />
                <path d="M -44 44 Q -44 -2 0 -2 Q 44 -2 44 44 Z" stroke={KIN.paper} fill={KIN.bg} />
              </g>
            ) : null}
            {pres > 0 ? (
              <path d={`M 960 222 V ${CEO.y - CEO.h / 2 - 6}`} stroke={KIN.paper} strokeWidth={3} strokeDasharray="6 12"
                strokeDashoffset={-frame * 0.6} opacity={0.7 * pres} fill="none" />
            ) : null}
            <text x={1080} y={150} textAnchor="start" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
              fontSize={46} letterSpacing={3} fill={KIN.paper} opacity={pres}
              transform={`translate(${(1 - pres) * 24} 0)`}>
              {labels[1] ?? ""}
            </text>

            <g transform={orgT}>
              {L2X.map((x, i) => {
                const pts: P[] = [[960, CEO.y + CEO.h / 2], [960, 525], [x, 525], [x, Y2 - BH / 2]];
                const t = ((frame + i * 13) % 40) / 40;
                const [dx, dy] = along(pts, t);
                return (
                  <g key={`a${i}`}>
                    <Fio pts={pts} p={1} cor={fluxoCor} op={pos ? 1 : 0.55} sw={SW + boost * 3} />
                    {pos ? <circle cx={dx} cy={dy} r={8 + boost * 4} fill={KIN.paper} /> : null}
                  </g>
                );
              })}
              {L2X.map((x, i) => (
                <Caixa key={`c${i}`} x={x} y={Y2} cor={KIN.gold} s={1 + 0.02 * Math.sin(frame * 0.13 + i * 2)} />
              ))}

              {[...INICIAIS.map((s) => ({ s, b: -99 })), ...ORDEM.map((s, k) => ({ s, b: hires[k] ?? 9999 }))].map(({ s, b }) => {
                if (frame < b) return null;
                const { x, px } = slot(s);
                const pts: P[] = [[px, Y2 + BH / 2], [px, 715], [x, 715], [x, Y3 - BH / 2]];
                const ent = spring({ frame: frame - b, fps, config: { damping: 10, mass: 0.6, stiffness: 160 } });
                const fio = interpolate(frame - b, [4, 16], [0, 1], { ...clamp, easing: OUT });
                const novo = b >= 0 && frame < b + 20;
                const anel = interpolate(frame - b, [0, 18], [0, 1], clamp);
                const t = ((frame + s * 11) % 46) / 46;
                const [dx, dy] = along(pts, t);
                return (
                  <g key={`f${s}`}>
                    <Fio pts={pts} p={fio} cor={novo ? KIN.green : KIN.gold} op={0.8} />
                    {fio >= 1 ? <circle cx={dx} cy={dy} r={6} fill={fluxoCor} /> : null}
                    {b >= 0 && anel < 1 ? (
                      <circle cx={x} cy={Y3} r={50 + anel * 70} fill="none" stroke={KIN.green} strokeWidth={4} opacity={1 - anel} />
                    ) : null}
                    <Caixa x={x} y={Y3} cor={novo ? KIN.green : KIN.gold} s={interpolate(ent, [0, 1], [0.3, 1])} op={Math.min(1, ent * 1.8)} />
                  </g>
                );
              })}
              <text x={960} y={950} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
                fontSize={42} letterSpacing={4} fill={KIN.green}
                opacity={interpolate(frame - hiresLabelFrame, [0, 7], [0, 1], clamp) * (1 - 0.45 * ceoOn)}>
                {labels[0] ?? ""}
              </text>

              <rect x={CEO.x - CEO.w / 2} y={CEO.y - CEO.h / 2} width={CEO.w} height={CEO.h} rx={16}
                fill={ceoOn > 0 ? `${KIN.cyan}${pos ? "30" : "14"}` : "none"} stroke={ceoCor}
                strokeWidth={ceoOn > 0 ? 5 + 2 * Math.sin(frame * 0.35) + boost * 4 : 3}
                strokeDasharray={pos ? undefined : "14 12"} strokeDashoffset={-frame * 0.7} />
              <text x={CEO.x - CEO.w / 2 - 34} y={CEO.y} textAnchor="end" dominantBaseline="central" fontFamily={SANS}
                fontWeight={800} fontSize={58} letterSpacing={4} fill={KIN.cyan} opacity={ceoOn}>
                {labels[2] ?? ""}
              </text>
              {coreT > 0 ? (
                <g transform={`translate(${CEO.x} ${CEO.y}) scale(${interpolate(coreT, [0, 1], [3.2, 1]) + pulse})`}
                  opacity={interpolate(coreT, [0, 0.5], [0, 1], clamp)}>
                  <circle r={92} fill="url(#pnc-core)" />
                  <path d="M 0 -44 L 38 -22 V 22 L 0 44 L -38 22 V -22 Z" fill={KIN.bg} stroke={KIN.cyan} strokeWidth={5} strokeLinejoin="round" />
                  <circle r={24} fill="none" stroke={KIN.cyan} strokeWidth={3} strokeDasharray="8 9" transform={`rotate(${frame * 2.2})`} />
                  <circle r={9 + 2 * Math.sin(frame * 0.4)} fill={KIN.paper} />
                </g>
              ) : null}
              <text x={CEO.x + CEO.w / 2 + 34} y={CEO.y} textAnchor="start" dominantBaseline="central" fontFamily={SANS}
                fontWeight={800} fontSize={72} letterSpacing={4} fill={KIN.paper}
                opacity={interpolate(frame - imp, [0, 3], [0, 1], clamp)}
                transform={`translate(${interpolate(frame - imp, [0, 8], [-40, 0], { ...clamp, easing: OUT })} 0)`}>
                {labels[3] ?? ""}
              </text>
            </g>
          </g>
        </svg>
        <AbsoluteFill style={{ transform: "translateY(-130px)" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.cyan, KIN.paper]} count={16} spread={240} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.cyan} at="50% 38%" />
    </AbsoluteFill>
  );
};
