import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const indiceSchema = z.object({
  titulo: z.string().default("O CURSO COMPLETO"),
  itens: z.array(z.string()).default([
    "Arquitetura",
    "Briefing do cliente",
    "CRM na VPS",
    "Agente + prompt",
    "Follow-up e roteador",
    "Teste no WhatsApp",
  ]),
  minutos: z.number().default(90),
  sufixo: z.string().default("MIN"),

  passo: z.number().default(7),
  impactFrame: z.number().default(58),
  durF: z.number().default(130),
  color: z.string().default(KIN.gold),
  accent: z.string().default(KIN.green),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof indiceSchema>;

export const MotionIndiceCurso: React.FC<Props> = ({
  titulo, itens, minutos, sufixo, passo, impactFrame, durF, color, accent, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.4 : 2.8, pulse: 0.08,
  });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);
  const inicio = 8;

  const trilho = interpolate(
    frame - inicio, [0, passo * itens.length + 8], [0, 1], { ...clamp, easing: OUT },
  );

  const seloIn = 14;
  const total = Math.round(countUp(frame, seloIn, impactFrame - seloIn, minutos));
  const travou = interpolate(frame - impactFrame, [0, 10], [0, 1], { ...clamp, easing: SNAP });

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        fontFamily: SANS,
        opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 54 : 0,
        paddingLeft: atTop ? 74 : 0,
      }}
    >
      {!transparent && <Vignette color={color} />}

      <div style={{
        display: "flex", flexDirection: atTop ? "column" : "row",
        alignItems: "flex-start", gap: atTop ? 26 : 64,
        transform: `scale(${atTop ? 0.55 : 1})`,
        transformOrigin: atTop ? "top left" : "top center",
      }}>
        <div style={{ display: "flex", gap: 30 }}>
          <div style={{
            width: 8, borderRadius: 4, alignSelf: "stretch",
            background: `${color}26`, position: "relative", overflow: "hidden",
          }}>
            <div style={{
              position: "absolute", left: 0, top: 0, width: "100%",
              height: `${trilho * 100}%`,
              background: `linear-gradient(180deg, ${color}, ${accent})`,
              boxShadow: `0 0 22px ${color}CC`,
            }} />
          </div>

          <div>
            <div style={{
              color: color, fontWeight: 800, fontSize: atTop ? 52 : 30, letterSpacing: atTop ? 2 : 4, marginBottom: 22,
              opacity: interpolate(frame, [2, 12], [0, 1], clamp),
            }}>
              {titulo}
            </div>
            {itens.map((it, i) => {
              const nasce = spring({
                frame: frame - inicio - i * passo, fps,
                config: { damping: 14, mass: 0.5, stiffness: 200 },
              });
              const vis = interpolate(nasce, [0, 1], [0, 1], clamp);
              return (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 20, marginBottom: 16,
                  opacity: vis,
                  transform: `translateX(${interpolate(nasce, [0, 1], [-34, 0])}px)`,
                }}>
                  <div style={{
                    width: atTop ? 74 : 52, height: atTop ? 74 : 52, borderRadius: 12, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    border: `3px solid ${color}`,
                    background: `${color}1C`,
                    boxShadow: `0 0 20px ${color}66`,
                    color: color, fontWeight: 800, fontSize: atTop ? 52 : 28,
                  }}>{i + 1}</div>
                  <div style={{ color: "#fff", fontWeight: 800, fontSize: 52, letterSpacing: 0.3,
                                whiteSpace: "nowrap" }}>
                    {it}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{
          marginTop: atTop ? 0 : 66,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          width: 300, height: 300, borderRadius: 26,
          border: `${3 + travou * 2}px solid ${accent}`,
          background: `linear-gradient(160deg, ${accent}${travou > 0.4 ? "2A" : "12"}, ${accent}06)`,
          boxShadow: `0 0 ${30 + travou * 60}px ${accent}${travou > 0.4 ? "99" : "3A"}`,
          transform: `scale(${interpolate(travou, [0, 1], [0.95, 1])})`,
          opacity: interpolate(frame, [seloIn, seloIn + 8], [0, 1], clamp),
        }}>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 132, lineHeight: 1,
                        whiteSpace: "nowrap" }}>
            {total}
          </div>
          <div style={{ color: accent, fontWeight: 800, fontSize: atTop ? 56 : 42, letterSpacing: atTop ? 3 : 6 }}>
            {sufixo}
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", left: atTop ? "36%" : "72%", top: atTop ? "26%" : "52%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[accent, color]} spread={atTop ? 85 : 160} count={12} />
      </div>
      <Flash opacity={flash} color={accent} at={atTop ? "36% 28%" : "72% 50%"} />
    </AbsoluteFill>
  );
};

export const indiceDefaults: Props = {
  titulo: "O CURSO COMPLETO",
  itens: indiceSchema.shape.itens.parse(undefined),
  minutos: 90,
  sufixo: "MIN",
  passo: 7,
  impactFrame: 58,
  durF: 130,
  color: KIN.gold,
  accent: KIN.green,
  anchor: "center",
};

export const calcIndice = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 130)),
});
