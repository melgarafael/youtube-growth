import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, OUT, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const agenteTestaSchema = z.object({
  impactFrame: z.number().default(72),

  acoes: z.array(z.object({ txt: z.string(), x: z.number(), y: z.number() })).default([
    { txt: "clica no botão", x: -430, y: -170 },
    { txt: "cria o lead", x: 120, y: -110 },
    { txt: "digita nome, telefone, e-mail", x: -150, y: 60 },
    { txt: "move o card", x: 400, y: 40 },
    { txt: "rola a tela", x: 60, y: 230 },
  ]),

  falhaEm: z.number().default(3),
  label: z.string().default(""),
  durF: z.number().default(110),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof agenteTestaSchema>;

export const MotionAgenteTesta: React.FC<Props> = ({
  impactFrame, acoes, falhaEm, label, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.8, pulse: 0 });
  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);
  const anchorY = anchor === "top" ? -120 : 0;
  const CX = 960, CY = 480 + anchorY;

  const passo = Math.max(8, Math.floor((impactFrame - 10) / acoes.length));
  const idx = Math.min(acoes.length - 1, Math.max(0, Math.floor((frame - 8) / passo)));
  const local = (frame - 8) % passo;
  const tMov = interpolate(local, [0, passo * 0.62], [0, 1], { ...clamp, easing: SUCK });
  const de = acoes[Math.max(0, idx - 1)] ?? acoes[0];
  const para = acoes[idx];
  const curX = frame < 8 ? -620 : interpolate(tMov, [0, 1], [de.x, para.x]);
  const curY = frame < 8 ? -300 : interpolate(tMov, [0, 1], [de.y, para.y]);

  const clicando = tMov > 0.94;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={KIN.cyan} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>

        <div style={{
          position: "absolute", left: CX - 700, top: CY - 340, width: 1400, height: 680,
          border: `2px solid rgba(77,208,225,0.4)`, borderRadius: 22,
          background: "linear-gradient(160deg, rgba(77,208,225,0.05), rgba(11,13,18,0.85))",
          boxShadow: "0 0 60px rgba(77,208,225,0.16) inset",
          opacity: interpolate(frame, [1, 9], [0, 1], clamp),
        }}>
          <div style={{ height: 54, borderBottom: "2px solid rgba(77,208,225,0.28)", display: "flex", alignItems: "center", gap: 12, padding: "0 22px" }}>
            {[KIN.red, KIN.gold, KIN.green].map((c) => (
              <span key={c} style={{ width: 15, height: 15, borderRadius: "50%", background: c, opacity: 0.85 }} />
            ))}
            <div style={{ flex: 1, height: 26, marginLeft: 14, borderRadius: 13, background: "rgba(77,208,225,0.12)", border: "1px solid rgba(77,208,225,0.3)" }} />
          </div>
          <div style={{ display: "flex", gap: 26, padding: 30 }}>
            {[0, 1, 2, 3].map((c) => (
              <div key={c} style={{ flex: 1, height: 540, borderRadius: 14, border: "2px dashed rgba(77,208,225,0.24)" }}>
                {[0, 1].map((k) => (
                  <div key={k} style={{ height: 92, margin: 16, borderRadius: 10, background: "rgba(77,208,225,0.08)", border: "1px solid rgba(77,208,225,0.22)" }} />
                ))}
              </div>
            ))}
          </div>
        </div>

        {acoes.map((a, i) => {
          const feito = i < idx || (i === idx && clicando);
          const nasce = interpolate(frame - (8 + i * passo), [0, 8], [0, 1], { ...clamp, easing: OUT });
          if (nasce <= 0.01 && !feito) return null;
          const falhou = frame >= impactFrame && i === falhaEm;
          const cor = falhou ? KIN.red : KIN.green;

          const onda = interpolate(frame - (8 + i * passo + passo * 0.62), [0, 14], [0, 1], clamp);
          return (
            <div key={i} style={{ position: "absolute", left: CX + a.x, top: CY + a.y, transform: "translate(-50%,-50%)" }}>
              {feito && onda < 1 && (
                <div style={{
                  position: "absolute", left: "50%", top: "50%", width: 40 + onda * 150, height: 40 + onda * 150,
                  marginLeft: -(40 + onda * 150) / 2, marginTop: -(40 + onda * 150) / 2,
                  borderRadius: "50%", border: `3px solid ${cor}`, opacity: (1 - onda) * 0.7,
                }} />
              )}
              <div style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "12px 20px", borderRadius: 12,
                background: `linear-gradient(150deg, ${falhou ? "rgba(228,87,76,0.24)" : "rgba(59,208,122,0.16)"}, rgba(11,13,18,0.92))`,
                border: `2px solid ${cor}`,
                boxShadow: `0 0 ${falhou ? 34 : 18}px ${cor}${falhou ? "AA" : "55"}`,
                opacity: feito ? 1 : 0.35,
                transform: `scale(${falhou ? interpolate(
                  spring({ frame: frame - impactFrame, fps, config: { damping: 8, mass: 0.5, stiffness: 240 } }),
                  [0, 0.45, 1], [1, 1.22, 1.08], { extrapolateLeft: "clamp" }) : 1})`,
              }}>
                <span style={{
                  width: 30, height: 30, borderRadius: "50%", background: cor, color: "#0B0D12",
                  fontFamily: SANS, fontWeight: 800, fontSize: 20, display: "flex",
                  alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>{falhou ? "✗" : feito ? "✓" : ""}</span>
                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, color: "#fff", whiteSpace: "nowrap" }}>{a.txt}</span>
              </div>
            </div>
          );
        })}

        <div style={{
          position: "absolute", left: CX + curX, top: CY + curY,
          transform: `translate(-4px,-2px) scale(${clicando ? 0.82 : 1})`,
          opacity: interpolate(frame, [4, 10], [0, 1], clamp),
          filter: "drop-shadow(0 0 12px rgba(255,255,255,0.85))",
        }}>
          <svg width={44} height={52} viewBox="0 0 44 52">
            <path d="M4 2 L4 40 L14 31 L21 47 L28 44 L21 28 L34 27 Z" fill="#fff" stroke="#0B0D12" strokeWidth={2.5} strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {label ? (
        <div style={{
          position: "absolute", left: 70, right: 70, bottom: anchor === "top" ? 200 : 70,
          textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 62, color: "#fff",
          letterSpacing: 1.3, textShadow: "0 6px 26px rgba(0,0,0,0.95)",
          opacity: interpolate(frame, [impactFrame - 4, impactFrame + 5], [0, 1], clamp),
          transform: `scale(${interpolate(
            spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
            [0, 0.45, 1], [0.9, 1.06, 1], { extrapolateLeft: "clamp" })})`,
        }}>{label}</div>
      ) : null}

      <div style={{ position: "absolute", left: `${50 + (acoes[falhaEm]?.x ?? 0) / 38}%`, top: "48%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, "#fff"]} spread={190} count={14} />
      </div>
      <Flash opacity={flash} color={KIN.red} at="50% 48%" />
    </AbsoluteFill>
  );
};

export const agenteTestaDefaults: Props = {
  impactFrame: 72,
  acoes: agenteTestaSchema.shape.acoes.parse(undefined),
  falhaEm: 3,
  label: "",
  durF: 110,
  anchor: "center",
};

export const calcAgenteTesta = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(24, Math.round(props.durF ?? 110)),
});
