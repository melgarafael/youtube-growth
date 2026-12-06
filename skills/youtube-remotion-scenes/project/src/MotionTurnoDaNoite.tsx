import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, Flash, GlowDefs, KIN, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const CEU_TOPO = "#0A1220";
const CEU_BASE = "#131C2C";
const HORIZONTE = "#3A4557";

export const turnoSchema = z.object({
  deHora: z.number().default(22),
  ateHora: z.number().default(6),

  barras: z.number().default(46),

  total: z.number().default(191),
  totalLabel: z.string().default("COMMITS"),

  revelaTotal: z.boolean().default(false),

  legenda: z.string().default("VOCÊ NÃO ESTAVA LÁ"),
  impactFrame: z.number().default(58),
  durF: z.number().default(96),
  color: z.string().default(KIN.green),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof turnoSchema>;

export const MotionTurnoDaNoite: React.FC<Props> = ({
  deHora, ateHora, barras, total, totalLabel, revelaTotal, legenda,
  impactFrame, durF, color, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.4 : revelaTotal ? 3.2 : 1.8,
    pulse: revelaTotal ? 0.15 : 0.05,
  });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.6 : 1;
  const VW = 1700 * S, VH = 860 * S;
  const BASE_Y = VH - 150 * S;
  const X0 = 90 * S, X1 = VW - 90 * S;
  const W = X1 - X0;
  const BW = (W / barras) * 0.66;
  const passo = W / barras;

  const horas = (ateHora - deHora + 24) % 24;
  const tNoite = interpolate(frame, [8, revelaTotal ? impactFrame : durF - 12], [0, 1], clamp);
  const horaAtual = (deHora + horas * tNoite) % 24;
  const hh = String(Math.floor(horaAtual)).padStart(2, "0");
  const mm = String(Math.floor((horaAtual % 1) * 60)).padStart(2, "0");

  const alturaDe = (i: number) => {
    const env = Math.sin((i / barras) * Math.PI) ** 0.7;
    const ruido = ((i * 137 + 41) % 100) / 100;
    return (0.22 + 0.78 * env) * (0.55 + 0.45 * ruido);
  };
  const H_MAX = BASE_Y - 210 * S;

  const cordilheira = Array.from({ length: barras }, (_, i) => {
    const nasce = 1 + (i / barras) * ((revelaTotal ? impactFrame : durF - 14) - 10);
    const p = spring({ frame: frame - nasce, fps, config: { damping: 16, mass: 0.5, stiffness: 170 } });
    if (p <= 0.002) return null;
    const h = H_MAX * alturaDe(i) * p;

    const idade = Math.max(0, frame - nasce);
    const quente = interpolate(idade, [0, 14], [1, 0], clamp);
    return { x: X0 + i * passo + (passo - BW) / 2, h, quente };
  });

  const nTotal = Math.round(countUp(frame, impactFrame - 12, 26, total));
  const totalOp = revelaTotal ? interpolate(frame - impactFrame + 12, [0, 6], [0, 1], clamp) : 0;
  const totalIn = spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
  const totalScale = revelaTotal ? interpolate(totalIn, [0, 0.55, 1], [1, 1.16, 1], clamp) : 1;

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 92 : 0, paddingLeft: atTop ? 72 : 0,
    }}>
      {!transparent && <Vignette color={color} />}
      {atTop && <Scrim cx={44} cy={30} rx={58} ry={34} />}
      <div style={{ position: "relative", transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, opacity: op }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="tn-glow" std={6 * S} />
            <GlowDefs id="tn-glow-s" std={2.4 * S} />
            <linearGradient id="tn-ceu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CEU_TOPO} />
              <stop offset="100%" stopColor={CEU_BASE} />
            </linearGradient>
            <linearGradient id="tn-barra" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={color} stopOpacity="0.45" />
              <stop offset="100%" stopColor={color} stopOpacity="1" />
            </linearGradient>
          </defs>

          <rect x={0} y={0} width={VW} height={BASE_Y} fill="url(#tn-ceu)" opacity={transparent ? 0.82 : 1} />

          {Array.from({ length: 34 }, (_, i) => {
            const sx = ((i * 271 + 53) % 1000) / 1000 * VW;
            const sy = ((i * 419 + 137) % 1000) / 1000 * (BASE_Y * 0.62);
            const r = 1.2 + ((i * 73) % 3) * 0.7;
            return <circle key={i} cx={sx} cy={sy} r={r * S} fill="#93A3BC"
              opacity={(0.25 + ((i * 31) % 60) / 100) * (1 - tNoite * 0.85)} />;
          })}

          {cordilheira.map((b, i) => b === null ? null : (
            <g key={i}>
              <rect x={b.x} y={BASE_Y - b.h} width={BW} height={b.h} rx={3 * S}
                fill="url(#tn-barra)" />
              {b.quente > 0.02 ? (
                <rect x={b.x} y={BASE_Y - b.h - 3 * S} width={BW} height={6 * S} rx={3 * S}
                  fill="#EAFBF1" opacity={b.quente} filter="url(#tn-glow)" />
              ) : null}
            </g>
          ))}

          <line x1={X0 - 30 * S} y1={BASE_Y} x2={X1 + 30 * S} y2={BASE_Y}
            stroke={HORIZONTE} strokeWidth={3 * S} />

          {Array.from({ length: horas + 1 }, (_, i) => {
            const x = X0 + (W / horas) * i;
            const h = (deHora + i) % 24;
            const passou = tNoite >= i / horas;
            return (
              <g key={`h-${i}`} opacity={passou ? 0.9 : 0.28}>
                <line x1={x} y1={BASE_Y} x2={x} y2={BASE_Y + 12 * S} stroke={HORIZONTE} strokeWidth={2 * S} />
                <text x={x} y={BASE_Y + 40 * S} textAnchor="middle" fontFamily={SANS} fontWeight={600}
                  fontSize={20 * S} fill={passou ? "#9AA5B8" : "#57627A"}>{String(h).padStart(2, "0")}h</text>
              </g>
            );
          })}
        </svg>

        <div style={{
          position: "absolute", right: 40 * S, top: 30 * S, textAlign: "right",
          fontFamily: SANS, fontWeight: 800, color: "#C9D1DE",
          textShadow: "0 3px 14px rgba(0,0,0,0.95)",
        }}>
          <div style={{ fontSize: 62 * S, lineHeight: 1, letterSpacing: 2 * S }}>{hh}:{mm}</div>
        </div>

        {legenda ? (
          <div style={{
            position: "absolute", left: 44 * S, top: 34 * S,
            fontFamily: SANS, fontWeight: 800, fontSize: 30 * S, color: "#8A93A5",
            letterSpacing: 5 * S, opacity: interpolate(frame, [1, 7], [0, 1], clamp),
            textShadow: "0 3px 14px rgba(0,0,0,0.95)",
          }}>{legenda}</div>
        ) : null}

        {revelaTotal ? (
          <div style={{
            position: "absolute", left: "50%", top: "40%",
            transform: `translate(-50%,-50%) scale(${totalScale})`, opacity: totalOp,
            textAlign: "center", fontFamily: SANS, fontWeight: 800,
            textShadow: "0 6px 30px rgba(0,0,0,0.95)",
          }}>
            <div style={{ fontSize: 178 * S, color, lineHeight: 0.94, letterSpacing: -2 * S }}>{nTotal}</div>
            <div style={{ fontSize: 40 * S, color: "#E6E8EE", letterSpacing: 9 * S, marginTop: 6 * S }}>
              {totalLabel}
            </div>
          </div>
        ) : null}
      </div>
      {revelaTotal ? (
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, KIN.cyan]}
          count={14} spread={170 * S} />
      ) : null}
      <Flash opacity={flash * (revelaTotal ? 1 : 0.4)} color={color} at="50% 42%" />
    </AbsoluteFill>
  );
};

export const turnoDefaults: Props = {
  deHora: 22,
  ateHora: 6,
  barras: 46,
  total: 191,
  totalLabel: "COMMITS",
  revelaTotal: false,
  legenda: "VOCÊ NÃO ESTAVA LÁ",
  impactFrame: 58,
  durF: 96,
  color: KIN.green,
  anchor: "center",
};
