import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Scrim, Flash, GlowDefs, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const motorSchema = z.object({ label: z.string(), color: z.string().default(KIN.cyan) });

export const motoresSchema = z.object({
  motores: z.array(motorSchema).default([
    { label: "COMERCIAL", color: KIN.green },
    { label: "FINANCEIRO", color: KIN.gold },
    { label: "SUPORTE", color: KIN.cyan },
  ]),

  demanda: z.string().default(""),

  ativo: z.number().default(0),

  tambem: z.number().default(-1),

  ponte: z.string().default("ORQUESTRAÇÃO"),
  impactFrame: z.number().default(52),
  durF: z.number().default(120),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("top"),
});
type Props = z.infer<typeof motoresSchema>;

export const MotionMotores: React.FC<Props> = ({
  motores, demanda, ativo, tambem, ponte, impactFrame, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.5 : 3.0, pulse: 0,
  });

  const S = atTop ? 0.88 : 1;
  const list = motores.slice(0, 4);
  const SPACING = 330 * S;
  const VW = SPACING * (list.length - 1) + 400 * S;
  const VH = 430 * S;
  const CY = 250 * S;
  const x = (i: number) => (VW - SPACING * (list.length - 1)) / 2 + i * SPACING;

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);
  const entrada = (i: number) =>
    interpolate(spring({ frame: frame - 2 - i * 4, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } }),
      [0, 1], [0, 1], clamp);

  const desce = interpolate(frame, [10, impactFrame], [0, 1], { ...clamp, easing: OUT });

  const aceso = (i: number) =>
    (i === ativo || i === tambem)
      ? interpolate(spring({ frame: frame - impactFrame - (i === tambem ? 10 : 0), fps, config: { damping: 12, mass: 0.5, stiffness: 200 } }), [0, 1], [0, 1], clamp)
      : 0;

  const giro = (i: number) => {
    const lenta = frame * 0.55;
    const extra = aceso(i) > 0
      ? interpolate(frame - impactFrame, [0, 30], [0, 260], clamp) * aceso(i)
      : 0;
    return lenta + extra * (i % 2 ? -1 : 1);
  };

  const R = 82 * S;
  const pontePronta = tambem >= 0
    ? interpolate(frame - impactFrame, [14, 32], [0, 1], { ...clamp, easing: OUT }) : 0;

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 104 : 0, paddingLeft: atTop ? 78 : 0,
    }}>
      {!transparent && <Vignette color={list[ativo]?.color ?? KIN.cyan} />}
      {atTop && <Scrim cx={38} cy={30} rx={54} ry={38} />}
      <div style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: op }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="mo-glow" std={4.5 * S} />
            <GlowDefs id="mo-glow-s" std={2.2 * S} />
          </defs>

          <line x1={x(0)} y1={92 * S} x2={x(list.length - 1)} y2={92 * S}
            stroke={KIN.grid} strokeWidth={2.4 * S} strokeDasharray={`${7 * S} ${7 * S}`} />
          {list.map((_, i) => (
            <line key={i} x1={x(i)} y1={92 * S} x2={x(i)} y2={CY - R - 8 * S}
              stroke={KIN.grid} strokeWidth={2 * S} opacity={0.6} />
          ))}

          {tambem >= 0 && pontePronta > 0.02 ? (
            <g opacity={pontePronta}>
              <path d={`M ${x(ativo)} ${CY + R + 6 * S} Q ${(x(ativo) + x(tambem)) / 2} ${CY + R + 96 * S} ${x(tambem)} ${CY + R + 6 * S}`}
                fill="none" stroke={KIN.gold} strokeWidth={3.2 * S} filter="url(#mo-glow-s)"
                strokeDasharray={420 * S} strokeDashoffset={420 * S * (1 - pontePronta)} />
              <text x={(x(ativo) + x(tambem)) / 2} y={CY + R + 84 * S} textAnchor="middle"
                fontFamily={SANS} fontWeight={800} fontSize={20 * S} fill={KIN.gold}
                letterSpacing={2.4 * S}>{ponte}</text>
            </g>
          ) : null}

          {list.map((m, i) => {
            const e = entrada(i);
            if (e <= 0.01) return null;
            const on = aceso(i);
            const cor = on > 0.05 ? m.color : KIN.grid;
            return (
              <g key={m.label} transform={`translate(${x(i)}, ${CY}) scale(${interpolate(e, [0, 1], [0.7, 1], clamp) * (1 + on * 0.08)})`}
                opacity={e}>
                <circle r={R} fill="#0D131C" stroke={cor} strokeWidth={(2.4 + on * 2.2) * S}
                  filter={on > 0.3 ? "url(#mo-glow)" : undefined} opacity={on > 0.05 ? 1 : 0.72} />
                <g transform={`rotate(${giro(i)})`}>
                  {Array.from({ length: 6 }, (_, k) => {
                    const a = (k / 6) * Math.PI * 2;
                    return (
                      <line key={k} x1={Math.cos(a) * R * 0.26} y1={Math.sin(a) * R * 0.26}
                        x2={Math.cos(a) * R * 0.74} y2={Math.sin(a) * R * 0.74}
                        stroke={cor} strokeWidth={(4 + on * 2) * S} strokeLinecap="round"
                        opacity={on > 0.05 ? 0.95 : 0.4} />
                    );
                  })}
                </g>
                <circle r={R * 0.2} fill={cor} opacity={on > 0.05 ? 1 : 0.5} />
                <text y={R + 40 * S} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                  fontSize={22 * S} fill={on > 0.05 ? "#fff" : KIN.ink} letterSpacing={1.6 * S}
                  style={{ filter: `drop-shadow(0 ${2 * S}px ${7 * S}px rgba(0,0,0,0.92))` }}>
                  {m.label}
                </text>
              </g>
            );
          })}

          {demanda ? (
            <g transform={`translate(${x(0) + (x(ativo) - x(0)) * desce}, ${interpolate(desce, [0, 1], [30 * S, 92 * S])})`}
              opacity={interpolate(frame, [10, 18], [0, 1], clamp)}>
              <rect x={-150 * S} y={-24 * S} width={300 * S} height={48 * S} rx={24 * S}
                fill="#111823" stroke={KIN.cyan} strokeWidth={2.2 * S} filter="url(#mo-glow-s)" />
              <text y={8 * S} textAnchor="middle" fontFamily={SANS} fontWeight={600}
                fontSize={22 * S} fill="#fff">{demanda}</text>
            </g>
          ) : null}
        </svg>

        {!atTop && (
          <div style={{ position: "absolute", left: x(ativo), top: CY }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[list[ativo]?.color ?? KIN.cyan, "#fff"]} spread={180} count={12} />
          </div>
        )}
      </div>
      <Flash opacity={flash} color={list[ativo]?.color ?? KIN.cyan} at="50% 52%" />
    </AbsoluteFill>
  );
};

export const motoresDefaults: Props = {
  motores: [
    { label: "COMERCIAL", color: KIN.green },
    { label: "FINANCEIRO", color: KIN.gold },
    { label: "SUPORTE", color: KIN.cyan },
  ],
  demanda: "",
  ativo: 0,
  tambem: -1,
  ponte: "ORQUESTRAÇÃO",
  impactFrame: 52,
  durF: 120,
  transparent: true,
  anchor: "top",
};
