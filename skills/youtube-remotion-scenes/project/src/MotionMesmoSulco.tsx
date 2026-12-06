import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Glifo } from "./glifosV2";

export const mesmoSulcoSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),

  fSulcoFim: z.number(),

  fNasce: z.array(z.number()),

  glifos: z.array(z.string()),

  tamFicha: z.array(z.number()),

  laneDy: z.array(z.number()),

  holdF: z.number(),

  travelF: z.number(),

  fColapso: z.number(),

  fColapsoFim: z.number(),

  fCopias: z.number(),

  staggerCopia: z.number(),
  nCopias: z.number(),

  fPulsoFim: z.number(),

  baiaX: z.number(),
  baiaY0: z.number(),
  baiaDY: z.number(),

  colapsoDX: z.number(),
  corTraco: z.string(),
  corPulso: z.string(),
  corTrilho: z.string(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof mesmoSulcoSchema>;

type P = [number, number];
const SULCO: [P, P, P, P][] = [
  [[472, 540], [624, 540], [664, 392], [816, 392]],
  [[816, 392], [968, 392], [984, 700], [1136, 700]],
  [[1136, 700], [1288, 700], [1304, 466], [1456, 466]],
  [[1456, 466], [1566, 466], [1604, 540], [1704, 540]],
];
const D_SULCO =
  `M ${SULCO[0][0][0]} ${SULCO[0][0][1]} ` +
  SULCO.map(([, b, c, d]) => `C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`).join(" ");

const bez = (p: [P, P, P, P], t: number): P => {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [
    a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0],
    a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1],
  ];
};

const AMOSTRAS = 400;
const TABELA: { p: P; acc: number }[] = (() => {
  const out: { p: P; acc: number }[] = [];
  let acc = 0;
  let ant: P | null = null;
  for (let i = 0; i <= AMOSTRAS; i++) {
    const g = (i / AMOSTRAS) * SULCO.length;
    const seg = Math.min(SULCO.length - 1, Math.floor(g));
    const pt = bez(SULCO[seg], g - seg);
    if (ant) acc += Math.hypot(pt[0] - ant[0], pt[1] - ant[1]);
    out.push({ p: pt, acc });
    ant = pt;
  }
  return out;
})();
const COMPRIMENTO = TABELA[AMOSTRAS].acc;

const noSulco = (s: number): P => {
  const alvo = Math.max(0, Math.min(1, s)) * COMPRIMENTO;
  let lo = 0, hi = AMOSTRAS;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (TABELA[m].acc < alvo) lo = m + 1; else hi = m;
  }
  const i = Math.max(1, lo);
  const a = TABELA[i - 1], b = TABELA[i];
  const k = b.acc === a.acc ? 0 : (alvo - a.acc) / (b.acc - a.acc);
  return [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[1] + (b.p[1] - a.p[1]) * k];
};

const BOCA = SULCO[0][0];
const PIVO: P = [1088, 546];

const ENTRADA = 0.24;

const percurso = (p: number, baia: P): P => {
  if (p <= ENTRADA) {
    const t = ENTRADA <= 0 ? 1 : p / ENTRADA;
    const u = 1 - t;
    const ctl: P = [baia[0] + 150, baia[1] + (BOCA[1] - baia[1]) * 0.18];
    return [
      u * u * baia[0] + 2 * u * t * ctl[0] + t * t * BOCA[0],
      u * u * baia[1] + 2 * u * t * ctl[1] + t * t * BOCA[1],
    ];
  }
  return noSulco((p - ENTRADA) / (1 - ENTRADA));
};

export const MotionMesmoSulco: React.FC<Props> = ({
  durF, impactFrame, fSulcoFim, fNasce, glifos, tamFicha, laneDy, holdF, travelF,
  fColapso, fColapsoFim, fCopias, staggerCopia, nCopias, fPulsoFim,
  baiaX, baiaY0, baiaDY, colapsoDX, corTraco, corPulso, corTrilho, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.4, pulse: 0.14, flashDur: 9,
  });

  const acende = interpolate(frame, [0, fSulcoFim], [0, 1], { ...clamp, easing: OUT });

  const luzSulco = interpolate(frame, [fColapso, fColapsoFim], [0.72, 0.10], clamp);

  const n = Math.min(fNasce.length, glifos.length, tamFicha.length, laneDy.length);
  const baia = (i: number): P => [baiaX, baiaY0 + i * baiaDY];

  const fichas = Array.from({ length: n }, (_, i) => {
    const nasce = fNasce[i];
    const dispara = nasce + holdF;
    const nasceu = interpolate(frame - nasce, [0, 7], [0, 1], { ...clamp, easing: SNAP });
    if (nasceu <= 0.005) return null;

    const pAt = (f: number) =>
      interpolate(f, [dispara, dispara + travelF], [0, 1], { ...clamp, easing: SUCK });
    const p = pAt(frame);
    const pos = percurso(p, baia(i));
    const ant = percurso(pAt(frame - 1), baia(i));
    const spd = Math.hypot(pos[0] - ant[0], pos[1] - ant[1]);

    const tam = tamFicha[i] * interpolate(p, [0, 0.22], [1, 0.40], clamp);
    const px = interpolate(p, [0, 0.22], [8, 4.6], clamp);
    const ang = (Math.atan2(pos[1] - ant[1], pos[0] - ant[0]) * 180) / Math.PI;
    const s = Math.max(0, (p - ENTRADA) / (1 - ENTRADA));

    const ghost = interpolate(frame, [dispara, dispara + 5], [0, 1], clamp);

    const some = interpolate(frame, [fColapso, fColapso + 10], [1, 0], clamp);
    const viva = p < 0.999 && frame >= nasce;

    return {
      i, pos, ang, tam, px, spd, s, ghost, some, viva, nasceu,
      blur: Math.min(26, Math.max(0, (spd - 3) * 0.5)),
    };
  }).filter(Boolean) as {
    i: number; pos: P; ang: number; tam: number; px: number; spd: number; s: number;
    ghost: number; some: number; viva: boolean; nasceu: number; blur: number;
  }[];

  const laneMul = interpolate(frame, [fColapso, fColapsoFim], [1, 0], { ...clamp, easing: SUCK });
  const opPista = interpolate(frame, [fColapsoFim - 9, fColapsoFim], [0.6, 0], clamp);

  const opUnico = interpolate(frame, [fColapso, fColapsoFim], [0, 1], clamp);
  const dx = interpolate(frame, [fColapso + 6, fColapsoFim + 6], [0, colapsoDX], { ...clamp, easing: SUCK });

  const JITTER: [number, number, number][] = [[9, 7, -0.8], [-12, 10, 1.1], [14, -8, -1.3]];
  const trava = interpolate(frame, [impactFrame - 8, impactFrame], [1, 0], { ...clamp, easing: SNAP });
  const copias = Array.from({ length: Math.max(0, nCopias) }, (_, k) => {
    const nasce = fCopias + k * staggerCopia;
    const e = interpolate(frame - nasce, [0, 8], [0, 1], { ...clamp, easing: OUT });
    if (e <= 0.005) return null;
    const kk = k + 1;
    const j = JITTER[k % JITTER.length];
    return {
      k,

      esc: (1 - 0.012 * kk) * (0.97 + 0.03 * e),
      tx: j[0] * trava,

      ty: -46 * kk - 40 * (1 - e) + j[1] * trava,
      rot: j[2] * trava,
      op: (0.58 - 0.13 * k) * e,
    };
  }).filter(Boolean) as { k: number; esc: number; tx: number; ty: number; rot: number; op: number }[];

  const u = interpolate(frame, [impactFrame, fPulsoFim], [0, 1], { ...clamp, easing: OUT });
  const pulsoOff = -u * 1120;
  const pulsoOn = frame >= impactFrame && frame <= fPulsoFim + 2;

  const Traco: React.FC<{ op: number; w: number }> = ({ op, w }) => (
    <>
      <path d={D_SULCO} fill="none" stroke={corTraco} strokeWidth={w * 3.2} opacity={op * 0.13}
        strokeLinecap="round" />
      <path d={D_SULCO} fill="none" stroke={corTraco} strokeWidth={w} opacity={op}
        strokeLinecap="round" filter="url(#ms-glow)" />
    </>
  );

  const Pulso: React.FC = () => (
    <path d={D_SULCO} fill="none" stroke={corPulso} strokeWidth={7} strokeLinecap="round"
      pathLength={1000} strokeDasharray="120 3000" strokeDashoffset={pulsoOff}
      opacity={0.95} filter="url(#ms-glow)" />
  );

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {transparent ? null : <Vignette color={corTraco} />}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "hidden" }}>
        <defs>
          <GlowDefs id="ms-glow" std={3.4} />
          <GlowDefs id="ms-glow-s" std={2.0} />
          {fichas.map((f) => (
            <filter key={f.i} id={`ms-mb-${f.i}`} x="-90%" y="-90%" width="280%" height="280%">
              <feGaussianBlur stdDeviation={`${f.blur.toFixed(2)} ${(f.blur * 0.14).toFixed(2)}`} />
            </filter>
          ))}
        </defs>

        <g transform={`translate(${shakeX}, ${shakeY})`}>
          <g opacity={interpolate(frame, [3, 12], [0, 1], clamp)}>
            {fichas.map((f) => {
              const b = baia(f.i);
              return (
                <path key={`fd${f.i}`} d={`M ${b[0]} ${b[1]} Q ${b[0] + 150} ${b[1] + (BOCA[1] - b[1]) * 0.18} ${BOCA[0]} ${BOCA[1]}`}
                  fill="none" stroke={corTraco} strokeWidth={2.2}
                  opacity={0.3 * f.some * f.nasceu} strokeDasharray="7 11" />
              );
            })}
          </g>

          <g transform={`translate(${dx}, 0)`}>
            <g opacity={0.46 + 0.54 * acende}>
              <path d={D_SULCO} fill="none" stroke={corTraco} strokeWidth={56}
                opacity={0.055 + luzSulco * 0.05} strokeLinecap="butt" />
              {[-26, 26].map((oy) => (
                <path key={oy} d={D_SULCO} fill="none" stroke={corTrilho} strokeWidth={3}
                  opacity={luzSulco} transform={`translate(0, ${oy})`} />
              ))}
              {acende < 0.999 ? (
                <path d={D_SULCO} fill="none" stroke={corTraco} strokeWidth={9}
                  strokeLinecap="round" filter="url(#ms-glow)"
                  pathLength={1000} strokeDasharray="46 3000"
                  strokeDashoffset={-(Math.max(46, acende * 1000) - 46)}
                  opacity={interpolate(acende, [0, 0.97, 1], [1, 1, 0], clamp)} />
              ) : null}
            </g>

            {fichas.map((f) => (
              f.s <= 0.001 ? null : (
                <g key={`ra${f.i}`} transform={`translate(0, ${laneDy[f.i] * laneMul})`}>
                  <path d={D_SULCO} fill="none" stroke={corTraco} strokeWidth={2.8}
                    opacity={opPista} strokeLinecap="round" pathLength={1000}
                    strokeDasharray={1000} strokeDashoffset={1000 * (1 - Math.min(1, f.s))} />
                </g>
              )
            ))}

            {opUnico > 0.005 ? (
              <g transform={`translate(${PIVO[0]}, ${PIVO[1]}) scale(${1 + pulse}) translate(${-PIVO[0]}, ${-PIVO[1]})`}>
                {copias.map((c) => (
                  <g key={c.k}
                    transform={`translate(${PIVO[0] + c.tx}, ${PIVO[1] + c.ty}) rotate(${c.rot}) scale(${c.esc}) translate(${-PIVO[0]}, ${-PIVO[1]})`}>
                    <Traco op={c.op * opUnico} w={4.2} />
                    {pulsoOn ? <g opacity={c.op * 1.5}><Pulso /></g> : null}
                  </g>
                ))}
                <Traco op={opUnico} w={5.6} />
                {pulsoOn ? <Pulso /> : null}
              </g>
            ) : null}
          </g>

          {fichas.map((f) => {
            const b = baia(f.i);
            const op = f.ghost * f.some * 0.42;
            return op <= 0.005 ? null : (
              <g key={`gh${f.i}`}>
                <Glifo nome={glifos[f.i]} cor={corTraco} tam={tamFicha[f.i]} x={b[0]} y={b[1]}
                  peso={(5.4 * 24) / tamFicha[f.i]} opacidade={op} />
              </g>
            );
          })}

          {fichas.map((f) => {
            if (!f.viva) return null;
            const esc = 0.6 + 0.4 * f.nasceu;
            return (
              <g key={`fi${f.i}`} opacity={f.nasceu * f.some}
                transform={`translate(${f.pos[0]}, ${f.pos[1]}) rotate(${f.ang})`}>
                <g transform={`scale(${esc})`}>
                  {f.blur > 0.6 ? (
                    <g filter={`url(#ms-mb-${f.i})`} opacity={0.85}>
                      <g transform={`rotate(${-f.ang})`}>
                        <Glifo nome={glifos[f.i]} cor={corTraco} tam={f.tam} x={0} y={0}
                          peso={(f.px * 24) / f.tam} />
                      </g>
                    </g>
                  ) : null}
                  <g transform={`rotate(${-f.ang})`}
                    opacity={interpolate(f.blur, [0, 14], [1, 0.28], clamp)}>
                    <Glifo nome={glifos[f.i]} cor={corTraco} tam={f.tam} x={0} y={0}
                      peso={(f.px * 24) / f.tam} filtro="url(#ms-glow-s)" />
                  </g>
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      {frame >= impactFrame ? (
        <div style={{ position: "absolute", left: PIVO[0] + colapsoDX, top: PIVO[1] }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corPulso, corTraco]} count={16} spread={210} />
        </div>
      ) : null}

      <Flash opacity={flash * 0.34} color={corPulso}
        at={`${((PIVO[0] + colapsoDX) / 1920) * 100}% ${(PIVO[1] / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const mesmoSulcoDefaults: Props = {
  durF: 165,
  impactFrame: 151,
  fSulcoFim: 11,
  fNasce: [12, 25, 41, 51, 62],
  glifos: ["caixa", "chavedefenda", "etiquetapreco", "peso", "pinolocal"],
  tamFicha: [136, 158, 152, 116, 124],
  laneDy: [-17, -8.5, 0, 8.5, 17],
  holdF: 8,
  travelF: 22,
  fColapso: 94,
  fColapsoFim: 112,
  fCopias: 130,
  staggerCopia: 4,
  nCopias: 3,
  fPulsoFim: 163,
  baiaX: 258,
  baiaY0: 236,
  baiaDY: 152,
  colapsoDX: -126,
  corTraco: KIN.gold,
  corPulso: KIN.cyan,
  corTrilho: KIN.ink,
  transparent: false,
};
