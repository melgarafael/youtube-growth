import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { arcoPath, comprimentoArco, pontoNoArco } from "./kitAgenda";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

const BB = { w: 660, h: 310 };
const COMPRADOR: [number, number] = [156, 168];
const EMPRESA: [number, number] = [504, 168];
const R_NO = 52;
const ANEL = { cx: 330, cy: 168, rx: 288, ry: 108 };

const DESVIO = [-67.5, -22.5, 22.5, 67.5];

const pontoAnel = (grau: number) => {
  const a = (grau * Math.PI) / 180;
  return { x: ANEL.cx + ANEL.rx * Math.cos(a), y: ANEL.cy + ANEL.ry * Math.sin(a) };
};
const DOCA = DESVIO.map((d) => {
  const q = pontoAnel(180 + d);
  return [q.x, q.y] as [number, number];
});

const arcoAnelPath = (de: number, ate: number, n = 22) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const q = pontoAnel(de + ((ate - de) * i) / n);
    pts.push(`${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
};

const TROCAS = [
  { sai: 12, ida: 24, pausa: 6, volta: 17, apex: 52, voltaApex: 272, doca: 0 },
  { sai: 97, ida: 10, pausa: 3, volta: 9, apex: 84, voltaApex: 258, doca: 2 },
  { sai: 112, ida: 8, pausa: 2, volta: 7, apex: 104, voltaApex: 248, doca: 3 },
];
const chegada = (i: number) => TROCAS[i].sai + TROCAS[i].ida + TROCAS[i].pausa + TROCAS[i].volta;

const TRIO_NASCE = 59;
const TRIO_POUSA = 69;

const NASCE_DOCA = [chegada(0), TRIO_NASCE, chegada(1), chegada(2)];

const ASPAS_D =
  "M 3 5 H 10.5 V 12 H 6.6 C 6.6 15.1 8 16.4 10.5 16.6 V 19.6 C 5.4 19.4 3 16.9 3 12 Z " +
  "M 13.5 5 H 21 V 12 H 17.1 C 17.1 15.1 18.5 16.4 21 16.6 V 19.6 C 15.9 19.4 13.5 16.9 13.5 12 Z";

const pesoDe = (tam: number, esp: number) => (esp * 24) / tam;

const Artefato: React.FC<{ i: number; tam: number; esp: number; cor: string; filtro?: string }> = ({
  i, tam, esp, cor, filtro,
}) => {
  const s = tam / 24;
  const traco = {
    fill: "none", stroke: cor, strokeWidth: pesoDe(tam, esp), strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  if (i === 0) {
    return (
      <g transform={`translate(${-tam / 2} ${-tam / 2}) scale(${s})`} filter={filtro}>
        <path d={ASPAS_D} {...traco} />
      </g>
    );
  }
  if (i === 1) {

    return (
      <g filter={filtro}>
        {[[-tam * 0.34, tam * 0.07, 0.8], [0, 0, 1], [tam * 0.34, tam * 0.07, 0.8]].map(
          ([dx, dy, k], j) => (
            <Glifo key={j} nome="silhueta" cor={cor} tam={tam * 0.74 * k} x={dx} y={dy}
                   peso={pesoDe(tam * 0.74 * k, esp)} />
          ),
        )}
      </g>
    );
  }
  if (i === 2) {

    return <Glifo nome="etiquetapreco" cor={cor} tam={tam} peso={pesoDe(tam, esp)} filtro={filtro} />;
  }

  return (
    <g transform={`translate(${-tam / 2} ${-tam / 2}) scale(${s})`} filter={filtro}>
      <g {...traco}>
        <path d="M 5.4 3 H 18.6 M 5.4 21 H 18.6" />
        <path d="M 7 3 C 7 9 12 10.7 12 12 C 12 13.3 7 15 7 21" />
        <path d="M 17 3 C 17 9 12 10.7 12 12 C 12 13.3 17 15 17 21" />
        <path d="M 8.6 20 C 9.4 17 10.6 15.6 12 15.6 C 13.4 15.6 14.6 17 15.4 20 Z" />
        <path d="M 12 12.6 V 14.4" />
      </g>
    </g>
  );
};

export const namoroAntesDaCompraSchema = z.object({
  durF: z.number().default(217),

  impactFrame: z.number().default(190),
  transparent: z.boolean().default(false),

  anchor: z.string().default("20,20,628,306"),

  scrimBox: z.string().default("0,0,700,360"),

  scrimFade: z.string().default("0,64,0,48"),
  scrim: z.number().default(0.86),

  corPede: z.string().default(KIN.cyan),

  corValor: z.string().default(KIN.gold),

  orbitaF: z.number().default(132),
  fadeInF: z.number().default(6),
  fadeOutF: z.number().default(9),
});
type Props = z.infer<typeof namoroAntesDaCompraSchema>;

export const MotionNamoroAntesDaCompra: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(
    frame, [0, p.fadeInF, p.durF - p.fadeOutF, p.durF - 1], [0, 1, 1, 0], clamp,
  );

  const nums = (s: string, fb: number[]) => {
    const v = s.split(",").map(Number).filter((n) => Number.isFinite(n));
    return v.length === fb.length ? v : fb;
  };
  const [bx0, by0, bx1, by1] = nums(p.anchor, [20, 20, 628, 306]);
  const bw = bx1 - bx0, bh = by1 - by0;
  const s = Math.min(bw / BB.w, bh / BB.h);
  const ox = bx0 + (bw - BB.w * s) / 2;
  const oy = by0 + (bh - BB.h * s) / 2;
  const X = (lx: number) => ox + lx * s;
  const Y = (ly: number) => oy + ly * s;

  const sw = (local: number, minTela: number) => Math.max(local, minTela / s);
  const wNo = sw(5.4, 3.4), wArco = sw(4.2, 2.6), espArt = sw(2.7, 2.0), wAnel = sw(5.2, 3.4);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 2.2, pulse: 0.14 });

  const volta = interpolate(
    frame, [p.orbitaF, p.orbitaF + 8, p.impactFrame - 5, p.impactFrame], [0, 0.0775, 0.9306, 1], clamp,
  );
  const spread = interpolate(frame, [p.orbitaF, p.orbitaF + 26], [1, 2], { ...clamp, easing: SNAP });

  const rastroDeg = 90 * interpolate(frame, [p.orbitaF + 2, p.impactFrame], [0, 1], { ...clamp, easing: OUT });
  const anguloDe = (d: number) => 180 + DESVIO[d] * spread + 360 * volta;

  const posArtefato = (d: number): { x: number; y: number } => {
    if (d === 1 && frame < TRIO_POUSA) {
      const u = interpolate(frame, [TRIO_NASCE, TRIO_POUSA], [0, 1], { ...clamp, easing: SNAP });
      return {
        x: DOCA[0][0] + (DOCA[1][0] - DOCA[0][0]) * u,
        y: DOCA[0][1] + (DOCA[1][1] - DOCA[0][1]) * u,
      };
    }
    if (frame < p.orbitaF) return { x: DOCA[d][0], y: DOCA[d][1] };
    return pontoAnel(anguloDe(d));
  };

  const posToken = (i: number) => (f: number) => {
    const t = TROCAS[i];
    const fIda1 = t.sai + t.ida, fVol0 = fIda1 + t.pausa, fVol1 = fVol0 + t.volta;
    if (f < t.sai || f > fVol1) return null;
    if (f <= fIda1) {
      const u = interpolate(f, [t.sai, fIda1], [0, 1], { ...clamp, easing: SUCK });
      return { ...pontoNoArco(COMPRADOR, EMPRESA, t.apex, u), perna: "ida" as const, u };
    }
    if (f < fVol0) {
      return { ...pontoNoArco(COMPRADOR, EMPRESA, t.apex, 1), perna: "pausa" as const, u: 1 };
    }
    const u = interpolate(f, [fVol0, fVol1], [0, 1], { ...clamp, easing: SUCK });
    return { ...pontoNoArco(EMPRESA, DOCA[t.doca], t.voltaApex, u), perna: "volta" as const, u };
  };

  const bate = TROCAS.reduce(
    (m, t) => Math.max(m, interpolate(frame - (t.sai + t.ida), [0, 2, 16], [0, 1, 0], clamp)), 0,
  );

  const pousa = NASCE_DOCA.reduce(
    (m, f0) => Math.max(m, interpolate(frame - f0, [0, 2, 14], [0, 1, 0], clamp)), 0,
  );

  const puxa = interpolate(frame, [p.impactFrame - 8, p.impactFrame], [0, 1], { ...clamp, easing: SNAP }) * 20;
  const cxComprador = COMPRADOR[0] + puxa;
  const cxEmpresa = EMPRESA[0] - puxa;

  const anelOp = interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], clamp);
  const rastroOp = interpolate(frame, [p.impactFrame, p.impactFrame + 8], [1, 0], clamp);
  const anelResp = 1 + 0.035 * Math.sin((frame - p.impactFrame) * 0.24);

  const nasceNo = (f0: number) =>
    spring({ frame: frame - f0, fps, config: { damping: 13, mass: 0.5, stiffness: 215 } });

  const [sbx, sby, sbw, sbh] = nums(p.scrimBox, [0, 0, 700, 360]);
  const [fL, fR, fT, fB] = nums(p.scrimFade, [0, 64, 0, 48]);

  const anelCx = X(ANEL.cx), anelCy = Y(ANEL.cy);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={sbx} y={sby} w={sbw} h={sbh} fadeL={fL} fadeR={fR} fadeT={fT} fadeB={fB}
                op={p.scrim * fade} />

      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="namoro" std={3} /></defs>
        <g transform={`translate(${shakeX}, ${shakeY})`} opacity={fade}>
          <g transform={`translate(${ox}, ${oy}) scale(${s})`}>

            <line
              x1={cxComprador + R_NO + 8} y1={ANEL.cy} x2={cxEmpresa - R_NO - 8} y2={ANEL.cy}
              stroke={KIN.ink} strokeWidth={wArco * 0.8} strokeLinecap="round"
              strokeDasharray="12 14" strokeDashoffset={-frame * 0.62}
              opacity={0.5 * interpolate(frame, [2, 14], [0, 1], { ...clamp, easing: OUT })}
            />

            {TROCAS.map((t, i) => {
              const fIda1 = t.sai + t.ida, fVol0 = fIda1 + t.pausa, fVol1 = chegada(i);
              const nos: React.ReactNode[] = [];

              if (frame >= t.sai && frame < fVol0 + 10) {
                const u = interpolate(frame, [t.sai, fIda1], [0, 1], { ...clamp, easing: SUCK });
                const op = frame < fVol0 ? 0.92 : interpolate(frame - fVol0, [0, 10], [0.92, 0], clamp);
                const L = comprimentoArco(COMPRADOR, EMPRESA, t.apex);
                nos.push(
                  <path key={`ida${i}`} d={arcoPath(COMPRADOR, EMPRESA, t.apex)} fill="none"
                        stroke={p.corPede} strokeWidth={wArco} strokeLinecap="round"
                        filter="url(#namoro)" opacity={op}
                        strokeDasharray={L} strokeDashoffset={L * (1 - u)} />,
                );
              }

              if (frame >= fVol0 && frame < fVol1 + 12) {
                const u = interpolate(frame, [fVol0, fVol1], [0, 1], { ...clamp, easing: SUCK });
                const op = frame < fVol1 ? 0.9 : interpolate(frame - fVol1, [0, 12], [0.9, 0], clamp);
                const L = comprimentoArco(EMPRESA, DOCA[t.doca], t.voltaApex);
                nos.push(
                  <path key={`vol${i}`} d={arcoPath(EMPRESA, DOCA[t.doca], t.voltaApex)} fill="none"
                        stroke={p.corValor} strokeWidth={wArco} strokeLinecap="round"
                        filter="url(#namoro)" opacity={op}
                        strokeDasharray={L} strokeDashoffset={L * (1 - u)} />,
                );
              }
              return <g key={`arc${i}`}>{nos}</g>;
            })}

            {frame >= p.orbitaF && rastroOp > 0.01 && rastroDeg > 0.5 && DESVIO.map((_, d) => {
              if (frame < NASCE_DOCA[d]) return null;
              const a = anguloDe(d);
              return (
                <path key={`ra${d}`} d={arcoAnelPath(a - rastroDeg, a)} fill="none"
                      stroke={p.corValor} strokeWidth={interpolate(volta, [0, 1], [wAnel * 0.42, wAnel], clamp)}
                      strokeLinecap="round" filter="url(#namoro)"
                      opacity={(0.28 + 0.62 * volta) * rastroOp} />
              );
            })}

            {anelOp > 0.01 && (
              <g transform={`translate(${ANEL.cx} ${ANEL.cy}) scale(${anelResp * (1 + pulse * 0.5)}) translate(${-ANEL.cx} ${-ANEL.cy})`}>
                <ellipse cx={ANEL.cx} cy={ANEL.cy} rx={ANEL.rx} ry={ANEL.ry} fill="none"
                         stroke={p.corValor} strokeWidth={wAnel * 2.6} opacity={0.13 * anelOp} />
                <ellipse cx={ANEL.cx} cy={ANEL.cy} rx={ANEL.rx} ry={ANEL.ry} fill="none"
                         stroke={p.corValor} strokeWidth={wAnel} filter="url(#namoro)" opacity={anelOp} />
              </g>
            )}

            {DESVIO.map((_, d) => {
              if (frame < NASCE_DOCA[d]) return null;
              const q = posArtefato(d);

              const sp = spring({ frame: frame - NASCE_DOCA[d], fps,
                                  config: { damping: 11, mass: 0.4, stiffness: 265 } });
              const esc = interpolate(sp, [0, 1], [0.74, 1], clamp);
              const op = interpolate(frame - NASCE_DOCA[d], [0, 3], [0, 1], clamp);
              const brilho = interpolate(frame - NASCE_DOCA[d], [0, 4, 24], [0, 1, 0], clamp);
              const tam = 62;

              return (
                <g key={`art${d}`}
                   transform={`translate(${q.x}, ${q.y}) scale(${esc * (1 + pulse * 0.4) * (1 + 0.022 * Math.sin((frame - NASCE_DOCA[d]) * 0.13 + d * 1.7))})`}
                   opacity={op}>
                  <circle r={tam * 0.62} fill={KIN.bg} opacity={0.72} />
                  <circle r={tam * 0.72} fill={p.corValor} opacity={0.16 * brilho} />
                  <Artefato i={d} tam={tam} esp={espArt * (1 + 0.3 * brilho)}
                            cor={p.corValor} filtro="url(#namoro)" />
                </g>
              );
            })}

            {([[cxComprador, 0, p.corPede, pousa], [cxEmpresa, 4, p.corValor, bate]] as
              [number, number, string, number][]).map(([nx, f0, cor, brilho], k) => {
              const sp = nasceNo(f0);
              const op = interpolate(sp, [0, 1], [0, 1], clamp);
              const esc = interpolate(sp, [0, 1], [0.6, 1], clamp);
              const b = brilho;
              return (
                <g key={k} transform={`translate(${nx}, ${ANEL.cy}) scale(${esc * (1 + pulse * 0.35)})`}
                   opacity={op}>
                  <circle r={R_NO + 10} fill={cor} opacity={0.17 * b} />
                  <circle r={R_NO - 2} fill={KIN.bg} opacity={0.82} />
                  <circle r={R_NO} fill="none" stroke={cor} strokeWidth={wNo * (1 + 0.3 * b)}
                          opacity={0.82 + 0.18 * b} filter="url(#namoro)" />
                  <Glifo nome={k === 0 ? "silhueta" : "vitrine"} cor={cor} tam={R_NO * 1.34}
                         peso={2.15} />
                </g>
              );
            })}
            {TROCAS.map((t, i) => {
              const em = posToken(i);
              const agora = em(frame);
              if (!agora) return null;
              const fIda1 = t.sai + t.ida, fVol0 = fIda1 + t.pausa;
              const cor = agora.perna === "volta" ? p.corValor : p.corPede;
              const cresce =
                agora.perna === "ida"
                  ? interpolate(frame, [t.sai, t.sai + 6], [0.4, 1], { ...clamp, easing: SNAP })
                  : agora.perna === "pausa"
                    ? interpolate(frame, [fIda1, fVol0], [1, 0.3], { ...clamp, easing: SUCK })
                    : interpolate(frame, [fVol0, fVol0 + 5], [0.3, 1], { ...clamp, easing: SNAP });
              const opTk = agora.perna === "pausa"
                ? interpolate(frame, [fIda1, fVol0], [1, 0.2], clamp) : 1;
              return (
                <g key={`tk${i}`} opacity={opTk}>
                  {[3, 2, 1].map((k) => {
                    const g = em(frame - k);
                    if (!g) return null;
                    if (Math.hypot(g.x - agora.x, g.y - agora.y) < 2) return null;
                    return (
                      <circle key={k} cx={g.x} cy={g.y} r={19 * (1 - k * 0.16) * cresce}
                              fill={cor} opacity={0.3 - k * 0.07} />
                    );
                  })}
                  <circle cx={agora.x} cy={agora.y} r={44 * cresce} fill={cor} opacity={0.15} />
                  <g transform={`translate(${agora.x}, ${agora.y}) scale(${cresce})`}>
                    <circle r={25} fill={KIN.bg} opacity={0.86} />
                    <circle r={25} fill="none" stroke={cor} strokeWidth={espArt * 1.2} opacity={0.92} />
                    <Artefato i={t.doca} tam={38} esp={espArt * 0.95} cor={cor}
                              filtro="url(#namoro)" />
                  </g>
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: anelCx - 150, top: anelCy - 150,
        width: 300, height: 300, borderRadius: "50%", pointerEvents: "none",
        background: `radial-gradient(50% 50% at 50% 50%, ${p.corValor}, transparent 66%)`,
        mixBlendMode: "screen", opacity: Math.min(1, flash * 1.35) * fade,
      }} />
      <div style={{ position: "absolute", left: anelCx, top: anelCy, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corValor, p.corPede]} count={10} spread={70} />
      </div>
    </AbsoluteFill>
  );
};

export const namoroAntesDaCompraDefaults: Props = namoroAntesDaCompraSchema.parse({});
