import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, SNAP, SUCK } from "./fx";
import { ScrimBox } from "./scrimBox";

export const aMesmaPlaquinhaSchema = z.object({
  durF: z.number().default(102),
  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(1560),
  zonaY: z.number().default(100),
  zonaW: z.number().default(340),
  zonaH: z.number().default(420),

  nasce1F: z.number().default(12),
  nasce2F: z.number().default(22),
  nasce3F: z.number().default(32),
  cravaF: z.number().default(44),
  cresceF: z.number().default(66),
  transbordaF: z.number().default(79),
  descolaF: z.number().default(90),
  fadeOutF: z.number().default(6),

  maqW: z.number().default(244),
  maqH: z.number().default(88),
  gapY: z.number().default(30),
  membro: z.number().default(44),

  plaqW: z.number().default(96),
  plaqH: z.number().default(34),
  plaqDX: z.number().default(18),
  plaqDY: z.number().default(14),
  plaqDescola: z.number().default(6),

  corCorpo: z.string().default(KIN.gold),
  corPlaquinha: z.string().default(KIN.cyan),
  corMorta: z.string().default("#8A93A0"),
  scrimOp: z.number().default(0.86),
});

export type AMesmaPlaquinhaProps = z.infer<typeof aMesmaPlaquinhaSchema>;

export const aMesmaPlaquinhaDefaults: AMesmaPlaquinhaProps = {
  durF: 102,
  impactFrame: 12,
  transparent: true,
  zonaX: 1560,
  zonaY: 100,
  zonaW: 340,
  zonaH: 420,
  nasce1F: 12,
  nasce2F: 22,
  nasce3F: 32,
  cravaF: 44,
  cresceF: 66,
  transbordaF: 79,
  descolaF: 90,
  fadeOutF: 6,
  maqW: 244,
  maqH: 88,
  gapY: 30,
  membro: 44,
  plaqW: 96,
  plaqH: 34,
  plaqDX: 18,
  plaqDY: 14,
  plaqDescola: 6,
  corCorpo: KIN.gold,
  corPlaquinha: KIN.cyan,
  corMorta: "#8A93A0",
  scrimOp: 0.86,
};

const Traco: React.FC<{
  d: string;
  cor: string;
  w?: number;
  cap?: "round" | "butt";
}> = ({ d, cor, w = 6, cap = "round" }) => (
  <>
    <path d={d} stroke="#05070B" strokeWidth={w + 7} strokeLinecap={cap} fill="none" opacity={0.9} />
    <path d={d} stroke={cor} strokeWidth={w} strokeLinecap={cap} fill="none" />
  </>
);

export const MotionAMesmaPlaquinha: React.FC<AMesmaPlaquinhaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], clamp);

  const mx = p.zonaX + (p.zonaW - p.maqW) / 2;
  const rowY = (i: number) => p.zonaY + 34 + i * (p.maqH + p.gapY);
  const nasce = [p.nasce1F, p.nasce2F, p.nasce3F];
  const ENTRA = 11;

  const scrimY = rowY(0) - 32;
  const scrimBot = interpolate(
    frame,
    [p.nasce1F, p.nasce2F, p.nasce3F, p.nasce3F + ENTRA],
    [rowY(0) + p.maqH + 30, rowY(0) + p.maqH + 30, rowY(1) + p.maqH + 30,
     p.zonaY + p.zonaH - 4],
    clamp,
  );
  const scrimH = scrimBot - scrimY;
  const scrimShow = interpolate(frame, [p.nasce1F, p.nasce1F + 8], [0, 1], clamp);

  const flash = interpolate(frame - p.impactFrame, [0, 3, 9], [0, 0.34, 0], clamp);

  const cravaIn = interpolate(frame, [p.cravaF - 5, p.cravaF], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const cravaOp = interpolate(frame, [p.cravaF - 5, p.cravaF - 2], [0, 1], clamp);
  const estalo = frame >= p.cravaF && frame < p.cravaF + 2 ? 1 : 0;

  const shakeAmt = interpolate(frame - p.cravaF, [0, 6], [2, 0], clamp);
  const shakeOn = frame >= p.cravaF && frame < p.cravaF + 6;

  const pisca = frame === p.descolaF;
  const desc = interpolate(spring({
    frame: frame - p.descolaF,
    fps,
    config: { damping: 11, mass: 0.4, stiffness: 190 },
  }), [0, 1], [0, 1], clamp);
  const dShake = interpolate(frame - p.descolaF, [0, 8], [3, 0], clamp);
  const dOn = frame >= p.descolaF && frame < p.descolaF + 8;

  if (fade <= 0.004 && frame >= p.durF - 1) return <AbsoluteFill />;

  const maquinas = [0, 1, 2].map((i) => {
    const born = nasce[i];
    const land = born + ENTRA;
    const t = interpolate(frame, [born, land], [0, 1], { ...clamp, easing: SUCK });

    const op = frame < born ? 0 : interpolate(frame, [born, born + 3], [0.35, 1], clamp);

    const dx = 0;
    const dy = i === 0 ? -(1 - t) * 14 : -(1 - t) * 52;

    const dec = interpolate(frame - land, [0, 11], [1, 0], clamp);
    const rico = frame >= land ? Math.sin((frame - land) * 1.15) * 3 * dec : 0;
    const sc = interpolate(t, [0, 1], [i === 0 ? 0.18 : 0.72, 1], { ...clamp, easing: SNAP });

    const entraBlur = interpolate(t, [0, 0.55, 1], [4.5, 2.4, 0], clamp);
    const sx = shakeOn ? Math.sin((frame + i * 3) * 3.3) * shakeAmt : 0;
    const sy = shakeOn ? Math.cos((frame + i * 3) * 2.9) * shakeAmt : 0;

    const g = spring({
      frame: frame - (p.cresceF + i * 3),
      fps,
      config: { damping: 13, mass: 0.5, stiffness: 95 + i * 10 },
    });
    const blur = interpolate(g, [0, 0.4, 1], [0, 3.4, 0], clamp);
    return { i, born, op, dx, dy, rico, sc, sx, sy, g, blur, entraBlur, y: rowY(i) };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={p.zonaX}
        y={scrimY}
        w={p.zonaW}
        h={scrimH}
        fadeL={62}
        fadeR={62}
        fadeT={62}
        fadeB={62}
        op={p.scrimOp * fade * scrimShow}
      />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <GlowDefs id="amp-glow" std={2.4} />
          <GlowDefs id="amp-plaq" std={5} />
        </defs>
        <g opacity={fade}>
          {maquinas.map((m) => {
            const x = mx;
            const y = m.y;
            const w = p.maqW;
            const h = p.maqH;
            const cx = x + w / 2;
            const cy = y + h / 2;

            const ci = (x + p.plaqDX + p.plaqW + 14 + (x + w - 14)) / 2;
            const ext = p.membro * m.g;
            return (
              <g
                key={m.i}
                opacity={m.op}
                filter={m.entraBlur > 0.05 ? `blur(${m.entraBlur}px)` : undefined}
                transform={`translate(${m.dx + m.sx} ${m.dy + m.rico + m.sy}) rotate(0) translate(${cx} ${cy}) scale(${m.sc}) translate(${-cx} ${-cy})`}
              >
                <g filter={`blur(${m.blur}px)`} opacity={m.g > 0.02 ? 1 : 0}>
                  {m.i === 0 && (
                    <>
                      <Traco d={`M ${x} ${cy} H ${x - ext}`} cor={p.corCorpo} w={18} cap="butt" />
                      {ext > 12 && (
                        <>
                          <rect x={x - ext} y={cy - 35} width={26} height={70} fill={p.corCorpo} stroke="#05070B" strokeWidth={4} />
                          <rect x={x - ext + 8} y={cy - 22} width={10} height={44} fill="#05070B" opacity={0.55} />
                        </>
                      )}
                    </>
                  )}
                  {m.i === 1 && (
                    <>
                      <Traco d={`M ${x} ${y + h * 0.35} L ${x - ext * 0.6} ${y + h * 0.35 - ext * 0.75}`} cor={p.corCorpo} w={10} />
                      <Traco d={`M ${x + w} ${y + h * 0.35} L ${x + w + ext * 0.6} ${y + h * 0.35 - ext * 0.75}`} cor={p.corCorpo} w={10} />
                      {ext > 12 && (
                        <>
                          <circle cx={x - ext * 0.6} cy={y + h * 0.35 - ext * 0.75} r={11} fill={p.corCorpo} stroke="#05070B" strokeWidth={4} />
                          <circle cx={x + w + ext * 0.6} cy={y + h * 0.35 - ext * 0.75} r={11} fill={p.corCorpo} stroke="#05070B" strokeWidth={4} />
                        </>
                      )}
                    </>
                  )}
                  {m.i === 2 && ext > 4 && (
                    <>
                      <rect
                        x={cx - (w - 70) / 2}
                        y={y + h}
                        width={w - 70}
                        height={ext * 1.2}
                        fill="#12100B"
                        fillOpacity={0.95}
                        stroke={p.corCorpo}
                        strokeWidth={5}
                      />
                      {ext > 20 && (
                        <g stroke={p.corCorpo} strokeWidth={5} fill="none" opacity={0.95}>
                          <path d={`M ${cx - 52} ${y + h + 26} H ${cx + 52}`} />
                          <path d={`M ${cx - 52} ${y + h + 26} v -9 M ${cx} ${y + h + 26} v -9 M ${cx + 52} ${y + h + 26} v -9`} />
                        </g>
                      )}
                    </>
                  )}
                </g>

                <rect x={x} y={y} width={w} height={h} fill="#12100B" fillOpacity={0.95} />
                <rect x={x} y={y} width={w} height={h} fill="none" stroke={p.corCorpo} strokeWidth={5} filter="url(#amp-glow)" />

                {m.i === 0 && (
                  <g stroke={p.corCorpo} strokeWidth={4} fill="none" opacity={0.95}>
                    {[-26, 26].map((o, k) => (
                      <g key={k} transform={`translate(${ci + o} ${cy}) rotate(${(frame - m.born) * (k ? -1.7 : 2.1)})`}>
                        <circle r={21} />
                        <path d="M -21 0 H 21 M 0 -21 V 21" />
                      </g>
                    ))}
                  </g>
                )}
                {m.i === 1 && (
                  <g stroke={p.corCorpo} strokeWidth={4} fill="none" opacity={0.95}>
                    <path d={`M ${ci - 50} ${cy - 22} H ${ci + 50} L ${ci + 14} ${cy + 20} H ${ci - 14} Z`} />
                    <path d={`M ${ci} ${cy + 20} V ${cy + 30}`} />
                  </g>
                )}
                {m.i === 2 && (
                  <g stroke={p.corCorpo} strokeWidth={4} fill="none" opacity={0.95}>
                    {[-40, 0, 40].map((o, k) => (
                      <path key={k} d={`M ${ci + o} ${cy - 24} V ${cy + 22} M ${ci + o - 12} ${cy + 22} H ${ci + o + 12}`} />
                    ))}
                  </g>
                )}

                {cravaOp > 0.01 && (
                  <g
                    opacity={cravaOp}
                    transform={`translate(${dOn ? Math.sin((frame + m.i * 2) * 3.7) * dShake : 0} ${dOn ? Math.cos((frame + m.i * 2) * 3.1) * dShake : 0})`}
                  >
                    <g
                      transform={`translate(${-p.plaqDescola * desc} ${-p.plaqDescola * desc}) translate(${x + p.plaqDX + p.plaqW / 2} ${y + p.plaqDY + p.plaqH / 2}) scale(${interpolate(cravaIn, [0, 1], [1.75, 1])}) translate(${-(x + p.plaqDX + p.plaqW / 2)} ${-(y + p.plaqDY + p.plaqH / 2)})`}
                    >
                      {desc > 0.02 && (
                        <rect
                          x={x + p.plaqDX + p.plaqDescola * desc}
                          y={y + p.plaqDY + p.plaqDescola * desc}
                          width={p.plaqW}
                          height={p.plaqH}
                          fill="#05070B"
                          opacity={0.75}
                        />
                      )}
                      <rect
                        x={x + p.plaqDX}
                        y={y + p.plaqDY}
                        width={p.plaqW}
                        height={p.plaqH}
                        fill={pisca ? p.corMorta : p.corPlaquinha}
                        stroke="#05070B"
                        strokeWidth={3}
                        filter={estalo ? "url(#amp-plaq)" : undefined}
                      />
                      {estalo === 1 && (
                        <rect
                          x={x + p.plaqDX - 5}
                          y={y + p.plaqDY - 5}
                          width={p.plaqW + 10}
                          height={p.plaqH + 10}
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth={3}
                          opacity={0.9}
                        />
                      )}
                    </g>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {flash > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: p.zonaX,
            top: scrimY,
            width: p.zonaW,
            height: scrimH,
            background: `radial-gradient(60% 34% at 50% 14%, ${p.corCorpo}, transparent 70%)`,
            opacity: flash * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
