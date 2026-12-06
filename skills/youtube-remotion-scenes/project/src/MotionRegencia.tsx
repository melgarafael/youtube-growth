import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const regenciaSchema = z.object({
  title: z.string(),
  impactFrame: z.number().default(74),
  colorPrimary: z.string().default(KIN.gold),
  colorSecondary: z.string().default(KIN.cyan),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof regenciaSchema>;

const CX = 750, CY = 440, RX = 470, RY = 300;
type Node = { label: string; side: "V" | "N"; ang: number };
const NODES: Node[] = [
  { label: "Saúde", side: "V", ang: 128 },
  { label: "Aprendizado", side: "V", ang: 164 },
  { label: "Relações", side: "V", ang: 196 },
  { label: "Rotina", side: "V", ang: 232 },
  { label: "Ofertas", side: "N", ang: 52 },
  { label: "Clientes", side: "N", ang: 16 },
  { label: "Entregas", side: "N", ang: 344 },
  { label: "Finanças", side: "N", ang: 308 },
];

const ORDER = [0, 4, 1, 5, 2, 6, 3, 7];

export const MotionRegencia: React.FC<Props> = ({
  title, impactFrame, colorPrimary, colorSecondary, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const GOLD = colorPrimary, CYAN = colorSecondary;
  const START = 14, STAGGER = 6, TRAVEL = 15;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { pulse: 0.14 });

  const nodes = NODES.map((nd, i) => {
    const order = ORDER.indexOf(i);
    const igniteF = START + order * STAGGER;
    const a = (nd.ang * Math.PI) / 180;
    const x = CX + Math.cos(a) * RX;
    const y = CY - Math.sin(a) * RY;
    const c = nd.side === "N" ? GOLD : CYAN;

    const beam = interpolate(frame - igniteF, [0, TRAVEL], [0, 1], { ...clamp, easing: SUCK });

    const popRaw = spring({ frame: frame - igniteF - TRAVEL + 2, fps, config: { damping: 11, mass: 0.6, stiffness: 180 } });
    const pop = interpolate(popRaw, [0, 1], [0, 1], clamp);
    const lit = frame >= igniteF + TRAVEL - 2;
    return { ...nd, x, y, c, beam, pop, lit, igniteF };
  });

  const core = spring({ frame, fps, config: { damping: 13, mass: 0.7, stiffness: 140 } });
  const coreOp = interpolate(core, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const idle = 1 + Math.sin(frame / 10) * 0.02;
  const coreScale = interpolate(core, [0, 1], [0.4, 1]) * idle + pulse;

  const unis = interpolate(frame - impactFrame, [0, 4, 16], [0, 1, 0.35], clamp);

  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);
  const clusterIn = (d: number) => interpolate(frame - d, [0, 12], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={CYAN} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "relative", width, height, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "relative", width: 1500, height: 880, marginTop: -40 }}>

            <div style={{ position: "absolute", left: 40, top: 40, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: CYAN, opacity: clusterIn(6), textShadow: `0 0 18px ${CYAN}88` }}>VIDA</div>
            <div style={{ position: "absolute", right: 40, top: 40, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: GOLD, opacity: clusterIn(6), textShadow: `0 0 18px ${GOLD}88` }}>NEGÓCIO</div>

            <svg viewBox="0 0 1500 880" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
              <defs><GlowDefs id="rg-glow" std={3} /></defs>
              <g filter="url(#rg-glow)">
                {nodes.map((n, i) => {
                  const ex = CX + (n.x - CX) * n.beam;
                  const ey = CY + (n.y - CY) * n.beam;
                  const w = n.lit ? 2.4 + unis * 2 : 1.8;
                  const op = interpolate(n.beam, [0, 0.15], [0, 1], clamp) * (0.5 + (n.lit ? unis * 0.5 : 0));
                  return <line key={i} x1={CX} y1={CY} x2={ex} y2={ey} stroke={n.c} strokeWidth={w} opacity={op + 0.35} strokeLinecap="round" />;
                })}
              </g>
            </svg>

            {nodes.map((n, i) => (
              <div key={i} style={{ position: "absolute", left: n.x, top: n.y, transform: `translate(-50%,-50%) scale(${n.pop})`, opacity: interpolate(n.pop, [0, 0.3], [0, 1], clamp), textAlign: "center" }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: n.c, margin: "0 auto", boxShadow: `0 0 ${10 + unis * 18}px ${n.c}, 0 0 3px #fff` }} />
                <div style={{ marginTop: 8, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: "#EAEAF2", textShadow: "0 2px 8px rgba(0,0,0,0.8)", whiteSpace: "nowrap" }}>{n.label}</div>
              </div>
            ))}

            <div style={{ position: "absolute", left: CX, top: CY, transform: `translate(-50%,-50%) scale(${coreScale})`, opacity: coreOp }}>
              <div style={{ position: "absolute", inset: -70, borderRadius: "50%", background: `radial-gradient(circle, ${GOLD}${Math.round((0.28 + unis * 0.3) * 255).toString(16).padStart(2, "0")}, ${CYAN}18 55%, transparent 72%)`, filter: "blur(8px)" }} />
              <svg width="200" height="200" viewBox="0 0 200 200" style={{ overflow: "visible" }}>
                <defs><GlowDefs id="rg-core" std={4} /></defs>
                <g filter="url(#rg-core)">
                  <polygon points="100,18 168,100 100,182 32,100" fill={`${CYAN}12`} stroke={CYAN} strokeWidth={2.4} />
                  <polygon points="100,52 134,100 100,148 66,100" fill={`${GOLD}22`} stroke={GOLD} strokeWidth={2.2} />
                  <circle cx="100" cy="100" r={16 + unis * 10} fill="url(#rg-corefill)" />
                </g>
                <radialGradient id="rg-corefill" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fff" stopOpacity={0.95} />
                  <stop offset="55%" stopColor={GOLD} stopOpacity={0.8} />
                  <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
                </radialGradient>
              </svg>
            </div>
          </div>

          <div style={{ position: "absolute", left: "50%", top: "50%", marginTop: -40 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[GOLD, CYAN]} spread={180} />
          </div>

          <div style={{ marginTop: 30, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: "#fff", textAlign: "center", maxWidth: 1300, textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={GOLD} />
    </AbsoluteFill>
  );
};

export const regenciaDefaults: Props = {
  title: "Um 2º cérebro que rege sua vida e seu negócio",
  impactFrame: 74,
  colorPrimary: KIN.gold,
  colorSecondary: KIN.cyan,
  transparent: false,
};
