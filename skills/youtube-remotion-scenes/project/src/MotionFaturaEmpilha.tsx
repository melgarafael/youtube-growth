import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, PISO, Ricochet, Scrim, SNAP, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const linhaSchema = z.object({

  at: z.number(),
  label: z.string(),
  valor: z.number(),
});

export const faturaSchema = z.object({
  titulo: z.string().default("ASSINATURAS / MÊS"),
  linhas: z.array(linhaSchema).default([
    { at: 105, label: "CRM", valor: 197 },
    { at: 453, label: "Automação", valor: 150 },
    { at: 570, label: "Agenda", valor: 60 },
    { at: 735, label: "Formulário", valor: 90 },
    { at: 900, label: "Disparo de e-mail", valor: 100 },
    { at: 1170, label: "Assinatura de doc", valor: 40 },
    { at: 1245, label: "Monitoramento", valor: 90 },
    { at: 1470, label: "Métricas de site", valor: 90 },
    { at: 1830, label: "API de WhatsApp", valor: 80 },
  ]),

  impactFrame: z.number().default(1932),

  estouroLabel: z.string().default("+R$ 1.000"),

  totalLabel: z.string().default(""),

  selo: z.string().default("E FALTAM 3 LINHAS"),
  durF: z.number().default(2100),
  cor: z.string().default(KIN.red),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("top"),
});
type Props = z.infer<typeof faturaSchema>;

const brl = (n: number) => Math.round(n).toLocaleString("pt-BR");

export const MotionFaturaEmpilha: React.FC<Props> = ({
  titulo, linhas, impactFrame, estouroLabel, totalLabel, selo, durF, cor, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";

  const S = atTop ? 1.45 : 1.9;

  const fsz = (b: number) => (atTop ? Math.max(b * S, PISO) : b * S);

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 2.4 : 4.2, pulse: 0,
  });

  const entrada = interpolate(
    spring({ frame: frame - 2, fps, config: { damping: 14, mass: 0.5, stiffness: 180 } }),
    [0, 1], [0, 1], clamp,
  );
  const op = interpolate(frame, [1, 9, durF - 16, durF - 2], [0, 1, 1, 0], clamp);

  const total = linhas.reduce((acc, l) => {
    const t = interpolate(frame, [l.at, l.at + 12], [0, 1], { ...clamp, easing: SNAP });
    return acc + l.valor * t;
  }, 0);
  const somaReal = linhas.reduce((a, l) => a + l.valor, 0);

  const pos = frame >= impactFrame;

  const riscoT = interpolate(frame - impactFrame, [0, 14], [0, 1], clamp);

  const LARG = 470;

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
      {transparent && <Scrim cx={atTop ? 22 : 50} cy={atTop ? 40 : 50} rx={34} ry={52} intensity={0.82} />}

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
              color: "#6B6558", borderBottom: `${2 * S}px solid #CFC9B8`,
              paddingBottom: 9 * S, marginBottom: 4 * S,
            }}
          >
            {titulo}
          </div>

          {linhas.map((l, i) => {
            const p = spring({
              frame: frame - l.at, fps,
              config: { damping: 12, mass: 0.45, stiffness: 210 },
            });
            const vis = interpolate(p, [0, 1], [0, 1], clamp);

            if (frame < l.at - 2) {
              return (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "baseline",
                  height: 33 * S, opacity: 0.2,
                }}>
                  <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 19 * S, color: "#2E2A22" }}>
                    {l.label}
                  </span>
                  <span style={{
                    width: 78 * S, height: 2 * S, alignSelf: "center",
                    backgroundImage: `repeating-linear-gradient(90deg, #2E2A22 0 ${7 * S}px, transparent ${7 * S}px ${13 * S}px)`,
                  }} />
                </div>
              );
            }

            const dy = interpolate(p, [0, 1], [16 * S, 0], clamp);
            const riscada = pos && riscoT > (i + 0.5) / linhas.length;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  display: "flex", justifyContent: "space-between", alignItems: "baseline",
                  height: 33 * S,
                  opacity: vis,
                  transform: `translateY(${dy}px)`,
                }}
              >
                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 19 * S, color: "#2E2A22" }}>
                  {l.label}
                </span>
                <span
                  style={{
                    fontFamily: SANS, fontWeight: 800, fontSize: 21 * S, color: "#2E2A22",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  R$ {brl(l.valor)}
                </span>
                {riscada && (
                  <div
                    style={{
                      position: "absolute", left: -4 * S, right: -4 * S, top: "52%",
                      height: 3.5 * S, background: cor, borderRadius: 2,
                      transform: `rotate(-0.5deg) scaleX(${interpolate(
                        frame - impactFrame - (i * 14) / linhas.length, [0, 6], [0, 1], clamp,
                      )})`,
                      transformOrigin: "left center",
                      boxShadow: `0 0 ${7 * S}px ${cor}bb`,
                    }}
                  />
                )}
              </div>
            );
          })}

          <div
            style={{
              display: "flex", justifyContent: "space-between", alignItems: "baseline",
              borderTop: `${2.5 * S}px solid #2E2A22`, marginTop: 8 * S, paddingTop: 10 * S,
            }}
          >
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: fsz(17), letterSpacing: 1.6 * S, color: "#6B6558" }}>
              TOTAL
            </span>
            <span
              style={{
                fontFamily: SANS, fontWeight: 800, fontSize: 38 * S, lineHeight: 1,
                color: pos ? cor : "#2E2A22",
                fontVariantNumeric: "tabular-nums",
                transform: `scale(${
                  pos
                    ? interpolate(
                        spring({ frame: frame - impactFrame, fps, config: { damping: 8, mass: 0.5, stiffness: 240 } }),
                        [0, 0.45, 1], [1, 1.16, 1], clamp,
                      )
                    : 1
                })`,
                transformOrigin: "right bottom",
                display: "inline-block",
              }}
            >
              {pos && estouroLabel ? estouroLabel : totalLabel || `R$ ${brl(total)}`}
            </span>
          </div>
        </div>

        {selo && pos && (
          <div
            style={{
              display: "inline-block", marginTop: 13 * S, marginLeft: 6 * S,
              fontFamily: SANS, fontWeight: 800, fontSize: fsz(15), letterSpacing: 1.6 * S,
              color: "#fff", background: cor,
              padding: `${6 * S}px ${13 * S}px`, borderRadius: 3 * S,
              transform: `rotate(-1.6deg) scale(${interpolate(
                spring({ frame: frame - impactFrame - 10, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } }),
                [0, 0.55, 1], [1.6, 0.97, 1], clamp,
              )})`,
              opacity: interpolate(frame - impactFrame - 10, [0, 5], [0, 1], clamp),
              boxShadow: `0 ${5 * S}px ${16 * S}px rgba(0,0,0,0.6)`,
            }}
          >
            {selo}
          </div>
        )}

        <div style={{ position: "absolute", left: LARG * S * 0.78, top: "82%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[cor, "#fff"]}
            spread={atTop ? 130 : 230} count={14} />
        </div>
      </div>

      <Flash opacity={flash} color={cor} at={atTop ? "24% 44%" : "50% 50%"} />
    </AbsoluteFill>
  );
};

export const faturaDefaults: Props = {
  titulo: "ASSINATURAS / MÊS",
  linhas: faturaSchema.shape.linhas.parse(undefined),
  impactFrame: 1932,
  estouroLabel: "+R$ 1.000",
  totalLabel: "",
  selo: "E FALTAM 3 LINHAS",
  durF: 2100,
  cor: KIN.red,
  anchor: "top",
};
