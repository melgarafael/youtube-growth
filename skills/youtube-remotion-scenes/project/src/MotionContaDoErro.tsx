import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const contaErroSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),

  tickets: z.array(z.string()),
  consequencia: z.string(),

  fase: z.enum(["conta", "virada"]),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof contaErroSchema>;

const TW = 640;
const TH = 92;
const GAP = 96;
const TX = 240;
const ROD = TX + TW / 2;
const BASE = 570;
const SVGH = 660;
const BOXW_LAMINA = 1240;

export const MotionContaDoErro: React.FC<Props> = ({
  durF, impactFrame, tickets, consequencia, fase,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.8 : 3.2, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const n = tickets.length;

  const virada = fase === "virada";

  const lands = Array.from({ length: n }, (_, k) => (virada ? -60 + k * 2 : impactFrame + k * 10));
  const starts = lands.map((l) => l - 10);

  const lamina = interpolate(frame - impactFrame, [-7, 6], [-260, BOXW_LAMINA], { ...clamp, easing: SUCK });
  const laminaOp = interpolate(frame - impactFrame, [-8, -5, 10, 16], [0, 1, 1, 0], clamp);

  let sink = 0;
  let jolt = 0;
  lands.forEach((lf) => {
    if (frame >= lf) {
      sink += 8;
      const t = frame - lf;
      jolt += 12 * Math.exp(-t / 4) * Math.cos(t * 0.8);
    }
  });

  const ultimo = lands[n - 1];

  const sway = frame > ultimo ? 1.6 * Math.sin((frame - ultimo) * 0.075) : 0;

  const yTop = (k: number) => BASE - TH - k * GAP;

  const labelSize = fit(
    Math.max(...tickets.map((t) => t.length)), TW - 76, PISO, 46, 0.6,
  );
  const consSize = fit(consequencia.length, 1080, PISO, 54, 0.66);

  const consBase = virada ? impactFrame + 10 : ultimo;
  const consIn = spring({ frame: frame - consBase - 2, fps, config: { damping: 14, mass: 0.6, stiffness: 150 } });
  const consWipe = interpolate(frame - consBase - 4, [0, 14], [0, 1], { ...clamp, easing: OUT });

  const BOXW = 1080;
  const BOXH = SVGH + 14 + 76;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {scrim > 0 ? (
        <Scrim
          cx={((padLeft + (BOXW * escala) / 2) / 1920) * 100}
          cy={((padTop + (BOXH * escala) / 2) / 1080) * 100}
          rx={((BOXW * escala) / 1920) * 100 * 0.82}
          ry={((BOXH * escala) / 1080) * 100 * 0.82}
          intensity={scrim * op}
        />
      ) : null}

      <div style={{
        position: "absolute", left: padLeft, top: atTop ? padTop : undefined,
        width: BOXW, opacity: op, fontFamily: SANS,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
        transformOrigin: "top left",
      }}>
        <svg width={BOXW} height={SVGH} viewBox={`0 0 ${BOXW} ${SVGH}`} style={{ display: "block", overflow: "visible" }}>
          <g transform={`translate(0 ${sink + jolt}) rotate(${sway} ${ROD} ${BASE})`}>
            <g>
              <path d={`M ${ROD} 112 L ${ROD + 11} 162 L ${ROD + 6} ${BASE + 4} L ${ROD - 6} ${BASE + 4} L ${ROD - 11} 162 Z`}
                fill="#1B222C" stroke="#A9BCD1" strokeWidth={3} strokeLinejoin="round" />
              <path d={`M ${ROD - 3} 132 L ${ROD - 3} ${BASE}`} stroke="#EDF3FA" strokeWidth={3.4}
                strokeLinecap="round" opacity={0.9} />
              <path d={`M ${ROD - 118} ${BASE + 46} L ${ROD - 86} ${BASE} L ${ROD + 86} ${BASE} L ${ROD + 118} ${BASE + 46} Z`}
                fill="#141A22" stroke="#8FA3B8" strokeWidth={3} strokeLinejoin="round" />
            </g>

            {tickets.map((txt, k) => {
              const t = frame - starts[k];
              if (t < -2) return null;
              const p = interpolate(t, [0, 10], [0, 1], { ...clamp, easing: SUCK });
              const dy = interpolate(p, [0, 1], [-470, 0]);
              const vel = Math.abs(dy - interpolate(interpolate(t - 1, [0, 10], [0, 1], { ...clamp, easing: SUCK }), [0, 1], [-470, 0]));
              const y = yTop(k) + dy;

              const stretch = 1 + Math.min(0.5, vel * 0.006);
              const blur = Math.min(7, vel * 0.09);
              const tilt0 = (k % 2 ? -1 : 1) * (0.9 + k * 0.25) * (p > 0.98 ? 1 : 0.3);

              const ceif = virada
                ? interpolate(frame - impactFrame - k * 2, [0, 22], [0, 1], { ...clamp, easing: SUCK })
                : 0;
              const tilt = tilt0 + ceif * (k % 2 ? -52 : 46);
              const queda = ceif * 520;
              const encolhe = 1 - ceif * 0.88;
              const opCeif = interpolate(ceif, [0, 0.55, 1], [1, 0.9, 0], clamp);

              const zig = Array.from({ length: 15 }, (_, i) => {
                const j = 14 - i;
                return `L ${TX + (j * TW) / 15} ${TH + (j % 2 ? 0 : 10)}`;
              }).join(" ");
              return (
                <g key={k}
                  transform={`translate(0 ${y + queda}) rotate(${tilt} ${ROD} ${TH / 2}) scale(${encolhe})`}
                  opacity={interpolate(t, [0, 3], [0, 1], clamp) * opCeif}
                  style={{ filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>
                  <g transform={`scale(1 ${stretch})`} style={{ transformOrigin: `${ROD}px 0px` }}>
                    <path d={`M ${TX} 0 L ${TX + TW} 0 L ${TX + TW} ${TH} ${zig} L ${TX} ${TH} Z`}
                      fill="#090B10" stroke="#6E7F93" strokeWidth={2.2} />
                    <rect x={TX} y={0} width={10} height={TH} fill={KIN.red}
                      opacity={0.62 + 0.34 * Math.sin(frame * (0.13 + k * 0.035) + k * 1.9)} />
                    <ellipse cx={ROD} cy={13} rx={11} ry={5.5} fill="#05070A" stroke="#8FA3B8" strokeWidth={1.6} />
                    <text x={TX + 34} y={TH / 2 + labelSize * 0.36} fontFamily={SANS} fontWeight={800}
                      fontSize={labelSize} fill={KIN.paper} stroke="#000" strokeWidth={5}
                      paintOrder="stroke" letterSpacing={0.5}>{txt}</text>
                  </g>
                </g>
              );
            })}
            {virada && laminaOp > 0.01 ? (
              <g opacity={laminaOp}>
                <rect x={lamina - 300} y={yTop(n - 1) + TH / 2 - 3} width={300} height={6}
                  fill={KIN.cyan} opacity={0.28} />
                <rect x={lamina - 10} y={yTop(n - 1) - GAP * 0.2} width={7}
                  height={GAP * (n - 1) + TH + GAP * 0.4} fill={KIN.cyan} />
                <rect x={lamina - 10} y={yTop(n - 1) - GAP * 0.2} width={7}
                  height={GAP * (n - 1) + TH + GAP * 0.4} fill="#EAFBFF" opacity={0.55} />
              </g>
            ) : null}
          </g>
        </svg>

        <div style={{
          marginTop: 14, position: "relative",
          opacity: interpolate(consIn, [0, 0.35], [0, 1], clamp),
          transform: `translateY(${interpolate(consIn, [0, 1], [26, 0], clamp)}px)`,
        }}>
          <div style={{
            position: "absolute", left: 0, top: -6, height: 5, width: `${consWipe * 100}%`,
            background: KIN.red, boxShadow: `0 0 18px ${KIN.red}`,
          }} />
          <div style={{
            fontWeight: 800, fontSize: consSize, lineHeight: 1.06, color: "#fff", paddingTop: 16,
            textShadow: "0 0 3px #000, 0 0 7px #000, 0 0 18px rgba(0,0,0,0.95)",
          }}>{consequencia}</div>
        </div>
      </div>

      <div style={{ position: "absolute", left: padLeft + ROD * escala, top: padTop + (BASE - 40) * escala }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, "#8FA3B8"]}
          spread={120} count={10} />
      </div>
      <Flash opacity={flash * 0.7} color={KIN.red}
        at={`${((padLeft + ROD * escala) / 1920) * 100}% ${((padTop + 420 * escala) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const contaErroDefaults: Props = {
  durF: 126,
  impactFrame: 12,
  tickets: ["PREÇO ERRADO", "DESCONTO FANTASMA", "PROMESSA IMPOSSÍVEL", "NEGA O QUE PODE"],
  consequencia: "O CLIENTE COBRA O QUE ELA PROMETEU",
  fase: "conta",
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 200,
  scrim: 0.88,
  escala: 1,
};
