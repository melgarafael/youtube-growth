import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Dust3D, Floor3D, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const rodaCarroSchema = z.object({
  mode: z.enum(["roda", "sistema"]).default("roda"),
  impactFrame: z.number().default(34),

  kmh: z.number().default(112),

  pecas: z.array(z.string()).default(["CONTROLE", "POTÊNCIA", "FREIO"]),
  label: z.string().default(""),
  durF: z.number().default(96),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof rodaCarroSchema>;

const CORPO = [
  { id: "asaF",     x: -470, y: 132, w: 190, h: 26, rotZ: 0,  slot: -1 },
  { id: "bico",     x: -336, y: 74,  w: 280, h: 46, rotZ: -3, slot: -1 },
  { id: "dianteira",x: -150, y: 78,  w: 210, h: 66, rotZ: 0,  slot: 2 },
  { id: "cockpit",  x: 6,    y: 24,  w: 214, h: 96, rotZ: 0,  slot: 0 },
  { id: "motor",    x: 186,  y: 58,  w: 236, h: 78, rotZ: 0,  slot: 1 },
  { id: "asaT",     x: 386,  y: -46, w: 210, h: 32, rotZ: 3,  slot: -1 },
  { id: "endplate", x: 476,  y: -4,  w: 28,  h: 96, rotZ: 0,  slot: -1 },
] as const;
const RODA_DIANTEIRA = { x: -286, y: 112 };
const RODA_TRASEIRA = { x: 292, y: 112 };
const R_RODA = 86;

export const MotionRodaCarro: React.FC<Props> = ({
  mode, impactFrame, kmh, pecas, label, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sistema = mode === "sistema";
  const accent = sistema ? KIN.green : KIN.gold;
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: sistema ? 3.4 : 4.6,
    pulse: 0,
  });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const persp = sistema ? 680 : 760;
  const camRotX = interpolate(frame, [0, durF], sistema ? [10, 4] : [6, 16], clamp);
  const camZ = sistema
    ? interpolate(frame, [0, impactFrame, durF], [90, 130, 300], clamp)
    : interpolate(frame, [0, durF], [150, 70], clamp);

  const tRoda = interpolate(frame - (impactFrame - 22), [0, 22], [0, 1], { ...clamp, easing: SUCK });
  const rodaX = interpolate(tRoda, [0, 1], [1180, RODA_TRASEIRA.x]);
  const rodaY = interpolate(tRoda, [0, 1], [-320, RODA_TRASEIRA.y]);
  const rodaSpin = interpolate(tRoda, [0, 1], [-220, 0]);
  const rodaBlur = interpolate(tRoda, [0.1, 0.6, 0.93, 1], [0, 6, 9, 0], clamp);
  const rodaScale = interpolate(tRoda, [0, 0.82, 1], [1.85, 1.12, 1], { ...clamp, easing: SNAP });

  const cede = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 1.1, stiffness: 130 } }),
    [0, 1], [0, sistema ? 0 : 40], { extrapolateLeft: "clamp" },
  );

  const afunda = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 1, stiffness: 120 } }),
    [0, 1], [0, sistema ? 0 : 3.4], { extrapolateLeft: "clamp" },
  );

  const dispara = sistema
    ? interpolate(frame - impactFrame, [0, 26], [0, -520], { ...clamp, easing: SUCK })
    : 0;
  const disparaBlur = sistema
    ? interpolate(frame - impactFrame, [0, 6, 26], [0, 7, 1.2], clamp)
    : 0;

  const vBase = sistema ? 96 : 284;
  const vAlvo = sistema ? kmh : Math.round(kmh * 0.58);
  const vNow = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 14, mass: 0.9, stiffness: 90 } }),
    [0, 1], [vBase, sistema ? kmh : vAlvo], { extrapolateLeft: "clamp" },
  );
  const agulha = interpolate(vNow, [0, 320], [-118, 118], clamp);

  const litDe = (i: number) => {
    if (!sistema) return 0;
    const born = 8 + i * 5;
    const wave = interpolate(frame - born, [0, 12], [0, 1], { ...clamp, easing: SUCK });
    const uni = interpolate(
      spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 210 } }),
      [0, 0.4, 1], [0, 1, 0.5], { extrapolateLeft: "clamp" },
    );
    return Math.max(wave * 0.5, uni);
  };

  const anchorY = anchor === "top" ? -140 : 0;

  return (
    <AbsoluteFill
      style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}
    >
      {!transparent && <Vignette color={accent} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <Stage3D perspective={persp} rotX={camRotX} z={camZ} originY={anchor === "top" ? 38 : 48}>
          <Floor3D y={280 + anchorY} color={accent} />
          <Dust3D frame={frame} color={accent} count={sistema ? 30 : 16} />

          {Array.from({ length: sistema ? 16 : 10 }, (_, i) => {

            const sy = ((i * 331 + 61) % 620) - 310;
            const sz = ((i * 457 + 97) % 700) - 350;
            const start = sistema ? impactFrame - 2 : impactFrame + 2;
            const ph = ((frame - start) * (sistema ? 0.09 : 0.05) + i * 0.13) % 1;
            const vis = frame > start ? interpolate(ph, [0, 0.12, 0.8, 1], [0, 1, 0.8, 0], clamp) : 0;
            if (vis <= 0.02) return null;
            const len = sistema ? 260 + (i % 4) * 90 : 130 + (i % 3) * 46;

            const px = sistema
              ? interpolate(ph, [0, 1], [-260, 1180])
              : interpolate(ph, [0, 1], [430, 880]);
            const py = sistema ? sy * 0.5 : -60 + ((i * 97) % 150) - 40;
            return (
              <div
                key={`sl${i}`}
                style={{
                  position: "absolute", left: "50%", top: "50%",
                  width: len, height: sistema ? 4 : 7, borderRadius: 3,
                  background: sistema
                    ? `linear-gradient(90deg, transparent, ${KIN.cyan}, transparent)`
                    : `linear-gradient(90deg, ${KIN.red}, transparent)`,
                  boxShadow: `0 0 14px ${sistema ? KIN.cyan : KIN.red}`,
                  opacity: vis * (sistema ? 0.85 : 0.8),
                  transform: `translate3d(${px - len / 2}px, ${py + anchorY}px, ${sz}px)`
                    + (sistema ? "" : ` rotateZ(${-18 + (i % 3) * 12}deg)`),
                }}
              />
            );
          })}

          {CORPO.map((p, i) => {
            const born = 1 + i * 1.6;
            const t = interpolate(frame - born, [0, 11], [0, 1], { ...clamp, easing: SUCK });
            if (t <= 0.001) return null;
            const lit = litDe(i);

            const peso = ((p.x + 430) / 990) * cede;
            return (
              <Plane3D
                key={p.id}
                x={p.x + dispara}
                y={p.y + peso + anchorY}
                z={0}
                rotZ={p.rotZ + afunda * ((p.x + 430) / 990)}
                rotY={interpolate(t, [0, 1], [-26, 0])}
                w={p.w}
                h={p.h}
                depth={26}
                radius={14}

                bg={
                  sistema
                    ? `linear-gradient(150deg, rgba(59,208,122,${0.16 + lit * 0.44}), rgba(11,13,18,0.92))`
                    : "linear-gradient(150deg, #3B4653, #1E2632)"
                }
                border={
                  sistema
                    ? `rgba(59,208,122,${0.5 + lit * 0.5})`
                    : `rgba(206,218,236,0.78)`
                }
                glow={
                  sistema
                    ? (lit > 0.2 ? `rgba(59,208,122,${0.25 + lit * 0.5})` : "rgba(59,208,122,0.22)")
                    : "rgba(150,168,192,0.28)"
                }
                blurOverride={disparaBlur > 0.2 ? disparaBlur : undefined}
                opacity={interpolate(t, [0, 0.2], [0, 1], clamp)}
              >
                {sistema && p.slot >= 0 ? (
                  <div
                    style={{
                      position: "absolute", inset: 0, display: "flex",
                      alignItems: "center", justifyContent: "center",
                      fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: 1.6,
                      color: `rgba(255,255,255,${0.45 + lit * 0.55})`,
                    }}
                  >
                    {pecas[p.slot % pecas.length]}
                  </div>
                ) : null}
              </Plane3D>
            );
          })}

          {[RODA_DIANTEIRA, RODA_TRASEIRA].map((r, i) => {
            const traseira = i === 1;

            const substituida = !sistema && traseira && tRoda > 0.9;
            const t = interpolate(frame - (1 + i * 3), [0, 11], [0, 1], { ...clamp, easing: SUCK });
            if (t <= 0.001 || substituida) return null;
            const gira = frame * (sistema ? -14 : -5);
            return (
              <Plane3D
                key={`r${i}`}
                x={r.x + dispara}
                y={r.y + (traseira ? cede : cede * 0.35) + anchorY}
                z={70}
                rotZ={gira}
                w={R_RODA * 2}
                h={R_RODA * 2}
                depth={54}
                radius={R_RODA}
                bg={`radial-gradient(closest-side, rgba(14,17,23,1) 50%, ${
                  sistema ? "rgba(59,208,122,0.5)" : "rgba(170,182,200,0.55)"
                } 72%, rgba(20,24,31,1) 100%)`}
                border={sistema ? "rgba(59,208,122,0.85)" : "rgba(196,208,224,0.7)"}
                glow={sistema ? "rgba(59,208,122,0.5)" : "rgba(160,176,200,0.3)"}
                blurOverride={disparaBlur > 0.2 ? disparaBlur : undefined}
                opacity={interpolate(t, [0, 0.2], [0, 1], clamp)}
              >
                {Array.from({ length: 5 }, (_, k) => (
                  <div
                    key={k}
                    style={{
                      position: "absolute", left: "50%", top: "50%",
                      width: 5, height: R_RODA * 1.5, marginLeft: -2.5, marginTop: -R_RODA * 0.75,
                      background: sistema ? "rgba(59,208,122,0.6)" : "rgba(200,212,228,0.5)",
                      transform: `rotate(${k * 36}deg)`,
                    }}
                  />
                ))}
              </Plane3D>
            );
          })}

          {!sistema && tRoda > 0.001 && (
            <Plane3D
              x={rodaX}
              y={rodaY + cede + anchorY}
              z={92}
              rotZ={rodaSpin}
              w={R_RODA * 2 * rodaScale}
              h={R_RODA * 2 * rodaScale}
              depth={66}
              radius={R_RODA * rodaScale}
              bg={`radial-gradient(closest-side, rgba(30,22,6,1) 48%, ${KIN.gold} 72%, rgba(120,86,20,1) 100%)`}
              border={KIN.gold}
              glow={`rgba(255,194,75,${interpolate(tRoda, [0.8, 1], [0.2, 0.9], clamp)})`}
              blurOverride={rodaBlur > 0.2 ? rodaBlur : undefined}
              opacity={interpolate(tRoda, [0, 0.1], [0, 1], clamp)}
            >
              {Array.from({ length: 10 }, (_, k) => (
                <div
                  key={k}
                  style={{
                    position: "absolute", left: "50%", top: "50%",
                    width: 7, height: R_RODA * 1.6 * rodaScale,
                    marginLeft: -3.5, marginTop: -R_RODA * 0.8 * rodaScale,
                    background: `linear-gradient(180deg, ${KIN.gold}, rgba(255,194,75,0.35))`,
                    boxShadow: `0 0 10px ${KIN.gold}`,
                    transform: `rotate(${k * 18}deg)`,
                  }}
                />
              ))}
            </Plane3D>
          )}
        </Stage3D>
      </div>

      <div
        style={{
          position: "absolute", right: 116, bottom: anchor === "top" ? 296 : 88,
          width: 400, height: 236,
          opacity: interpolate(frame, [10, 20], [0, 1], clamp),
        }}
      >
        <svg viewBox="0 0 400 236" width={400} height={236}>
          <path d="M 42 204 A 158 158 0 0 1 358 204" fill="none"
            stroke="rgba(255,255,255,0.14)" strokeWidth={18} strokeLinecap="round" />
          <path d="M 42 204 A 158 158 0 0 1 358 204" fill="none"
            stroke={sistema ? KIN.green : KIN.red} strokeWidth={18} strokeLinecap="round"
            strokeDasharray={497}
            strokeDashoffset={497 - interpolate(vNow, [0, 320], [0, 497], clamp)}
            style={{ filter: `drop-shadow(0 0 16px ${sistema ? KIN.green : KIN.red})` }} />
          <line x1={200} y1={204} x2={200} y2={72} stroke="#fff" strokeWidth={7}
            strokeLinecap="round" transform={`rotate(${agulha} 200 204)`}
            style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,0.85))" }} />
          <circle cx={200} cy={204} r={14} fill="#fff" />
        </svg>
        <div
          style={{
            position: "absolute", left: 0, right: 0, bottom: -12, textAlign: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: 74, lineHeight: 1,
            color: sistema ? KIN.green : KIN.red,
            textShadow: "0 4px 22px rgba(0,0,0,0.95)",
          }}
        >
          {Math.round(vNow)}
          <span style={{ fontSize: 30, opacity: 0.85, marginLeft: 7 }}>km/h</span>
        </div>
      </div>

      {label ? (
        <div
          style={{
            position: "absolute", left: 60, right: 560,
            bottom: anchor === "top" ? 250 : 78, textAlign: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: 62, color: "#fff",
            letterSpacing: 1.4, textShadow: "0 6px 26px rgba(0,0,0,0.92)",
            opacity: interpolate(frame, [impactFrame - 4, impactFrame + 6], [0, 1], clamp),
            transform: `scale(${interpolate(
              spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
              [0, 0.45, 1], [0.9, 1.06, 1], { extrapolateLeft: "clamp" },
            )})`,
          }}
        >
          {label}
        </div>
      ) : null}

      <div style={{ position: "absolute", left: sistema ? "44%" : "56%", top: "52%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={sistema ? [KIN.green, KIN.cyan] : [KIN.gold, "#fff"]}
          spread={sistema ? 230 : 180} count={sistema ? 16 : 14} />
      </div>
      <Flash opacity={flash} color={accent} at={sistema ? "44% 50%" : "58% 54%"} />
    </AbsoluteFill>
  );
};

export const rodaCarroDefaults: Props = {
  mode: "roda",
  impactFrame: 34,
  kmh: 112,
  pecas: rodaCarroSchema.shape.pecas.parse(undefined),
  label: "",
  durF: 96,
  anchor: "center",
};

export const calcRodaCarro = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(20, Math.round(props.durF ?? 96)),
});
