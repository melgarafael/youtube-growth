import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const trincaSchema = z.object({
  papeis: z.array(z.object({ verbo: z.string(), quem: z.string(), cor: z.string() })).default([
    { verbo: "QUEM OPERA", quem: "a IA", cor: KIN.cyan },
    { verbo: "QUEM CONTROLA", quem: "o sistema", cor: KIN.gold },
    { verbo: "QUEM DECIDE", quem: "você", cor: KIN.green },
  ]),
  beats: z.array(z.number()).default([8, 24, 40]),
  impactFrame: z.number().default(46),
  durF: z.number().default(120),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof trincaSchema>;

export const MotionTrincaPapeis: React.FC<Props> = ({
  papeis, beats, impactFrame, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.5 : 2.9, pulse: 0.08,
  });
  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);
  const ultima = papeis.length - 1;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        fontFamily: SANS,
        opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 56 : 0,
        paddingLeft: atTop ? 74 : 0,
      }}
    >
      {!transparent && <Vignette color={papeis[ultima]?.cor ?? KIN.green} />}
      {atTop && <Scrim cx={26} cy={20} rx={34} ry={26} />}

      <div style={{
        display: "flex", flexDirection: "column", alignItems: atTop ? "flex-start" : "center", gap: 22,

        transform: `scale(${atTop ? 0.68 : 1})`,
        transformOrigin: atTop ? "top left" : "top center",
      }}>
        {papeis.map((p, i) => {
          const beat = beats[i] ?? 8 + i * 16;
          const nasce = spring({
            frame: frame - beat, fps, config: { damping: 13, mass: 0.5, stiffness: 200 },
          });
          const vis = interpolate(nasce, [0, 1], [0, 1], clamp);
          const eUltima = i === ultima;

          const trava = eUltima
            ? interpolate(frame - impactFrame, [0, 10], [0, 1], { ...clamp, easing: SNAP })
            : 0;

          const largura = atTop ? undefined : 900 + i * 190;
          return (
            <div key={i} style={{
              width: largura, height: atTop ? 130 : 150,
              display: "flex", alignItems: "center", gap: 28, padding: "0 44px",
              boxSizing: "border-box", borderRadius: 18,
              border: `${3 + trava * 2}px solid ${p.cor}`,
              background: `linear-gradient(100deg, ${p.cor}${eUltima && trava > 0.3 ? "30" : "18"}, ${p.cor}06)`,
              boxShadow: `0 0 ${28 + trava * 60}px ${p.cor}${eUltima && trava > 0.3 ? "AA" : "4D"},
                          inset 0 0 22px ${p.cor}14`,
              opacity: vis,
              transform: `translateY(${interpolate(nasce, [0, 1], [30, 0])}px)
                          scale(${interpolate(nasce, [0, 0.6, 1], [0.9, 1.03, 1]) + trava * 0.02})`,
            }}>
              <div style={{ color: p.cor, fontWeight: 800, fontSize: 42, letterSpacing: 2,
                            whiteSpace: "nowrap" }}>
                {p.verbo}
              </div>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 62, letterSpacing: 0.3,
                            whiteSpace: "nowrap" }}>
                {p.quem}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: atTop ? "24%" : "50%", top: atTop ? "26%" : "70%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[papeis[ultima]?.cor ?? KIN.green, KIN.gold]}
          spread={atTop ? 90 : 175} count={13} />
      </div>
      <Flash opacity={flash} color={papeis[ultima]?.cor ?? KIN.green}
        at={atTop ? "24% 26%" : "50% 68%"} />
    </AbsoluteFill>
  );
};

export const trincaDefaults: Props = {
  papeis: trincaSchema.shape.papeis.parse(undefined),
  beats: [8, 24, 40],
  impactFrame: 46,
  durF: 120,
  anchor: "center",
};

export const calcTrinca = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 120)),
});
