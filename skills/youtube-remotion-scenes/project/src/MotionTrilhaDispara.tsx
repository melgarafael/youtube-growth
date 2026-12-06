import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, Ricochet, Scrim, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const trilhaDisparaSchema = z.object({
  marcos: z.array(z.string()),
  alvo: z.string(),
  impactFrame: z.number(),
  travaFrame: z.number(),
  durF: z.number(),
  corFeito: z.string(),
  corAlvo: z.string(),
  cardX: z.number(), cardY: z.number(), cardW: z.number(), cardH: z.number(),
  trilhaY: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof trilhaDisparaSchema>;

const NO_X = [280, 680, 1080];
const NO4_X = 1440;
const R = 17;
const ARCO_C = { x: 1810, y: 590 };

const VOO = Easing.bezier(0.45, 0, 0.2, 1);

export const MotionTrilhaDispara: React.FC<Props> = ({
  marcos, alvo, impactFrame, travaFrame, durF, corFeito, corAlvo,
  cardX, cardY, cardW, cardH, trilhaY, transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 2.2, pulse: 0 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const ABRE_F = travaFrame - 13;
  const cardCx = cardX + cardW / 2;
  const cardCy = cardY + cardH / 2;

  const corrente = interpolate(frame, [0, impactFrame], [NO_X[0], NO4_X], clamp);
  const correnteOp = interpolate(frame, [0, 1, impactFrame - 1, impactFrame + 1], [0, 1, 1, 0], clamp);

  const apaga = interpolate(frame, [impactFrame, impactFrame + 28], [0, 1], clamp);
  const vivo = 1 - apaga;

  const noVelho = interpolate(frame, [impactFrame, impactFrame + 28, impactFrame + 58], [1, 0.34, 0], clamp);

  const voo = (f: number) => {
    const t = interpolate(f, [impactFrame, ABRE_F], [0, 1], { ...clamp, easing: VOO });
    const u = 1 - t;
    return {
      x: u * u * NO4_X + 2 * u * t * ARCO_C.x + t * t * cardCx,
      y: u * u * trilhaY + 2 * u * t * ARCO_C.y + t * t * cardCy,
    };
  };
  const p = voo(frame);
  const pAnt = voo(frame - 1);
  const blurVoo = Math.min(18, Math.hypot(p.x - pAnt.x, p.y - pAnt.y) * 0.32);

  const abre = spring({
    frame: frame - ABRE_F, fps,
    config: { damping: 12, mass: 0.5, stiffness: 230 },
  });
  const w = interpolate(abre, [0, 1], [R * 2, cardW], clamp);
  const h = interpolate(abre, [0, 1], [R * 2, cardH], clamp);
  const raio = interpolate(abre, [0, 1], [R, 7], clamp);
  const estalo = interpolate(frame - travaFrame, [0, 2, 9], [0, 1, 0], clamp);

  const respira = frame > travaFrame ? 1 + 0.005 * Math.sin((frame - travaFrame) / 15) : 1;

  const conteudo = interpolate(frame, [travaFrame + 9, travaFrame + 23], [0, 1], clamp);
  const acesoNo4 = frame >= impactFrame;

  const halo = "0 0 2px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.95)";
  const CORPO = 34;
  const ALVO_PX = 46;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {scrim > 0 && (
        <Scrim cx={42.7} cy={((trilhaY - 25) / 1080) * 100} rx={92} ry={13.4} intensity={scrim * vivo * op} />
      )}
      {scrim > 0 && (
        <Scrim cx={(cardCx / 1920) * 100} cy={(cardCy / 1080) * 100} rx={30} ry={27}
          intensity={scrim * Math.min(1, abre * 1.3) * op} />
      )}

      <div style={{ position: "absolute", inset: 0, opacity: op, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <filter id="td-glow" x="-70%" y="-70%" width="240%" height="240%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <line x1={200} y1={trilhaY} x2={NO4_X + 50} y2={trilhaY}
            stroke={KIN.grid} strokeWidth={4} opacity={0.9 * vivo} />
          <line x1={200} y1={trilhaY} x2={NO_X[2]} y2={trilhaY}
            stroke={corFeito} strokeWidth={4} opacity={0.55 * vivo} />

          {correnteOp > 0.01 && (
            <g style={{ filter: "blur(9px)" }}>
              <rect x={corrente - 62} y={trilhaY - 4} width={124} height={8} rx={4}
                fill={corFeito} opacity={correnteOp} />
            </g>
          )}

          {NO_X.map((x) => (
            <g key={x}>
              <circle cx={x} cy={trilhaY} r={R} fill="rgba(11,13,18,0.9)"
                stroke={apaga > 0.5 ? KIN.grid : corFeito} strokeWidth={4}
                filter="url(#td-glow)" opacity={noVelho} />
              <path d={`M ${x - 7} ${trilhaY} l 5 6 l 9 -11`} fill="none"
                stroke={apaga > 0.5 ? KIN.grid : corFeito} strokeWidth={3.4} strokeLinecap="round"
                opacity={noVelho} />
            </g>
          ))}

          <g style={{ filter: blurVoo > 0.5 ? `blur(${blurVoo}px)` : undefined }}>
            <g transform={`translate(${p.x} ${p.y}) scale(${respira})`}>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={raio}
                fill="rgba(11,13,18,0.35)"
                stroke={acesoNo4 ? corAlvo : KIN.grid} strokeWidth={4}
                filter="url(#td-glow)" opacity={acesoNo4 ? 1 : 0.6} />
              <circle cx={0} cy={0} r={R - 4} fill={corAlvo} filter="url(#td-glow)"
                opacity={acesoNo4 ? Math.max(0, 1 - abre * 5) : 0} />
              {estalo > 0.01 && (
                <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={raio}
                  fill="none" stroke="#fff" strokeWidth={5} opacity={estalo * 0.9} />
              )}
              {abre > 0.85 && [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => (
                <path key={`${sx}${sy}`}
                  d={`M ${sx * (w / 2 - 4) - sx * 40} ${sy * (h / 2 - 4)} L ${sx * (w / 2 - 4)} ${sy * (h / 2 - 4)} L ${sx * (w / 2 - 4)} ${sy * (h / 2 - 4) - sy * 30}`}
                  fill="none" stroke={corAlvo} strokeWidth={6} strokeLinecap="round" opacity={conteudo} />
              ))}
              {conteudo > 0.02 && (
                <path d="M -16 -70 L 26 -46 L -16 -22 Z" fill="none" stroke={corAlvo}
                  strokeWidth={5} strokeLinejoin="round" opacity={conteudo} />
              )}
            </g>
          </g>
        </svg>

        {NO_X.map((x, i) => (
          <div key={x} style={{
            position: "absolute", left: x - 260, top: trilhaY - 76, width: 520, textAlign: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: CORPO, lineHeight: 1.1, letterSpacing: 0.4,
            color: "#fff", textShadow: halo, whiteSpace: "nowrap",
            opacity: interpolate(apaga, [0, 1], [1, 0], clamp),
            transform: `translateY(${apaga * 10}px)`,
          }}>{marcos[i] ?? ""}</div>
        ))}

        <div style={{
          position: "absolute", left: cardCx - 260, top: cardCy + 6, width: 520, textAlign: "center",
          fontFamily: SANS, fontWeight: 800, fontSize: ALVO_PX, lineHeight: 1.1, letterSpacing: 0.6,
          color: corAlvo, textShadow: halo, whiteSpace: "nowrap", opacity: conteudo,
          transform: `translateY(${(1 - conteudo) * 12}px)`,
        }}>{alvo}</div>
      </div>

      <div style={{ position: "absolute", left: `${(NO4_X / 1920) * 100}%`, top: `${(trilhaY / 1080) * 100}%` }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corAlvo, corFeito]} spread={130} count={12} />
      </div>
      <AbsoluteFill style={{
        background: `radial-gradient(15% 24% at ${(NO4_X / 1920) * 100}% ${(trilhaY / 1080) * 100}%, ${corAlvo}, transparent 62%)`,
        opacity: flash * op, mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

export const trilhaDisparaDefaults: Props = {
  marcos: ["VOCÊ INSTALOU", "VOCÊ CONECTOU", "VOCÊ CRIOU O AGENTE"],
  alvo: "FALTA TREINAR",
  impactFrame: 12,
  travaFrame: 69,
  durF: 189,
  corFeito: KIN.green,
  corAlvo: KIN.gold,
  cardX: 1380, cardY: 60, cardW: 480, cardH: 270,
  trilhaY: 930,
  transparent: true,
  anchor: "top",
  padTop: 60,
  padLeft: 1380,
  scrim: 0.85,
  escala: 1,
};
