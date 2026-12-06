import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, Flash, KIN, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const aplausoVsPosseSchema = z.object({
  labelA: z.string().default("APLAUSO"),
  valorA: z.number().default(492),
  subA: z.string().default("estrelas no repositório"),

  animaA: z.boolean().default(true),
  labelB: z.string().default("POSSE"),
  valorB: z.number().default(1458),
  subB: z.string().default("levaram pra estrutura deles"),

  animaB: z.boolean().default(false),
  manchete: z.string().default("3× MAIS LEVARAM DO QUE APLAUDIRAM"),
  impactFrame: z.number().default(164),
  durF: z.number().default(186),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("top"),
});
type Props = z.infer<typeof aplausoVsPosseSchema>;

const num = (n: number) => Math.round(n).toLocaleString("pt-BR");

const noise = (i: number) => {
  const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return v - Math.floor(v);
};

const HALO = "0 0 3px #000, 0 0 10px rgba(0,0,0,0.95), 0 6px 20px rgba(0,0,0,0.9)";

const COL_W = 700;
const X_A = 90;
const X_B = 1120;

const P_INI = 10;
const P_CAD = 6;
const P_N = 20;

const B_CAD = 3;
const B_N = 44;
const P_SAIDA = 26;

const GLIFO_A = "★";
const GLIFO_B = "↓";

const Coluna: React.FC<{
  label: string;
  valor: string;
  sub: string;
  cor: string;
  nasce: number;
  pulse: number;
  filtro?: string;
  atTop?: boolean;
  children?: React.ReactNode;
}> = ({ label, valor, sub, cor, nasce, pulse, filtro, atTop, children }) => (
  <div
    style={{
      position: "relative",
      width: COL_W,
      transform: `translateY(${(1 - nasce) * 26}px) scale(${(0.6 + 0.4 * nasce) * (1 + pulse)})`,
      transformOrigin: "top left",
      opacity: nasce,
      filter: filtro,
    }}
  >
    <div
      style={{

        fontFamily: SANS, fontWeight: 800, fontSize: atTop ? 30 : 24, letterSpacing: atTop ? 2.2 : 3.4,
        lineHeight: 1.2, color: cor, textShadow: HALO,
      }}
    >
      {label}
    </div>
    <div
      style={{
        fontFamily: SANS, fontWeight: 800, fontSize: 96, lineHeight: 1, marginTop: 6,
        color: cor, letterSpacing: -1.5, fontVariantNumeric: "tabular-nums",
        textShadow: `${HALO}, 0 0 36px ${cor}66`,
      }}
    >
      {valor}
    </div>
    <div
      style={{

        fontFamily: SANS, fontWeight: 600, fontSize: atTop ? 28 : 21, lineHeight: atTop ? 1.18 : 1.2,
        marginTop: atTop ? 6 : 4,
        color: "#fff", opacity: 0.92, textShadow: HALO,
      }}
    >
      {sub}
    </div>
    {children}
  </div>
);

export const MotionAplausoVsPosse: React.FC<Props> = ({
  labelA, valorA, subA, animaA, labelB, valorB, subB, animaB,
  manchete, impactFrame, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 2.8 : 3.6, pulse: 0.12,
  });

  const op = interpolate(frame, [1, 8, durF - 5, durF - 1], [0, 1, 1, 0], clamp);

  const nascer = (d: number) =>
    interpolate(
      spring({ frame: frame - d, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } }),
      [0, 1], [0, 1], clamp,
    );

  const vA = animaA ? countUp(frame, P_INI, 60, valorA) : valorA;
  const vB = animaB ? countUp(frame, P_INI, 60, valorB) : valorB;

  const recall = !animaB && frame >= 7 && frame <= 8 ? 0.14 : 0;

  const morte = interpolate(frame - impactFrame, [0, 14], [0, 1], clamp);
  const filtroA = `saturate(${1 - morte * 0.85}) brightness(${1 - morte * 0.42})`;

  const TOP = atTop ? 40 : 380;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: "flex-start",
        alignItems: "flex-start",
        paddingTop: TOP,
      }}
    >
      {!transparent && <Vignette color={KIN.green} />}
      {transparent && (

        <AbsoluteFill style={{ opacity: op, pointerEvents: "none" }}>
          <Scrim cx={21} cy={(TOP + 130) / 10.8} rx={28} ry={20} intensity={0.82} />
          <Scrim cx={77} cy={(TOP + 130) / 10.8} rx={28} ry={20} intensity={0.82} />
        </AbsoluteFill>
      )}

      <div
        style={{
          position: "relative", width: "100%", display: "flex",
          transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: op,
        }}
      >
        <div style={{ position: "absolute", left: X_A, top: 0 }}>
          <Coluna
            atTop={atTop}
            label={labelA} valor={num(vA)} sub={subA} cor={KIN.gold}
            nasce={nascer(0)} pulse={0} filtro={filtroA}
          >
            <div style={{ position: "relative", marginLeft: 258, marginTop: 16, width: 440, height: 260 }}>
              {Array.from({ length: P_N }, (_, i) => {
                const t0 = P_INI + i * P_CAD;
                if (frame < t0) return null;
                const sp = spring({
                  frame: frame - t0, fps,

                  config: { damping: 6, mass: 0.5, stiffness: 170 },
                });

                const restY = 176 - Math.floor(i / 5) * 46;

                const bob = Math.sin((frame - t0) * 0.34 + i * 1.7) * 3.4
                  * interpolate(frame - t0, [8, 16], [0, 1], clamp);
                const vis = interpolate(frame - t0, [0, 4], [0, 1], clamp);
                const s = 0.55 + 0.45 * Math.min(1.05, sp);
                const vel = interpolate(frame - t0, [0, 7], [1, 0], clamp);
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: 4 + (i % 5) * 70 + noise(i) * 14,
                      top: 240 - sp * (240 - restY) + bob,
                      fontFamily: SANS, fontSize: 44, lineHeight: 1,
                      color: KIN.gold, opacity: vis * 0.97,
                      transform: `scale(${s})`,
                      filter: vel > 0.06 ? `blur(${vel * 3.2}px)` : undefined,
                      textShadow: `0 0 3px #000, 0 0 18px ${KIN.gold}bb`,
                    }}
                  >
                    {GLIFO_A}
                  </div>
                );
              })}
            </div>
          </Coluna>
        </div>

        <div style={{ position: "absolute", left: X_B, top: 0 }}>
          <Coluna
            atTop={atTop}
            label={labelB} valor={num(vB)} sub={subB} cor={KIN.green}
            nasce={nascer(4)} pulse={pulse}
          >
            {manchete ? (
              <div
                style={{
                  marginTop: 12,

                  fontFamily: SANS, fontWeight: 800, fontSize: 32, lineHeight: 1.12,
                  letterSpacing: 0, color: "#fff", textShadow: `${HALO}, 0 0 24px ${KIN.green}55`,
                  borderLeft: `4px solid ${KIN.green}`, paddingLeft: 12,

                  transform: `translateY(${interpolate(
                    spring({ frame: frame - impactFrame, fps, config: { damping: 12, mass: 0.5, stiffness: 210 } }),
                    [0, 1], [-22, 0], clamp,
                  )}px)`,
                  opacity: interpolate(frame - impactFrame, [0, 6], [0, 1], clamp),
                }}
              >
                {manchete}
              </div>
            ) : null}

            <div
              style={{
                position: "absolute", left: -30, top: -20, right: -30, bottom: -20,
                background: "#fff", opacity: recall, mixBlendMode: "screen", pointerEvents: "none",
              }}
            />
          </Coluna>

          <div style={{ position: "absolute", left: 270, top: 6, width: 900, height: 220 }}>
            {Array.from({ length: B_N }, (_, i) => {
              const t0 = P_INI + i * B_CAD;

              const t = interpolate(frame - t0, [0, P_SAIDA], [0, 1], { ...clamp, easing: SUCK });
              if (frame < t0 || t >= 1) return null;
              const s = 0.6 + 0.5 * interpolate(t, [0, 0.18], [0, 1], clamp);
              const blur = 2.4 * interpolate(t, [0, 0.25], [0, 1], clamp);
              const x = t * 860;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: x,
                    top: 4 + (i % 6) * 36 + noise(i + 7) * 14,
                    fontFamily: SANS, fontWeight: 800, fontSize: 46, lineHeight: 1,
                    color: KIN.green,
                    opacity: interpolate(t, [0, 0.08, 0.9, 1], [0, 1, 1, 0.25], clamp),

                    transform: `scale(${s}) scaleX(${1 + t * 0.5})`,
                    filter: `blur(${blur}px)`,
                    textShadow: `${-t * 34}px 0 20px ${KIN.green}88, 0 0 3px #000, 0 0 16px ${KIN.green}99`,
                  }}
                >
                  {GLIFO_B}
                </div>
              );
            })}
          </div>

          <div style={{ position: "absolute", left: 300, top: 60 }}>
            <Ricochet
              frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[KIN.green, "#fff"]} spread={atTop ? 190 : 260} count={18}
            />
          </div>
        </div>
      </div>

      <Flash opacity={flash * (transparent ? 0.85 : 1.3)} color={KIN.green} at="72% 12%" />
    </AbsoluteFill>
  );
};

export const aplausoVsPosseDefaults: Props = {
  labelA: "APLAUSO",
  valorA: 492,
  subA: "estrelas no repositório",
  animaA: true,
  labelB: "POSSE",
  valorB: 1458,
  subB: "levaram pra estrutura deles",
  animaB: false,
  manchete: "3× MAIS LEVARAM DO QUE APLAUDIRAM",
  impactFrame: 164,
  durF: 186,
  anchor: "top",
};
