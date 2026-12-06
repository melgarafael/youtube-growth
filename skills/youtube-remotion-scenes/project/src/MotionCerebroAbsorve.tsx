import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const BG = "#0B0D12";

export const cerebroSchema = z.object({
  title: z.string(),
  iconCount: z.number().min(5).max(12).default(9),
  impactFrame: z.number().default(58),
  colorPrimary: z.string().default("#FFC24B"),
  colorSecondary: z.string().default("#4DD0E1"),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof cerebroSchema>;

const LOBES = [
  [150, 118, 56], [205, 104, 56], [262, 116, 50],
  [118, 178, 56], [182, 172, 60], [248, 168, 56], [305, 150, 48],
  [158, 232, 52], [226, 234, 56], [290, 218, 48],
  [220, 284, 30],
] as const;

const SYN = [
  [0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [5, 6],
  [3, 7], [4, 8], [5, 9], [7, 8], [8, 9], [8, 10], [4, 10], [1, 9],
] as const;
const CX = 220, CY = 180;

const IconGlyph: React.FC<{ type: string; c2: string }> = ({ type, c2 }) => {
  const P = "#F4F2EC";
  const ink = "#B9B5A8";
  switch (type) {
    case "doc":
      return (<svg viewBox="0 0 40 48"><rect x="4" y="2" width="32" height="44" rx="4" fill={P} />
        <rect x="10" y="12" width="20" height="3" rx="1.5" fill={ink} /><rect x="10" y="20" width="20" height="3" rx="1.5" fill={ink} />
        <rect x="10" y="28" width="14" height="3" rx="1.5" fill={ink} /></svg>);
    case "pdf":
      return (<svg viewBox="0 0 40 48"><rect x="4" y="2" width="32" height="44" rx="4" fill={P} />
        <rect x="8" y="30" width="24" height="12" rx="2" fill="#E4574C" /><text x="20" y="39.5" fontSize="8" fontWeight="800" fill="#fff" textAnchor="middle" fontFamily="sans-serif">PDF</text>
        <rect x="10" y="11" width="16" height="3" rx="1.5" fill={ink} /><rect x="10" y="19" width="20" height="3" rx="1.5" fill={ink} /></svg>);
    case "folder":
      return (<svg viewBox="0 0 40 48"><path d="M3 12 h12 l4 5 h18 v24 a3 3 0 0 1 -3 3 H6 a3 3 0 0 1 -3 -3 Z" fill={c2} />
        <path d="M3 20 h34 v20 a3 3 0 0 1 -3 3 H6 a3 3 0 0 1 -3 -3 Z" fill="#fff" opacity="0.85" /></svg>);
    case "postit":
      return (<svg viewBox="0 0 40 48"><rect x="5" y="6" width="30" height="30" rx="2" fill={c2} opacity="0.9" transform="rotate(-4 20 20)" />
        <rect x="11" y="15" width="16" height="2.6" rx="1.3" fill="#0B0D12" opacity="0.5" transform="rotate(-4 20 20)" /><rect x="11" y="21" width="12" height="2.6" rx="1.3" fill="#0B0D12" opacity="0.5" transform="rotate(-4 20 20)" /></svg>);
    case "bulb":
      return (<svg viewBox="0 0 40 48"><circle cx="20" cy="18" r="12" fill={P} /><path d="M20 6 a12 12 0 0 1 6 22 h-12 a12 12 0 0 1 6 -22" fill="none" />
        <rect x="15" y="30" width="10" height="4" rx="2" fill={ink} /><rect x="16" y="35" width="8" height="3" rx="1.5" fill={ink} />
        <path d="M14 20 l4 6 M26 20 l-4 6 M20 12 v10" stroke={c2} strokeWidth="1.6" fill="none" /></svg>);
    case "wave":
      return (<svg viewBox="0 0 40 48"><rect x="3" y="12" width="34" height="24" rx="6" fill={P} />
        {[8, 13, 18, 23, 28, 32].map((x, i) => { const h = [8, 16, 20, 12, 18, 9][i]; return <rect key={x} x={x} y={24 - h / 2} width="3" height={h} rx="1.5" fill={c2} />; })}</svg>);
    case "sheet":
      return (<svg viewBox="0 0 40 48"><rect x="4" y="4" width="32" height="40" rx="3" fill={P} />
        <g stroke="#CFCBBE" strokeWidth="1.4">{[14, 22, 30, 38].map((y) => <line key={y} x1="4" y1={y} x2="36" y2={y} />)}{[15, 26].map((x) => <line key={x} x1={x} y1="4" x2={x} y2="44" />)}</g>
        <rect x="4" y="4" width="32" height="8" rx="3" fill="#3BA85F" /></svg>);
    default:
      return (<svg viewBox="0 0 40 48"><rect x="3" y="8" width="34" height="30" rx="4" fill={P} />
        <circle cx="13" cy="18" r="3.5" fill={c2} /><path d="M3 34 l10 -10 l7 6 l6 -8 l11 12 v2 a2 2 0 0 1 -2 2 H5 a2 2 0 0 1 -2 -2 Z" fill={ink} /></svg>);
  }
};

const TYPES = ["doc", "folder", "bulb", "wave", "pdf", "postit", "sheet", "image", "doc"];

export const MotionCerebroAbsorve: React.FC<Props> = ({
  title, iconCount, impactFrame, colorPrimary, colorSecondary, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const GOLD = colorPrimary, CYAN = colorSecondary;
  const n = iconCount;

  const enter = spring({ frame, fps, config: { damping: 14, mass: 0.7, stiffness: 130 } });
  const idle = 1 + Math.sin(frame / 9) * 0.012;

  const START = 8, STAGGER = 4, TRAVEL = 22;
  const icons = Array.from({ length: n }, (_, i) => {
    const ang = (-90 + i * (360 / n) + (i % 2 ? 26 : -18)) * (Math.PI / 180);
    const dist = 560 + (i % 3) * 90;
    const startF = START + i * STAGGER;
    const rot0 = (i % 2 ? 1 : -1) * (8 + (i % 3) * 6);
    return { type: TYPES[i % TYPES.length], ang, dist, startF, rot0, arrival: startF + TRAVEL };
  });

  const absorbed = icons.filter((ic) => frame >= ic.arrival).length;
  const absorbFrac = absorbed / n;

  const microPulse = icons.reduce((acc, ic) => {
    const p = spring({ frame: frame - ic.arrival, fps, config: { damping: 10, stiffness: 240 } });
    return acc + interpolate(p, [0, 0.4, 1], [0, 0.03, 0]);
  }, 0);
  const bigPulse = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 8, mass: 0.5, stiffness: 200 } }),
    [0, 0.45, 1], [0, 0.16, 0], { extrapolateLeft: "clamp" }
  );
  const brainScale = interpolate(enter, [0, 1], [0.45, 1]) * idle + microPulse + bigPulse;
  const brainOp = interpolate(enter, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  const flash = interpolate(frame - impactFrame, [0, 3, 8], [0, 0.42, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shakeAmt = interpolate(frame - impactFrame, [0, 7], [3.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shakeX = frame >= impactFrame && frame < impactFrame + 7 ? Math.sin(frame * 3.1) * shakeAmt : 0;
  const shakeY = frame >= impactFrame && frame < impactFrame + 7 ? Math.cos(frame * 2.7) * shakeAmt : 0;

  const PARTS = 14;
  const parts = Array.from({ length: PARTS }, (_, i) => {
    const a = (i / PARTS) * Math.PI * 2 + 0.3;
    const p = spring({ frame: frame - impactFrame - (i % 4), fps, config: { damping: 15, mass: 0.4, stiffness: 120 } });
    const d = interpolate(p, [0, 1], [0, 150 + (i % 3) * 40]);
    return {
      x: Math.cos(a) * d, y: Math.sin(a) * d - interpolate(p, [0, 1], [0, 40]),
      op: interpolate(p, [0, 0.2, 1], [0, 1, 0]), s: interpolate(p, [0, 1], [1, 0.3]),
      c: i % 2 ? GOLD : CYAN,
    };
  });

  const titleIn = interpolate(frame - impactFrame - 6, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const SC = 1.45;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : BG, overflow: "hidden" }}>
      {!transparent && <AbsoluteFill style={{ background: `radial-gradient(50% 46% at 50% 44%, ${CYAN}1c, transparent 72%)` }} />}

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "relative", width, height, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>

          <div style={{ position: "relative", width: 440 * SC, height: 360 * SC, marginTop: -60 }}>

            <div style={{
              position: "absolute", inset: -80, borderRadius: "50%", opacity: brainOp,
              background: `radial-gradient(circle, ${GOLD}${Math.round((0.16 + absorbFrac * 0.18 + bigPulse) * 255).toString(16).padStart(2, "0")}, ${CYAN}14 52%, transparent 70%)`,
              filter: "blur(10px)", transform: `scale(${brainScale})`,
            }} />

            {icons.map((ic, i) => {
              const local = frame - ic.startF;
              const t = interpolate(local, [0, TRAVEL], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const eased = Easing.bezier(0.55, 0, 1, 0.45)(t);
              const d = interpolate(eased, [0, 1], [ic.dist, 0]);
              const x = Math.cos(ic.ang) * d, y = Math.sin(ic.ang) * d;
              const scale = interpolate(t, [0, 0.78, 1], [0.85, 0.85, 0.12]);
              const op = interpolate(t, [0, 0.12, 0.8, 1], [0, 1, 1, 0]);
              const rot = ic.rot0 * (1 - eased) + interpolate(t, [0.78, 1], [0, ic.rot0 > 0 ? 40 : -40]);
              const blur = interpolate(t, [0.25, 0.7, 0.93, 1], [0, 3, 7, 2]);
              if (local < 0 || t >= 1) return null;
              return (
                <div key={i} style={{
                  position: "absolute", left: "50%", top: "50%", width: 46, height: 55, marginLeft: -23, marginTop: -27,
                  transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`,
                  opacity: op, filter: `blur(${blur}px) drop-shadow(0 0 8px ${CYAN}aa)`,
                }}>
                  <IconGlyph type={ic.type} c2={CYAN} />
                </div>
              );
            })}

            <svg viewBox="0 0 440 360" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: brainOp, transform: `scale(${brainScale})`, transformOrigin: "center", overflow: "visible" }}>
              <defs>
                <radialGradient id="core" cx="50%" cy="46%" r="52%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} />
                  <stop offset="30%" stopColor={GOLD} stopOpacity={0.85} />
                  <stop offset="70%" stopColor={CYAN} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
                </radialGradient>
                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              <g filter="url(#glow)">
                {SYN.map(([a, b], i) => {
                  const on = i / SYN.length < absorbFrac + 0.15;
                  const tw = interpolate(Math.sin((frame - i * 6) / 10), [-1, 1], [0.2, 0.7]);
                  return <line key={i} x1={LOBES[a][0]} y1={LOBES[a][1]} x2={LOBES[b][0]} y2={LOBES[b][1]}
                    stroke={on ? CYAN : "#2A3340"} strokeWidth={on ? 2 : 1.2} opacity={on ? tw + 0.25 : 0.35} strokeLinecap="round" />;
                })}
              </g>

              {LOBES.map(([x, y, r], i) => (
                <circle key={i} cx={x} cy={y} r={r} fill={CYAN} fillOpacity={0.05} stroke={CYAN} strokeOpacity={0.5} strokeWidth={1.6} filter="url(#glow)" />
              ))}

              {LOBES.map(([x, y], i) => {
                const tw = interpolate(Math.sin((frame - i * 7) / 8), [-1, 1], [0.55, 1]);
                const isGold = i % 3 === 0;
                return <circle key={i} cx={x} cy={y} r={5} fill={isGold ? GOLD : CYAN} opacity={tw} filter="url(#glow)" />;
              })}

              <circle cx={CX} cy={CY} r={70 + absorbFrac * 26 + bigPulse * 120} fill="url(#core)" />
            </svg>
          </div>

          <div style={{ position: "absolute", left: "50%", top: "50%", marginTop: -60 }}>
            {parts.map((p, i) => p.op <= 0.01 ? null : (
              <div key={i} style={{
                position: "absolute", width: 8, height: 8, borderRadius: "50%", background: p.c,
                boxShadow: `0 0 12px ${p.c}`, opacity: p.op,
                transform: `translate(${p.x}px, ${p.y}px) scale(${p.s})`,
              }} />
            ))}
          </div>

          <div style={{
            marginTop: 40, fontFamily: SANS, fontWeight: 800, fontSize: 58, color: "#FFFFFF",
            textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, textAlign: "center", maxWidth: 1200,
            transform: `translateY(${(1 - titleIn) * 18}px)`,
          }}>{title}</div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(50% 50% at 50% 44%, ${CYAN}, transparent 60%)`, opacity: flash, mixBlendMode: "screen", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const cerebroDefaults: Props = {
  title: "A IA lembra de tudo que você faz",
  iconCount: 9,
  impactFrame: 58,
  colorPrimary: "#FFC24B",
  colorSecondary: "#4DD0E1",
  transparent: false,
};
