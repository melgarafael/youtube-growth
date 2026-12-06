import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { useFade } from "./kitAgenda";

const PESSOA = { x: 960, y: 790 };
const ALVO = { x: 960, y: 700 };

const EMISSORES = [
  { x: 300, y: 250, nasce: 0, atira: 9, viagem: 21 },
  { x: 230, y: 660, nasce: 27, atira: 34, viagem: 20 },
  { x: 560, y: 866, nasce: 57, atira: 64, viagem: 18 },
  { x: 1330, y: 252, nasce: 108, atira: 114, viagem: 12 },
  { x: 1680, y: 620, nasce: 117, atira: 122, viagem: 8 },
];
const chegada = (i: number) => EMISSORES[i].atira + EMISSORES[i].viagem;

export const canaisAlcancamSchema = z.object({
  durF: z.number().default(150),

  impactFrame: z.number().default(130),
  transparent: z.boolean().default(false),
  corEmissor: z.string().default(KIN.gold),
  corSinal: z.string().default(KIN.cyan),
  corPessoa: z.string().default(KIN.gold),

  reemitir: z.number().default(34),
  fadeSaidaF: z.number().default(11),
});
type Props = z.infer<typeof canaisAlcancamSchema>;

const Pulso: React.FC<{
  em: (f: number) => { x: number; y: number } | null;
  frame: number; cor: string; r: number; op?: number;
}> = ({ em, frame, cor, r, op = 1 }) => {
  const agora = em(frame);
  if (!agora) return null;
  return (
    <g opacity={op}>
      {[4, 3, 2, 1].map((k) => {
        const q = em(frame - k);
        if (!q || Math.hypot(q.x - agora.x, q.y - agora.y) < 2) return null;
        return <circle key={k} cx={q.x} cy={q.y} r={r * (1 - k * 0.14)} fill={cor} opacity={0.3 - k * 0.055} />;
      })}
      <circle cx={agora.x} cy={agora.y} r={r * 2.4} fill={cor} opacity={0.16} />
      <circle cx={agora.x} cy={agora.y} r={r} fill={cor} />
    </g>
  );
};

const Superficie: React.FC<{ i: number; cor: string; w: number }> = ({ i, cor, w }) => {
  const s = { fill: "none", stroke: cor, strokeWidth: w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (i) {
    case 0:
      return (
        <g {...s}>
          <rect x={-115} y={-150} width={230} height={300} rx={18} />
          <circle cx={-72} cy={-108} r={22} />
          <line x1={-38} y1={-116} x2={78} y2={-116} />
          <line x1={-38} y1={-98} x2={38} y2={-98} />
          <rect x={-96} y={-62} width={192} height={128} rx={10} />
          <path d="M -84 108 a 16 16 0 1 1 22 22 l 0 0 a 16 16 0 1 1 -22 -22" />
          <line x1={-24} y1={118} x2={48} y2={118} />
          <line x1={-24} y1={136} x2={16} y2={136} />
        </g>
      );
    case 1:
      return (
        <g {...s}>
          <rect x={-125} y={-125} width={250} height={250} rx={44} />
          <rect x={-76} y={-76} width={152} height={152} rx={16} />
          <circle cx={38} cy={-40} r={15} />
          <path d="M -70 52 L -20 -6 L 18 34 L 42 12 L 72 52" />
        </g>
      );
    case 2:
      return (
        <g {...s}>
          <path d="M -78 -96 L 78 -96 L 96 92 L -96 92 Z" />
          <line x1={-56} y1={-46} x2={56} y2={-46} />
          <line x1={-58} y1={-6} x2={30} y2={-6} />
          <line x1={-60} y1={36} x2={58} y2={36} />
          <line x1={-96} y1={92} x2={-114} y2={124} />
          <line x1={96} y1={92} x2={114} y2={124} />
        </g>
      );
    case 3:
      return (
        <g {...s}>
          <rect x={-230} y={-118} width={460} height={200} rx={10} />
          <line x1={-206} y1={-62} x2={112} y2={-62} />
          <line x1={-206} y1={-8} x2={190} y2={-8} />
          <line x1={-206} y1={46} x2={44} y2={46} />
          <line x1={-120} y1={82} x2={-120} y2={186} />
          <line x1={120} y1={82} x2={120} y2={186} />
          <line x1={-166} y1={186} x2={166} y2={186} />
        </g>
      );
    default:
      return (
        <g {...s}>
          <g transform="rotate(0)"><path d="M 0 -76 L 54 -54 L 76 0 L 54 54 L 0 76 L -54 54 L -76 0 L -54 -54 Z" /></g>
          <g transform="rotate(22.5)"><path d="M 0 -76 L 54 -54 L 76 0 L 54 54 L 0 76 L -54 54 L -76 0 L -54 -54 Z" /></g>
          <circle r={44} />
          <path d="M -20 2 L -4 20 L 24 -16" />
        </g>
      );
  }
};

export const MotionCanaisAlcancam: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saidaF = Math.min(p.fadeSaidaF, Math.max(4, p.durF - p.impactFrame - 4));
  const fade = useFade(p.durF, saidaF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 3.4, pulse: 0.15 });

  const luz = Math.min(1, EMISSORES.reduce((a, _, i) =>
    a + interpolate(frame - chegada(i), [0, 9], [0, 1], { ...clamp, easing: OUT }) * 0.18, 0.2));

  const nasce = (f0: number, stiff = 220) =>
    spring({ frame: frame - f0, fps, config: { damping: 14, mass: 0.5, stiffness: stiff } });

  const sinalEm = (i: number, t0: number, dur: number) => (f: number) => {
    const u = (f - t0) / dur;
    if (u < 0 || u > 1) return null;
    const t = interpolate(u, [0, 1], [0, 1], { ...clamp, easing: SUCK });
    const e = EMISSORES[i];
    return { x: e.x + (ALVO.x - e.x) * t, y: e.y + (ALVO.y - e.y) * t };
  };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!p.transparent && <Vignette color={KIN.cyan} />}
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <GlowDefs id="cal" std={4.5} />
          <radialGradient id="calNucleo">
            <stop offset="0%" stopColor={p.corPessoa} stopOpacity={0.55} />
            <stop offset="100%" stopColor={p.corPessoa} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="calHalo">
            <stop offset="0%" stopColor={p.corEmissor} stopOpacity={0.5} />
            <stop offset="55%" stopColor={p.corEmissor} stopOpacity={0.16} />
            <stop offset="100%" stopColor={p.corEmissor} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={`translate(${shakeX}, ${shakeY})`} opacity={fade}>

          {EMISSORES.map((e, i) => {
            const vivo = frame >= e.nasce + 4;
            if (!vivo) return null;
            const L = Math.hypot(ALVO.x - e.x, ALVO.y - e.y);
            const u = interpolate(frame, [e.atira, chegada(i)], [0, 1], clamp);
            return (
              <g key={`b${i}`}>
                <line x1={e.x} y1={e.y} x2={ALVO.x} y2={ALVO.y} stroke={KIN.grid} strokeWidth={2.5}
                      opacity={interpolate(frame, [e.nasce + 4, e.nasce + 14], [0, 0.5], clamp)} />
                {u > 0 && (
                  <line x1={e.x} y1={e.y} x2={ALVO.x} y2={ALVO.y} stroke={p.corSinal} strokeWidth={4}
                        strokeLinecap="round" filter="url(#cal)"
                        opacity={frame >= chegada(i)
                          ? interpolate(frame - chegada(i), [0, 14], [0.8, 0.22], clamp) : 0.8}
                        strokeDasharray={L} strokeDashoffset={L * (1 - u)} />
                )}
              </g>
            );
          })}

          {EMISSORES.map((e, i) => {
            const sp = nasce(e.nasce, i === 3 ? 150 : 220);
            const op = interpolate(sp, [0, 1], [0, 1], clamp);
            const esc = interpolate(sp, [0, 1], [0.62, 1], clamp);

            const dy = i === 3 ? interpolate(sp, [0, 1], [-330, 0], clamp) : 0;
            const dx = i === 4 ? interpolate(sp, [0, 1], [210, 0], clamp) : 0;
            const rot = i === 4 ? interpolate(sp, [0, 1], [-22, -8], { ...clamp, easing: OUT }) : 0;
            const disparo = interpolate(frame - e.atira, [0, 3, 16], [0, 1, 0], clamp);

            const rep = frame > chegada(i)
              ? interpolate((frame - chegada(i)) % p.reemitir, [0, 4, 18], [0, 0.55, 0], clamp) : 0;
            const brilho = Math.max(disparo, rep);
            return (
              <g key={`e${i}`} transform={`translate(${e.x + dx}, ${e.y + dy}) scale(${esc}) rotate(${rot})`} opacity={op}>
                <circle r={i === 3 ? 300 : 190} fill="url(#calHalo)" opacity={0.34 + 0.5 * brilho} />
                <Superficie i={i} cor={p.corEmissor} w={(i === 3 ? 5 : 4.5) * (1 + 0.35 * brilho)} />
                {i === 4 && (
                  <path d="M -128 -128 L -128 -74 M -128 -128 L -74 -128" fill="none"
                        stroke={p.corEmissor} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
                )}
              </g>
            );
          })}

          {EMISSORES.map((e, i) => (
            <Pulso key={`s${i}`} em={sinalEm(i, e.atira, e.viagem)} frame={frame} cor={p.corSinal} r={11} />
          ))}
          {EMISSORES.map((e, i) => {
            if (frame <= chegada(i) + 6) return null;
            const ciclo = Math.floor((frame - chegada(i)) / p.reemitir);
            const t0 = chegada(i) + ciclo * p.reemitir;
            return (
              <Pulso key={`r${i}`} em={sinalEm(i, t0, e.viagem + 6)} frame={frame}
                     cor={p.corSinal} r={7} op={0.5} />
            );
          })}

          {(() => {
            const sp = nasce(0, 260);
            const op = interpolate(sp, [0, 1], [0, 1], clamp);
            const esc = interpolate(sp, [0, 1], [0.72, 1], clamp) * (1 + pulse) * 1.22;
            const corpo = "M -132 116 A 132 132 0 0 1 132 116";
            return (
              <g transform={`translate(${PESSOA.x}, ${PESSOA.y}) scale(${esc})`} opacity={op}>
                <circle cy={-40} r={210 * (0.5 + 0.5 * luz)} fill="url(#calNucleo)" opacity={0.35 + 0.5 * luz} />
                <g fill="none" stroke={KIN.ink} strokeWidth={9} strokeLinecap="round" opacity={0.55}>
                  <circle cy={-96} r={62} />
                  <path d={corpo} />
                </g>
                <g fill="none" stroke={p.corPessoa} strokeWidth={9} strokeLinecap="round"
                   opacity={luz} filter="url(#cal)">
                  <circle cy={-96} r={62} />
                  <path d={corpo} />
                </g>
                {EMISSORES.map((_, i) => {
                  const d = frame - chegada(i);
                  if (d < 0 || d > 26) return null;
                  const q = interpolate(d, [0, 26], [0, 1], { ...clamp, easing: OUT });
                  return (
                    <circle key={i} cy={-90} r={70 + q * 190} fill="none" stroke={p.corSinal}
                            strokeWidth={5 * (1 - q)} opacity={(1 - q) * 0.85} />
                  );
                })}
                {(() => {
                  const t = interpolate(
                    spring({ frame: frame - p.impactFrame, fps, config: { damping: 9, mass: 0.4, stiffness: 240 } }),
                    [0, 0.45, 1], [0, 1, 0], clamp);
                  if (t <= 0.01) return null;
                  return <circle cy={-70} r={150 + t * 120} fill="none" stroke={p.corPessoa}
                                 strokeWidth={8} opacity={t * 0.9} />;
                })()}
              </g>
            );
          })()}
        </g>
      </svg>

      <Flash opacity={Math.min(0.42, flash) * fade} color={p.corPessoa} at="50% 66%" />
      <div style={{ position: "absolute", left: PESSOA.x, top: PESSOA.y - 90, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corPessoa, p.corSinal]} count={18} spread={210} />
      </div>
    </AbsoluteFill>
  );
};

export const canaisAlcancamDefaults: Props = canaisAlcancamSchema.parse({});
