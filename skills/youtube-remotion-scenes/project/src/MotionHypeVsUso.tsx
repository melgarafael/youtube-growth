import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const hypeVsUsoSchema = z.object({
  labelA: z.string(),
  labelB: z.string(),
  selo: z.string(),
  eixoX: z.string(),
  nota: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  scrim: z.boolean(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "right"]),
  scale: z.number(),
});
type Props = z.infer<typeof hypeVsUsoSchema>;

const DRAW = Easing.bezier(0.42, 0, 0.58, 1);

const hypeV = (t: number) => {
  if (t < 0.10) return 0.03 + (t / 0.10) * 0.05;
  if (t < 0.44) return 0.08 + Math.pow((t - 0.10) / 0.34, 1.75) * 0.90;
  if (t < 0.72) return 0.98 - Math.pow((t - 0.44) / 0.28, 1.6) * 0.92;
  return 0.06;
};

const usoV = (t: number) => 0.16 + Math.pow(t, 0.92) * 0.40;
const SELO_T = 0.80;

type Pt = { x: number; y: number };

const buildCurve = (f: (t: number) => number, x0: number, w: number, yTop: number, h: number) => {
  const N = 110;
  const pts: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    pts.push({ x: x0 + t * w, y: yTop + h - f(t) * h });
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  const len = cum[cum.length - 1];
  const d = pts
    .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const at = (u: number): Pt => {
    const target = Math.max(0, Math.min(1, u)) * len;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < target) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    const k = (target - cum[i - 1]) / seg;
    return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k };
  };
  return { d, len, at };
};

export const MotionHypeVsUso: React.FC<Props> = ({
  labelA, labelB, selo, eixoX, nota, impactFrame, durF, color, scrim, transparent, anchor, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atRight = transparent && anchor === "right";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atRight ? 1.9 : 3.4, pulse: 0.08,
  });

  const op = interpolate(frame, [1, 9, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const G = atRight
    ? { L: 1090, T: 115, W: 760, H: 500, plotT: 72, plotH: 320, legFs: 30, axFs: 28, seloFs: 38, sw: 5, gw: 16, notaGap: 56 }
    : { L: 250, T: 150, W: 1420, H: 780, plotT: 110, plotH: 470, legFs: 42, axFs: 36, seloFs: 66, sw: 7, gw: 23, notaGap: 78 };
  const PAD = 26;
  const plotX = PAD;
  const plotW = G.W - PAD * 2;
  const notaFs = fit(nota.length, G.W - 30, atRight ? 30 : 40, atRight ? 40 : 58, 0.70);

  const hype = buildCurve(hypeV, plotX, plotW, G.plotT, G.plotH);
  const uso = buildCurve(usoV, plotX, plotW, G.plotT, G.plotH);

  const dHypeAt = (f: number) => interpolate(f, [4, impactFrame - 2], [0, 1], { ...clamp, easing: DRAW });
  const dUsoAt = (f: number) => interpolate(f, [7, impactFrame + 16], [0, 1], clamp);
  const dHype = dHypeAt(frame);
  const dUso = dUsoAt(frame);

  const vHype = Math.abs(dHype - dHypeAt(frame - 1)) * hype.len;
  const vUso = Math.abs(dUso - dUsoAt(frame - 1)) * uso.len;
  const headH = hype.at(dHype);
  const headU = uso.at(dUso);

  const morto = interpolate(frame - impactFrame, [0, 9], [0, 1], clamp);

  const carimbo = spring({ frame: frame - impactFrame + 3, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } });

  const yOf = (v: number) => G.plotT + G.plotH - v * G.plotH;
  const seloX = plotX + plotW * SELO_T;
  const seloY = (yOf(hypeV(SELO_T)) + yOf(usoV(SELO_T))) / 2;

  const axisY = G.plotT + G.plotH;
  const nasce = (delay: number) =>
    spring({ frame: frame - delay, fps, config: { damping: 13, mass: 0.5, stiffness: 200 } });

  const eixo = nasce(0);
  const legA = nasce(1);
  const legB = nasce(4);

  const fx = G.L + seloX;
  const fy = G.T + seloY;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        fontFamily: SANS,
        opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      {!transparent && <Vignette color={color} />}
      {scrim && (
        atRight
          ? <Scrim cx={76.5} cy={33} rx={35} ry={41} intensity={0.86} />
          : <Scrim cx={50} cy={46} rx={45} ry={44} />
      )}

      <div
        style={{
          position: "absolute",
          left: G.L,
          top: G.T,
          width: G.W,
          height: G.H,
          transform: `scale(${scale * (1 + pulse)})`,
          transformOrigin: atRight ? "top left" : "center center",
        }}
      >
        {[
          { lab: labelA, c: KIN.gold, s: legA, x: 0, dim: morto * 0.62 },
          { lab: labelB, c: color, s: legB, x: 1, dim: 0 },
        ].map((p) => (
          <div
            key={p.x}
            style={{
              position: "absolute",
              left: p.x ? G.W / 2 + 6 : PAD,
              top: 4,
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: atRight ? "8px 18px" : "12px 26px",
              borderRadius: 999,
              border: `3px solid ${p.c}`,
              background: `linear-gradient(160deg, ${p.c}2E, ${KIN.bg}88)`,
              boxShadow: `0 0 26px ${p.c}55`,
              color: "#fff",
              fontWeight: 800,
              fontSize: G.legFs,
              letterSpacing: 1.2,
              whiteSpace: "nowrap",
              textShadow: "0 2px 10px rgba(0,0,0,0.9)",
              opacity: interpolate(p.s, [0, 1], [0, 1]) * (1 - p.dim),
              transform: `scale(${interpolate(p.s, [0, 0.6, 1], [0.7, 1.06, 1])})`,
              transformOrigin: "left center",
              filter: `grayscale(${p.dim})`,
            }}
          >
            <span style={{ width: G.legFs * 0.5, height: G.legFs * 0.5, borderRadius: 999, background: p.c, boxShadow: `0 0 14px ${p.c}` }} />
            {p.lab}
          </div>
        ))}

        <svg width={G.W} height={G.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[0.25, 0.5, 0.75].map((k) => (
            <line
              key={k}
              x1={plotX}
              y1={G.plotT + G.plotH * k}
              x2={plotX + plotW * interpolate(eixo, [0, 1], [0, 1])}
              y2={G.plotT + G.plotH * k}
              stroke={KIN.ink}
              strokeOpacity={0.34}
              strokeWidth={2}
              strokeDasharray="6 14"
            />
          ))}
          <line x1={plotX} y1={G.plotT - 8} x2={plotX} y2={axisY} stroke={KIN.ink} strokeWidth={3} strokeOpacity={interpolate(eixo, [0, 1], [0, 0.7])} />
          <line
            x1={plotX}
            y1={axisY}
            x2={plotX + plotW * interpolate(eixo, [0, 1], [0, 1])}
            y2={axisY}
            stroke={KIN.ink}
            strokeOpacity={0.7}
            strokeWidth={3}
          />

          <path d={uso.d} fill="none" stroke={color} strokeOpacity={0.18} strokeWidth={G.gw}
            strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={uso.len} strokeDashoffset={uso.len * (1 - dUso)} />
          <path d={uso.d} fill="none" stroke={color} strokeOpacity={0.95} strokeWidth={G.sw}
            strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={uso.len} strokeDashoffset={uso.len * (1 - dUso)} />

          <path d={hype.d} fill="none" stroke={KIN.gold} strokeOpacity={0.18 * (1 - morto)} strokeWidth={G.gw}
            strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={hype.len} strokeDashoffset={hype.len * (1 - dHype)} />
          <path d={hype.d} fill="none" stroke={KIN.gold} strokeOpacity={0.95 * (1 - morto)} strokeWidth={G.sw}
            strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={hype.len} strokeDashoffset={hype.len * (1 - dHype)} />
          <path d={hype.d} fill="none" stroke={KIN.red} strokeOpacity={0.62 * morto} strokeWidth={G.sw}
            strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={hype.len} strokeDashoffset={hype.len * (1 - dHype)} />

          {dHype > 0.01 && dHype < 0.999 && morto < 0.5 && (
            <>
              <ellipse cx={headH.x} cy={headH.y} rx={G.sw * 1.5} ry={G.sw * 1.5 + Math.min(26, vHype * 0.5)} fill={KIN.gold} fillOpacity={0.32} />
              <circle cx={headH.x} cy={headH.y} r={G.sw * 1.5} fill="#fff" />
            </>
          )}
          {dUso > 0.01 && dUso < 0.999 && (
            <>
              <ellipse cx={headU.x} cy={headU.y} rx={G.sw * 1.4 + Math.min(20, vUso * 0.6)} ry={G.sw * 1.4} fill={color} fillOpacity={0.34} />
              <circle cx={headU.x} cy={headU.y} r={G.sw * 1.5} fill="#fff" />
            </>
          )}
          {dUso >= 0.999 && (
            <circle cx={uso.at(1).x} cy={uso.at(1).y} r={G.sw * (1.5 + 0.35 * Math.sin(frame * 0.24))} fill={color} />
          )}
        </svg>

        <div style={{
          position: "absolute", left: plotX, top: axisY + 14, width: plotW, textAlign: "center",
          color: KIN.ink, fontWeight: 600, fontSize: G.axFs, letterSpacing: 3,
          textShadow: "0 2px 10px rgba(0,0,0,0.9)",
          opacity: interpolate(eixo, [0.3, 1], [0, 1], clamp),
        }}>
          {eixoX}
        </div>

        {carimbo > 0.02 && (
          <div style={{
            position: "absolute", left: seloX, top: seloY,
            transform: `translate(-50%, -50%) rotate(${interpolate(carimbo, [0, 1], [-19, -9])}deg) scale(${interpolate(carimbo, [0, 0.6, 1], [1.6, 0.94, 1])})`,
            padding: atRight ? "8px 20px" : "12px 30px", borderRadius: 10, lineHeight: 1,
            border: `4px solid ${KIN.red}`, color: KIN.red,
            fontWeight: 800, fontSize: G.seloFs, letterSpacing: 4,
            background: `${KIN.bg}DD`, boxShadow: `0 0 34px ${KIN.red}99`,
            opacity: interpolate(carimbo, [0, 0.3], [0, 1], clamp),
            whiteSpace: "nowrap",
          }}>
            {selo}
          </div>
        )}

        <div style={{
          position: "absolute", left: 15, width: G.W - 30, top: axisY + G.notaGap,
          textAlign: "center", color: color, fontWeight: 800, fontSize: notaFs,
          lineHeight: 1.15, letterSpacing: 0.4,
          whiteSpace: "nowrap",
          textShadow: `0 0 3px #000, 0 0 8px #000, 0 0 18px rgba(0,0,0,0.98), 0 6px 20px rgba(0,0,0,0.98), 0 0 30px ${color}55`,
          opacity: interpolate(frame - impactFrame, [8, 18], [0, 1], clamp),
        }}>
          {nota}
        </div>
      </div>

      <div style={{ position: "absolute", left: fx, top: fy }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, KIN.gold]}
          spread={atRight ? 95 : 165} count={12} />
      </div>
      <Flash opacity={flash} color={KIN.red} at={`${fx}px ${fy}px`} />
    </AbsoluteFill>
  );
};

export const hypeVsUsoDefaults: Props = {
  labelA: "HYPE",
  labelB: "USO REAL",
  selo: "MORTO",
  eixoX: "2023 → 2026",
  nota: "O HYPE MORREU. A FERRAMENTA NÃO.",
  impactFrame: 62,
  durF: 120,
  color: KIN.green,
  scrim: true,
  transparent: true,
  anchor: "right",
  scale: 1,
};
