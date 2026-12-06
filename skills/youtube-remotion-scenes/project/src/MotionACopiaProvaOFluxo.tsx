import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  Anel, ArvoreDefs, Copa, Corpo, POSES, RAMO, Ramo, Tronco, berco, corpo, flanco, forquilha,
} from "./arvoreDoRepo";

export const aCopiaProvaOFluxoSchema = z.object({
  durF: z.number().default(91),

  transparent: z.boolean().default(true),

  fase: z.enum(["descola", "transborda", "circula"]).default("descola"),

  pose: z.enum(["ZONA", "FULL", "ZONA_CHEIA"]).default("ZONA"),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(0),

  fadeOutF: z.number().default(6),

  zonaX: z.number().default(1580),
  zonaY: z.number().default(40),
  zonaW: z.number().default(320),
  zonaH: z.number().default(440),

  aneis: z.number().default(4),
  grossura: z.number().default(1),

  grossuraFim: z.number().default(1),

  ramoT: z.number().default(0.515),
  ramoParaX: z.number().default(-119),
  ramoParaY: z.number().default(-206),

  fantasma1Rot: z.number().default(0.28),
  fantasma1T: z.number().default(0.435),
  fantasma2Rot: z.number().default(-0.3),
  fantasma2T: z.number().default(0.6),

  escuroOp: z.number().default(0.92),
  escuroHaloOp: z.number().default(0.5),
  escuroHaloStd: z.number().default(9),
  escuroMult: z.number().default(3.4),

  fTroncoIni: z.number().default(0),
  fRamo: z.number().default(12),
  durRamo: z.number().default(16),
  fCicatriz: z.number().default(35),
  durCicatriz: z.number().default(6),
  fFantasma: z.number().default(35),
  staggerFantasma: z.number().default(3),
  durFantasma: z.number().default(16),

  fBombeia: z.number().default(75),

  fSeiva: z.number().default(12),
  fTransborda: z.number().default(22),
  staggerAcende: z.number().default(3),
  fEngorda: z.number().default(30),

  giroAnel: z.number().default(0),

  fReparte: z.number().default(31),
  fFecha: z.number().default(52),
  fLoop: z.number().default(66),
  alcanceCopa: z.number().default(46),
  nCopa: z.number().default(4),

  aberturaCopa: z.number().default(3.0),
  seedCopa: z.number().default(7),

  copaIncontavel: z.boolean().default(false),
  copaDensidade: z.number().default(38),

  swRamoMul: z.number().default(1.45),

  nPulsos: z.number().default(3),
  periodoPulso: z.number().default(30),
  staggerPulso: z.number().default(6),

  corTronco: z.string().default(KIN.gold),
  corSeiva: z.string().default(KIN.cyan),
  corRetorno: z.string().default(KIN.green),
});

export type ACopiaProvaOFluxoProps = z.infer<typeof aCopiaProvaOFluxoSchema>;
export const aCopiaProvaOFluxoDefaults: ACopiaProvaOFluxoProps = aCopiaProvaOFluxoSchema.parse({});

type Pt = { x: number; y: number };
const gira = (v: Pt, a: number): Pt => ({
  x: v.x * Math.cos(a) - v.y * Math.sin(a),
  y: v.x * Math.sin(a) + v.y * Math.cos(a),
});

const curvaRamo = (de: Pt, para: Pt) => {
  const dx = para.x - de.x, dy = para.y - de.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = len * 0.12;
  const cx = (de.x + para.x) / 2 - (dy / len) * bend;
  const cy = (de.y + para.y) / 2 + (dx / len) * bend;
  return { d: `M ${de.x.toFixed(1)} ${de.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${para.x.toFixed(1)} ${para.y.toFixed(1)}`, len };
};

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

export const MotionACopiaProvaOFluxo: React.FC<ACopiaProvaOFluxoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const last = p.durF - 1;
  const cheio = p.fase === "circula";

  const fadeIn = p.fadeInF > 0 ? interpolate(frame, [0, p.fadeInF], [0, 1], clamp) : 1;
  const fadeOut = p.fadeOutF > 0 ? interpolate(frame, [last - p.fadeOutF, last], [1, 0], clamp) : 1;
  const fade = p.transparent ? fadeIn * fadeOut : 1;

  const imp = useImpact(frame, fps, p.impactFrame, { shake: cheio ? 2 : 2.6, pulse: 0.12, flashDur: 6 });
  const fecho = useImpact(frame, fps, cheio ? p.fFecha : 1e6, { shake: 4, pulse: 0.16, flashDur: 5 });
  const shakeX = imp.shakeX + fecho.shakeX;
  const shakeY = imp.shakeY + fecho.shakeY;
  const flash = Math.max(imp.flash, fecho.flash, bump(frame, p.impactFrame - 1, 2) * 0.5,
    cheio ? bump(frame, p.fFecha - 1, 2) * 0.62 : 0);

  const g = POSES[p.pose];
  const c: Corpo = corpo(g);
  const cEscuro: Corpo = { ...c, sw: c.sw * p.escuroMult };

  const pTronco = p.fase === "descola"
    ? interpolate(frame, [p.fTroncoIni, p.impactFrame], [0, 1], { ...clamp, easing: SUCK })
    : 1;

  const engordaP = p.fase === "transborda"
    ? spring({ frame: frame - p.fEngorda, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } })
    : cheio
      ? interpolate(frame, [p.fFecha - 8, p.fFecha], [0, 1], { ...clamp, easing: SNAP })
      : 0;
  const G = p.grossura + (p.grossuraFim - p.grossura) * Math.min(1.02, engordaP);

  const de0 = flanco(c, p.ramoT, -1, G);
  const para0: Pt = { x: p.ramoParaX, y: p.ramoParaY };
  const v0: Pt = { x: para0.x - de0.x, y: para0.y - de0.y };

  const solta = p.fase === "descola"
    ? interpolate(frame, [p.fCicatriz - 2, p.fCicatriz + p.durCicatriz], [0, 1], { ...clamp, easing: OUT })
    : 1;
  const nv0 = Math.hypot(v0.x, v0.y) || 1;
  const desl = (k: number): Pt => ({ x: (v0.x / nv0) * 18 * solta * k, y: (v0.y / nv0) * 18 * solta * k });
  const d0 = desl(1), dF = desl(0.5);
  const de1 = flanco(c, p.fantasma1T, -1, G);
  const de2 = flanco(c, p.fantasma2T, -1, G);
  const f1 = gira(v0, p.fantasma1Rot), f2 = gira(v0, p.fantasma2Rot);
  const para1: Pt = { x: de1.x + f1.x * RAMO.fantasmaEsc[0], y: de1.y + f1.y * RAMO.fantasmaEsc[0] };
  const para2: Pt = { x: de2.x + f2.x * RAMO.fantasmaEsc[1], y: de2.y + f2.y * RAMO.fantasmaEsc[1] };
  const mv = (q: Pt, d: Pt): Pt => ({ x: q.x + d.x, y: q.y + d.y });
  const ramos: { de: Pt; para: Pt; estado: "vivo" | "fantasma" }[] = [
    { de: mv(de0, d0), para: mv(para0, d0), estado: "vivo" },
    { de: mv(de1, dF), para: mv(para1, dF), estado: "fantasma" },
    { de: mv(de2, dF), para: mv(para2, dF), estado: "fantasma" },
  ];

  const pRamo = (i: number) => {
    if (p.fase !== "descola") return 1;
    if (i === 0) return interpolate(frame, [p.fRamo, p.fRamo + p.durRamo], [0, 1], { ...clamp, easing: SUCK });
    const at = p.fFantasma + (i - 1) * p.staggerFantasma;
    return interpolate(frame, [at, at + p.durFantasma], [0, 1], { ...clamp, easing: SUCK });
  };

  const velRamo = (i: number) => {
    const a = pRamo(i);
    const antes = i === 0
      ? interpolate(frame - 1, [p.fRamo, p.fRamo + p.durRamo], [0, 1], { ...clamp, easing: SUCK })
      : interpolate(frame - 1, [p.fFantasma + (i - 1) * p.staggerFantasma,
        p.fFantasma + (i - 1) * p.staggerFantasma + p.durFantasma], [0, 1], { ...clamp, easing: SUCK });
    return Math.max(0, a - antes);
  };

  const periodo = p.fase === "descola" && frame >= p.fBombeia ? p.periodoPulso / 2
    : cheio && frame >= p.fLoop ? p.periodoPulso * 0.62
      : p.periodoPulso;
  const inicioCorrente = p.fase === "transborda" ? p.fSeiva
    : p.fase === "descola" ? p.fTroncoIni : p.impactFrame;
  const pulsos: number[] = [];
  const velPulso = 1 / periodo;

  const passo = (c.L * p.staggerPulso) / Math.max(1, periodo);
  if (frame >= inicioCorrente) {
    for (let i = 0; i < Math.round(p.nPulsos); i++) {
      const t = (frame - inicioCorrente) / periodo - (i * p.staggerPulso) / periodo;
      if (t < 0) continue;
      if (p.fase === "transborda" && i > 0 && frame < p.fTransborda) continue;
      pulsos.push((t % 1) * pTronco);
    }
  }

  const bomba = p.fase === "descola"
    ? interpolate(frame, [p.fBombeia - 6, p.fBombeia], [0, 1], { ...clamp, easing: OUT }) : 1;
  const colunaW = c.W * G * 0.13 * (1 + 0.08 * bomba);
  const colunaOp = (frame >= inicioCorrente ? 0.2 : 0) * (0.6 + 0.4 * bomba);

  const cicatriz = p.fase === "descola"
    ? interpolate(frame, [p.fCicatriz, p.fCicatriz + p.durCicatriz], [0, 1], { ...clamp, easing: OUT })
    : 1;

  const transbordo = p.fase === "transborda" ? bump(frame, p.fTransborda - 2, 14) : 0;
  const acende = (i: number) => {
    if (p.fase === "transborda") {
      const at = p.fTransborda + 2 + i * p.staggerAcende;
      return interpolate(frame, [at, at + 8], [0, 1], { ...clamp, easing: OUT });
    }
    if (cheio) return interpolate(frame, [p.fReparte + i, p.fReparte + i + 8], [0, 1], { ...clamp, easing: OUT });
    return 0;
  };

  const copaP = cheio ? interpolate(frame, [p.fReparte - 10, p.fReparte + 12], [0, 1], { ...clamp, easing: OUT }) : 0;
  const reparte = cheio ? interpolate(frame, [p.fReparte, p.fReparte + 10], [0, 1], { ...clamp, easing: OUT }) : 0;
  const retorno = cheio ? interpolate(frame, [p.fFecha - 6, p.fFecha + 14], [0, 1], { ...clamp, easing: OUT }) : 0;

  const corre = (frame * 2.4) % 40;

  const fk = forquilha(c);
  const meiaW = (c.W * G) / 2;

  const recX = p.zonaW > 0 ? p.zonaX : 0;
  const recY = p.zonaW > 0 ? p.zonaY : 0;
  const recW = p.zonaW > 0 ? p.zonaW : 1920;
  const recH = p.zonaW > 0 ? p.zonaH : 1080;

  const glow = "url(#cpf-glow)";
  const halo = "url(#cpf-halo)";

  const chao = (mult: number, op: number, filtro?: string) =>
    p.escuroOp <= 0.004 ? null : (
      <g filter={filtro} opacity={op * p.escuroOp * fade}>
        <g mask="url(#cpf-ext)">
          <Tronco c={c} p={1} aneis={0} pulsos={[]} sulco={0} grossura={G * (1 + 0.04 * mult)}
                  silhueta corSilhueta={KIN.bg} raiz={false} />
        </g>
        {ramos.map((r, i) => pRamo(i) <= 0.004 ? null : (
          <Ramo key={i} c={c} de={r.de} para={r.para} p={pRamo(i)} cor={KIN.bg}
                sw={RAMO.sw * Math.sqrt(c.esc) * p.escuroMult * (1 + (mult - 1) * 0.55)}
                op={r.estado === "fantasma" ? 0.45 : 1} />
        ))}
        {cheio && copaP > 0.004 && (
          <Copa c={c} p={copaP} alcance={p.alcanceCopa} n={p.nCopa} seed={p.seedCopa}
                abertura={p.aberturaCopa} incontavel={p.copaIncontavel} densidade={p.copaDensidade}
                cor={KIN.bg} sw={RAMO.sw * Math.sqrt(c.esc) * p.escuroMult * mult} op={1} />
        )}
      </g>
    );

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <ArvoreDefs id="cpf" />
        <defs>
          <filter id="cpf-halo" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={p.escuroHaloStd} />
          </filter>
          <filter id="cpf-frente" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <mask id="cpf-ext" maskUnits="userSpaceOnUse"
                x={-c.W * 3} y={-c.L - 80} width={c.W * 6} height={c.L + 160}>
            <rect x={-c.W * 3} y={-c.L * pTronco} width={c.W * 6} height={c.L * pTronco + 40}
                  fill="#FFFFFF" filter="url(#cpf-frente)" />
          </mask>
          <mask id="cpf-miolo" maskUnits="userSpaceOnUse"
                x={-c.W} y={-c.L - 40} width={c.W * 2} height={c.L + 80}>
            <rect x={-c.W} y={-c.L * pTronco} width={c.W * 2} height={c.L * pTronco}
                  fill="#FFFFFF" filter="url(#cpf-frente)" />
          </mask>
          {p.zonaW > 0 && (
            <>
              <filter id="cpf-suave" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation={3.5} />
              </filter>
              <mask id="cpf-zona" maskUnits="userSpaceOnUse"
                    x={p.zonaX - 40} y={p.zonaY - 40} width={p.zonaW + 80} height={p.zonaH + 80}>
                <rect x={p.zonaX + 8} y={p.zonaY + 8} width={p.zonaW - 16} height={p.zonaH - 16}
                      fill="#FFFFFF" filter="url(#cpf-suave)" />
              </mask>
            </>
          )}
          <radialGradient id="cpf-flash">
            <stop offset="0%" stopColor={p.corTronco} stopOpacity="0.55" />
            <stop offset="60%" stopColor={p.corTronco} stopOpacity="0.14" />
            <stop offset="100%" stopColor={p.corTronco} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g mask={p.zonaW > 0 ? "url(#cpf-zona)" : undefined}>
         <g transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
          <g transform={berco(g)}>
            {chao(1.9, p.escuroHaloOp, halo)}
            {chao(1, 1)}

            <g opacity={fade} transform={`scale(${(1 + imp.pulse * 0.5 + fecho.pulse * 0.5).toFixed(4)})`}>
              {colunaOp > 0.004 && (
                <g mask="url(#cpf-miolo)">
                  <line x1={0} y1={0} x2={0} y2={-c.L * pTronco} stroke={p.corSeiva}
                        strokeWidth={colunaW} strokeOpacity={colunaOp} strokeLinecap="round" />
                </g>
              )}

              {cheio && copaP > 0.004 && (
                <>
                  <Copa c={c} p={copaP} alcance={p.alcanceCopa} n={p.nCopa} seed={p.seedCopa}
                        abertura={p.aberturaCopa} incontavel={p.copaIncontavel}
                        densidade={p.copaDensidade} cor={p.corTronco} op={0.95} />
                  {reparte > 0.02 && (
                    <Copa c={c} p={1} alcance={p.alcanceCopa} n={0} seed={p.seedCopa + 3}
                          abertura={p.aberturaCopa} incontavel={p.copaIncontavel}
                          densidade={p.copaDensidade} cor={p.corSeiva} op={0.9 * reparte} />
                  )}
                </>
              )}

              <Tronco c={c} p={pTronco} aneis={0} grossura={G} pulsos={[]} sulco={0}
                      cor={p.corTronco} brilho={1} raiz />

              {Array.from({ length: Math.max(0, Math.round(p.aneis)) }, (_, i) => {
                const y = -(i + 1) * c.passo;
                const sx = p.giroAnel <= 0 ? 1
                  : 0.84 + 0.16 * Math.cos((frame * p.giroAnel) / 10 + i * 1.1);
                const vis = pTronco > (i + 1) * c.passo / c.L ? 1 : 0;
                return vis === 0 ? null : (
                  <g key={i} transform={`translate(0 ${y.toFixed(1)}) scale(${sx.toFixed(3)} 1) translate(0 ${(-y).toFixed(1)})`}>
                    <Anel c={c} i={i} p={1} cor={p.corTronco} grossura={G} />
                  </g>
                );
              })}

              <g mask="url(#cpf-miolo)">
              {pulsos.map((t, i) => {
                const y = -c.L * t;

                const rast = Math.min(passo * 0.35, c.L * velPulso * 12);
                const cor1 = Math.min(c.L * 0.05, passo * 0.15);
                const nuc = Math.min(c.L * 0.034, passo * 0.1);
                return (
                  <g key={`pu${i}`}>
                    <line x1={0} y1={y + rast} x2={0} y2={y} stroke={p.corSeiva}
                          strokeWidth={c.W * G * 0.12} strokeOpacity={0.24} strokeLinecap="round" />
                    <line x1={0} y1={y + cor1} x2={0} y2={y - cor1 * 0.9} stroke={p.corSeiva}
                          strokeWidth={c.W * G * 0.18} strokeOpacity={0.24} strokeLinecap="round" />
                    <line x1={0} y1={y + nuc} x2={0} y2={y - nuc * 0.88} stroke={p.corSeiva}
                          strokeWidth={Math.max(3, c.W * G * 0.09)} strokeOpacity={0.97} strokeLinecap="round" />
                  </g>
                );
              })}
              </g>

              {ramos.map((r, i) => {
                const pr = pRamo(i);
                if (pr <= 0.004) return null;
                const v = velRamo(i);
                const ac = acende(i);
                return (
                  <g key={`ra${i}`}>
                    {v > 0.012 && [0.5, 1].map((k) => (
                      <Ramo key={k} c={c} de={r.de} para={r.para} p={Math.max(0, pr - v * k * 1.6)}
                            estado={r.estado} cor={p.corTronco} op={0.2 * (1 - k * 0.4)} />
                    ))}
                    <Ramo c={c} de={r.de} para={r.para} p={pr} estado={r.estado}
                          sw={RAMO.sw * Math.sqrt(c.esc) * p.swRamoMul}
                          leva={i === 0} pulso={cheio && reparte > 0.02 ? (frame % 24) / 24 : -1}
                          glow={glow} />
                    {ac > 0.01 && (
                      <Ramo c={c} de={r.de} para={r.para} p={pr} estado={r.estado}
                            sw={RAMO.sw * Math.sqrt(c.esc) * p.swRamoMul}
                            cor={p.corSeiva} op={ac * 0.85} glow={glow} />
                    )}
                    {cheio && reparte > 0.02 && (
                      <path d={curvaRamo(r.de, r.para).d} fill="none" stroke={p.corRetorno}
                            strokeWidth={Math.max(2, c.sw * 0.5)} strokeOpacity={0.9 * reparte}
                            strokeLinecap="round" strokeDasharray="10 30" strokeDashoffset={corre}
                            filter={glow} />
                    )}
                  </g>
                );
              })}

              {cicatriz > 0.01 && (
                <g opacity={cicatriz}>
                  <path d={`M ${(de0.x + 3).toFixed(1)} ${(de0.y - 13).toFixed(1)} Q ${(de0.x - 5).toFixed(1)} ${de0.y.toFixed(1)} ${(de0.x + 3).toFixed(1)} ${(de0.y + 13).toFixed(1)}`}
                        fill="none" stroke={p.corTronco} strokeWidth={c.sw * 1.25}
                        strokeOpacity={0.95} strokeLinecap="round" />
                  <circle cx={de0.x + 1} cy={de0.y} r={Math.max(5, 7 * c.esc)} fill={p.corTronco}
                          fillOpacity={0.16 + 0.22 * cicatriz} />
                </g>
              )}

              {transbordo > 0.01 && (
                <g opacity={transbordo}>
                  <ellipse cx={0} cy={fk.y - meiaW * 0.16} rx={meiaW * 1.15} ry={meiaW * 0.5}
                           fill="none" stroke={p.corSeiva} strokeWidth={c.sw * 1.1} strokeOpacity={0.9} />
                  <ellipse cx={0} cy={fk.y - meiaW * 0.16} rx={meiaW * 1.7} ry={meiaW * 0.78}
                           fill="none" stroke={p.corSeiva} strokeWidth={c.sw * 0.7} strokeOpacity={0.4} />
                  <ellipse cx={0} cy={fk.y - meiaW * 0.1} rx={meiaW * 0.72} ry={meiaW * 0.3}
                           fill={p.corSeiva} fillOpacity={0.5} />
                  {([-1, 1] as const).map((lado) => (
                    <path key={lado}
                          d={`M ${(lado * meiaW * 0.9).toFixed(1)} ${fk.y.toFixed(1)} Q ${(lado * (meiaW + 10)).toFixed(1)} ${(fk.y + c.L * 0.14).toFixed(1)} ${(lado * meiaW * 0.94).toFixed(1)} ${(fk.y + c.L * 0.3 * transbordo).toFixed(1)}`}
                          fill="none" stroke={p.corSeiva} strokeWidth={c.sw * 0.9}
                          strokeOpacity={0.8} strokeLinecap="round" />
                  ))}
                </g>
              )}

              {retorno > 0.01 && ([-1, 1] as const).map((lado) => {

                const x0 = lado * (meiaW * 0.9 + 12), x1 = lado * (meiaW + 12);
                const d = `M ${x0.toFixed(1)} ${fk.y.toFixed(1)} Q ${(lado * (meiaW + 17)).toFixed(1)} ${(fk.y * 0.5).toFixed(1)} ${x1.toFixed(1)} ${(-c.passo * 0.4).toFixed(1)}`;
                const JAN = 0.34;

                const win = Math.min(1, (frame - p.fFecha) * 0.019);
                const dash = `${JAN} 99`;
                return (
                  <g key={lado}>
                    <path d={d} pathLength={1} strokeDasharray={dash} strokeDashoffset={-win}
                          fill="none" stroke={KIN.bg} strokeWidth={Math.max(5, c.sw * 1)}
                          strokeOpacity={0.35 * retorno} strokeLinecap="round" />
                    <path d={d} pathLength={1} strokeDasharray={dash} strokeDashoffset={-win}
                          fill="none" stroke={p.corRetorno} strokeWidth={Math.max(3.5, c.sw * 0.95)}
                          strokeOpacity={0.72 * retorno} strokeLinecap="round" />
                    {[0, 1].map((k) => {
                      const pos = win + 0.08 + k * 0.14;
                      if (pos >= 1) return null;
                      return (
                        <path key={k} d={d} pathLength={1} strokeDasharray="0.05 99"
                              strokeDashoffset={-pos} fill="none" stroke={p.corRetorno}
                              strokeWidth={Math.max(4, c.sw * 1.25)} strokeOpacity={0.95 * retorno}
                              strokeLinecap="round" />
                      );
                    })}
                  </g>
                );
              })}

              {flash > 0.01 && (
                <>
                  <ellipse cx={0} cy={-c.L * 0.5} rx={c.W * 1.5} ry={c.L * 0.62}
                           fill="url(#cpf-flash)" opacity={flash} />
                  <Tronco c={c} p={pTronco} aneis={0} grossura={G} pulsos={[]} sulco={0}
                          cor={p.corTronco} op={Math.min(1, flash * 1.6)} raiz={false} />
                </>
              )}
            </g>
          </g>
         </g>
        </g>
      </svg>

      <div style={{
        position: "absolute",
        left: recX, top: recY, width: recW, height: recH,
        overflow: "hidden", opacity: fade, pointerEvents: "none",
      }}>
        {p.fase === "descola" && frame >= p.fRamo + p.durRamo - 2 && frame < p.fRamo + p.durRamo + 22 && (
          <div style={{ position: "absolute", left: g.cx + para0.x + d0.x + shakeX - recX, top: g.base + para0.y + d0.y + shakeY - recY, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={p.fRamo + p.durRamo - 2}
                      colors={[p.corSeiva, p.corTronco]} count={7} spread={34} />
          </div>
        )}
        {cheio && frame >= p.fFecha && frame < p.fFecha + 20 && (
          <div style={{ position: "absolute", left: g.cx + shakeX - recX, top: g.base + fk.y + 40 + shakeY - recY, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={p.fFecha}
                      colors={[p.corRetorno, p.corSeiva]} count={9} spread={46} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
