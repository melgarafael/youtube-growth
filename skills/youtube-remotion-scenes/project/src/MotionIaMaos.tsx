import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const iaMaosSchema = z.object({
  mode: z.enum(["sem", "com"]).default("com"),
  pecas: z.array(z.string()).default([
    "CRM", "AGENDA", "LISTA", "AGENTES", "FOLLOW-UP", "BASE", "CANAIS", "ATENDENTES",
  ]),
  titulo: z.string().default(""),
  impactFrame: z.number().default(150),
  durF: z.number().default(240),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof iaMaosSchema>;

const RX = 740, RY = 360;
const PW = 244, PH = 92;

function borda(a: number) {
  const ca = Math.cos(a), sa = Math.sin(a);
  const t = Math.min(Math.abs(ca) < 1e-4 ? 1e9 : (PW / 2 + 8) / Math.abs(ca),
                     Math.abs(sa) < 1e-4 ? 1e9 : (PH / 2 + 8) / Math.abs(sa));
  return { x: RX * ca - t * ca, y: RY * sa - t * sa };
}

export const MotionIaMaos: React.FC<Props> = ({ mode, pecas, titulo, impactFrame, durF, transparent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const com = mode === "com";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.6, pulse: 0.14 });

  const nasce = spring({ frame: frame - 1, fps, config: { damping: 14, mass: 0.5, stiffness: 180 } });
  const op = interpolate(frame, [0, 8, durF - 10, durF - 1], [0, 1, 1, 0], clamp);

  const n = pecas.length;

  const corDe = (i: number) => (i >= 6 ? KIN.cyan : i >= 4 ? KIN.green : KIN.gold);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={com ? KIN.cyan : KIN.red} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg style={{ position: "absolute", inset: 0 }} viewBox="0 0 1920 1080">
          <defs>
            <GlowDefs id="fx-braco" std={4} />
            <GlowDefs id="fx-nucleo" std={9} />
          </defs>

          {pecas.map((_, i) => {
            const a = (i / n) * Math.PI * 2 - Math.PI / 2;
            const px = 960 + Math.cos(a) * RX, py = 540 + Math.sin(a) * RY;
            const start = com ? 16 + i * 5 : 14 + (i % 2) * 6;
            const grow = com
              ? interpolate(spring({ frame: frame - start, fps, config: { damping: 15, mass: 0.5, stiffness: 150 } }), [0, 1], [0, 1], clamp)
              : interpolate(frame - start, [0, 22], [0, 1], { ...clamp, easing: OUT });

            if (!com && i !== 0 && i !== 4) return null;
            const alcance = com ? grow : grow * 0.52;
            const b = borda(a);
            const R0 = 118;
            const sx0 = 960 + Math.cos(a) * R0, sy0 = 540 + Math.sin(a) * R0;
            const ex = sx0 + (960 + b.x - sx0) * alcance;
            const ey = sy0 + (540 + b.y - sy0) * alcance;
            const cor = com ? corDe(i) : "#7C8A93";
            return (
              <g key={i}>
                <line x1={sx0} y1={sy0} x2={ex} y2={ey}
                  stroke={cor} strokeWidth={com ? 22 : 24} strokeLinecap="round"
                  opacity={0.22} />
                <line x1={sx0} y1={sy0} x2={ex} y2={ey}
                  stroke={cor} strokeWidth={com ? 9 : 11} strokeLinecap="round"
                  strokeDasharray={com ? undefined : "10 16"}
                  opacity={com ? 0.95 : 1} />
                <circle cx={ex} cy={ey} r={com ? 15 : 17}
                  fill={com ? cor : "none"} stroke={cor} strokeWidth={3}
                  opacity={0.95} filter="url(#fx-braco)" />
                {com && <circle cx={ex} cy={ey} r={26} fill={cor} opacity={0.18} />}
                {!com && (
                  <circle cx={ex} cy={ey} r={12 + ((frame + i * 9) % 30) * 1.6}
                    fill="none" stroke="#7C8A93" strokeWidth={2}
                    opacity={interpolate((frame + i * 9) % 30, [0, 29], [0.5, 0], clamp)} />
                )}
              </g>
            );
          })}
          {!com && [0, 4].map((i) => {
            const a = (i / n) * Math.PI * 2 - Math.PI / 2;
            const b = borda(a);
            const R0 = 118;
            const sx = 960 + Math.cos(a) * R0 + (b.x - Math.cos(a) * R0) * 0.56;
            const sy = 540 + Math.sin(a) * R0 + (b.y - Math.sin(a) * R0) * 0.56;
            const px = 960 + b.x, py = 540 + b.y;
            return <line key={`v${i}`} x1={sx} y1={sy} x2={px} y2={py} stroke={KIN.red}
              strokeWidth={6} strokeDasharray="14 16" strokeLinecap="round"
              opacity={interpolate(frame, [26, 40], [0, 0.95], clamp)} />;
          })}
        </svg>

        {pecas.map((p, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(a) * RX, y = Math.sin(a) * RY;
          const acende = com
            ? interpolate(spring({ frame: frame - (16 + i * 5) - 14, fps, config: { damping: 13, mass: 0.5, stiffness: 170 } }), [0, 1], [0, 1], clamp)
            : 0;
          const cor = corDe(i);
          const snap = com
            ? interpolate(spring({ frame: frame - (16 + i * 5) - 12, fps, config: { damping: 9, mass: 0.4, stiffness: 240 } }), [0, 0.5, 1], [1, 1.16, 1], clamp)
            : 1;
          return (
            <div key={i} style={{
              position: "absolute", left: "50%", top: "50%",
              transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${snap * (1 + pulse * acende * 0.5)})`,
              width: PW, height: PH, borderRadius: 16,

              border: `3px solid ${acende > 0.15 ? cor : "rgba(124,138,147,0.62)"}`,
              background: acende > 0.15
                ? `linear-gradient(160deg, ${cor}22, rgba(11,13,18,0.92))`
                : "rgba(14,17,23,0.9)",
              boxShadow: acende > 0.15
                ? `0 0 ${20 + 26 * acende}px ${cor}66, 0 18px 40px rgba(0,0,0,0.55)`
                : "0 0 16px rgba(124,138,147,0.16), 0 18px 40px rgba(0,0,0,0.55)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 1,
              color: acende > 0.15 ? "#fff" : "#6E7C85",
              opacity: interpolate(nasce, [0, 1], [0, 1], clamp),
            }}>{p}</div>
          );
        })}

        <div style={{
          position: "absolute", left: "50%", top: "50%",
          transform: `translate(-50%, -50%) scale(${interpolate(nasce, [0, 1], [0.7, 1], clamp) + pulse})`,
        }}>
          <div style={{
            width: 216, height: 216, borderRadius: "50%",
            border: `4px solid ${com ? KIN.cyan : "#7C8A93"}`,
            boxShadow: com
              ? `0 0 70px ${KIN.cyan}77, inset 0 0 44px ${KIN.cyan}33`
              : "0 0 34px rgba(124,138,147,0.3), inset 0 0 30px rgba(124,138,147,0.16)",
            background: com
              ? "radial-gradient(circle at 50% 40%, rgba(77,208,225,0.3), rgba(11,13,18,0.94))"
              : "radial-gradient(circle at 50% 40%, rgba(124,138,147,0.16), rgba(11,13,18,0.96))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: 60, color: com ? KIN.cyan : "#8C9AA3",
          }}>IA</div>
        </div>

        {titulo ? (
          <div style={{
            position: "absolute", left: 0, right: 0, bottom: 54, textAlign: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: 52, color: "#fff",
            textShadow: "0 0 3px #000, 0 6px 22px rgba(0,0,0,0.92)",
            opacity: interpolate(frame - impactFrame, [-6, 6], [0, 1], clamp),
          }}>{titulo}</div>
        ) : null}
      </div>

      <div style={{ position: "absolute", left: "50%", top: "50%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={com ? [KIN.cyan, KIN.gold] : [KIN.red, "#7C8A93"]} spread={300} count={18} />
      </div>
      <Flash opacity={flash} color={com ? KIN.cyan : KIN.red} />
    </AbsoluteFill>
  );
};

export const iaMaosDefaults: Props = {
  mode: "com",
  pecas: ["CRM", "AGENDA", "LISTA", "AGENTES", "FOLLOW-UP", "BASE", "CANAIS", "ATENDENTES"],
  titulo: "",
  impactFrame: 150,
  durF: 240,
};
