import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { BaiaPeca, RESPIRO_HZ } from "./chassiSoVendas";
import { Avatar } from "./avatarHumanoXIa";

const CORE = { x: 880, y: 545 } as const;

type BaiaXY = { cx: number; cy: number; w: number; h: number; anel: 0 | 1 | 2 };

const BAIAS: BaiaXY[] = [
  { cx: 880, cy: 300, w: 340, h: 112, anel: 0 },
  { cx: 880, cy: 800, w: 320, h: 104, anel: 0 },
  { cx: 420, cy: 420, w: 300, h: 98, anel: 1 },
  { cx: 430, cy: 706, w: 280, h: 92, anel: 1 },
  { cx: 1330, cy: 706, w: 300, h: 98, anel: 1 },
  { cx: 268, cy: 196, w: 268, h: 88, anel: 2 },
  { cx: 1512, cy: 420, w: 280, h: 92, anel: 2 },
  { cx: 1552, cy: 900, w: 270, h: 88, anel: 2 },
];

const RAMO: { x: number; y: number }[] = [
  { x: 1060, y: 430 },
  { x: 1180, y: 330 },
  { x: 1560, y: 185 },
  { x: 1636, y: 158 },
];
const AVATAR = { x: 1700, y: 150, tam: 118 } as const;

const CICATRIZ = { x: 1372, y: 257 } as const;

export const oVivoIncluiOHumanoSchema = z.object({
  durF: z.number().int().default(147),

  impactFrame: z.number().int().default(12),

  transparent: z.boolean().default(false),

  batimentoFrame: z.number().int().default(25),

  batimentoPeriodoF: z.number().int().default(22),

  humanoFrame: z.number().int().default(47),

  barramentoFrame: z.number().int().default(105),
  barramentoDurF: z.number().int().default(8),

  snapFrame: z.number().int().default(144),

  staggerAnelF: z.number().int().default(2),

  entradaF: z.number().int().default(6),
  entradaOp: z.number().default(0.78),

  opApagada: z.number().default(0.3),

  infla: z.number().default(0.06),
  snapEncolhe: z.number().default(0.04),
  shakePx: z.number().default(6),
  sw: z.number().default(3.4),
  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corHumano: z.string().default(KIN.gold),
});
export type OVivoIncluiOHumanoProps = z.infer<typeof oVivoIncluiOHumanoSchema>;
export const oVivoIncluiOHumanoDefaults: OVivoIncluiOHumanoProps = oVivoIncluiOHumanoSchema.parse({});

export const calculateMetadata = ({ props }: { props: OVivoIncluiOHumanoProps }) => ({
  durationInFrames: Math.max(1, Math.round(props.durF ?? 147)),
});

const bordaDaBaia = (b: BaiaXY) => {
  const dx = b.cx - CORE.x;
  const dy = b.cy - CORE.y;
  const tx = dx === 0 ? Infinity : b.w / 2 / Math.abs(dx);
  const ty = dy === 0 ? Infinity : b.h / 2 / Math.abs(dy);
  const t = Math.min(tx, ty, 1);
  return { x: b.cx - dx * t, y: b.cy - dy * t };
};

const Cicatriz: React.FC<{ op: number; sw: number; cor: string; glowId: string }> = ({ op, sw, cor, glowId }) => (
  <g opacity={op} stroke={cor} strokeLinecap="round" fill="none" filter={`url(#${glowId})`}>
    <path d={`M${CICATRIZ.x - 13} ${CICATRIZ.y + 17}L${CICATRIZ.x + 13} ${CICATRIZ.y - 17}`} strokeWidth={sw * 1.5} />
    <path d={`M${CICATRIZ.x - 20} ${CICATRIZ.y + 3}l9 -5M${CICATRIZ.x + 11} ${CICATRIZ.y + 2}l9 -5`} strokeWidth={sw} opacity={0.75} />
  </g>
);

export const MotionOVivoIncluiOHumano: React.FC<OVivoIncluiOHumanoProps> = ({
  durF,
  impactFrame,
  transparent,
  batimentoFrame,
  batimentoPeriodoF,
  humanoFrame,
  barramentoFrame,
  barramentoDurF,
  snapFrame,
  staggerAnelF,
  entradaF,
  entradaOp,
  opApagada,
  infla,
  snapEncolhe,
  shakePx,
  sw,
  corCorpo,
  corPulso,
  corHumano,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const GID = "ovhGlow";

  const entrada = interpolate(f, [0, entradaF], [entradaOp, 1], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(f, fps, impactFrame, { shake: 3.4, pulse: 0.1 });

  const bf = f - batimentoFrame;
  const fase = bf >= 0 ? bf % batimentoPeriodoF : -1;
  const batIdx = bf >= 0 ? Math.floor(bf / batimentoPeriodoF) : -1;
  const beatF = bf >= 0 ? batimentoFrame + batIdx * batimentoPeriodoF : -999;
  const amp = fase < 0 ? 0 : interpolate(fase, [0, 2, 5, 10, 17], [0, -0.032, 0.048, 0.006, 0], clamp);
  const noPico = fase === 0 && bf >= 0;

  const snapT = interpolate(f, [snapFrame - 6, snapFrame], [0, 1], { ...clamp, easing: SNAP });
  const snapShake = f >= snapFrame ? interpolate(f - snapFrame, [0, 7], [shakePx, 0], clamp) : 0;

  const escalaCorpo = (1 + amp * 0.45) * (1 - snapEncolhe * snapT);

  const opRamo = interpolate(f, [humanoFrame - 5, humanoFrame], [opApagada, 0.95], clamp);
  const ampHumano = f >= humanoFrame ? amp : 0;

  const barrProg = interpolate(f, [barramentoFrame, barramentoFrame + barramentoDurF], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const fiosVivos = barrProg > 0.995;

  const resp = 1 + 0.03 * Math.sin((2 * Math.PI * RESPIRO_HZ * f) / fps);
  const tNucleo = interpolate(f, [impactFrame - 3, impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const opNucleo = interpolate(f, [impactFrame - 3, impactFrame], [opApagada, 1], clamp);

  const sx = shakeX + (snapShake ? Math.sin(f * 3.3) * snapShake : 0);
  const sy = shakeY + (snapShake ? Math.cos(f * 2.9) * snapShake : 0);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      {!transparent && (
        <AbsoluteFill
          style={{

            background: `radial-gradient(66% 72% at ${(CORE.x / 1920) * 100}% ${(CORE.y / 1080) * 100}%, rgba(42,51,64,0.88), rgba(11,13,18,0) 80%)`,
          }}
        />
      )}
      <AbsoluteFill>
        <svg width="100%" height="100%" viewBox="0 0 1920 1080">
          <GlowDefs id={GID} std={4.6} />
          <g transform={`translate(${sx} ${sy})`} opacity={entrada}>
            <g transform={`translate(${CORE.x} ${CORE.y}) scale(${escalaCorpo}) translate(${-CORE.x} ${-CORE.y})`}>
              {barrProg > 0.002 &&
                BAIAS.map((b, i) => {
                  const p = bordaDaBaia(b);
                  const L = Math.hypot(p.x - CORE.x, p.y - CORE.y);
                  return (
                    <line
                      key={`fio${i}`}
                      x1={CORE.x}
                      y1={CORE.y}
                      x2={p.x}
                      y2={p.y}
                      stroke={corPulso}
                      strokeWidth={sw * 0.62}
                      strokeLinecap="round"
                      opacity={0.42}
                      strokeDasharray={L}
                      strokeDashoffset={L * (1 - barrProg)}
                    />
                  );
                })}

              {fiosVivos &&
                beatF >= barramentoFrame &&
                BAIAS.map((b, i) => {
                  const u = interpolate(f - beatF, [0, 9], [0, 1], clamp);
                  if (u <= 0 || u >= 1) return null;
                  const p = bordaDaBaia(b);
                  const x = CORE.x + (p.x - CORE.x) * u;
                  const y = CORE.y + (p.y - CORE.y) * u;
                  const o = interpolate(u, [0, 0.12, 0.85, 1], [0, 1, 1, 0], clamp);
                  return (
                    <g key={`pul${i}`} opacity={o}>
                      <circle cx={x} cy={y} r={11} fill={corPulso} opacity={0.22} />
                      <circle cx={x} cy={y} r={4.6} fill={corPulso} filter={`url(#${GID})`} />
                    </g>
                  );
                })}

              {BAIAS.map((b, i) => {
                const inicio = impactFrame + b.anel * staggerAnelF;
                const ac = interpolate(f, [inicio, inicio + 9], [0, 1], { ...clamp, easing: SUCK });
                const sp = spring({
                  frame: f - inicio,
                  fps,
                  config: { damping: 9, mass: 0.5, stiffness: 190 },
                });
                const infl = interpolate(sp, [0, 0.45, 1], [0, infla, 0], clamp);
                const op = interpolate(ac, [0, 0.4], [opApagada, 1], clamp);
                const s = 1 + infl + amp;
                return (
                  <g
                    key={`baia${i}`}
                    transform={`translate(${b.cx} ${b.cy}) scale(${s}) translate(${-b.cx} ${-b.cy})`}
                  >
                    <BaiaPeca
                      baia={{ x: b.cx - b.w / 2, y: b.cy - b.h / 2, w: b.w, h: b.h }}
                      estado="acesa"
                      acende={ac}
                      sw={sw}
                      glowId={GID}
                      op={op}
                    />
                  </g>
                );
              })}

              <g
                transform={`translate(${AVATAR.x} ${AVATAR.y}) scale(${1 + ampHumano}) translate(${-AVATAR.x} ${-AVATAR.y})`}
              >
                <path
                  d={`M${CORE.x} ${CORE.y}` + RAMO.map((p) => `L${p.x} ${p.y}`).join("")}
                  fill="none"
                  stroke={corHumano}
                  strokeWidth={sw * 1.05}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  opacity={opRamo}
                  filter={`url(#${GID})`}
                />
                <Cicatriz op={Math.min(1, opRamo + 0.12)} sw={sw} cor={corCorpo} glowId={GID} />
                <Avatar
                  x={AVATAR.x}
                  y={AVATAR.y}
                  tam={AVATAR.tam}
                  estado="acesa"
                  dono="humano"
                  t={1}
                  respiro={(RESPIRO_HZ * f) / fps}
                  op={opRamo}
                  filtro={`url(#${GID})`}
                />
              </g>
            </g>

            <g transform={`translate(${CORE.x} ${CORE.y}) scale(${resp * (1 + pulse * 0.5) * (1 + amp * 1.2)})`}>
              <circle r={58} fill={corPulso} opacity={0.1 * opNucleo} />
              <circle
                r={interpolate(tNucleo, [0, 1], [18, 31], clamp)}
                fill="none"
                stroke={corPulso}
                strokeWidth={sw * 1.25}
                opacity={opNucleo}
                filter={`url(#${GID})`}
              />
              <circle r={11} fill={corPulso} opacity={opNucleo} filter={`url(#${GID})`} />
              {noPico && <circle r={46} fill={corPulso} opacity={0.3} />}
            </g>

            {[0, 4].map((d) => {
              const r = interpolate(f, [impactFrame + d, impactFrame + d + 14], [24, 1060], clamp);
              const o = interpolate(f, [impactFrame + d, impactFrame + d + 4, impactFrame + d + 14], [0, 0.46, 0], clamp);
              return o <= 0.01 ? null : (
                <circle
                  key={`onda${d}`}
                  cx={CORE.x}
                  cy={CORE.y}
                  r={r}
                  fill="none"
                  stroke={corPulso}
                  strokeWidth={sw * 0.9}
                  opacity={o}
                />
              );
            })}
          </g>
        </svg>
      </AbsoluteFill>

      <Flash opacity={flash * 0.9} color="rgba(77,208,225,0.55)" at="45.8% 50.5%" />
      {f === snapFrame && <Flash opacity={0.55} color="rgba(255,255,255,0.9)" at="45.8% 50.5%" />}
      {f >= snapFrame && (
        <div style={{ position: "absolute", left: CORE.x - 960, top: CORE.y - 540, width: 1920, height: 1080 }}>
          <Ricochet frame={f} fps={fps} impactFrame={snapFrame} colors={[corPulso, corCorpo]} count={10} spread={90} />
        </div>
      )}
      {durF < 0 ? <AbsoluteFill /> : null}
    </AbsoluteFill>
  );
};

export default MotionOVivoIncluiOHumano;
