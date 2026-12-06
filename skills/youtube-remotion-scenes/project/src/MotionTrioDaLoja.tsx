import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  ALTURAS, ancora, Bolha, encaixar, Ficha, FICHA, Linha, NO, NoAgente, noRect,
  Produto, queda, TRIO, TrioDefs, glow, transf,
} from "./trioAgentesLoja";

const ID = "tdl";
const ORDEM = ["cima", "meio", "baixo"] as const;

export const trioDaLojaSchema = z.object({
  durF: z.number().default(429),

  impactFrame: z.number().default(238),
  transparent: z.boolean().default(true),

  zona: z.array(z.number()).default([1452, 40, 1900, 600]),

  recorte: z.array(z.number()).default([776, 196, 648, 648]),

  scrimBox: z.array(z.number()).default([1372, 66, 548]),
  scrimAltura: z.array(z.number()).default([448, 526]),
  scrimCresceF: z.array(z.number()).default([366, 381]),
  scrimFades: z.array(z.number()).default([92, 48, 62, 66]),

  scrimOp: z.number().default(0.64),

  fadeF: z.array(z.number()).default([0, 5, 422, 429]),

  chaoF: z.array(z.number()).default([0, 5]),
  chaoStagger: z.number().default(2),

  chaoAbaixo: z.number().default(16),

  chaoOp: z.array(z.number()).default([0.32, 0.13]),
  chaoPeso: z.number().default(4),

  fMeio: z.number().default(12),
  fCima: z.number().default(43),
  fBaixo: z.number().default(220),

  fTecnica: z.number().default(238),
  pesoNo: z.number().default(5),

  fFichas: z.array(z.number()).default([73, 99, 128]),

  fichaDe: z.array(z.number()).default([1160, 356]),
  fichaX: z.number().default(1330),
  fichaY: z.array(z.number()).default([430, 558, 686]),
  fichaPeso: z.number().default(3.6),
  balancoGraus: z.number().default(3.2),

  fAbre: z.array(z.number()).default([304, 316, 344, 359]),

  bancada: z.array(z.number()).default([830, 1190, 810]),
  fBancada: z.array(z.number()).default([381, 396]),
  bancadaPeso: z.number().default(6),

  produtoGlifos: z.array(z.string()).default(["celular", "celular"]),

  produtoSlots: z.array(z.number()).default([920, 773, 74, 1080, 766, 88]),
  fApple: z.number().default(398),
  fAndroid: z.number().default(413),
  fSolido: z.array(z.number()).default([406, 422]),

  fGiro: z.array(z.number()).default([398, 420]),
  giroGraus: z.number().default(360),

  pulsoDur: z.number().default(9),

  respiraHz: z.array(z.number()).default([0.31, 0.24, 0.38]),
  respiraAmp: z.number().default(0.24),

  shake: z.number().default(2),
  flashRaio: z.number().default(138),
  ricochetSpread: z.number().default(62),
  ricochetCount: z.number().default(9),
});
type Props = z.infer<typeof trioDaLojaSchema>;

const Duvida: React.FC<{ cor: string; peso: number }> = ({ cor, peso }) => (
  <g fill="none" stroke={cor} strokeWidth={peso} strokeLinecap="round" strokeLinejoin="round">
    <path d="M -19.5 -18 C -19.5 -39, 19.5 -39, 19.5 -18 C 19.5 -4.5, 0 -3, 0 9 L 0 17" />
    <circle cx={0} cy={30} r={4.6} fill={cor} stroke="none" />
  </g>
);

const Ampulheta: React.FC<{ cor: string; peso: number }> = ({ cor, peso }) => (
  <g fill="none" stroke={cor} strokeWidth={peso} strokeLinecap="round" strokeLinejoin="round">
    <path d="M -17 -30 H 17 L 0 0 L 17 30 H -17 L 0 0 Z" />
    <path d="M -23 -30 H 23 M -23 30 H 23" />
    <path d="M -9.5 30 L 9.5 30 L 0 16 Z" fill={cor} fillOpacity={0.55} stroke="none" />
    <path d="M 0 3 V 11" />
  </g>
);

const Garfo: React.FC<{ cor: string; peso: number }> = ({ cor, peso }) => (
  <g fill="none" stroke={cor} strokeWidth={peso} strokeLinecap="round" strokeLinejoin="round">
    <path d="M -30 0 H -10" />
    <path d="M -10 0 C 3 0, 5 -22, 18 -22" />
    <path d="M -10 0 H 18" />
    <path d="M -10 0 C 3 0, 5 22, 18 22" />
    <circle cx={25} cy={-22} r={4.8} fill={cor} stroke="none" />
    <circle cx={25} cy={0} r={4.8} fill={cor} stroke="none" />
    <circle cx={25} cy={22} r={4.8} fill={cor} stroke="none" />
  </g>
);

export const MotionTrioDaLoja: React.FC<Props> = ({
  durF, impactFrame, transparent, zona, recorte,
  scrimBox, scrimAltura, scrimCresceF, scrimFades, scrimOp, fadeF,
  chaoF, chaoStagger, chaoAbaixo, chaoOp, chaoPeso,
  fMeio, fCima, fBaixo, fTecnica, pesoNo,
  fFichas, fichaDe, fichaX, fichaY, fichaPeso, balancoGraus,
  fAbre, bancada, fBancada, bancadaPeso,
  produtoGlifos, produtoSlots, fApple, fAndroid, fSolido, fGiro, giroGraus, pulsoDur,
  respiraHz, respiraAmp,
  shake, flashRaio, ricochetSpread, ricochetCount,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const f4 = fadeF.length === 4 ? fadeF : [0, 5, durF - 7, durF];
  const fade = interpolate(frame, f4 as number[], [0, 1, 1, 0], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake, pulse: 0.12,
  });

  const zr = {
    x: zona[0] ?? 1452, y: zona[1] ?? 40,
    w: (zona[2] ?? 1900) - (zona[0] ?? 1452), h: (zona[3] ?? 600) - (zona[1] ?? 40),
  };
  const rc = {
    x: recorte[0] ?? 790, y: recorte[1] ?? 210, w: recorte[2] ?? 620, h: recorte[3] ?? 620,
  };
  const pose = encaixar(rc, zr);
  const fx = (w: number) => pose.x + pose.escala * w;
  const fy = (w: number) => pose.y + pose.escala * w;

  const nasce: Record<string, number> = { cima: fCima, meio: fMeio, baixo: fBaixo };
  const p = (a: string) => queda(frame, fps, nasce[a] ?? 0);

  const respira = (a: string, i: number) => {
    const f0 = nasce[a] ?? 0;
    if (frame < f0 + 8) return 0;
    const hz = respiraHz[i] ?? 0.3;
    const t = (frame - f0 - 8) / fps;
    return respiraAmp * (0.5 + 0.5 * Math.sin(t * hz * Math.PI * 2 + i * 2.3));
  };

  const acendeTecnica = interpolate(frame, [fTecnica - 7, fTecnica, fTecnica + 16], [0, 0.9, 0], clamp);

  const fp = (i: number) => queda(frame, fps, fFichas[i] ?? 0);
  const balanco = [0, 1, 2].reduce((acc, i) => {
    const f0 = fFichas[i] ?? 0;
    if (frame < f0) return acc;
    const d = frame - f0;
    return acc + Math.sin(d * 0.4) * Math.max(0, balancoGraus - d * 0.08);
  }, 0);

  const [ab0, ab1, ab2, ab3] = [fAbre[0] ?? 304, fAbre[1] ?? 316, fAbre[2] ?? 344, fAbre[3] ?? 359];
  const abertura = interpolate(frame, [ab0, ab1, ab2, ab3], [0, 1, 1, 0], { ...clamp, easing: OUT });

  const [bx0, bx1, by] = [bancada[0] ?? 830, bancada[1] ?? 1190, bancada[2] ?? 810];
  const bancP = interpolate(frame, [fBancada[0] ?? 381, fBancada[1] ?? 396], [0, 1], { ...clamp, easing: OUT });
  const slots = [0, 1].map((i) => ({
    x: produtoSlots[i * 3] ?? 0, y: produtoSlots[i * 3 + 1] ?? 0, tam: produtoSlots[i * 3 + 2] ?? 76,
  }));
  const nascProd = [fApple, fAndroid];
  const solido = interpolate(frame, [fSolido[0] ?? 406, fSolido[1] ?? 422], [0, 1], clamp);
  const giro = interpolate(frame, [fGiro[0] ?? 398, fGiro[1] ?? 420], [0, giroGraus], { ...clamp, easing: OUT });

  const rBaixo = noRect("baixo");
  const parafuso = { x: rBaixo.x + 8 + NO.glifo / 2 + 4 + NO.glifo * 0.92, y: ancora("baixo", "base").y };
  const pulsoT = (n: number) => interpolate(frame, [n, n + pulsoDur], [0, 1], { ...clamp, easing: SUCK });

  const cxImp = fx(1000);
  const cyImp = fy(ALTURAS.baixo);
  const raio = Math.min(flashRaio, Math.min(cxImp - zr.x, zr.x + zr.w - cxImp, cyImp - zr.y, zr.y + zr.h - cyImp) - 12);

  const [sx, sy, sw] = [scrimBox[0] ?? 1372, scrimBox[1] ?? 66, scrimBox[2] ?? 548];
  const sh = interpolate(
    frame, [scrimCresceF[0] ?? 366, scrimCresceF[1] ?? 381],
    [scrimAltura[0] ?? 448, scrimAltura[1] ?? 526], { ...clamp, easing: OUT },
  );
  const [fL, fR, fT, fB] = [scrimFades[0] ?? 92, scrimFades[1] ?? 48, scrimFades[2] ?? 62, scrimFades[3] ?? 66];

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <AbsoluteFill style={{ opacity: fade, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <ScrimBox x={sx} y={sy} w={sw} h={sh} fadeL={fL} fadeR={fR} fadeT={fT} fadeB={fB}
                  op={scrimOp * fade} />

        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <TrioDefs id={ID} />
          <defs>
            <filter id="tdl-sombra" x="-14%" y="-14%" width="128%" height="128%">
              <feDropShadow dx={0} dy={0} stdDeviation={5.5} floodColor="#05070B" floodOpacity={0.95} />
            </filter>
            <radialGradient id="tdl-nucleo">
              <stop offset="0%" stopColor={TRIO.baixo.cor} stopOpacity={0.9} />
              <stop offset="52%" stopColor={TRIO.baixo.cor} stopOpacity={0.22} />
              <stop offset="100%" stopColor={TRIO.baixo.cor} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g filter="url(#tdl-sombra)">
            <g transform={transf(pose)}>
              {ORDEM.map((a, i) => {
                const t = interpolate(
                  frame,
                  [(chaoF[0] ?? 0) + i * chaoStagger, (chaoF[1] ?? 8) + i * chaoStagger],
                  [0, 1], { ...clamp, easing: OUT },
                );
                if (t <= 0.005) return null;
                const base = ancora(a, "base").y + chaoAbaixo;
                const recua = interpolate(
                  frame, [nasce[a] ?? 0, (nasce[a] ?? 0) + 10],
                  [chaoOp[0] ?? 0.32, chaoOp[1] ?? 0.13], clamp,
                );
                return (
                  <Linha key={a} x1={rBaixo.x} y1={base} x2={rBaixo.x + rBaixo.w * t} y2={base}
                         cor={TRIO[a].cor} peso={chaoPeso} op={recua} halo={0.22} />
                );
              })}

              {bancP > 0.005 && (
                <Linha x1={bx0} y1={by} x2={bx0 + (bx1 - bx0) * bancP} y2={by}
                       cor={TRIO.baixo.cor} peso={bancadaPeso} op={0.92} halo={0.24} />
              )}

              <NoAgente altura="meio" p={p("meio")} aceso={respira("meio", 1)} peso={pesoNo}
                        filtro={glow(ID)} />

              <NoAgente altura="cima" p={p("cima")} aceso={respira("cima", 0)} peso={pesoNo}
                        filtro={glow(ID)} />

              <g transform={`rotate(${balanco} ${fichaDe[0] ?? 1160} ${fichaDe[1] ?? 356})`}>
                {[0, 1, 2].map((i) => {
                  const yi = fichaY[i] ?? 0;
                  const de = i === 0
                    ? { x: fichaDe[0] ?? 1160, y: fichaDe[1] ?? 356 }
                    : { x: fichaX, y: (fichaY[i - 1] ?? 0) + FICHA.h / 2 };
                  const Sym = [Duvida, Ampulheta, Garfo][i]!;
                  return (
                    <Ficha key={i} de={de} x={fichaX} y={yi} p={fp(i)} cor={TRIO.cima.cor}
                           peso={fichaPeso} filtro={glow(ID)}>
                      <Sym cor={TRIO.cima.cor} peso={5.2} />
                    </Ficha>
                  );
                })}
              </g>

              <g transform={`translate(1000 ${ALTURAS.baixo}) scale(${1 + pulse}) translate(-1000 ${-ALTURAS.baixo})`}>
                <NoAgente altura="baixo" p={p("baixo")} peso={pesoNo}
                          aceso={Math.min(1, respira("baixo", 2) + acendeTecnica)}
                          abertura={abertura} giro2={giro} filtro={glow(ID)} />
              </g>

              {[0, 1].map((i) => {
                const n = nascProd[i] ?? 0;
                if (frame < n) return null;
                const s = slots[i]!;
                return (
                  <g key={i}>
                    <Produto glifo={produtoGlifos[i] ?? "celular"} slot={s}
                             p={queda(frame, fps, n)} solido={solido} cor={TRIO.baixo.cor}
                             queda={60} filtro={glow(ID)} />
                    <Bolha de={parafuso} para={{ x: s.x, y: s.y }} t={pulsoT(n)}
                           cor={TRIO.baixo.cor} r={9} filtro={glow(ID)} />
                  </g>
                );
              })}
            </g>
          </g>

          {flash > 0.005 && raio > 20 && (
            <circle cx={cxImp} cy={cyImp} r={raio} fill="url(#tdl-nucleo)" opacity={flash}
                    filter={glow(ID)} />
          )}
        </svg>

        <div style={{ position: "absolute", left: cxImp, top: cyImp, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[TRIO.baixo.cor, TRIO.cima.cor]} count={ricochetCount}
                    spread={ricochetSpread} />
        </div>
        <div style={{ position: "absolute", left: fx(slots[1]?.x ?? 1075), top: fy(slots[1]?.y ?? 740), width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fAndroid}
                    colors={[TRIO.baixo.cor, KIN.paper]} count={7} spread={44} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const trioDaLojaDefaults: Props = trioDaLojaSchema.parse({});
