import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const lequeSchema = z.object({

  total: z.number(),

  angDe: z.number(),
  angAte: z.number(),

  boxL: z.number(),
  boxT: z.number(),
  boxW: z.number(),
  boxH: z.number(),

  scrim: z.number(),
  impactFrame: z.number(),
  durF: z.number(),

  color: z.string(),

  corBloco: z.string(),
  transparent: z.boolean(),
});
export type Props = z.infer<typeof lequeSchema>;

export const MotionLeque: React.FC<Props> = ({
  total, angDe, angAte, boxL, boxT, boxW, boxH, scrim,
  impactFrame, durF, color, corBloco, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 1.6, pulse: 0 });

  const op = interpolate(frame, [1, 7, durF - 9, durF - 2], [0, 1, 1, 0], clamp);

  const VX = boxW * 0.156;
  const VY = boxH * 0.805;
  const DY = VY - boxH * 0.083;
  const DX = boxW - VX - boxW * 0.091;

  const N = Math.max(1, Math.round(total));
  const tracos = Array.from({ length: N }, (_, i) => {
    const ang = N === 1 ? (angDe + angAte) / 2 : angDe + ((angAte - angDe) * i) / (N - 1);
    const rad = (ang * Math.PI) / 180;
    const c = Math.cos(rad), s = Math.sin(rad);

    const L = 0.88 * Math.min(DY / Math.max(0.02, Math.abs(s)), DX / Math.max(0.02, Math.abs(c)));
    return { x: VX + c * L, y: VY + s * L };
  });

  const abre = (i: number) =>
    spring({ frame: frame - i, fps, config: { damping: 13, mass: 0.45, stiffness: 210 } });

  const pulso = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 8, mass: 0.5, stiffness: 200 } }),
    [0, 0.45, 1], [1, 1.22, 1], clamp,
  );

  const t = interpolate(frame, [0, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const conta = Math.max(1, Math.round(N * t));

  const numFs = Math.round(boxH * 0.152);
  const BW = boxW * 0.078, BH = boxH * 0.056;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={color} />}
      {transparent && scrim > 0 ? (
        <Scrim
          cx={((boxL + boxW / 2) / 1920) * 100}
          cy={((boxT + boxH / 2) / 1080) * 100}
          rx={((boxW * 1.18) / 1920) * 100}
          ry={((boxH * 1.05) / 1080) * 100}
          intensity={scrim * op}
        />
      ) : null}

      <div style={{
        position: "absolute",
        left: boxL, top: boxT, width: boxW, height: boxH,
        transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: op,
      }}>
        <svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="lq-glow" std={6} />
            <GlowDefs id="lq-glow-s" std={2.4} />
          </defs>

          {tracos.map((p, i) => {
            const a = abre(i);
            if (a <= 0.004) return null;
            const ex = VX + (p.x - VX) * a;
            const ey = VY + (p.y - VY) * a;
            const opT = interpolate(a, [0, 0.22], [0, 1], clamp);
            const opB = interpolate(a, [0.42, 0.78], [0, 1], clamp);
            return (
              <g key={i} opacity={opT}>
                <line x1={VX} y1={VY} x2={ex} y2={ey} stroke="#05070B" strokeWidth={15}
                  strokeLinecap="round" opacity={0.62} />
                <line x1={VX} y1={VY} x2={ex} y2={ey} stroke={color} strokeWidth={10}
                  strokeLinecap="round" opacity={0.2} />
                <line x1={VX} y1={VY} x2={ex} y2={ey} stroke={color} strokeWidth={4.6}
                  strokeLinecap="round" opacity={0.98} />
                {opB > 0.01 ? (
                  <g opacity={opB} transform={`translate(${ex} ${ey}) scale(${pulso}) translate(${-ex} ${-ey})`}>
                    <rect x={ex - BW / 2 - 3} y={ey - BH / 2 - 3} width={BW + 6} height={BH + 6}
                      rx={8} fill="#05070B" opacity={0.66} />
                    <rect x={ex - BW / 2} y={ey - BH / 2} width={BW} height={BH} rx={6}
                      fill={KIN.bg} fillOpacity={0.9} stroke={corBloco} strokeWidth={2.8}
                      filter="url(#lq-glow-s)" />
                  </g>
                ) : null}
              </g>
            );
          })}

          <circle cx={VX} cy={VY} r={17} fill="#05070B" opacity={0.66} />
          <circle cx={VX} cy={VY} r={11} fill={color} filter="url(#lq-glow)" />
          <circle cx={VX} cy={VY} r={22} fill="none" stroke={color} strokeWidth={2}
            opacity={interpolate(frame - impactFrame, [0, 6, 16], [0, 0.85, 0.3], clamp)} />

          <text x={VX} y={VY + numFs + 14} textAnchor="middle" fontFamily={SANS} fontWeight={800}
            fontSize={numFs} fill={color} letterSpacing={-1}
            style={{ filter: "drop-shadow(0 0 4px rgba(0,0,0,1)) drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
            {conta}
          </text>
        </svg>

        <div style={{ position: "absolute", left: VX, top: VY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, corBloco]}
            count={10} spread={92} />
        </div>
      </div>

      <Flash opacity={flash} color={color} at={`${boxL + VX}px ${boxT + VY}px`} />
    </AbsoluteFill>
  );
};

export const lequeDefaults: Props = {
  total: 7,
  angDe: -88,
  angAte: -8,
  boxL: 1440, boxT: 60, boxW: 460, boxH: 410,
  scrim: 0.62,
  impactFrame: 12,
  durF: 54,
  color: KIN.gold,
  corBloco: KIN.green,
  transparent: true,
};
