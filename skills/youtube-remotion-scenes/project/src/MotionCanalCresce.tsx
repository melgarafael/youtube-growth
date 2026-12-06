import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const nf = (v: number) => new Intl.NumberFormat("pt-BR").format(Math.round(v));

export const canalSchema = z.object({
  title: z.string(),
  inscritos: z.number().default(12000),
  delta: z.number().default(335),
  impactFrame: z.number().default(62),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof canalSchema>;

const PTS: [number, number][] = [
  [0, 0.08], [0.14, 0.13], [0.28, 0.1], [0.42, 0.2], [0.56, 0.17], [0.68, 0.3], [0.8, 0.28], [0.9, 0.52], [1, 0.96],
];
const VW = 1120, VH = 460, PAD = 30, BASE = VH - 24, TOPY = 34;
const px = (t: number) => PAD + t * (VW - PAD * 2);
const py = (h: number) => BASE - h * (BASE - TOPY);

export const MotionCanalCresce: React.FC<Props> = ({
  title, inscritos, delta, impactFrame, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const RED = KIN.red, GREEN = KIN.green;
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { pulse: 0.1 });

  const chartStart = 8;

  const reveal = interpolate(frame, [chartStart, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const clipW = px(reveal);
  const subs = countUp(frame, chartStart, impactFrame - chartStart, inscritos);

  const lead = (() => {

    let h = 0;
    for (let i = 0; i < PTS.length - 1; i++) {
      const [x0, h0] = PTS[i], [x1, h1] = PTS[i + 1];
      if (reveal >= x0 && reveal <= x1) { h = interpolate(reveal, [x0, x1], [h0, h1]); break; }
      if (reveal > x1) h = h1;
    }
    return { x: px(reveal), y: py(h) };
  })();

  const launch = spring({ frame: frame - impactFrame, fps, config: { damping: 12, mass: 0.5, stiffness: 160 } });
  const launchY = interpolate(launch, [0, 1], [0, -240]);
  const launchOp = interpolate(frame - impactFrame, [0, 3, 22, 30], [0, 1, 1, 0], clamp);
  const launchBlur = interpolate(launch, [0, 0.3, 1], [0, 10, 2]);

  const numPunch = 1 + pulse * 2.4;
  const deltaIn = spring({ frame: frame - impactFrame + 2, fps, config: { damping: 10, stiffness: 200 } });
  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);

  const path = PTS.map((p, i) => `${i ? "L" : "M"}${px(p[0])},${py(p[1])}`).join(" ");
  const area = `${path} L${px(1)},${BASE} L${px(0)},${BASE} Z`;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={GREEN} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ width, display: "flex", flexDirection: "column", alignItems: "center" }}>

          <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 14, transform: `scale(${numPunch})` }}>
            <div style={{ width: 84, height: 60, borderRadius: 16, background: RED, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 8px 30px ${RED}66`, opacity: interpolate(frame - 4, [0, 10], [0, 1], clamp) }}>
              <div style={{ width: 0, height: 0, borderTop: "15px solid transparent", borderBottom: "15px solid transparent", borderLeft: "24px solid #fff", marginLeft: 6 }} />
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 120, color: "#fff", lineHeight: 1, letterSpacing: -2, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
              {nf(subs)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6, opacity: deltaIn, transform: `translateY(${(1 - deltaIn) * 20}px) scale(${deltaIn})` }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: GREEN, textShadow: `0 0 18px ${GREEN}77` }}>▲ +{nf(delta)}</div>
            </div>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: 6, color: "#9AA0B0", marginBottom: 20 }}>INSCRITOS</div>

          <div style={{ position: "relative", width: VW, height: VH }}>
            <svg viewBox={`0 0 ${VW} ${VH}`} style={{ width: "100%", height: "100%", overflow: "visible" }}>
              <defs>
                <linearGradient id="cc-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={GREEN} stopOpacity={0.42} />
                  <stop offset="100%" stopColor={GREEN} stopOpacity={0} />
                </linearGradient>
                <clipPath id="cc-clip"><rect x="0" y="-260" width={clipW} height={VH + 260} /></clipPath>
              </defs>
              <line x1={PAD} y1={BASE} x2={VW - PAD} y2={BASE} stroke={KIN.grid} strokeWidth={1.5} />
              <g clipPath="url(#cc-clip)">
                <path d={area} fill="url(#cc-area)" />
                <path d={path} fill="none" stroke={GREEN} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${GREEN}aa)` }} />
              </g>
              {reveal > 0.01 && reveal < 0.999 && (
                <circle cx={lead.x} cy={lead.y} r={9} fill="#fff" stroke={GREEN} strokeWidth={4} style={{ filter: `drop-shadow(0 0 8px ${GREEN})` }} />
              )}
              {frame >= impactFrame && (
                <g opacity={launchOp} transform={`translate(${px(1)}, ${py(0.96) + launchY})`} style={{ filter: `blur(${launchBlur}px)` }}>
                  <path d="M0,-34 L18,10 L0,-2 L-18,10 Z" fill={GREEN} style={{ filter: `drop-shadow(0 0 14px ${GREEN})` }} />
                </g>
              )}
            </svg>
          </div>

          <div style={{ marginTop: 6 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[GREEN, "#fff"]} spread={150} />
          </div>

          <div style={{ marginTop: 18, fontFamily: SANS, fontWeight: 800, fontSize: 50, color: "#fff", textAlign: "center", maxWidth: 1200, textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={GREEN} at="50% 40%" />
    </AbsoluteFill>
  );
};

export const canalDefaults: Props = {
  title: "Um canal que cresce com método",
  inscritos: 12000,
  delta: 335,
  impactFrame: 62,
  transparent: false,
};
