import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, PISO, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const oQueSobraSchema = z.object({
  cols: z.number().default(6),
  rows: z.number().default(3),

  sobrevivente: z.number().default(10),
  selo: z.string().default("NA SUA MÁQUINA"),

  impactFrame: z.number().default(46),
  durF: z.number().default(78),
  cor: z.string().default(KIN.red),
  corViva: z.string().default(KIN.green),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof oQueSobraSchema>;

const noise = (i: number) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;

export const MotionOQueSobra: React.FC<Props> = ({
  cols, rows, sobrevivente, selo, impactFrame, durF, cor, corViva, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const S = atTop ? 0.62 : 1;

  const fsz = (b: number) => (atTop ? Math.max(b * S, PISO) : b * S);

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: atTop ? 2 : 4, pulse: 0 });

  const n = cols * rows;

  const entrada = interpolate(
    spring({ frame: frame - 2, fps, config: { damping: 14, mass: 0.5, stiffness: 190 } }),
    [0, 1], [0, 1], clamp,
  );
  const op = interpolate(frame, [1, 8, durF - 8, durF - 2], [0, 1, 1, 0], clamp);

  const T0 = 12;
  const CEL = 196 * S, GAP = 14 * S;

  const vivo = spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 220 } });

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg,
      justifyContent: atTop ? "flex-start" : "center",
      alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 60 : 0, paddingLeft: atTop ? 70 : 0,
    }}>
      {!transparent && <Vignette color={cor} />}
      {transparent && <Scrim cx={atTop ? 26 : 50} cy={atTop ? 34 : 48} rx={40} ry={46} intensity={0.84} />}

      <div style={{
        position: "relative",
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${entrada})`,
        opacity: op,
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, ${CEL}px)`,
          gap: GAP,
        }}>
          {Array.from({ length: n }, (_, i) => {
            const isVivo = i === sobrevivente;

            const quando = T0 + noise(i) * 26;
            const t = interpolate(frame, [quando, quando + 7], [0, 1], clamp);
            const apagada = !isVivo && t > 0;

            const escala = isVivo
              ? 1 + interpolate(vivo, [0, 0.45, 1], [0, 0.14, 0], { extrapolateLeft: "clamp" })
              : interpolate(t, [0, 1], [1, 0.82], clamp);

            return (

              <div key={i} style={{
                width: CEL, height: CEL * 0.62,
                borderRadius: 3 * S,
                border: isVivo
                  ? `${Math.max(3, 3.4 * S)}px solid ${corViva}`

                  : `${Math.max(2.4, 2.6 * S)}px ${apagada && t >= 1 ? "dashed" : "solid"} ${cor}${
                      Math.round(interpolate(t, [0, 1], [0.95, 0.62], clamp) * 255)
                        .toString(16).padStart(2, "0")
                    }`,

                background: isVivo
                  ? `${corViva}26`
                  : transparent
                    ? `rgba(20,25,33,${interpolate(t, [0, 1], [0.46, 0.28], clamp)})`
                    : `rgba(185,181,168,${interpolate(t, [0, 1], [0.12, 0.04], clamp)})`,
                boxShadow: isVivo
                  ? (frame >= impactFrame ? `0 0 ${26 * S}px ${corViva}99` : `0 0 ${10 * S}px rgba(0,0,0,0.85)`)
                  : `0 0 ${9 * S}px rgba(0,0,0,0.8)`,
                transform: `scale(${escala})`,
                opacity: apagada ? interpolate(t, [0, 1], [1, 0.8], clamp) : 1,
                position: "relative",
              }}>
                {apagada && t < 1 && (
                  <div style={{
                    position: "absolute", inset: 0, margin: "auto",
                    height: 2 * S, width: "82%", background: cor,
                    opacity: interpolate(t, [0, 0.5, 1], [0, 0.9, 0], clamp),
                  }} />
                )}
              </div>
            );
          })}
        </div>

        {selo && frame >= impactFrame && (
          <div style={{
            position: "absolute",

            left: atTop ? 0 : (sobrevivente % cols) * (CEL + GAP) + CEL * 0.5,
            top: atTop
              ? rows * (CEL * 0.62 + GAP) + 14
              : Math.floor(sobrevivente / cols) * (CEL * 0.62 + GAP) + CEL * 0.72,
            transform: `translateX(${atTop ? 0 : -50}%) scale(${interpolate(vivo, [0, 0.55, 1], [1.7, 0.96, 1], clamp)})`,
            transformOrigin: atTop ? "left center" : "center",
            fontFamily: SANS, fontWeight: 800, fontSize: fsz(27), letterSpacing: 2.2 * S,
            color: "#08120C", background: corViva,
            padding: `${6 * S}px ${13 * S}px`, borderRadius: 3 * S, whiteSpace: "nowrap",
            boxShadow: `0 ${6 * S}px ${20 * S}px rgba(0,0,0,0.7)`,
            opacity: interpolate(frame - impactFrame, [0, 4], [0, 1], clamp),
          }}>{selo}</div>
        )}

        <div style={{
          position: "absolute",
          left: (sobrevivente % cols) * (CEL + GAP) + CEL / 2,
          top: Math.floor(sobrevivente / cols) * (CEL * 0.62 + GAP) + CEL * 0.31,
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corViva, "#fff"]} spread={atTop ? 110 : 190} count={12} />
        </div>
      </div>

      <Flash opacity={flash} color={corViva} at="50% 50%" />
    </AbsoluteFill>
  );
};

export const oQueSobraDefaults: Props = {
  cols: 6, rows: 3, sobrevivente: 10,
  selo: "NA SUA MÁQUINA",
  impactFrame: 46, durF: 78,
  cor: KIN.red, corViva: KIN.green,
  anchor: "center",
};
