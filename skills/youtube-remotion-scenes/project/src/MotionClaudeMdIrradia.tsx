import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const irradiaSchema = z.object({
  title: z.string(),
  docLabel: z.string().default("CLAUDE.md"),

  labels: z.array(z.string()).default(["YouTube", "Negócios", "Pessoal", "Finanças", "IA", "Clientes"]),
  impactFrame: z.number().default(62),
  durF: z.number().default(125),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof irradiaSchema>;

export const MotionClaudeMdIrradia: React.FC<Props> = ({ title, docLabel, labels, impactFrame, transparent }) => {
  const LABELS = labels;
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { pulse: 0.12 });
  const CYAN = KIN.cyan, GOLD = KIN.gold;
  const CX = width / 2, CY = height * 0.46, RX = 520, RY = 300;

  const n = LABELS.length;
  const folders = LABELS.map((label, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const x = CX + Math.cos(a) * RX, y = CY + Math.sin(a) * RY;
    const igniteF = 16 + i * 5;
    const beam = interpolate(frame - igniteF, [0, 14], [0, 1], { ...clamp, easing: SUCK });
    const lit = frame >= igniteF + 12;
    return { label, x, y, igniteF, beam, lit };
  });

  const doc = spring({ frame, fps, config: { damping: 13, mass: 0.7, stiffness: 150 } });
  const docScale = interpolate(doc, [0, 1], [0.5, 1]) * (1 + Math.sin(frame / 10) * 0.02) + pulse;
  const docOp = interpolate(doc, [0, 0.4], [0, 1], clamp);
  const unis = interpolate(frame - impactFrame, [0, 4, 18], [0, 1, 0.4], clamp);

  const waves = [0, 6, 12].map((d) => {
    const p = interpolate(frame - impactFrame - d, [0, 26], [0, 1], clamp);
    return { r: p * 620, op: interpolate(p, [0, 0.1, 1], [0, 0.5, 0], clamp) };
  });

  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={CYAN} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "relative", width, height }}>

          <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs><GlowDefs id="ir-glow" std={3} /></defs>
            <g filter="url(#ir-glow)">
              {folders.map((f, i) => {
                const ex = CX + (f.x - CX) * f.beam, ey = CY + (f.y - CY) * f.beam;
                return <line key={i} x1={CX} y1={CY} x2={ex} y2={ey} stroke={CYAN} strokeWidth={f.lit ? 2.4 + unis * 2 : 1.8} opacity={interpolate(f.beam, [0, 0.15], [0, 1], clamp) * (0.45 + (f.lit ? unis * 0.5 : 0))} strokeLinecap="round" strokeDasharray="1 9" />;
              })}
              {waves.map((w, i) => w.op <= 0.01 ? null : <circle key={i} cx={CX} cy={CY} r={w.r} fill="none" stroke={GOLD} strokeWidth={2} opacity={w.op} />)}
            </g>
          </svg>

          {folders.map((f, i) => (
            <div key={i} style={{ position: "absolute", left: f.x, top: f.y, transform: `translate(-50%,-50%) scale(${interpolate(f.beam, [0.3, 1], [0.7, 1], clamp)})`, opacity: interpolate(f.beam, [0.1, 0.4], [0, 1], clamp), textAlign: "center" }}>
              <div style={{ fontSize: 52, filter: `grayscale(${f.lit ? 0 : 0.8})`, textShadow: f.lit ? `0 0 ${12 + unis * 16}px ${GOLD}` : "none" }}>📁</div>
              <div style={{ marginTop: 2, fontFamily: SANS, fontWeight: 700, fontSize: 24, color: f.lit ? "#EAEAF2" : "#7A8090", textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>{f.label}</div>
            </div>
          ))}

          <div style={{ position: "absolute", left: CX, top: CY, transform: `translate(-50%,-50%) scale(${docScale})`, opacity: docOp }}>
            <div style={{ position: "absolute", inset: -50, borderRadius: "50%", background: `radial-gradient(circle, ${CYAN}${Math.round((0.3 + unis * 0.3) * 255).toString(16).padStart(2, "0")}, ${GOLD}16 55%, transparent 72%)`, filter: "blur(8px)" }} />
            <div style={{ position: "relative", width: 150, height: 186, borderRadius: 14, background: `linear-gradient(160deg, #F4F2EC, #DCD9CE)`, boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 ${20 + unis * 30}px ${CYAN}88`, padding: 20, display: "flex", flexDirection: "column", gap: 9 }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 19, color: CYAN }}>{docLabel}</div>
              {[92, 78, 88, 62, 80].map((w, i) => <div key={i} style={{ height: 8, borderRadius: 4, width: `${w}%`, background: "#C9C5B8" }} />)}
              <div style={{ position: "absolute", top: 0, right: 0, width: 30, height: 30, background: "#CFCBBE", clipPath: "polygon(0 0, 100% 100%, 0 100%)", borderTopRightRadius: 14 }} />
            </div>
          </div>

          <div style={{ position: "absolute", left: CX, top: CY }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[CYAN, GOLD]} spread={190} count={14} />
          </div>

          <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: "#fff", textAlign: "center", textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={CYAN} />
    </AbsoluteFill>
  );
};

export const irradiaDefaults: Props = {
  title: "CLAUDE.md — a memória master",
  docLabel: "CLAUDE.md",
  labels: ["YouTube", "Negócios", "Pessoal", "Finanças", "IA", "Clientes"],
  impactFrame: 62,
  durF: 125,
  transparent: false,
};
