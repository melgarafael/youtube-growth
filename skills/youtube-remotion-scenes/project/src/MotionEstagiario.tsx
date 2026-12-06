import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;

export const estagiarioSchema = z.object({
  mode: z.enum(["nasce", "trabalha", "multiplica"]).default("nasce"),
  title: z.string().default("ESTAGIÁRIO"),
  sub: z.string().default("faz o trabalho chato — não é um gênio"),
  count: z.number().default(24),
  color: z.string().default(KIN.cyan),
  impactFrame: z.number().default(58),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof estagiarioSchema>;

const Avatar: React.FC<{ size: number; color: string; on: boolean; badge?: string }> = ({ size, color, on, badge }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: "#141A25", border: `2px solid ${color}`, boxShadow: on ? `0 0 ${size * 0.4}px ${color}66` : "0 8px 24px rgba(0,0,0,0.4)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 48 48">
      <circle cx="24" cy="16" r="9" fill={color} />
      <path d="M8 44 a16 16 0 0 1 32 0 z" fill={color} opacity="0.9" />
    </svg>
    <div style={{ position: "absolute", top: size * 0.1, right: size * 0.1, width: size * 0.1, height: size * 0.1, borderRadius: "50%", background: on ? KIN.green : "#3A4152", boxShadow: on ? `0 0 8px ${KIN.green}` : "none" }} />
    {badge && <div style={{ position: "absolute", bottom: size * 0.08, fontFamily: SANS, fontWeight: 800, fontSize: size * 0.11, color: "#0B0D12", background: color, padding: `${size * 0.02}px ${size * 0.08}px`, borderRadius: size * 0.05, letterSpacing: 0.5 }}>{badge}</div>}
  </div>
);

export const MotionEstagiario: React.FC<Props> = ({ mode, title, sub, count, color, impactFrame, transparent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { pulse: 0.06 });

  const born = interpolate(frame - 6, [0, 14], [0, 1], { ...clamp, easing: SUCK });
  const bornScale = interpolate(born, [0, 1], [0.5, 1]);
  const titleIn = interpolate(frame - impactFrame - 3, [0, 12], [0, 1], clamp);

  const COLS = 8, ROWS = 3;
  const grid = Array.from({ length: mode === "multiplica" ? COLS * ROWS : 0 }, (_, i) => {
    const inF = 14 + i * 2.2;
    const app = interpolate(frame - inF, [0, 9], [0, 1], { ...clamp, easing: SUCK });
    const snap = spring({ frame: frame - inF - 7, fps, config: { damping: 12, mass: 0.4, stiffness: 220 } });
    const scale = app < 1 ? interpolate(app, [0, 1], [0.3, 1]) : interpolate(snap, [0, 0.5, 1], [1.15, 0.95, 1]);
    return { i, app, scale };
  });

  const clock = interpolate(frame - 12, [0, 44], [0, 1], clamp);
  const tasks = ["msg", "dados", "lead", "msg"].map((t, i) => {
    const inF = 16 + i * 12;
    const fly = interpolate(frame - inF, [0, 14], [0, 1], { ...clamp, easing: SUCK });
    const done = frame >= inF + 14;
    return { t, i, fly, done };
  });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <AbsoluteFill style={{ background: `radial-gradient(56% 55% at 50% 44%, ${color}14, transparent 72%)` }} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})` }}>

        {mode === "nasce" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${bornScale})`, opacity: born }}>
            <Avatar size={260} color={color} on={frame >= impactFrame} badge={frame >= impactFrame - 2 ? title : undefined} />
          </div>
        )}

        {mode === "trabalha" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${bornScale})`, opacity: born, position: "relative" }}>
            <svg width="360" height="360" viewBox="0 0 360 360" style={{ position: "absolute", top: -50 }}>
              <circle cx="180" cy="180" r="160" fill="none" stroke="#232838" strokeWidth="10" />
              <circle cx="180" cy="180" r="160" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={2 * Math.PI * 160} strokeDashoffset={2 * Math.PI * 160 * (1 - clock)} transform="rotate(-90 180 180)" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
            </svg>
            <Avatar size={220} color={color} on badge="24H" />
            {tasks.map((tk) => {
              const a = (tk.i / tasks.length) * Math.PI * 2;
              const x = Math.cos(a) * interpolate(tk.fly, [0, 1], [230, 0]);
              const y = Math.sin(a) * interpolate(tk.fly, [0, 1], [230, 0]);
              return tk.fly <= 0 || tk.done ? null : (
                <div key={tk.i} style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(${x}px, ${y}px) scale(${interpolate(tk.fly, [0, 1], [1, 0.2])})`, fontFamily: SANS, fontWeight: 700, fontSize: 22, color: "#0B0D12", background: color, padding: "5px 12px", borderRadius: 8, opacity: interpolate(tk.fly, [0, 0.2, 0.9, 1], [0, 1, 1, 0]) }}>{tk.t}</div>
              );
            })}
          </div>
        )}

        {mode === "multiplica" && (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: 26 }}>
            {grid.map((g) => (
              <div key={g.i} style={{ opacity: g.app, transform: `scale(${g.scale})` }}>
                <Avatar size={120} color={color} on={g.app > 0.6} />
              </div>
            ))}
          </div>
        )}

        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, KIN.green]} spread={200} />
        <div style={{ position: "absolute", bottom: 90, fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "#fff", textAlign: "center", textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)`, maxWidth: 1100 }}>{sub}</div>
      </AbsoluteFill>
      <Flash opacity={flash} color={color} />
    </AbsoluteFill>
  );
};

export const estagiarioDefaults: Props = {
  mode: "nasce",
  title: "ESTAGIÁRIO",
  sub: "faz o trabalho chato — não é um gênio",
  count: 24,
  color: KIN.cyan,
  impactFrame: 58,
  transparent: false,
};
