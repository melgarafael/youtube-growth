import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import {
  Anel,
  ArvoreDefs,
  CONGELADO,
  Copa,
  Enxerto,
  POSES,
  Ramo,
  Tronco,
  berco,
  corpo,
  flanco,
} from "./arvoreDoRepo";
import { ScrimBox } from "./scrimBox";

export const oEnderecoDasContribuicoesSchema = z.object({
  durF: z.number().default(232),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeInF: z.number().default(6),
  fadeOutF: z.number().default(13),

  zonaX: z.number().default(80),
  zonaY: z.number().default(330),
  zonaW: z.number().default(300),
  zonaH: z.number().default(690),

  scrimX: z.number().default(80),
  scrimY: z.number().default(452),
  scrimW: z.number().default(262),
  scrimH: z.number().default(568),
  scrimOp: z.number().default(0.88),
  featherL: z.number().default(16),
  featherR: z.number().default(40),
  featherT: z.number().default(24),

  featherB: z.number().default(34),
  fScrimIni: z.number().default(24),
  fScrimFim: z.number().default(34),

  fCorte: z.number().default(37),
  fSulco: z.number().default(68),
  fEnxertos: z.number().default(90),
  enxertoPassoF: z.number().default(3),
  fFibra: z.number().default(110),
  fBaseAbre: z.number().default(139),
  fPico: z.number().default(164),
  fVao: z.number().default(201),

  troncoAneis: z.number().default(3),
  troncoAnelNovo: z.number().default(3),
  troncoGrossura: z.number().default(1.12),
  troncoGrossuraFinal: z.number().default(1.2),
  enxertos: z.number().default(8),
  fVoltaIni: z.number().default(30),

  bocaAbre: z.number().default(20),

  logCx0: z.number().default(232),
  logCx1: z.number().default(274),
  logCx2: z.number().default(298),
  logTopo: z.number().default(358),
  logBase: z.number().default(588),
  logW: z.number().default(54),
  logOpFim: z.number().default(0.35),
  logDentes: z.number().default(5),
  logMatriz: z.number().default(4),

  cunhas: z.number().default(9),
  cunhaPorRajada: z.number().default(3),
  cunhaStaggerF: z.number().default(3),
  cunhaRajadaF: z.number().default(9),
  cunhaQuedaF: z.number().default(10),
  cunhaRicoF: z.number().default(6),
  cunhaDeslizaF: z.number().default(14),
  cunhaD: z.number().default(17),
  cunhaH: z.number().default(10),

  cunhaEntraY: z.number().default(360),

  cunha2EntraY: z.number().default(400),

  cunhaSugaPassoF: z.number().default(1.4),
  cunhaCravaPassoF: z.number().default(2),

  cunhas2: z.number().default(10),
  cunha2Ini: z.number().default(150),
  cunha2PassoIni: z.number().default(8),
  cunha2PassoFim: z.number().default(2),
  cunha2VooF: z.number().default(12),

  copaAlcance: z.number().default(70),
  copaDensidade: z.number().default(34),
  copaN: z.number().default(3),
  copaOp: z.number().default(0.6),

  respiroF: z.number().default(46),

  corTronco: z.string().default(KIN.gold),
  corCunha: z.string().default(KIN.cyan),
  corFibra: z.string().default(KIN.green),
  corMorta: z.string().default(CONGELADO),
  corEscuro: z.string().default(KIN.bg),
});

export type OEnderecoDasContribuicoesProps = z.infer<typeof oEnderecoDasContribuicoesSchema>;
export const oEnderecoDasContribuicoesDefaults: OEnderecoDasContribuicoesProps =
  oEnderecoDasContribuicoesSchema.parse({});

const rnd = (i: number, seed = 5) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const Cunha: React.FC<{ d: string; cor: string; sw: number; op: number }> = ({ d, cor, sw, op }) => (
  <>
    <path d={d} fill="none" stroke="#07090E" strokeWidth={sw + 8} strokeOpacity={op * 0.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#07090E" strokeWidth={sw + 3.4} strokeOpacity={op * 0.72} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={cor} strokeWidth={sw} strokeOpacity={op} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

const Traco: React.FC<{ d: string; cor: string; sw: number; op: number; halo?: number }> = ({
  d,
  cor,
  sw,
  op,
  halo = 3,
}) => (
  <>
    <path d={d} fill="none" stroke={cor} strokeWidth={sw + halo} strokeOpacity={op * 0.2} strokeLinecap="round" />
    <path d={d} fill="none" stroke={cor} strokeWidth={sw} strokeOpacity={op} strokeLinecap="round" />
  </>
);

export const MotionOEnderecoDasContribuicoes: React.FC<OEnderecoDasContribuicoesProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 1.4, pulse: 0.05 });
  const impPico = useImpact(frame, fps, p.fPico, { shake: 5, pulse: 0.09 });

  const fade = Math.min(
    interpolate(frame, [0, p.fadeInF], [0, 1], { ...clamp, easing: OUT }),
    interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp),
  );

  const g = POSES.CALHA;
  const c = corpo(g);
  const GR = interpolate(frame, [p.fPico - 8, p.fPico], [p.troncoGrossura, p.troncoGrossuraFinal], {
    ...clamp,
    easing: OUT,
  });

  const logCxAt = (f: number) =>
    interpolate(f, [p.fVoltaIni, p.fCorte, p.fVao - 8, p.fVao], [p.logCx0, p.logCx1, p.logCx1, p.logCx2], {
      ...clamp,
      easing: OUT,
    });
  const logCx = logCxAt(frame);
  const logOp = interpolate(frame, [p.fVao - 8, p.fVao], [1, p.logOpFim], { ...clamp, easing: OUT });
  const logMeio = (p.logTopo + p.logBase) / 2;
  const logMeia = p.logW / 2;

  const volta = interpolate(frame, [p.fVoltaIni, p.fCorte], [0, 1], { ...clamp, easing: SUCK });
  const dyVolta = (1 - volta) * 34;
  const borraTronco = frame >= p.fVoltaIni && frame < p.fCorte - 1;

  const abre = interpolate(frame, [p.fScrimIni, p.fScrimFim], [0, 1], { ...clamp, easing: OUT });

  const flashSulco = frame === p.fSulco ? 1 : frame === p.fSulco + 1 ? 0.34 : 0;

  const nFib = Math.max(0, Math.round(p.enxertos));
  const fibras = Array.from({ length: nFib }, (_, i) => {
    const t = 0.14 + i * 0.08;
    const lado: -1 | 1 = i % 2 === 0 ? -1 : 1;
    const f = flanco(c, t, lado, GR);
    const at = p.fEnxertos + i * p.enxertoPassoF;
    const acende = interpolate(frame, [at - p.enxertoPassoF, at], [0.3, 1], { ...clamp, easing: OUT });
    return { i, x: f.x, y: f.y, acende, snap: bump(frame, at, 5) };
  });

  const tPulso = interpolate(frame, [p.fFibra - 12, p.fFibra], [0, 1], clamp);

  const respiroF = Math.max(8, Math.round(p.respiroF));
  const respiro: number[] = [];
  if (frame > p.fCorte) respiro.push(((frame - p.fCorte) % respiroF) / respiroF);
  if (frame > p.fCorte + respiroF / 2)
    respiro.push((((frame - p.fCorte - respiroF / 2) % respiroF) / respiroF));
  const pulsos =
    frame > p.fFibra - 14 && frame < p.fFibra + 5 ? [tPulso, ...respiro] : respiro;
  const brilho = interpolate(frame, [p.fCorte, p.fSulco, p.fFibra], [0.86, 0.92, 1], clamp);

  const abreBase = interpolate(frame, [p.fBaseAbre - 8, p.fBaseAbre], [0, 1], { ...clamp, easing: OUT });

  const nC = Math.max(0, Math.round(p.cunhas));
  const porRaj = Math.max(1, Math.round(p.cunhaPorRajada));

  const rumo = (dx: number, dy: number) => (Math.atan2(dy, dx) * 180) / Math.PI - 180;
  const cunhas = Array.from({ length: nC }, (_, i) => {
    const raj = Math.floor(i / porRaj);

    const nasce = p.impactFrame - p.cunhaQuedaF + raj * p.cunhaRajadaF + (i % porRaj) * p.cunhaStaggerF;
    const fRico = nasce + p.cunhaQuedaF;
    const fSolta = fRico + p.cunhaRicoF;
    const fPara = fSolta + p.cunhaDeslizaF;
    const fSuga = p.fBaseAbre + i * p.cunhaSugaPassoF;
    const fCrava = p.fPico - ((nC - 1) / 2) * p.cunhaCravaPassoF + i * p.cunhaCravaPassoF;

    const hitY = p.logTopo + 42 + rnd(i + 3, 6) * (p.logBase - p.logTopo - 84);
    const hitX = logCxAt(fRico) + logMeia + 3;
    const entraX = hitX + 26 + rnd(i, 3) * 26;
    const bateX = hitX + 16 + rnd(i + 11, 7) * 10;
    const bateY = hitY + 30 + rnd(i + 23, 2) * 14;

    const pilhaX = 236 + ((i * 31) % 74) + rnd(i + 5, 9) * 10;
    const pilhaY = 908 + ((i * 17) % 50) + rnd(i + 17, 4) * 12;
    const restAng = -74 + rnd(i + 29, 1) * 148;

    const lado: -1 | 1 = 1;
    const t = 0.06 + (i / Math.max(1, nC - 1)) * 0.26;
    const fl = flanco(c, t, lado, GR);
    const cravaX = g.cx + fl.x;
    const cravaY = g.base + fl.y;

    let x = entraX;
    let y = p.cunhaEntraY;
    let ang = restAng;
    let op = 0;
    let esc = 1;
    let borra = false;

    if (frame >= nasce && frame < fRico) {
      const u = interpolate(frame, [nasce, fRico], [0, 1], { ...clamp, easing: SUCK });
      x = entraX + (hitX - entraX) * u;
      y = p.cunhaEntraY + (hitY - p.cunhaEntraY) * u;
      ang = rumo(hitX - entraX, hitY - p.cunhaEntraY);

      op = interpolate(frame, [nasce, nasce + 3], [0, 1], clamp);
      borra = u > 0.3;
    } else if (frame >= fRico && frame < fSolta) {
      const u = interpolate(frame, [fRico, fSolta], [0, 1], { ...clamp, easing: SNAP });
      x = hitX + (bateX - hitX) * u;
      y = hitY + (bateY - hitY) * u;
      ang = rumo(bateX - hitX, bateY - hitY);
      op = 1;
      esc = 1 + 0.16 * bump(frame, fRico, p.cunhaRicoF);
    } else if (frame >= fSolta && frame < fPara) {
      const u = interpolate(frame, [fSolta, fPara], [0, 1], { ...clamp, easing: OUT });
      x = bateX + (pilhaX - bateX) * u;
      y = bateY + (pilhaY - bateY) * u;

      ang = rumo(pilhaX - bateX, pilhaY - bateY) * (1 - Math.max(0, (u - 0.5) / 0.5)) +
        restAng * Math.max(0, (u - 0.5) / 0.5);
      op = 1;
      borra = u < 0.42;
    } else if (frame >= fPara && frame < fSuga) {

      const sw1 = Math.sin((frame + i * 7) / 13);
      x = pilhaX + sw1 * 0.9;
      y = pilhaY + Math.sin((frame + i * 11) / 17) * 1.2;
      ang = restAng + sw1 * 1.7;
      op = 1;
    } else if (frame >= fSuga && frame < fCrava) {

      const u = interpolate(frame, [fSuga, fCrava], [0, 1], { ...clamp, easing: SUCK });
      const chaoX = cravaX + lado * 30;
      const chaoY = 972;
      if (u < 0.58) {
        const v = u / 0.58;
        x = pilhaX + (chaoX - pilhaX) * v;
        y = pilhaY + (chaoY - pilhaY) * v;
        ang = rumo(chaoX - pilhaX, chaoY - pilhaY);
      } else {
        const v = (u - 0.58) / 0.42;
        x = chaoX + (cravaX - chaoX) * v;
        y = chaoY + (cravaY - chaoY) * v;
        ang = rumo(cravaX - chaoX, cravaY - chaoY);
      }
      op = 1;
      borra = u > 0.25;
      esc = 1;
    }

    const soldado = interpolate(frame, [fCrava, fCrava + 7], [0, 1], { ...clamp, easing: OUT });
    const flash = frame === Math.round(fCrava) ? 1 : frame === Math.round(fCrava) + 1 ? 0.4 : 0;
    return {
      i, x, y, ang, op, esc, borra, soldado, flash,
      cravaX, cravaY, cravaBX: fl.x, cravaBY: fl.y,
      viva: frame >= nasce && frame < fCrava,
    };
  });

  const nC2 = Math.max(0, Math.round(p.cunhas2));
  const nasce2: number[] = [];
  {
    let t = p.cunha2Ini;
    for (let j = 0; j < nC2; j++) {
      nasce2.push(t);
      t += p.cunha2PassoIni + ((p.cunha2PassoFim - p.cunha2PassoIni) * j) / Math.max(1, nC2 - 1);
    }
  }
  const copaCy = g.base - c.L - p.copaAlcance * 0.3;
  const cunhas2 = nasce2.map((nasce, j) => {
    const chega = nasce + p.cunha2VooF;
    const ang0 = rnd(j + 71, 6) * Math.PI * 2;
    const rad = Math.sqrt(rnd(j + 131, 6)) * 0.84;
    const alvoX = g.cx + Math.cos(ang0) * p.copaAlcance * rad;
    const alvoY = copaCy + Math.sin(ang0) * p.copaAlcance * 0.52 * rad;

    const entraX = Math.max(126, Math.min(300, alvoX + (rnd(j + 41, 8) - 0.5) * 64));
    if (frame < nasce || frame > chega + 3) return null;
    const u = interpolate(frame, [nasce, chega], [0, 1], { ...clamp, easing: SUCK });
    return {
      j,
      x: entraX + (alvoX - entraX) * u,
      y: p.cunha2EntraY + (alvoY - p.cunha2EntraY) * u,
      op: interpolate(u, [0, 0.12, 0.74, 1], [0, 1, 0.9, 0], clamp),
      esc: 1 - 0.45 * u,
      borra: u > 0.3 && u < 0.95,
      flash: frame === Math.round(chega) ? 0.8 : 0,
    };
  });
  const copaP = interpolate(frame, [p.fPico + 4, p.cunha2Ini + 56], [0, 1], { ...clamp, easing: OUT });

  const anelNovo = interpolate(frame, [p.fPico - 5, p.fPico], [0, 1], { ...clamp, easing: OUT });
  const flashPico = frame === p.fPico ? 1 : frame === p.fPico + 1 ? 0.45 : frame === p.fPico + 2 ? 0.16 : 0;
  const faixaY = g.base - (p.troncoAnelNovo + 1) * c.passo;

  const ricoX = g.cx + (c.W * GR) / 2;

  const shX = imp.shakeX + impPico.shakeX;
  const shY = imp.shakeY + impPico.shakeY;

  if (fade <= 0.004) return null;

  const cunhaD = (d: number, h: number) =>
    `M ${d} ${-h} L ${-d * 0.55} 0 L ${d} ${h}`;

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0 }}>
        <ScrimBox
          x={p.scrimX}
          y={p.scrimY}
          w={p.scrimW}
          h={p.scrimH}
          fadeL={p.featherL}
          fadeR={p.featherR}
          fadeT={p.featherT}
          fadeB={p.featherB}
          op={p.scrimOp * fade * abre}
        />

        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <ArvoreDefs id="oed" />
          <defs>
            <clipPath id="oed-zona">
              <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
            </clipPath>
            <filter id="oed-mb" x="-60%" y="-160%" width="220%" height="420%">
              <feGaussianBlur stdDeviation="1.1 5.2" />
            </filter>
            <radialGradient id="oed-flash">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="55%" stopColor={p.corTronco} stopOpacity="0.36" />
              <stop offset="100%" stopColor={p.corTronco} stopOpacity="0" />
            </radialGradient>
          </defs>

          <g clipPath="url(#oed-zona)" opacity={fade}>
            <g transform={`translate(${shX.toFixed(2)} ${shY.toFixed(2)})`}>
              <g opacity={logOp}>
                <rect
                  x={logCx - logMeia}
                  y={p.logTopo}
                  width={p.logW}
                  height={p.logBase - p.logTopo}
                  rx={5}
                  fill={p.corEscuro}
                  fillOpacity={0.93}
                />
                <g transform={berco(g)}>
                  {([-1, 1] as const).map((lado) => (
                    <Ramo
                      key={`lg${lado}`}
                      c={c}
                      de={{ x: logCx - g.cx + lado * logMeia, y: p.logBase - g.base }}
                      para={{ x: logCx - g.cx + lado * logMeia, y: p.logTopo - g.base }}
                      p={1}
                      estado="congelado"
                      arco={0}
                      sw={4.4}
                      op={1}
                    />
                  ))}
                </g>
                <Traco
                  d={Array.from({ length: Math.max(2, Math.round(p.logDentes)) + 1 }, (_, k) => {
                    const n = Math.max(2, Math.round(p.logDentes));
                    const x = logCx - logMeia + (k * p.logW) / n;
                    const y = p.logTopo + (k % 2 === 0 ? 0 : -9);
                    return `${k === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                  }).join(" ")}
                  cor={p.corMorta}
                  sw={4}
                  op={0.92}
                  halo={3}
                />
                {Array.from({ length: Math.max(0, Math.round(p.logMatriz)) }, (_, k) => {
                  const n = Math.max(1, Math.round(p.logMatriz));
                  const y = p.logTopo + 34 + (k * (p.logBase - p.logTopo - 62)) / Math.max(1, n - 1);
                  return (
                    <line
                      key={`mz${k}`}
                      x1={logCx - logMeia + 11}
                      y1={y}
                      x2={logCx + logMeia - 11}
                      y2={y}
                      stroke={p.corMorta}
                      strokeWidth={3}
                      strokeOpacity={0.34}
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>

              <g
                transform={`${berco(g)} translate(0 ${dyVolta.toFixed(2)})`}
                opacity={volta}
                filter={borraTronco ? "url(#oed-mb)" : undefined}
              >
                <Tronco
                  c={c}
                  p={1}
                  aneis={p.troncoAneis}
                  grossura={GR}
                  pulsos={pulsos}
                  sulco={1}
                  brilho={brilho}
                  cor={p.corTronco}
                />

                {anelNovo > 0.004 && (
                  <Anel
                    c={c}
                    i={p.troncoAnelNovo}
                    p={anelNovo}
                    cor={p.corTronco}
                    grossura={GR}
                    op={0.95}
                  />
                )}

                {flashSulco > 0.01 && (
                  <circle
                    cx={0}
                    cy={-c.passo * 0.45}
                    r={c.W * GR * 0.3 + 7}
                    fill="none"
                    stroke={p.corTronco}
                    strokeWidth={7}
                    strokeOpacity={0.78 * flashSulco}
                  />
                )}

                {fibras.map((f) => (
                  <Enxerto
                    key={`fib${f.i}`}
                    c={c}
                    x={f.x}
                    y={f.y}
                    p={1}
                    soldado={1}
                    cor={p.corFibra}
                    op={(0.3 + 0.62 * f.acende) * volta}
                    glow="url(#oed-glow)"
                  />
                ))}

                {abreBase > 0.004 &&
                  ([-1, 1] as const).map((lado) => {
                    const b = flanco(c, 0.02, lado, GR);
                    const abre = p.bocaAbre * abreBase;
                    return (
                      <Traco
                        key={`bo${lado}`}
                        d={`M ${b.x.toFixed(1)} ${(-4).toFixed(1)} Q ${(b.x + lado * abre * 0.7).toFixed(1)} ${(-abre * 0.5).toFixed(1)} ${(b.x + lado * abre).toFixed(1)} ${(-abre * 1.5).toFixed(1)}`}
                        cor={p.corTronco}
                        sw={3.4}
                        op={0.86 * abreBase}
                        halo={3}
                      />
                    );
                  })}

                {cunhas.map((k) =>
                  k.soldado <= 0.004 ? null : (
                    <Enxerto
                      key={`cr${k.i}`}
                      c={c}
                      x={k.cravaBX}
                      y={k.cravaBY}
                      p={1}
                      soldado={k.soldado}
                      cor={p.corCunha}
                      op={0.5 + 0.5 * (1 - k.soldado)}
                      glow="url(#oed-glow)"
                    />
                  ),
                )}

                {copaP > 0.004 && (
                  <Copa
                    c={c}
                    p={copaP}
                    alcance={p.copaAlcance}
                    n={p.copaN}
                    incontavel
                    densidade={p.copaDensidade}
                    seed={13}
                    cor={p.corTronco}
                    op={p.copaOp * copaP}
                  />
                )}
              </g>

              {cunhas.map((k) =>
                !k.viva || k.op <= 0.01 ? null : (
                  <g
                    key={`cu${k.i}`}
                    transform={`translate(${k.x.toFixed(1)} ${k.y.toFixed(1)}) rotate(${k.ang.toFixed(1)}) scale(${k.esc.toFixed(3)})`}
                    filter={k.borra ? "url(#oed-mb)" : undefined}
                  >
                    <Cunha d={cunhaD(p.cunhaD, p.cunhaH)} cor={p.corCunha} sw={4} op={0.96 * k.op} />
                  </g>
                ),
              )}

              {cunhas.map((k) =>
                k.flash <= 0.01 ? null : (
                  <circle
                    key={`fl${k.i}`}
                    cx={k.cravaX}
                    cy={k.cravaY}
                    r={19}
                    fill="#FFFFFF"
                    fillOpacity={0.62 * k.flash}
                  />
                ),
              )}

              {cunhas2.map((k) =>
                !k || k.op <= 0.01 ? null : (
                  <g key={`c2${k.j}`}>
                    <g
                      transform={`translate(${k.x.toFixed(1)} ${k.y.toFixed(1)}) rotate(96) scale(${k.esc.toFixed(3)})`}
                      filter={k.borra ? "url(#oed-mb)" : undefined}
                    >
                      <Cunha d={cunhaD(p.cunhaD * 0.8, p.cunhaH * 0.8)} cor={p.corCunha} sw={3.4} op={0.9 * k.op} />
                    </g>
                    {k.flash > 0.01 && (
                      <circle cx={k.x} cy={k.y} r={12} fill="#FFFFFF" fillOpacity={0.5 * k.flash} />
                    )}
                  </g>
                ),
              )}

              {flashPico > 0.01 && (
                <>
                  <ellipse
                    cx={g.cx}
                    cy={faixaY}
                    rx={80}
                    ry={70}
                    fill="url(#oed-flash)"
                    opacity={0.85 * flashPico}
                  />
                  <rect
                    x={g.cx - (c.W * GR) / 2 - 4}
                    y={faixaY - 4}
                    width={c.W * GR + 8}
                    height={8}
                    rx={4}
                    fill="#FFFFFF"
                    fillOpacity={0.88 * flashPico}
                  />
                </>
              )}
            </g>
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: p.zonaX,
            top: p.zonaY,
            width: p.zonaW,
            height: p.zonaH,
            overflow: "hidden",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: ricoX - p.zonaX - 1,
              top: faixaY - p.zonaY - 1,
              width: 2,
              height: 2,
              opacity: fade * (1 - interpolate(frame, [p.fPico + 3, p.fPico + 13], [0, 1], clamp)),
            }}
          >
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={p.fPico}
              colors={[p.corCunha, p.corTronco]}
              count={6}
              spread={34}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
