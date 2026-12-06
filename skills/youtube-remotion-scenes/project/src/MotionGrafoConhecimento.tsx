import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SUCK, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const grafoSchema = z.object({
  title: z.string(),
  impactFrame: z.number().default(70),
  nodeCount: z.number().min(8).max(26).default(20),
  colorPrimary: z.string().default(KIN.cyan),
  colorSecondary: z.string().default(KIN.gold),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof grafoSchema>;

const CX = 700, CY = 400;

const RINGS = [
  { r: 0, n: 1, ph: 0 },
  { r: 180, n: 5, ph: 0.2 },
  { r: 340, n: 8, ph: 0.5 },
  { r: 480, n: 8, ph: 0.9 },
];
type GNode = { x: number; y: number; ring: number; parent: number; size: number };

function buildGraph(max: number): { nodes: GNode[]; cross: [number, number][] } {
  const nodes: GNode[] = [];
  RINGS.forEach((ring, ri) => {
    for (let k = 0; k < ring.n && nodes.length < max; k++) {
      const a = ring.ph + (k / ring.n) * Math.PI * 2 + (ri % 2 ? 0.22 : 0);
      const jitterR = ring.r * (0.9 + 0.12 * Math.sin(k * 2.3 + ri));
      const x = CX + Math.cos(a) * jitterR * 1.28;
      const y = CY + Math.sin(a) * jitterR;

      let parent = 0, best = 1e9;
      nodes.forEach((p, pi) => {
        if (p.ring < ri) { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < best) { best = d; parent = pi; } }
      });
      nodes.push({ x, y, ring: ri, parent, size: ri === 0 ? 20 : ri === 1 ? 13 : 9 });
    }
  });

  const cross: [number, number][] = [];
  for (let i = 1; i < nodes.length - 1; i++) {
    if (nodes[i].ring >= 2 && nodes[i].ring === nodes[i + 1].ring && i % 2 === 0) cross.push([i, i + 1]);
  }
  return { nodes, cross };
}

export const MotionGrafoConhecimento: React.FC<Props> = ({
  title, impactFrame, nodeCount, colorPrimary, colorSecondary, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const CYAN = colorPrimary, GOLD = colorSecondary;
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { pulse: 0.12 });

  const { nodes, cross } = buildGraph(nodeCount);
  const START = 6, STAGGER = 3.2, GROW = 12;

  const born = nodes.map((n, i) => {
    const bornF = START + i * STAGGER;
    const grow = spring({ frame: frame - bornF, fps, config: { damping: 12, mass: 0.5, stiffness: 190 } });
    const edge = interpolate(frame - bornF, [0, GROW], [0, 1], { ...clamp, easing: SUCK });
    return { ...n, bornF, pop: interpolate(grow, [0, 1], [0, 1], clamp), edge, alive: frame >= bornF };
  });
  const grown = born.filter((n) => n.alive).length;

  const unis = interpolate(frame - impactFrame, [0, 4, 18], [0, 1, 0.4], clamp);
  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);

  const nodeColor = (i: number) => (i === 0 || i % 4 === 0 ? GOLD : CYAN);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={CYAN} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "relative", width, height, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "relative", width: 1400, height: 800, marginTop: -30, transform: `scale(${1 + pulse})` }}>

            <svg viewBox="0 0 1400 800" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
              <defs><GlowDefs id="gf-glow" std={3} /></defs>
              <g filter="url(#gf-glow)">
                {born.map((n, i) => {
                  if (i === 0 || !n.alive) return null;
                  const p = born[n.parent];
                  const ex = p.x + (n.x - p.x) * n.edge, ey = p.y + (n.y - p.y) * n.edge;
                  const w = 1.4 + unis * 1.6;
                  return <line key={`e${i}`} x1={p.x} y1={p.y} x2={ex} y2={ey} stroke={CYAN}
                    strokeWidth={w} opacity={0.3 + n.edge * 0.35 + unis * 0.3} strokeLinecap="round" />;
                })}
                {cross.map(([a, b], i) => {
                  if (!born[a]?.alive || !born[b]?.alive) return null;
                  const t = interpolate(frame - Math.max(born[a].bornF, born[b].bornF), [0, GROW], [0, 1], { ...clamp, easing: SUCK });
                  const ex = born[a].x + (born[b].x - born[a].x) * t, ey = born[a].y + (born[b].y - born[a].y) * t;
                  return <line key={`c${i}`} x1={born[a].x} y1={born[a].y} x2={ex} y2={ey} stroke={CYAN}
                    strokeWidth={1.2 + unis} opacity={(0.18 + unis * 0.3) * t} strokeLinecap="round" strokeDasharray="2 6" />;
                })}
                {born.map((n, i) => {
                  if (!n.alive) return null;
                  const c = nodeColor(i);
                  const tw = interpolate(Math.sin((frame - i * 5) / 9), [-1, 1], [0.7, 1]);
                  const r = n.size * n.pop * (1 + unis * 0.25);
                  return <circle key={`n${i}`} cx={n.x} cy={n.y} r={r} fill={c}
                    opacity={tw} stroke="#fff" strokeWidth={0.6}
                    style={{ filter: `drop-shadow(0 0 ${6 + unis * 12}px ${c})` }} />;
                })}
              </g>
            </svg>
          </div>

          <div style={{ position: "absolute", left: "50%", top: "42%" }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[CYAN, GOLD]} spread={200} count={16} />
          </div>

          <div style={{ marginTop: 20, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff", textAlign: "center", maxWidth: 1300, textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={CYAN} />
    </AbsoluteFill>
  );
};

export const grafoDefaults: Props = {
  title: "Conexões neurais entre tudo que você sabe",
  impactFrame: 70,
  nodeCount: 20,
  colorPrimary: KIN.cyan,
  colorSecondary: KIN.gold,
  transparent: false,
};
