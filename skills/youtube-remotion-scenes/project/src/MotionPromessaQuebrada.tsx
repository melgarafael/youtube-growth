import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const ZAP = "#22C35E";

export const promessaSchema = z.object({
  mode: z.enum(["flash", "completa"]).default("completa"),
  linha1: z.string().default("Vou conferir com o time"),
  linha2: z.string().default("e já te retorno 👍"),
  hora: z.string().default("10:42"),
  destino: z.string().default("INBOX DO TIME"),
  carimbo: z.string().default("MENTIRA"),
  legenda: z.string().default(""),
  impactFrame: z.number().default(62),
  durF: z.number().default(126),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof promessaSchema>;

const Feixe: React.FC<{ x0: number; x1: number; y: number; reach: number; decay: number; frame: number }> = ({
  x0, x1, y, reach, decay, frame,
}) => {
  const total = x1 - x0;
  const head = x0 + total * reach;
  const dots = 26;

  const arco = (t: number) => -78 * Math.sin(Math.PI * t);
  return (
    <svg style={{ position: "absolute", inset: 0, pointerEvents: "none" }} viewBox="0 0 1920 1080">
      <defs><GlowDefs id="fx-feixe" std={5} /></defs>
      {Array.from({ length: dots }, (_, i) => {
        const t = i / (dots - 1);
        const x = x0 + total * t;
        if (x > head) return null;

        const vivo = interpolate(decay, [0, 1], [1, 0], clamp) * interpolate(t, [0, 0.55], [1 - decay * 1.6, 1], clamp);
        const op = Math.max(0, Math.min(1, vivo));
        if (op <= 0.02) return null;

        const queda = decay > 0 ? interpolate(decay, [0, 1], [0, 90 + (i % 5) * 30], clamp) * (1 - t * 0.5) : 0;
        const r = interpolate(op, [0, 1], [2.5, 10]);
        return (
          <circle key={i} cx={x} cy={y + arco(t) + queda} r={r} fill={ZAP} opacity={op * 0.92} filter="url(#fx-feixe)" />
        );
      })}
      {decay < 0.35 && reach > 0.02 && reach < 0.999 && (
        <circle cx={head} cy={y + arco(reach)} r={16 + Math.sin(frame * 0.5) * 3} fill="#fff"
          opacity={0.9 * (1 - decay * 2.8)} filter="url(#fx-feixe)" />
      )}
    </svg>
  );
};

export const MotionPromessaQuebrada: React.FC<Props> = ({
  mode, linha1, linha2, hora, destino, carimbo, legenda, impactFrame, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flashMode = mode === "flash";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 4.0, pulse: 0.1 });

  const nasce = spring({ frame: frame - 1, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } });
  const op = interpolate(frame, [0, 7, durF - 9, durF - 1], [0, 1, 1, 0], clamp);

  const t0 = flashMode ? 6 : 26;
  const t1 = flashMode ? 20 : 54;
  const reach = interpolate(frame, [t0, t1], [0, 0.62], { ...clamp, easing: SUCK });
  const decay = interpolate(frame, [t1, t1 + (flashMode ? 8 : 16)], [0, 1], { ...clamp, easing: OUT });

  const balaoScale = interpolate(nasce, [0, 0.62, 1], [0.7, 1.05, 1], clamp) + pulse * 0.6;
  const balaoTilt = interpolate(nasce, [0, 1], [-3.4, -1.2], clamp);

  const racha = interpolate(frame - impactFrame, [0, 9], [0, 1], { ...clamp, easing: SNAP });

  const stampSp = spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.6, stiffness: 210 } });
  const stampScale = interpolate(stampSp, [0, 0.5, 1], [2.4, 0.94, 1], clamp);
  const stampOp = interpolate(frame - impactFrame, [0, 3], [0, 1], clamp);

  const inboxPulse = 0.5 + Math.sin(frame * 0.12) * 0.06;

  const BX = -250, BY = -70, BW = 700, BH = 240;
  const IX = 640, IY = 20;
  const FX0 = 960 + BX + BW / 2 + 30;
  const FX1 = 960 + IX - 160;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={ZAP} />}
      {!transparent && (
        <AbsoluteFill style={{
          backgroundImage: `linear-gradient(${KIN.grid}22 1px, transparent 1px), linear-gradient(90deg, ${KIN.grid}22 1px, transparent 1px)`,
          backgroundSize: "92px 92px",
          maskImage: "radial-gradient(58% 52% at 50% 50%, #000 30%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(58% 52% at 50% 50%, #000 30%, transparent 78%)",
        }} />
      )}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{
          position: "absolute", left: "50%", top: "50%",
          transform: `translate(-780px, -20px) scale(${interpolate(nasce, [0, 1], [0.8, 1], clamp)})`,
        }}>
          <div style={{
            width: 156, height: 156, borderRadius: "50%", marginLeft: -78, marginTop: -78,
            border: `3px solid ${KIN.cyan}`, boxShadow: `0 0 46px ${KIN.cyan}66, inset 0 0 30px ${KIN.cyan}22`,
            background: "radial-gradient(circle at 50% 40%, rgba(77,208,225,0.22), rgba(11,13,18,0.9))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: 46, color: KIN.cyan, letterSpacing: 1,
          }}>IA</div>
          <div style={{
            position: "absolute", left: -78, top: 92, width: 156, textAlign: "center",
            fontFamily: SANS, fontWeight: 700, fontSize: 22, color: "#8FA3AD", letterSpacing: 2,
          }}>O AGENTE</div>
        </div>

        <Feixe x0={FX0} x1={FX1} y={540 + IY + 34} reach={reach} decay={decay} frame={frame} />

        <div style={{
          position: "absolute", left: "50%", top: "50%",
          transform: `translate(${IX}px, ${IY}px)`,
          opacity: interpolate(nasce, [0, 1], [0, 1], clamp),
        }}>
          <div style={{
            width: 300, height: 208, marginLeft: -150, marginTop: -104, borderRadius: 20,

            border: "3px solid rgba(143,163,173,0.72)", background: "rgba(16,20,26,0.86)",
            boxShadow: "0 0 30px rgba(143,163,173,0.18), 0 24px 50px rgba(0,0,0,0.6)",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 78, color: "#5C6B75", opacity: inboxPulse }}>0</div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 21, color: "#8FA3AD", letterSpacing: 2 }}>{destino}</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 18, color: "#4A5761" }}>nenhum aviso chegou</div>
          </div>
        </div>

        <div style={{
          position: "absolute", left: "50%", top: "50%",
          transform: `translate(${BX}px, ${BY}px) translate(-50%, -50%) scale(${balaoScale}) rotate(${balaoTilt}deg)`,
        }}>
          <div style={{
            position: "relative", width: BW, height: BH, borderRadius: 34,
            background: `linear-gradient(160deg, ${ZAP}, #159B48)`,
            border: "3px solid rgba(255,255,255,0.30)",
            boxShadow: `0 0 60px ${ZAP}55, 0 30px 64px rgba(0,0,0,0.6)`,
            padding: "34px 42px", boxSizing: "border-box", overflow: "hidden",
          }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, lineHeight: 1.18, color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,0.35)" }}>
              {linha1}<br />{linha2}
            </div>
            <div style={{ position: "absolute", right: 30, bottom: 22, display: "flex", alignItems: "center", gap: 10,
              fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.82)" }}>
              {hora}
              <svg width="34" height="22" viewBox="0 0 34 22"><path d="M2 12l6 6L20 4" stroke="#BFEFFF" strokeWidth="3.4" fill="none" strokeLinecap="round" /><path d="M13 12l6 6L31 4" stroke="#BFEFFF" strokeWidth="3.4" fill="none" strokeLinecap="round" /></svg>
            </div>
            {racha > 0.01 && (
              <svg style={{ position: "absolute", inset: 0 }} viewBox={`0 0 ${BW} ${BH}`}>
                <path d={`M ${BW * 0.62} -8 L ${BW * 0.70} ${BH * 0.30} L ${BW * 0.60} ${BH * 0.50} L ${BW * 0.72} ${BH * 0.72} L ${BW * 0.66} ${BH + 8}`}
                  stroke="rgba(6,8,11,0.95)" strokeWidth={14 * racha} fill="none" strokeLinejoin="miter" />
                <path d={`M ${BW * 0.62} -8 L ${BW * 0.70} ${BH * 0.30} L ${BW * 0.60} ${BH * 0.50} L ${BW * 0.72} ${BH * 0.72} L ${BW * 0.66} ${BH + 8}`}
                  stroke="rgba(255,255,255,0.5)" strokeWidth={2.4 * racha} fill="none" strokeLinejoin="miter" />
                <path d={`M ${BW * 0.70} ${BH * 0.30} L ${BW * 0.92} ${BH * 0.20}`}
                  stroke="rgba(6,8,11,0.9)" strokeWidth={8 * racha} fill="none" />
                <path d={`M ${BW * 0.60} ${BH * 0.50} L ${BW * 0.40} ${BH * 0.62}`}
                  stroke="rgba(6,8,11,0.9)" strokeWidth={7 * racha} fill="none" />
              </svg>
            )}
          </div>
          <div style={{
            position: "absolute", left: -14, bottom: 26, width: 40, height: 40,
            background: "#159B48", clipPath: "polygon(100% 0, 100% 100%, 0 40%)",
          }} />
        </div>

        {stampOp > 0.01 && (
          <div style={{
            position: "absolute", left: "50%", top: "50%",
            transform: `translate(${BX - 170}px, ${BY + 168}px) translate(-50%, -50%) rotate(-11deg) scale(${stampScale})`,
            opacity: stampOp,
          }}>
            <div style={{
              padding: "12px 34px", border: `7px solid ${KIN.red}`, borderRadius: 12,
              fontFamily: SANS, fontWeight: 800, fontSize: 96, letterSpacing: 4, color: KIN.red,
              textShadow: `0 0 24px ${KIN.red}88`, boxShadow: `0 0 44px ${KIN.red}55`,
              background: "rgba(11,13,18,0.28)",
            }}>{carimbo}</div>
          </div>
        )}

        {legenda ? (
          <div style={{
            position: "absolute", left: 0, right: 0, bottom: 96, textAlign: "center",
            fontFamily: SANS, fontWeight: 700, fontSize: 40, color: "#D6DEE3",
            textShadow: "0 0 3px #000, 0 6px 22px rgba(0,0,0,0.9)",
            opacity: interpolate(frame - impactFrame, [6, 16], [0, 1], clamp),
          }}>{legenda}</div>
        ) : null}
      </div>

      <div style={{ position: "absolute", left: `${50 + (BX - 170) / 19.2}%`, top: `${50 + (BY + 168) / 10.8}%` }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, "#fff"]} spread={210} count={16} />
      </div>
      <Flash opacity={flash} color={KIN.red} at={`${50 + (BX - 170) / 19.2}% ${50 + (BY + 168) / 10.8}%`} />
    </AbsoluteFill>
  );
};

export const promessaDefaults: Props = {
  mode: "completa",
  linha1: "Vou conferir com o time",
  linha2: "e já te retorno 👍",
  hora: "10:42",
  destino: "INBOX DO TIME",
  carimbo: "MENTIRA",
  legenda: "",
  impactFrame: 62,
  durF: 126,
};
