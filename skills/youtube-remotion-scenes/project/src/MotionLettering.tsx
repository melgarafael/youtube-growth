import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const letterSchema = z.object({
  title: z.string(),
  highlight: z.string().default(""),
  impactFrame: z.number().default(16),
  color: z.string().default(KIN.gold),
  durF: z.number().default(90),
  size: z.number().optional(),
  transparent: z.boolean().optional(),

  padTop: z.number().optional(),

  scrim: z.number().optional(),

  padLeft: z.number().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof letterSchema>;

const split = (p: string, h: string) => {
  if (!h) return [p, "", ""] as const;
  const i = p.toLowerCase().indexOf(h.toLowerCase());
  return i < 0 ? [p, "", ""] as const : [p.slice(0, i), p.slice(i, i + h.length), p.slice(i + h.length)] as const;
};

export const MotionLettering: React.FC<Props> = ({ title, highlight, impactFrame, color, durF, size, transparent, padTop, scrim, padLeft, anchor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: atTop ? 1.5 : 3.2, pulse: 0 });

  const entrada = spring({ frame: frame - 2, fps, config: { damping: 12, mass: 0.5, stiffness: 190 } });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [1, 9, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);
  const baseScale = interpolate(entrada, [0, 0.6, 1], [0.82, 1.05, 1], clamp);

  const punch = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 240 } }),
    [0, 0.45, 1], [0, 0.07, 0], { extrapolateLeft: "clamp" });
  const scale = baseScale + punch;

  const paint = interpolate(frame - impactFrame, [4, 16], [0, 1], { ...clamp, easing: OUT });
  const [before, hit, after] = split(title, highlight);

  const fontSize = size ?? (atTop ? 54 : 82);
  const halo = transparent
    ? "0 0 2px #000, 0 0 5px #000, 0 0 14px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.95)"
    : "0 6px 24px rgba(0,0,0,0.85)";

  const TOPO_ATTOP = padTop ?? 104;

  const PADL = padLeft ?? 90;

  const MAXW = atTop ? Math.min(900, 1920 - PADL - 90) : 1400;
  const inkW = Math.min(MAXW, title.length * 0.62 * fontSize);
  const inkH = Math.max(1, Math.ceil((title.length * 0.62 * fontSize) / MAXW)) * fontSize * 1.12;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? TOPO_ATTOP : 0, paddingLeft: atTop ? PADL : 0 }}>
      {!transparent && <Vignette color={color} />}
      {atTop && scrim ? (
        <Scrim cx={((PADL + inkW / 2) / 1920) * 100} cy={((TOPO_ATTOP + inkH / 2) / 1080) * 100}
          rx={(inkW / 1920) * 100} ry={(inkH / 1080) * 100} intensity={scrim * op} />
      ) : null}
      <div style={{ transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale})`, transformOrigin: atTop ? "top left" : "center", opacity: op }}>
        <div style={{ position: "relative", fontFamily: SANS, fontWeight: 800, fontSize, lineHeight: 1.08,
          color: "#fff", textAlign: atTop ? "left" : "center", maxWidth: MAXW,
          textShadow: halo, whiteSpace: "pre-wrap" }}>
          {before}
          <span style={{ position: "relative", display: "inline-block", whiteSpace: "pre-wrap",
            margin: "0 0.06em" }}>
            <span style={{ position: "relative", zIndex: 0, color: "#fff" }}>{hit}</span>
            <span style={{ position: "absolute", left: "-0.06em", top: "-0.05em", bottom: "10%", background: color,
              width: `calc(${paint * 100}% + 0.12em)`, borderRadius: 4, transform: "rotate(-0.6deg)", opacity: 0.95, zIndex: 1 }} />
            <span style={{ position: "absolute", left: 0, top: 0, width: `${paint * 100}%`,
              overflow: "hidden", zIndex: 2, color: "#0B0D12", whiteSpace: "pre", textShadow: "none" }}>{hit}</span>
          </span>
          {after}
        </div>
      </div>
      {!atTop && <div style={{ position: "absolute", left: "50%", top: "50%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]} spread={140} count={10} />
      </div>}
      <Flash opacity={flash} color={color} />
    </AbsoluteFill>
  );
};

export const letterDefaults: Props = {
  title: "não é a ferramenta, é o MÉTODO",
  highlight: "MÉTODO",
  impactFrame: 16,
  color: KIN.gold,
  durF: 90,
  anchor: "center",
};
