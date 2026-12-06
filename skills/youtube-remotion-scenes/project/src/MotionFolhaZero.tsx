import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, Flash, KIN, PISO, Scrim, SNAP, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const folhaZeroSchema = z.object({
  crachas: z.number(),
  rotulo: z.string(),
  valor: z.string(),
  cor: z.string(),
  corFolha: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean().optional(),
  scrim: z.number().optional(),
  padLeft: z.number().optional(),
  padTop: z.number().optional(),
  escala: z.number().optional(),
  anchor: z.enum(["center", "top"]),
});
type Props = z.infer<typeof folhaZeroSchema>;

const W = 660, H = 430;
const COL_X = 8, COL_W = 84, COL_Y = 40, COL_H = 300;
const G_X = 150, G_Y = 42, CELL_W = 110, CELL_H = 132, GAP = 18, COLS = 4;
const ROT_Y = 366;

const DES_CY = 226, DES_HH = 198;

const cel = (i: number) => ({
  x: G_X + (i % COLS) * (CELL_W + GAP),
  y: G_Y + Math.floor(i / COLS) * (CELL_H + GAP),
});

const HALO = "0 0 2px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.9)";

export const MotionFolhaZero: React.FC<Props> = ({
  crachas, rotulo, valor, cor, corFolha, impactFrame, durF,
  transparent, scrim, padLeft, padTop, escala, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 2.0, pulse: 0.05 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const S = escala ?? 1;
  const L = padLeft ?? 1150;
  const T = anchor === "top" ? (padTop ?? 190) : (1080 - H * S) / 2;

  const STAG = 1.5;

  const badges = Array.from({ length: crachas }, (_, i) => {
    const p = spring({ frame: frame - (1 + i * STAG), fps, config: { damping: 13, mass: 0.5, stiffness: 210 } });
    const e = interpolate(p, [0, 1], [0, 1], clamp);
    const sc = interpolate(e, [0, 0.55, 1], [0.6, 1.06, 1], { ...clamp, easing: SNAP });

    const vel = Math.max(0, 1 - Math.abs(e * 2 - 1)) * (1 - e * 0.4);

    const t = frame - impactFrame;
    const flag = t > 0 ? Math.sin(t * 0.42 + i * 0.8) * 6 * Math.exp(-t / 14) : 0;
    return { ...cel(i), op: interpolate(e, [0, 0.25], [0, 1], clamp), sc, blur: vel * 5, rot: flag };
  });

  const risco = interpolate(frame - impactFrame, [0, 9], [0, 1], { ...clamp, easing: SUCK });
  const rotOp = interpolate(frame - impactFrame - 2, [0, 7], [0, 1], clamp);

  const ROT_SIZE = 46;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {transparent && scrim ? (
        <Scrim cx={((L + (W / 2) * S) / 1920) * 100} cy={((T + DES_CY * S) / 1080) * 100}
          rx={cobre((W / 2) * S, 1920)} ry={cobre(DES_HH * S, 1080)} intensity={scrim * op} />
      ) : null}

      <div style={{
        position: "absolute", left: L, top: T, width: W, height: H,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${S * (1 + pulse * 0.35)})`,
        transformOrigin: "top left",
      }}>
        <div style={{ position: "absolute", left: COL_X, top: COL_Y, width: COL_W, height: COL_H,
          border: `3px solid ${KIN.paper}`, borderRadius: 4, boxSizing: "border-box",
          background: "rgba(255,255,255,0.06)", boxShadow: "0 0 24px rgba(0,0,0,0.85)" }} />
        {[0.25, 0.5, 0.75].map((f) => (
          <div key={f} style={{ position: "absolute", left: COL_X - 14, top: COL_Y + COL_H * f - 2,
            width: 24, height: 4, background: KIN.paper, opacity: 0.85, borderRadius: 2 }} />
        ))}
        <div style={{ position: "absolute", left: COL_X + 3, top: COL_Y + COL_H - 9, width: COL_W - 6,
          height: 6, background: corFolha, boxShadow: `0 0 18px ${corFolha}`, borderRadius: 3 }} />

        {badges.map((b, i) => (
          <div key={i} style={{
            position: "absolute", left: b.x, top: b.y, width: CELL_W, height: CELL_H,
            opacity: b.op, transform: `scale(${b.sc}) rotate(${b.rot}deg)`, transformOrigin: "50% 8%",
            filter: b.blur > 0.2 ? `blur(${b.blur}px)` : undefined,
          }}>
            <div style={{ position: "absolute", left: CELL_W / 2 - 15, top: 0, width: 30, height: 14,
              border: `3px solid ${cor}`, borderBottom: "none", borderRadius: "8px 8px 0 0" }} />
            <div style={{ position: "absolute", left: 0, top: 14, width: CELL_W, height: CELL_H - 14,
              border: `3px solid ${cor}`, borderRadius: 12, boxSizing: "border-box",
              background: "rgba(77,208,225,0.07)", boxShadow: `0 0 20px ${cor}44` }}>
              <div style={{ position: "absolute", left: 12, top: 14, width: 34, height: 34,
                border: `3px solid ${cor}`, borderRadius: 7, opacity: 0.95 }} />
              <div style={{ position: "absolute", left: 54, top: 19, width: 42, height: 6,
                background: cor, opacity: 0.9, borderRadius: 3 }} />
              <div style={{ position: "absolute", left: 54, top: 35, width: 28, height: 6,
                background: cor, opacity: 0.6, borderRadius: 3 }} />
              <div style={{ position: "absolute", left: 12, top: 66, width: CELL_W - 24, height: 6,
                background: cor, opacity: 0.55, borderRadius: 3 }} />
              <div style={{ position: "absolute", left: 12, top: 84, width: CELL_W - 48, height: 6,
                background: cor, opacity: 0.4, borderRadius: 3 }} />
            </div>
          </div>
        ))}

        <div style={{
          position: "absolute", left: COL_X - 30, top: COL_Y + COL_H * 0.46,
          width: (COL_W + 60) * risco, height: 9, background: corFolha, borderRadius: 5,
          boxShadow: `0 0 22px ${corFolha}`, transform: "rotate(-16deg)", transformOrigin: "left center",
        }} />

        <div style={{
          position: "absolute", left: COL_X, top: ROT_Y, opacity: rotOp,
          transform: `translateY(${(1 - rotOp) * 14}px)`,
          fontFamily: SANS, fontWeight: 800, fontSize: Math.max(PISO, ROT_SIZE), lineHeight: 1.05,
          color: "#fff", textShadow: HALO, whiteSpace: "nowrap",
        }}>
          {rotulo}{" "}
          <span style={{ color: corFolha, fontSize: Math.max(PISO, ROT_SIZE + 12) }}>{valor}</span>
        </div>
      </div>

      <Flash opacity={flash * 0.7} color={corFolha} at="77% 40%" />
    </AbsoluteFill>
  );
};

export const folhaZeroDefaults: Props = {
  crachas: 8,
  rotulo: "na folha:",
  valor: "+0",
  cor: KIN.cyan,
  corFolha: KIN.green,
  impactFrame: 12,
  durF: 60,
  transparent: true,
  scrim: 0.82,
  padLeft: 1150,
  padTop: 190,
  escala: 1,
  anchor: "top",
};
