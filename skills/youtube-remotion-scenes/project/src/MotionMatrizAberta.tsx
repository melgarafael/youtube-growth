import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, GlowDefs, KIN, Ricochet, Scrim, SNAP, useImpact } from "./fx";
import { useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const matrizAbertaSchema = z.object({
  durF: z.number().default(88),
  impactFrame: z.number().default(56),
  transparent: z.boolean().optional(),

  anchor: z.string().default("1530,250,1840,650"),
  fadeOutF: z.number().default(11),
  scrimIntensity: z.number().default(0.9),
  caixaX: z.number().default(30),
  caixaY: z.number().default(60),
  caixaW: z.number().default(250),
  caixaH: z.number().default(200),
  caixaStroke: z.number().default(3),
  corCarcaca: z.string().default(KIN.cyan),
  tampaAlturaPct: z.number().default(0.26),
  tampaAnguloDeg: z.number().default(68),
  tampaAberturaF: z.number().default(9),
  engrenagens: z.number().default(3),
  engrenagemStroke: z.number().default(2.5),
  corMiolo: z.string().default(KIN.gold),
  pinos: z.number().default(3),
  varreduraPeriodoF: z.number().default(12),
  rotulo: z.string().default("OPEN SOURCE"),
  rotuloFS: z.number().default(48),
  rotuloLinhas: z.number().default(2),
  rotuloEntraF: z.number().default(56),
  rotuloCor: z.string().default(KIN.gold),
});
type Props = z.infer<typeof matrizAbertaSchema>;

const Engrenagem: React.FC<{
  cx: number; cy: number; r: number; dentes: number; ang: number; w: number; cor: string;
}> = ({ cx, cy, r, dentes, ang, w, cor }) => (
  <g transform={`rotate(${ang} ${cx} ${cy})`}>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={cor} strokeWidth={w} />
    <circle cx={cx} cy={cy} r={r * 0.34} fill="none" stroke={cor} strokeWidth={w} />
    {Array.from({ length: dentes }, (_, i) => {
      const a = (i / dentes) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      return (
        <line
          key={i}
          x1={cx + c * r} y1={cy + s * r}
          x2={cx + c * (r + 7)} y2={cy + s * (r + 7)}
          stroke={cor} strokeWidth={w * 1.5} strokeLinecap="round"
        />
      );
    })}
    <line x1={cx - r * 0.9} y1={cy} x2={cx + r * 0.9} y2={cy} stroke={cor} strokeWidth={w * 0.7} opacity={0.55} />
    <line x1={cx} y1={cy - r * 0.9} x2={cx} y2={cy + r * 0.9} stroke={cor} strokeWidth={w * 0.7} opacity={0.55} />
  </g>
);

export const MotionMatrizAberta: React.FC<Props> = ({
  durF, impactFrame, transparent, anchor, fadeOutF, scrimIntensity,
  caixaX, caixaY, caixaW, caixaH, caixaStroke, corCarcaca,
  tampaAlturaPct, tampaAnguloDeg, tampaAberturaF,
  engrenagens, engrenagemStroke, corMiolo, pinos, varreduraPeriodoF,
  rotulo, rotuloFS, rotuloLinhas, rotuloEntraF, rotuloCor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(durF, fadeOutF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.2, pulse: 0.16 });

  const [zx, zy] = anchor.split(",").map(Number);

  const bx = caixaX, by = caixaY, bw = caixaW, bh = caixaH;
  const tampaH = bh * tampaAlturaPct;
  const cxBox = bx + bw / 2;
  const cyBox = by + bh / 2;
  const interiorY = by + tampaH;
  const interiorH = bh - tampaH;

  const pDesenho = interpolate(frame, [2, 12], [0, 1], clamp);
  const perimetro = 2 * (bw + bh);

  const abertura = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 14, mass: 0.6, stiffness: 190 } }),
    [0, 1], [0, 1], clamp,
  );
  const aberturaT = interpolate(frame - impactFrame, [0, tampaAberturaF], [0, 1], { ...clamp, easing: SNAP });
  const ang = aberturaT * tampaAnguloDeg;
  const k = Math.cos((ang * Math.PI) / 180);
  const inset = 10 * Math.sin((ang * Math.PI) / 180);
  const blurTampa = 5 * Math.sin(Math.min(1, Math.max(0, aberturaT)) * Math.PI);
  const faceOp = interpolate(abertura, [0, 1], [0.20, 0.03], clamp) * pDesenho;

  const pLed = spring({ frame: frame - 12, fps, config: { damping: 11, mass: 0.4, stiffness: 220 } });
  const piscaLed = 0.72 + 0.28 * Math.sin(frame * 0.42);

  const tVarre = frame - 13;
  const varreY = by + ((tVarre % varreduraPeriodoF) / varreduraPeriodoF) * bh;
  const varreOp = tVarre < 0 ? 0 : 0.34 * (1 - abertura);

  const pinoY = (i: number) => interiorY + (interiorH * (i + 1)) / (pinos + 1);

  const eixos = React.useMemo(() => {
    const base = [
      { cx: 92, cy: 190, r: 36, dentes: 10 },
      { cx: 168, cy: 178, r: 26, dentes: 8 },
      { cx: 220, cy: 202, r: 19, dentes: 7 },
      { cx: 60, cy: 232, r: 14, dentes: 6 },
    ];
    return base.slice(0, Math.max(1, engrenagens)).map((g, i) => ({
      ...g,
      cx: bx + (g.cx - 30) * (bw / 250),
      cy: interiorY + (g.cy - 112) * (interiorH / 148),
      w: (i % 2 ? -1 : 1) * 1.5 * (base[0].r / g.r),
    }));
  }, [engrenagens, bx, bw, interiorY, interiorH]);

  const pGancho = interpolate(frame, [57, 72], [0, 1], { ...clamp, easing: SNAP });

  const ganchoX = (eixos[0].cx + (eixos[1] ?? eixos[0]).cx) / 2;
  const ganchoY0 = (eixos[0].cy + (eixos[1] ?? eixos[0]).cy) / 2;
  const ganchoY1 = by - 40;

  const linhas = React.useMemo(() => {
    const w = rotulo.trim().split(/\s+/).filter(Boolean);
    const per = Math.max(1, Math.ceil(w.length / Math.max(1, rotuloLinhas)));
    const out: string[] = [];
    for (let i = 0; i < w.length; i += per) out.push(w.slice(i, i + per).join(" "));
    return out;
  }, [rotulo, rotuloLinhas]);

  const rotuloY0 = by + bh + 38 + rotuloFS * 0.72;

  const cxScrim = Math.round(((zx + cxBox) / 1920) * 100);
  const cyScrim = Math.round(((zy + cyBox) / 1080) * 100);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {transparent ? (
        <Scrim cx={cxScrim} cy={cyScrim} rx={23} ry={31} intensity={scrimIntensity * fade} />
      ) : null}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <GlowDefs id="matrizGlowOuro" std={4} />
          <GlowDefs id="matrizGlowCiano" std={3} />
          <clipPath id="matrizFace">
            <rect x={bx} y={by} width={bw} height={bh} rx={4} />
          </clipPath>
          <linearGradient id="matrizFenda" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={corMiolo} stopOpacity="0.85" />
            <stop offset="100%" stopColor={corMiolo} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="matrizVarre" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={corCarcaca} stopOpacity="0" />
            <stop offset="50%" stopColor={corCarcaca} stopOpacity="1" />
            <stop offset="100%" stopColor={corCarcaca} stopOpacity="0" />
          </linearGradient>
        </defs>

        <g
          opacity={fade}
          transform={`translate(${zx + shakeX} ${zy + shakeY}) translate(${cxBox} ${cyBox}) scale(${1 + pulse}) translate(${-cxBox} ${-cyBox})`}
        >
          <rect x={bx} y={by} width={bw} height={bh} rx={4} fill={corCarcaca} opacity={faceOp} />

          <g
            opacity={interpolate(abertura, [0.12, 0.62], [0, 1], clamp)}
            filter="url(#matrizGlowOuro)"
            clipPath="url(#matrizFace)"
          >
            <g
              transform={`translate(${cxBox} ${interiorY + interiorH / 2}) scale(${interpolate(abertura, [0, 1], [0.72, 1], clamp)}) translate(${-cxBox} ${-(interiorY + interiorH / 2)})`}
            >
              {eixos.slice(1).map((g, i) => (
                <line
                  key={`ax${i}`}
                  x1={eixos[i].cx} y1={eixos[i].cy} x2={g.cx} y2={g.cy}
                  stroke={corMiolo} strokeWidth={1.6} opacity={0.42}
                />
              ))}
              {eixos.map((g, i) => (
                <Engrenagem
                  key={i}
                  cx={g.cx} cy={g.cy} r={g.r} dentes={g.dentes}
                  ang={frame * g.w} w={engrenagemStroke} cor={corMiolo}
                />
              ))}
              {eixos.map((g, i) => (
                <circle key={`h${i}`} cx={g.cx} cy={g.cy} r={2.6} fill={corMiolo} />
              ))}
            </g>
          </g>

          <g clipPath="url(#matrizFace)" opacity={varreOp}>
            <rect x={bx} y={varreY - 7} width={bw} height={14} fill="url(#matrizVarre)" />
          </g>

          {Array.from({ length: pinos }, (_, i) => {
            const p = spring({
              frame: frame - 29 - i * 3, fps,
              config: { damping: 10, mass: 0.4, stiffness: 210 },
            });
            const len = interpolate(p, [0, 1], [0, 22], clamp);
            if (len < 0.6) return null;
            return (
              <g key={i} opacity={interpolate(p, [0, 0.25], [0, 1], clamp)}>
                <line
                  x1={bx + bw} y1={pinoY(i)} x2={bx + bw + len} y2={pinoY(i)}
                  stroke={corCarcaca} strokeWidth={caixaStroke} strokeLinecap="round"
                />
                <rect
                  x={bx + bw + len - 5} y={pinoY(i) - 5} width={10} height={10} rx={2}
                  fill="none" stroke={corCarcaca} strokeWidth={2}
                />
              </g>
            );
          })}

          {pGancho > 0.01 && (
            <g opacity={pGancho} filter="url(#matrizGlowOuro)">
              <line
                x1={ganchoX} y1={ganchoY0}
                x2={ganchoX} y2={ganchoY0 + (ganchoY1 - ganchoY0) * pGancho}
                stroke={corMiolo} strokeWidth={3} strokeLinecap="round"
              />
              <path
                d={`M ${ganchoX} ${ganchoY1} q 0 -10 12 -10 q 12 0 12 12`}
                fill="none" stroke={corMiolo} strokeWidth={3} strokeLinecap="round"
                opacity={interpolate(pGancho, [0.7, 1], [0, 1], clamp)}
              />
            </g>
          )}

          <g filter="url(#matrizGlowCiano)">
            <rect
              x={bx} y={by} width={bw} height={bh} rx={4}
              fill="none" stroke={corCarcaca} strokeWidth={caixaStroke * 3.2} opacity={0.16}
              strokeDasharray={perimetro} strokeDashoffset={perimetro * (1 - pDesenho)}
            />
            <rect
              x={bx} y={by} width={bw} height={bh} rx={4}
              fill="none" stroke={corCarcaca} strokeWidth={caixaStroke}
              strokeDasharray={perimetro} strokeDashoffset={perimetro * (1 - pDesenho)}
            />
          </g>

          {aberturaT > 0.02 && (
            <g clipPath="url(#matrizFace)" opacity={aberturaT}>
              <rect x={bx} y={by + tampaH * k} width={bw} height={tampaH * (1 - k) + 6} fill="#04060A" opacity={0.7} />
              <rect x={bx} y={by + tampaH * k} width={bw} height={30} fill="url(#matrizFenda)" />
              <rect x={bx} y={by + tampaH * k - 2} width={bw} height={3} fill={corMiolo} />
            </g>
          )}

          <g style={{ filter: blurTampa > 0.2 ? `blur(${blurTampa}px)` : undefined }}>
            <path
              d={`M ${bx} ${by} L ${bx + bw} ${by} L ${bx + bw - inset} ${by + tampaH * k} L ${bx + inset} ${by + tampaH * k} Z`}
              fill={corCarcaca}
              opacity={interpolate(pDesenho, [0.55, 1], [0, 0.26], clamp) + aberturaT * 0.16}
              stroke={corCarcaca}
              strokeWidth={caixaStroke}
              strokeOpacity={interpolate(pDesenho, [0.5, 1], [0, 1], clamp)}
              strokeLinejoin="round"
            />
            {[0.3, 0.5, 0.7].map((t) => (
              <line
                key={t}
                x1={bx + 26 + inset} y1={by + tampaH * k * t}
                x2={bx + bw - 26 - inset} y2={by + tampaH * k * t}
                stroke={corCarcaca} strokeWidth={2} strokeLinecap="round"
                opacity={interpolate(pDesenho, [0.7, 1], [0, 0.62], clamp)}
              />
            ))}
          </g>

          {pLed > 0.02 && (
            <g filter="url(#matrizGlowOuro)">
              <circle
                cx={bx + bw - 18} cy={by + tampaH / 2} r={interpolate(pLed, [0, 1], [1, 5.5], clamp)}
                fill={corMiolo} opacity={piscaLed}
              />
            </g>
          )}

          {linhas.map((t, i) => {
            const p = spring({
              frame: frame - rotuloEntraF - i * 3, fps,
              config: { damping: 15, mass: 0.5, stiffness: 190 },
            });
            if (p < 0.01) return null;
            return (
              <text
                key={i}
                x={cxBox}
                y={rotuloY0 + i * rotuloFS * 1.06}
                textAnchor="middle"
                fontFamily={SANS}
                fontWeight={800}
                fontSize={rotuloFS}
                letterSpacing={1.6}
                fill={rotuloCor}
                stroke="#05070B"
                strokeWidth={10}
                strokeLinejoin="round"
                paintOrder="stroke"
                opacity={interpolate(frame - rotuloEntraF - i * 3, [0, 4], [0, 1], clamp)}
                transform={`translate(0 ${interpolate(p, [0, 1], [16, 0], clamp)})`}
              >
                {t}
              </text>
            );
          })}
        </g>
      </svg>

      <div style={{ position: "absolute", left: zx + cxBox, top: zy + cyBox, width: 0, height: 0, opacity: fade }}>
        <Ricochet
          frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[corMiolo, corCarcaca]} count={14} spread={140}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: zx + cxBox - 260, top: zy + cyBox - 260, width: 520, height: 520,
          background: `radial-gradient(50% 50% at 50% 50%, ${corMiolo}, transparent 62%)`,
          opacity: flash * 0.95 * fade,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const matrizAbertaDefaults: Props = {
  durF: 88,
  impactFrame: 56,
  transparent: true,
  anchor: "1530,250,1840,650",
  fadeOutF: 11,
  scrimIntensity: 0.9,
  caixaX: 30,
  caixaY: 60,
  caixaW: 250,
  caixaH: 200,
  caixaStroke: 3,
  corCarcaca: KIN.cyan,
  tampaAlturaPct: 0.26,
  tampaAnguloDeg: 68,
  tampaAberturaF: 9,
  engrenagens: 3,
  engrenagemStroke: 2.5,
  corMiolo: KIN.gold,
  pinos: 3,
  varreduraPeriodoF: 12,
  rotulo: "OPEN SOURCE",
  rotuloFS: 48,
  rotuloLinhas: 2,
  rotuloEntraF: 56,
  rotuloCor: KIN.gold,
};
