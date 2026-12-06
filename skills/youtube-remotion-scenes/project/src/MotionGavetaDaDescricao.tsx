import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

export const gavetaDaDescricaoSchema = z.object({
  durF: z.number().default(45),

  impactFrame: z.number().default(28),
  transparent: z.boolean().optional(),

  anchor: z.string().default("110,120,560,560"),

  foco: z.string().default("24,43,402,354"),
  scrim: z.number().default(0.64),
  fadeInF: z.number().default(2),
  fadeOutF: z.number().default(4),

  abreF: z.number().default(12),

  playerX: z.number().default(24),
  playerY: z.number().default(43),
  playerW: z.number().default(402),
  playerH: z.number().default(226),

  painelH: z.number().default(128),

  fiosF: z.array(z.number()).default([19, 22, 25]),

  fiosFrac: z.array(z.number()).default([0.88, 0.96, 0.54]),
  corMoldura: z.string().default(KIN.gold),
  corTexto: z.string().default(KIN.ink),
  corAnel: z.string().default(KIN.cyan),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof gavetaDaDescricaoSchema>;

const CAIXA_PADRAO: Caixa = [110, 120, 560, 560];
const FOCO_PADRAO: Caixa = [24, 43, 402, 354];
const MARGEM: [number, number] = [20, 18];

const SOMBRA = "#070A0E";

export const MotionGavetaDaDescricao: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);

  const foco = parseCaixa(p.foco, FOCO_PADRAO);

  const fade = interpolate(
    frame,
    [0, p.fadeInF, p.durF - 1 - p.fadeOutF, p.durF - 2],
    [0, 1, 1, 0],
    clamp,
  );

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 2.6, pulse: 0.14, flashDur: 6,
  });

  const px = p.playerX, py = p.playerY, pw = p.playerW, ph = p.playerH;
  const costura = py + ph;
  const cxMeio = px + pw / 2;
  const panelH = p.painelH;

  const abre = interpolate(frame, [p.abreF, p.impactFrame], [0, 1], {
    ...clamp, easing: Easing.in(Easing.quad),
  });

  const hAberto = panelH * abre * (1 + pulse * 1.1);
  const chevRot = interpolate(frame, [p.abreF, p.abreF + 7], [0, 180], { ...clamp, easing: SNAP });

  const chevY = interpolate(
    frame, [p.impactFrame - 4, p.impactFrame], [costura + 13, costura - 4],
    { ...clamp, easing: SNAP },
  );

  const blur = interpolate(
    frame, [p.abreF, p.abreF + 7, p.impactFrame - 3, p.impactFrame], [0, 2.6, 5, 0], clamp,
  );

  const anelT = interpolate(frame, [p.impactFrame - 2, p.impactFrame + 10], [0, 1], { ...clamp, easing: OUT });
  const anelOp = interpolate(frame, [p.impactFrame - 2, p.impactFrame, p.impactFrame + 13], [0, 1, 0], clamp);

  const bordaPico = interpolate(frame, [p.impactFrame - 1, p.impactFrame, p.impactFrame + 5], [0, 1, 0], clamp);

  const costuraOp = interpolate(frame, [p.abreF - 1, p.abreF + 2, p.abreF + 12], [0, 0.85, 0], clamp);

  const scrubX = px + 22 + (pw - 44) * interpolate(frame, [0, p.durF], [0.33, 0.35], clamp);

  const fioX = px + 30;
  const fioW = pw - 60;
  const fioY = (i: number) => costura + 30 + i * 28;

  const painelVisivel = hAberto > 1.5;
  const rx = 11;

  const scrubY = py + ph - 24;
  const PLAY = `M ${cxMeio - 17} ${py + ph / 2 - 27} L ${cxMeio + 27} ${py + ph / 2} ` +
               `L ${cxMeio - 17} ${py + ph / 2 + 27} Z`;
  const CHEV = `M ${cxMeio - 14} ${chevY - 6} L ${cxMeio} ${chevY + 7} L ${cxMeio + 14} ${chevY - 6}`;

  const costuraAbs = { x: caixa[0] + cxMeio, y: caixa[1] + costura };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrim} margem={MARGEM} contido
             scrimOp={fade} shakeX={shakeX} shakeY={shakeY}>
        <defs>
          <GlowDefs id="gvd-glow" std={3} />
          <filter id="gvd-mb" x="-25%" y="-60%" width="150%" height="260%">
            <feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} />
          </filter>
          <clipPath id="gvd-clip">
            <rect x={px} y={costura} width={pw} height={Math.max(0, hAberto)} rx={rx} />
          </clipPath>
        </defs>

        <g opacity={fade}>
          <g filter="url(#gvd-glow)">
            <rect x={px} y={py} width={pw} height={ph} rx={rx} fill="none"
                  stroke={SOMBRA} strokeWidth={10.4} opacity={0.72} />
            <rect x={px} y={py} width={pw} height={ph} rx={rx} fill="none"
                  stroke={p.corMoldura} strokeWidth={3.4} opacity={0.95} />
          </g>
          <path d={PLAY} fill="none" stroke={SOMBRA} strokeWidth={9}
                strokeLinejoin="round" opacity={0.5} />
          <path d={PLAY} fill="none" stroke={p.corMoldura} strokeWidth={3}
                strokeLinejoin="round" opacity={0.5} />
          <line x1={px + 22} y1={scrubY} x2={px + pw - 22} y2={scrubY}
                stroke={SOMBRA} strokeWidth={8.6} strokeLinecap="round" opacity={0.55} />
          <line x1={px + 22} y1={scrubY} x2={px + pw - 22} y2={scrubY}
                stroke={p.corMoldura} strokeWidth={2.6} strokeLinecap="round" opacity={0.34} />
          <line x1={px + 22} y1={scrubY} x2={scrubX} y2={scrubY}
                stroke={p.corMoldura} strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
          <circle cx={scrubX} cy={scrubY} r={7.5} fill={SOMBRA} opacity={0.62} />
          <circle cx={scrubX} cy={scrubY} r={5} fill={p.corMoldura} opacity={0.95} />
        </g>

        {costuraOp > 0.01 && (
          <line x1={px + 8} y1={costura} x2={px + pw - 8} y2={costura}
                stroke={p.corMoldura} strokeWidth={4} strokeLinecap="round"
                opacity={costuraOp * fade} filter="url(#gvd-glow)" />
        )}

        {painelVisivel && (
          <g opacity={fade} filter={blur > 0.2 ? "url(#gvd-mb)" : undefined}>
            <rect x={px} y={costura} width={pw} height={hAberto} rx={rx}
                  fill="#0E1119" opacity={0.62} />
            <rect x={px} y={costura} width={pw} height={hAberto} rx={rx} fill="none"
                  stroke={SOMBRA} strokeWidth={10} opacity={0.72} />
            <rect x={px} y={costura} width={pw} height={hAberto} rx={rx} fill="none"
                  stroke={p.corMoldura} strokeWidth={3} opacity={0.92} />
            <g clipPath="url(#gvd-clip)">
              {p.fiosF.map((f0, i) => {
                const frac = p.fiosFrac[i] ?? 0.8;
                const t = interpolate(frame, [f0, f0 + 6], [0, 1], { ...clamp, easing: OUT });
                if (t <= 0.01) return null;
                const w = fioW * frac;
                return (
                  <line key={i} x1={fioX} y1={fioY(i)} x2={fioX + w} y2={fioY(i)}
                        stroke={p.corTexto} strokeWidth={4.4} strokeLinecap="round"
                        opacity={0.66} strokeDasharray={w} strokeDashoffset={w * (1 - t)} />
                );
              })}
            </g>
            {bordaPico > 0.01 && (
              <rect x={px} y={costura} width={pw} height={hAberto} rx={rx} fill="none"
                    stroke={p.corAnel} strokeWidth={4.2} opacity={bordaPico * 0.8}
                    filter="url(#gvd-glow)" />
            )}
            {anelOp > 0.01 && (
              <rect x={px} y={costura} width={pw} height={hAberto} rx={rx} fill="none"
                    stroke={p.corAnel} strokeWidth={3.6} strokeLinecap="round"
                    pathLength={1000} strokeDasharray="210 790"
                    strokeDashoffset={-1000 * anelT} opacity={anelOp}
                    filter="url(#gvd-glow)" />
            )}
          </g>
        )}

        <g opacity={fade} transform={`rotate(${chevRot} ${cxMeio} ${chevY})`}>
          <path d={CHEV} fill="none" stroke={SOMBRA} strokeWidth={10.6}
                strokeLinecap="round" strokeLinejoin="round" opacity={0.72} />
          <path d={CHEV} fill="none" stroke={p.corMoldura} strokeWidth={3.6}
                strokeLinecap="round" strokeLinejoin="round" filter="url(#gvd-glow)" />
        </g>
      </Palco>

      <div style={{ position: "absolute", left: costuraAbs.x, top: costuraAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corAnel, p.corMoldura]} count={10} spread={60} />
      </div>
      <FlashLocal x={caixa[0] + cxMeio} y={caixa[1] + costura + 31} r={140}
                  opacity={flash * 0.7 * fade} color={p.corAnel} />
    </AbsoluteFill>
  );
};

export const gavetaDaDescricaoDefaults: Props = {
  durF: 45,
  impactFrame: 28,
  transparent: true,
  anchor: "110,120,560,560",
  foco: "24,43,402,354",
  scrim: 0.64,
  fadeInF: 2,
  fadeOutF: 4,
  abreF: 12,
  playerX: 24,
  playerY: 43,
  playerW: 402,
  playerH: 226,
  painelH: 128,
  fiosF: [19, 22, 25],
  fiosFrac: [0.88, 0.96, 0.54],
  corMoldura: KIN.gold,
  corTexto: KIN.ink,
  corAnel: KIN.cyan,
  rotulos: [],
};
