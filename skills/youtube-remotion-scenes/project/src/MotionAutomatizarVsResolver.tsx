import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const autoResolveSchema = z.object({
  labelA: z.string().default("AUTOMATIZAR"),
  subA: z.string().default("responde e empurra"),
  labelB: z.string().default("RESOLVER"),
  subB: z.string().default("fecha o problema"),
  contador: z.number().default(1238),
  contadorSuf: z.string().default("respostas"),
  contadorNota: z.string().default("— e nenhum problema fechado"),
  acoes: z.array(z.string()).default(["ENTENDEU", "AGIU NO CRM", "AVISOU O TIME"]),
  premio: z.string().default("PROBLEMA RESOLVIDO"),
  impactFrame: z.number().default(96),
  durF: z.number().default(150),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof autoResolveSchema>;

export const MotionAutomatizarVsResolver: React.FC<Props> = ({
  labelA, subA, labelB, subB, contador, contadorSuf, contadorNota, acoes, premio, impactFrame, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.4, pulse: 0.13 });

  const nasce = spring({ frame: frame - 1, fps, config: { damping: 14, mass: 0.5, stiffness: 180 } });
  const op = interpolate(frame, [0, 8, durF - 10, durF - 1], [0, 1, 1, 0], clamp);

  const morre = interpolate(frame - impactFrame, [2, 22], [0, 1], { ...clamp, easing: OUT });

  const N_MSG = 4;
  const msgs = Array.from({ length: N_MSG }, (_, i) => {
    const t = (frame * 0.0085 + i / N_MSG) % 1;
    return { t, x: 60 + t * 820, op: interpolate(t, [0, 0.08, 0.78, 1], [0, 1, 1, 0], clamp), i };
  });

  const total = countUp(frame, 6, 70, contador);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={KIN.green} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>

        <div style={{
          position: "absolute", left: 0, top: 0, width: 960, height: "100%",
          filter: `saturate(${1 - morre * 0.9}) brightness(${1 - morre * 0.45})`,
          opacity: interpolate(nasce, [0, 1], [0, 1], clamp),
        }}>
          <div style={{
            position: "absolute", left: 96, top: 168, fontFamily: SANS, fontWeight: 800, fontSize: 62,
            color: "#8B98A1", letterSpacing: 2, textShadow: "0 6px 22px rgba(0,0,0,0.8)",
          }}>{labelA}</div>
          <div style={{ position: "absolute", left: 98, top: 244, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "#5F6D77" }}>{subA}</div>

          <div style={{
            position: "absolute", left: 60, top: 520, width: 840, height: 8, borderRadius: 4,
            background: "linear-gradient(90deg, rgba(124,138,147,0.05), rgba(124,138,147,0.45), rgba(124,138,147,0.05))",
          }} />
          {msgs.map((m) => (
            <div key={m.i} style={{
              position: "absolute", left: m.x, top: 446, width: 186, height: 72, borderRadius: 12,
              border: "3px solid rgba(139,152,161,0.78)", background: "rgba(16,20,26,0.94)",
              boxShadow: "0 0 18px rgba(139,152,161,0.22)",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              fontFamily: SANS, fontWeight: 700, fontSize: 23, color: "#96A3AC",
              opacity: m.op,

              filter: `blur(${interpolate(m.t, [0, 0.3, 0.75, 1], [0, 1.5, 1.5, 0], clamp)}px)`,
            }}>respondida ✓</div>
          ))}
          <div style={{
            position: "absolute", left: 828, top: 430, width: 132, height: 210,
            background: "linear-gradient(90deg, rgba(11,13,18,0), rgba(11,13,18,1) 70%)",
          }} />
          <div style={{
            position: "absolute", left: 96, top: 636, fontFamily: SANS, fontWeight: 800, fontSize: 78,
            color: "#7C8A93", letterSpacing: -1,
          }}>{Math.round(total).toLocaleString("pt-BR")}</div>
          <div style={{ position: "absolute", left: 100, top: 726, fontFamily: SANS, fontWeight: 600, fontSize: 28, color: "#5F6D77" }}>
            {contadorSuf} {contadorNota}
          </div>
        </div>

        <div style={{
          position: "absolute", left: 958, top: 90, bottom: 90, width: 4,
          background: `linear-gradient(180deg, transparent, ${KIN.green}${morre > 0.3 ? "CC" : "55"}, transparent)`,
          boxShadow: `0 0 ${18 + 30 * morre}px ${KIN.green}66`,
        }} />

        <div style={{ position: "absolute", left: 960, top: 0, width: 960, height: "100%",
          opacity: interpolate(nasce, [0, 1], [0, 1], clamp) }}>
          <div style={{
            position: "absolute", left: 96, top: 168, fontFamily: SANS, fontWeight: 800, fontSize: 62,
            color: KIN.green, letterSpacing: 2, textShadow: `0 0 26px ${KIN.green}55, 0 6px 22px rgba(0,0,0,0.8)`,
            transform: `scale(${1 + pulse * 0.7})`, transformOrigin: "left center",
          }}>{labelB}</div>
          <div style={{ position: "absolute", left: 98, top: 244, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "#8FB9A2" }}>{subB}</div>

          {acoes.map((a, i) => {
            const sp = spring({ frame: frame - (26 + i * 16), fps, config: { damping: 12, mass: 0.5, stiffness: 190 } });
            const x = interpolate(sp, [0, 1], [230, 0], clamp);
            const o = interpolate(sp, [0, 0.25], [0, 1], clamp);
            return (
              <div key={i} style={{
                position: "absolute", left: 96 + x, top: 330 + i * 92, width: 470, height: 72, borderRadius: 14,
                border: `3px solid ${KIN.green}`, background: `linear-gradient(150deg, ${KIN.green}22, rgba(11,13,18,0.9))`,
                boxShadow: `0 0 24px ${KIN.green}44`, opacity: o,
                display: "flex", alignItems: "center", gap: 16, paddingLeft: 22, boxSizing: "border-box",
                fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff",
                filter: `blur(${interpolate(sp, [0, 0.55, 1], [3.5, 1.2, 0], clamp)}px)`,
              }}>
                <svg width="30" height="24" viewBox="0 0 30 24"><path d="M2 13l8 8L28 3" stroke={KIN.green} strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {a}
              </div>
            );
          })}

          {frame >= impactFrame - 4 && (
            <div style={{
              position: "absolute", left: 96, top: 636,
              transform: `scale(${interpolate(spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }), [0, 0.5, 1], [1.9, 0.95, 1], clamp)})`,
              transformOrigin: "left center",
              opacity: interpolate(frame - impactFrame, [-4, 2], [0, 1], clamp),
            }}>
              <div style={{
                padding: "16px 30px", borderRadius: 16, border: `4px solid ${KIN.green}`,
                background: `${KIN.green}1F`, boxShadow: `0 0 46px ${KIN.green}66`,
                fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "#fff", letterSpacing: 1,
                display: "inline-block",
              }}>{premio}</div>
            </div>
          )}
        </div>
      </div>

      <div style={{ position: "absolute", left: "68%", top: "62%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.green, "#fff"]} spread={220} count={16} />
      </div>
      <Flash opacity={flash} color={KIN.green} at="68% 60%" />
    </AbsoluteFill>
  );
};

export const autoResolveDefaults: Props = {
  labelA: "AUTOMATIZAR",
  subA: "responde e empurra",
  labelB: "RESOLVER",
  subB: "fecha o problema",
  contador: 1238,
  contadorSuf: "respostas",
  contadorNota: "— e nenhum problema fechado",
  acoes: ["ENTENDEU", "AGIU NO CRM", "AVISOU O TIME"],
  premio: "PROBLEMA RESOLVIDO",
  impactFrame: 96,
  durF: 150,
};
