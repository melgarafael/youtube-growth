import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const hudCustoSchema = z.object({
  title: z.string().default("SUA SEMANA"),
  unit: z.string().default("h"),
  steps: z.array(z.object({ at: z.number(), add: z.number(), label: z.string() })).default([
    { at: 0, add: 3, label: "reuniões" },
    { at: 220, add: 2, label: "coleta de info" },
    { at: 280, add: 6, label: "montar o agente" },
    { at: 640, add: 8, label: "n8n / follow-up" },
    { at: 810, add: 20, label: "semanas de espera" },
  ]),
  total: z.number().default(39),
  estouroFrame: z.number().default(1150),
  estouroLabel: z.string().default("TUDO DE NOVO"),
  durF: z.number().default(1230),
});
type Props = z.infer<typeof hudCustoSchema>;

export const HudCusto: React.FC<Props> = ({
  title, unit, steps, total, estouroFrame, estouroLabel, durF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const valor = steps.reduce((acc, s) => {
    const p = interpolate(frame - s.at, [0, 14], [0, 1], { ...clamp, easing: OUT });
    return acc + s.add * p;
  }, 0);

  const ultimo = steps.reduce<{ i: number; d: number } | null>((best, s, i) => {
    const d = frame - s.at;
    return d >= 0 && (!best || d < best.d) ? { i, d } : best;
  }, null);
  const brilho = ultimo ? interpolate(ultimo.d, [0, 6, 34], [0.5, 1, 0], clamp) : 0;

  const est = interpolate(frame - estouroFrame, [0, 8], [0, 1], clamp);
  const zera = interpolate(frame - estouroFrame - 12, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const tremor = est > 0 && est < 1 ? Math.sin(frame * 2.6) * 6 * (1 - est) : 0;
  const shakeEst = interpolate(frame - estouroFrame, [0, 14], [7, 0], clamp);
  const sx = frame >= estouroFrame && frame < estouroFrame + 14 ? Math.sin(frame * 3.3) * shakeEst : 0;

  const mostrado = valor * (1 - zera);
  const cor = est > 0.35 ? KIN.red : KIN.gold;
  const preenchido = Math.min(1, mostrado / Math.max(1, total));

  const opacidade =
    interpolate(frame, [0, 12], [0, 1], clamp) *
    interpolate(frame, [durF - 20, durF - 4], [1, 0], clamp) *
    (0.42 + brilho * 0.58 + est * 0.5);

  const pop = interpolate(
    spring({ frame: frame - (ultimo ? steps[ultimo.i].at : -999), fps,
      config: { damping: 10, mass: 0.5, stiffness: 240 } }),
    [0, 0.45, 1], [0, 0.07, 0], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <div
        style={{
          position: "absolute", top: 64, right: 74, width: 348,
          opacity: Math.min(1, opacidade),
          transform: `translate(${sx}px, ${tremor}px) scale(${1 + pop + est * 0.05})`,
          borderRadius: 18,
          background: "rgba(9,11,15,0.82)",
          border: `2px solid ${cor}${est > 0.35 ? "EE" : "77"}`,
          boxShadow: `0 18px 46px rgba(0,0,0,0.72), 0 0 ${18 + brilho * 26 + est * 40}px ${cor}55`,
          padding: "18px 20px 20px",
          backdropFilter: "blur(2px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: 0.8, color: "#B9B5A8" }}>
            {title}
          </span>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: cor, lineHeight: 1,
            textShadow: `0 0 ${10 + brilho * 20}px ${cor}88` }}>
            {Math.round(mostrado)}{unit}
          </span>
        </div>

        <div style={{ display: "flex", gap: 4, height: 14 }}>
          {Array.from({ length: 12 }, (_, k) => {
            const on = preenchido * 12 > k;
            return (
              <div key={k} style={{ flex: 1, borderRadius: 3,
                background: on ? cor : "rgba(255,255,255,0.10)",
                opacity: on ? 0.55 + brilho * 0.45 : 1,
                boxShadow: on ? `0 0 10px ${cor}66` : undefined }} />
            );
          })}
        </div>

        <div style={{ marginTop: 12, minHeight: 34, fontFamily: SANS, fontWeight: 600, fontSize: 28,
          color: est > 0.35 ? KIN.red : "#8E8A80", letterSpacing: 0.4 }}>
          {est > 0.35
            ? estouroLabel
            : ultimo
              ? `+${steps[ultimo.i].add}${unit} · ${steps[ultimo.i].label}`
              : ""}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const hudCustoDefaults: Props = {
  title: "SUA SEMANA",
  unit: "h",
  steps: hudCustoSchema.shape.steps.parse(undefined),
  total: 39,
  estouroFrame: 1150,
  estouroLabel: "TUDO DE NOVO",
  durF: 1230,
};

export const calcHudCusto = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 1230)),
});
