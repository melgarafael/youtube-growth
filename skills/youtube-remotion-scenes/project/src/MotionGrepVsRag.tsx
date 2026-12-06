import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const grepSchema = z.object({
  title: z.string(),
  labelA: z.string().default("GREP"),
  labelB: z.string().default("RAG"),
  impactFrame: z.number().default(50),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof grepSchema>;

export const MotionGrepVsRag: React.FC<Props> = ({ title, labelA, labelB, impactFrame, transparent }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3, pulse: 0 });
  const GREEN = KIN.green, RED = KIN.red;
  const x0 = width * 0.16, x1 = width * 0.84;
  const yG = height * 0.34, yR = height * 0.58;

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const laneOp = interpolate(enter, [0, 0.5], [0, 1], clamp);

  const gT = interpolate(frame, [impactFrame - 16, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const gx = x0 + (x1 - x0) * gT;
  const gArrived = frame >= impactFrame;

  const stations = [0.34, 0.6, 0.85];
  const rT = interpolate(frame - (impactFrame - 16), [0, 70], [0, 1], clamp);

  let rEff = rT;
  stations.forEach((s) => { if (rT > s - 0.06 && rT < s + 0.06) rEff = s; });
  const rx = x0 + (x1 - x0) * rEff;

  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);

  const Lane: React.FC<{ y: number; c: string; label: string }> = ({ y, c, label }) => (
    <>
      <div style={{ position: "absolute", left: x0 - 130, top: y - 20, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: c, textShadow: `0 0 14px ${c}88`, opacity: laneOp }}>{label}</div>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke="#2A3340" strokeWidth={4} strokeLinecap="round" opacity={laneOp} />
      </svg>
    </>
  );

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={GREEN} />}
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "relative", width, height }}>
          <Lane y={yG} c={GREEN} label={labelA} />
          <Lane y={yR} c={RED} label={labelB} />

          <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs><GlowDefs id="gr-glow" std={3} /></defs>
            {stations.map((s, i) => (
              <g key={i}>
                <rect x={x0 + (x1 - x0) * s - 34} y={yR - 52} width={68} height={26} rx={6} fill="#20242D" stroke={RED} strokeWidth={1.4} opacity={laneOp * 0.9} />
                <text x={x0 + (x1 - x0) * s} y={yR - 34} fontFamily="sans-serif" fontWeight={700} fontSize={13} fill="#C9C5B8" textAnchor="middle">{["API", "MOTOR", "PROC"][i]}</text>
              </g>
            ))}
            <g filter="url(#gr-glow)">
              <line x1={x0} y1={yG} x2={gx} y2={yG} stroke={GREEN} strokeWidth={5} strokeLinecap="round" />
              <line x1={x0} y1={yR} x2={rx} y2={yR} stroke={RED} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
              <circle cx={gx} cy={yG} r={12} fill="#fff" stroke={GREEN} strokeWidth={3} />
              <circle cx={rx} cy={yR} r={10} fill={RED} opacity={0.95} />
              <circle cx={x1} cy={yG} r={gArrived ? 20 : 15} fill={gArrived ? GREEN : "none"} stroke={GREEN} strokeWidth={2.5} opacity={gArrived ? 1 : 0.5} />
              <circle cx={x1} cy={yR} r={15} fill="none" stroke={RED} strokeWidth={2.5} opacity={0.5} />
            </g>
          </svg>

          {gArrived && (
            <div style={{ position: "absolute", left: x1, top: yG - 78, transform: `translate(-50%,0) scale(${interpolate(frame - impactFrame, [0, 6], [0.4, 1], clamp)})`, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: GREEN, textShadow: `0 0 16px ${GREEN}`, whiteSpace: "nowrap" }}>INSTANTÂNEO ⚡</div>
          )}

          <div style={{ position: "absolute", left: x1, top: yG }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[GREEN, "#fff"]} spread={130} count={12} />
          </div>

          <div style={{ position: "absolute", left: 0, right: 0, bottom: 66, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: "#fff", textAlign: "center", textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={GREEN} at="84% 34%" />
    </AbsoluteFill>
  );
};

export const grepDefaults: Props = {
  title: "grep acha na hora. RAG arrasta.",
  labelA: "GREP",
  labelB: "RAG",
  impactFrame: 50,
  transparent: false,
};
