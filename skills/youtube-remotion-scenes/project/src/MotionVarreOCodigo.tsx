import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, PISO, Ricochet, Scrim, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const varreCodigoSchema = z.object({
  durF: z.number().default(87),
  impactFrame: z.number().default(12),
  transparent: z.boolean().optional(),

  anchor: z.string().default("90,240,460,980"),
  fadeOutF: z.number().default(11),
  scrimIntensity: z.number().default(0.9),
  barras: z.number().default(26),
  barraH: z.number().default(12),
  barraGap: z.number().default(16),
  barraWMin: z.number().default(60),
  barraWMax: z.number().default(340),
  barraFillOp: z.number().default(0.45),
  corParede: z.string().default(KIN.ink),
  assinaturas: z.number().default(7),
  feixeH: z.number().default(5),
  feixeCaudaPx: z.number().default(40),
  feixeDescidaF: z.number().default(34),
  corFeixe: z.string().default(KIN.cyan),
  fichas: z.number().default(3),
  fichaW: z.number().default(90),
  fichaH: z.number().default(28),
  corFicha: z.string().default(KIN.gold),
  saidaTranslateX: z.number().default(160),

  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof varreCodigoSchema>;

const rnd = (i: number, s: number) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const MotionVarreOCodigo: React.FC<Props> = ({
  durF, impactFrame, transparent, anchor, fadeOutF, scrimIntensity,
  barras, barraH, barraGap, barraWMin, barraWMax, barraFillOp, corParede, assinaturas,
  feixeH, feixeCaudaPx, feixeDescidaF, corFeixe,
  fichas, fichaW, fichaH, corFicha, saidaTranslateX, rotulos,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(durF, fadeOutF);
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 2.8, pulse: 0.14 });

  const [zx, zy, zx2, zy2] = anchor.split(",").map(Number);
  const zw = zx2 - zx;
  const zh = zy2 - zy;

  const passo = barraH + barraGap;

  const parede = React.useMemo(() => {

    const assinIdx = new Set<number>(
      Array.from({ length: Math.max(0, assinaturas) }, (_, k) =>
        Math.min(barras - 1, Math.round((k + 0.5) * (barras / Math.max(1, assinaturas)))),
      ),
    );
    return Array.from({ length: barras }, (_, i) => {
      const nivel = Math.floor(rnd(i, 1) * 3);
      const indent = nivel * 18;
      const wMax = Math.min(barraWMax, zw - indent - 6);
      return {
        i,
        x: indent,
        y: 6 + i * passo,
        w: Math.max(barraWMin, barraWMin + rnd(i, 2) * (wMax - barraWMin)),
        assin: assinIdx.has(i),
      };
    });
  }, [barras, barraWMin, barraWMax, assinaturas, passo, zw]);

  const FEIXE_Y0 = -6;
  const percurso = zh + 40;
  const tFeixe = interpolate(frame - impactFrame, [0, feixeDescidaF], [0, 1], clamp);
  const feixeY = FEIXE_Y0 + tFeixe * percurso;
  const feixeOp = interpolate(frame - impactFrame, [-1, 0, feixeDescidaF - 2, feixeDescidaF + 8], [0, 1, 1, 0], clamp);

  const fCruza = (y: number) => impactFrame + ((y - FEIXE_Y0) / percurso) * feixeDescidaF;

  const barraNoFrame = (f: number) => {
    const y = FEIXE_Y0 + interpolate(f - impactFrame, [0, feixeDescidaF], [0, 1], clamp) * percurso;
    return Math.max(0, Math.min(barras - 1, Math.round((y - 12) / passo)));
  };

  const paredeDim = interpolate(frame, [68, 76], [1, 0.42], clamp);

  const nascimentos = Array.from({ length: Math.max(0, fichas) }, (_, j) => [35, 46, 51][j] ?? 56 + j * 5);
  const slotX = zw - fichaW - 30;

  const slotY = (j: number) => zh * 0.30 + j * (fichaH + 30);

  const poseFicha = (j: number, f: number) => {
    const fb = nascimentos[j];

    const src = parede[Math.max(0, barraNoFrame(fb) - j * 3)];
    const p = spring({ frame: f - fb, fps, config: { damping: 14, mass: 0.6, stiffness: 150 } });
    const q = interpolate(f - (67 + j * 2), [0, 12], [0, 1], { ...clamp, easing: SUCK });
    const x0 = src.x + src.w - fichaW;
    const y0 = src.y + barraH / 2 - fichaH / 2;
    const x = x0 + (slotX - x0) * p + saidaTranslateX * q;

    const y = y0 + (slotY(j) - y0) * p - 60 * Math.sin(Math.min(1, p) * Math.PI);

    const osc = p > 0.9 && q < 0.02 ? Math.sin((f - fb) * 0.11 + j) * 3 : 0;
    return {
      x, y: y + osc,
      w: src.w + (fichaW - src.w) * p,
      h: barraH + (fichaH - barraH) * p,
      rot: 12 * (1 - p) * (j % 2 ? -1 : 1),
      op: interpolate(p, [0, 0.12], [0, 1], clamp) * interpolate(q, [0.55, 1], [1, 0], clamp),
    };
  };

  const cxScrim = Math.round(((zx + zw / 2) / 1920) * 100);
  const cyScrim = Math.round((((zy + zh / 2)) / 1080) * 100);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {transparent ? (
        <AbsoluteFill
          style={{
            maskImage: "linear-gradient(180deg, transparent 0%, transparent 12%, #000 21%, #000 100%)",
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, transparent 12%, #000 21%, #000 100%)",
          }}
        >
          <Scrim cx={cxScrim} cy={cyScrim} rx={26} ry={93} intensity={scrimIntensity * fade} />
        </AbsoluteFill>
      ) : null}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="varreGlow" x="-30%" y="-400%" width="160%" height="900%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="varreCauda" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={corFeixe} stopOpacity="0" />
            <stop offset="100%" stopColor={corFeixe} stopOpacity="0.55" />
          </linearGradient>
          {Array.from({ length: Math.max(0, fichas) }, (_, j) => {
            const a = poseFicha(j, frame);
            const b = poseFicha(j, frame - 1);
            const sx = Math.min(7, Math.abs(a.x - b.x) * 0.65);
            const sy = Math.min(7, Math.abs(a.y - b.y) * 0.65);
            return (
              <filter key={j} id={`varreMb${j}`} x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
              </filter>
            );
          })}
        </defs>

        <g opacity={fade} transform={`translate(${zx + shakeX} ${zy + shakeY})`}>
          {parede.map((b) => {
            const nasce = spring({
              frame: frame - Math.floor(b.i / 3), fps,
              config: { damping: 16, mass: 0.4, stiffness: 220 },
            });
            if (nasce < 0.01) return null;
            const acende = interpolate(frame - fCruza(b.y + barraH / 2), [0, 1, 4], [0, 1, 0], clamp);
            const op = (barraFillOp + 0.4 * acende) * (b.assin ? 1.35 : 1) * paredeDim;
            return (
              <g key={b.i} opacity={interpolate(nasce, [0, 0.3], [0, 1], clamp)}>
                <rect
                  x={b.x} y={b.y}
                  width={b.w * interpolate(nasce, [0, 1], [0.24, 1], clamp)}
                  height={barraH} rx={3}
                  fill={acende > 0.02 ? corFeixe : corParede}
                  opacity={Math.min(1, op)}
                />
                {b.assin && (
                  <rect
                    x={b.x - 10} y={b.y} width={5} height={barraH} rx={2}
                    fill={corParede} opacity={Math.min(1, op * 1.2)}
                  />
                )}
              </g>
            );
          })}

          {feixeOp > 0.01 && (
            <g opacity={feixeOp}>
              <rect x={-6} y={feixeY - feixeCaudaPx} width={zw + 12} height={feixeCaudaPx} fill="url(#varreCauda)" />
              <g filter="url(#varreGlow)">
                <rect x={-6} y={feixeY} width={zw + 12} height={feixeH} rx={feixeH / 2} fill={corFeixe} />
              </g>
            </g>
          )}

          {Array.from({ length: Math.max(0, fichas) }, (_, j) => {
            const p = poseFicha(j, frame);
            if (p.op < 0.01) return null;
            const rot = rotulos[j] ?? "";
            return (
              <g key={j} opacity={p.op} filter={`url(#varreMb${j})`}>
                <g transform={`rotate(${rot ? 0 : p.rot} ${p.x + p.w / 2} ${p.y + p.h / 2})`}>
                  <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={4} fill={corFicha} opacity={0.85} />
                  <rect
                    x={p.x} y={p.y} width={p.w} height={p.h} rx={4}
                    fill="none" stroke={corFicha} strokeWidth={2}
                  />
                  {rot !== "" && (
                    <text
                      x={p.x + p.w / 2} y={p.y + p.h / 2 + PISO * 0.35}
                      textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={PISO}
                      fill="#05070B"
                    >
                      {rot}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      <div style={{ position: "absolute", left: zx + zw / 2, top: zy + 30, width: 0, height: 0, opacity: fade }}>
        <Ricochet
          frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[corFeixe, corFicha]} count={12} spread={120}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: zx + zw / 2 - 280, top: zy - 160, width: 560, height: 360,
          background: `radial-gradient(50% 50% at 50% 50%, ${corFeixe}, transparent 62%)`,
          opacity: flash * 0.81 * fade,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const varreCodigoDefaults: Props = {
  durF: 87,
  impactFrame: 12,
  transparent: true,
  anchor: "90,240,460,980",
  fadeOutF: 11,
  scrimIntensity: 0.9,
  barras: 26,
  barraH: 12,
  barraGap: 16,
  barraWMin: 60,
  barraWMax: 340,
  barraFillOp: 0.45,
  corParede: KIN.ink,
  assinaturas: 7,
  feixeH: 5,
  feixeCaudaPx: 40,
  feixeDescidaF: 34,
  corFeixe: KIN.cyan,
  fichas: 3,
  fichaW: 90,
  fichaH: 28,
  corFicha: KIN.gold,
  saidaTranslateX: 160,
  rotulos: [],
};
