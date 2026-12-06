import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, PISO, Ricochet, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const despencaSchema = z.object({
  de: z.number().default(80000),
  para: z.number().default(1),
  prefix: z.string().default("US$ "),

  prefixPara: z.string(),

  caption: z.string().default("o carro que a IA vendeu"),

  selo: z.string().default(""),
  impactFrame: z.number().default(70),
  durF: z.number().default(140),
  color: z.string().default(KIN.red),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof despencaSchema>;

const brl = (n: number) => Math.round(n).toLocaleString("pt-BR");

export const MotionPrecoDespenca: React.FC<Props> = ({
  de, para, prefix, prefixPara, caption, selo, impactFrame, durF, color, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 2.2 : 4.4, pulse: 0,
  });

  const pPara = prefixPara || prefix;
  const S = atTop ? 0.62 : 1;

  const fsz = (b: number) => Math.max(b * S, PISO);

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const entrada = interpolate(spring({ frame: frame - 2, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } }),
    [0, 1], [0, 1], clamp);

  const T0 = 14;
  const dur = Math.max(1, impactFrame - T0);

  const seloAt = T0 + 10;
  const t = interpolate(frame, [T0, impactFrame], [0, 1], clamp);
  const q = t * t;
  const valor = de + (para - de) * q;
  const pousou = frame >= impactFrame;

  const quedaPx = q * 84 * S;
  const quique = pousou
    ? interpolate(spring({ frame: frame - impactFrame, fps, config: { damping: 7, mass: 0.5, stiffness: 260 } }),
        [0, 0.4, 1], [0, -16 * S, 0], { extrapolateLeft: "clamp" })
    : 0;
  const squash = pousou
    ? interpolate(frame - impactFrame, [0, 3, 10], [1.14, 0.97, 1], clamp)
    : 1;

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 66 : 0, paddingLeft: atTop ? 84 : 0,
    }}>
      {!transparent && <Vignette color={color} />}
      <div style={{
        position: "relative", textAlign: atTop ? "left" : "center",
        transform: `translate(${shakeX}px, ${shakeY + quedaPx + quique}px)`,
        opacity: op * entrada,
      }}>
        <div style={{
          fontFamily: SANS, fontWeight: 800, fontSize: fsz(34), color: KIN.ink,
          textDecoration: "line-through", textDecorationThickness: 3 * S,
          opacity: interpolate(frame, [T0, T0 + 14], [0, 0.75], clamp),
          textShadow: "0 0 3px #000, 0 3px 12px rgba(0,0,0,0.9)", marginBottom: 6 * S,
        }}>{prefix}{brl(de)}</div>

        <div style={{
          fontFamily: SANS, fontWeight: 800, fontSize: 132 * S, lineHeight: 1,
          color: "#fff", letterSpacing: -2 * S,
          transform: `scaleY(${squash}) scaleX(${2 - squash})`, transformOrigin: "center bottom",
          textShadow: `0 0 4px #000, 0 ${6 * S}px ${26 * S}px rgba(0,0,0,0.92), 0 0 ${34 * S}px ${color}55`,
        }}>{pPara}{brl(valor)}</div>

        <div style={{
          height: 5 * S, borderRadius: 3 * S, background: color,
          width: interpolate(frame, [T0, impactFrame], [0.35, 1], clamp) * (atTop ? 480 : 760) * S,
          marginTop: 14 * S, marginLeft: atTop ? 0 : "auto", marginRight: atTop ? 0 : "auto",
          boxShadow: `0 0 ${18 * S}px ${color}`,
          opacity: interpolate(frame, [T0, T0 + 8], [0, 0.9], clamp),
        }} />

        {caption ? (
          <div style={{
            fontFamily: SANS, fontWeight: 600, fontSize: fsz(30), color: "#fff", marginTop: 16 * S,
            opacity: interpolate(frame, [T0 + 2, T0 + 12], [0, 0.92], clamp),
            textShadow: "0 0 3px #000, 0 3px 14px rgba(0,0,0,0.92)",
          }}>{caption}</div>
        ) : null}

        {selo ? (
          <div style={{
            display: "inline-block", marginTop: 16 * S,
            transform: `scale(${interpolate(spring({ frame: frame - seloAt, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } }), [0, 0.55, 1], [1.7, 0.96, 1], clamp)}) rotate(-2deg)`,
            opacity: interpolate(frame - seloAt, [0, 4], [0, 1], clamp),
            fontFamily: SANS, fontWeight: 800, fontSize: fsz(22), color: "#fff",
            background: color, padding: `${6 * S}px ${14 * S}px`, borderRadius: 4 * S,
            letterSpacing: 2 * S, boxShadow: `0 ${6 * S}px ${20 * S}px rgba(0,0,0,0.7)`,
          }}>{selo}</div>
        ) : null}

        <div style={{ position: "absolute", left: atTop ? 180 * S : "50%", top: "58%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]}
            spread={atTop ? 150 : 260} count={16} />
        </div>
      </div>
      <Flash opacity={flash} color={color} at={atTop ? "32% 30%" : "50% 52%"} />
    </AbsoluteFill>
  );
};

export const despencaDefaults: Props = {
  de: 80000,
  para: 1,
  prefix: "US$ ",
  prefixPara: "",
  caption: "o carro que a IA vendeu",
  selo: "",
  impactFrame: 70,
  durF: 140,
  color: KIN.red,
  anchor: "center",
};
