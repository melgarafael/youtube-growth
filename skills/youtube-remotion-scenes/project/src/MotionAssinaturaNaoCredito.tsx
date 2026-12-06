import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const assinaturaNaoCreditoSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),

  impactFrame: z.number(),
  labels: z.array(z.string()),
});
export type AssinaturaNaoCreditoProps = z.infer<typeof assinaturaNaoCreditoSchema>;
export const assinaturaNaoCreditoDefaults: AssinaturaNaoCreditoProps = {
  durF: 231,
  beats: [43, 47, 64, 104, 128, 150, 200],
  impactFrame: 186,
  labels: ["CLAUDE CODE", "ASSINATURA", "CRÉDITO VARIÁVEL"],
};

const SW = 4;
const AG_Y = [215, 362, 509, 656, 803];
const AG = { x: 900, w: 190, h: 112 };
const CARD = { x: 110, y: 340, w: 460, h: 340 };
const TAXI = { x: 1240, y: 300, w: 550, h: 400 };
const TRONCO_X = 735;
const MEIO = 509;

const DEG = [0, 0.1, 0.06, 0.22, 0.2, 0.36, 0.3, 0.5, 0.47, 0.66, 0.6, 0.8, 0.76, 0.93, 1];

export const MotionAssinaturaNaoCredito: React.FC<AssinaturaNaoCreditoProps> = ({
  durF, beats, impactFrame, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bClaude = 43, bAg0 = 47, bAg1 = 64, bCano = 104, bToken = 128, bAssin = 150, bCred = 200] = beats;
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 5, pulse: 0.14 });

  const cano = interpolate(frame - bCano, [0, 20], [0, 1], { ...clamp, easing: OUT });
  const assin = spring({ frame: frame - bAssin, fps, config: { damping: 10, mass: 0.5, stiffness: 170 } });
  const cardOn = frame >= bAssin;
  const corCard = cardOn ? KIN.green : KIN.ink;
  const reta = interpolate(frame - bAssin, [0, 14], [0, 1], { ...clamp, easing: OUT });
  const fichasOn = frame >= bToken;

  const riscado = frame >= imp;
  const tf = Math.min(frame, imp);
  const apaga = interpolate(frame - imp, [0, 8], [1, 0.34], clamp);
  const sobe = 0.3 + 0.7 * interpolate(tf, [0, imp], [0, 1], clamp);
  const risco1 = interpolate(frame - imp, [0, 5], [0, 1], { ...clamp, easing: OUT });
  const risco2 = interpolate(frame - imp - 3, [0, 5], [0, 1], { ...clamp, easing: OUT });
  const cred = interpolate(frame - bCred, [0, 7], [0, 1], clamp);
  const DISP = { x: TAXI.x + 36, y: TAXI.y + 36, w: TAXI.w - 72, h: 200 };
  const pts = DEG.map((d, k) => {
    const x = DISP.x + 18 + (k / (DEG.length - 1)) * (DISP.w - 36);
    const treme = Math.sin(tf * 0.35 + k * 1.9) * 9;
    const y = DISP.y + DISP.h - 20 - d * sobe * (DISP.h - 44) + (k ? treme : 0);
    return [x, Math.max(DISP.y + 12, Math.min(DISP.y + DISP.h - 12, y))] as const;
  });
  const ponta = pts[pts.length - 1];

  const ficha = (i: number, t: number) => {
    const x0 = CARD.x + CARD.w;
    const l1 = TRONCO_X - x0;
    const l2 = Math.abs(AG_Y[i] - MEIO);
    const l3 = AG.x - AG.w / 2 - TRONCO_X;
    const d = t * (l1 + l2 + l3);
    if (d < l1) return [x0 + d, MEIO];
    if (d < l1 + l2) return [TRONCO_X, MEIO + Math.sign(AG_Y[i] - MEIO) * (d - l1)];
    return [TRONCO_X + (d - l1 - l2), AG_Y[i]];
  };

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.green} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="an-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <clipPath id="an-tambor">
              <rect x={TAXI.x + 36} y={TAXI.y + 262} width={TAXI.w - 72} height={98} />
            </clipPath>
          </defs>

          <g filter="url(#an-glow)" fontFamily={SANS} fontWeight={800}>
            {cano > 0 ? (
              <g fill="none" stroke={KIN.green} strokeLinecap="round" strokeLinejoin="round">
                <path d={`M ${CARD.x + CARD.w} ${MEIO} H ${CARD.x + CARD.w + (TRONCO_X - CARD.x - CARD.w) * Math.min(1, cano * 2)}`}
                  strokeWidth={16} opacity={0.9} />
                {cano > 0.5 ? AG_Y.map((y, i) => {
                  const g = (cano - 0.5) * 2;
                  return (
                    <path key={i} strokeWidth={7}
                      d={`M ${TRONCO_X} ${MEIO} V ${MEIO + (y - MEIO) * g} H ${TRONCO_X + (AG.x - AG.w / 2 - TRONCO_X) * g}`} />
                  );
                }) : null}
              </g>
            ) : null}
            {fichasOn ? AG_Y.flatMap((_, i) => [0, 1, 2].map((k) => {

              const cru = (frame - bToken) * 0.022 - k / 3 - i * 0.07;
              if (cru < 0) return null;
              const [x, y] = ficha(i, cru % 1);
              return <circle key={`${i}-${k}`} cx={x} cy={y} r={10} fill={KIN.paper} stroke={KIN.green} strokeWidth={4} />;
            })) : null}

            <g transform={`translate(${CARD.x + CARD.w / 2} ${CARD.y + CARD.h / 2}) scale(${1 + 0.05 * Math.sin(Math.min(1, assin) * Math.PI)}) translate(${-(CARD.x + CARD.w / 2)} ${-(CARD.y + CARD.h / 2)})`}
              opacity={cardOn ? 1 : 0.6}>
              <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={28}
                fill={cardOn ? `${KIN.green}14` : "none"} stroke={corCard} strokeWidth={SW + 1} />
              <g transform={`translate(${CARD.x + 78} ${CARD.y + 78}) rotate(${cardOn ? frame * 2.2 : 0})`}
                fill="none" stroke={corCard} strokeWidth={SW + 1} strokeLinecap="round" strokeLinejoin="round">
                <path d="M 30 0 A 30 30 0 1 1 15 -26" />
                <path d="M 2 -40 L 17 -26 L 0 -14" />
              </g>
              <path d={`M ${CARD.x + 150} ${CARD.y + 62} h 250 M ${CARD.x + 150} ${CARD.y + 96} h 160`}
                stroke={corCard} strokeWidth={SW} strokeLinecap="round" opacity={0.6} />
              <rect x={CARD.x + 36} y={CARD.y + 150} width={CARD.w - 72} height={150} rx={12}
                fill={KIN.bg} stroke={corCard} strokeWidth={3} />
              {[1, 2, 3].map((k) => (
                <path key={k} d={`M ${CARD.x + 36 + k * 97} ${CARD.y + 162} v 126`} stroke={KIN.grid} strokeWidth={3} />
              ))}
              <path d={`M ${CARD.x + 56} ${CARD.y + 225} h ${CARD.w - 112}`} stroke={KIN.ink} strokeWidth={3}
                strokeDasharray="8 12" opacity={cardOn ? 0 : 0.7} />
              {cardOn ? (
                <g>
                  <path d={`M ${CARD.x + 56} ${CARD.y + 225} h ${(CARD.w - 112) * reta}`} stroke={KIN.green}
                    strokeWidth={8} strokeLinecap="round" />
                  <circle cx={CARD.x + 56 + (CARD.w - 112) * (reta < 1 ? reta : ((frame - bAssin) * 0.02) % 1)}
                    cy={CARD.y + 225} r={12} fill={KIN.paper} />
                </g>
              ) : null}
            </g>
            <text x={CARD.x + CARD.w / 2} y={750} textAnchor="middle" dominantBaseline="central" fontSize={56}
              letterSpacing={3} fill={KIN.green} opacity={Math.min(1, assin * 1.6)}
              transform={`translate(0 ${interpolate(Math.min(1, assin), [0, 1], [-20, 0])})`}>
              {labels[1] ?? ""}
            </text>

            {AG_Y.map((y, i) => {
              const t0 = Math.round(bAg0 + ((bAg1 - bAg0) * i) / (AG_Y.length - 1));
              const on = frame >= t0;
              const ent = spring({ frame: frame - t0, fps, config: { damping: 9, mass: 0.45, stiffness: 190 } });
              const cor = on ? KIN.cyan : KIN.ink;
              const cursor = Math.sin(frame * 0.45 + i * 1.3) > 0 ? 1 : 0.15;
              const bebe = fichasOn ? 0.5 + 0.5 * Math.sin(frame * 0.3 - i * 0.9) : 0;
              return (
                <g key={i} transform={`translate(${AG.x} ${y}) scale(${on ? interpolate(ent, [0, 1], [0.86, 1]) : 1})`}
                  opacity={on ? 1 : 0.5}>
                  <rect x={-AG.w / 2} y={-AG.h / 2} width={AG.w} height={AG.h} rx={12}
                    fill={on ? `${KIN.cyan}14` : "none"} stroke={cor} strokeWidth={SW} />
                  <path d={`M ${-AG.w / 2} ${-AG.h / 2 + 26} h ${AG.w}`} stroke={cor} strokeWidth={3} />
                  <circle cx={-AG.w / 2 + 18} cy={-AG.h / 2 + 13} r={5} fill={cor} />
                  <path d="M -66 4 L -46 20 L -66 36" fill="none" stroke={on ? KIN.paper : cor} strokeWidth={SW + 1}
                    strokeLinecap="round" strokeLinejoin="round" />
                  <rect x={-30} y={10} width={on ? 34 + 56 * (0.5 + 0.5 * Math.sin(frame * 0.2 + i * 2)) : 34} height={8}
                    rx={4} fill={cor} opacity={0.8} />
                  <rect x={-30} y={28} width={22} height={10} rx={3} fill={on ? KIN.paper : cor} opacity={on ? cursor : 0.5} />
                  <circle cx={-AG.w / 2} cy={0} r={9 + bebe * 4} fill={fichasOn ? KIN.green : KIN.bg} stroke={fichasOn ? KIN.green : cor}
                    strokeWidth={3} />
                </g>
              );
            })}
            <text x={AG.x} y={92} textAnchor="middle" dominantBaseline="central" fontSize={48} letterSpacing={3}
              fill={KIN.cyan} opacity={interpolate(frame - bClaude, [0, 6], [0, 1], clamp)}>
              {labels[0] ?? ""}
            </text>

            <g opacity={apaga}
              transform={`translate(${TAXI.x + TAXI.w / 2} ${TAXI.y + TAXI.h / 2}) scale(${1 + pulse}) translate(${-(TAXI.x + TAXI.w / 2)} ${-(TAXI.y + TAXI.h / 2)})`}>
              <g fill="none" stroke={KIN.red} strokeWidth={SW + 1} strokeLinejoin="round" strokeLinecap="round">
                <path d={`M ${TAXI.x + 170} ${TAXI.y} l 28 -52 h 154 l 28 52`} fill={`${KIN.red}${riscado ? "00" : "2E"}`} />
                <rect x={TAXI.x} y={TAXI.y} width={TAXI.w} height={TAXI.h} rx={26} fill={`${KIN.red}0F`} />
                <rect x={DISP.x} y={DISP.y} width={DISP.w} height={DISP.h} rx={12} fill={KIN.bg} strokeWidth={3} />
                <path d={`M ${TAXI.x} ${MEIO} H 1070`} strokeWidth={10} strokeDasharray="18 16"
                  strokeDashoffset={tf * 2.4} opacity={0.85} />
                <path d="M 1058 479 V 539" strokeWidth={8} />
              </g>
              <path d={`M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ")}`} fill="none"
                stroke={KIN.red} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={ponta[0]} cy={ponta[1]} r={riscado ? 9 : 11 + 4 * Math.sin(frame * 0.6)} fill={KIN.paper} />
              <g clipPath="url(#an-tambor)">
                {[0, 1, 2, 3, 4].map((j) => {
                  const x = TAXI.x + 36 + j * ((TAXI.w - 72) / 5);
                  const w = (TAXI.w - 72) / 5 - 12;
                  const off = (tf * (1.2 + j * 2.1)) % 30;
                  return (
                    <g key={j}>
                      {Array.from({ length: 6 }, (_, k) => (
                        <rect key={k} x={x + 14} y={TAXI.y + 240 + k * 30 + off} width={w - 16} height={13} rx={4}
                          fill={KIN.red} opacity={k % 2 ? 0.9 : 0.4} />
                      ))}
                    </g>
                  );
                })}
              </g>
              {[0, 1, 2, 3, 4].map((j) => (
                <rect key={j} x={TAXI.x + 36 + j * ((TAXI.w - 72) / 5)} y={TAXI.y + 262} width={(TAXI.w - 72) / 5 - 12}
                  height={98} rx={10} fill="none" stroke={KIN.red} strokeWidth={3} />
              ))}
            </g>
            {riscado ? (
              <g stroke={KIN.paper} strokeWidth={16} strokeLinecap="round">
                <path d={`M ${TAXI.x - 20} ${TAXI.y + TAXI.h + 20} L ${TAXI.x - 20 + (TAXI.w + 40) * risco1} ${TAXI.y + TAXI.h + 20 - (TAXI.h + 90) * risco1}`} />
                <path d={`M ${TAXI.x - 20} ${TAXI.y - 70} L ${TAXI.x - 20 + (TAXI.w + 40) * risco2} ${TAXI.y - 70 + (TAXI.h + 90) * risco2}`}
                  opacity={risco2 > 0 ? 1 : 0} />
              </g>
            ) : null}
            <text x={TAXI.x + TAXI.w / 2} y={790} textAnchor="middle" dominantBaseline="central" fontSize={50}
              letterSpacing={2} fill={KIN.red} opacity={cred}>
              {labels[2] ?? ""}
            </text>
          </g>
        </svg>
        <AbsoluteFill style={{ transform: "translate(555px, -40px)" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.red, KIN.paper]} count={16} spread={250} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.red} at="79% 46%" />
    </AbsoluteFill>
  );
};
