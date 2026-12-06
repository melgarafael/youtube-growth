import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Scrim, Flash, GlowDefs, KIN, OUT, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const STROKE = "#6E7C90";

export const esteiraSchema = z.object({
  stations: z.array(z.string()).default(["INPUT", "PROCESSAMENTO", "OUTPUT"]),

  pieces: z.number().default(5),

  selo: z.string().default(""),

  vazio: z.string().default(""),
  impactFrame: z.number().default(46),
  durF: z.number().default(96),
  color: z.string().default(KIN.red),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof esteiraSchema>;

export const MotionEsteiraMorta: React.FC<Props> = ({
  stations, pieces, selo, vazio, impactFrame, durF, color, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.4 : 2.8, pulse: 0,
  });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.64 : 1;

  const VW = 1660 * S, VH = 840 * S;
  const BELT_Y = 300 * S;
  const BELT_H = 34 * S;
  const BELT_END = 1180 * S;
  const RIB = 58 * S;
  const SPEED = 3.6 * S;

  const shift = (frame * SPEED) % RIB;
  const ribs = Array.from({ length: Math.ceil(BELT_END / RIB) + 1 }, (_, i) => i * RIB - shift);

  const stW = 306 * S, stH = 126 * S;
  const stX = [120 * S, 526 * S, 932 * S];
  const stY = BELT_Y - stH - 34 * S;

  const TRAVEL = (BELT_END + 120 * S) / SPEED;
  const GAP = 16;
  const heroi = Math.min(pieces - 1, 2);
  const born = (i: number) => impactFrame - TRAVEL + (i - heroi) * GAP;

  const parts = Array.from({ length: pieces }, (_, i) => {
    const t = frame - born(i);
    if (t < 0) return null;
    const xFlat = t * SPEED - 120 * S;
    if (xFlat < -100 * S) return null;
    const over = xFlat - BELT_END;
    const falling = over > 0;

    const tf = falling ? over / SPEED : 0;
    const y = falling ? 1.35 * S * tf * tf : 0;
    const rot = falling ? tf * 4.2 : 0;
    const fade = falling ? interpolate(y, [0, VH - BELT_Y - 120 * S, VH - BELT_Y + 40 * S], [1, 1, 0], clamp) : 1;
    return { x: xFlat, y, rot, fade, hero: i === heroi };
  });

  const PW = 92 * S, PH = 66 * S;

  const seloIn = spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
  const seloScale = interpolate(seloIn, [0, 0.55, 1], [1.9, 0.94, 1], clamp);
  const seloOp = interpolate(frame - impactFrame, [0, 4], [0, 1], clamp);

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 100 : 0, paddingLeft: atTop ? 78 : 0,
    }}>
      {!transparent && <Vignette color={color} />}
      {atTop && <Scrim cx={40} cy={28} rx={54} ry={30} />}
      <div style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: op }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="em-glow" std={5 * S} />
            <GlowDefs id="em-glow-s" std={2.4 * S} />
          </defs>

          <rect x={-60 * S} y={BELT_Y} width={BELT_END + 60 * S} height={BELT_H}
            fill="#1A222E" stroke={STROKE} strokeWidth={2.6 * S} />
          <clipPath id="em-clip">
            <rect x={-60 * S} y={BELT_Y} width={BELT_END + 60 * S} height={BELT_H} />
          </clipPath>
          <g clipPath="url(#em-clip)">
            {ribs.map((x, i) => (
              <rect key={i} x={x} y={BELT_Y} width={6 * S} height={BELT_H} fill={STROKE} opacity={0.8} />
            ))}
          </g>
          <rect x={BELT_END - 4 * S} y={BELT_Y - 10 * S} width={8 * S} height={BELT_H + 20 * S}
            fill={color} filter="url(#em-glow)" />

          {stations.slice(0, 3).map((label, i) => (
            <g key={label}>
              <rect x={stX[i]} y={stY} width={stW} height={stH} rx={12 * S}
                fill="#141C27" stroke={STROKE} strokeWidth={3.2 * S} filter="url(#em-glow-s)" />
              <text x={stX[i] + stW / 2} y={stY + stH / 2 + 12 * S} textAnchor="middle"
                fontFamily={SANS} fontWeight={800} fontSize={(label.length > 9 ? 32 : 40) * S}
                fill="#E6E8EE" letterSpacing={1.4 * S}>{label}</text>
              <line x1={stX[i] + stW / 2} y1={stY + stH} x2={stX[i] + stW / 2} y2={BELT_Y}
                stroke={STROKE} strokeWidth={2.4 * S} strokeDasharray={`${6 * S} ${6 * S}`} opacity={0.7} />
            </g>
          ))}

          {parts.map((p, i) => p === null || p.fade <= 0.01 ? null : (
            <g key={i} transform={`translate(${p.x}, ${BELT_Y - PH + p.y}) rotate(${p.rot} ${PW / 2} ${PH / 2})`}
              opacity={p.fade}>
              <rect width={PW} height={PH} rx={9 * S}
                fill={p.hero ? "#241A1C" : "#1E2836"}
                stroke={p.hero ? color : STROKE} strokeWidth={(p.hero ? 4 : 2.8) * S}
                filter={p.hero ? "url(#em-glow)" : "url(#em-glow-s)"} />
              <rect x={16 * S} y={19 * S} width={PW - 32 * S} height={5 * S} rx={3 * S}
                fill={p.hero ? color : STROKE} opacity={0.75} />
              <rect x={16 * S} y={34 * S} width={(PW - 32 * S) * 0.58} height={5 * S} rx={3 * S}
                fill={p.hero ? color : STROKE} opacity={0.55} />
            </g>
          ))}

          {vazio ? (
            <text x={VW - 40 * S} y={BELT_Y + 132 * S} textAnchor="end" fontFamily={SANS}
              fontWeight={800} fontSize={46 * S} fill={color} letterSpacing={5 * S}
              opacity={interpolate(frame - impactFrame, [-6, 6], [0, 0.95], clamp)}
              style={{ filter: `drop-shadow(0 ${3 * S}px ${10 * S}px rgba(0,0,0,0.9))` }}>
              {vazio}
            </text>
          ) : null}
        </svg>

        {selo ? (
          <div style={{
            position: "absolute", left: atTop ? 40 * S : "50%", top: 18 * S,
            transform: `translateX(${atTop ? 0 : -50}%) scale(${seloScale}) rotate(-3deg)`,
            opacity: seloOp, fontFamily: SANS, fontWeight: 800, fontSize: 34 * S, color: "#fff",
            background: color, padding: `${8 * S}px ${18 * S}px`, borderRadius: 6 * S,
            letterSpacing: 1.5 * S, boxShadow: `0 ${10 * S}px ${28 * S}px rgba(0,0,0,0.6)`,
          }}>{selo}</div>
        ) : null}
      </div>
      <Flash opacity={flash} color={color} at="72% 62%" />
    </AbsoluteFill>
  );
};

export const esteiraDefaults: Props = {
  stations: ["INPUT", "PROCESSAMENTO", "OUTPUT"],
  pieces: 5,
  selo: "",
  vazio: "",
  impactFrame: 46,
  durF: 96,
  color: KIN.red,
  anchor: "center",
};
