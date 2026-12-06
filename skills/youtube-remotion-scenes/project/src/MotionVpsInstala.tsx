import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;

const toolSchema = z.object({ name: z.string(), mark: z.string(), color: z.string() });
export const vpsSchema = z.object({
  title: z.string(),
  host: z.string().default("vps · seu-servidor"),
  tools: z.array(toolSchema).default([
    { name: "n8n", mark: "n", color: "#EA4B71" },
    { name: "Docker", mark: "D", color: "#2496ED" },
    { name: "PostgreSQL", mark: "P", color: "#4169E1" },
    { name: "Redis", mark: "R", color: "#DC382D" },
    { name: "Nginx", mark: "N", color: "#3BD07A" },
    { name: "Evolution API", mark: "E", color: "#22C3B8" },
  ]),
  impactFrame: z.number().default(96),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof vpsSchema>;

const PW = 760, HEAD = 78, ROW = 74, ICON = 44;

export const MotionVpsInstala: React.FC<Props> = ({ title, host, tools, impactFrame, transparent }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const GREEN = KIN.green, CYAN = KIN.cyan;
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { pulse: 0.06 });

  const BASE = 10, STAGGER = 9, TRAVEL = 13, PROG = 15;
  const rows = tools.map((t, i) => {
    const flyF = BASE + i * STAGGER;
    const arrival = flyF + TRAVEL;
    const prog = interpolate(frame - arrival, [0, PROG], [0, 1], clamp);
    const done = frame >= arrival + PROG;
    const fly = interpolate(frame - flyF, [0, TRAVEL], [0, 1], { ...clamp, easing: SUCK });
    const snap = spring({ frame: frame - arrival, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } });
    return { ...t, i, flyF, arrival, prog, done, fly, snap };
  });
  const power = interpolate(frame - impactFrame, [0, 5, 22], [0, 1, 0.55], clamp);
  const panelH = HEAD + tools.length * ROW + 20;
  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <AbsoluteFill style={{ background: `radial-gradient(55% 55% at 50% 44%, ${CYAN}12, transparent 72%)` }} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ width, display: "flex", flexDirection: "column", alignItems: "center" }}>

          <div style={{ position: "relative", width: PW, height: panelH, background: "#12151E", borderRadius: 22, border: `1.5px solid ${interpolate(power, [0, 1], [0.16, 1]) < 0.3 ? "#252A38" : GREEN}`, boxShadow: power > 0 ? `0 0 ${power * 40}px ${GREEN}55` : "0 20px 60px rgba(0,0,0,0.5)", overflow: "hidden" }}>

            <div style={{ height: HEAD, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", borderBottom: "1px solid #232838" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 14, height: 14, borderRadius: "50%", background: power > 0.2 ? GREEN : "#3A4152", boxShadow: power > 0.2 ? `0 0 12px ${GREEN}` : "none" }} />
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "#fff", letterSpacing: 0.5 }}>{host}</div>
              </div>
              <div style={{ display: "flex", gap: 7 }}>
                {rows.map((r, i) => (
                  <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: r.done ? GREEN : "#3A4152", boxShadow: r.done ? `0 0 8px ${GREEN}` : "none", opacity: interpolate(Math.sin((frame - i * 4) / 5), [-1, 1], [0.7, 1]) }} />
                ))}
              </div>
            </div>

            {rows.map((r) => {
              const slotY = HEAD + r.i * ROW + 12;

              const sx = (r.i % 2 ? 1 : -1) * (120 + (r.i % 3) * 60);
              const startX = 26 + sx, startY = slotY - 300;
              const restX = 26, restY = slotY + (ROW - 12) / 2 - ICON / 2;
              const x = interpolate(r.fly, [0, 1], [startX, restX]);
              const y = interpolate(r.fly, [0, 1], [startY, restY]);
              const chipScale = r.fly < 1 ? 1 : interpolate(r.snap, [0, 0.5, 1], [1.18, 0.92, 1]);
              const blur = interpolate(r.fly, [0.3, 0.8, 1], [0, 6, 0]);
              return (
                <div key={r.i}>
                  <div style={{ position: "absolute", left: 26, top: slotY, width: PW - 52, height: ROW - 12, borderRadius: 12, background: r.done ? `${GREEN}10` : "#171B26", border: `1px solid ${r.done ? GREEN + "66" : "#232838"}` }} />
                  <div style={{ position: "absolute", left: 26 + ICON + 22, top: slotY + 12, width: PW - 52 - ICON - 130, opacity: r.fly > 0.4 ? 1 : 0 }}>
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#E6E8EE" }}>{r.name}</div>
                    <div style={{ marginTop: 8, height: 8, borderRadius: 999, background: "#232838", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${r.prog * 100}%`, background: r.done ? GREEN : CYAN, borderRadius: 999, boxShadow: `0 0 8px ${r.done ? GREEN : CYAN}` }} />
                    </div>
                  </div>
                  <div style={{ position: "absolute", right: 30, top: slotY + (ROW - 12) / 2, transform: "translateY(-50%)", fontFamily: SANS, fontWeight: 800, fontSize: 22 }}>
                    {r.done ? (
                      <div style={{ width: 34, height: 34, borderRadius: "50%", background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${interpolate(spring({ frame: frame - r.arrival - PROG, fps, config: { damping: 9, stiffness: 220 } }), [0, 1], [0, 1], clamp)})`, boxShadow: `0 0 12px ${GREEN}aa` }}>
                        <svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 10 l4 4 l8 -9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </div>
                    ) : r.fly >= 1 ? (
                      <span style={{ color: CYAN }}>{Math.round(r.prog * 100)}%</span>
                    ) : null}
                  </div>
                  {r.fly > 0 && (
                    <div style={{ position: "absolute", left: x, top: y, width: ICON, height: ICON, borderRadius: 11, background: r.color, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${chipScale})`, filter: `blur(${blur}px)`, boxShadow: `0 6px 18px ${r.color}66`, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#fff" }}>
                      {r.mark}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 6 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[GREEN, CYAN]} spread={170} />
          </div>
          <div style={{ marginTop: 20, fontFamily: SANS, fontWeight: 800, fontSize: 48, color: "#fff", textAlign: "center", textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={GREEN} />
    </AbsoluteFill>
  );
};

export const vpsDefaults: Props = {
  title: "Ferramentas rodando na minha VPS",
  host: "vps · seu-servidor",
  tools: [
    { name: "n8n", mark: "n", color: "#EA4B71" },
    { name: "Docker", mark: "D", color: "#2496ED" },
    { name: "PostgreSQL", mark: "P", color: "#4169E1" },
    { name: "Redis", mark: "R", color: "#DC382D" },
    { name: "Nginx", mark: "N", color: "#3BD07A" },
    { name: "Evolution API", mark: "E", color: "#22C3B8" },
  ],
  impactFrame: 96,
  transparent: false,
};
