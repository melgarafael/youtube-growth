import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

export const nomeQueVoceEscolheuSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),
  corPlaca1: z.string(),
  corPlaca2: z.string(),
});
type Props = z.infer<typeof nomeQueVoceEscolheuSchema>;

const ST = { w: 420, h: 260 };

const BOX = { x: -46, y: -62, w: 512, h: 380 };
const FADE = { L: 46, R: 46, T: 42, B: 56 };

const SLOT = { x: 120, y: -20, w: 180, h: 40 };

const COMP = [
  { x: 24, y: 56, w: 116, h: 158 },
  { x: 158, y: 104, w: 238, h: 62 },
  { x: 158, y: 178, w: 238, h: 36 },
];

const MARCA = [
  { x: 24, y: 22, w: 96, h: 18 },
  { x: 158, y: 78, w: 74, h: 16 },
  { x: 24, y: 226, w: 80, h: 14 },
];

const F_PISCA = 12;
const F_VOA = 34;
const F_SOLIDO = 52;
const F_SAI2 = 82;
const F_ENTRA2 = 84;
const F_CRAVA2 = 90;

export const MotionNomeQueVoceEscolheu: React.FC<Props> = ({
  impactFrame, durF, transparent, padLeft, padTop, escala, scrim, corPlaca1, corPlaca2,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.8, pulse: 0.06,
  });

  const FIM = durF - 3;

  const SAIDA = 4;
  const fade = interpolate(frame, [0, 6, FIM - SAIDA, FIM], [0, 1, 1, 0], clamp);

  const nasce = (d: number) =>
    spring({ frame: frame - d, fps, config: { damping: 14, mass: 0.5, stiffness: 230 } });
  const vChassi = nasce(0);
  const resp = 1 + Math.sin(frame * 0.08) * 0.01;

  const pisca = interpolate(frame, [F_PISCA, F_PISCA + 4, F_PISCA + 12], [0, 1, 0], clamp);
  const solido = interpolate(frame, [F_SOLIDO, F_SOLIDO + 10], [0, 1], clamp);

  const vazia = (i: number) =>
    interpolate(frame, [F_PISCA + i * 3, F_PISCA + i * 3 + 4, F_PISCA + i * 3 + 14],
      [0, 1, 0], clamp);

  const voo = interpolate(frame, [F_VOA, F_SOLIDO + 18], [0, 1], { ...clamp, easing: SUCK });
  const vooAnt = interpolate(frame - 1, [F_VOA, F_SOLIDO + 18], [0, 1], { ...clamp, easing: SUCK });
  const crava1 = interpolate(frame, [impactFrame - 4, impactFrame], [0, 1], { ...clamp, easing: SNAP });

  const p1x = interpolate(voo, [0, 1], [560, SLOT.x]);
  const p1y = interpolate(voo, [0, 1], [-96, SLOT.y - 26]) + 26 * crava1;
  const vel1 = Math.abs(voo - vooAnt) * 470;
  const sai1 = interpolate(frame, [F_SAI2, F_SAI2 + 6], [0, 1], { ...clamp, easing: SUCK });

  const voo2 = interpolate(frame, [F_ENTRA2, F_CRAVA2], [0, 1], { ...clamp, easing: SUCK });
  const voo2Ant = interpolate(frame - 1, [F_ENTRA2, F_CRAVA2], [0, 1], { ...clamp, easing: SUCK });
  const p2y = interpolate(voo2, [0, 1], [-118, SLOT.y]);
  const vel2 = Math.abs(voo2 - voo2Ant) * 98;
  const crava2 = spring({
    frame: frame - F_CRAVA2, fps, config: { damping: 11, mass: 0.4, stiffness: 280 },
  });

  const cheia1 = interpolate(frame, [impactFrame - 1, impactFrame], [0, 1], clamp)
    * (1 - interpolate(frame, [F_SAI2, F_SAI2 + 4], [0, 1], clamp));
  const cheia2 = interpolate(frame, [F_CRAVA2 - 1, F_CRAVA2], [0, 1], clamp);
  const corMarca = cheia2 > 0.5 ? corPlaca2 : corPlaca1;
  const cheia = Math.max(cheia1, cheia2);

  const S = escala;
  const slotG = {
    x: padLeft + (SLOT.x + SLOT.w / 2) * S,
    y: padTop + (SLOT.y + SLOT.h / 2) * S,
  };

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      <ScrimBox
        x={padLeft + BOX.x * S} y={padTop + BOX.y * S}
        w={BOX.w * S} h={BOX.h * S}
        fadeL={FADE.L} fadeR={FADE.R} fadeT={FADE.T} fadeB={FADE.B}
        op={scrim * fade}
      />

      <div
        style={{
          position: "absolute", left: padLeft, top: padTop, width: ST.w, height: ST.h,
          transform: `scale(${S * (1 + pulse) * resp})`, transformOrigin: "50% 50%",
          opacity: fade,
        }}
      >
        <svg width={ST.w} height={ST.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g opacity={interpolate(vChassi, [0, 1], [0, 1])}
             transform={`translate(210 130) scale(${interpolate(vChassi, [0, 1], [0.9, 1])}) translate(-210 -130)`}>
            <rect x={0} y={0} width={ST.w} height={ST.h} fill={KIN.gold} fillOpacity={0.045}
              stroke={KIN.gold} strokeOpacity={0.14} strokeWidth={16} />
            <rect x={0} y={0} width={ST.w} height={ST.h} fill="none" stroke={KIN.gold}
              strokeOpacity={0.93} strokeWidth={4} />
            <line x1={0} y1={48} x2={ST.w} y2={48} stroke={KIN.gold} strokeOpacity={0.55}
              strokeWidth={2.4} />
            {COMP.map((c, i) => (
              <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} rx={4} fill={KIN.gold}
                fillOpacity={0.03} stroke={KIN.gold} strokeOpacity={0.42} strokeWidth={2.4}
                strokeDasharray="12 10" />
            ))}
            {MARCA.map((m, i) => (
              <g key={i}>
                <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={3} fill="none"
                  stroke={KIN.gold} strokeOpacity={0.4 + vazia(i) * 0.55} strokeWidth={2.4}
                  strokeDasharray="7 6" />
                {cheia > 0.01 && (
                  <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={3} fill={corMarca}
                    fillOpacity={0.92 * cheia} />
                )}
              </g>
            ))}
          </g>

          <g opacity={interpolate(vChassi, [0, 1], [0, 1])}>
            <rect x={SLOT.x} y={SLOT.y} width={SLOT.w} height={SLOT.h} rx={3} fill={KIN.bg}
              fillOpacity={0.55} />
            <rect x={SLOT.x - 3 * pisca} y={SLOT.y - 3 * pisca}
              width={SLOT.w + 6 * pisca} height={SLOT.h + 6 * pisca} rx={3} fill="none"
              stroke={KIN.gold} strokeOpacity={0.15 + pisca * 0.3} strokeWidth={13} />
            <rect x={SLOT.x} y={SLOT.y} width={SLOT.w} height={SLOT.h} rx={3} fill="none"
              stroke={KIN.gold} strokeOpacity={0.65 + pisca * 0.35} strokeWidth={3}
              strokeDasharray={solido > 0.5 ? undefined : "11 9"} />
          </g>

          {sai1 < 0.99 && voo > 0.001 && (
            <Placa x={p1x} y={p1y} cor={corPlaca1} blur={vel1} suga={sai1} brilho={crava1}
              glifos={GLIFOS_1} />
          )}

          {voo2 > 0.001 && (
            <Placa x={SLOT.x} y={p2y} cor={corPlaca2} blur={vel2} vert suga={0} brilho={crava2}
              glifos={GLIFOS_2} />
          )}
        </svg>
      </div>

      <div style={{ position: "absolute", left: slotG.x, top: slotG.y, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, corPlaca1]}
          count={14} spread={140} />
      </div>

      <Flash opacity={flash * fade * 0.7} color={KIN.gold}
        at={`${(slotG.x / 1920) * 100}% ${(slotG.y / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

const GLIFOS_1 = [[13, 8, 6, 11, 7], [9, 14, 6]];
const GLIFOS_2 = [[10, 7, 12], [15, 6, 9], [7, 12, 6]];
const HASTE = { gap: 5, espaco: 14, xh: 14, caps: 22 };

const hastes = (palavras: number[][]) => {
  const { gap, espaco, xh, caps } = HASTE;
  const larg =
    palavras.reduce((a, w) => a + w.reduce((s, v) => s + v + gap, -gap), 0) +
    espaco * (palavras.length - 1);
  const base = SLOT.h / 2 + 8;
  const r: { x: number; y: number; w: number; h: number }[] = [];
  let x = (SLOT.w - larg) / 2;
  for (const w of palavras) {
    w.forEach((lw, i) => {
      const h = i === 0 ? caps : xh;
      r.push({ x, y: base - h, w: lw, h });
      x += lw + gap;
    });
    x += espaco - gap;
  }
  return r;
};

const Placa: React.FC<{
  x: number; y: number; cor: string; blur: number; suga: number; brilho: number; vert?: boolean;
  glifos: number[][];
}> = ({ x, y, cor, blur, suga, brilho, vert = false, glifos }) => {
  const st = 1 + Math.min(0.5, blur / 60);
  const s = (1 - suga * 0.88) * (1 + brilho * 0.05);
  const sx = (vert ? 1 : st) * s;
  const sy = (vert ? st : 1) * s;
  return (
    <g
      transform={`translate(${x + SLOT.w / 2} ${y + SLOT.h / 2}) scale(${sx} ${sy}) translate(${-SLOT.w / 2} ${-SLOT.h / 2})`}
      opacity={1 - suga}
    >
      <rect x={-6} y={-6} width={SLOT.w + 12} height={SLOT.h + 12} rx={4} fill={cor}
        fillOpacity={0.14 + brilho * 0.16} />
      <path
        d={`M 0 0 L ${SLOT.w} 0 L ${SLOT.w} ${SLOT.h - 12} L ${SLOT.w - 12} ${SLOT.h} L 0 ${SLOT.h} Z`}
        fill={cor} fillOpacity={0.96} />
      {hastes(glifos).map((g, i) => (
        <rect key={i} x={g.x} y={g.y} width={g.w} height={g.h} rx={2.5} fill={KIN.bg}
          fillOpacity={0.86} />
      ))}
    </g>
  );
};

export const nomeQueVoceEscolheuDefaults: Props = {
  impactFrame: 77,
  durF: 101,
  transparent: true,
  padLeft: 1390,
  padTop: 250,
  escala: 1,
  scrim: 0.9,
  corPlaca1: KIN.paper,
  corPlaca2: KIN.gold,
};
