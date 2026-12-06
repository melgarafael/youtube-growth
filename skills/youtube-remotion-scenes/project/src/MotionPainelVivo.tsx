import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, Flash, KIN, Ricochet, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;

export const painelSchema = z.object({
  title: z.string(),
  impactFrame: z.number().default(70),

  tiles: z.array(z.object({
    label: z.string(),
    to: z.number(),
    kind: z.enum(["mil", "plus", "usd", "raw"]).default("raw"),
    delta: z.string().default(""),
  })).optional(),
  durF: z.number().default(150),

  header: z.string().default("Estatísticas do canal"),
  periodo: z.string().default("Últimos 28 dias"),
  chartPre: z.string().default("Seu canal teve"),
  chartValue: z.number().default(10000),
  chartPos: z.string().default("visualizações"),
  liveLabel: z.string().default("Em tempo real"),
  liveValue: z.number().default(12000),
  liveUnit: z.string().default("Inscritos"),
  liveFoot: z.string().default("3.000 nas últimas 48h"),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof painelSchema>;

const nf = (v: number) => new Intl.NumberFormat("pt-BR").format(Math.round(v));
const mil = (v: number) =>
  v >= 1000 ? `${(v / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} mil` : nf(v);

type Tile = { label: string; to: number; kind: "mil" | "plus" | "usd" | "raw"; delta: string };
const TILES_DEFAULT: Tile[] = [
  { label: "Visualizações", to: 10000, kind: "mil", delta: "▲ 4 mil mais que o habitual" },
  { label: "Tempo de exibição (h)", to: 1200, kind: "mil", delta: "▲ 200 mais que o habitual" },
  { label: "Inscritos", to: 250, kind: "plus", delta: "▲ 60 mais que o habitual" },
  { label: "Receita estimada", to: 50, kind: "usd", delta: "▲ US$ nos últimos 28 dias" },
];

const PTS: [number, number][] = [
  [0, 0.12], [0.12, 0.18], [0.22, 0.13], [0.34, 0.24], [0.44, 0.16], [0.54, 0.28], [0.62, 0.2], [0.7, 0.92], [0.8, 0.5], [0.9, 0.64], [1, 0.8],
];
const VW = 940, VH = 300, PAD = 24, BASE = VH - 18, TOPY = 22;
const cx = (t: number) => PAD + t * (VW - PAD * 2);
const cy = (h: number) => BASE - h * (BASE - TOPY);

const fmtTile = (t: Tile, v: number) =>
  t.kind === "usd" ? `US$ ${v.toFixed(2).replace(".", ",")}`
    : t.kind === "plus" ? `+${nf(v)}`
    : t.kind === "raw" ? nf(v)
    : mil(v);

export const MotionPainelVivo: React.FC<Props> = ({ title, impactFrame, tiles, header, periodo,
  chartPre, chartValue, chartPos, liveLabel, liveValue, liveUnit, liveFoot, transparent }) => {
  const TILES: Tile[] = (tiles && tiles.length ? tiles : TILES_DEFAULT) as Tile[];
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const GREEN = KIN.green, CYAN = KIN.cyan;
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { pulse: 0.08 });

  const start = 8;
  const reveal = interpolate(frame, [start + 6, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const clipW = cx(reveal);
  const glow = interpolate(frame - impactFrame, [0, 4, 20], [0, 1, 0.4], clamp);
  const rtSubs = countUp(frame, start, impactFrame - start, liveValue);
  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);

  const path = PTS.map((p, i) => `${i ? "L" : "M"}${cx(p[0])},${cy(p[1])}`).join(" ");
  const area = `${path} L${cx(1)},${BASE} L${cx(0)},${BASE} Z`;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : "#0C0E14", overflow: "hidden" }}>
      {!transparent && <AbsoluteFill style={{ background: `radial-gradient(60% 50% at 50% 40%, ${GREEN}12, transparent 70%)` }} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ width, display: "flex", flexDirection: "column", alignItems: "center" }}>

          <div style={{ width: 1560, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, opacity: interpolate(frame, [0, 10], [0, 1], clamp) }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff", letterSpacing: 0.5 }}>{header}</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, color: "#8A90A0", border: `1px solid ${KIN.grid}`, borderRadius: 999, padding: "8px 18px" }}>{periodo}</div>
          </div>

          <div style={{ width: 1560, display: "flex", gap: 20, marginBottom: 22 }}>
            {TILES.map((t, i) => {
              const d = start + i * 6;
              const snap = spring({ frame: frame - d, fps, config: { damping: 12, mass: 0.6, stiffness: 170 } });
              const v = countUp(frame, d, impactFrame - d, t.to);
              const border = i === 3 ? GREEN : interpolate(glow, [0, 1], [0.14, 0.7]);
              return (
                <div key={i} style={{
                  flex: 1, background: "#161923", borderRadius: 18, padding: "22px 26px",
                  border: `1.5px solid ${typeof border === "number" ? `rgba(59,208,122,${border})` : border}`,
                  boxShadow: glow > 0 ? `0 0 ${glow * 26}px ${GREEN}44` : "none",
                  opacity: interpolate(snap, [0, 0.3], [0, 1], clamp),
                  transform: `translateY(${(1 - snap) * 26}px) scale(${interpolate(snap, [0, 1], [0.92, 1])})`,
                }}>
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, color: "#9AA0B0", marginBottom: 12 }}>{t.label}</div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: "#fff", lineHeight: 1 }}>{fmtTile(t, v)}</div>
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 18, color: GREEN, marginTop: 12 }}>{t.delta}</div>
                </div>
              );
            })}
          </div>

          <div style={{ width: 1560, display: "flex", gap: 20 }}>
            <div style={{ flex: 1, background: "#161923", borderRadius: 18, padding: 24, border: `1.5px solid ${KIN.grid}` }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#E6E8EE", marginBottom: 8 }}>{chartPre} <span style={{ color: GREEN }}>{nf(countUp(frame, start, impactFrame - start, chartValue))}</span> {chartPos}</div>
              <svg viewBox={`0 0 ${VW} ${VH}`} style={{ width: "100%", height: 300, overflow: "visible" }}>
                <defs>
                  <linearGradient id="pv-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={CYAN} stopOpacity={0.4} /><stop offset="100%" stopColor={CYAN} stopOpacity={0} /></linearGradient>
                  <clipPath id="pv-clip"><rect x="0" y="0" width={clipW} height={VH} /></clipPath>
                </defs>
                <line x1={PAD} y1={BASE} x2={VW - PAD} y2={BASE} stroke={KIN.grid} strokeWidth={1.5} />
                <g clipPath="url(#pv-clip)">
                  <path d={area} fill="url(#pv-area)" />
                  <path d={path} fill="none" stroke={CYAN} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${CYAN}aa)` }} />
                </g>
              </svg>
            </div>

            <div style={{ width: 460, background: "#161923", borderRadius: 18, padding: 24, border: `1.5px solid ${KIN.grid}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
                <div style={{ width: 12, height: 12, borderRadius: "50%", background: GREEN, opacity: interpolate(Math.sin(frame / 5), [-1, 1], [0.4, 1]), boxShadow: `0 0 10px ${GREEN}` }} />
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#E6E8EE" }}>{liveLabel}</div>
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff", lineHeight: 1 }}>{nf(rtSubs)}</div>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 20, color: "#9AA0B0", marginBottom: 22 }}>{liveUnit}</div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 90 }}>
                {Array.from({ length: 42 }, (_, i) => {
                  const appear = interpolate(frame - start - i * 0.8, [0, 6], [0, 1], clamp);
                  const wave = interpolate(Math.sin((frame - i * 1.4) / 4), [-1, 1], [0.35, 1]);
                  const trend = 0.4 + (i / 42) * 0.6;
                  const h = 90 * trend * wave * appear;
                  return <div key={i} style={{ flex: 1, height: Math.max(3, h), background: i > 34 ? GREEN : CYAN, borderRadius: 2, opacity: 0.5 + wave * 0.5 }} />;
                })}
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 18, color: "#9AA0B0", marginTop: 10 }}>{liveFoot}</div>
            </div>
          </div>

          <div style={{ marginTop: 4 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[GREEN, CYAN]} spread={160} />
          </div>
          <div style={{ marginTop: 16, fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#fff", textAlign: "center", textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 14}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={GREEN} at="50% 38%" />
    </AbsoluteFill>
  );
};

export const painelDefaults: Props = {
  title: "10.000 visualizações · +250 inscritos",
  impactFrame: 70,
  durF: 150,

  header: "Estatísticas do canal",
  periodo: "Últimos 28 dias",
  chartPre: "Seu canal teve",
  chartValue: 10000,
  chartPos: "visualizações",
  liveLabel: "Em tempo real",
  liveValue: 12000,
  liveUnit: "Inscritos",
  liveFoot: "3.000 nas últimas 48h",
  transparent: false,
};
