import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, Scrim, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Panel3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const FLIP_F = 10;
const SUCK_F = 10;

export const precoDoErroSchema = z.object({
  fichas: z.array(z.object({ frente: z.string(), verso: z.string(), at: z.number() })).default([
      { frente: "MENTIU PRA AGRADAR", verso: "o cliente conta pra alguém", at: 13 },
      { frente: "INVENTOU O PREÇO", verso: "você honra o chute", at: 43 },
      { frente: 'SUMIU NO "VOU VERIFICAR"', verso: "o cliente compra do próximo", at: 83 },
    ]),
  carimbo: z.string().default("É ISSO QUE VOCÊ VENDE"),
  carimboColor: z.string().default(KIN.green),
  impactFrame: z.number().default(86),
  durF: z.number().default(105),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof precoDoErroSchema>;

export const MotionPrecoDoErro: React.FC<Props> = ({
  fichas, carimbo, carimboColor, impactFrame, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.7 : 3.4, pulse: 0.1,
  });

  const op = interpolate(frame, [1, 6, durF - 6, durF - 1], [0, 1, 1, 0], clamp);

  const sug = interpolate(frame - impactFrame, [0, SUCK_F], [0, 1], { ...clamp, easing: SUCK });

  const sugOp = interpolate(frame - impactFrame, [0, 5], [1, 0], clamp);

  const n = fichas.length;
  const meio = (n - 1) / 2;

  const stamp = spring({
    frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 240 },
  });
  const stampScale = interpolate(stamp, [0, 0.5, 1], [1.9, 0.95, 1], clamp);
  const stampOp = interpolate(frame - impactFrame, [0, 3], [0, 1], clamp);

  const S = 28 / 42;
  const CX = 400, CY = 350;

  const carimboSize = atTop
    ? Math.min(84, (700 / S - 98) / Math.max(1, carimbo.length * 0.66))
    : 84;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      {!transparent && <Vignette color={KIN.red} />}
      {atTop && <Scrim cx={24} cy={32} rx={40} ry={40} />}

      <Panel3D active={!!transparent && !atTop} color={KIN.red}>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            opacity: op,
            transform: atTop
              ? `translate(${shakeX + CX - 960}px, ${shakeY + CY - 540}px) scale(${(1 + pulse) * S})`
              : `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          }}
        >
          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translateY(28px)" }}>
            {fichas.map((f, i) => {
              const desl = i - meio;

              const entra = 2 + i * 8;
              const nasce = spring({
                frame: frame - entra,
                fps,
                config: { damping: 11, mass: 0.6, stiffness: 180 },
              });
              const entradaY = interpolate(nasce, [0, 1], [280, 0]);
              const entradaS = interpolate(nasce, [0, 1], [0.6, 1]);
              const entradaOp = interpolate(frame - entra, [0, 5], [0, 1], clamp);

              const velBlur = interpolate(frame - entra, [0, 9], [8, 0], clamp);

              const p = interpolate(frame - f.at, [0, FLIP_F], [0, 1], { ...clamp, easing: SNAP });
              const rotY = p * 180;
              const flipBlur = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI) * 5;

              const blur = velBlur + flipBlur + sug * 4;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    width: 470,
                    height: 300,
                    marginLeft: -235,
                    marginTop: -150,

                    perspective: "1100px",
                    transform: `translate(${desl * 520}px, ${Math.abs(desl) * 40 + entradaY + sug * 80}px)
                                rotate(${desl * 8}deg) scale(${entradaS * (1 - 0.4 * sug)})`,
                    opacity: entradaOp * sugOp,
                    filter: blur > 0.4 ? `blur(${blur}px)` : undefined,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      transformStyle: "preserve-3d",
                      transform: `rotateY(${rotY}deg)`,
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        borderRadius: 18,
                        border: `3px solid ${KIN.red}`,
                        background: KIN.bg,
                        boxShadow: `0 0 34px ${KIN.red}55, inset 0 0 26px ${KIN.red}12`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "0 38px",
                        textAlign: "center",
                        color: KIN.paper,
                        fontWeight: 800,
                        fontSize: 46,
                        lineHeight: 1.12,
                        letterSpacing: 0.4,
                        textShadow: "0 0 3px #000, 0 6px 22px rgba(0,0,0,0.9)",
                      }}
                    >
                      {f.frente}
                    </div>
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                        borderRadius: 18,
                        background: KIN.red,
                        boxShadow: `0 0 46px ${KIN.red}88, 0 22px 50px rgba(0,0,0,0.6)`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "0 38px",
                        textAlign: "center",
                        color: "#fff",
                        fontWeight: 800,
                        fontSize: 42,
                        lineHeight: 1.14,
                        textShadow: "0 3px 16px rgba(0,0,0,0.45)",
                      }}
                    >
                      {f.verso}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {stampOp <= 0.01 ? null : (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) scale(${stampScale}) rotate(-2.5deg)`,
                opacity: stampOp,
                border: `5px solid ${carimboColor}`,
                borderRadius: 10,
                padding: "22px 44px",
                background: `${carimboColor}14`,
                color: carimboColor,
                fontWeight: 800,
                fontSize: carimboSize,
                letterSpacing: 1.5,
                whiteSpace: "nowrap",
                boxShadow: `0 0 60px ${carimboColor}66, inset 0 0 30px ${carimboColor}22`,
                textShadow: `0 0 4px #000, 0 0 30px ${carimboColor}88`,
              }}
            >
              {carimbo}
            </div>
          )}

          <div style={{ position: "absolute", left: "50%", top: "50%" }}>
            <Ricochet
              frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[carimboColor, "#fff"]} spread={210} count={16}
            />
          </div>
        </AbsoluteFill>
      </Panel3D>

      <Flash opacity={flash} color={carimboColor} at={atTop ? "23% 32%" : "50% 50%"} />
    </AbsoluteFill>
  );
};

export const precoDoErroDefaults: Props = {
  fichas: precoDoErroSchema.shape.fichas.parse(undefined),
  carimbo: "É ISSO QUE VOCÊ VENDE",
  carimboColor: KIN.green,
  impactFrame: 86,
  durF: 105,
  anchor: "center",
};
