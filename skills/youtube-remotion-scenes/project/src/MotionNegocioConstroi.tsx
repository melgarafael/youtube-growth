import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;

const blockSchema = z.object({ label: z.string(), color: z.string() });
export const negocioSchema = z.object({
  title: z.string(),
  blocks: z.array(blockSchema).default([
    { label: "Ofertas", color: "#FFC24B" },
    { label: "Tráfego", color: "#4DD0E1" },
    { label: "Vendas", color: "#3BD07A" },
    { label: "Entrega", color: "#7C9CFF" },
    { label: "Suporte", color: "#FF9F45" },
    { label: "Finanças", color: "#E36BE0" },
  ]),
  impactFrame: z.number().default(88),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof negocioSchema>;

const COLS = 3, CW = 300, CH1 = 156, GX = 44, GY = 52;
const GRIDW = COLS * CW + (COLS - 1) * GX;
const cellCenter = (idx: number, ch: number, gridH: number) => {
  const col = idx % COLS, row = Math.floor(idx / COLS);
  return {
    x: -GRIDW / 2 + col * (CW + GX) + CW / 2,
    y: -gridH / 2 + row * (ch + GY) + ch / 2,
  };
};

const PAD_X = 26, TEXT_W = CW - PAD_X * 2;

const LABEL_FS_MAX = 34, LABEL_FS_MIN = 26, LINE_RATIO = 1.21;

let ctx2d: CanvasRenderingContext2D | null | undefined;
const textW = (text: string, fs: number) => {
  if (ctx2d === undefined) ctx2d = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (!ctx2d) return text.length * fs * 0.64;
  ctx2d.font = `800 ${fs}px ${SANS}`;
  return ctx2d.measureText(text).width;
};

const wrapLines = (label: string, fs: number) => {
  let lines = 1, cur = "";
  for (const word of label.split(/\s+/)) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && textW(next, fs) > TEXT_W) { lines++; cur = word; } else cur = next;
  }
  return lines;
};

export const fitLabels = (labels: string[]) => {
  const widestWord = Math.max(0, ...labels.flatMap((l) => l.split(/\s+/).map((w) => textW(w, LABEL_FS_MAX))));
  const fontSize = widestWord > TEXT_W
    ? Math.max(LABEL_FS_MIN, Math.floor((LABEL_FS_MAX * TEXT_W) / widestWord))
    : LABEL_FS_MAX;
  const lines = Math.max(1, ...labels.map((l) => wrapLines(l, fontSize)));
  return { fontSize, lines, ch: CH1 + (lines - 1) * Math.round(fontSize * LINE_RATIO) };
};

const EDGES: [number, number][] = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]];

export const MotionNegocioConstroi: React.FC<Props> = ({ title, blocks, impactFrame, transparent }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const CYAN = KIN.cyan, GOLD = KIN.gold;
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { pulse: 0.05 });

  const BASE = 10, STAGGER = 11, TRAVEL = 14;
  const shown = blocks.slice(0, 6);
  const { fontSize: labelFS, ch: CH } = fitLabels(shown.map((b) => b.label));
  const GRIDH = 2 * CH + GY;
  const items = shown.map((b, i) => {
    const flyF = BASE + i * STAGGER;
    const arrival = flyF + TRAVEL;
    const fly = interpolate(frame - flyF, [0, TRAVEL], [0, 1], { ...clamp, easing: SUCK });
    const snap = spring({ frame: frame - arrival, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } });
    const c = cellCenter(i, CH, GRIDH);

    const dir = (i * 47) % 360, rad = (dir * Math.PI) / 180;
    const start = { x: c.x + Math.cos(rad) * 900, y: c.y + Math.sin(rad) * 620 };
    const x = interpolate(fly, [0, 1], [start.x, c.x]);
    const y = interpolate(fly, [0, 1], [start.y, c.y]);
    const placed = frame >= arrival;
    const scale = fly < 1 ? interpolate(fly, [0, 1], [0.7, 1]) : interpolate(snap, [0, 0.5, 1], [1.14, 0.95, 1]);
    const blur = interpolate(fly, [0.3, 0.75, 1], [0, 7, 0]);
    return { ...b, i, c, x, y, arrival, placed, scale, blur, fly };
  });

  const surge = interpolate(frame - impactFrame, [0, 4, 20], [0, 1, 0.4], clamp);
  const allPlaced = items.every((it) => it.placed);
  const frameDraw = interpolate(frame - impactFrame, [0, 12], [0, 1], clamp);
  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <AbsoluteFill style={{ background: `radial-gradient(60% 55% at 50% 46%, ${CYAN}12, transparent 72%)` }} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ width, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ position: "relative", width: 1400, height: 620, marginTop: -20 }}>
            <div style={{ position: "absolute", left: "50%", top: "50%" }}>

              <svg width="1" height="1" style={{ position: "absolute", overflow: "visible" }}>
                <defs><GlowDefs id="ng-glow" std={3} /></defs>
                <g filter="url(#ng-glow)">
                  {EDGES.map(([a, b], i) => {
                    const A = items[a], B = items[b];
                    if (!A || !B) return null;
                    const ready = Math.max(A.arrival, B.arrival) + 2;
                    const cp = interpolate(frame - ready, [0, 10], [0, 1], clamp);
                    if (cp <= 0) return null;
                    const ex = A.c.x + (B.c.x - A.c.x) * cp;
                    const ey = A.c.y + (B.c.y - A.c.y) * cp;
                    const mx = (A.c.x + B.c.x) / 2, my = (A.c.y + B.c.y) / 2;
                    const w = 2 + surge * 2.5;
                    return (
                      <g key={i}>
                        <line x1={A.c.x} y1={A.c.y} x2={ex} y2={ey} stroke={CYAN} strokeWidth={w} opacity={0.5 + surge * 0.5} strokeLinecap="round" />
                        {cp >= 1 && <circle cx={mx} cy={my} r={4 + surge * 3} fill={GOLD} opacity={interpolate(Math.sin((frame - i * 5) / 6), [-1, 1], [0.55, 1])} />}
                      </g>
                    );
                  })}
                </g>
              </svg>

              {frameDraw > 0 && (
                <div style={{ position: "absolute", left: -GRIDW / 2 - 30, top: -GRIDH / 2 - 30, width: GRIDW + 60, height: GRIDH + 60, border: `2px solid ${CYAN}`, borderRadius: 26, opacity: frameDraw * 0.8, boxShadow: `0 0 ${surge * 30}px ${CYAN}55`, transform: `scale(${interpolate(frameDraw, [0, 1], [1.04, 1])})` }} />
              )}

              {items.map((it) => (
                <div key={it.i} style={{
                  position: "absolute", left: it.x, top: it.y, width: CW, height: CH, marginLeft: -CW / 2, marginTop: -CH / 2,
                  transform: `scale(${it.scale})`, filter: `blur(${it.blur}px)`, opacity: interpolate(it.fly, [0, 0.15], [0, 1], clamp),
                }}>
                  <div style={{ width: "100%", height: "100%", background: "#161B26", borderRadius: 18, border: `1.5px solid ${it.placed ? it.color + "88" : "#2A3040"}`, boxShadow: it.placed && surge > 0 ? `0 0 ${surge * 22}px ${it.color}44` : "0 12px 34px rgba(0,0,0,0.45)", overflow: "hidden", position: "relative" }}>
                    <div style={{ height: 8, background: it.color, boxShadow: `0 0 10px ${it.color}` }} />
                    <div style={{ padding: `26px ${PAD_X}px 0` }}>
                      <div style={{ width: 34, height: 34, borderRadius: 9, background: it.color + "22", border: `1.5px solid ${it.color}`, marginBottom: 16 }} />
                      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: labelFS, overflowWrap: "break-word", color: "#fff" }}>{it.label}</div>
                    </div>
                  </div>
                </div>
              ))}

              <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(-50%,-50%) scale(${interpolate(spring({ frame: frame - impactFrame, fps, config: { damping: 9, stiffness: 200 } }), [0, 1], [0, 1], clamp)})`, opacity: allPlaced ? 1 : 0 }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: "#0B0D12", background: GOLD, padding: "8px 18px", borderRadius: 999, boxShadow: `0 0 24px ${GOLD}aa` }}>IA</div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 6 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[CYAN, GOLD]} spread={190} />
          </div>
          <div style={{ marginTop: 14, fontFamily: SANS, fontWeight: 800, fontSize: 50, color: "#fff", textAlign: "center", maxWidth: 1300, textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={CYAN} />
    </AbsoluteFill>
  );
};

export const negocioDefaults: Props = {
  title: "Um negócio inteiro montado com IA",
  blocks: [
    { label: "Ofertas", color: "#FFC24B" },
    { label: "Tráfego", color: "#4DD0E1" },
    { label: "Vendas", color: "#3BD07A" },
    { label: "Entrega", color: "#7C9CFF" },
    { label: "Suporte", color: "#FF9F45" },
    { label: "Finanças", color: "#E36BE0" },
  ],
  impactFrame: 88,
  transparent: false,
};
