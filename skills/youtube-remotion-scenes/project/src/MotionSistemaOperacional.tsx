import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const soSchema = z.object({
  titulo: z.string().default("SISTEMA OPERACIONAL"),
  humano: z.string().default("VOCÊ (SER HUMANO)"),
  ladoAtitulo: z.string().default("OPERAÇÃO DIRETA"),
  ladoBtitulo: z.string().default("OBSERVABILIDADE & GOVERNANÇA"),
  ladoA: z.array(z.object({ at: z.number(), label: z.string() })).default([
    { at: 30, label: "CRM" }, { at: 38, label: "AGENDA" }, { at: 46, label: "LISTA" },
    { at: 54, label: "AGENTES" }, { at: 62, label: "FOLLOW-UP" }, { at: 70, label: "BASE" },
    { at: 78, label: "CANAIS" }, { at: 86, label: "ATENDENTES" },
  ]),
  ladoB: z.array(z.object({ at: z.number(), label: z.string() })).default([
    { at: 110, label: "DASHBOARD" }, { at: 124, label: "INBOX" },
    { at: 138, label: "GOVERNANÇA" }, { at: 152, label: "CHAT AO VIVO" },
  ]),
  impactFrame: z.number().default(170),
  durF: z.number().default(240),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof soSchema>;

const Chip: React.FC<{ label: string; at: number; frame: number; fps: number; cor: string; w: number }> = ({
  label, at, frame, fps, cor, w,
}) => {
  const sp = spring({ frame: frame - at, fps, config: { damping: 12, mass: 0.45, stiffness: 210 } });
  const o = interpolate(sp, [0, 0.3], [0, 1], clamp);
  const s = interpolate(sp, [0, 0.55, 1], [0.55, 1.12, 1], clamp);
  const salto = interpolate(frame - at, [0, 7, 30], [0, 1, 0], clamp);
  return (
    <div style={{
      width: w, height: 66, borderRadius: 13, opacity: o, transform: `scale(${s})`,

      border: `2.5px solid ${cor}`,
      background: `linear-gradient(155deg, ${cor}1E, rgba(11,13,18,0.92))`,
      boxShadow: `0 0 ${13 + 22 * salto}px ${cor}55`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#fff", letterSpacing: 0.5,
    }}>{label}</div>
  );
};

export const MotionSistemaOperacional: React.FC<Props> = ({
  titulo, humano, ladoAtitulo, ladoBtitulo, ladoA, ladoB, impactFrame, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.0, pulse: 0.1 });

  const nasce = spring({ frame: frame - 1, fps, config: { damping: 15, mass: 0.5, stiffness: 170 } });
  const op = interpolate(frame, [0, 9, durF - 12, durF - 1], [0, 1, 1, 0], clamp);

  const laje = interpolate(frame, [10, 34], [0, 1], { ...clamp, easing: OUT });

  const viva = interpolate(frame - impactFrame, [0, 12], [0, 1], { ...clamp, easing: SNAP });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={KIN.gold} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <Stage3D perspective={1150} rotX={9} originY={46}>
          <div style={{
            position: "absolute", left: "50%", top: "50%", width: 1560, height: 300,
            marginLeft: -780, marginTop: -150, transformStyle: "preserve-3d",
            transform: `translate3d(0, -10px, 0) scale(${interpolate(nasce, [0, 1], [0.9, 1], clamp) + pulse * 0.3})`,
          }}>
            <div style={{
              position: "absolute", inset: 0, borderRadius: 22, overflow: "hidden",
              clipPath: `inset(0 ${(1 - laje) * 100}% 0 0)`,
              border: `3px solid ${KIN.gold}${viva > 0.4 ? "" : "99"}`,
              background: "linear-gradient(180deg, rgba(24,28,36,0.96), rgba(13,16,21,0.96))",
              boxShadow: `0 0 ${26 + 44 * viva}px ${KIN.gold}44, 0 34px 70px rgba(0,0,0,0.66)`,
            }}>
              <div style={{
                position: "absolute", left: 0, right: 0, top: 14, textAlign: "center",
                fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: KIN.gold,
              }}>{titulo}</div>
              <div style={{
                position: "absolute", left: "50%", top: 62, bottom: 18, width: 2,
                background: `linear-gradient(180deg, transparent, ${KIN.gold}66, transparent)`,
              }} />
              <div style={{ position: "absolute", left: 26, top: 66, width: 728 }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 21, color: "#9AA7B0", letterSpacing: 2, marginBottom: 10 }}>{ladoAtitulo}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {ladoA.map((c, i) => <Chip key={i} label={c.label} at={c.at} frame={frame} fps={fps} cor={KIN.gold} w={172} />)}
                </div>
              </div>
              <div style={{ position: "absolute", left: 806, top: 66, width: 728 }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 21, color: "#9AA7B0", letterSpacing: 2, marginBottom: 10 }}>{ladoBtitulo}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {ladoB.map((c, i) => <Chip key={i} label={c.label} at={c.at} frame={frame} fps={fps} cor={KIN.cyan} w={230} />)}
                </div>
              </div>
            </div>
            <div style={{
              position: "absolute", left: 0, right: 0, bottom: -18, height: 18,
              background: "linear-gradient(180deg, rgba(0,0,0,0.7), rgba(0,0,0,0.95))",
              borderRadius: "0 0 20px 20px", clipPath: `inset(0 ${(1 - laje) * 100}% 0 0)`,
            }} />
          </div>

          <div style={{
            position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%) translate3d(0, -290px, 60px)",
            opacity: interpolate(nasce, [0, 1], [0, 1], clamp),
          }}>
            <div style={{
              padding: "16px 40px", borderRadius: 18, border: `3px solid ${KIN.green}`,
              background: `linear-gradient(160deg, ${KIN.green}22, rgba(11,13,18,0.94))`,
              boxShadow: `0 0 34px ${KIN.green}55`, whiteSpace: "nowrap",
              fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: 1,
            }}>{humano}</div>
          </div>

          <div style={{
            position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%) translate3d(0, 300px, 60px)",
            opacity: interpolate(nasce, [0, 1], [0, 1], clamp), display: "flex", gap: 22, alignItems: "center",
          }}>
            <div style={{
              width: 132, height: 132, borderRadius: "50%", border: `4px solid ${KIN.cyan}`,
              boxShadow: `0 0 44px ${KIN.cyan}55, inset 0 0 26px ${KIN.cyan}22`,
              background: "radial-gradient(circle at 50% 40%, rgba(77,208,225,0.26), rgba(11,13,18,0.94))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: SANS, fontWeight: 800, fontSize: 44, color: KIN.cyan,
            }}>IA</div>
            <div style={{
              padding: "14px 30px", borderRadius: 16, border: "3px solid rgba(154,167,176,0.7)",
              background: "rgba(14,17,23,0.9)", boxShadow: "0 0 20px rgba(154,167,176,0.18)",
              fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "#B7C3CB", whiteSpace: "nowrap",
            }}>DADOS · CONVERSAS · LEADS</div>
          </div>
        </Stage3D>

        {viva > 0.05 && (
          <svg style={{ position: "absolute", inset: 0 }} viewBox="0 0 1920 1080">
            <defs><GlowDefs id="fx-so" std={5} /></defs>
            {Array.from({ length: 6 }, (_, i) => {
              const sobe = i % 2 === 0;
              const t = (((frame - impactFrame) * 0.016 + i / 6) % 1);
              const y = sobe ? interpolate(t, [0, 1], [830, 250]) : interpolate(t, [0, 1], [250, 830]);
              const x = 560 + i * 160;
              const o = interpolate(t, [0, 0.1, 0.88, 1], [0, 1, 1, 0], clamp) * viva;
              return <circle key={i} cx={x} cy={y} r={9} fill={sobe ? KIN.cyan : KIN.green} opacity={o} filter="url(#fx-so)" />;
            })}
          </svg>
        )}
      </div>

      <div style={{ position: "absolute", left: "50%", top: "50%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.cyan]} spread={260} count={16} />
      </div>
      <Flash opacity={flash} color={KIN.gold} />
    </AbsoluteFill>
  );
};

export const soDefaults: Props = {
  titulo: "SISTEMA OPERACIONAL",
  humano: "VOCÊ (SER HUMANO)",
  ladoAtitulo: "OPERAÇÃO DIRETA",
  ladoBtitulo: "OBSERVABILIDADE & GOVERNANÇA",
  ladoA: [
    { at: 30, label: "CRM" }, { at: 38, label: "AGENDA" }, { at: 46, label: "LISTA" },
    { at: 54, label: "AGENTES" }, { at: 62, label: "FOLLOW-UP" }, { at: 70, label: "BASE" },
    { at: 78, label: "CANAIS" }, { at: 86, label: "ATENDENTES" },
  ],
  ladoB: [
    { at: 110, label: "DASHBOARD" }, { at: 124, label: "INBOX" },
    { at: 138, label: "GOVERNANÇA" }, { at: 152, label: "CHAT AO VIVO" },
  ],
  impactFrame: 170,
  durF: 240,
};
