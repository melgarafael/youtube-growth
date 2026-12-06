import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, fit, KIN, PISO, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Par, Rastro, Rot } from "./kitB3";

const G = {
  cx: 1788,
  halfW: 50,
  baseY: 526,
  topY: 314,
  topNovoY: 186,
  anelNovoY: 280,
  pecaY: 234,
  aneis: [492, 420, 348],
  tipX: 1448,
  tipY: 430,
  peca: 72,
  rotuloW: 220,
};
const ZONA = { x: 1380, y: 40, w: 520, h: 520 };
const BLUR = { x: 1340, y: 20, w: 600, h: 600 };

type P = { x: number; y: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpP = (a: P, b: P, t: number): P => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

const RAIZ: P = { x: G.cx - G.halfW, y: G.topY + 4 };
const REPOUSO = { c: { x: G.cx - G.halfW, y: G.topY + 68 }, p: { x: G.cx - G.halfW, y: G.topY + 140 } };
const FORA = { c: { x: 1596, y: G.topY - 82 }, p: { x: G.tipX, y: G.tipY } };
const FUSAO = { c: { x: 1664, y: G.topY - 10 }, p: { x: G.cx, y: G.pecaY } };

const bez = (p0: P, p1: P, p2: P, u: number): P => {
  const v = 1 - u;
  return {
    x: v * v * p0.x + 2 * v * u * p1.x + u * u * p2.x,
    y: v * v * p0.y + 2 * v * u * p1.y + u * u * p2.y,
  };
};

const halfAt = (y: number) =>
  G.halfW - 14 * Math.max(0, Math.min(1, (G.baseY - y) / (G.baseY - G.topNovoY)));

const troncoD = (topo: number) => {
  const hb = halfAt(G.baseY);
  const ht = halfAt(topo);
  return `M${(G.cx - hb).toFixed(1)} ${G.baseY}L${(G.cx - ht).toFixed(1)} ${topo.toFixed(1)}Q${G.cx} ${(topo - 15).toFixed(1)} ${(G.cx + ht).toFixed(1)} ${topo.toFixed(1)}L${(G.cx + hb).toFixed(1)} ${G.baseY}`;
};

const anel = (y: number, k: number) => {
  const w = halfAt(y) * 0.92 * k;
  return `M${(G.cx - w).toFixed(1)} ${y}Q${G.cx} ${y + 9} ${(G.cx + w).toFixed(1)} ${y}`;
};

const RAIZES = [-1, -0.34, 0.34, 1].map((k) => {
  const x0 = G.cx + k * G.halfW * 0.82;

  return `M${x0.toFixed(1)} ${G.baseY - 6}Q${(x0 + k * 26).toFixed(1)} ${G.baseY + 16} ${(x0 + k * 52).toFixed(1)} ${G.baseY + 26}`;
});

export const oPullRequestVoltaSchema = z.object({
  durF: z.number().int().default(150),
  impactFrame: z.number().int().default(112),
  transparent: z.boolean().default(true),
  fadeOutF: z.number().int().default(8),

  rotulo: z.string().default(""),

  corTronco: z.string().default(KIN.gold),
  corRamo: z.string().default(KIN.cyan),
  corPeca: z.string().default(KIN.green),
});
export type OPullRequestVoltaProps = z.infer<typeof oPullRequestVoltaSchema>;
export const oPullRequestVoltaDefaults: OPullRequestVoltaProps = {
  durF: 150,
  impactFrame: 112,
  transparent: true,
  fadeOutF: 8,
  rotulo: "",
  corTronco: KIN.gold,
  corRamo: KIN.cyan,
  corPeca: KIN.green,
};

export const MotionOPullRequestVolta: React.FC<OPullRequestVoltaProps> = ({
  durF, impactFrame, transparent, fadeOutF, rotulo, corTronco, corRamo, corPeca,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const D = Math.max(48, durF);
  const I = Math.max(20, Math.min(D - 12, impactFrame));

  const fDescola = Math.round(I * 0.04);
  const fSai = Math.round(I * 0.38);
  const fPeca = Math.round(I * 0.46);
  const fVolta = Math.round(I * 0.7);
  const growF = Math.max(8, Math.round((D - fadeOutF - I) * 0.62));

  const fadeIn = interpolate(frame, [0, 5], [0, 1], { ...clamp, easing: SUCK });
  const fadeOut = transparent
    ? Math.pow(interpolate(frame, [D - fadeOutF, D - 2], [1, 0], clamp), 2.2)
    : 1;
  const fade = fadeIn * fadeOut;
  const imp = useImpact(frame, fps, I, { shake: 3.2 });

  const pontaEm = (f: number) => {
    const saida = interpolate(f, [fDescola, fSai], [0, 1], { ...clamp, easing: SUCK });
    const volta = interpolate(f, [fVolta, I], [0, 1], { ...clamp, easing: SUCK });
    return volta > 0
      ? { c: lerpP(FORA.c, FUSAO.c, volta), p: lerpP(FORA.p, FUSAO.p, volta) }
      : { c: lerpP(REPOUSO.c, FORA.c, saida), p: lerpP(REPOUSO.p, FORA.p, saida) };
  };
  const est = pontaEm(frame);
  const ant = pontaEm(frame - 1);
  const vx = est.p.x - ant.p.x;
  const vy = est.p.y - ant.p.y;
  const blurRamo = Math.min(7, Math.hypot(vx, vy) * 0.42);

  const pecaSp = spring({
    frame: frame - fPeca, fps, config: { damping: 11, mass: 0.5, stiffness: 190 },
  });

  const absorve = interpolate(frame, [I, I + Math.max(6, Math.round(growF * 0.6))], [1, 0.78], clamp);
  const pecaS = (frame >= fPeca ? Math.max(0, Math.min(1.14, pecaSp)) : 0) * absorve;

  const cresce = interpolate(frame, [I, I + growF], [0, 1], { ...clamp, easing: SNAP });
  const topoAtual = lerp(G.topY, G.topNovoY, Math.min(1, cresce));

  const ramoOp = 1 - interpolate(frame, [I, I + 9], [0, 1], clamp);
  const pulso = 1 + imp.pulse * 0.8;

  const anelOp = (i: number) => interpolate(frame, [i * 3, i * 3 + 9], [0, 1], { ...clamp, easing: SNAP });

  const ramoD = `M${RAIZ.x} ${RAIZ.y}Q${est.c.x.toFixed(1)} ${est.c.y.toFixed(1)} ${est.p.x.toFixed(1)} ${est.p.y.toFixed(1)}`;
  const meia = bez(RAIZ, est.c, est.p, 0.55);
  const pecaPx = G.peca * pecaS;
  const rotuloPx = fit(Math.max(1, rotulo.length), G.rotuloW, PISO, 32, 0.56);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="pr-blur" filterUnits="userSpaceOnUse"
                  x={BLUR.x} y={BLUR.y} width={BLUR.w} height={BLUR.h}>
            <feGaussianBlur stdDeviation={`${Math.max(0.001, blurRamo)} ${Math.max(0.001, blurRamo * 0.5)}`} />
          </filter>
          <radialGradient id="pr-fusao">
            <stop offset="0%" stopColor={corPeca} stopOpacity={0.9} />
            <stop offset="100%" stopColor={corPeca} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} opacity={fade}>
          <g transform={`translate(${G.cx} ${G.baseY}) scale(${pulso}) translate(${-G.cx} ${-G.baseY})`}>
            <Par cor={corTronco} w={8}>
              <path d={troncoD(topoAtual)} />
            </Par>
            <Par cor={corTronco} w={5}>
              {RAIZES.map((d) => <path key={d} d={d} />)}
            </Par>
            {G.aneis.map((y, i) => (
              <Par key={y} cor={corTronco} w={4.5} opacity={anelOp(i)}>
                <path d={anel(y, anelOp(i))} />
              </Par>
            ))}
            {cresce > 0.01 ? (
              <Par cor={corTronco} w={6.5} opacity={Math.min(1, cresce)}>
                <path d={anel(G.anelNovoY, Math.max(0.02, Math.min(1, cresce)))} />
              </Par>
            ) : null}
          </g>

          {ramoOp > 0.01 ? (
            <g opacity={ramoOp} filter={blurRamo > 0.4 ? "url(#pr-blur)" : undefined}>
              <Par cor={corRamo} w={13}>
                <path d={ramoD} fill="none" />
              </Par>
              <Par cor={corRamo} w={3} preenche opacity={interpolate(frame, [fDescola + 4, fSai], [0, 1], clamp)}>
                <circle cx={meia.x} cy={meia.y} r={11} />
              </Par>
            </g>
          ) : null}

          <Rastro x={est.p.x} y={est.p.y} vx={vx} vy={vy} cor={corPeca} r={pecaPx * 0.46} />

          {pecaS > 0.02 ? (
            <g>
              {imp.flash > 0.004 ? (
                <circle cx={est.p.x} cy={est.p.y} r={150} fill="url(#pr-fusao)" opacity={imp.flash * 1.6} />
              ) : null}
              <Par cor={corPeca} w={5} preenche>
                <rect
                  x={est.p.x - pecaPx / 2}
                  y={est.p.y - pecaPx / 2}
                  width={pecaPx}
                  height={pecaPx}
                  rx={pecaPx * 0.26}
                />
              </Par>
            </g>
          ) : null}

          <Rot
            t={rotulo}
            x={est.p.x}
            y={est.p.y + G.peca * 0.5 + rotuloPx * 0.9}
            fs={rotuloPx}
            o={interpolate(frame, [fPeca + 3, fPeca + 10], [0, 1], clamp)}
            anchor="middle"
          />
        </g>
      </svg>

      <div style={{
        position: "absolute", left: ZONA.x, top: ZONA.y, width: ZONA.w, height: ZONA.h,
        overflow: "hidden", pointerEvents: "none", opacity: fade,
      }}>
        {frame >= I && frame < I + 30 ? (
          <div style={{ position: "absolute", left: FUSAO.p.x - ZONA.x, top: FUSAO.p.y - ZONA.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={I} colors={[KIN.green, KIN.gold]}
                      count={14} spread={128} />
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
