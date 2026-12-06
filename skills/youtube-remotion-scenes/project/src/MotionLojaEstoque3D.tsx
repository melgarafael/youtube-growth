import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { Dust3D, Floor3D, Panel3D, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const lojaSchema = z.object({
  phase: z.enum(["balcao", "travessia"]).default("balcao"),
  balcaoLabel: z.string().default("O BALCÃO"),
  balcaoSub: z.string().default("o painel que você clica"),
  estoqueLabel: z.string().default("O ESTOQUE"),
  estoqueSub: z.string().default("o banco de dados"),
  impactFrame: z.number().default(34),
  durF: z.number().default(70),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof lojaSchema>;

const PRAT = 5, LINHAS = 4;

export const MotionLojaEstoque3D: React.FC<Props> = ({
  phase, balcaoLabel, balcaoSub, estoqueLabel, estoqueSub, impactFrame, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const trav = phase === "travessia";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.4, pulse: 0 });
  const op = interpolate(frame, [1, 8, durF - 9, durF - 2], [0, 1, 1, 0], clamp);

  const push = trav
    ? interpolate(spring({ frame: frame - impactFrame + 10, fps,
        config: { damping: 16, mass: 0.9, stiffness: 62 } }), [0, 1], [0, 1], { extrapolateLeft: "clamp" })
    : 0;
  const camZ = interpolate(push, [0, 1], [0, 980]);

  const balcaoZ = interpolate(push, [0, 1], [0, 900]);
  const balcaoOp = interpolate(push, [0, 0.55, 0.8], [1, 0.85, 0], clamp);
  const balcaoSplit = interpolate(push, [0, 1], [0, 720]);

  const acende = trav ? interpolate(push, [0.15, 0.7], [0, 1], clamp)
                      : interpolate(frame, [6, 26], [0, 0.22], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={trav ? KIN.cyan : KIN.gold} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
       <Panel3D active={!!transparent} color={trav ? KIN.cyan : KIN.gold}>
        <Stage3D perspective={820} originY={47} z={camZ}>
          {!transparent && <Floor3D y={380} color={trav ? KIN.cyan : KIN.gold} />}
          <Dust3D frame={frame} color={KIN.cyan} count={transparent ? 8 : 22} span={1500} />

          {Array.from({ length: PRAT }, (_, c) =>
            Array.from({ length: LINHAS }, (_, r) => {
              const i = c * LINHAS + r;
              const nasce = interpolate(frame - (4 + i * 2), [0, 16], [0, 1], { ...clamp, easing: SUCK });
              const lit = acende * interpolate(Math.sin(frame * 0.13 + i * 0.7), [-1, 1], [0.45, 1]);
              return (
                <Plane3D
                  key={i}
                  x={(c - (PRAT - 1) / 2) * 330}
                  y={(r - (LINHAS - 1) / 2) * 150}
                  z={-900 + (i % 3) * 40}
                  rotY={(c - (PRAT - 1) / 2) * 4}
                  w={280} h={116} depth={10} radius={10}
                  bg={`linear-gradient(150deg, rgba(77,208,225,${0.05 + lit * 0.20}), rgba(11,13,18,0.96))`}
                  border={`rgba(77,208,225,${0.18 + lit * 0.62})`}
                  glow={lit > 0.6 ? `rgba(77,208,225,${(lit - 0.6) * 0.9})` : undefined}
                  shadow={false}
                  opacity={nasce * (transparent ? 0.95 : 1)}
                >
                  <div style={{ position: "absolute", inset: 0, padding: "16px 18px",
                    display: "flex", flexDirection: "column", gap: 11, justifyContent: "center" }}>
                    {[0, 1, 2].map((k) => (
                      <div key={k} style={{ height: 11, borderRadius: 6,
                        width: `${[86, 64, 74][(i + k) % 3]}%`,
                        background: k === 0 ? KIN.cyan : "rgba(215,210,198,0.34)",
                        opacity: k === 0 ? 0.45 + lit * 0.55 : 0.5 }} />
                    ))}
                  </div>
                </Plane3D>
              );
            }),
          )}

          <div style={{ position: "absolute", left: "50%", top: "50%",
            transform: `translate(-50%,-50%) translate3d(0, 330px, -880px)`,
            fontFamily: SANS, fontWeight: 800, textAlign: "center", whiteSpace: "nowrap",
            opacity: acende }}>
            <div style={{ fontSize: 62, color: KIN.cyan, letterSpacing: 3,
              textShadow: `0 0 30px ${KIN.cyan}88` }}>{estoqueLabel}</div>
            <div style={{ fontSize: 30, color: "#B9B5A8", marginTop: 6 }}>{estoqueSub}</div>
          </div>

          {[-1, 1].map((lado) => (
            <Plane3D
              key={lado}
              x={lado * (300 + balcaoSplit)}
              y={0}
              z={balcaoZ}
              rotY={lado * interpolate(push, [0, 1], [-7, -38])}
              w={620} h={620} depth={22} radius={18}
              bg="linear-gradient(150deg, rgba(30,26,20,0.99), rgba(16,14,11,1))"
              border={`rgba(255,194,75,${0.7 - push * 0.4})`}
              glow={`rgba(255,194,75,${0.28 * (1 - push)})`}
              opacity={balcaoOp}
            >
              <div style={{ position: "absolute", inset: 0, padding: 22, display: "flex",
                flexDirection: "column", gap: 14 }}>
                {[0, 1, 2, 3].map((k) => (
                  <div key={k} style={{ flex: 1, borderRadius: 12,
                    background: "rgba(255,194,75,0.09)",
                    border: "1px solid rgba(255,194,75,0.26)" }} />
                ))}
              </div>
            </Plane3D>
          ))}
        </Stage3D>
       </Panel3D>
      </div>

      {!trav && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 78, textAlign: "center",
          fontFamily: SANS, fontWeight: 800,
          opacity: interpolate(frame, [10, 22], [0, 1], clamp),
          textShadow: "0 6px 26px rgba(0,0,0,0.92)" }}>
          <div style={{ fontSize: 66, color: KIN.gold, letterSpacing: 2 }}>{balcaoLabel}</div>
          <div style={{ fontSize: 30, color: "#B9B5A8", marginTop: 4 }}>{balcaoSub}</div>
        </div>
      )}

      <div style={{ position: "absolute", left: "50%", top: "48%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[trav ? KIN.cyan : KIN.gold, "#fff"]} spread={220} count={15} />
      </div>
      <Flash opacity={flash} color={trav ? KIN.cyan : KIN.gold} />
    </AbsoluteFill>
  );
};

export const lojaDefaults: Props = {
  phase: "balcao", balcaoLabel: "O BALCÃO", balcaoSub: "o painel que você clica",
  estoqueLabel: "O ESTOQUE", estoqueSub: "o banco de dados",
  impactFrame: 34, durF: 70,
};

export const calcLoja = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(20, Math.round(props.durF ?? 70)),
});
