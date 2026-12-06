import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const PRESO = "#8C9BB0";
const ORI = { x: 470, y: 860 };
const COP = { x: 1370, y: 740 };
const TRONCO = 900;
const RAMO = 760;

export const forkVersaoSuaSchema = z.object({
  durF: z.number().int().default(630),
  fOpen: z.number().int().default(166),
  fFork: z.number().int().default(200),
  fSua: z.number().int().default(219),
  fSlot: z.number().int().default(275),
  fCriar: z.number().int().default(323),
  fFunc: z.number().int().default(443),
  fCorr: z.number().int().default(492),
  fMelh: z.number().int().default(520),
  fIA: z.number().int().default(553),
  fFim: z.number().int().default(607),
});
export type ForkVersaoSuaProps = z.infer<typeof forkVersaoSuaSchema>;
export const forkVersaoSuaDefaults: ForkVersaoSuaProps = {
  durF: 630, fOpen: 166, fFork: 200, fSua: 219, fSlot: 275, fCriar: 323,
  fFunc: 443, fCorr: 492, fMelh: 520, fIA: 553, fFim: 607,
};

const MODS = [
  { x: -165, y: -285 },
  { x: 15, y: -285 },
  { x: -165, y: -145 },
  { x: 15, y: -145 },
];
const MW = 150;
const MH = 130;
const CRACK = "-100,-145 -82,-108 -106,-80 -78,-46 -96,-15";

const Modulo: React.FC<{ x: number; y: number; w?: number; h?: number; cor: string; vivo: number; sw?: number }> = ({
  x, y, w = MW, h = MH, cor, vivo, sw = 4,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={10} fill={cor} fillOpacity={0.06 + vivo * 0.14} stroke={cor}
      strokeWidth={sw} strokeOpacity={0.55 + vivo * 0.45} />
    <rect x={x + 18} y={y + 26} width={(w - 36) * (0.5 + vivo * 0.5)} height={8} rx={4} fill={cor} opacity={0.75} />
    <rect x={x + 18} y={y + 52} width={(w - 36) * 0.55} height={8} rx={4} fill={cor} opacity={0.4} />
  </g>
);

const Rotulo: React.FC<{ x: number; y: number; t: string; cor: string; op: number; size?: number; anchor?: "middle" | "end" }> = ({
  x, y, t, cor, op, size = 40, anchor = "middle",
}) => (
  <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontFamily={SANS} fontWeight={800}
    fontSize={size} letterSpacing={3} fill={cor} opacity={op}>{t}</text>
);

export const MotionForkVersaoSua: React.FC<ForkVersaoSuaProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = (at: number, dur: number, e = OUT) => interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: e });

  const cam = k(p.fFork - 4, 26, SUCK);
  const s = interpolate(cam, [0, 1], [1.6, 1.12]);
  const fx = interpolate(cam, [0, 1], [ORI.x, 980]);
  const fy = interpolate(cam, [0, 1], [690, 590]);

  const open = k(p.fOpen, 10, SNAP);
  const ramo = k(p.fFork, 16);
  const nasce = k(p.fFork + 3, 20);
  const sua = k(p.fSua, 10, SNAP);
  const slot = k(p.fSlot, 10);
  const func = k(p.fFunc, 12, SNAP);
  const corrSai = k(p.fCorr, 9, SUCK);
  const corrEntra = k(p.fCorr + 5, 11, SNAP);
  const melh = k(p.fMelh, 12, SNAP);
  const ia = k(p.fIA, 12, SNAP);
  const fim = k(p.fFim, 10, SNAP);

  const iSua = useImpact(f, fps, p.fSua, { shake: 2.2 });
  const iFim = useImpact(f, fps, p.fFim, { shake: 4.2 });
  const batidas = [p.fFunc, p.fCorr + 5, p.fMelh, p.fIA].map((b) => useImpact(f, fps, b + 8, { shake: 1.6, pulse: 0.05 }));
  const tranco = batidas.reduce((a, b) => a + b.pulse, 0);

  const corCopia = interpolateColors(sua, [0, 1], [PRESO, KIN.gold]);
  const cx = interpolate(nasce, [0, 1], [ORI.x, COP.x]);
  const cy = interpolate(nasce, [0, 1], [ORI.y, COP.y]) - Math.sin(nasce * Math.PI) * 90;
  const cs = 1.12 + func * 0.05 + corrEntra * 0.04 + melh * 0.05 + ia * 0.04 + fim * 0.12 + tranco + iFim.pulse * 0.5;
  const pulso = (i: number) => 0.5 + 0.5 * Math.sin(f / 7 - i * 1.3);
  const criar = f >= p.fCriar && f < p.fFunc ? 1 : 0;

  const rotulos: [string, number, string][] = [
    ["FUNCIONALIDADE", func, KIN.gold],
    ["CORREÇÃO", corrEntra, KIN.green],
    ["MELHORIA", melh, KIN.gold],
    ["MODELO DE IA", ia, KIN.cyan],
  ];

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <AbsoluteFill style={{ transform: `translate(${iSua.shakeX + iFim.shakeX}px, ${iSua.shakeY + iFim.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="fk-glow" filterUnits="userSpaceOnUse" x={-3000} y={-3000} width={8000} height={8000}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g transform={`translate(${960 - fx * s} ${540 - fy * s}) scale(${s})`} filter="url(#fk-glow)">
            <line x1={-400} y1={TRONCO} x2={2300} y2={TRONCO} stroke={PRESO} strokeWidth={5} opacity={0.7} />
            {Array.from({ length: 16 }, (_, i) => (
              <circle key={i} cx={-250 + i * 160} cy={TRONCO} r={11} fill={KIN.bg} stroke={PRESO} strokeWidth={4} />
            ))}
            <circle cx={-300 + ((f * 9) % 2500)} cy={TRONCO} r={8} fill={KIN.paper} />

            {ramo > 0 ? (
              <path d={`M700 ${TRONCO} C 850 ${TRONCO}, 830 ${RAMO}, 980 ${RAMO} L 2300 ${RAMO}`} fill="none"
                stroke={corCopia} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramo} />
            ) : null}
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={i} cx={1010 + i * 180} cy={RAMO} r={11} fill={KIN.bg} stroke={corCopia} strokeWidth={4}
                opacity={k(p.fFork + 10 + i * 3, 6)} />
            ))}
            {ramo >= 1 ? <circle cx={980 + ((f * 7) % 950)} cy={RAMO} r={8} fill={corCopia} /> : null}
            <Rotulo x={790} y={742} t="FORK" cor={KIN.paper} op={k(p.fFork + 3, 6)} />

            <g transform={`translate(${ORI.x} ${ORI.y})`} opacity={1 - fim * 0.45}>
              <line x1={0} y1={0} x2={0.01} y2={TRONCO - ORI.y} stroke={PRESO} strokeWidth={5} />
              <rect x={-180} y={-300} width={360} height={300} rx={18} fill="none" stroke={PRESO} strokeWidth={5} />
              {MODS.map((m, i) => <Modulo key={i} x={m.x} y={m.y} cor={PRESO} vivo={pulso(i)} />)}
              <polyline points={CRACK} fill="none" stroke={KIN.red} strokeWidth={4} opacity={0.85} />
              <rect x={-165} y={-420} width={MW} height={105} rx={10} fill="none" stroke={KIN.gold} strokeWidth={4}
                strokeDasharray="12 10" opacity={k(62, 8) * (1 - k(p.fFork, 8)) * (0.45 + 0.55 * pulso(0))} />
            </g>
            <Rotulo x={ORI.x} y={ORI.y - 345 - (1 - cam) * 105} t="OPEN SOURCE" cor={PRESO} op={open} />

            {nasce > 0 ? (
              <g transform={`translate(${cx} ${cy}) scale(${cs})`} opacity={Math.min(1, nasce * 3)}>
                <line x1={0} y1={0} x2={0.01} y2={20 / cs} stroke={corCopia} strokeWidth={5} />
                <rect x={-180} y={-300} width={360} height={300} rx={18} fill={KIN.gold} fillOpacity={sua * 0.05}
                  stroke={corCopia} strokeWidth={5 + sua * 2} />
                <Modulo x={MODS[0].x} y={MODS[0].y} cor={corCopia} vivo={criar ? pulso(0) : 0.4} />
                <Modulo x={MODS[1].x} y={MODS[1].y - melh * 30} w={MW + melh * 65} h={MH + melh * 30} cor={corCopia}
                  vivo={criar ? pulso(1) : 0.4 + melh * 0.6} sw={4 + melh * 3} />
                {corrSai < 1 ? (
                  <g transform={`translate(${-corrSai * 120} ${corrSai * 260}) rotate(${-corrSai * 28} -90 -80)`} opacity={1 - corrSai}>
                    <Modulo x={MODS[2].x} y={MODS[2].y} cor={corCopia} vivo={0.3} />
                    <polyline points={CRACK} fill="none" stroke={KIN.red} strokeWidth={5} />
                  </g>
                ) : null}
                {corrEntra > 0 ? (
                  <g transform={`translate(${(1 - corrEntra) * -260} 0)`} opacity={Math.min(1, corrEntra * 2)}>
                    <Modulo x={MODS[2].x} y={MODS[2].y} cor={KIN.green} vivo={1} sw={6} />
                  </g>
                ) : null}
                <Modulo x={MODS[3].x} y={MODS[3].y} cor={corCopia} vivo={criar ? pulso(3) : 0.4} />
                {ia > 0 ? (
                  <g transform={`translate(${90 + (1 - ia) * 330} ${-62})`} opacity={Math.min(1, ia * 2)}>
                    {[-24, 0, 24].map((d) => (
                      <g key={d} stroke={KIN.cyan} strokeWidth={4}>
                        <line x1={d} y1={-44} x2={d + 0.01} y2={-32} /><line x1={d} y1={32} x2={d + 0.01} y2={44} />
                        <line x1={-44} y1={d} x2={-32} y2={d + 0.01} /><line x1={32} y1={d} x2={44} y2={d + 0.01} />
                      </g>
                    ))}
                    <rect x={-32} y={-32} width={64} height={64} rx={8} fill={KIN.bg} stroke={KIN.cyan} strokeWidth={5} />
                    <rect x={-13} y={-13} width={26} height={26} rx={4} fill={KIN.cyan} opacity={0.5 + 0.5 * pulso(2)} />
                  </g>
                ) : null}
                <rect x={-165} y={-420} width={MW} height={105} rx={10} fill="none" stroke={KIN.gold} strokeWidth={4}
                  strokeDasharray="12 10" opacity={slot * (1 - func) * (0.45 + 0.55 * pulso(0))} />
                {func > 0 ? (
                  <g transform={`translate(0 ${(1 - func) * -280})`} opacity={Math.min(1, func * 2)}>
                    <Modulo x={-165} y={-420} h={105} cor={KIN.gold} vivo={1} sw={6} />
                    <line x1={-130} y1={-315} x2={-129.99} y2={-300} stroke={KIN.gold} strokeWidth={6} />
                    <line x1={-50} y1={-315} x2={-49.99} y2={-300} stroke={KIN.gold} strokeWidth={6} />
                  </g>
                ) : null}
              </g>
            ) : null}

            {sua > 0 ? (
              <g transform={`translate(${COP.x} 832) scale(${0.6 + sua * 0.4 + iSua.pulse})`} opacity={Math.min(1, sua * 2)}>
                <rect x={-170} y={-36} width={340} height={72} rx={12} fill={KIN.bg} stroke={KIN.gold} strokeWidth={4} />
                <Rotulo x={0} y={2} t="VERSÃO SUA" cor={KIN.gold} op={1} />
              </g>
            ) : null}

            {rotulos.map(([t, v, cor], i) => (
              <g key={t} opacity={Math.min(1, v * 2)} transform={`translate(${(1 - v) * -40} 0)`}>
                <Rotulo x={1040} y={270 + i * 74} t={t} cor={cor} op={1} size={38} anchor="end" />
                <rect x={1056} y={270 + i * 74 - 5} width={30} height={10} rx={5} fill={cor} />
              </g>
            ))}
          </g>
        </svg>
        <AbsoluteFill style={{ transform: "translate(410px, -70px)" }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fFim} colors={[KIN.gold, KIN.cyan]} count={16} spread={260} />
        </AbsoluteFill>
      </AbsoluteFill>
      {iSua.flash > 0.004 ? <Flash opacity={iSua.flash * 0.5} color={KIN.gold} at="71% 50%" /> : null}
      {iFim.flash > 0.004 ? <Flash opacity={iFim.flash * 0.8} color={KIN.gold} at="71% 44%" /> : null}
    </AbsoluteFill>
  );
};
