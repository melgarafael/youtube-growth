import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const cemiterioSchema = z.object({
  title: z.string().default("CEMITÉRIO DE DADOS"),
  highlight: z.string().default("CEMITÉRIO"),
  fields: z.array(z.string()).default(["nome", "telefone", "e-mail"]),
  tombs: z.number().default(7),
  impactFrame: z.number().default(30),
  color: z.string().default(KIN.red),
  durF: z.number().default(84),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof cemiterioSchema>;

const split = (p: string, h: string) => {
  if (!h) return [p, "", ""] as const;
  const i = p.toLowerCase().indexOf(h.toLowerCase());
  return i < 0 ? ([p, "", ""] as const)
    : ([p.slice(0, i), p.slice(i, i + h.length), p.slice(i + h.length)] as const);
};

export const MotionCemiterio: React.FC<Props> = ({
  title, highlight, fields, tombs, impactFrame, color, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.4, pulse: 0,
  });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const landFrame = Math.max(10, impactFrame - 4);
  const peca = Array.from({ length: tombs }, (_, i) => {
    const delay = i * 3;
    const t = interpolate(frame - delay, [0, landFrame], [0, 1], { ...clamp, easing: SUCK });
    const bounce = spring({
      frame: frame - delay - landFrame, fps,
      config: { damping: 11, mass: 0.5, stiffness: 220 },
    });

    const fall = atTop ? 150 : 360;
    const y = interpolate(t, [0, 1], [-fall - (i % 3) * (atTop ? 40 : 90), 0]);

    const vel = interpolate(frame - delay, [landFrame - 14, landFrame - 2], [1, 0], clamp);
    const blur = vel * 7;

    const morte = interpolate(t, [0.45, 1], [0, 1], clamp);
    const tilt = interpolate(bounce, [0, 1], [interpolate(t, [0, 1], [(i % 2 ? 9 : -9), 0]), 0]);
    const squash = 1 + interpolate(bounce, [0, 0.4, 1], [0, -0.06, 0], { extrapolateLeft: "clamp" });
    return { y, blur, morte, tilt, squash, t };
  });

  const W = atTop ? 78 : 128;
  const H = atTop ? 108 : 176;
  const GAP = atTop ? 14 : 24;

  const fontSize = atTop ? 50 : 86;
  const halo = transparent
    ? "0 0 2px #000, 0 0 5px #000, 0 0 14px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.95)"
    : "0 6px 24px rgba(0,0,0,0.85)";
  const paint = interpolate(frame - impactFrame, [3, 15], [0, 1], { ...clamp, easing: OUT });
  const [before, hit, after] = split(title, highlight);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 64 : 0, paddingLeft: atTop ? 88 : 0,
      }}
    >
      {!transparent && <Vignette color={color} />}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px)`,
          transformOrigin: atTop ? "top left" : "center",
          opacity: op, display: "flex",

          flexDirection: atTop ? "column-reverse" : "column",
          alignItems: atTop ? "flex-start" : "center", gap: atTop ? 18 : 34,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", gap: GAP, position: "relative" }}>
          {peca.map((p, i) => (
            <div
              key={i}
              style={{
                width: W, height: H,
                transform: `translateY(${p.y}px) rotate(${p.tilt}deg) scaleY(${p.squash})`,
                transformOrigin: "bottom center",
                filter: p.blur > 0.4 ? `blur(${p.blur}px)` : undefined,

                background: `linear-gradient(180deg,
                  ${p.morte > 0.5 ? "#3A4150" : KIN.paper} 0%,
                  ${p.morte > 0.5 ? "#2B313C" : "#E8E4DA"} 100%)`,
                borderRadius: `${interpolate(p.morte, [0, 1], [8, W / 2], clamp)}px ${interpolate(p.morte, [0, 1], [8, W / 2], clamp)}px 6px 6px`,
                boxShadow: `0 ${interpolate(p.morte, [0, 1], [4, 14], clamp)}px ${interpolate(p.morte, [0, 1], [10, 26], clamp)}px rgba(0,0,0,0.55)`,
                display: "flex", flexDirection: "column", justifyContent: "center",
                gap: atTop ? 5 : 9, padding: atTop ? "0 12px" : "0 18px",
              }}
            >
              {fields.map((f, k) => (
                <div
                  key={k}
                  style={{
                    height: atTop ? 5 : 8, borderRadius: 3,
                    width: `${[92, 74, 84][k % 3]}%`,
                    background: p.morte > 0.5 ? "#4B5364" : "#B9B5A8",
                    opacity: interpolate(p.morte, [0.4, 1], [1, 0.35], clamp),
                  }}
                  title={f}
                />
              ))}
              <div
                style={{
                  position: "absolute", left: "50%", top: atTop ? 16 : 26,
                  transform: "translateX(-50%)",
                  opacity: interpolate(p.morte, [0.65, 1], [0, 0.5], clamp),
                  color: "#6B7484", fontFamily: SANS, fontWeight: 800,
                  fontSize: atTop ? 15 : 24, lineHeight: 1,
                }}
              >
                ✝
              </div>
            </div>
          ))}
          <div
            style={{
              position: "absolute", left: -30, right: -30, bottom: -8, height: 3, borderRadius: 2,
              background: `linear-gradient(90deg, transparent, ${KIN.grid}, transparent)`,
              opacity: 0.9,
            }}
          />
        </div>

        <div
          style={{
            position: "relative", fontFamily: SANS, fontWeight: 800, fontSize, lineHeight: 1.06,
            color: "#fff", textAlign: atTop ? "left" : "center", maxWidth: atTop ? 900 : 1400,
            textShadow: halo,
          }}
        >
          {before}
          <span style={{ position: "relative", display: "inline-block", whiteSpace: "pre-wrap",
            margin: "0 6px" }}>
            <span style={{ position: "relative", zIndex: 0, color: "#fff" }}>{hit}</span>
            <span style={{ position: "absolute", left: -6, top: "-0.05em", bottom: "10%", background: color,
              width: `calc(${paint * 100}% + 12px)`, borderRadius: 4, transform: "rotate(-0.6deg)",
              opacity: 0.95, zIndex: 1 }} />
            <span style={{ position: "absolute", left: 0, top: 0, width: `${paint * 100}%`,
              overflow: "hidden", zIndex: 2, color: "#0B0D12", whiteSpace: "pre", textShadow: "none" }}>
              {hit}
            </span>
          </span>
          {after}
        </div>
      </div>

      <div style={{ position: "absolute", left: "50%", top: atTop ? "34%" : "48%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={["#6B7484", "#98A0AE"]} spread={atTop ? 90 : 170} count={12} />
      </div>
      <Flash opacity={flash * 0.8} color={color} at="50% 46%" />
    </AbsoluteFill>
  );
};

export const cemiterioDefaults: Props = {
  title: "CEMITÉRIO DE DADOS",
  highlight: "CEMITÉRIO",
  fields: ["nome", "telefone", "e-mail"],
  tombs: 7,
  impactFrame: 30,
  color: KIN.red,
  durF: 84,
  anchor: "center",
};
