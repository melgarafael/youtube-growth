import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { SANS, V2, Bokeh, indigoBg, shouldReduceMotion } from "./dossie-kit";

export const memoriaSchema = z.object({
  subtitulo: z.string().default("tudo que você já fez — num lugar só"),
  corDestaque: z.string().default("#EEEA5A"),
  nArquivos: z.number().min(8).max(24).default(16),
  duracaoFrames: z.number().default(135),
  glowFinal: z.boolean().default(true),
  reducedMotion: z.boolean().optional(),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof memoriaSchema>;

const VB = 300;
const VBH = 340;
const CX = 150;
const CY = 172;

const brainOutline = (() => {
  const rx = 106, ry = 138, bumps = 9, amp = 11, N = 140;
  const pts: string[] = [];
  for (let k = 0; k <= N; k++) {
    const th = (k / N) * Math.PI * 2 - Math.PI / 2;
    const irr = 0.55 + 0.45 * Math.sin(3 * th + 1.3);
    const bump = amp * irr * Math.sin(bumps * th);
    const x = CX + (rx + bump) * Math.cos(th);
    const y = CY + (ry + bump) * Math.sin(th);
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return "M " + pts.join(" L ") + " Z";
})();

const fissura = "M 150 46 Q 158 80 150 114 Q 142 148 150 182 Q 158 216 150 250 Q 143 282 150 300";

const toPath = (pts: [number, number][]) => {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0]} ${p2[1]}`;
  }
  return d;
};
const mirror = (pts: [number, number][]) => pts.map(([x, y]) => [300 - x, y] as [number, number]);

const RAW_SULCI: [number, number][][] = [
  [[141, 80], [119, 74], [103, 86], [111, 103]],
  [[97, 82], [79, 95], [88, 114], [107, 110]],
  [[143, 120], [123, 117], [111, 131], [125, 146]],
  [[103, 128], [83, 136], [90, 156], [109, 151]],
  [[140, 160], [120, 160], [109, 175], [126, 189]],
  [[101, 172], [81, 181], [90, 201], [110, 195]],
  [[138, 201], [118, 203], [111, 218], [128, 229]],
  [[102, 214], [85, 225], [94, 244], [113, 238]],
  [[127, 243], [111, 250], [113, 266], [131, 264]],
];
const SULCI: string[] = [];
const NODES: [number, number][] = [];
RAW_SULCI.forEach((pts) => SULCI.push(toPath(pts), toPath(mirror(pts))));

[1, 3, 5, 7].forEach((k) => {
  const tip = RAW_SULCI[k][RAW_SULCI[k].length - 1];
  NODES.push(tip, [300 - tip[0], tip[1]]);
});
[86, 132, 178, 224].forEach((y) => NODES.push([150, y]));

const EMOJIS = ["📄", "📝", "🖼️", "💡"];
const Fragment: React.FC<{ emoji: string }> = ({ emoji }) => (
  <div style={{ position: "relative", width: 92, height: 112 }}>
    <div style={{
      position: "absolute", inset: 0, borderRadius: 10, background: V2.paper,
      boxShadow: "0 14px 30px rgba(0,0,0,0.45), 0 3px 8px rgba(0,0,0,0.3)",
      clipPath: "polygon(0 0, 78% 0, 100% 20%, 100% 100%, 0 100%)",
    }} />
    <div style={{ position: "absolute", top: 0, right: 0, width: 22, height: 22, background: "#DAD8CF", clipPath: "polygon(0 0, 100% 100%, 0 100%)" }} />
    <div style={{ position: "absolute", inset: 0, padding: "14px 13px", display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: 26, lineHeight: 1 }}>{emoji}</div>
      <div style={{ height: 5, borderRadius: 3, marginTop: 12, width: "72%", background: "#C9C6BC" }} />
      <div style={{ height: 5, borderRadius: 3, marginTop: 8, width: "52%", background: "#C9C6BC" }} />
    </div>
  </div>
);

export const DossieMemoria: React.FC<Props> = ({
  subtitulo, corDestaque, nArquivos, duracaoFrames, glowFinal, reducedMotion, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reduced = shouldReduceMotion(reducedMotion);
  const HL = corDestaque;
  const n = nArquivos;

  const draw = reduced ? 1 : spring({ frame, fps, config: { damping: 15, mass: 0.8, stiffness: 120 } });
  const drawScale = interpolate(draw, [0, 1], [0.82, 1]);
  const drawOp = interpolate(draw, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  const breath = reduced ? 1 : 1 + Math.sin(frame / 11) * 0.02;

  const wake = reduced ? 0 : interpolate(
    spring({ frame: frame - 22, fps, config: { damping: 9, mass: 0.5, stiffness: 190 } }),
    [0, 0.5, 1], [0, 0.08, 0], { extrapolateLeft: "clamp" }
  );

  const FLY_DUR = 26;
  const frags = Array.from({ length: n }, (_, i) => {
    const ang = random(`ang-${i}`) * Math.PI * 2;
    const dist = 620 + random(`dist-${i}`) * 220;
    const appearF = 26 + i * 2;
    const flyF = 45 + i * 3;
    const spin = (random(`spin-${i}`) - 0.5) * 220;
    const emoji = EMOJIS[i % EMOJIS.length];
    return { ang, dist, appearF, flyF, spin, emoji, arrival: flyF + FLY_DUR };
  });

  const absorbed = frags.filter((f) => frame >= f.arrival).length;
  const absorbFrac = absorbed / n;

  const microKick = reduced ? 0 : frags.reduce((acc, f) => {
    const p = spring({ frame: frame - f.arrival, fps, config: { damping: 8, mass: 0.4, stiffness: 260 } });
    return acc + interpolate(p, [0, 0.4, 1], [0, 0.05, 0]);
  }, 0);
  const brainScale = drawScale * breath + wake + microKick;

  const settleAt = duracaoFrames - 18;
  const settle = reduced ? 0 : interpolate(
    spring({ frame: frame - settleAt, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } }),
    [0, 0.5, 1], [0, 0.05, 0], { extrapolateLeft: "clamp" }
  );
  const subIn = reduced ? 1 : interpolate(frame - (settleAt - 6), [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const fullGlow = glowFinal ? absorbFrac : 0;

  const SC = 1.35;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : indigoBg, justifyContent: "center", alignItems: "center", overflow: "hidden" }}>
      {!transparent && <Bokeh reduced={reduced} />}

      <div style={{ position: "relative", width: 1920, height: 1080, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
        <div style={{ position: "relative", width: VB * SC, height: VBH * SC, marginTop: -40 }}>

          <div style={{
            position: "absolute", inset: -70, borderRadius: "50%", opacity: (0.1 + fullGlow * 0.4 + settle * 2) * drawOp,
            background: `radial-gradient(circle, ${HL}55, ${HL}18 45%, transparent 68%)`, filter: "blur(24px)",
            transform: `scale(${brainScale})`,
          }} />

          {frags.map((f, i) => {
            if (frame < f.appearF) return null;

            const flyLocal = frame - f.flyF;
            const t = interpolate(flyLocal, [0, FLY_DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            if (t >= 1) return null;

            const posAt = (prog: number) => {
              const ein = Easing.in(Easing.cubic)(Math.max(0, prog));
              const r = interpolate(ein, [0, 1], [f.dist, 0]);
              const a = f.ang + ein * 1.7;
              return { x: Math.cos(a) * r, y: Math.sin(a) * r };
            };
            const jitter = t <= 0 ? Math.sin(frame * 1.6 + i) * 3 : 0;
            const cur = posAt(t);
            const scale = interpolate(t, [0, 0.82, 1], [1, 0.85, 0.08]) * SC;
            const rot = f.spin * (1 - Easing.in(Easing.cubic)(t));
            const op = interpolate(t, [0, 0.06, 0.8, 1], [reduced ? 1 : 0.35, 1, 1, 0], { extrapolateLeft: "clamp" });

            const ghosts = !reduced && t > 0.4 ? [0.05, 0.1] : [];

            return (
              <div key={i}>
                {ghosts.map((dt, g) => {
                  const gp = posAt(t - dt);
                  return (
                    <div key={g} style={{
                      position: "absolute", left: "50%", top: "50%", marginLeft: -46, marginTop: -56,
                      transform: `translate(${gp.x + jitter}px, ${gp.y}px) scale(${scale}) rotate(${rot}deg)`,
                      opacity: op * (0.22 - g * 0.08), filter: "blur(2px)",
                    }}><Fragment emoji={f.emoji} /></div>
                  );
                })}
                <div style={{
                  position: "absolute", left: "50%", top: "50%", marginLeft: -46, marginTop: -56,
                  transform: `translate(${cur.x + jitter}px, ${cur.y}px) scale(${scale}) rotate(${rot}deg)`,
                  opacity: op,
                }}><Fragment emoji={f.emoji} /></div>
              </div>
            );
          })}

          {frags.map((f, i) => {
            const bl = frame - f.arrival;
            if (bl < 0 || bl > 16) return null;
            const bp = interpolate(bl, [0, 16], [0, 1]);
            const rr = interpolate(bp, [0, 1], [6, 70]) * SC;
            return (
              <div key={`b${i}`} style={{
                position: "absolute", left: "50%", top: "50%", width: rr * 2, height: rr * 2,
                marginLeft: -rr, marginTop: -rr, borderRadius: "50%",
                border: `${interpolate(bp, [0, 1], [4, 0.5])}px solid ${HL}`,
                opacity: interpolate(bp, [0, 1], [0.8, 0]),
              }} />
            );
          })}

          <svg viewBox={`0 0 ${VB} ${VBH}`} style={{
            position: "absolute", inset: 0, width: "100%", height: "100%", opacity: drawOp,
            transform: `scale(${brainScale})`, transformOrigin: "center", overflow: "visible",
            filter: "drop-shadow(0 24px 40px rgba(0,0,0,0.5))",
          }}>
            <defs>
              <filter id="nodeGlow" x="-120%" y="-120%" width="340%" height="340%">
                <feGaussianBlur stdDeviation="3.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            <path d={brainOutline} fill={V2.paper} stroke={V2.ink} strokeWidth={3} strokeLinejoin="round" />
            <path d={brainOutline} fill={HL} opacity={absorbFrac * 0.5 + settle * 3} />
            <path d={fissura} fill="none" stroke={V2.ink} strokeWidth={2.4} strokeLinecap="round" />
            {SULCI.map((d, i) => <path key={i} d={d} fill="none" stroke={V2.ink} strokeWidth={2.2} strokeLinecap="round" />)}

            {NODES.map(([x, y], i) => {
              const on = i / NODES.length < absorbFrac + 0.04;
              const flick = on ? interpolate(Math.sin((frame - i * 5) / 7), [-1, 1], [0.7, 1]) : 1;
              return (
                <circle key={i} cx={x} cy={y} r={on ? 5.5 : 3.4}
                  fill={on ? HL : V2.inkSoft} stroke={on ? V2.ink : "none"} strokeWidth={1}
                  opacity={(on ? flick : 0.5) * drawOp} filter={on ? "url(#nodeGlow)" : undefined} />
              );
            })}
          </svg>
        </div>

        {subtitulo && (
          <div style={{
            marginTop: 30, fontFamily: SANS, fontWeight: 700, fontSize: 46, color: V2.paper,
            opacity: subIn, transform: `translateY(${(1 - subIn) * 16}px)`, textAlign: "center",
            textShadow: "0 4px 18px rgba(0,0,0,0.6)",
          }}>{subtitulo}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const memoriaDefaults: Props = {
  subtitulo: "tudo que você já fez — num lugar só",
  corDestaque: "#EEEA5A",
  nArquivos: 16,
  duracaoFrames: 135,
  glowFinal: true,
};
