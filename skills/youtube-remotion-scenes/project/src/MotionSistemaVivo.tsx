import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const sistemaVivoSchema = z.object({
  title: z.string().default("SISTEMA VIVO"),
  highlight: z.string().default("VIVO"),
  nodes: z.number().default(7),
  impactFrame: z.number().default(40),
  colorA: z.string().default(KIN.green),
  colorB: z.string().default(KIN.cyan),
  durF: z.number().default(96),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof sistemaVivoSchema>;

const split = (p: string, h: string) => {
  if (!h) return [p, "", ""] as const;
  const i = p.toLowerCase().indexOf(h.toLowerCase());
  return i < 0 ? ([p, "", ""] as const)
    : ([p.slice(0, i), p.slice(i, i + h.length), p.slice(i + h.length)] as const);
};

export const MotionSistemaVivo: React.FC<Props> = ({
  title, highlight, nodes, impactFrame, colorA, colorB, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.2, pulse: 0.1,
  });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const SP = atTop ? 96 : 168;
  const VW = SP * (nodes - 1) + (atTop ? 140 : 240);
  const VH = atTop ? 210 : 360;
  const R = atTop ? 15 : 26;
  const baseY = VH - (atTop ? 34 : 58);

  const pos = Array.from({ length: nodes }, (_, i) => {
    const x = (VW - SP * (nodes - 1)) / 2 + i * SP;

    const alvoY = baseY - (atTop ? 46 : 78) - Math.sin(i * 1.15 + 0.4) * (atTop ? 40 : 70);
    const delay = i * 4;

    const rise = spring({ frame: frame - delay - 4, fps, config: { damping: 13, mass: 0.55, stiffness: 170 } });
    const y = interpolate(rise, [0, 1], [baseY, alvoY], clamp);

    const vida = interpolate(frame - delay, [8, 26], [0, 1], { ...clamp, easing: OUT });

    const breath = 1 + Math.sin((frame - delay) / 11) * 0.045 * vida;
    return { x, y, vida, breath, delay };
  });

  const edges: [number, number][] = [];
  for (let i = 0; i < nodes - 1; i++) edges.push([i, i + 1]);
  for (let i = 0; i + 3 < nodes; i += 3) edges.push([i, i + 3]);

  const fontSize = atTop ? 50 : 88;
  const halo = transparent
    ? "0 0 2px #000, 0 0 5px #000, 0 0 14px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.95)"
    : "0 6px 24px rgba(0,0,0,0.85)";
  const paint = interpolate(frame - impactFrame, [3, 15], [0, 1], { ...clamp, easing: OUT });
  const [before, hit, after] = split(title, highlight);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 60 : 0, paddingLeft: atTop ? 88 : 0,
      }}
    >
      {!transparent && <Vignette color={colorA} />}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          transformOrigin: atTop ? "top left" : "center",
          opacity: op, display: "flex", flexDirection: "column",
          alignItems: atTop ? "flex-start" : "center", gap: atTop ? 10 : 22,
        }}
      >
        <svg width={VW} height={VH} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="sv-glow" std={atTop ? 3 : 5} />
            <linearGradient id="sv-edge" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={colorA} />
              <stop offset="100%" stopColor={colorB} />
            </linearGradient>
          </defs>

          {edges.map(([a, b], k) => {
            const start = Math.max(pos[a].delay, pos[b].delay) + 14;
            const draw = interpolate(frame - start, [0, 14], [0, 1], { ...clamp, easing: OUT });
            if (draw <= 0.001) return null;
            const x1 = pos[a].x, y1 = pos[a].y, x2 = pos[b].x, y2 = pos[b].y;
            const len = Math.hypot(x2 - x1, y2 - y1);
            return (
              <line
                key={`e${k}`} x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="url(#sv-edge)" strokeWidth={atTop ? 2 : 3} strokeLinecap="round"
                strokeDasharray={len} strokeDashoffset={len * (1 - draw)}
                opacity={0.55 + draw * 0.35} filter="url(#sv-glow)"
              />
            );
          })}

          {edges.map(([a, b], k) => {
            const start = Math.max(pos[a].delay, pos[b].delay) + 26;
            if (frame < start) return null;
            const t = (((frame - start) / 26) + k * 0.23) % 1;
            const x = pos[a].x + (pos[b].x - pos[a].x) * t;
            const y = pos[a].y + (pos[b].y - pos[a].y) * t;
            const fade = interpolate(t, [0, 0.15, 0.85, 1], [0, 1, 1, 0], clamp);
            return (
              <circle key={`p${k}`} cx={x} cy={y} r={atTop ? 3.5 : 5.5}
                fill={k % 2 ? colorB : colorA} opacity={fade} filter="url(#sv-glow)" />
            );
          })}

          {pos.map((p, i) => {
            const w = interpolate(p.vida, [0, 1], [atTop ? 30 : 50, R * 2], clamp);
            const h = interpolate(p.vida, [0, 1], [atTop ? 42 : 70, R * 2], clamp);
            const rad = interpolate(p.vida, [0, 1], [4, R], clamp);
            const fill = p.vida < 0.5 ? "#39404E" : (i % 2 ? colorB : colorA);
            return (
              <g key={`n${i}`} transform={`translate(${p.x}, ${p.y}) scale(${p.breath})`}>
                {p.vida > 0.15 && (
                  <circle r={R * (1.9 + p.vida * 0.5)} fill={i % 2 ? colorB : colorA}
                    opacity={0.13 * p.vida} />
                )}
                <rect
                  x={-w / 2} y={-h / 2} width={w} height={h} rx={rad} ry={rad}
                  fill={fill} opacity={interpolate(p.vida, [0, 1], [0.85, 1], clamp)}
                  filter={p.vida > 0.35 ? "url(#sv-glow)" : undefined}
                />
                {p.vida > 0.35 && (
                  <circle r={R * 1.55} fill="none" stroke={i % 2 ? colorB : colorA}
                    strokeWidth={atTop ? 1.4 : 2}
                    opacity={interpolate(p.vida, [0.35, 1], [0, 0.5], clamp)} />
                )}
              </g>
            );
          })}
        </svg>

        <div
          style={{
            position: "relative", fontFamily: SANS, fontWeight: 800, fontSize, lineHeight: 1.06,
            color: "#fff", textAlign: atTop ? "left" : "center", maxWidth: atTop ? 900 : 1400,
            textShadow: halo,
          }}
        >
          {before}
          <span style={{ position: "relative", display: "inline-block", whiteSpace: "pre-wrap",
            margin: "0 6px" }}>
            <span style={{ position: "relative", zIndex: 0, color: "#fff" }}>{hit}</span>
            <span style={{ position: "absolute", left: -6, top: "-0.05em", bottom: "10%", background: colorA,
              width: `calc(${paint * 100}% + 12px)`, borderRadius: 4, transform: "rotate(-0.6deg)",
              opacity: 0.95, zIndex: 1 }} />
            <span style={{ position: "absolute", left: 0, top: 0, width: `${paint * 100}%`,
              overflow: "hidden", zIndex: 2, color: "#0B0D12", whiteSpace: "pre", textShadow: "none" }}>
              {hit}
            </span>
          </span>
          {after}
        </div>
      </div>

      <div style={{ position: "absolute", left: "50%", top: atTop ? "32%" : "44%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[colorA, colorB]} spread={atTop ? 100 : 190} count={14} />
      </div>
      <Flash opacity={flash} color={colorA} at="50% 44%" />
    </AbsoluteFill>
  );
};

export const sistemaVivoDefaults: Props = {
  title: "SISTEMA VIVO",
  highlight: "VIVO",
  nodes: 7,
  impactFrame: 40,
  colorA: KIN.green,
  colorB: KIN.cyan,
  durF: 96,
  anchor: "center",
};
