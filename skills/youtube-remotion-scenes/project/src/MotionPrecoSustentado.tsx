import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, KIN, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const precoSustentadoSchema = z.object({
  kicker: z.string(),
  linha: z.string(),
  palavraTrava: z.string(),
  impactFrame: z.number(),
  travaFrame: z.number(),
  durF: z.number(),
  corBloco: z.string(),
  corTrava: z.string(),
  corFantasma: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  largura: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof precoSustentadoSchema>;

const VW = 490;
const VH = 265;
const BW = 190;
const BH = 54;
const BX = (VW - BW) / 2;
const Y0 = 6;
const SINK = 96;
const FOOT = 250;
const RAIL_X = 448;
const COL_W = 44;
const COL_X = VW / 2 - COL_W / 2;
const TRAVA_Y = Y0 + SINK + BH;

const split = (p: string, h: string) => {
  const i = h ? p.toLowerCase().indexOf(h.toLowerCase()) : -1;
  return i < 0 ? ([p, "", ""] as const) : ([p.slice(0, i), p.slice(i, i + h.length), p.slice(i + h.length)] as const);
};

export const MotionPrecoSustentado: React.FC<Props> = ({
  kicker, linha, palavraTrava, impactFrame, travaFrame, durF,
  corBloco, corTrava, corFantasma, transparent, anchor, padTop, padLeft, largura, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = escala * (largura / VW);

  const { flash, shakeX, shakeY } = useImpact(frame, fps, travaFrame, { shake: 1.8, pulse: 0 });

  const eKick = spring({ frame: frame - 1, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } });
  const eLinha = spring({ frame: frame - 5, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } });
  const eCanal = interpolate(frame, [2, 14], [0, 1], clamp);

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const blocoY = (f: number) => {
    const entra = interpolate(f, [impactFrame - 6, impactFrame + 6], [0, 1], { ...clamp, easing: SNAP });
    const afunda = interpolate(f, [impactFrame + 6, travaFrame], [0, SINK], clamp);
    return Y0 - 78 * (1 - entra) + afunda;
  };
  const topoBloco = blocoY(frame);
  const baseBloco = topoBloco + BH;
  const blurBloco = Math.min(9, Math.abs(topoBloco - blocoY(frame - 1)) * 0.55);
  const bumpBloco = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
    [0, 0.45, 1], [0, 0.05, 0], clamp,
  );

  const colunaTopo = (f: number) =>
    interpolate(f, [travaFrame - 14, travaFrame], [FOOT, TRAVA_Y], { ...clamp, easing: SUCK });
  const cTop = colunaTopo(frame);
  const blurColuna = Math.min(6, Math.abs(cTop - colunaTopo(frame - 1)) * 0.42);

  const dt = frame - travaFrame;
  const vib = dt >= 0 && dt < 12 ? Math.sin(dt * 1.5) * Math.max(0, 1 - dt / 11) * 2.4 : 0;

  const fantasma = interpolate(frame, [travaFrame + 1, travaFrame + 13], [0, 1], clamp);
  const fantasmaOp = interpolate(frame, [travaFrame + 1, travaFrame + 8, fadeIni - 2, fadeIni + 4], [0, 1, 1, 0], clamp);

  const travado = frame >= travaFrame;
  const [antes, alvo, depois] = split(linha, palavraTrava);

  const halo = "0 0 2px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.95)";
  const KICK = 28;
  const CORPO = 32;
  const TEXTO_H = KICK * 1.15 + 12 + CORPO * 1.2 * 2;
  const GEO_TOP = padTop + TEXTO_H + 34;

  const cx = ((padLeft + (largura * escala) / 2) / 1920) * 100;
  const contatoY = ((GEO_TOP + TRAVA_Y * k) / 1080) * 100;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {scrim > 0 && (
        <>
          <Scrim cx={cx} cy={((padTop + (TEXTO_H * escala) / 2) / 1080) * 100}
            rx={cobre((largura * escala) / 2, 1920)} ry={20} intensity={scrim * op} />
          <Scrim cx={cx} cy={((GEO_TOP + (VH * k) / 2) / 1080) * 100}
            rx={cobre((largura * escala) / 2, 1920)} ry={24} intensity={scrim * op} />
        </>
      )}

      <div style={{
        position: "absolute", left: padLeft, top: padTop, width: largura * escala,
        opacity: op, transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}>
        <div style={{
          fontFamily: SANS, fontWeight: 800, fontSize: KICK, letterSpacing: 1.6, lineHeight: 1.15,
          color: corBloco, textShadow: halo,
          opacity: interpolate(eKick, [0, 0.4], [0, 1], clamp),
          transform: `translateY(${(1 - eKick) * 14}px)`,
        }}>{kicker}</div>

        <div style={{
          marginTop: 12, fontFamily: SANS, fontWeight: 800, fontSize: CORPO, lineHeight: 1.2,
          color: "#fff", textShadow: halo,
          opacity: interpolate(eLinha, [0, 0.4], [0, 1], clamp),
          transform: `translateY(${(1 - eLinha) * 16}px)`,
        }}>
          {antes}
          <span style={{
            color: travado ? corTrava : "#fff",
            textShadow: travado ? `${halo}, 0 0 18px ${corTrava}` : halo,
          }}>{alvo}</span>
          {depois}
        </div>

        <div style={{ marginTop: 34, width: largura * escala, height: VH * k }}>
          <svg width="100%" height="100%" viewBox={`0 0 ${VW} ${VH}`}
            style={{ overflow: "visible", filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
            <defs>
              <filter id="ps-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="3.2" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            <line x1={RAIL_X} y1={40} x2={RAIL_X} y2={FOOT} stroke={KIN.ink} strokeWidth={1.4} opacity={0.28 * eCanal} />
            <line x1={60} y1={FOOT} x2={430} y2={FOOT} stroke={KIN.ink} strokeWidth={2} opacity={0.5 * eCanal} />

            <line x1={BX - 26} y1={20} x2={BX - 26} y2={FOOT} stroke={KIN.grid} strokeWidth={2} opacity={0.55 * eCanal} />
            <line x1={BX + BW + 26} y1={20} x2={BX + BW + 26} y2={FOOT} stroke={KIN.grid} strokeWidth={2} opacity={0.55 * eCanal} />

            <line x1={RAIL_X} y1={Y0 + BH} x2={RAIL_X} y2={Math.max(Y0 + BH, baseBloco)}
              stroke={corBloco} strokeWidth={2} strokeDasharray="5 7" opacity={0.45} />
            <line x1={RAIL_X - 17} y1={baseBloco} x2={RAIL_X + 17} y2={baseBloco}
              stroke={corBloco} strokeWidth={2.4} opacity={0.9} />

            {fantasma > 0 && (
              <line x1={RAIL_X} y1={TRAVA_Y} x2={RAIL_X} y2={TRAVA_Y + (FOOT - TRAVA_Y) * fantasma}
                stroke={corFantasma} strokeWidth={3} strokeDasharray="5 8" opacity={0.9 * fantasmaOp} />
            )}

            <g style={{ filter: blurColuna > 0.4 ? `blur(${blurColuna}px)` : undefined }}
              transform={`translate(0 ${vib})`}>
              <rect x={COL_X} y={cTop} width={COL_W} height={Math.max(0, FOOT - cTop)}
                fill="rgba(59,208,122,0.10)" stroke={corTrava} strokeWidth={3}
                filter="url(#ps-glow)" opacity={cTop < FOOT - 0.5 ? 1 : 0} />
              <rect x={COL_X - 20} y={cTop} width={COL_W + 40} height={8}
                fill={corTrava} opacity={cTop < FOOT - 0.5 ? 0.95 : 0} />
            </g>

            <g style={{ filter: blurBloco > 0.4 ? `blur(${blurBloco}px)` : undefined }}>
              <g transform={`translate(${VW / 2} ${topoBloco + BH / 2}) scale(${1 + bumpBloco}) translate(${-VW / 2} ${-(topoBloco + BH / 2)})`}>
                <rect x={BX} y={topoBloco} width={BW} height={BH} rx={3}
                  fill="rgba(255,194,75,0.09)" stroke={corBloco} strokeWidth={3.4} filter="url(#ps-glow)" />
                {[0.28, 0.5, 0.72].map((t) => (
                  <line key={t} x1={BX + 14} y1={topoBloco + BH * t} x2={BX + BW - 14} y2={topoBloco + BH * t}
                    stroke={corBloco} strokeWidth={2} opacity={0.32} />
                ))}
              </g>
            </g>
          </svg>
        </div>
      </div>

      <div style={{ position: "absolute", left: `${cx}%`, top: `${contatoY}%` }}>
        <Ricochet frame={frame} fps={fps} impactFrame={travaFrame} colors={[corTrava, corBloco]} spread={95} count={10} />
      </div>
      <AbsoluteFill style={{
        background: `radial-gradient(16% 22% at ${cx}% ${contatoY}%, ${corTrava}, transparent 62%)`,
        opacity: flash * 0.75, mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

export const precoSustentadoDefaults: Props = {
  kicker: "POR QUE É BARATO",
  linha: "O PATROCÍNIO SEGURA O PREÇO",
  palavraTrava: "SEGURA",
  impactFrame: 12,
  travaFrame: 142,
  durF: 168,
  corBloco: KIN.gold,
  corTrava: KIN.green,
  corFantasma: KIN.red,
  transparent: true,
  anchor: "top",
  padTop: 230,
  padLeft: 1380,
  largura: 490,
  scrim: 0.85,
  escala: 1,
};
