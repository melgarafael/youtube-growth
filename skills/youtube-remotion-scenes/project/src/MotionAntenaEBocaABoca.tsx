import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

export const antenaEBocaABocaSchema = z.object({

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),
  durF: z.number(),

  impactFrame: z.number(),

  fAntena: z.number(),

  fMira: z.number(),

  fSemente: z.number(),

  fSementeFim: z.number(),

  fOnda1: z.number(),

  fOnda2: z.number(),

  fCauda1: z.number(),
  fCauda2: z.number(),

  colunas: z.number(),
  linhas: z.number(),
  semente: z.number(),

  nCone: z.number(),
  nMira: z.number(),
  nOnda1: z.number(),
  nOnda2: z.number(),

  aberturaLarga: z.number(),
  aberturaMira: z.number(),
  dirMira: z.number(),

  sementeX: z.number(),
  sementeY: z.number(),

  raioContato: z.number(),
  corDisparo: z.string(),
  corContagio: z.string(),
  corApagado: z.string(),

  scrim: z.number(),

  scrimFade: z.number(),

  halo: z.number(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof antenaEBocaABocaSchema>;

const VW = 410, VH = 440;
const AX = 200;
const HORN_Y0 = 62, HORN_Y1 = 112;
const HORN_W0 = 13, HORN_W1 = 33;
const BASE_Y = 428;
const COL0 = 48, COLD = 63;
const ROW0 = 168, ROWD = 74;
const JX = 11, JY = 9;
const TAM = 40;
const CABECA = -0.2167 * TAM;

type Pip = { x: number; y: number };
type Aceso = { i: number; onF: number; sobeF: number; via: "cone" | "contagio" };

const frac = (v: number) => v - Math.floor(v);

const ruido = (i: number, k: number, s: number) =>
  frac(Math.sin((i + 1) * (12.9898 + k * 7.233) + s * 3.71) * 43758.5453) * 2 - 1;
const dist = (a: Pip, b: Pip) => Math.hypot(a.x - b.x, a.y - b.y);

const bordaX = (y: number, dir: number, half: number, mhw: number, lado: 1 | -1) =>
  AX + lado * mhw + Math.tan(((dir + lado * half) * Math.PI) / 180) * (y - HORN_Y1);
const dentroCone = (p: Pip, dir: number, half: number, mhw: number) =>
  p.y >= HORN_Y1 &&
  p.x >= bordaX(p.y, dir, half, mhw, -1) &&
  p.x <= bordaX(p.y, dir, half, mhw, 1);
const coneD = (dir: number, half: number, mhw: number) =>
  `M${(AX - mhw).toFixed(1)},${HORN_Y1} L${(AX + mhw).toFixed(1)},${HORN_Y1} ` +
  `L${bordaX(BASE_Y, dir, half, mhw, 1).toFixed(1)},${BASE_Y} ` +
  `L${bordaX(BASE_Y, dir, half, mhw, -1).toFixed(1)},${BASE_Y} Z`;

export const MotionAntenaEBocaABoca: React.FC<Props> = ({
  zonaX, zonaY, zonaW, zonaH, durF, impactFrame, fAntena, fMira, fSemente, fSementeFim,
  fOnda1, fOnda2, fCauda1, fCauda2, colunas, linhas, semente, nCone, nMira, nOnda1, nOnda2,
  aberturaLarga, aberturaMira, dirMira, sementeX, sementeY, raioContato,
  corDisparo, corContagio, corApagado, scrim, scrimFade, halo, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 2.4, pulse: 0 });

  const { campo, acesos, focoX, focoY } = React.useMemo(() => {
    const cp: Pip[] = [];
    for (let r = 0; r < linhas; r++) {
      for (let c = 0; c < colunas; c++) {
        const i = r * colunas + c;
        cp.push({
          x: COL0 + c * COLD + ruido(i, 0, semente) * JX,
          y: ROW0 + r * ROWD + ruido(i, 1, semente) * JY,
        });
      }
    }
    const usado = new Set<number>();
    const ac: Aceso[] = [];
    const boca: Pip = { x: AX, y: HORN_Y1 };
    const livres = () => cp.map((p, i) => ({ p, i })).filter((o) => !usado.has(o.i));

    livres()
      .filter((o) => dentroCone(o.p, 0, aberturaLarga, HORN_W1))
      .sort((a, b) => dist(a.p, boca) - dist(b.p, boca))
      .slice(0, nCone)
      .forEach((o, k) => {
        usado.add(o.i);
        ac.push({ i: o.i, onF: fAntena + 1 + k * 3, sobeF: 5, via: "cone" });
      });

    livres()
      .filter((o) => dentroCone(o.p, dirMira, aberturaMira, HORN_W0 + 7))
      .sort((a, b) => dist(a.p, boca) - dist(b.p, boca))
      .slice(0, nMira)
      .forEach((o, k) => {
        usado.add(o.i);
        ac.push({ i: o.i, onF: fMira + 2 + k * 4, sobeF: 5, via: "cone" });
      });

    const alvo: Pip = { x: sementeX, y: sementeY };
    const sem = livres()
      .filter((o) => !dentroCone(o.p, 0, aberturaLarga, HORN_W1))
      .sort((a, b) => dist(a.p, alvo) - dist(b.p, alvo))[0];
    const fogo: Pip[] = [];
    if (sem) {
      usado.add(sem.i);
      fogo.push(sem.p);
      ac.push({
        i: sem.i, onF: fSemente, sobeF: Math.max(4, fSementeFim - fSemente), via: "contagio",
      });
    }

    const contagia = (k: number, base: number, passo: number) => {
      for (let n = 0; n < k; n++) {
        const cand = livres()
          .map((o) => ({ ...o, d: Math.min(...fogo.map((a) => dist(a, o.p))) }))
          .sort((a, b) => a.d - b.d)[0];
        if (!cand) return;
        usado.add(cand.i);
        fogo.push(cand.p);
        ac.push({ i: cand.i, onF: base + n * passo, sobeF: 6, via: "contagio" });
      }
    };
    contagia(nOnda1, fOnda1, 3);
    contagia(nOnda2, fOnda2, 2);
    contagia(1, fCauda1, 0);
    contagia(1, fCauda2, 0);

    const cx = fogo.reduce((s, p) => s + p.x, 0) / Math.max(1, fogo.length);
    const cy = fogo.reduce((s, p) => s + p.y, 0) / Math.max(1, fogo.length);
    return { campo: cp, acesos: ac, focoX: cx, focoY: cy };
  }, [colunas, linhas, semente, nCone, nMira, nOnda1, nOnda2, aberturaLarga, aberturaMira,
    dirMira, sementeX, sementeY, fAntena, fMira, fSemente, fSementeFim, fOnda1, fOnda2,
    fCauda1, fCauda2]);

  const porIndice = React.useMemo(() => {
    const m = new Map<number, Aceso>();
    acesos.forEach((a) => m.set(a.i, a));
    return m;
  }, [acesos]);

  const fadeIni = Math.max(12, durF - 11);
  const op = interpolate(frame, [0, 6, fadeIni, durF - 1], [0, 1, 1, 0], clamp);

  const nasceAnt = interpolate(frame, [fAntena - 6, fAntena], [0, 1], { ...clamp, easing: SNAP });
  const morte = interpolate(frame, [impactFrame, impactFrame + 10], [0, 1], { ...clamp, easing: SUCK });
  const apaga = interpolate(frame, [impactFrame, impactFrame + 7], [0, 1], { ...clamp, easing: OUT });

  const escAnt = interpolate(nasceAnt, [0, 1], [0.62, 1], clamp) * (1 - 0.88 * morte);
  const opAnt = nasceAnt * (1 - apaga);

  const estreita = interpolate(frame, [fMira - 6, fMira], [0, 1], { ...clamp, easing: SNAP });
  const tremor = frame > fMira
    ? Math.sin((frame - fMira) * 0.85) * 2.4 * Math.exp(-(frame - fMira) / 9)
    : 0;
  const dir = dirMira * estreita + tremor;
  const half = aberturaLarga + (aberturaMira - aberturaLarga) * estreita;
  const mhw = HORN_W1 + (HORN_W0 + 7 - HORN_W1) * estreita;

  const giroVel = Math.abs(
    interpolate(frame, [fMira - 6, fMira], [0, 1], { ...clamp, easing: SNAP }) -
    interpolate(frame - 1, [fMira - 6, fMira], [0, 1], { ...clamp, easing: SNAP }),
  ) * Math.abs(dirMira);
  const blurCone = Math.min(4.2, giroVel * 1.15);
  const coneVivo = interpolate(frame, [fAntena - 3, fAntena], [0, 1], clamp) *
    interpolate(frame, [fMira + 10, fMira + 26], [1, 0.52], clamp) *
    interpolate(frame, [impactFrame, impactFrame + 5], [1, 0], { ...clamp, easing: OUT });

  const varreduras = [
    { f0: fAntena, f1: fAntena + 16, forte: 1 },
    { f0: fAntena + 9, f1: fAntena + 27, forte: 0.55 },
    { f0: fMira, f1: fMira + 15, forte: 0.8 },
  ].map(({ f0, f1, forte }) => {
    const t = interpolate(frame, [f0, f1], [0, 1], { ...clamp, easing: OUT });
    if (t <= 0.001 || t >= 0.999) return null;
    const y = HORN_Y1 + (BASE_Y - HORN_Y1) * t;
    return {
      d: `M${bordaX(y, dir, half, mhw, -1).toFixed(1)},${y.toFixed(1)} ` +
        `Q${AX},${(y + 16).toFixed(1)} ${bordaX(y, dir, half, mhw, 1).toFixed(1)},${y.toFixed(1)}`,
      op: (1 - t) * 0.9 * forte,
      sw: 3.6 - 2.1 * t,
    };
  });

  const shx = shakeX, shy = shakeY;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden",
      }}>
        <ScrimBox x={0} y={0} w={zonaW} h={zonaH}
          fadeL={scrimFade} fadeR={scrimFade} fadeT={scrimFade} fadeB={scrimFade}
          op={scrim * op} />

        <svg width={zonaW} height={zonaH} viewBox={`0 0 ${VW} ${VH}`}
          style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", opacity: op }}>
          <defs>
            <GlowDefs id="ab-glow" std={2.8} />
            <GlowDefs id="ab-glow-s" std={1.6} />
            <linearGradient id="ab-borda" x1="0" y1={HORN_Y1} x2="0" y2={BASE_Y}
              gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={corDisparo} stopOpacity={0.9} />
              <stop offset="55%" stopColor={corDisparo} stopOpacity={0.34} />
              <stop offset="100%" stopColor={corDisparo} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="ab-cone" x1="0" y1={HORN_Y1} x2="0" y2={BASE_Y}
              gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={corDisparo} stopOpacity={0.34} />
              <stop offset="62%" stopColor={corDisparo} stopOpacity={0.12} />
              <stop offset="100%" stopColor={corDisparo} stopOpacity={0} />
            </linearGradient>
          </defs>

          <g transform={`translate(${shx}, ${shy})`}>
            {coneVivo > 0.01 ? (
              <g opacity={coneVivo}
                style={blurCone > 0.4 ? { filter: `blur(${blurCone.toFixed(2)}px)` } : undefined}>
                <path d={coneD(dir, half, mhw)} fill="url(#ab-cone)" stroke="none" />
                {([-1, 1] as const).map((lado) => (
                  <line key={lado}
                    x1={AX + lado * mhw} y1={HORN_Y1}
                    x2={bordaX(BASE_Y, dir, half, mhw, lado)} y2={BASE_Y}
                    stroke="url(#ab-borda)" strokeWidth={2.4} filter="url(#ab-glow-s)" />
                ))}
                {varreduras.map((v, i) => v === null ? null : (
                  <path key={i} d={v.d} fill="none" stroke={corDisparo} strokeWidth={v.sw}
                    strokeLinecap="round" opacity={v.op} filter="url(#ab-glow)" />
                ))}
              </g>
            ) : null}

            {campo.map((p, i) => {
              const nascF = Math.round((i / Math.max(1, campo.length - 1)) * 11);
              const nasce = interpolate(frame, [nascF, nascF + 8], [0, 1], { ...clamp, easing: SNAP });
              if (nasce <= 0.01) return null;
              const e = porIndice.get(i);
              const t = e
                ? interpolate(frame, [e.onF, e.onF + e.sobeF], [0, 1], { ...clamp, easing: OUT })
                : 0;
              const cor = e?.via === "cone" ? corDisparo : corContagio;

              const pop = e
                ? interpolate(frame, [e.onF + e.sobeF - 2, e.onF + e.sobeF + 2, e.onF + e.sobeF + 9],
                  [0, 1, 0], clamp)
                : 0;
              return (
                <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) ` +
                  `scale(${(interpolate(nasce, [0, 1], [0.6, 1]) * (1 + pop * 0.15)).toFixed(3)})`}>
                  <Glifo nome="silhueta" cor={KIN.bg} tam={TAM} peso={1.9 + 3.6}
                    opacidade={nasce * halo} />
                  <Glifo nome="silhueta" cor={corApagado} tam={TAM} peso={1.9}
                    opacidade={nasce * 0.52 * (1 - t * 0.9)} />
                  {t > 0.01 ? (
                    <>
                      <Glifo nome="silhueta" cor={cor} tam={TAM} peso={2.4}
                        opacidade={t} filtro="url(#ab-glow)" />
                      <circle cx={0} cy={CABECA} r={3.2} fill={cor} opacity={t} />
                    </>
                  ) : null}
                </g>
              );
            })}

            {acesos.map((e) => {
              if (e.via !== "contagio") return null;
              const p = campo[e.i];
              const f0 = e.onF + e.sobeF;
              const t = interpolate(frame, [f0, f0 + 13], [0, 1], { ...clamp, easing: OUT });
              if (t <= 0.001 || t >= 0.999) return null;
              const r = 8 + (raioContato - 8) * t;
              const bl = Math.min(2.6, (1 - t) * 3.4);
              return (
                <circle key={`a${e.i}`} cx={p.x} cy={p.y} r={r} fill="none"
                  stroke={corContagio} strokeWidth={3.4 - 2.3 * t}
                  opacity={interpolate(t, [0, 0.14, 1], [0, 0.85, 0], clamp)}
                  style={bl > 0.4 ? { filter: `blur(${bl.toFixed(2)}px)` } : undefined} />
              );
            })}

            {opAnt > 0.01 ? (
              <g opacity={opAnt}
                transform={`translate(${AX} ${HORN_Y1}) scale(${escAnt.toFixed(3)}) translate(${-AX} ${-HORN_Y1})`}>
                <path d={`M${AX - 26},${HORN_Y0 - 26} H${AX + 26} M${AX},${HORN_Y0 - 26} V${HORN_Y0}`}
                  fill="none" stroke={corDisparo} strokeWidth={2.6} strokeLinecap="round"
                  filter="url(#ab-glow-s)" />
                <path d={`M${AX - HORN_W0},${HORN_Y0} L${AX + HORN_W0},${HORN_Y0} ` +
                  `L${AX + HORN_W1},${HORN_Y1} L${AX - HORN_W1},${HORN_Y1} Z`}
                  fill={KIN.bg} fillOpacity={0.55} stroke={corDisparo} strokeWidth={2.8}
                  strokeLinejoin="round" filter="url(#ab-glow)" />
                <line x1={AX - 8} y1={HORN_Y0 + 14} x2={AX + 8} y2={HORN_Y0 + 14}
                  stroke={corDisparo} strokeWidth={2} opacity={0.75} />
                {[0, 1, 2].map((k) => {
                  const tt = (((frame - fAntena + k * 5) % 15) / 15);
                  if (frame < fAntena || tt < 0 || coneVivo < 0.05) return null;
                  const y = HORN_Y0 + 16 + (HORN_Y1 - HORN_Y0 - 6) * tt;
                  const w = HORN_W0 + (HORN_W1 - HORN_W0) * tt;
                  return (
                    <path key={k} d={`M${AX - w * 0.72},${y} Q${AX},${y + 7} ${AX + w * 0.72},${y}`}
                      fill="none" stroke={corDisparo} strokeWidth={2.2} strokeLinecap="round"
                      opacity={(1 - tt) * 0.8 * coneVivo} filter="url(#ab-glow-s)" />
                  );
                })}
              </g>
            ) : null}
          </g>
        </svg>

        {frame >= impactFrame ? (
          <div style={{
            position: "absolute",
            left: (focoX / VW) * zonaW,
            top: (focoY / VH) * zonaH,
            opacity: op,
          }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[corContagio, corDisparo]} count={11} spread={62} />
          </div>
        ) : null}

        <Flash opacity={flash * 0.5 * op} color={corContagio}
          at={`${((focoX / VW) * 100).toFixed(1)}% ${((focoY / VH) * 100).toFixed(1)}%`} />
      </div>
    </AbsoluteFill>
  );
};

export const antenaEBocaABocaDefaults: Props = {
  zonaX: 30,
  zonaY: 60,
  zonaW: VW,
  zonaH: VH,
  durF: 147,
  impactFrame: 131,
  fAntena: 12,
  fMira: 38,
  fSemente: 82,
  fSementeFim: 101,
  fOnda1: 109,
  fOnda2: 123,
  fCauda1: 134,
  fCauda2: 140,
  colunas: 6,
  linhas: 4,
  semente: 7,
  nCone: 4,
  nMira: 2,
  nOnda1: 3,
  nOnda2: 4,
  aberturaLarga: 20,
  aberturaMira: 7.5,
  dirMira: -17,
  sementeX: 366,
  sementeY: 316,
  raioContato: 78,
  corDisparo: KIN.gold,
  corContagio: KIN.cyan,
  corApagado: KIN.ink,
  scrim: 0.93,
  scrimFade: 72,
  halo: 0.62,
  transparent: true,
};
