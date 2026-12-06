import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SUCK, SNAP, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

export const termSchema = z.object({
  title: z.string().default("Onde abrir o terminal no seu PC"),
  impactFrame: z.number().default(104),

  durF: z.number().default(150),

  ordem: z.array(z.string()).default(["macos", "windows", "linux"]),

  nomes: z.array(z.string()).default([]),
  hints: z.array(z.string()).default([]),

  pecaFrames: z.array(z.number()).default([]),

  escala: z.number().default(1),
});
type Props = z.infer<typeof termSchema>;

const OSES: Record<string, { name: string; accent: string; keys: string[]; hint: string; prompt: string; cursor: string }> = {
  macos: { name: "macOS", accent: KIN.gold, keys: ["⌘", "Espaço"], hint: "digite “Terminal” + Enter", prompt: "voce ~ %", cursor: KIN.green },
  windows: { name: "Windows", accent: KIN.cyan, keys: ["⊞ Win"], hint: "digite “powershell” + Enter", prompt: "PS C:\\Users\\você>", cursor: KIN.cyan },
  linux: { name: "Linux", accent: KIN.green, keys: ["Ctrl", "Alt", "T"], hint: "abre direto", prompt: "você@vps:~$", cursor: KIN.green },
};
const ORDEM_PADRAO = ["macos", "windows", "linux"];

const CARD_W = 500, CARD_H = 408, GAP = 44;

export const MotionAbrirTerminal: React.FC<Props> = ({
  title, impactFrame, durF, ordem, nomes, hints, pecaFrames, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { pulse: 0.05, shake: 4 });

  const lista = ((ordem.length ? ordem : ORDEM_PADRAO)
    .map((k) => OSES[k.trim().toLowerCase()])
    .filter(Boolean));
  const oses = lista.length ? lista : ORDEM_PADRAO.map((k) => OSES[k]);
  const temBeats = pecaFrames.length >= oses.length * 2;

  const titleIn = interpolate(frame, [0, 14], [0, 1], clamp);
  const blink = Math.sin(frame / 3.5) > 0 ? 1 : 0.15;

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));

  const vida = interpolate(frame, [durF - SAIDA, durF], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: KIN.bg, overflow: "hidden", opacity: vida }}>
      <AbsoluteFill style={{ background: `radial-gradient(60% 60% at 50% 46%, ${KIN.cyan}12, transparent 72%)` }} />
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${KIN.grid}22 1px, transparent 1px), linear-gradient(90deg, ${KIN.grid}22 1px, transparent 1px)`, backgroundSize: "60px 60px", opacity: 0.5 }} />

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala * (1 + pulse)})` }}>
        {title ? (
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: "#fff", textAlign: "center", marginBottom: 42, opacity: titleIn, transform: `translateY(${(1 - titleIn) * -18}px)`, textShadow: "0 6px 24px rgba(0,0,0,0.6)", letterSpacing: 0.3 }}>
            {title.split(" ").map((w, i) => (
              <span key={i} style={{ color: w.toLowerCase() === "terminal" ? KIN.gold : "#fff" }}>{w} </span>
            ))}
          </div>
        ) : null}

        <div style={{ display: "flex", gap: GAP, justifyContent: "center" }}>
          {oses.map((os, i) => {

            const Fi = temBeats ? pecaFrames[i * 2] : 14 + i * 12;
            const nome = i < nomes.length ? nomes[i] : os.name;
            const dica = i < hints.length ? hints[i] : os.hint;
            const drop = spring({ frame: frame - Fi, fps, config: { damping: 13, mass: 0.6, stiffness: 150 } });
            const suck = interpolate(frame - Fi, [0, 14], [0, 1], { ...clamp, easing: SUCK });
            const cardY = interpolate(drop, [0, 1], [-70, 0]);
            const cardScale = interpolate(drop, [0, 1], [0.78, 1]);
            const cardOp = interpolate(frame - Fi, [0, 8], [0, 1], clamp);

            const keysStart = temBeats ? pecaFrames[i * 2 + 1] : Fi + 16;

            const passo = temBeats ? 2 : 7;
            const termF = keysStart + (temBeats ? (os.keys.length - 1) * passo + 2 : os.keys.length * 7 + 6);

            const termOpen = spring({
              frame: frame - termF, fps,
              config: temBeats ? { damping: 13, mass: 0.32, stiffness: 320 } : { damping: 12, mass: 0.5, stiffness: 190 },
            });
            const termScale = interpolate(termOpen, [0, 1], [0, 1]);
            const lit = frame >= termF + (temBeats ? 3 : 6);

            return (
              <div key={i} style={{ width: CARD_W, opacity: cardOp, transform: `translateY(${cardY}px) scale(${cardScale})` }}>
                <div style={{ height: CARD_H, background: "#12151E", borderRadius: 26, border: `1.6px solid ${lit ? os.accent : "#262C3B"}`, boxShadow: lit ? `0 0 34px ${os.accent}44, 0 24px 60px rgba(0,0,0,0.5)` : "0 20px 50px rgba(0,0,0,0.45)", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", padding: "34px 30px", transition: "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 26 }}>
                    <div style={{ width: 15, height: 15, borderRadius: "50%", background: os.accent, boxShadow: `0 0 12px ${os.accent}` }} />
                    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#fff" }}>{nome}</div>
                  </div>

                  <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 30, minHeight: 74 }}>
                    {os.keys.map((k, ki) => {
                      const pF = keysStart + ki * passo;
                      const press = spring({ frame: frame - pF, fps, config: { damping: 9, mass: 0.4, stiffness: 240 } });
                      const dip = interpolate(press, [0, 0.4, 1], [1, 0.82, 1]);
                      const glow = interpolate(frame - pF, [0, 3, 12], [0, 1, 0.25], clamp);
                      const shown = frame >= pF - 2;
                      return (
                        <div key={ki} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#fff", padding: "14px 20px", minWidth: 54, textAlign: "center", background: "#1C2130", borderRadius: 12, border: `1.5px solid ${glow > 0.1 ? os.accent : "#2C3346"}`, boxShadow: `0 4px 0 #0A0D14, 0 0 ${glow * 20}px ${os.accent}${glow > 0.1 ? "88" : "00"}`, transform: `scale(${shown ? dip : 0.6})`, opacity: shown ? 1 : 0 }}>{k}</div>
                          {ki < os.keys.length - 1 && <span style={{ fontFamily: SANS, fontSize: 30, color: "#5A6376", fontWeight: 700 }}>+</span>}
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ width: "100%", transform: `scale(${termScale})`, transformOrigin: "center 30%", opacity: termOpen > 0.02 ? 1 : 0 }}>
                    <div style={{ background: "#0A0C11", borderRadius: 14, border: "1px solid #222839", overflow: "hidden", boxShadow: `0 0 ${lit ? 20 : 0}px ${os.accent}33` }}>
                      <div style={{ height: 34, background: "#171B26", display: "flex", alignItems: "center", paddingLeft: 14, gap: 8, borderBottom: "1px solid #222839" }}>
                        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
                          <div key={c} style={{ width: 12, height: 12, borderRadius: "50%", background: c }} />
                        ))}
                      </div>
                      <div style={{ padding: "22px 20px", minHeight: 96, fontFamily: MONO, fontSize: 22, color: "#D7DBE6", display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ color: os.cursor }}>{os.prompt}</span>
                        <span style={{ display: "inline-block", width: 12, height: 24, background: os.cursor, opacity: lit ? blink : 0 }} />
                      </div>
                    </div>
                  </div>

                  {dica ? (
                    <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, color: "#8A93A6", marginTop: 22, textAlign: "center", opacity: interpolate(frame - termF, [4, 14], [0, 1], clamp) }}>{dica}</div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 10 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.cyan, KIN.gold]} spread={200} count={16} />
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={KIN.cyan} />
    </AbsoluteFill>
  );
};

export const termDefaults: Props = {
  title: "Onde abrir o terminal no seu PC",
  impactFrame: 104,
  durF: 150,
  ordem: ORDEM_PADRAO,
  nomes: [],
  hints: [],
  pecaFrames: [],
  escala: 1,
};
