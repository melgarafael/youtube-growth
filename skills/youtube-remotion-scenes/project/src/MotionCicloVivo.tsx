import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, PISO, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const mecSchema = z.object({ label: z.string(), emoji: z.string().default("") });

export const cicloVivoSchema = z.object({
  stations: z.array(z.string()).default(["INPUT", "PROCESSA", "OUTPUT"]),

  mecanismos: z.array(mecSchema).default([
    { label: "FILTRO", emoji: "⚙" },
    { label: "VERIFICA", emoji: "✓" },
    { label: "AUDITA", emoji: "🔎" },
    { label: "RELÓGIO", emoji: "⏱" },
  ]),

  morph: z.boolean().default(true),
  selo: z.string().default(""),
  impactFrame: z.number().default(74),
  durF: z.number().default(132),
  colorA: z.string().default(KIN.green),
  colorB: z.string().default(KIN.cyan),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof cicloVivoSchema>;

const SLOT_ST = [0, 2, 4];
const SLOT_MEC = [1, 3, 5, 6];
const N_SLOTS = 7;

export const MotionCicloVivo: React.FC<Props> = ({
  stations, mecanismos, morph, selo, impactFrame, durF, colorA, colorB, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.5 : 3.0, pulse: 0.1,
  });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.70 : 1;
  const VW = 1560 * S, VH = 700 * S;
  const CX = 780 * S, CY = 348 * S, R = 236 * S;

  const curva = morph
    ? interpolate(spring({ frame: frame - 14, fps, config: { damping: 15, mass: 0.9, stiffness: 90 } }),
        [0, 1], [0, 1], clamp)
    : 1;

  const ang = (slot: number) => (slot / N_SLOTS) * Math.PI * 2 - Math.PI / 2;
  const ringXY = (slot: number) => ({ x: CX + Math.cos(ang(slot)) * R, y: CY + Math.sin(ang(slot)) * R });

  const lineXY = (i: number) => ({ x: 425 * S + i * 355 * S, y: 236 * S });

  const stPos = SLOT_ST.map((slot, i) => {
    const a = lineXY(i), b = ringXY(slot);

    const c = interpolate(curva, [i * 0.12, 1], [0, 1], clamp);
    return { x: a.x + (b.x - a.x) * c, y: a.y + (b.y - a.y) * c, slot };
  });

  const stIn = (i: number) =>
    interpolate(spring({ frame: frame - 2 - i * 3, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } }),
      [0, 1], [0, 1], clamp);

  const MEC_T0 = morph ? 44 : 12;
  const mecs = mecanismos.slice(0, 4).map((m, i) => {
    const p = ringXY(SLOT_MEC[i]);
    const born = spring({ frame: frame - MEC_T0 - i * 6, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } });
    return { ...m, ...p, born: interpolate(born, [0, 1], [0, 1], clamp) };
  });

  const RING_LEN = 2 * Math.PI * R;
  const ringDraw = interpolate(curva, [0.15, 1], [0, 1], clamp);

  const pulsos = [0, 0.5].map((offset, i) => {
    const t = ((frame - MEC_T0) / (fps * 2.6) + offset) % 1;
    if (frame < MEC_T0) return null;
    const a = t * Math.PI * 2 - Math.PI / 2;
    return { x: CX + Math.cos(a) * R, y: CY + Math.sin(a) * R, c: i ? colorB : colorA };
  });

  const acende = interpolate(frame - impactFrame, [-10, 4], [0, 1], clamp);
  const stW = 214 * S, stH = 92 * S;
  const seloIn = spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 100 : 0, paddingLeft: atTop ? 78 : 0,
    }}>
      {!transparent && <Vignette color={colorA} />}
      {atTop && <Scrim cx={40} cy={34} rx={48} ry={44} />}
      <div style={{
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
        transformOrigin: atTop ? "top left" : "center", opacity: op,
      }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="cv-glow" std={5 * S} />
            <GlowDefs id="cv-glow-s" std={2.6 * S} />
            <radialGradient id="cv-core">
              <stop offset="0%" stopColor={colorA} stopOpacity={0.30} />
              <stop offset="100%" stopColor={colorA} stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx={CX} cy={CY} r={R * 0.92} fill="url(#cv-core)"
            opacity={ringDraw * (0.5 + 0.5 * Math.sin(frame / 13)) * (0.5 + acende * 0.5)} />

          <circle cx={CX} cy={CY} r={R} fill="none" stroke={colorA}
            strokeWidth={(3 + acende * 1.4) * S} strokeLinecap="round"
            strokeDasharray={RING_LEN} strokeDashoffset={RING_LEN * (1 - ringDraw)}
            transform={`rotate(-90 ${CX} ${CY})`} opacity={0.55 + acende * 0.35}
            filter="url(#cv-glow)" />

          {morph && curva < 0.98 ? (
            <line x1={lineXY(0).x} y1={lineXY(0).y} x2={lineXY(2).x} y2={lineXY(2).y}
              stroke={KIN.grid} strokeWidth={3 * S} opacity={(1 - curva) * 0.8} />
          ) : null}

          {pulsos.map((p, i) => p === null ? null : (
            <circle key={i} cx={p.x} cy={p.y} r={9 * S} fill={p.c} filter="url(#cv-glow)"
              opacity={0.9 * ringDraw} />
          ))}

          {mecs.map((m, i) => m.born <= 0.01 ? null : (
            <g key={m.label} transform={`translate(${m.x}, ${m.y}) scale(${interpolate(m.born, [0, 1], [0.4, 1], clamp)})`}
              opacity={m.born}>
              <circle r={36 * S} fill="#0E141C" stroke={colorB} strokeWidth={2.8 * S} filter="url(#cv-glow-s)" />
              <text y={12 * S} textAnchor="middle" fontSize={34 * S} fill={colorB}>{m.emoji}</text>
              <text y={62 * S} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                fontSize={PISO * S} fill={colorB} letterSpacing={1.0 * S}
                style={{ filter: `drop-shadow(0 ${2 * S}px ${6 * S}px rgba(0,0,0,0.9))` }}>{m.label}</text>
            </g>
          ))}

          {stPos.map((p, i) => {
            const e = stIn(i);
            if (e <= 0.01) return null;
            const w = stW * interpolate(curva, [0, 1], [1, 0.88], clamp);
            return (
              <g key={stations[i]} transform={`translate(${p.x - w / 2}, ${p.y - stH / 2}) scale(${interpolate(e, [0, 1], [0.7, 1], clamp)})`}
                style={{ transformOrigin: "center" }} opacity={e}>
                <rect width={w} height={stH} rx={10 * S} fill="#101822"
                  stroke={colorA} strokeWidth={(2.4 + acende * 1.2) * S}
                  filter={acende > 0.4 ? "url(#cv-glow-s)" : undefined} />
                <text x={w / 2} y={stH / 2 + 8 * S} textAnchor="middle" fontFamily={SANS}
                  fontWeight={800} fontSize={(stations[i].length > 9 ? PISO : 30) * S}
                  fill="#fff" letterSpacing={1.2 * S}>{stations[i]}</text>
              </g>
            );
          })}
        </svg>

        {selo ? (
          <div style={{
            position: "absolute", left: atTop ? 34 * S : "50%", top: 8 * S,
            transform: `translateX(${atTop ? 0 : -50}%) scale(${interpolate(seloIn, [0, 0.55, 1], [1.8, 0.95, 1], clamp)}) rotate(-2deg)`,
            opacity: interpolate(frame - impactFrame, [0, 4], [0, 1], clamp),
            fontFamily: SANS, fontWeight: 800, fontSize: 36 * S, color: "#08110C",
            background: colorA, padding: `${8 * S}px ${18 * S}px`, borderRadius: 6 * S,
            letterSpacing: 1.4 * S, boxShadow: `0 ${10 * S}px ${28 * S}px rgba(0,0,0,0.6)`,
          }}>{selo}</div>
        ) : null}

        {!atTop && (
          <div style={{ position: "absolute", left: CX, top: CY }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[colorA, colorB]}
              spread={230} count={14} />
          </div>
        )}
      </div>
      <Flash opacity={flash} color={colorA} at="50% 46%" />
    </AbsoluteFill>
  );
};

export const cicloVivoDefaults: Props = {
  stations: ["INPUT", "PROCESSA", "OUTPUT"],
  mecanismos: [
    { label: "FILTRO", emoji: "⚙" },
    { label: "VERIFICA", emoji: "✓" },
    { label: "AUDITA", emoji: "🔎" },
    { label: "RELÓGIO", emoji: "⏱" },
  ],
  morph: true,
  selo: "",
  impactFrame: 74,
  durF: 132,
  colorA: KIN.green,
  colorB: KIN.cyan,
  anchor: "center",
};
