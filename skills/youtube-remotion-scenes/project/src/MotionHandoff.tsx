import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Scrim, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const ZAP = "#22C35E";

export const handoffSchema = z.object({
  cliente: z.string().default("CLIENTE"),
  ia: z.string().default("IA"),
  humano: z.string().default("ATENDENTE"),
  rotuloCorte: z.string().default("CORTA O PRÓPRIO CANAL"),
  rotuloVolta: z.string().default("resolveu → devolve pra IA"),
  impactFrame: z.number().default(52),
  durF: z.number().default(180),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof handoffSchema>;

const CLI = { x: 300, y: 660 };
const IAN = { x: 960, y: 660 };
const HUM = { x: 1560, y: 300 };

const Pulsos: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number };
  frame: number; start: number; end: number; color: string; arc?: number; n?: number }> = ({
  from, to, frame, start, end, color, arc = 0, n = 5,
}) => {
  if (frame < start || frame > end) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t = (((frame - start) * 0.026 + i / n) % 1);
        const x = from.x + (to.x - from.x) * t;
        const y = from.y + (to.y - from.y) * t + arc * Math.sin(Math.PI * t);
        const o = interpolate(t, [0, 0.08, 0.9, 1], [0, 1, 1, 0], clamp);
        return <circle key={i} cx={x} cy={y} r={10} fill={color} opacity={o} filter="url(#fx-ho)" />;
      })}
    </>
  );
};

export const MotionHandoff: React.FC<Props> = ({
  cliente, ia, humano, rotuloCorte, rotuloVolta, impactFrame, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.8, pulse: 0.12 });

  const nasce = spring({ frame: frame - 1, fps, config: { damping: 14, mass: 0.5, stiffness: 180 } });
  const op = interpolate(frame, [0, 8, durF - 10, durF - 1], [0, 1, 1, 0], clamp);

  const corte = interpolate(frame - impactFrame, [0, 7], [0, 1], { ...clamp, easing: SNAP });
  const desvioIni = impactFrame + 8;
  const desvio = interpolate(frame, [desvioIni, desvioIni + 26], [0, 1], { ...clamp, easing: OUT });
  const humanoOn = interpolate(frame, [desvioIni + 20, desvioIni + 34], [0, 1], clamp);
  const respIni = desvioIni + 34;
  const voltaIni = respIni + 40;
  const volta = interpolate(frame, [voltaIni, voltaIni + 26], [0, 1], { ...clamp, easing: OUT });

  const No: React.FC<{ p: { x: number; y: number }; label: string; cor: string; on: number; r?: number; sub?: string }> = ({
    p, label, cor, on, r = 96, sub,
  }) => (
    <div style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${interpolate(nasce, [0, 1], [0.78, 1], clamp)})` }}>
      <div style={{
        width: r * 2, height: r * 2, borderRadius: "50%", marginLeft: -r, marginTop: -r,
        border: `4px solid ${on > 0.2 ? cor : "rgba(124,138,147,0.66)"}`,
        boxShadow: on > 0.2 ? `0 0 ${34 + 34 * on}px ${cor}66, inset 0 0 30px ${cor}22` : "0 0 18px rgba(124,138,147,0.2)",
        background: on > 0.2
          ? `radial-gradient(circle at 50% 40%, ${cor}33, rgba(11,13,18,0.94))`
          : "radial-gradient(circle at 50% 40%, rgba(124,138,147,0.12), rgba(11,13,18,0.96))",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: SANS, fontWeight: 800, fontSize: r > 80 ? 40 : 30,
        color: on > 0.2 ? "#fff" : "#7C8A93", textAlign: "center", lineHeight: 1.1, padding: 10, boxSizing: "border-box",
      }}>{label}</div>
      {sub ? (
        <div style={{
          position: "absolute", left: -r, top: r + 14, width: r * 2, textAlign: "center",
          fontFamily: SANS, fontWeight: 700, fontSize: 22, color: "#8FA3AD", letterSpacing: 1.5,
        }}>{sub}</div>
      ) : null}
    </div>
  );

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={KIN.cyan} />}
      {transparent && <Scrim cx={46} cy={34} rx={58} ry={44} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg style={{ position: "absolute", inset: 0 }} viewBox="0 0 1920 1080">
          <defs><GlowDefs id="fx-ho" std={5} /></defs>

          <line x1={CLI.x + 96} y1={CLI.y} x2={IAN.x - 96} y2={IAN.y}
            stroke={ZAP} strokeWidth={6} opacity={0.5} />
          <Pulsos from={{ x: CLI.x + 96, y: CLI.y }} to={{ x: IAN.x - 96, y: IAN.y }}
            frame={frame} start={8} end={impactFrame + 2} color={ZAP} />

          {corte > 0.01 && (
            <>
              <line x1={IAN.x - 150} y1={IAN.y - 66 * corte} x2={IAN.x - 150} y2={IAN.y + 66 * corte}
                stroke={KIN.red} strokeWidth={11} strokeLinecap="round" filter="url(#fx-ho)" />
              <line x1={IAN.x - 178} y1={IAN.y - 40 * corte} x2={IAN.x - 122} y2={IAN.y + 40 * corte}
                stroke={KIN.red} strokeWidth={6} opacity={0.85} />
            </>
          )}

          {desvio > 0.01 && (() => {
            const x0 = IAN.x - 150, y0 = IAN.y;
            const x1 = HUM.x, y1 = HUM.y + 96;
            const cx = (x0 + x1) / 2, cy = y0 - 300;
            const d = `M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`;
            return (
              <>
                <path d={d} stroke={KIN.gold} strokeWidth={7} fill="none" filter="url(#fx-ho)"
                  strokeDasharray={2400} strokeDashoffset={2400 * (1 - desvio)} opacity={0.95} />
                <Pulsos from={{ x: x0, y: y0 }} to={{ x: x1, y: y1 }} frame={frame}
                  start={desvioIni + 10} end={respIni + 40} color={KIN.gold} arc={-230} n={4} />
              </>
            );
          })()}

          {frame > respIni && (
            <>
              <path d={`M ${HUM.x - 96} ${HUM.y} Q ${760} ${180} ${CLI.x} ${CLI.y - 96}`}
                stroke={ZAP} strokeWidth={6} fill="none" opacity={interpolate(frame - respIni, [0, 14], [0, 0.85], clamp)}
                strokeDasharray={2600} strokeDashoffset={2600 * (1 - interpolate(frame - respIni, [0, 26], [0, 1], { ...clamp, easing: OUT }))} />
              <Pulsos from={{ x: HUM.x - 96, y: HUM.y }} to={{ x: CLI.x, y: CLI.y - 96 }}
                frame={frame} start={respIni + 12} end={durF} color={ZAP} arc={-150} n={3} />
            </>
          )}

          {volta > 0.01 && (
            <path d={`M ${HUM.x - 40} ${HUM.y + 96} Q ${1360} ${560} ${IAN.x + 96} ${IAN.y - 30}`}
              stroke={KIN.cyan} strokeWidth={4} fill="none" strokeDasharray="14 12"
              opacity={0.8 * volta} filter="url(#fx-ho)" />
          )}
        </svg>

        <No p={CLI} label={cliente} cor={ZAP} on={1} r={96} />
        <No p={IAN} label={ia} cor={KIN.cyan} on={frame < impactFrame ? 1 : 0.05 + volta * 0.95} r={104}
          sub={frame >= impactFrame && frame < voltaIni ? "OFF" : undefined} />
        <No p={HUM} label={humano} cor={KIN.gold} on={humanoOn} r={96} sub="inbox" />

        {frame > impactFrame + 4 && frame < voltaIni && (
          <div style={{
            position: "absolute", left: IAN.x - 150, top: IAN.y + 150, transform: "translate(-50%, 0)",
            fontFamily: SANS, fontWeight: 800, fontSize: 34, color: KIN.red, letterSpacing: 1,
            textShadow: "0 0 3px #000, 0 6px 20px rgba(0,0,0,0.9)", whiteSpace: "nowrap",
            opacity: interpolate(frame - impactFrame, [4, 12], [0, 1], clamp),
          }}>{rotuloCorte}</div>
        )}
        {volta > 0.2 && (
          <div style={{
            position: "absolute", left: 1290, top: 610,
            fontFamily: SANS, fontWeight: 700, fontSize: 30, color: KIN.cyan,
            textShadow: "0 0 3px #000, 0 6px 20px rgba(0,0,0,0.9)", opacity: volta,
          }}>{rotuloVolta}</div>
        )}
      </div>

      <div style={{ position: "absolute", left: `${(IAN.x - 150) / 19.2}%`, top: `${IAN.y / 10.8}%` }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, KIN.gold]} spread={190} count={14} />
      </div>
      <Flash opacity={flash} color={KIN.red} at={`${(IAN.x - 150) / 19.2}% ${IAN.y / 10.8}%`} />
    </AbsoluteFill>
  );
};

export const handoffDefaults: Props = {
  cliente: "CLIENTE",
  ia: "IA",
  humano: "ATENDENTE",
  rotuloCorte: "CORTA O PRÓPRIO CANAL",
  rotuloVolta: "resolveu → devolve pra IA",
  impactFrame: 52,
  durF: 180,
};
