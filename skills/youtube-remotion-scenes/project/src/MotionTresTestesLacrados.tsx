import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, Ricochet, Scrim, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const tresTestesSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  linhaA: z.string(),
  linhaB: z.string(),
  linhaC: z.string(),
  corFicha: z.string(),
  corLacre: z.string(),
  larguraFicha: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof tresTestesSchema>;

const FH = 118;
const GAP = 26;

export const MotionTresTestesLacrados: React.FC<Props> = ({
  durF, impactFrame, linhaA, linhaB, linhaC, corFicha, corLacre, larguraFicha,
  transparent, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 2.0, pulse: 0 });

  const linhas = [linhaA, linhaB, linhaC];
  const W = larguraFicha;
  const CONT_W = 150;
  const FX = padLeft + CONT_W;
  const STACK_H = 3 * FH + 2 * GAP;
  const TRILHO_Y = padTop + STACK_H + 16;

  const sobe = (i: number, f: number = frame) =>
    spring({ frame: f - i * 8, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } });

  const batida = (f: number) =>
    interpolate(
      spring({ frame: f - impactFrame, fps, config: { damping: 8, mass: 0.4, stiffness: 260 } }),
      [0, 0.4, 1], [0, 11, 0], clamp,
    );

  const yFicha = (i: number, f: number) =>
    padTop + i * (FH + GAP) + interpolate(sobe(i, f), [0, 1], [64, 0], clamp) + batida(f);

  const range = interpolate(
    spring({ frame: frame - impactFrame - 1, fps, config: { damping: 6, mass: 0.4, stiffness: 300 } }),
    [0, 0.5, 1], [0, 2.4, 0], clamp,
  );

  const pousadas = linhas.filter((_, i) => sobe(i) > 0.55).length;
  const punch = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 230 } }),
    [0, 0.5, 1], [1, 1.16, 1], clamp,
  );

  const selo = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin((frame - impactFrame) / 5.2));

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const op = interpolate(frame, [0, 4, Math.max(10, durF - SAIDA), durF], [0, 1, 1, 0], clamp);

  const TXT_W = W * 0.5;
  const corpo = fit(Math.max(...linhas.map((l) => l.length)), TXT_W, 30, 46, 0.53);
  const halo = "0 0 3px #000, 0 0 9px rgba(0,0,0,0.9)";

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {scrim > 0 && (
        <Scrim
          cx={((padLeft + (CONT_W + W) / 2) / 1920) * 100}
          cy={((padTop + STACK_H / 2) / 1080) * 100}
          rx={44} ry={36} intensity={scrim}
        />
      )}

      <div
        style={{
          position: "absolute", inset: 0,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
          transformOrigin: `${((padLeft + (CONT_W + W) / 2) / 1920) * 100}% ${((padTop + STACK_H / 2) / 1080) * 100}%`,
        }}
      >
        <div
          style={{
            position: "absolute", left: padLeft, top: padTop + STACK_H / 2 - 68,
            width: CONT_W - 30, textAlign: "right",
            fontFamily: SANS, fontWeight: 800, fontSize: 112, lineHeight: 1,
            color: corFicha, textShadow: `${halo}, 0 0 44px ${corFicha}55`,
            transform: `scale(${punch})`, transformOrigin: "right center",
            opacity: pousadas === 0 ? 0 : 1,
          }}
        >
          {pousadas}
        </div>

        <div
          style={{
            position: "absolute", left: FX - 10, top: TRILHO_Y, height: 6,
            width: interpolate(spring({ frame: frame - 2, fps, config: { damping: 16, mass: 0.5, stiffness: 220 } }), [0, 1], [0, W + 20], clamp),
            background: corFicha,
            opacity: interpolate(frame - impactFrame, [-2, 0, 10], [0.5, 1, 0.7], clamp),
            boxShadow: `0 0 ${interpolate(frame - impactFrame, [0, 12], [30, 8], clamp)}px ${corFicha}`,
          }}
        />

        {linhas.map((txt, i) => {
          const s = sobe(i);
          const y = yFicha(i, frame);
          const o = interpolate(s, [0, 0.35], [0, 1], clamp);
          const vel = Math.abs(y - yFicha(i, frame - 1));
          return (
            <div
              key={i}
              style={{
                position: "absolute", left: FX, top: y, width: W, height: FH, opacity: o,
                filter: `blur(${Math.min(3, vel * 0.4)}px)`,
              }}
            >
              <div
                style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(90deg, rgba(7,9,14,0.95) 0%, rgba(7,9,14,0.94) 82%, rgba(7,9,14,0) 100%)",
                }}
              />
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 7, background: corFicha, opacity: 0.9 }} />

              <div
                style={{
                  position: "absolute", left: 34, top: 0, height: FH, width: TXT_W,
                  display: "flex", alignItems: "center",
                  fontFamily: SANS, fontWeight: 800, fontSize: corpo, lineHeight: 1.06,
                  color: "#fff", textShadow: halo,
                }}
              >
                {txt}
              </div>

              <div
                style={{
                  position: "absolute", left: W * 0.55 + (i === 0 ? range : 0), top: FH / 2 - 27,
                  width: W * 0.28, height: 54,

                  background: `repeating-linear-gradient(45deg, ${corLacre}, ${corLacre} 9px, #5D6B7A 9px, #5D6B7A 18px)`,
                  opacity: interpolate(s, [0.3, 0.8], [0, 1], clamp),
                }}
              />
              {i === 0 && (
                <div
                  style={{
                    position: "absolute", left: W * 0.55 + W * 0.28 - 26 + range, top: FH / 2 - 22,
                    width: 44, height: 44, borderRadius: 22,
                    border: `4px solid ${corFicha}`, background: "rgba(7,9,14,0.9)",
                    opacity: frame > impactFrame ? selo : 0.85,
                    boxShadow: `0 0 ${frame > impactFrame ? selo * 22 : 6}px ${corFicha}`,
                  }}
                >
                  <div style={{ position: "absolute", left: 17, top: 10, width: 6, height: 20, background: corFicha }} />
                  <div style={{ position: "absolute", left: 17, top: 34, width: 6, height: 6, background: corFicha }} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: `${((FX + W * 0.5) / 1920) * 100}%`, top: `${(TRILHO_Y / 1080) * 100}%` }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corFicha, "#fff"]} spread={120} count={11} />
      </div>
      <Flash opacity={flash * 0.6} color={corFicha} at="34% 50%" />
    </AbsoluteFill>
  );
};

export const tresTestesDefaults: Props = {
  durF: 69,
  impactFrame: 28,
  linhaA: "ele mente pra IA",
  linhaB: "R$ 40 mil em proposta",
  linhaC: "ela volta às 7h da manhã",
  corFicha: KIN.gold,
  corLacre: "#46525F",
  larguraFicha: 1120,
  transparent: true,
  anchor: "top",
  padTop: 300,
  padLeft: 110,
  scrim: 0.62,
  escala: 1,
};
