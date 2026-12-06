import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, PISO, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { depthBlur, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const SLOP_A = "#7C4DFF";
const SLOP_B = "#B14DFF";

export const appGenericoSchema = z.object({
  mode: z.enum(["clone", "espelho", "montagem", "desliga"]).default("clone"),
  impactFrame: z.number().default(24),

  itens: z.array(z.string()).default(["Dashboard", "CRM", "Chat ao vivo", "Canais", "Agente de IA", "Contatos"]),

  labelA: z.string().default("2025"),
  labelB: z.string().default("HOJE"),
  label: z.string().default(""),
  durF: z.number().default(54),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof appGenericoSchema>;

const TelaApp: React.FC<{ w: number; h: number; itens: string[]; acesos: number; dim?: number; vivoFrame?: number }> = ({
  w, h, itens, acesos, dim = 0, vivoFrame,
}) => {
  const side = Math.round(w * 0.22);
  const head = Math.round(h * 0.13);
  const vivo = vivoFrame !== undefined;
  const f = vivoFrame ?? 0;
  const accent = vivo ? KIN.green : SLOP_B;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", filter: dim ? `saturate(${1 - dim * 0.75}) brightness(${1 - dim * 0.4})` : undefined }}>
      <div style={{ width: side, height: "100%", background: "linear-gradient(180deg, #171233, #0E0A1F)", padding: Math.round(h * 0.05), boxSizing: "border-box" }}>
        <div style={{ width: "62%", height: Math.round(h * 0.05), borderRadius: 4, background: vivo ? accent : `linear-gradient(90deg, ${SLOP_A}, ${SLOP_B})`, marginBottom: Math.round(h * 0.06) }} />
        {itens.map((it, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: Math.round(w * 0.016), marginBottom: Math.round(h * 0.045), opacity: i < acesos ? 1 : 0.24 }}>
            <div style={{ width: Math.round(h * 0.035), height: Math.round(h * 0.035), borderRadius: 3, background: i < acesos ? accent : "#3A3160" }} />
            <div style={{ height: Math.round(h * 0.026), width: `${44 + ((i * 13) % 30)}%`, borderRadius: 3, background: i < acesos ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.2)" }} />
          </div>
        ))}
      </div>
      <div style={{ flex: 1, height: "100%", background: "linear-gradient(160deg, #150F2E 0%, #0C0918 60%)", position: "relative" }}>
        <div style={{ height: head, borderBottom: "1px solid rgba(124,77,255,0.28)", display: "flex", alignItems: "center", padding: `0 ${Math.round(w * 0.03)}px` }}>
          <div style={{ height: Math.round(head * 0.42), width: "34%", borderRadius: 5, background: "rgba(255,255,255,0.14)" }} />
        </div>
        {vivo ? (
          <div style={{ display: "flex", flexDirection: "column", gap: Math.round(h * 0.038), padding: Math.round(w * 0.03) }}>
            {[0, 1, 2, 3, 4].map((i) => {

              const larg = 30 + 46 * (0.5 + 0.5 * Math.sin(f * 0.14 + i * 1.7));
              const puls = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(f * 0.26 + i * 0.9));
              return (
                <div key={i} style={{
                  height: Math.round(h * 0.075), borderRadius: 5, position: "relative", overflow: "hidden",
                  background: "rgba(59,208,122,0.08)", border: `1px solid ${KIN.green}44`,
                }}>
                  <div style={{
                    position: "absolute", left: 0, top: 0, bottom: 0, width: `${larg}%`,
                    background: `linear-gradient(90deg, ${KIN.green}, ${KIN.green}55)`,
                    opacity: puls, boxShadow: `0 0 ${Math.round(h * 0.024)}px ${KIN.green}99`,
                  }} />
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: Math.round(w * 0.022), padding: Math.round(w * 0.03) }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{
                height: Math.round(h * 0.22), borderRadius: Math.round(h * 0.03),
                background: `linear-gradient(145deg, ${SLOP_A}44, ${SLOP_B}18)`,
                border: `1px solid ${SLOP_A}55`,
                boxShadow: `0 0 ${Math.round(h * 0.03)}px ${SLOP_A}33 inset`,
              }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const Interruptor: React.FC<{ w: number; h: number; t: number; rotulo: string; fs: number }> = ({ w, h, t, rotulo, fs }) => {
  const cw = Math.round(h * 0.13);
  const ch = Math.round(h * 0.062);
  const k = ch - 8;
  const off = t > 0.5;
  return (
    <div style={{
      position: "absolute", right: Math.round(w * 0.028), top: Math.round(h * 0.032),
      display: "flex", alignItems: "center", gap: Math.round(w * 0.012),
    }}>
      <div style={{
        fontFamily: SANS, fontWeight: 800, fontSize: fs, letterSpacing: 2,
        color: off ? "#fff" : "rgba(255,255,255,0.42)",
        textShadow: off ? "0 0 18px rgba(0,0,0,0.9)" : undefined,
      }}>{rotulo}</div>
      <div style={{
        width: cw, height: ch, borderRadius: ch / 2, position: "relative", boxSizing: "border-box",
        background: off ? "#1C1620" : "rgba(59,208,122,0.20)",
        border: `2px solid ${off ? "rgba(255,255,255,0.34)" : KIN.green}`,
        boxShadow: off ? "inset 0 3px 10px rgba(0,0,0,0.85)" : `0 0 ${Math.round(h * 0.022)}px ${KIN.green}88`,
      }}>
        <div style={{
          position: "absolute", top: 4, width: k, height: k, borderRadius: k / 2,
          left: interpolate(t, [0, 1], [cw - k - 4, 4]),
          background: off ? "linear-gradient(180deg, #C9C4BD, #8C877F)" : `linear-gradient(180deg, #FFFFFF, ${KIN.green})`,
          boxShadow: "0 3px 8px rgba(0,0,0,0.7)",
        }} />
      </div>
    </div>
  );
};

export const MotionAppGenerico: React.FC<Props> = ({
  mode, impactFrame, itens, labelA, labelB, label, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 4.2, pulse: 0 });

  const op = interpolate(frame, [1, 7, durF - 8, durF - 2], [0, 1, 1, 0], clamp);
  const anchorY = anchor === "top" ? -130 : 0;

  const atTop = Boolean(transparent) && anchor === "top";

  const S = atTop ? 0.66 : 1;

  const TX = atTop ? 442 - (960 + 37 * S) : 0;
  const TY = atTop ? 340 - (540 - 80 * S) : 0;

  const HIT = mode === "desliga" ? KIN.green : SLOP_B;

  const N = 6;

  const TW = mode === "clone" ? 880 : 640;
  const TH = mode === "clone" ? 550 : 400;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={mode === "desliga" ? KIN.green : SLOP_A} />}
      <div style={{ position: "absolute", inset: 0, transform: atTop
        ? `translate(${shakeX + TX}px, ${shakeY + TY}px) scale(${S})`
        : `translate(${shakeX}px, ${shakeY}px)` }}>
        <Stage3D perspective={mode === "clone" ? 900 : 1250} rotX={mode === "clone" ? 8 : 2} z={mode === "montagem" ? 120 : 40}>

          {mode === "clone" && Array.from({ length: N }, (_, i) => {

            const born = 1 + i * 1.4;
            const t = interpolate(frame - born, [0, 12], [0, 1], { ...clamp, easing: SUCK });
            if (t <= 0.001) return null;

            const ox = ((i * 421 + 89) % 1500) - 750;
            const oy = ((i * 293 + 47) % 620) - 310;
            const oz = ((i * 367 + 53) % 900) - 450;

            const col = interpolate(
              spring({ frame: frame - impactFrame, fps, config: { damping: 13, mass: 0.7, stiffness: 150 } }),
              [0, 1], [0, 1], { extrapolateLeft: "clamp" },
            );
            const x = interpolate(t, [0, 1], [ox * 1.5, ox]) * (1 - col);
            const y = interpolate(t, [0, 1], [oy * 1.5, oy]) * (1 - col) + anchorY;
            const z = interpolate(t, [0, 1], [oz - 400, oz]) * (1 - col);
            const vel = interpolate(t, [0.1, 0.6, 1], [0, 5, 0.6], clamp);
            return (
              <Plane3D key={i} x={x} y={y} z={z} rotY={interpolate(1 - col, [0, 1], [0, -14])}
                w={TW} h={TH} depth={16} radius={18}
                bg="#0C0918" border={`rgba(124,77,255,${0.5 + col * 0.5})`}
                glow={`rgba(124,77,255,${0.3 + col * 0.5})`}
                blurOverride={Math.max(vel, depthBlur(z, 0, 0.004, 5))}
                opacity={interpolate(t, [0, 0.18], [0, 1], clamp) * (i === 0 ? 1 : 1 - col * 0.82)}
              >
                <TelaApp w={TW} h={TH} itens={itens} acesos={itens.length} />
              </Plane3D>
            );
          })}

          {mode === "espelho" && [0, 1].map((i) => {
            const t = interpolate(frame - (1 + i * 4), [0, 12], [0, 1], { ...clamp, easing: SUCK });
            if (t <= 0.001) return null;
            const alvo = i === 0 ? -400 : 400;
            const pulso = interpolate(
              spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 200 } }),
              [0, 0.45, 1], [0, 1, 0], { extrapolateLeft: "clamp" },
            );
            return (
              <Plane3D key={i} x={interpolate(t, [0, 1], [alvo * 1.9, alvo])} y={anchorY - 20}
                z={interpolate(pulso, [0, 1], [0, 60])}
                rotY={i === 0 ? 9 : -9}
                w={700} h={438} depth={18} radius={20}
                bg="#0C0918" border={`rgba(124,77,255,${0.55 + pulso * 0.45})`}
                glow={`rgba(124,77,255,${0.28 + pulso * 0.5})`}
                opacity={interpolate(t, [0, 0.2], [0, 1], clamp)}
              >
                <TelaApp w={700} h={438} itens={itens} acesos={itens.length} />
              </Plane3D>
            );
          })}

          {mode === "montagem" && (() => {
            const t = interpolate(frame - 1, [0, 10], [0, 1], { ...clamp, easing: SUCK });

            const acesos = Math.min(itens.length, Math.max(0, Math.floor((frame - 12) / 7) + 1));
            const enc = interpolate(
              spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.6, stiffness: 190 } }),
              [0, 1], [0.94, 1], { extrapolateLeft: "clamp" },
            );
            return (
              <Plane3D x={0} y={anchorY} z={0} rotY={interpolate(t, [0, 1], [-16, 0])}
                w={980 * enc} h={612 * enc} depth={22} radius={24}
                bg="#0C0918" border="rgba(124,77,255,0.6)" glow="rgba(124,77,255,0.4)"
                opacity={interpolate(t, [0, 0.2], [0, 1], clamp)}
              >
                <TelaApp w={980} h={612} itens={itens} acesos={acesos} />
              </Plane3D>
            );
          })()}

          {mode === "desliga" && (() => {
            const t = interpolate(frame - 1, [0, 10], [0, 1], { ...clamp, easing: SUCK });

            const chave = interpolate(frame - impactFrame, [0, 3], [0, 1], { ...clamp, easing: SNAP });

            const LINHAS = 20;
            const drenadas = Math.min(LINHAS, Math.max(0, Math.floor((frame - impactFrame) / 2) + 1));
            const morto = drenadas / LINHAS;
            const vivoT = 1 - morto;

            return (
              <Plane3D x={0} y={anchorY} z={0} rotY={interpolate(t, [0, 1], [-12, 0])}
                w={980} h={612} depth={22} radius={24}
                bg="#0C0918"
                border={`rgba(59,208,122,${0.34 + vivoT * 0.42})`}
                glow={`rgba(59,208,122,${vivoT * 0.42})`}
                opacity={interpolate(t, [0, 0.2], [0, 1], clamp)}
              >
                <TelaApp w={980} h={612} itens={itens} acesos={itens.length} vivoFrame={frame} />
                <div style={{
                  position: "absolute", left: 0, right: 0, top: 0,
                  height: `${morto * 100}%`, background: "#07060D",
                }} />
                {drenadas > 0 && drenadas < LINHAS ? (
                  <div style={{
                    position: "absolute", left: 0, right: 0, top: `${morto * 100}%`, height: 4,
                    background: "rgba(255,255,255,0.9)", boxShadow: `0 0 22px ${KIN.green}`,
                  }} />
                ) : null}
                <Interruptor w={980} h={612} t={chave} rotulo="OFF" fs={atTop ? PISO / S : 26} />
              </Plane3D>
            );
          })()}
        </Stage3D>
      </div>

      {mode === "espelho" && [labelA, labelB].map((txt, i) => (
        <div key={i} style={{
          position: "absolute", top: atTop ? "13%" : anchor === "top" ? "18%" : "22%",
          left: atTop ? (i === 0 ? "8%" : "26%") : i === 0 ? "16%" : "62%",
          width: atTop ? "12%" : "22%", textAlign: "center",
          fontFamily: SANS, fontWeight: 800, fontSize: atTop ? 38 : 54, color: "#fff",
          letterSpacing: 2, textShadow: "0 6px 24px rgba(0,0,0,0.95)",
          opacity: interpolate(frame, [8, 16], [0, 1], clamp),
        }}>{txt}</div>
      ))}

      {label ? (
        <div style={{
          position: "absolute",
          left: atTop ? 74 : 70,
          right: atTop ? undefined : 70,
          width: atTop ? 620 : undefined,
          top: atTop ? 606 : undefined,
          bottom: atTop ? undefined : anchor === "top" ? 210 : 74,
          textAlign: "center", fontFamily: SANS, fontWeight: 800,
          fontSize: atTop ? 42 : 66, color: "#fff",
          letterSpacing: 1.4, textShadow: "0 6px 26px rgba(0,0,0,0.95)",
          opacity: interpolate(frame, [impactFrame - 4, impactFrame + 5], [0, 1], clamp),
          transform: `scale(${interpolate(
            spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
            [0, 0.45, 1], [0.9, 1.06, 1], { extrapolateLeft: "clamp" })})`,
        }}>{label}</div>
      ) : null}

      <div style={{ position: "absolute", left: atTop ? "23%" : "50%", top: atTop ? "31%" : "46%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[HIT, "#fff"]}
          spread={atTop ? 130 : 200} count={14} />
      </div>
      <Flash opacity={flash} color={HIT} at={atTop ? "23% 31%" : "50% 46%"} />
    </AbsoluteFill>
  );
};

export const appGenericoDefaults: Props = {
  mode: "clone",
  impactFrame: 24,
  itens: appGenericoSchema.shape.itens.parse(undefined),
  labelA: "2025",
  labelB: "HOJE",
  label: "",
  durF: 54,
  anchor: "center",
};

export const calcAppGenerico = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(18, Math.round(props.durF ?? 54)),
});

export const APP_SNAP = SNAP;
