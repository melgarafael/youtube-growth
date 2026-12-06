import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, countUp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

export const aiaEditaEsteVideoSchema = z.object({
  durF: z.number(),
  transparent: z.boolean(),
  impactFrame: z.number(),

  faixaX0: z.number(), faixaX1: z.number(), faixaY: z.number(),
   playheadX: z.number(),

  repoX: z.number(), repoY: z.number(),
  scrimOp: z.number(),
  fadeOutF: z.number(),

  rotuloNivel: z.string(),
  rotuloRepoL1: z.string(),
  rotuloRepoL2: z.string(),
  rotuloPx: z.number(),
  corPeca: z.string(),
  corPulso: z.string(),
});
export type AIaEditaEsteVideoProps = z.infer<typeof aiaEditaEsteVideoSchema>;
export const aiaEditaEsteVideoDefaults: AIaEditaEsteVideoProps = {
  durF: 451,
  transparent: true,
  impactFrame: 215,
  faixaX0: 600, faixaX1: 1880, faixaY: 100,
  playheadX: 1448,
  repoX: 1690, repoY: 245,
  scrimOp: 0.55,
  fadeOutF: 14,
  rotuloNivel: "100%",
  rotuloRepoL1: "YouTube Growth",
  rotuloRepoL2: "Agent",
  rotuloPx: 40,
  corPeca: KIN.gold,
  corPulso: KIN.cyan,
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const p01 = (frame: number, f0: number, n: number, e = SUCK) =>
  interpolate(frame - f0, [0, n], [0, 1], { ...clamp, easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const SANS = "Inter, system-ui, sans-serif";

const CLIPES = (() => {
  const out: { x: number; w: number }[] = [];
  let x = 612;
  const ws = [78, 46, 104, 62, 88, 40, 96, 54, 110, 68, 82, 50];
  for (const w of ws) { out.push({ x, w }); x += w + 14; }
  return out;
})();
const CORTES = Array.from({ length: 16 }, (_, i) => 636 + i * 50);

export const MotionAIaEditaEsteVideo: React.FC<AIaEditaEsteVideoProps> = ({
  durF, transparent, impactFrame, faixaX0, faixaX1, faixaY, playheadX, repoX, repoY,
  scrimOp, fadeOutF, rotuloNivel, rotuloRepoL1, rotuloRepoL2, rotuloPx, corPeca, corPulso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeGeral = c01((durF - 1 - frame) / Math.max(1, fadeOutF));
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.4, pulse: 0.1 });
  const G = "url(#meta-glow)";

  const regua = p01(frame, 0, 8, OUT);
  const varre = p01(frame, 96, 10, OUT);
  const nivel = Math.round(countUp(frame, 96, 9, 100));
  const bordaCiano = interpolate(frame - 120, [0, 1, 40], [0, 1, 0.5], clamp);

  const ondaP = p01(frame, 133, 183, OUT);
  const ondaX1 = lerp(playheadX, 1790, ondaP);

  const PICOS = [1490, 1590, 1700];
  const lenteX = (() => {
    const t = frame - 177;
    if (t < 0) return null;
    if (t < 14) return lerp(playheadX, PICOS[0]!, t / 14);
    if (t < 20) return PICOS[0]!;
    if (t < 34) return lerp(PICOS[0]!, PICOS[1]!, (t - 20) / 14);
    if (t < 40) return PICOS[1]!;
    if (t < 54) return lerp(PICOS[1]!, PICOS[2]!, (t - 40) / 14);
    if (t < 64) return PICOS[2]!;
    return null;
  })();

  const marcador1 = p01(frame, 197, 6, SUCK);
  const blocoNovo = p01(frame, 215, 5, SNAP);
  const laminas = [233, 254, 257, 260].map((f0, i) => ({
    f0, x: [1590, 1615, 1640, 1665][i]!,
    desce: p01(frame, f0, 6, SUCK), vao: p01(frame, f0 + 6, 5, SNAP),
  }));
  const bracket = p01(frame, 269, 8, SNAP);
  const tardios = [287, 299, 311].map((f0, i) => ({
    p: p01(frame, f0, 8, SUCK), x: [1465, 1570, 1680][i]!,
  }));

  const repoP = p01(frame, 331, 8, OUT);
  const fios = p01(frame, 333, 8, OUT);
  const palavra1 = p01(frame, 380, 4, SNAP);
  const palavra2 = p01(frame, 389, 4, SNAP);
  const palavra3 = p01(frame, 395, 4, SNAP);

  const voo = p01(frame, 434, 12, SUCK);
  const chegou = frame >= 446;
  const anel = interpolate(frame - 446, [0, 1, 6], [0, 1, 0], clamp);

  const bez = (t: number) => {
    const p0 = [repoX, repoY], p1 = [1000, 56], p2 = [faixaX0, faixaY];
    const u = 1 - t;
    return [
      u * u * p0[0]! + 2 * u * t * p1[0]! + t * t * p2[0]!,
      u * u * p0[1]! + 2 * u * t * p1[1]! + t * t * p2[1]!,
    ] as const;
  };
  const [vx, vy] = bez(voo);
  const escalaRepo = lerp(1, 0.3, voo);
  const blurVoo = voo > 0.02 && voo < 0.99 ? 10 * Math.sin(Math.PI * voo) : 0;

  const fadeFaixa = interpolate(frame, [437, 449], [1, 0], clamp) * fadeGeral;
  const scrimDir = (repoP > 0.01 ? 1 : 0) * (1 - voo) * fadeGeral;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={faixaX0 - 12} y={12} w={faixaX1 - faixaX0 + 12} h={124}
        fadeL={40} fadeR={40} fadeT={14} fadeB={14} op={scrimOp * fadeFaixa} />
      <ScrimBox x={1500} y={170} w={380} h={240} fadeL={70} fadeR={60} fadeT={40} fadeB={60}
        op={scrimOp * scrimDir} />

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}
        transform={`translate(${imp.shakeX},${imp.shakeY})`}>
        <defs>
          <GlowDefs id="meta-glow" std={3} />
          <clipPath id="meta-clip"><rect x={faixaX0} y={0} width={1920 - faixaX0} height={1080} /></clipPath>
          {blurVoo > 0.3 ? (
            <filter id="meta-mb" x="-40%" y="-60%" width="180%" height="220%">
              <feGaussianBlur stdDeviation={`${blurVoo} ${blurVoo * 0.3}`} />
            </filter>
          ) : null}
        </defs>

        <g clipPath="url(#meta-clip)" opacity={fadeFaixa}>
          <line x1={faixaX0} y1={faixaY} x2={faixaX0 + (faixaX1 - faixaX0) * regua} y2={faixaY}
            stroke={corPeca} strokeWidth={2} strokeOpacity={0.55} strokeLinecap="round" />
          {varre > 0.01 ? (
            <line x1={faixaX0} y1={faixaY} x2={faixaX0 + (faixaX1 - faixaX0) * varre} y2={faixaY}
              stroke={corPulso} strokeWidth={3} strokeLinecap="round" filter={G} />
          ) : null}

          {CLIPES.map((c, i) => {
            const p = p01(frame, 12 + i * 2, 5, SNAP);
            if (p <= 0.01) return null;
            const ultimo = i === CLIPES.length - 1;
            const pulsa = ultimo && frame >= 52 && frame < 64
              ? 0.5 + 0.5 * Math.abs(Math.sin(((frame - 52) / 6) * Math.PI))
              : 0;
            return (
              <g key={i} opacity={p}>
                <rect x={c.x} y={faixaY - 48} width={c.w * p} height={44} rx={4}
                  fill={corPeca} fillOpacity={ultimo ? 0.28 : 0.16}
                  stroke={pulsa > 0.01 ? corPulso : corPeca}
                  strokeWidth={ultimo ? 2.4 : 1.6}
                  strokeOpacity={(ultimo ? 1 : 0.7) * (1 - bordaCiano * 0.3)} />
                {bordaCiano > 0.02 ? (
                  <rect x={c.x} y={faixaY - 48} width={c.w * p} height={44} rx={4} fill="none"
                    stroke={corPulso} strokeWidth={1.4} strokeOpacity={bordaCiano * 0.8} />
                ) : null}
              </g>
            );
          })}
          {frame >= 52 ? (() => {
            const c = CLIPES[CLIPES.length - 1]!;
            const m = p01(frame, 52, 5, SNAP);
            const L = 10 * m;
            const pts = [[c.x, faixaY - 48, 1, 1], [c.x + c.w, faixaY - 48, -1, 1],
                         [c.x, faixaY - 4, 1, -1], [c.x + c.w, faixaY - 4, -1, -1]] as const;
            return (
              <g stroke={corPeca} strokeWidth={2.4} strokeLinecap="round" opacity={m}>
                {pts.map(([x, y, sx, sy], i) => (
                  <g key={i}>
                    <line x1={x} y1={y} x2={x + sx * L} y2={y} />
                    <line x1={x} y1={y} x2={x} y2={y + sy * L} />
                  </g>
                ))}
              </g>
            );
          })() : null}

          {CORTES.map((x, i) => {
            const p = p01(frame, 33 + i, 3, OUT);
            return p <= 0.01 ? null : (
              <line key={i} x1={x} y1={faixaY} x2={x} y2={faixaY + 18 * p} stroke={KIN.paper}
                strokeWidth={1.8} strokeOpacity={0.6 * p} />
            );
          })}

          {regua > 0.5 ? (
            <g>
              <line x1={playheadX} y1={30} x2={playheadX} y2={118} stroke={corPulso} strokeWidth={2.4} filter={G} />
              <path d={`M${playheadX - 7} 30 L${playheadX + 7} 30 L${playheadX} 42 Z`} fill={corPulso} />
            </g>
          ) : null}

          {ondaP > 0.005
            ? Array.from({ length: Math.floor((ondaX1 - playheadX) / 3.6) }, (_, i) => {
                const x = playheadX + i * 3.6;
                const a = 4 + 12 * Math.abs(Math.sin(i * 0.42) * Math.cos(i * 0.17));
                return <line key={i} x1={x} y1={38 - a / 2} x2={x} y2={38 + a / 2}
                  stroke={corPulso} strokeWidth={2} strokeOpacity={0.75} />;
              })
            : null}

          {lenteX !== null ? (
            <g stroke={corPeca} strokeWidth={2.4} strokeLinecap="round" opacity={0.95}>
              {([[-30, -20, 1, 1], [30, -20, -1, 1], [-30, 20, 1, -1], [30, 20, -1, -1]] as const).map(
                ([dx, dy, sx, sy], i) => (
                  <g key={i}>
                    <line x1={lenteX + dx} y1={38 + dy} x2={lenteX + dx + sx * 11} y2={38 + dy} />
                    <line x1={lenteX + dx} y1={38 + dy} x2={lenteX + dx} y2={38 + dy + sy * 9} />
                  </g>
                ),
              )}
            </g>
          ) : null}

          {marcador1 > 0.01 ? (
            <g opacity={marcador1}>
              <path d={`M1490 ${lerp(46, faixaY - 6, marcador1)} l-7 -14 h14 Z`} fill={corPeca} filter={G} />
              <line x1={1490} y1={lerp(32, faixaY - 20, marcador1)} x2={1490} y2={lerp(46, faixaY - 6, marcador1)}
                stroke={corPeca} strokeWidth={2.2} />
            </g>
          ) : null}
          {blocoNovo > 0.01 ? (
            <rect x={1490} y={faixaY - 48} width={60 * blocoNovo} height={44} rx={4} fill={corPeca}
              fillOpacity={0.24} stroke={corPeca} strokeWidth={2.2} filter={G} />
          ) : null}

          {laminas.map((l, i) => (
            <g key={i}>
              {l.desce > 0.01 && l.vao < 0.999 ? (
                <g opacity={1 - l.vao * 0.6} transform={`translate(${l.x} ${lerp(34, faixaY - 26, l.desce)})`}>
                  <Glifo nome="tesoura" cor={KIN.paper} tam={i === 0 ? 40 : 26} peso={1.8} filtro={G} />
                </g>
              ) : null}
              {l.vao > 0.01 ? (
                <rect x={l.x - 3 * l.vao} y={faixaY - 3} width={6 * l.vao} height={6} fill={KIN.bg} />
              ) : null}
            </g>
          ))}

          {bracket > 0.01 ? (() => {
            const k = lerp(1, 0.6, bracket) * (1 + 0.08 * Math.sin(bracket * Math.PI));
            const cx = 1740, cy = faixaY - 26, w = 110 * k, h = 60 * k;
            const pts = [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const;
            return (
              <g stroke={corPeca} strokeWidth={2.6} strokeLinecap="round" opacity={bracket}>
                {pts.map(([sx, sy], i) => (
                  <g key={i}>
                    <line x1={cx + (sx * w) / 2} y1={cy + (sy * h) / 2} x2={cx + (sx * w) / 2 - sx * 16} y2={cy + (sy * h) / 2} />
                    <line x1={cx + (sx * w) / 2} y1={cy + (sy * h) / 2} x2={cx + (sx * w) / 2} y2={cy + (sy * h) / 2 - sy * 13} />
                  </g>
                ))}
              </g>
            );
          })() : null}

          {tardios.map((t, i) =>
            t.p <= 0.01 ? null : (
              <g key={i} opacity={t.p}>
                <path d={`M${t.x} ${lerp(48, faixaY - 6, t.p)} l-6 -12 h12 Z`} fill={corPeca} opacity={0.9} />
                <line x1={t.x} y1={faixaY} x2={t.x} y2={faixaY + 12 * t.p} stroke={KIN.paper} strokeWidth={1.6} strokeOpacity={0.55} />
              </g>
            ),
          )}

          {frame >= 96 ? (
            <text x={1840} y={52} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
              fontWeight={800} fontSize={rotuloPx} fill={corPulso}
              style={{ paintOrder: "stroke", stroke: "#0B0D12", strokeWidth: 7, strokeLinejoin: "round" }}>
              {frame < 105 ? `${nivel}` : rotuloNivel}
            </text>
          ) : null}

          {repoP > 0.01 ? (
            <g filter={blurVoo > 0.3 ? "url(#meta-mb)" : undefined}>
              {fios > 0.01 && voo < 0.02
                ? [1500, 1690, 1790].map((x, i) => (
                    <line key={i} x1={x} y1={lerp(repoY - 70, repoY - 70, 1)} x2={x} y2={lerp(repoY - 70, 126, fios)}
                      stroke={corPeca} strokeWidth={1.6} strokeOpacity={0.5} />
                  ))
                : null}
              <g transform={`translate(${vx} ${vy}) scale(${escalaRepo}) translate(${-repoX} ${-repoY})`}
                opacity={chegou ? 0 : repoP}>
                <Glifo nome="repo" cor={corPeca} tam={130} x={repoX} y={repoY} peso={2} filtro={G} />
                <text x={repoX} y={repoY + 95} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                  fontSize={rotuloPx} fill={corPeca} opacity={palavra1}
                  style={{ paintOrder: "stroke", stroke: "#0B0D12", strokeWidth: 7, strokeLinejoin: "round" }}>
                  <tspan opacity={palavra1}>{rotuloRepoL1.split(" ")[0] ?? ""}</tspan>
                  <tspan opacity={palavra2} dx={12}>{rotuloRepoL1.split(" ")[1] ?? ""}</tspan>
                </text>
                <text x={repoX} y={repoY + 141} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                  fontSize={rotuloPx} fill={corPeca} opacity={palavra3}
                  style={{ paintOrder: "stroke", stroke: "#0B0D12", strokeWidth: 7, strokeLinejoin: "round" }}>
                  {rotuloRepoL2}
                </text>
              </g>
            </g>
          ) : null}

          {anel > 0.01 ? (
            <circle cx={faixaX0 + 12} cy={faixaY} r={10 + 40 * (1 - anel)} fill="none" stroke={corPeca}
              strokeWidth={2.6} opacity={anel} filter={G} />
          ) : null}
        </g>
      </svg>

      <AbsoluteFill style={{
        background: `radial-gradient(20% 26% at 78% 8%, rgba(77,208,225,${imp.flash * fadeFaixa}), transparent 62%)`,
        mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};
