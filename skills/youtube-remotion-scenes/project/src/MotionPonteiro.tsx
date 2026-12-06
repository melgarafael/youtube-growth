import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SUCK, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const ponteiroSchema = z.object({
  title: z.string(),
  impactFrame: z.number().default(56),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof ponteiroSchema>;

const BRAIN = [[0,-34],[30,-18],[38,10],[20,34],[-12,36],[-36,14],[-34,-20],[-6,-8],[14,6],[-14,16]] as const;
const BEDGES = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[7,8],[8,9],[9,7],[7,0],[8,2]] as const;

export const MotionPonteiro: React.FC<Props> = ({ title, impactFrame, transparent }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.5, pulse: 0 });
  const GOLD = KIN.gold, CYAN = KIN.cyan;

  const PX = width * 0.28, BX = width * 0.72, MY = height * 0.46;

  const projEnter = spring({ frame, fps, config: { damping: 13, stiffness: 160 } });
  const brainEnter = spring({ frame: frame - 6, fps, config: { damping: 13, stiffness: 150 } });
  const brainIdle = 1 + Math.sin(frame / 10) * 0.02;

  const reach = interpolate(frame - (impactFrame - 14), [0, 16], [0, 1], { ...clamp, easing: SUCK });
  const cravou = frame >= impactFrame;

  const flow = Array.from({ length: 7 }, (_, i) => {
    const p = spring({ frame: frame - impactFrame - 2 - i * 3, fps, config: { damping: 16, mass: 0.6, stiffness: 90 } });
    return { t: interpolate(p, [0, 1], [1, 0], clamp), op: interpolate(p, [0, 0.15, 0.9, 1], [0, 1, 1, 0], clamp) };
  });
  const projLit = interpolate(frame - impactFrame, [4, 24], [0, 1], clamp);
  const projColor = projLit < 0.5 ? "#5A5F68" : GOLD;

  const startX = PX + 90, endX = BX - 74;
  const lineX = startX + (endX - startX) * reach;
  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={GOLD} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "relative", width, height }}>

          <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs><GlowDefs id="pt-glow" std={3} /></defs>
            {reach > 0 && (
              <g filter="url(#pt-glow)">
                <line x1={startX} y1={MY} x2={lineX} y2={MY} stroke={GOLD} strokeWidth={3.5} strokeLinecap="round" opacity={0.9} strokeDasharray="1 10" />
                <path d={`M ${lineX} ${MY} l -16 -9 M ${lineX} ${MY} l -16 9`} stroke={GOLD} strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={reach > 0.1 ? 1 : 0} />
              </g>
            )}
            {cravou && flow.map((f, i) => f.op <= 0.01 ? null : (
              <circle key={i} cx={endX + (startX - endX) * f.t} cy={MY} r={5} fill={CYAN} opacity={f.op} filter="url(#pt-glow)" />
            ))}
          </svg>

          <div style={{ position: "absolute", left: PX, top: MY, transform: `translate(-50%,-50%) scale(${interpolate(projEnter, [0, 1], [0.6, 1], clamp)})`, opacity: interpolate(projEnter, [0, 0.4], [0, 1], clamp) }}>
            <div style={{ width: 150, height: 118, borderRadius: 14, background: "#12151C", border: `2.5px solid ${projColor}`, boxShadow: `0 0 ${8 + projLit * 30}px ${projColor}${projLit > 0.5 ? "88" : "33"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
              <div style={{ fontSize: 40, filter: `grayscale(${1 - projLit})` }}>📁</div>
              {[70, 50].map((w, i) => <div key={i} style={{ width: w, height: 6, borderRadius: 3, background: projColor, opacity: 0.4 + projLit * 0.5 }} />)}
            </div>
            <div style={{ marginTop: 14, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#EAEAF2" }}>PROJETO NOVO</div>
          </div>

          <div style={{ position: "absolute", left: BX, top: MY, transform: `translate(-50%,-50%) scale(${interpolate(brainEnter, [0, 1], [0.5, 1], clamp) * brainIdle})`, opacity: interpolate(brainEnter, [0, 0.4], [0, 1], clamp) }}>
            <div style={{ position: "absolute", inset: -50, borderRadius: "50%", background: `radial-gradient(circle, ${GOLD}33, ${CYAN}12 55%, transparent 72%)`, filter: "blur(8px)" }} />
            <svg width="220" height="220" viewBox="-60 -60 120 120" style={{ overflow: "visible" }}>
              <defs><GlowDefs id="pt-brain" std={3} /></defs>
              <g filter="url(#pt-brain)">
                {BEDGES.map(([a, b], i) => <line key={i} x1={BRAIN[a][0]} y1={BRAIN[a][1]} x2={BRAIN[b][0]} y2={BRAIN[b][1]} stroke={CYAN} strokeWidth={1.6} opacity={interpolate(Math.sin((frame - i * 5) / 10), [-1, 1], [0.35, 0.7])} />)}
                <circle cx={0} cy={0} r={52} fill="none" stroke={GOLD} strokeWidth={1.5} opacity={0.35} />
                {BRAIN.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4.5} fill={i % 3 === 0 ? GOLD : CYAN} opacity={interpolate(Math.sin((frame - i * 6) / 8), [-1, 1], [0.6, 1])} />)}
              </g>
            </svg>
            <div style={{ marginTop: 4, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 26, color: GOLD, textShadow: `0 0 12px ${GOLD}88` }}>CÉREBRO MASTER</div>
          </div>

          <div style={{ position: "absolute", left: endX, top: MY }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[GOLD, CYAN]} spread={120} count={10} />
          </div>

          <div style={{ position: "absolute", left: 0, right: 0, bottom: 80, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff", textAlign: "center", textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={GOLD} />
    </AbsoluteFill>
  );
};

export const ponteiroDefaults: Props = {
  title: "A regra do ponteiro",
  impactFrame: 56,
  transparent: false,
};
