import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Scrim, Flash, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const roteadorSchema = z.object({
  frase: z.string().default("Oi, quero saber o preço do produto"),
  intents: z.array(z.object({ label: z.string(), agent: z.string() })).default([
    { label: "SUPORTE TÉCNICO", agent: "Atendente IA" },
    { label: "COMERCIAL", agent: "Max — SDR" },
    { label: "NENHUMA", agent: "fallback" },
  ]),
  winner: z.number().default(1),
  confidence: z.number().default(95),
  impactFrame: z.number().default(46),
  durF: z.number().default(135),
  color: z.string().default(KIN.cyan),
  winColor: z.string().default(KIN.green),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof roteadorSchema>;

const W = 1500, H = 620;
const BOLHA = { x: 20, y: 258, w: 430, h: 104 };
const PRISMA = { x: 610, y: 310, r: 74 };
const CARD = { x: 900, w: 470, h: 128 };

export const MotionRoteador: React.FC<Props> = ({
  frase, intents, winner, confidence, impactFrame, durF, color, winColor, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.0, pulse: 0.07,
  });

  const op = interpolate(frame, [1, 9, durF - 12, durF - 2], [0, 1, 1, 0], clamp);
  const entrada = spring({ frame: frame - 2, fps, config: { damping: 13, mass: 0.5, stiffness: 180 } });
  const baseScale = interpolate(entrada, [0, 0.6, 1], [0.88, 1.03, 1], clamp);

  const viaja = interpolate(frame - 6, [0, 22], [0, 1], { ...clamp, easing: SUCK });
  const bolhaX = interpolate(viaja, [0, 1], [BOLHA.x - 120, BOLHA.x], clamp);
  const bolhaOp = interpolate(frame - 4, [0, 8], [0, 1], clamp);

  const pesa = interpolate(frame - 26, [0, 16], [0, 1], { ...clamp, easing: OUT });
  const girar = interpolate(frame - 26, [0, 30], [0, 44], clamp);

  const decidiu = interpolate(frame - impactFrame, [0, 9], [0, 1], { ...clamp, easing: OUT });
  const selo = spring({ frame: frame - impactFrame - 4, fps,
    config: { damping: 11, mass: 0.5, stiffness: 220 } });

  const n = intents.length;
  const gapY = (H - 60 - CARD.h * n) / Math.max(1, n - 1);
  const cards = intents.map((it, i) => {
    const y = 30 + i * (CARD.h + gapY);
    const delay = i * 4;
    const nasce = interpolate(frame - (18 + delay), [0, 14], [0, 1], { ...clamp, easing: OUT });
    const venceu = i === winner;

    const peso = pesa * (venceu ? 1 : interpolate(decidiu, [0, 1], [1, 0.18], clamp));
    return { y, nasce, venceu, peso, delay };
  });

  const conf = Math.round(confidence * interpolate(frame - impactFrame + 8, [0, 14], [0, 1], { ...clamp, easing: OUT }));
  const stageScale = (atTop ? 0.72 : 0.82) * baseScale;
  const halo = transparent
    ? "0 0 2px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95)"
    : "0 6px 24px rgba(0,0,0,0.85)";

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 54 : 0, paddingLeft: atTop ? 74 : 0,
      }}
    >
      {!transparent && <Vignette color={color} />}
      {transparent && <Scrim cx={34} cy={24} rx={48} ry={36} />}

      <div
        style={{
          opacity: op,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          transformOrigin: atTop ? "top left" : "center",
        }}
      >
        <div
          style={{
            position: "relative", width: W, height: H,
            transform: `scale(${stageScale})`,
            transformOrigin: atTop ? "top left" : "center",
          }}
        >
          <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <defs>
              <GlowDefs id="rt-glow" std={atTop ? 3 : 5} />
            </defs>

            {cards.map((c, i) => {
              if (c.peso <= 0.02) return null;
              const x1 = PRISMA.x + PRISMA.r * 0.7, y1 = PRISMA.y;
              const x2 = CARD.x - 12, y2 = c.y + CARD.h / 2;
              const mid = (x1 + x2) / 2;
              const grossura = c.venceu
                ? interpolate(decidiu, [0, 1], [2.6, 7], clamp)
                : interpolate(decidiu, [0, 1], [2.6, 1], clamp);
              return (
                <path
                  key={`r${i}`}
                  d={`M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke={c.venceu && decidiu > 0.2 ? winColor : color}
                  strokeWidth={grossura}
                  opacity={0.28 + c.peso * 0.62}
                  filter="url(#rt-glow)"
                />
              );
            })}

            {decidiu > 0.05 && (() => {
              const c = cards[winner];
              if (!c) return null;
              const t = interpolate(frame - impactFrame, [0, 14], [0, 1], { ...clamp, easing: OUT });
              const x1 = PRISMA.x + PRISMA.r * 0.7, y1 = PRISMA.y;
              const x2 = CARD.x - 12, y2 = c.y + CARD.h / 2;
              const mid = (x1 + x2) / 2;

              const bez = (p0: number, p1: number, p2: number, p3: number, u: number) => {
                const v = 1 - u;
                return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
              };
              const px = bez(x1, mid, mid, x2, t);
              const py = bez(y1, y1, y2, y2, t);
              return <circle cx={px} cy={py} r={atTop ? 7 : 11} fill={winColor}
                opacity={interpolate(t, [0, 0.1, 0.9, 1], [0, 1, 1, 0], clamp)} filter="url(#rt-glow)" />;
            })()}

            <g transform={`translate(${PRISMA.x}, ${PRISMA.y}) rotate(${girar})`}>
              <polygon
                points={Array.from({ length: 6 }, (_, k) => {
                  const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
                  return `${Math.cos(a) * PRISMA.r},${Math.sin(a) * PRISMA.r}`;
                }).join(" ")}
                fill={`${color}14`}
                stroke={decidiu > 0.3 ? winColor : color}
                strokeWidth={3}
                opacity={0.35 + pesa * 0.65}
                filter="url(#rt-glow)"
              />
              <polygon
                points={Array.from({ length: 6 }, (_, k) => {
                  const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
                  const r = PRISMA.r * 0.52;
                  return `${Math.cos(a) * r},${Math.sin(a) * r}`;
                }).join(" ")}
                fill="none" stroke={decidiu > 0.3 ? winColor : color} strokeWidth={1.6}
                opacity={0.3 + pesa * 0.5}
              />
            </g>
          </svg>

          <div
            style={{
              position: "absolute", left: PRISMA.x - 130, top: PRISMA.y + PRISMA.r + 16, width: 260,
              textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 20, letterSpacing: 2,
              color: decidiu > 0.3 ? winColor : color, opacity: 0.3 + pesa * 0.7,
            }}
          >
            ROTEADOR
          </div>

          <div
            style={{
              position: "absolute", left: bolhaX, top: BOLHA.y, width: BOLHA.w, minHeight: BOLHA.h,
              opacity: bolhaOp,
              borderRadius: "16px 16px 16px 5px",
              border: `2.2px solid ${color}`,
              background: "linear-gradient(150deg, rgba(77,208,225,0.16), rgba(11,13,18,0.6))",
              boxShadow: `0 0 26px ${color}44`,
              padding: "16px 20px", fontFamily: SANS, color: "#fff",
              display: "flex", alignItems: "center",
            }}
          >
            <span style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.25 }}>“{frase}”</span>
          </div>

          {cards.map((c, i) => {
            const it = intents[i];
            const ativo = c.venceu && decidiu > 0.2;
            return (
              <div
                key={`c${i}`}
                style={{
                  position: "absolute", left: CARD.x, top: c.y, width: CARD.w, height: CARD.h,
                  opacity: c.nasce * (ativo ? 1 : interpolate(decidiu, [0, 1], [1, 0.42], clamp)),
                  transform: `translateX(${(1 - c.nasce) * 40}px) scale(${ativo ? 1 + selo * 0.05 : 1})`,
                  borderRadius: 15,

                  border: `${ativo ? 3 : 2}px solid ${ativo ? winColor : "#586377"}`,
                  background: ativo
                    ? "linear-gradient(150deg, rgba(59,208,122,0.18), rgba(11,13,18,0.6))"
                    : "rgba(11,13,18,0.5)",
                  boxShadow: ativo ? `0 0 34px ${winColor}66` : "none",
                  display: "flex", flexDirection: "column", justifyContent: "center",
                  padding: "0 22px", fontFamily: SANS, color: "#fff",
                }}
              >
                <div style={{ fontSize: 27, fontWeight: 800, letterSpacing: 0.6,
                  color: ativo ? winColor : "#8E96A6" }}>
                  {it.label}
                </div>
                <div style={{ fontSize: 20, fontWeight: 600, opacity: 0.66, marginTop: 5 }}>
                  → {it.agent}
                </div>
                {ativo && (
                  <div
                    style={{
                      position: "absolute", right: -14, top: -16,
                      padding: "6px 13px", borderRadius: 999,
                      background: winColor, color: "#0B0D12",
                      fontSize: 21, fontWeight: 800, letterSpacing: 0.5,
                      transform: `scale(${interpolate(selo, [0, 0.5, 1], [0, 1.14, 1], clamp)})`,
                      boxShadow: `0 0 22px ${winColor}88`,
                    }}
                  >
                    {conf}% DE CONFIANÇA
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: "absolute", left: atTop ? "22%" : "44%", top: atTop ? "24%" : "50%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[winColor, color]} spread={atTop ? 90 : 170} count={12} />
      </div>
      <Flash opacity={flash} color={winColor} at="62% 50%" />
    </AbsoluteFill>
  );
};

export const roteadorDefaults: Props = {
  frase: "Oi, quero saber o preço do produto",
  intents: roteadorSchema.shape.intents.parse(undefined),
  winner: 1,
  confidence: 95,
  impactFrame: 46,
  durF: 135,
  color: KIN.cyan,
  winColor: KIN.green,
  anchor: "center",
};

export const calcRoteador = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 135)),
});
