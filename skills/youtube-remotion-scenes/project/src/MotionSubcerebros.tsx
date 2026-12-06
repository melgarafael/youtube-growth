import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const subcSchema = z.object({
  title: z.string(),
  labels: z.array(z.string()).default(["YouTube", "Negócios", "Pessoal", "Finanças", "IA"]),
  impactFrame: z.number().default(46),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof subcSchema>;

const MB = [[0,-26],[24,-10],[18,20],[-12,24],[-26,-2],[-8,-10],[8,6]] as const;
const ME = [[0,1],[1,2],[2,3],[3,4],[4,0],[5,6],[5,0],[6,2]] as const;

const MiniBrain: React.FC<{ s: number; c1: string; c2: string; frame: number }> = ({ s, c1, c2, frame }) => (
  <svg width={90 * s} height={90 * s} viewBox="-40 -40 80 80" style={{ overflow: "visible" }}>
    <defs><GlowDefs id={`mb${Math.round(s * 100)}`} std={2.4} /></defs>
    <g filter={`url(#mb${Math.round(s * 100)})`}>
      {ME.map(([a, b], i) => <line key={i} x1={MB[a][0]} y1={MB[a][1]} x2={MB[b][0]} y2={MB[b][1]} stroke={c2} strokeWidth={1.4} opacity={interpolate(Math.sin((frame - i * 5) / 9), [-1, 1], [0.4, 0.75])} />)}
      {MB.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.4} fill={i % 3 === 0 ? c1 : c2} opacity={0.9} />)}
    </g>
  </svg>
);

export const MotionSubcerebros: React.FC<Props> = ({ title, labels, impactFrame, transparent }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { pulse: 0.16 });
  const GOLD = KIN.gold, CYAN = KIN.cyan;
  const CX = width / 2, CY = height * 0.44, RX = 520, RY = 290;

  const n = labels.length;
  const subs = labels.map((label, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const tx = CX + Math.cos(a) * RX, ty = CY + Math.sin(a) * RY;

    const fly = spring({ frame: frame - (impactFrame - 20) - i * 3, fps, config: { damping: 13, mass: 0.6, stiffness: 130 } });
    const t = interpolate(fly, [0, 1], [0, 1], clamp);
    const x = CX + (tx - CX) * t, y = CY + (ty - CY) * t;
    return { label, x, y, t, tx, ty };
  });

  const master = spring({ frame, fps, config: { damping: 13, mass: 0.7, stiffness: 150 } });
  const masterScale = interpolate(master, [0, 1], [0.5, 1]) * (1 + Math.sin(frame / 10) * 0.02) + pulse;
  const masterOp = interpolate(master, [0, 0.4], [0, 1], clamp);
  const titleIn = interpolate(frame - impactFrame - 6, [0, 12], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={CYAN} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "relative", width, height }}>

          <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs><GlowDefs id="sc-glow" std={3} /></defs>
            <g filter="url(#sc-glow)">
              {subs.map((s, i) => s.t <= 0.05 ? null : (
                <line key={i} x1={CX} y1={CY} x2={s.x} y2={s.y} stroke={CYAN} strokeWidth={2} opacity={0.3 + s.t * 0.4} strokeLinecap="round" strokeDasharray="1 8" />
              ))}
            </g>
          </svg>

          {subs.map((s, i) => s.t <= 0.02 ? null : (
            <div key={i} style={{ position: "absolute", left: s.x, top: s.y, transform: `translate(-50%,-50%) scale(${0.5 + s.t * 0.5})`, opacity: interpolate(s.t, [0, 0.3], [0, 1], clamp), textAlign: "center" }}>
              <MiniBrain s={1} c1={GOLD} c2={CYAN} frame={frame} />
              <div style={{ marginTop: -6, fontFamily: SANS, fontWeight: 700, fontSize: 25, color: "#EAEAF2", textShadow: "0 2px 8px rgba(0,0,0,0.8)", whiteSpace: "nowrap" }}>{s.label}</div>
            </div>
          ))}

          <div style={{ position: "absolute", left: CX, top: CY, transform: `translate(-50%,-50%) scale(${masterScale})`, opacity: masterOp }}>
            <div style={{ position: "absolute", inset: -46, borderRadius: "50%", background: `radial-gradient(circle, ${GOLD}44, ${CYAN}18 55%, transparent 72%)`, filter: "blur(8px)" }} />
            <MiniBrain s={2} c1={GOLD} c2={CYAN} frame={frame} />
            <div style={{ marginTop: -4, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 27, color: GOLD, textShadow: `0 0 12px ${GOLD}88` }}>MASTER</div>
          </div>

          <div style={{ position: "absolute", left: CX, top: CY }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[GOLD, CYAN]} spread={170} count={14} />
          </div>

          <div style={{ position: "absolute", left: 0, right: 0, bottom: 66, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: "#fff", textAlign: "center", textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={GOLD} />
    </AbsoluteFill>
  );
};

export const subcDefaults: Props = {
  title: "Um cérebro, vários subcérebros",
  labels: ["YouTube", "Negócios", "Pessoal", "Finanças", "IA"],
  impactFrame: 46,
  transparent: false,
};
