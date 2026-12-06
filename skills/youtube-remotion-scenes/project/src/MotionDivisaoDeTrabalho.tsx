import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, OUT, PISO, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Bolha, Faixa, FP, NoIA, Prateleira } from "./faixaEPrateleira";
import { ScrimBox } from "./scrimBox";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const MORTO = "#8B96A6";
const PELE = "#F1EFE8";

export const divisaoTrabalhoSchema = z.object({

  linhaTopo: z.string(),

  linhaBase: z.string(),

  toquesBase: z.number(),

  impactFrame: z.number(),
  durF: z.number(),
  corViva: z.string(),
  corSaida: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),

  scrim: z.number(),
  escala: z.number(),

  contador: z.boolean(),

  scrimCaixa: z.number(),

  flashCaixa: z.boolean(),
});
type Props = z.infer<typeof divisaoTrabalhoSchema>;

const Mao: React.FC<{ x: number; y: number; s: number; op: number; blur: number; armLen?: number }> = ({ x, y, s, op, blur, armLen = 130 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}
    style={blur > 0.2 ? { filter: `blur(${blur}px)` } : undefined}>
    <rect x={-15} y={-55 - armLen} width={30} height={armLen} rx={13} fill="url(#dt-braco)" />
    <rect x={-34} y={-70} width={68} height={60} rx={20} fill={PELE} />
    <rect x={-29} y={-22} width={17} height={34} rx={8.5} fill={PELE} />
    <rect x={-8} y={-22} width={17} height={40} rx={8.5} fill={PELE} />
    <rect x={13} y={-22} width={17} height={32} rx={8.5} fill={PELE} />
    <rect x={-52} y={-60} width={17} height={40} rx={8.5} fill={PELE} transform="rotate(-22 -43 -40)" />
  </g>
);

const MaoIcone: React.FC<{ x: number; y: number; cor: string }> = ({ x, y, cor }) => (
  <g transform={`translate(${x},${y}) scale(0.5)`} opacity={0.95}>
    <rect x={-34} y={-70} width={68} height={60} rx={20} fill="none" stroke={cor} strokeWidth={7} />
    <rect x={-29} y={-24} width={17} height={34} rx={8.5} fill="none" stroke={cor} strokeWidth={7} />
    <rect x={-8} y={-24} width={17} height={42} rx={8.5} fill="none" stroke={cor} strokeWidth={7} />
    <rect x={13} y={-24} width={17} height={32} rx={8.5} fill="none" stroke={cor} strokeWidth={7} />
  </g>
);

export const MotionDivisaoDeTrabalho: React.FC<Props> = ({
  linhaTopo, linhaBase, toquesBase, impactFrame, durF, corViva, corSaida,
  transparent, anchor, padTop, padLeft, scrim, escala, contador, scrimCaixa, flashCaixa,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: atTop ? 1.6 : 3.2, pulse: 0 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [1, 8, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const { vw: VW, vh: VH, bx0: BX0, bx1: BX1, bh: BH, ay: AY, by: BY } = FP;
  const ACY = AY + BH / 2, BCY = BY + BH / 2;
  const SHELF_Y = FP.shelfY, SHELF_X0 = FP.shelfX0, SHELF_X1 = FP.shelfX1;
  const CNT_X = FP.cntX;

  const LBL_X = 560;

  const abreA = spring({ frame: frame - 1, fps, config: { damping: 14, mass: 0.5, stiffness: 190 } });
  const abreB = spring({ frame: frame - 4, fps, config: { damping: 14, mass: 0.5, stiffness: 190 } });
  const centro = (AY + BH + BY) / 2;
  const dyA = interpolate(abreA, [0, 1], [centro - ACY, 0], clamp);
  const dyB = interpolate(abreB, [0, 1], [centro - BCY, 0], clamp);

  const maoAy = interpolate(frame, [2, impactFrame], [ACY - 100, ACY + 4], { ...clamp, easing: SUCK });
  const velA = frame > 2 && frame <= impactFrame ? (104 / Math.max(1, impactFrame - 2)) * 1.6 : 0;
  const morte = interpolate(frame - impactFrame, [0, 9], [0, 1], { ...clamp, easing: OUT });
  const corA = interpolateColors(morte, [0, 1], [corViva, MORTO]);

  const empurra = Math.sin(Math.max(0, frame - impactFrame) * 0.22) * 14;

  const bolhasA = Array.from({ length: 6 }, (_, i) => {
    const nasce = impactFrame + 2 + i * 9;
    const t = interpolate(frame - nasce, [0, 24], [0, 1], { ...clamp, easing: OUT });

    return { x: interpolate(t, [0, 1], [BX0 + 34, BX0 + 108 + i * 108], clamp), op: t > 0 ? 1 : 0, t };
  });

  const larga = [22, 42];

  const REST_B = SHELF_Y - 18, ALTO_B = SHELF_Y - 92;
  const maoBy = (() => {
    if (frame < larga[0] - 12) return ALTO_B;
    if (frame < larga[0]) return interpolate(frame, [larga[0] - 12, larga[0]], [ALTO_B, REST_B], { ...clamp, easing: SUCK });
    if (frame < larga[0] + 10) return interpolate(frame, [larga[0], larga[0] + 10], [REST_B, ALTO_B], { ...clamp, easing: OUT });
    if (frame < larga[1]) return interpolate(frame, [larga[1] - 10, larga[1]], [ALTO_B, REST_B], { ...clamp, easing: SUCK });
    return interpolate(frame, [larga[1], larga[1] + 12], [REST_B, ALTO_B], { ...clamp, easing: OUT });
  })();
  const maoBop = interpolate(frame, [6, 12, larga[1] + 8, larga[1] + 18], [0, 1, 1, 0], clamp);

  const bolhasB = Array.from({ length: 8 }, (_, i) => {
    const nasce = larga[1] + 8 + i * 6;
    const t = interpolate(frame - nasce, [0, 44], [0, 1], { ...clamp, easing: OUT });
    return { x: BX0 + 70 + (BX1 - BX0 - 190) * t, op: interpolate(t, [0, 0.06, 0.86, 1], [0, 1, 1, 0], clamp), t };
  });

  const cntIn = interpolate(spring({ frame: frame - impactFrame, fps, config: { damping: 12, mass: 0.5, stiffness: 210 } }), [0, 1], [0, 1], clamp);
  const nA = Math.max(1, Math.min(9, 1 + Math.floor((frame - impactFrame) / 7)));
  const nB = frame >= larga[1] ? toquesBase : frame >= larga[0] ? Math.max(1, toquesBase - 1) : 0;

  const minFS = PISO / Math.max(0.5, escala);
  const FS = fit(Math.max(linhaTopo.length, linhaBase.length), VW - LBL_X - 30, minFS, 40, 0.6);
  const FSC = Math.max(minFS, 52);
  const halo = { paintOrder: "stroke" as const, stroke: "#05070B", strokeWidth: 7, strokeLinejoin: "round" as const };

  const faixa = (cor: string, y: number, alive: number) => (
    <Faixa x={BX0} y={y} w={BX1 - BX0} h={BH} cor={cor} vivo={alive} glow="url(#dt-glow)" />
  );

  const bolha = (x: number, y: number, cor: string, o: number, w = 96) =>
    <Bolha x={x} y={y} cor={cor} op={o} w={w} />;

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
    }}>
      {!transparent && <Vignette color={corViva} />}
      {transparent && scrim > 0 ? (
        <AbsoluteFill style={{
          background: `linear-gradient(to bottom, rgba(7,9,14,0) 7%, rgba(7,9,14,${scrim}) 14%, rgba(7,9,14,${scrim}) 71%, rgba(7,9,14,0) 79%)`,
          WebkitMaskImage: "linear-gradient(to right, #000 0%, #000 71%, transparent 78%)",
          maskImage: "linear-gradient(to right, #000 0%, #000 71%, transparent 78%)",
          opacity: op, pointerEvents: "none",
        }} />
      ) : null}

      {transparent && scrimCaixa > 0 ? (
        <ScrimBox x={padLeft - 26} y={padTop - 22} w={VW * escala + 52} h={VH * escala + 44}
          fadeL={54} fadeR={54} fadeT={46} fadeB={46} op={scrimCaixa * op} />
      ) : null}

      <div style={{
        position: "absolute", left: atTop ? padLeft : "50%", top: atTop ? padTop : "50%",
        transform: `${atTop ? "" : "translate(-50%,-50%) "}translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
        transformOrigin: atTop ? "top left" : "center", opacity: op,
      }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "hidden" }}>
          <defs>
            <GlowDefs id="dt-glow" std={3.2} />
            <linearGradient id="dt-braco" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={PELE} stopOpacity="0" />
              <stop offset="0.55" stopColor={PELE} stopOpacity="0.55" />
              <stop offset="1" stopColor={PELE} stopOpacity="1" />
            </linearGradient>
          </defs>

          <g transform={`translate(0, ${dyA})`}>
            {faixa(corA, AY, 1 - morte)}
            <NoIA x={BX0 + 66} y={ACY} cor={corA} glow="url(#dt-glow)"
              esc={interpolate(morte, [0, 0.4, 1], [1 + 0.05 * Math.sin(frame * 0.2), 1.18, 0.82], clamp)}
              opAresta={interpolate(morte, [0, 1], [1, 0.42], clamp)}
              opNucleo={interpolate(morte, [0, 0.6], [1, 0], clamp)} />
            {bolhasA.map((b, i) => b.op > 0 ? <g key={i}>{bolha(b.x, ACY, MORTO, 0.85)}</g> : null)}
            <Mao x={800 + empurra} y={maoAy} s={0.82} op={interpolate(frame, [1, 5], [0, 1], clamp)} blur={velA * 0.34} />
          </g>

          <text x={LBL_X} y={AY + BH + 52 + dyA} fontFamily={SANS} fontWeight={800} fontSize={FS}
            fill="#FFFFFF" {...halo} opacity={interpolate(frame, [2, 10], [0, 1], clamp)}>
            {linhaTopo}
          </text>

          <g transform={`translate(0, ${dyB})`}>
            <Prateleira x0={SHELF_X0} x1={SHELF_X1} y={SHELF_Y} cor={KIN.ink} />
            {larga.map((f, i) => {
              const t = interpolate(frame - f, [0, 7], [0, 1], { ...clamp, easing: SNAP });
              return t <= 0 ? null : (
                <rect key={i} x={SHELF_X0 + 14 + i * 152} y={SHELF_Y - 20 - (1 - t) * 34} width={134} height={16} rx={8}
                  fill={PELE} opacity={0.92 * t} />
              );
            })}
            {larga.map((f, i) => {
              const t = interpolate(frame - f - 6, [0, 14], [0, 1], { ...clamp, easing: SUCK });
              return t <= 0 || t >= 1 ? null : (
                <rect key={`d${i}`} x={SHELF_X0 + 14 + i * 152} y={SHELF_Y - 20 + t * 76} width={134} height={16} rx={8}
                  fill={PELE} opacity={0.9 * (1 - t * 0.4)} />
              );
            })}
            {faixa(corViva, BY, 1)}
            <NoIA x={BX0 + 66} y={BCY} cor={corViva} glow="url(#dt-glow)"
              esc={1 + 0.07 * Math.sin(frame * 0.22)} />
            {bolhasB.map((b, i) => b.t > 0 ? <g key={i}>{bolha(b.x, BCY, corSaida, b.op)}</g> : null)}
            <Mao x={230} y={maoBy} s={0.82} op={maoBop} blur={0} armLen={38} />
          </g>

          <text x={LBL_X} y={BY + BH + 52 + dyB} fontFamily={SANS} fontWeight={800} fontSize={FS}
            fill="#FFFFFF" {...halo} opacity={interpolate(frame, [5, 13], [0, 1], clamp)}>
            {linhaBase}
          </text>

          <g opacity={contador ? cntIn : 0} transform={`translate(0, ${(1 - cntIn) * 14})`}>
            <MaoIcone x={CNT_X - 62} y={ACY + 22 + dyA} cor={MORTO} />
            <text x={CNT_X} y={ACY + 20 + dyA} fontFamily={SANS} fontWeight={800} fontSize={FSC}
              fill={MORTO} {...halo}>{nA}</text>
            <MaoIcone x={CNT_X - 62} y={BCY + 22 + dyB} cor={corSaida} />
            <text x={CNT_X} y={BCY + 20 + dyB} fontFamily={SANS} fontWeight={800} fontSize={FSC}
              fill={corSaida} {...halo}>{nB}</text>
          </g>
        </svg>
      </div>
      {flashCaixa ? (
        <div style={{
          position: "absolute", left: padLeft, top: padTop,
          width: VW * escala, height: VH * escala, overflow: "hidden", pointerEvents: "none",
        }}>
          <Flash opacity={flash * 0.8} color={corViva} at="45% 26%" />
        </div>
      ) : (
        <Flash opacity={flash * 0.8} color={corViva} at="45% 26%" />
      )}
    </AbsoluteFill>
  );
};

export const divisaoTrabalhoDefaults: Props = {
  linhaTopo: "ENTRAR NO CHAT MATA A IA NAQUELE LEAD",
  linhaBase: "AQUI O HUMANO ESCREVEU 2 LINHAS",
  toquesBase: 2,
  impactFrame: 12,
  durF: 96,
  corViva: KIN.cyan,
  corSaida: KIN.green,
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 70,
  scrim: 0.9,
  escala: 1,
  contador: true,
  scrimCaixa: 0,
  flashCaixa: false,
};
