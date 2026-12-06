import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, fit, Flash, KIN, OUT, PISO, Ricochet, SUCK, useImpact, Vignette, Scrim } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const contagemTriplaSchema = z.object({
  n1: z.number(),
  r1: z.string(),
  n2: z.number(),
  r2: z.string(),
  n3: z.number(),
  r3: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "bottomLeft"]),
  scale: z.number(),
});
type Props = z.infer<typeof contagemTriplaSchema>;

const ZONA = 560;
const NUMCOL = 112;
const GAP = 24;

export const MotionContagemTripla: React.FC<Props> = ({
  n1, r1, n2, r2, n3, r3, impactFrame, durF, color, transparent, anchor, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canto = anchor === "bottomLeft";

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: canto ? 1.5 : 3.0,
    pulse: 0.1,
    flashDur: 7,
  });

  const s3 = 1;
  const s2 = 4;
  const s1 = 7;

  const v2 = Math.round(countUp(frame, s2, 21, n2));
  const v1 = Math.round(countUp(frame, s1, 20, n1));

  const maxChars = Math.max(r1.length, r2.length, r3.length);
  const labelSize = fit(maxChars, ZONA - NUMCOL - GAP, PISO, 38, 0.62);
  const maxDig = Math.max(String(n1).length, String(n2).length, String(n3).length);
  const numSize = fit(maxDig, NUMCOL, 48, 72, 0.62);

  const linha = (start: number) => {
    const p = interpolate(frame - start, [0, 8], [0, 1], { ...clamp, easing: OUT });
    const dx = interpolate(p, [0, 1], [-40, 0]);
    return {
      op: interpolate(frame - start, [0, 3], [0, 1], clamp),
      dx,
      blur: Math.abs(dx) * 0.1,
    };
  };
  const L1 = linha(s1);
  const L2 = linha(s2);

  const pS = interpolate(frame - s3, [0, 6], [0, 1], { ...clamp, easing: SUCK });
  const s3Scale = interpolate(pS, [0, 1], [1.55, 1]);
  const s3Blur = interpolate(pS, [0, 0.45, 1], [6, 1.2, 0], clamp);
  const s3Op = interpolate(frame - s3, [0, 3], [0, 1], clamp);
  const s3Squash = interpolate(frame - s3 - 6, [0, 3, 8], [1, 0.93, 1], clamp);

  const rStart = Math.max(20, impactFrame - 10);
  const regua = interpolate(frame - rStart, [0, 10], [0, 1], { ...clamp, easing: SUCK });

  const op = interpolate(frame, [0, 3, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const halo = transparent
    ? "0 0 3px #000, 0 0 10px rgba(0,0,0,0.92), 0 6px 18px rgba(0,0,0,0.95)"
    : "0 6px 22px rgba(0,0,0,0.8)";

  const numStyle: React.CSSProperties = {
    width: NUMCOL,
    textAlign: "right",
    fontFamily: SANS,
    fontWeight: 800,
    fontSize: numSize,
    lineHeight: 1,
    letterSpacing: -2,
    fontVariantNumeric: "tabular-nums",
    textShadow: halo,
    whiteSpace: "nowrap",
  };
  const labStyle: React.CSSProperties = {
    fontFamily: SANS,
    fontWeight: 600,
    fontSize: labelSize,
    lineHeight: 1,
    letterSpacing: 1.6,
    color: "#EDEDF2",
    textTransform: "uppercase",
    textShadow: halo,
    whiteSpace: "nowrap",
  };

  const Par: React.FC<{
    v: React.ReactNode; r: string; c: string; op: number;
    tr: string; blur: number; ric?: boolean;
  }> = ({ v, r, c, op: o, tr, blur, ric }) => (
    <div style={{
      display: "flex", alignItems: "baseline", gap: GAP,
      opacity: o, transform: tr, filter: blur > 0.15 ? `blur(${blur}px)` : undefined,
    }}>
      <div style={{ ...numStyle, color: c, position: "relative" }}>
        <span style={{
          display: "inline-block",
          transform: `scale(${1 + pulse})`, transformOrigin: "right bottom",
        }}>{v}</span>
        {ric && (
          <div style={{ position: "absolute", left: "72%", top: "56%" }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[c, color]} count={7} spread={68} />
          </div>
        )}
      </div>
      <div style={labStyle}>{r}</div>
    </div>
  );

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg,
      overflow: "hidden",
      justifyContent: canto ? "flex-end" : "center",
      alignItems: canto ? "flex-start" : "center",
      padding: canto ? "0 0 70px 60px" : 0,
    }}>
      {transparent
        ? canto && (
            <>
              <Scrim cx={14} cy={82} rx={20} ry={23} intensity={0.88} />
              <Scrim cx={14} cy={82} rx={13} ry={16} intensity={0.7} />
            </>
          )
        : <Vignette color={color} />}

      <div style={{
        display: "flex", flexDirection: "column", gap: 18,
        opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale * (canto ? 1 : 1.7)})`,
        transformOrigin: canto ? "left bottom" : "center",
      }}>
        <Par v={v1} r={r1} c={color} op={L1.op} blur={L1.blur}
          tr={`translateX(${L1.dx}px)`} />
        <Par v={v2} r={r2} c={color} op={L2.op} blur={L2.blur}
          tr={`translateX(${L2.dx}px)`} />

        <div style={{
          height: 3, borderRadius: 2, marginTop: -4, marginBottom: -4,
          width: `${regua * 100}%`,
          background: `linear-gradient(90deg, ${color}, ${color}22)`,
          boxShadow: `0 0 12px ${color}88`,
        }} />

        <Par v={n3} r={r3} c={KIN.cyan} op={s3Op} blur={s3Blur} ric
          tr={`scale(${s3Scale}, ${s3Scale * s3Squash})`} />
      </div>

      <Flash opacity={flash * (canto ? 0.5 : 1)} color={color} at={canto ? "14% 81%" : "50% 50%"} />
    </AbsoluteFill>
  );
};

export const contagemTriplaDefaults: Props = {
  n1: 10, r1: "perguntas",
  n2: 17, r2: "ferramentas",
  n3: 1, r3: "mensagem",
  impactFrame: 37,
  durF: 56,
  color: KIN.gold,
  transparent: true,
  anchor: "bottomLeft",
  scale: 1,
};
