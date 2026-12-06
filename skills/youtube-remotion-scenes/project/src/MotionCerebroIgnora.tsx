import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, Ricochet, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const ignoraSchema = z.object({
  title: z.string(),
  impactFrame: z.number().default(52),
  colorPrimary: z.string().default(KIN.cyan),
  colorSecondary: z.string().default(KIN.red),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof ignoraSchema>;

const LOBES = [
  [150, 118, 56], [205, 104, 56], [262, 116, 50],
  [118, 178, 56], [182, 172, 60], [248, 168, 56], [305, 150, 48],
  [158, 232, 52], [226, 234, 56], [290, 218, 48], [220, 284, 30],
] as const;
const SYN = [[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5],[5,6],[3,7],[4,8],[5,9],[7,8],[8,9],[8,10]] as const;

export const MotionCerebroIgnora: React.FC<Props> = ({
  title, impactFrame, colorPrimary, colorSecondary, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const CYAN = colorPrimary, RED = colorSecondary;
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 4, pulse: 0 });

  const enter = spring({ frame, fps, config: { damping: 14, mass: 0.7, stiffness: 130 } });
  const idle = 1 + Math.sin(frame / 9) * 0.014;
  const brainScale = interpolate(enter, [0, 1], [0.5, 1]) * idle;
  const brainOp = interpolate(enter, [0, 0.4], [0, 1], clamp);
  const dead = interpolate(frame - impactFrame, [2, 16], [0, 1], clamp);
  const brainColor = dead < 1 ? CYAN : "#4A4F58";
  const litOp = (1 - dead) * 0.85 + 0.1;

  const SC = 1.5;
  const posX = (f: number) => interpolate(f, [impactFrame - 22, impactFrame + 22], [-260, width + 260], clamp);
  const cometX = posX(frame);
  const cometY = height * 0.32;
  const cometOn = frame > impactFrame - 22 && frame < impactFrame + 22;

  const ghosts = [4, 8, 13].map((dt) => posX(frame - dt));

  const reachT = interpolate(frame, [impactFrame - 20, impactFrame - 4], [0, 1], clamp);
  const broken = frame >= impactFrame - 2;
  const brainTopY = height / 2 - 40 - 150 * SC * 0.5;

  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={CYAN} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "relative", width, height, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>

          <div style={{ position: "relative", width: 440 * SC, height: 360 * SC, marginTop: -20 }}>
            <div style={{ position: "absolute", inset: -60, borderRadius: "50%", opacity: brainOp * litOp,
              background: `radial-gradient(circle, ${brainColor}33, transparent 68%)`, filter: "blur(10px)", transform: `scale(${brainScale})` }} />
            <svg viewBox="0 0 440 360" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: brainOp, transform: `scale(${brainScale})`, transformOrigin: "center", overflow: "visible", filter: `grayscale(${dead}) brightness(${1 - dead * 0.35})` }}>
              <defs><GlowDefs id="ig-glow" std={3} /></defs>
              <g filter="url(#ig-glow)">
                {SYN.map(([a, b], i) => <line key={i} x1={LOBES[a][0]} y1={LOBES[a][1]} x2={LOBES[b][0]} y2={LOBES[b][1]} stroke={brainColor} strokeWidth={1.8} opacity={litOp * 0.6} strokeLinecap="round" />)}
              </g>
              {LOBES.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={brainColor} fillOpacity={0.05} stroke={brainColor} strokeOpacity={litOp * 0.55} strokeWidth={1.6} filter="url(#ig-glow)" />)}
              {LOBES.map(([x, y], i) => <circle key={`d${i}`} cx={x} cy={y} r={5} fill={i % 3 === 0 ? KIN.gold : brainColor} opacity={interpolate(Math.sin((frame - i * 7) / 8), [-1, 1], [0.5, 1]) * litOp} filter="url(#ig-glow)" />)}
            </svg>
          </div>

          {!broken && reachT > 0 && (
            <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
              <line x1={width / 2} y1={brainTopY} x2={width / 2} y2={interpolate(reachT, [0, 1], [brainTopY, cometY + 40])}
                stroke={CYAN} strokeWidth={2} strokeDasharray="4 8" opacity={0.5 * (1 - reachT * 0.3)} />
            </svg>
          )}
          {broken && frame < impactFrame + 8 && (
            <div style={{ position: "absolute", left: width / 2 - 4, top: brainTopY - 30, width: 8, height: 8, borderRadius: "50%", background: RED, boxShadow: `0 0 16px ${RED}`, opacity: interpolate(frame - impactFrame, [-2, 0, 8], [0, 1, 0], clamp) }} />
          )}

          {ghosts.map((gx, i) => cometOn && (
            <div key={i} style={{ position: "absolute", left: gx, top: cometY, width: 26 - i * 5, height: 26 - i * 5, marginLeft: -13, marginTop: -13, borderRadius: "50%", background: "#fff", boxShadow: `0 0 24px ${CYAN}`, opacity: (0.35 - i * 0.1), filter: "blur(2px)" }} />
          ))}
          {cometOn && (
            <div style={{ position: "absolute", left: cometX, top: cometY, width: 34, height: 34, marginLeft: -17, marginTop: -17, borderRadius: "50%", background: "radial-gradient(circle,#fff,#fff 40%,transparent 72%)", boxShadow: `0 0 40px #fff, 0 0 70px ${CYAN}` }} />
          )}

          <div style={{ position: "absolute", left: "50%", top: "44%" }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={["#6A6F78", RED]} spread={150} count={12} />
          </div>

          <div style={{ marginTop: 40, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff", textAlign: "center", maxWidth: 1300, textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash * 0.6} color={RED} />
    </AbsoluteFill>
  );
};

export const ignoraDefaults: Props = {
  title: "E a IA simplesmente ignora ele",
  impactFrame: 52,
  colorPrimary: KIN.cyan,
  colorSecondary: KIN.red,
  transparent: false,
};
