import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const sumiramSchema = z.object({

  mode: z.enum(["morre", "fila"]).default("morre"),
  nomes: z.array(z.string()).default(["ORKUT", "GOOGLE+"]),
  vazioLabel: z.string().default("A SUA FERRAMENTA"),
  selo: z.string().default("VOCÊ CONSTRUIU. SUMIU."),
  impactFrame: z.number().default(30),
  durF: z.number().default(44),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof sumiramSchema>;

const noise = (i: number, seed: number) => {
  const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

const PART_COUNT = 18;
const PART_SPREAD = 90;
const PART_DUR = 12;

const Desintegra: React.FC<{ frame: number; dieF: number; color: string; s: number }> = ({
  frame, dieF, color, s,
}) => {
  const t = (frame - dieF) / PART_DUR;
  if (t <= 0 || t >= 1) return null;
  const ease = 1 - (1 - t) * (1 - t);
  return (
    <>
      {Array.from({ length: PART_COUNT }, (_, i) => {
        const a = noise(i, 1) * Math.PI * 2;
        const d = PART_SPREAD * s * (0.35 + 0.65 * noise(i, 2)) * ease;
        const x = Math.cos(a) * d;
        const y = Math.sin(a) * d * 0.7 + 34 * s * t * t;
        const size = (6 - 4 * t) * s;
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: "50%", top: "50%",
              width: size, height: size, borderRadius: 1,
              background: color, boxShadow: `0 0 ${8 * s}px ${color}`,
              opacity: interpolate(t, [0, 0.12, 1], [0, 1, 0], clamp),
              transform: `translate(${x}px, ${y}px) rotate(${noise(i, 3) * 180}deg)`,
            }}
          />
        );
      })}
    </>
  );
};

export const MotionSumiram: React.FC<Props> = ({
  mode, nomes, vazioLabel, selo, impactFrame, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const S = atTop ? 0.62 : 1;
  const fila = mode === "fila";

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.5 : 2.6, pulse: 0.1,
  });

  const op = interpolate(frame, [0, 3, durF - 6, durF - 2], [0, 1, 1, 0], clamp);
  const trilho = interpolate(frame, [0, 3], [0, 1], { ...clamp, easing: OUT });

  const step = Math.max(8, (impactFrame - 2) / Math.max(1, nomes.length));
  const vaga = (i: number) => ({ enter: 2 + i * step, die: 2 + i * step + step - 2 });

  const blink = frame % Math.round(fps / 2) < fps / 4 ? 1 : 0.14;
  const typed = fila
    ? vazioLabel.slice(0, Math.floor(interpolate(frame, [8, 20], [0, vazioLabel.length], clamp)))
    : "";

  const vazioEnter = fila ? 0 : impactFrame;
  const vazioIn = spring({
    frame: frame - vazioEnter, fps, config: { damping: 12, mass: 0.5, stiffness: 210 },
  });
  const morreuVazio = fila && frame >= impactFrame;
  const corVazio = morreuVazio ? KIN.red : KIN.gold;
  const corSelo = fila ? KIN.red : KIN.gold;

  const seloF = impactFrame + 6;
  const seloIn = spring({
    frame: frame - seloF, fps, config: { damping: 13, mass: 0.5, stiffness: 200 },
  });

  const halo = "0 0 3px #000, 0 3px 12px rgba(0,0,0,0.92)";

  const CHIP_FS = 96 * S;
  const PADX = 30 * S;
  const PADY = 18 * S;

  const GHOST_FS = CHIP_FS * 0.62;
  const maior = nomes.reduce((a, b) => (b.length > a.length ? b : a), "");

  const larguraChip = (txt: string, fs: number, padx: number) =>
    txt.length * (fs * 0.72 + 1.5 * S) + padx * 2 + 5 * S;
  const larguraFila = fila
    ? nomes.reduce((a, n) => a + larguraChip(n, GHOST_FS, PADX * 0.8) + 24 * S, 0) +
      larguraChip(vazioLabel, CHIP_FS, PADX)
    : larguraChip(maior, CHIP_FS, PADX) * 2 + 24 * S;
  const fit = Math.min(1, (atTop ? 1000 : 1680) / larguraFila);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 66 : 0, paddingLeft: atTop ? 84 : 0,
      }}
    >
      {!transparent && <Vignette color={corVazio} />}
      {transparent && <Scrim cx={atTop ? 34 : 50} cy={atTop ? 22 : 50} rx={46} ry={36} intensity={0.84} />}

      <div
        style={{
          opacity: op,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${(1 + pulse) * fit})`,
          transformOrigin: atTop ? "top left" : "center",
          display: "flex", flexDirection: "column",
          alignItems: atTop ? "flex-start" : "center", gap: 64 * S,
        }}
      >
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 24 * S }}>
          {fila
            ? nomes.map((n, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: SANS, fontWeight: 800, fontSize: GHOST_FS, letterSpacing: 1.5 * S,
                    color: "#96A0B0", opacity: 0.34, padding: `${PADY * 0.8}px ${PADX * 0.8}px`,
                    border: `${2.5 * S}px solid #6B7484`, borderRadius: 6 * S,
                    textDecoration: "line-through", textDecorationThickness: 3 * S,
                    whiteSpace: "nowrap",
                  }}
                >
                  {n}
                </div>
              ))
            : (

              <div
                style={{
                  position: "relative", display: "inline-flex",
                  alignItems: "center", justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: SANS, fontWeight: 800, fontSize: CHIP_FS, letterSpacing: 1.5 * S,
                    padding: `${PADY}px ${PADX}px`, border: `${2.5 * S}px solid transparent`,
                    visibility: "hidden", whiteSpace: "nowrap",
                  }}
                >
                  {maior}
                </span>
                <div
                  style={{
                    position: "absolute", inset: 0, borderRadius: 6 * S,
                    border: `${2 * S}px dashed #4A5464`, opacity: 0.55 * trilho,
                  }}
                />
                {nomes.map((n, i) => {
                  const { enter, die } = vaga(i);
                  const sp = spring({
                    frame: frame - enter, fps, config: { damping: 12, mass: 0.5, stiffness: 210 },
                  });
                  const x = interpolate(sp, [0, 1], [-140 * S, 0], clamp);
                  const blur = interpolate(frame - enter, [0, 6], [3.5 * S, 0], clamp);

                  const morte = interpolate(frame - die, [0, 1.5, 4], [1, 1.06, 0], clamp);
                  const sc = interpolate(sp, [0, 1], [0.6, 1], clamp) * morte;
                  const vis = frame >= enter && frame < die + 4;
                  return (
                    <div
                      key={i}
                      style={{
                        position: "absolute", inset: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <div
                        style={{
                          fontFamily: SANS, fontWeight: 800, fontSize: CHIP_FS,
                          letterSpacing: 1.5 * S,
                          color: "#fff", textShadow: halo, whiteSpace: "nowrap",
                          padding: `${PADY}px ${PADX}px`, borderRadius: 6 * S,
                          border: `${2.5 * S}px solid ${KIN.red}`,
                          background: "rgba(228,87,76,0.10)",
                          boxShadow: `0 0 ${18 * S}px rgba(228,87,76,0.35)`,
                          transform: `translateX(${x}px) scale(${sc})`,
                          filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
                          opacity: vis ? interpolate(frame - enter, [0, 3], [0, 1], clamp) : 0,
                        }}
                      >
                        {n}
                      </div>
                      <Desintegra frame={frame} dieF={die} color={KIN.red} s={S} />
                    </div>
                  );
                })}
              </div>
            )}

          <div style={{ position: "relative" }}>
            <div
              style={{
                position: "absolute", inset: 0, borderRadius: 6 * S,
                border: `${2 * S}px dashed #4A5464`,
                opacity:
                  0.55 * trilho *
                  (fila
                    ? interpolate(frame - impactFrame, [3, 7], [0, 1], clamp)
                    : 1 - vazioIn),
              }}
            />
            <div
              style={{
                position: "relative", display: "flex", alignItems: "center",
                padding: `${PADY}px ${PADX}px`, borderRadius: 6 * S,
                border: `${2.5 * S}px dashed ${corVazio}`,
                background: morreuVazio ? "rgba(228,87,76,0.12)" : "rgba(255,194,75,0.06)",
                boxShadow: `0 0 ${26 * S}px ${corVazio}66`,
                transform: `scale(${
                  interpolate(vazioIn, [0, 1], [0.6, 1], clamp) *
                  (morreuVazio ? interpolate(frame - impactFrame, [0, 1.5, 4], [1, 1.06, 0], clamp) : 1)
                })`,
                opacity: interpolate(frame - vazioEnter, [0, 3], [0, 1], clamp),
              }}
            >
              <span
                style={{
                  fontFamily: SANS, fontWeight: 800, fontSize: CHIP_FS, letterSpacing: 1.5 * S,
                  visibility: "hidden", whiteSpace: "nowrap",
                }}
              >
                {fila ? vazioLabel : maior}
              </span>
              <div
                style={{
                  position: "absolute", left: PADX, top: 0, bottom: 0,
                  display: "flex", alignItems: "center", gap: 4 * S,
                  fontFamily: SANS, fontWeight: 800, fontSize: CHIP_FS, letterSpacing: 1.5 * S,
                  color: "#fff", textShadow: halo, whiteSpace: "nowrap",
                }}
              >
                {typed}
                <span style={{ color: corVazio, opacity: blink }}>▮</span>
              </div>
            </div>
            {fila && <Desintegra frame={frame} dieF={impactFrame} color={KIN.red} s={S} />}
            <Ricochet
              frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[corVazio, "#fff"]} count={12} spread={atTop ? 90 : 150}
            />
          </div>

          <div
            style={{

              position: "absolute", left: -40 * S, right: -40 * S, bottom: -24 * S,
              height: 6 * S, borderRadius: 3, background: "#3B4553",
              boxShadow: `0 0 ${10 * S}px rgba(120,136,160,0.35)`,
              transform: `scaleX(${trilho})`, transformOrigin: "left center",
            }}
          />
        </div>

        {selo ? (
          <div
            style={{
              fontFamily: SANS, fontWeight: 800, fontSize: 52 * S, letterSpacing: 2 * S,
              color: fila ? "#fff" : "#0B0D12", background: corSelo,
              padding: `${10 * S}px ${22 * S}px`, borderRadius: 4 * S,
              boxShadow: `0 ${6 * S}px ${20 * S}px rgba(0,0,0,0.7)`,
              transform: `translateY(${interpolate(seloIn, [0, 1], [26 * S, 0], {
                ...clamp, easing: SNAP,
              })}px) rotate(-1.4deg)`,
              opacity: interpolate(frame - seloF, [0, 4], [0, 1], clamp),
            }}
          >
            {selo}
          </div>
        ) : null}
      </div>

      <Flash opacity={flash} color={corVazio} at={atTop ? "38% 26%" : "50% 50%"} />
    </AbsoluteFill>
  );
};

export const sumiramDefaults: Props = {
  mode: "morre",
  nomes: ["ORKUT", "GOOGLE+"],
  vazioLabel: "A SUA FERRAMENTA",
  selo: "VOCÊ CONSTRUIU. SUMIU.",
  impactFrame: 30,
  durF: 56,
  anchor: "center",
};
