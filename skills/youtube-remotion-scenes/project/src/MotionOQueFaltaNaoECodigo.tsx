import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const oQueFaltaSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  linha1: z.string(),
  linha2: z.string(),
  moeda: z.string(),
  roscas: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof oQueFaltaSchema>;

const GRAV = Easing.in(Easing.quad);
const q = (p0: [number, number], c: [number, number], p1: [number, number], t: number): [number, number] => [
  (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0],
  (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1],
];

export const MotionOQueFaltaNaoECodigo: React.FC<Props> = ({
  durF, impactFrame, linha1, linha2, moeda, roscas,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 2.6, pulse: 0 });

  const piso = (px: number) => Math.max(PISO / Math.max(0.4, escala), px);
  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const op = interpolate(frame, [0, 5, durF - SAIDA, durF], [0, 1, 1, 0], clamp);

  const MX = 190 + padLeft, MY = 280, MW = 370, MH = 480;
  const CHAO = 862;
  const POS = [
    [MX + 122, MY + 148], [MX + 248, MY + 148],
    [MX + 122, MY + 314], [MX + 248, MY + 314],
  ] as [number, number][];
  const ROSCA_R = 46;
  const ENGATE = POS[1];

  const nasce = (d: number) => spring({ frame: frame - d, fps, config: { damping: 13, mass: 0.5, stiffness: 180 } });
  const eMaq = nasce(0);

  const BATE = 6;
  const HIT: [number, number] = [MX + 4, MY + 148];

  const POUSO: [number, number] = [MX - 10, CHAO - 20];
  const tA = interpolate(frame, [0, BATE], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const tB = interpolate(frame - BATE, [0, 26], [0, 1], { ...clamp, easing: GRAV });
  const antes = frame < BATE;
  const [ex, ey] = antes
    ? [interpolate(tA, [0, 1], [MX - 320, HIT[0]], clamp), interpolate(tA, [0, 1], [MY - 96, HIT[1]], clamp)]
    : q(HIT, [MX - 80, MY + 30], POUSO, tB);

  const giro = antes ? -14 : interpolate(tB, [0, 0.9, 1], [-14, 402, 396], clamp);

  const etOp = interpolate(frame - BATE, [22, 34], [1, 0.55], clamp);
  const quique = interpolate(frame - BATE, [0, 2, 7], [0, 1, 0], clamp);

  const desce = interpolate(frame - (impactFrame - 5), [0, 5], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const gy = interpolate(desce, [0, 1], [MY - 300, 0], clamp);
  const travou = frame >= impactFrame;
  const trava = spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 230 } });
  const tensao = interpolate(trava, [0, 1], [0, 1], clamp);

  const alca = interpolate(trava, [0, 0.5, 1], [0, -9, -5], clamp);

  const acesa = (i: number) => {
    const d = i === 1 ? 0 : i === 0 ? 8 : i === 3 ? 15 : 22;
    return interpolate(frame - impactFrame - d, [0, 8], [0, 1], clamp);
  };
  const respira = travou ? 0.5 + 0.5 * Math.sin((frame - impactFrame) * 0.16) : 0;

  const eL1 = spring({ frame: frame - 1, fps, config: { damping: 13, mass: 0.5, stiffness: 180 } });
  const eL2 = spring({ frame: frame - impactFrame - 3, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });

  const halo = "0 0 3px #000, 0 0 11px rgba(0,0,0,0.96), 0 8px 22px rgba(0,0,0,0.95)";
  const st = (c: string, w: number) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const });

  const TX = 1160 + padLeft, TW = 740, TSZ = piso(54);
  const TAG = `M ${ex - 84},${ey - 46} L ${ex + 78},${ey - 46} L ${ex + 78},${ey + 46} L ${ex - 84},${ey + 46} L ${ex - 120},${ey} Z`;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={KIN.gold} />}
      {scrim > 0 && (
        <>
          <Scrim cx={((MX + MW / 2) / 1920) * 100} cy={((MY + MH / 2) / 1080) * 100} rx={26} ry={38} intensity={scrim * op * 0.66} />
          <Scrim cx={((TX + TW / 2) / 1920) * 100} cy={26} rx={42} ry={17} intensity={scrim * op * 0.84} />
        </>
      )}

      <AbsoluteFill style={{ opacity: op, transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`, transformOrigin: "30% 46%" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M ${MX - 130},${CHAO} L ${MX + MW + 40},${CHAO}`} {...st(KIN.ink, 5)} opacity={0.32} />

          <g opacity={interpolate(eMaq, [0, 0.35], [0, 1], clamp)}
            transform={`translate(0, ${alca}) translate(${MX + MW / 2}, ${MY + MH / 2}) scale(${interpolate(eMaq, [0, 0.6, 1], [0.86, 1.03, 1], clamp)}) translate(${-(MX + MW / 2)}, ${-(MY + MH / 2)})`}>
            <rect x={MX} y={MY} width={MW} height={MH} rx={18} {...st(KIN.gold, 15)} opacity={0.1} />
            <rect x={MX} y={MY} width={MW} height={MH} rx={18} {...st(KIN.gold, 5)} />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${MX + 34 + i * 8},${MY + 32} L ${MX + MW - 34 - i * 8},${MY + 32}`}
                {...st(KIN.gold, 3)} opacity={0.3} />
            ))}
            <rect x={MX + 36} y={MY + 56} width={MW - 72} height={MH - 112} rx={10} {...st(KIN.gold, 3)} opacity={0.4} />
            <path d={`M ${MX + 40},${MY + MH} L ${MX + 40},${CHAO - 4}`} {...st(KIN.gold, 5)} opacity={0.6} />
            <path d={`M ${MX + MW - 40},${MY + MH} L ${MX + MW - 40},${CHAO - 4}`} {...st(KIN.gold, 5)} opacity={0.6} />

            {POS.slice(0, roscas).map(([cx, cy], i) => {
              const a = acesa(i);
              const on = a * (i === 1 ? 0.7 + 0.3 * respira : 1);
              const c = a > 0.15 ? KIN.gold : KIN.ink;
              return (
                <g key={i}>
                  <circle cx={cx} cy={cy} r={ROSCA_R} {...st(c, 14)} opacity={0.06 + on * 0.24} />
                  <circle cx={cx} cy={cy} r={ROSCA_R} {...st(c, 4)} opacity={0.42 + on * 0.58} />
                  {[-22, -7, 8, 23].map((dy, k) => (
                    <path key={k}
                      d={`M ${cx - 32},${cy + dy + 6} L ${cx + 32},${cy + dy - 6}`}
                      {...st(c, 3.2)} opacity={(0.3 + on * 0.6) * (k === 0 || k === 3 ? 0.6 : 1)} />
                  ))}
                </g>
              );
            })}
          </g>

          <g opacity={interpolate(frame - (impactFrame - 5), [0, 2], [0, 1], clamp)}
            style={{ filter: `blur(${!travou ? Math.min(4, (1 - desce) * 8) : 0}px)` }}
            transform={`translate(0, ${gy + alca})`}>
            <path d={`M ${ENGATE[0]},${MY - 210} L ${ENGATE[0]},${ENGATE[1] - 58}`} {...st(KIN.green, 4.5)}
              opacity={0.55 + tensao * 0.4} />
            <path d={`M ${ENGATE[0]},${ENGATE[1] - 58} C ${ENGATE[0]},${ENGATE[1] - 16} ${ENGATE[0] + 40},${ENGATE[1] - 12} ${ENGATE[0] + 40},${ENGATE[1] + 16} C ${ENGATE[0] + 40},${ENGATE[1] + 44} ${ENGATE[0] + 4},${ENGATE[1] + 44} ${ENGATE[0] - 4},${ENGATE[1] + 20}`}
              {...st(KIN.green, 16)} opacity={0.1 + tensao * 0.2} />
            <path d={`M ${ENGATE[0]},${ENGATE[1] - 58} C ${ENGATE[0]},${ENGATE[1] - 16} ${ENGATE[0] + 40},${ENGATE[1] - 12} ${ENGATE[0] + 40},${ENGATE[1] + 16} C ${ENGATE[0] + 40},${ENGATE[1] + 44} ${ENGATE[0] + 4},${ENGATE[1] + 44} ${ENGATE[0] - 4},${ENGATE[1] + 20}`}
              {...st(KIN.green, 6)} />
          </g>

          <g opacity={etOp} transform={`translate(${ex}, ${ey}) rotate(${giro}) translate(${-ex}, ${-ey})`}>
            <path d={TAG} {...st(KIN.bg, 18)} opacity={0.75} />
            <path d={TAG} {...st(KIN.red, 5.5)} />
            <circle cx={ex - 74} cy={ey} r={9} {...st(KIN.bg, 10)} opacity={0.75} />
            <circle cx={ex - 74} cy={ey} r={9} {...st(KIN.red, 3.6)} />
            <text x={ex + 4} y={ey + 16} textAnchor="middle" fill={KIN.red}
              stroke={KIN.bg} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round"
              style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46 }}>{moeda}</text>
          </g>
          {quique > 0.02 && (
            <circle cx={HIT[0]} cy={HIT[1]} r={26 + quique * 34} {...st(KIN.red, 4)} opacity={quique * 0.7} />
          )}
        </svg>

        <div style={{
          position: "absolute", left: TX, top: 196, width: TW,
          fontFamily: SANS, fontWeight: 800, fontSize: TSZ, lineHeight: 1.1, color: "#fff",
          textShadow: halo, whiteSpace: "nowrap",
          opacity: interpolate(eL1, [0, 0.35], [0, 1], clamp),
          transform: `translateY(${interpolate(eL1, [0, 1], [-22, 0], clamp)}px)`,
        }}>{linha1}</div>
        <div style={{
          position: "absolute", left: TX, top: 290, width: TW,
          fontFamily: SANS, fontWeight: 800, fontSize: TSZ, lineHeight: 1.1, color: KIN.green,
          textShadow: halo, whiteSpace: "nowrap",
          opacity: interpolate(eL2, [0, 0.3], [0, 1], clamp),
          transform: `scale(${interpolate(eL2, [0, 0.55, 1], [0.82, 1.05, 1], clamp)})`,
          transformOrigin: "0% 50%",
        }}>{linha2}</div>

        <div style={{ position: "absolute", left: ENGATE[0], top: ENGATE[1] }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.green, KIN.gold]} count={11} spread={130} />
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={KIN.green} at={`${(ENGATE[0] / 1920) * 100}% ${(ENGATE[1] / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const oQueFaltaDefaults: Props = {
  durF: 108,
  impactFrame: 12,
  linha1: "o código já é seu",
  linha2: "falta o manual de cobrar",
  moeda: "R$",
  roscas: 4,
  transparent: true,
  anchor: "top",
  padTop: 176,
  padLeft: 0,
  scrim: 0.85,
  escala: 1,
};
