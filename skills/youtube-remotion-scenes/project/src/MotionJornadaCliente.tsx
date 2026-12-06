import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, GlowDefs, KIN, OUT, SNAP } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const jornadaSchema = z.object({
  estagios: z.array(z.object({ at: z.number(), label: z.string() })).default([
    { at: 12, label: "CONHECE" },
    { at: 105, label: "INTERESSE" },
    { at: 315, label: "CONTATO" },
    { at: 506, label: "RELACIONAMENTO" },
    { at: 1109, label: "FECHAMENTO" },
  ]),
  cintaAt: z.number().default(1180),
  cintaDe: z.number().default(2),
  cintaLabel: z.string().default("O CRM ATUA AQUI"),
  foraLabel: z.string().default("MARKETING"),
  durF: z.number().default(1260),
  side: z.enum(["top", "bottom"]).default("top"),
});
type Props = z.infer<typeof jornadaSchema>;

export const MotionJornadaCliente: React.FC<Props> = ({
  estagios, cintaAt, cintaDe, cintaLabel, foraLabel, durF, side,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = estagios.length;

  const op = interpolate(frame, [0, 18, durF - 22, durF - 2], [0, 1, 1, 0], clamp);

  const W = 1500, X0 = (1920 - W) / 2;
  const passo = W / (n - 1);
  const Y = side === "top" ? 132 : 940;

  const ats = estagios.map((e) => e.at);
  const leadX = interpolate(frame, ats, estagios.map((_, i) => X0 + i * passo), { ...clamp, easing: OUT });

  const cinta = interpolate(frame - cintaAt, [0, 20], [0, 1], { ...clamp, easing: SNAP });

  return (
    <AbsoluteFill style={{ opacity: op, pointerEvents: "none" }}>
      <div style={{
        position: "absolute", left: 0, right: 0, top: side === "top" ? 0 : 830, height: 250,
        background: side === "top"
          ? "linear-gradient(180deg, rgba(9,11,15,0.82) 0%, rgba(9,11,15,0.55) 62%, rgba(9,11,15,0) 100%)"
          : "linear-gradient(0deg, rgba(9,11,15,0.82) 0%, rgba(9,11,15,0.55) 62%, rgba(9,11,15,0) 100%)",
      }} />

      <svg style={{ position: "absolute", inset: 0 }} viewBox="0 0 1920 1080">
        <defs><GlowDefs id="fx-jor" std={5} /></defs>
        <line x1={X0} y1={Y} x2={X0 + W} y2={Y} stroke="#2E3A45" strokeWidth={5} strokeLinecap="round" />
        <line x1={X0} y1={Y} x2={leadX} y2={Y} stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round"
          opacity={0.85} filter="url(#fx-jor)" />

        {cinta > 0.01 && (
          <>
            <rect x={X0 + cintaDe * passo - 118} y={Y - 96} width={(n - 1 - cintaDe) * passo + 236} height={188}
              rx={22} fill={`${KIN.gold}12`} stroke={KIN.gold} strokeWidth={4 * cinta}
              opacity={cinta} filter="url(#fx-jor)" />
            <rect x={X0 - 118} y={Y - 96} width={cintaDe * passo - 8} height={188}
              rx={22} fill="rgba(9,11,15,0.55)" stroke="#3A4550" strokeWidth={2} opacity={cinta * 0.9} />
          </>
        )}

        <circle cx={leadX} cy={Y} r={17} fill="#fff" filter="url(#fx-jor)" />
        <circle cx={leadX} cy={Y} r={17 + ((frame % 34) * 1.1)} fill="none" stroke={KIN.cyan} strokeWidth={2.5}
          opacity={interpolate(frame % 34, [0, 33], [0.6, 0], clamp)} />
      </svg>

      {estagios.map((e, i) => {
        const sp = spring({ frame: frame - e.at, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } });
        const nasceu = interpolate(sp, [0, 1], [0, 1], clamp);

        const salto = interpolate(frame - e.at, [0, 8, 34], [0, 1, 0], clamp);
        const dentro = i >= cintaDe;
        const cor = cinta > 0.4 ? (dentro ? KIN.gold : "#6E7C85") : KIN.cyan;
        const base = 0.5 + 0.5 * salto;
        return (
          <div key={i} style={{
            position: "absolute", left: X0 + i * passo, top: Y,
            transform: `translate(-50%, -50%) scale(${interpolate(sp, [0, 0.55, 1], [0.6, 1.1, 1], clamp)})`,
            opacity: nasceu,
          }}>
            <div style={{
              padding: "14px 22px", borderRadius: 14,
              border: `3px solid ${cor}`, background: "rgba(11,13,18,0.92)",
              boxShadow: `0 0 ${16 + 30 * salto}px ${cor}${dentro || cinta < 0.4 ? "77" : "33"}, 0 14px 30px rgba(0,0,0,0.6)`,
              fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 1,
              color: cinta > 0.4 && !dentro ? "#8A98A1" : "#fff",
              whiteSpace: "nowrap", opacity: base + 0.35,
            }}>{e.label}</div>
          </div>
        );
      })}

      {cinta > 0.15 && (
        <>
          <div style={{
            position: "absolute", left: X0 + cintaDe * passo - 118 + ((n - 1 - cintaDe) * passo + 236) / 2,
            top: Y + 108, transform: "translate(-50%, 0)",
            fontFamily: SANS, fontWeight: 800, fontSize: 34, color: KIN.gold, letterSpacing: 2,
            textShadow: "0 0 3px #000, 0 6px 20px rgba(0,0,0,0.9)", opacity: cinta, whiteSpace: "nowrap",
          }}>{cintaLabel}</div>
          <div style={{

            position: "absolute", left: Math.max(190, X0 + (cintaDe * passo - 8) / 2 - 118), top: Y + 108,
            transform: "translate(-50%, 0)",
            fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#6E7C85", letterSpacing: 1.2,
            textShadow: "0 0 3px #000", opacity: cinta * 0.9, whiteSpace: "nowrap",
          }}>{foraLabel}</div>
        </>
      )}
    </AbsoluteFill>
  );
};

export const jornadaDefaults: Props = {
  estagios: [
    { at: 12, label: "CONHECE" },
    { at: 105, label: "INTERESSE" },
    { at: 315, label: "CONTATO" },
    { at: 506, label: "RELACIONAMENTO" },
    { at: 1109, label: "FECHAMENTO" },
  ],
  cintaAt: 1180,
  cintaDe: 2,
  cintaLabel: "O CRM ATUA AQUI",
  foraLabel: "MARKETING",
  durF: 1260,
  side: "top",
};
