import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, SUCK } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;

const nodeSchema = z.object({
  id: z.string(), label: z.string(), sub: z.string().optional(),
  x: z.number(), y: z.number(), color: z.string(),
  bornAt: z.number(), big: z.boolean().optional(), emoji: z.string().optional(),
});
const edgeSchema = z.object({ from: z.string(), to: z.string(), drawAt: z.number(), color: z.string().optional() });
const pulseSchema = z.object({ from: z.string(), to: z.string(), at: z.number(), color: z.string(), label: z.string().optional() });
const tagSchema = z.object({ text: z.string(), color: z.string(), x: z.number(), y: z.number(), bornAt: z.number() });
const shotSchema = z.object({ at: z.number(), cx: z.number(), cy: z.number(), scale: z.number() });

export const diagramaSchema = z.object({
  title: z.string().default(""),
  nodes: z.array(nodeSchema),
  edges: z.array(edgeSchema).default([]),
  pulses: z.array(pulseSchema).default([]),
  tags: z.array(tagSchema).default([]),
  camera: z.array(shotSchema).default([{ at: 0, cx: 960, cy: 480, scale: 1 }]),
  panelOpacity: z.number().default(0.86),
  durF: z.number().default(1300),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof diagramaSchema>;

const EASE = Easing.inOut(Easing.cubic);
const TRANS = 26;

const NODE_FS = 32, NODE_FS_BIG = 42, TAG_FS = 32, PULSE_FS = 32, TITLE_FS = 30;

const MIN_SC = 0.95;

const PANEL = { left: 40, top: 40, width: 1500, height: 830 };

export const MotionDiagramaFlow: React.FC<Props> = ({ title, nodes, edges, pulses, tags, camera, panelOpacity, durF, transparent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const panelOut = interpolate(frame, [durF - 14, durF - 3], [1, 0], clamp);

  const shots = [...camera].sort((a, b) => a.at - b.at);
  let cx = shots[0].cx, cy = shots[0].cy, sc = shots[0].scale;
  for (let i = 1; i < shots.length; i++) {
    const t = interpolate(frame, [shots[i].at, shots[i].at + TRANS], [0, 1], { ...clamp, easing: EASE });
    cx = cx + (shots[i].cx - cx) * t;
    cy = cy + (shots[i].cy - cy) * t;
    sc = sc + (shots[i].scale - sc) * t;
  }
  sc = Math.max(sc, MIN_SC);
  const camT = `translate(${PANEL.width / 2 - cx * sc}px, ${PANEL.height / 2 - cy * sc}px) scale(${sc})`;

  const panelIn = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: SUCK });
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const NW = 300, NH = 92, NWB = 360, NHB = 110;
  const cxOf = (n: any) => n.x + (n.big ? NWB : NW) / 2;
  const cyOf = (n: any) => n.y + (n.big ? NHB : NH) / 2;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <div style={{ position: "absolute", left: PANEL.left, top: PANEL.top, width: PANEL.width, height: PANEL.height, borderRadius: 26, background: `rgba(11,13,18,${panelOpacity})`, border: "1.5px solid #28313F", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", overflow: "hidden", opacity: panelIn * panelOut, transform: `scale(${0.96 + panelIn * 0.04})` }}>
        {title && (
          <div style={{ position: "absolute", top: 22, left: 34, zIndex: 5, fontFamily: SANS, fontWeight: 800, fontSize: TITLE_FS, color: "#E6E8EE", letterSpacing: 0.3, opacity: interpolate(frame, [6, 18], [0, 1], clamp) }}>{title}</div>
        )}
        <div style={{ position: "absolute", inset: 0, transform: camT, transformOrigin: "0 0" }}>

          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {edges.map((e, i) => {
              const a = byId[e.from], b = byId[e.to]; if (!a || !b) return null;
              const p = interpolate(frame - e.drawAt, [0, 18], [0, 1], { ...clamp, easing: EASE });
              if (p <= 0) return null;
              const x1 = cxOf(a), y1 = cyOf(a), x2 = x1 + (cxOf(b) - x1) * p, y2 = y1 + (cyOf(b) - y1) * p;
              const col = e.color ?? "#3A4658";
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={4} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${col}66)` }} />;
            })}
            {pulses.map((p, i) => {
              const a = byId[p.from], b = byId[p.to]; if (!a || !b) return null;
              const t = interpolate(frame - p.at, [0, 22], [0, 1], { ...clamp, easing: SUCK });
              if (t <= 0 || t >= 1) return null;
              const x = cxOf(a) + (cxOf(b) - cxOf(a)) * t, y = cyOf(a) + (cyOf(b) - cyOf(a)) * t;
              return (
                <g key={`p${i}`}>
                  <circle cx={x} cy={y} r={13} fill={p.color} style={{ filter: `drop-shadow(0 0 12px ${p.color})` }} />
                  {p.label && <text x={x} y={y - 26} fontFamily={SANS} fontWeight={800} fontSize={PULSE_FS} fill={p.color} textAnchor="middle" style={{ filter: `drop-shadow(0 0 8px ${p.color})` }}>{p.label}</text>}
                </g>
              );
            })}
          </svg>

          {nodes.map((n) => {
            const app = interpolate(frame - n.bornAt, [0, 10], [0, 1], { ...clamp, easing: SUCK });
            if (app <= 0) return null;
            const snap = spring({ frame: frame - n.bornAt - 8, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
            const scl = app < 1 ? 0.55 + app * 0.45 : interpolate(snap, [0, 0.5, 1], [1.12, 0.96, 1]);
            const w = n.big ? NWB : NW, h = n.big ? NHB : NH;

            const born = interpolate(frame - n.bornAt - 8, [0, 8], [0.9, 0], clamp);
            return (
              <div key={n.id} style={{ position: "absolute", left: n.x, top: n.y, width: w, height: h, borderRadius: 18, background: "#141A25", border: `2px solid ${n.color}`, boxShadow: `0 0 ${18 + born * 30}px ${n.color}${born > 0.1 ? "aa" : "44"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, opacity: app, transform: `scale(${scl})` }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: n.big ? NODE_FS_BIG : NODE_FS, color: n.color, display: "flex", alignItems: "center", gap: 10, textAlign: "center", lineHeight: 1.05 }}>{n.emoji ? `${n.emoji} ` : ""}{n.label}</div>
              </div>
            );
          })}

          {tags.map((t, i) => {
            const app = interpolate(frame - t.bornAt, [0, 8], [0, 1], { ...clamp, easing: SUCK });
            if (app <= 0) return null;
            const snap = spring({ frame: frame - t.bornAt - 6, fps, config: { damping: 10, stiffness: 230 } });
            return (
              <div key={`t${i}`} style={{ position: "absolute", left: t.x, top: t.y, padding: "6px 14px", borderRadius: 9, background: t.color, color: "#0B0D12", fontFamily: SANS, fontWeight: 800, fontSize: TAG_FS, opacity: app, transform: `scale(${app < 1 ? 0.6 + app * 0.4 : interpolate(snap, [0, 0.5, 1], [1.15, 0.95, 1])})`, boxShadow: `0 4px 14px ${t.color}66`, whiteSpace: "nowrap" }}>{t.text}</div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const diagramaDefaults: Props = {
  title: "O ROTEADOR DE INTENÇÃO",
  nodes: [
    { id: "msg", label: "MENSAGEM", x: 120, y: 420, color: KIN.cyan, bornAt: 0 },
    { id: "rot", label: "ROTEADOR", sub: "IA local · R$0", x: 640, y: 400, color: KIN.gold, bornAt: 20, big: true },
    { id: "com", label: "COMERCIAL", x: 1280, y: 180, color: KIN.green, bornAt: 40 },
    { id: "sup", label: "SUPORTE", x: 1280, y: 430, color: KIN.cyan, bornAt: 50 },
    { id: "fin", label: "FINANCEIRO", x: 1280, y: 680, color: KIN.red, bornAt: 60 },
  ],
  edges: [
    { from: "msg", to: "rot", drawAt: 30 },
    { from: "rot", to: "com", drawAt: 70 },
    { from: "rot", to: "sup", drawAt: 76 },
    { from: "rot", to: "fin", drawAt: 82 },
  ],
  pulses: [{ from: "msg", to: "rot", at: 100, color: KIN.cyan, label: "oi, quero orçamento" }],
  tags: [],
  camera: [{ at: 0, cx: 960, cy: 480, scale: 1 }],
  panelOpacity: 0.86,
  durF: 1300,
  transparent: false,
};
