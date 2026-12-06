import React from "react";
import {
  AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const FALL = Easing.in(Easing.cubic);

const INK = "#2E2A22";
const REGUA = "#CFC9B8";
const CHIP = "#12161B";

const linhaSchema = z.object({ label: z.string(), valor: z.number() });

export const faturaMorreSchema = z.object({
  mode: z.enum(["risca", "zera"]).default("risca"),
  titulo: z.string().default("ASSINATURAS / MÊS"),
  linhas: z.array(linhaSchema).default([
    { label: "Formulário", valor: 90 },
    { label: "Hospedagem", valor: 197 },
    { label: "Disparo de e-mail", valor: 140 },
  ]),

  beats: z.array(z.number()).default([10, 30, 50]),

  carimbo: z.string().default("−R$ 427/mês"),

  rotuloTotal: z.string().default("DEIXA DE PAGAR"),
  selo: z.string().default("SÓ COM ESSE SISTEMA"),
  impactFrame: z.number().default(70),
  durF: z.number().default(90),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("top"),
});
type Props = z.infer<typeof faturaMorreSchema>;

const brl = (n: number) => Math.round(n).toLocaleString("pt-BR");

export const MotionFaturaMorre: React.FC<Props> = ({
  mode, titulo, linhas, beats, carimbo, rotuloTotal, selo, impactFrame, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zera = mode === "zera";
  const atTop = anchor === "top";
  const S = atTop ? 1.45 : 1.9;

  const fsz = (b: number) => (atTop ? Math.max(b * S, PISO) : b * S);

  const LARG = 470;
  const ROWH = 33 * S;

  const soma = linhas.reduce((a, l) => a + l.valor, 0);
  if (frame === 0) {
    const dito = carimbo.match(/(\d[\d.]*)/)?.[1];
    if (dito && Number(dito.replace(/\./g, "")) !== soma) {

      console.warn(`[MotionFaturaMorre] carimbo diz ${dito}, linhas somam ${soma}.`);
    }
  }

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 2.4 : 4.2, pulse: 0,
  });

  const entrada = interpolate(
    spring({ frame: frame - 2, fps, config: { damping: 14, mass: 0.5, stiffness: 180 } }),
    [0, 1], [0, 1], clamp,
  );

  const op = interpolate(frame, [1, 9, durF - 5, durF - 1], [0, 1, 1, 0], clamp);

  const beatOf = (i: number) => beats[i] ?? beats[beats.length - 1] ?? 0;
  const FALL_AT = 5, FALL_DUR = 10;
  const SUCK_AT = 10, SUCK_DUR = 6;

  const nasceDe = (i: number) => beatOf(i) + SUCK_AT + SUCK_DUR - 2;
  const pos = frame >= impactFrame;

  const quedaY = (i: number) => (linhas.length - 1 - i) * ROWH + 48 * S;

  const acumulado = linhas.reduce((acc, l, i) => {
    const pousa = beatOf(i) + FALL_AT + FALL_DUR;
    return acc + l.valor * interpolate(frame, [pousa, pousa + 6], [0, 1], { ...clamp, easing: SNAP });
  }, 0);

  const pousoPop = linhas.reduce((mx, _l, i) => {
    const pousa = beatOf(i) + FALL_AT + FALL_DUR;
    return Math.max(mx, interpolate(frame, [pousa - 1, pousa + 2, pousa + 8], [1, 1.14, 1], clamp));
  }, 1);

  const restante = linhas.reduce((acc, l, i) => {
    return acc + l.valor * interpolate(frame, [nasceDe(i), nasceDe(i) + 8], [1, 0], clamp);
  }, 0);

  const fuse = interpolate(frame - impactFrame, [0, 5], [0, 1], { ...clamp, easing: SUCK });

  const rotJit = (i: number) => ((i * 37) % 5) * 0.12 - 0.24;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 56 : 0,
        paddingLeft: atTop ? 64 : 0,
      }}
    >
      {transparent && (
        <Scrim cx={atTop ? 22 : 50} cy={atTop ? 40 : 50} rx={34} ry={52} intensity={0.82} />
      )}

      <div
        style={{
          position: "relative",
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${entrada})`,
          transformOrigin: "top left",
          opacity: op,
        }}
      >
        <div
          style={{
            width: LARG * S,
            background: KIN.paper,
            borderRadius: 3 * S,
            padding: `${18 * S}px ${20 * S}px ${14 * S}px`,
            transform: "rotate(-0.7deg)",
            boxShadow: `0 ${18 * S}px ${44 * S}px rgba(0,0,0,0.55), 0 ${2 * S}px ${6 * S}px rgba(0,0,0,0.4)`,
          }}
        >
          <div
            style={{
              fontFamily: SANS, fontWeight: 800, fontSize: fsz(17), letterSpacing: 2.4 * S,
              color: "#6B6558", borderBottom: `${2 * S}px solid ${REGUA}`,
              paddingBottom: 9 * S, marginBottom: 4 * S,
            }}
          >
            {titulo}
          </div>

          {linhas.map((l, i) => {
            const b = beatOf(i);

            if (zera && frame < b) {
              return (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "baseline",
                  height: ROWH, opacity: 0.2,
                }}>
                  <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 19 * S, color: INK }}>
                    {l.label}
                  </span>
                  <span style={{
                    width: 78 * S, height: 2 * S, alignSelf: "center",
                    backgroundImage: `repeating-linear-gradient(90deg, ${INK} 0 ${7 * S}px, transparent ${7 * S}px ${13 * S}px)`,
                  }} />
                </div>
              );
            }

            const riscoT = interpolate(frame - b, [0, 7], [0, 1], clamp);
            const morta = zera ? 1 : interpolate(frame - b, [4, 12], [1, 0.35], clamp);
            const qt = interpolate(frame - b - FALL_AT, [0, FALL_DUR], [0, 1], { ...clamp, easing: FALL });

            const ent = spring({ frame: frame - b, fps, config: { damping: 13, mass: 0.5, stiffness: 200 } });
            const entX = interpolate(ent, [0, 1], [-90 * S, 0], clamp);
            const entOp = interpolate(frame - b, [0, 6], [0, 1], clamp);
            const suc = interpolate(frame - b - SUCK_AT, [0, SUCK_DUR], [0, 1], clamp);
            const nasce = nasceDe(i);
            const zeroPop = interpolate(
              spring({ frame: frame - nasce, fps, config: { damping: 11, mass: 0.5, stiffness: 230 } }),
              [0, 1], [1.6, 1], clamp,
            );
            const zeroOp = interpolate(frame - nasce, [0, 3], [0, 1], clamp);
            const labelOp = zera ? interpolate(frame - nasce, [0, 8], [1, 0.4], clamp) : 1;

            const fuseX = -LARG * S * 0.26 * fuse;
            const fuseY = ((linhas.length - 1 - i) * ROWH + 46 * S) * fuse;
            const fuseS = interpolate(fuse, [0, 0.6, 1], [1, 0.5, 0.05], clamp);
            const fuseOp = interpolate(fuse, [0, 0.6, 0.95], [1, 0.85, 0], clamp);

            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  display: "flex", justifyContent: "space-between", alignItems: "baseline",
                  height: ROWH,
                  opacity: (zera ? entOp : 1) * morta,
                  transform: zera ? `translateX(${entX}px)` : undefined,

                  zIndex: qt > 0 ? 9 : fuse > 0 ? 5 : 1,
                }}
              >
                <span style={{
                  fontFamily: SANS, fontWeight: 600, fontSize: fsz(19), color: INK, opacity: labelOp,
                }}>
                  {l.label}
                </span>

                <span
                  style={{
                    fontFamily: SANS, fontWeight: 800, fontSize: 21 * S,
                    color: zera ? KIN.red : frame >= b + 3 ? KIN.red : INK,
                    fontVariantNumeric: "tabular-nums",
                    display: "inline-block",
                    transform: zera
                      ? `translateX(${suc * 160}px)`

                      : `translate(${-qt * 26 * S}px, ${qt * quedaY(i)}px) scale(${1 - qt * 0.28})`,

                    filter: zera
                      ? suc > 0 ? `blur(${suc * 3}px)` : undefined
                      : qt > 0 ? `blur(${qt * 1.8}px)` : undefined,

                    textShadow: !zera && qt > 0
                      ? [`-2px 0`, `2px 0`, `0 -2px`, `0 2px`, `0 0 ${5 * S}px`]
                          .map((o) => `${o} ${KIN.paper}`).join(", ")
                      : undefined,

                    opacity: zera ? 1 - suc : interpolate(qt, [0.85, 1], [1, 0], clamp),
                  }}
                >
                  R$ {brl(l.valor)}
                </span>

                {zera && zeroOp > 0.01 && (
                  <span
                    style={{
                      position: "absolute", right: 0, top: "4%",
                      fontFamily: SANS, fontWeight: 800, fontSize: 19 * S,
                      color: KIN.green, background: CHIP,
                      padding: `${3 * S}px ${9 * S}px`, borderRadius: 4 * S,
                      boxShadow: `0 0 ${10 * S}px ${KIN.green}66`,
                      opacity: zeroOp * fuseOp,
                      transform: `translate(${fuseX}px, ${fuseY}px) scale(${zeroPop * fuseS})`,
                      transformOrigin: "right center",
                    }}
                  >
                    R$ 0
                  </span>
                )}

                {!zera && riscoT > 0 && (
                  <div
                    style={{
                      position: "absolute", left: -4 * S, right: -4 * S, top: "52%",
                      height: 4 * S, background: KIN.red, borderRadius: 2,
                      transform: `rotate(${rotJit(i) - 0.5}deg) scaleX(${riscoT})`,
                      transformOrigin: "left center",
                      boxShadow: `0 0 ${8 * S}px ${KIN.red}cc`,
                    }}
                  />
                )}
              </div>
            );
          })}

          <div
            style={{
              display: "flex",
              justifyContent: zera && pos ? "center" : "space-between",
              alignItems: "baseline",
              borderTop: `${2.5 * S}px solid ${INK}`, marginTop: 8 * S, paddingTop: 10 * S,
              minHeight: 46 * S,
              position: "relative", zIndex: 8,
            }}
          >
            {zera && pos ? (

              <div
                style={{
                  fontFamily: SANS, fontWeight: 800, fontSize: 24 * S, lineHeight: 1.12,
                  letterSpacing: 0.6 * S,
                  color: KIN.bg, background: KIN.green, textAlign: "center",
                  padding: `${7 * S}px ${14 * S}px`, borderRadius: 4 * S,

                  whiteSpace: "pre-line", textWrap: "balance",

                  transformOrigin: "left center",
                  transform: `rotate(-2.2deg) scale(${interpolate(
                    spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 240 } }),
                    [0, 0.5, 1], [1.35, 0.97, 1], clamp,
                  )})`,

                  opacity: interpolate(frame - impactFrame, [0, 2], [0, 1], clamp),
                  boxShadow: `0 ${5 * S}px ${18 * S}px rgba(0,0,0,0.55), 0 0 ${20 * S}px ${KIN.green}55`,
                }}
              >
                {carimbo}
              </div>
            ) : (
              <>
                <span style={{
                  fontFamily: SANS, fontWeight: 800, fontSize: fsz(17), letterSpacing: 1.6 * S,
                  color: "#6B6558",
                }}>
                  {rotuloTotal}
                </span>
                <span
                  style={{
                    fontFamily: SANS, fontWeight: 800, fontSize: (pos ? 32 : 34) * S, lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                    color: pos ? KIN.green : zera ? KIN.red : INK,
                    background: pos ? CHIP : "transparent",
                    padding: pos ? `${4 * S}px ${11 * S}px` : 0,
                    borderRadius: 4 * S,
                    boxShadow: pos ? `0 0 ${16 * S}px ${KIN.green}55` : undefined,
                    display: "inline-block",
                    transform: `scale(${
                      pos
                        ? interpolate(
                            spring({ frame: frame - impactFrame, fps, config: { damping: 8, mass: 0.5, stiffness: 240 } }),
                            [0, 0.45, 1], [1, 1.18, 1], clamp,
                          )
                        : zera ? 1 : pousoPop
                    })`,
                    transformOrigin: "right bottom",
                  }}
                >
                  {pos ? carimbo : `R$ ${brl(zera ? Math.max(0, restante) : Math.min(soma, acumulado))}`}
                </span>
              </>
            )}
          </div>
        </div>

        {selo && pos && (
          <div
            style={{
              display: "inline-block", marginTop: 12 * S, marginLeft: 6 * S,
              fontFamily: SANS, fontWeight: 800, fontSize: fsz(14), letterSpacing: 1.6 * S,
              color: KIN.bg, background: KIN.green,
              padding: `${5 * S}px ${12 * S}px`, borderRadius: 3 * S,

              transform: `rotate(-1.6deg) scale(${interpolate(
                spring({ frame: frame - impactFrame - 5, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } }),
                [0, 0.55, 1], [1.6, 0.97, 1], clamp,
              )})`,
              opacity: interpolate(frame - impactFrame - 5, [0, 3], [0, 1], clamp),
              boxShadow: `0 ${5 * S}px ${16 * S}px rgba(0,0,0,0.6)`,
            }}
          >
            {selo}
          </div>
        )}

        <div style={{ position: "absolute", left: LARG * S * 0.66, top: "84%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[KIN.green, "#fff"]} spread={atTop ? 130 : 230} count={14} />
        </div>
      </div>

      <Flash opacity={flash} color={KIN.green} at={atTop ? "24% 46%" : "50% 50%"} />
    </AbsoluteFill>
  );
};

export const faturaMorreDefaults: Props = {
  mode: "risca",
  titulo: "ASSINATURAS / MÊS",
  linhas: faturaMorreSchema.shape.linhas.parse(undefined),
  beats: [10, 30, 50],
  carimbo: "−R$ 427/mês",
  rotuloTotal: "DEIXA DE PAGAR",
  selo: "SÓ COM ESSE SISTEMA",
  impactFrame: 70,
  durF: 90,
  anchor: "top",
};
