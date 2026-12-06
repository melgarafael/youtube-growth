import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;

const stepSchema = z.object({ n: z.string(), label: z.string(), color: z.string() });
export const roadmapSchema = z.object({
  steps: z.array(stepSchema).default([
    { n: "1", label: "Instalar de graça na VPS", color: KIN.cyan },
    { n: "2", label: "Virar um funcionário", color: KIN.gold },
    { n: "3", label: "Cliente + recorrência", color: KIN.green },
  ]),
  impactFrame: z.number().default(70),

  active: z.number().default(0),

  acendeF: z.array(z.number()).default([]),
  durF: z.number().default(150),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof roadmapSchema>;

const CARD_W = 400, CARD_H = 210, GAP = 60;

export const MotionRoadmap3: React.FC<Props> = ({ steps, impactFrame, active, acendeF, durF, transparent, anchor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: atTop ? 1.5 : 3.2, pulse: 0.05 });
  const S = atTop ? 0.52 : 1;

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const lit = (i: number) =>
    acendeF.length ? (frame >= acendeF[i] ? 1 : 0.34) : (active === 0 || active === i + 1 ? 1 : 0.34);

  const aresta = (cor: string, aceso: boolean) =>
    aceso || !/^#[0-9a-fA-F]{6}$/.test(cor) ? cor : cor + "5C";

  const BASE = 8, STAGGER = 12;
  const totalW = steps.length * CARD_W + (steps.length - 1) * GAP;
  const cards = steps.map((s, i) => {
    const inF = BASE + i * STAGGER;
    const app = interpolate(frame - inF, [0, 12], [0, 1], { ...clamp, easing: SUCK });
    const snap = spring({ frame: frame - inF - 10, fps, config: { damping: 11, mass: 0.5, stiffness: 200 } });
    const scale = app < 1 ? interpolate(app, [0, 1], [0.6, 1]) : interpolate(snap, [0, 0.5, 1], [1.14, 0.95, 1]);

    const railF = acendeF.length && i > 0 ? acendeF[i - 1] : inF + 14;
    const rail = interpolate(frame - railF, [0, 10], [0, 1], clamp);
    return { ...s, i, inF, app, scale, rail };
  });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <AbsoluteFill style={{ background: `radial-gradient(58% 55% at 50% 46%, ${KIN.gold}12, transparent 72%)` }} />}
      <AbsoluteFill style={{
        justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 66 : 0, paddingLeft: atTop ? 80 : 0, opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${(1 + pulse) * S})`,
        transformOrigin: atTop ? "top left" : "center",
      }}>
        <div style={{ position: "relative", width: totalW, height: CARD_H }}>
          {cards.slice(0, -1).map((c) => {
            const x0 = c.i * (CARD_W + GAP) + CARD_W;
            return (
              <div key={`r${c.i}`} style={{ position: "absolute", left: x0, top: CARD_H / 2 - 2, width: GAP * cards[c.i + 1].rail, height: 4, background: `linear-gradient(90deg, ${c.color}, ${cards[c.i + 1].color})`, borderRadius: 999, boxShadow: `0 0 12px ${c.color}aa`, opacity: cards[c.i + 1].rail }} />
            );
          })}
          {cards.map((c) => {
            const x = c.i * (CARD_W + GAP);
            return (
              <div key={c.i} style={{ position: "absolute", left: x, top: 0, width: CARD_W, height: CARD_H, transform: `scale(${c.scale * (0.94 + lit(c.i) * 0.06)})`, opacity: c.app, transformOrigin: "center", background: "#12151E", borderRadius: 24, border: `${lit(c.i) > 0.5 ? 3 : 2}px solid ${aresta(c.color, lit(c.i) > 0.5)}`, boxShadow: `0 0 ${c.rail * 30 * lit(c.i)}px ${c.color}44, 0 18px 50px rgba(0,0,0,0.5)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 26px" }}>
                <div style={{ opacity: lit(c.i), fontFamily: SANS, fontWeight: 800, fontSize: 100, lineHeight: 1, color: c.color, textShadow: `0 0 24px ${c.color}88` }}>{c.n}</div>
                <div style={{ opacity: lit(c.i), fontFamily: SANS, fontWeight: 700, fontSize: atTop ? 54 : 30, color: "#E6E8EE", textAlign: "center", marginTop: 12 }}>{c.label}</div>
              </div>
            );
          })}
        </div>
        {!atTop && <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.green]} spread={190} />}
      </AbsoluteFill>
      <Flash opacity={flash} color={KIN.gold} />
    </AbsoluteFill>
  );
};

export const roadmapDefaults: Props = {
  steps: [
    { n: "1", label: "Instalar de graça na VPS", color: KIN.cyan },
    { n: "2", label: "Virar um funcionário", color: KIN.gold },
    { n: "3", label: "Cliente + recorrência", color: KIN.green },
  ],
  impactFrame: 70,
  active: 0,
  acendeF: [],
  durF: 150,
  transparent: false,
  anchor: "center",
};
