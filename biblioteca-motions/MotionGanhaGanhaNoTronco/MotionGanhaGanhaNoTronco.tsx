import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  Anel,
  ArvoreDefs,
  type ArvoreGeo,
  type Corpo,
  POSES,
  Ramo,
  Sulco,
  Tronco,
  anelY,
  arvoreGeo,
  berco,
  corpo,
  flanco,
} from "./arvoreDoRepo";

export const ganhaGanhaNoTroncoSchema = z.object({

  durF: z.number().default(168),

  impactFrame: z.number().default(12),

  transparent: z.boolean().default(false),

  fadeOutF: z.number().default(0),
  fundo: z.string().default(KIN.bg),

  corComum: z.string().default(KIN.gold),

  corPessoal: z.string().default(KIN.cyan),

  ambienteOp: z.number().default(1),

  aneisTronco: z.number().default(3),

  aneisCorpo: z.number().default(3),

  grossuraTronco: z.number().default(1.12),

  grossuraDegrau: z.number().default(0.05),

  corpoEsqX: z.number().default(360),
  corpoDirX: z.number().default(1560),
  corpoW: z.number().default(190),
  corpoH: z.number().default(420),

  fioArco: z.number().default(-14),

  vooArco: z.number().default(-300),
  fioOp: z.number().default(0.42),

  anelSwTronco: z.number().default(5.6),
  anelSwCorpo: z.number().default(4.2),

  idaIni: z.array(z.number()).default([2, 70, 96]),
  idaFim: z.array(z.number()).default([12, 80, 110]),

  voltaEsqIni: z.array(z.number()).default([30, 84]),
  voltaEsqFim: z.array(z.number()).default([41, 94]),

  voltaDirIni: z.array(z.number()).default([45, 88]),
  voltaDirFim: z.array(z.number()).default([56, 98]),

  ramoAnel: z.number().default(3),
  ramoF0: z.number().default(136),
  ramoStagger: z.number().default(4),
  ramoDurF: z.number().default(12),

  ramoAlvoX: z.array(z.number()).default([-394, 457, -418, 338]),
  ramoAlvoY: z.array(z.number()).default([-527, -405, -353, -469]),

  ramoArco: z.number().default(88),

  respiraF: z.number().default(152),
  respiraAmp: z.number().default(0.02),

  shakePx: z.number().default(5),
  flashOp: z.number().default(0.55),
  ricoCount: z.number().default(12),
  ricoSpread: z.number().default(150),
});

export type GanhaGanhaNoTroncoProps = z.infer<typeof ganhaGanhaNoTroncoSchema>;
export const ganhaGanhaNoTroncoDefaults: GanhaGanhaNoTroncoProps =
  ganhaGanhaNoTroncoSchema.parse({});

const mix = (a: string, b: string, t: number) => {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a);
  const [r2, g2, b2] = p(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * Math.max(0, Math.min(1, t)));
  return `rgb(${c(r1, r2)},${c(g1, g2)},${c(b1, b2)})`;
};

const banco = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  let g = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  if (g > 90) g -= 180;
  if (g < -90) g += 180;
  return Math.max(-24, Math.min(24, g * 0.5));
};

type Pt = { x: number; y: number };

const curva = (de: Pt, para: Pt, bend: number) => {
  const dx = para.x - de.x;
  const dy = para.y - de.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = (de.x + para.x) / 2 - (dy / len) * bend;
  const cy = (de.y + para.y) / 2 + (dx / len) * bend;
  return (u: number): Pt => ({
    x: (1 - u) * (1 - u) * de.x + 2 * (1 - u) * u * cx + u * u * para.x,
    y: (1 - u) * (1 - u) * de.y + 2 * (1 - u) * u * cy + u * u * para.y,
  });
};

const contarAte = (fins: number[], f: number) => fins.filter((x) => f >= x).length;

const suave = (fins: number[], f: number) =>
  fins.reduce((a, x) => a + interpolate(f, [x, x + 6], [0, 1], clamp), 0);

const AnelEmVoo: React.FC<{
  c: Corpo; pt: Pt; s: number; rot: number; cor: string; op: number; sw: number; grossura: number;
}> = ({ c, pt, s, rot, cor, op, sw, grossura }) => (
  <g transform={`translate(${pt.x.toFixed(1)} ${(pt.y - anelY(c, 0)).toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`}>
    <Anel c={c} i={0} cor={cor} op={op} sw={sw} grossura={grossura} />
  </g>
);

export const MotionGanhaGanhaNoTronco: React.FC<GanhaGanhaNoTroncoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const gTr: ArvoreGeo = POSES.FULL;
  const cTr = corpo(gTr);
  const gEsq = arvoreGeo(p.corpoEsqX, gTr.base, p.corpoW, p.corpoH);
  const gDir = arvoreGeo(p.corpoDirX, gTr.base, p.corpoW, p.corpoH);
  const cEsq = corpo(gEsq);
  const cDir = corpo(gDir);
  const dxEsq = gEsq.cx - gTr.cx;
  const dxDir = gDir.cx - gTr.cx;

  const nTronco = p.aneisTronco + contarAte(p.idaFim, frame);
  const nEsq = p.aneisCorpo + contarAte(p.voltaEsqFim, frame);
  const nDir = p.aneisCorpo + contarAte(p.voltaDirFim, frame);
  const Gtr = p.grossuraTronco + p.grossuraDegrau * suave(p.idaFim, frame);
  const Gesq = 1 + p.grossuraDegrau * suave(p.voltaEsqFim, frame);
  const Gdir = 1 + p.grossuraDegrau * suave(p.voltaDirFim, frame);

  const slot = (c: Corpo, n: number) => anelY(c, n);
  const tDe = (c: Corpo, n: number) => Math.min(0.94, Math.max(0.04, -slot(c, n) / c.L));
  const pontaCorpo = (c: Corpo, n: number, G: number, lado: -1 | 1, dx: number): Pt => {
    const f = flanco(c, tDe(c, n), lado, G);
    return { x: f.x + dx, y: f.y };
  };
  const pontaTronco = (lado: -1 | 1, nS: number): Pt => {
    const y = slot(cTr, nS);
    return flanco(cTr, Math.min(0.94, -y / cTr.L), lado, Gtr);
  };
  const nTroncoS = p.aneisTronco + suave(p.idaFim, frame);
  const nEsqS = p.aneisCorpo + suave(p.voltaEsqFim, frame);
  const nDirS = p.aneisCorpo + suave(p.voltaDirFim, frame);

  const fioEsqDe = pontaCorpo(cEsq, nEsqS, Gesq, 1, dxEsq);
  const fioDirDe = pontaCorpo(cDir, nDirS, Gdir, -1, dxDir);
  const fioEsqPara = pontaTronco(-1, nTroncoS);
  const fioDirPara = pontaTronco(1, nTroncoS);

  type Voo = {
    de: Pt; para: Pt; bend: number; ini: number; fim: number;
    cDest: Corpo; gDest: number; c0: string; c1: string; lado: -1 | 1;
  };
  const voos: Voo[] = [];
  p.idaFim.forEach((fim, i) => {
    const ini = p.idaIni[i] ?? fim - 10;
    const idxTr = p.aneisTronco + i;
    const nE = p.aneisCorpo + contarAte(p.voltaEsqFim, ini);
    const nD = p.aneisCorpo + contarAte(p.voltaDirFim, ini);
    const gE = 1 + p.grossuraDegrau * contarAte(p.voltaEsqFim, ini);
    const gD = 1 + p.grossuraDegrau * contarAte(p.voltaDirFim, ini);
    voos.push({
      de: pontaCorpo(cEsq, nE, gE, 1, dxEsq), para: { x: 0, y: slot(cTr, idxTr) },
      bend: p.vooArco, ini, fim, cDest: cTr, gDest: Gtr, c0: p.corPessoal, c1: p.corComum, lado: -1,
    });
    voos.push({
      de: pontaCorpo(cDir, nD, gD, -1, dxDir), para: { x: 0, y: slot(cTr, idxTr) },
      bend: -p.vooArco, ini, fim, cDest: cTr, gDest: Gtr, c0: p.corPessoal, c1: p.corComum, lado: 1,
    });
  });
  const volta = (
    fins: number[], inis: number[], c: Corpo, dx: number, lado: -1 | 1, nIni: number,
  ) =>
    fins.forEach((fim, i) => {
      const ini = inis[i] ?? fim - 11;
      const nTr = p.aneisTronco + contarAte(p.idaFim, ini);
      const gT = p.grossuraTronco + p.grossuraDegrau * contarAte(p.idaFim, ini);
      const y = slot(cTr, nTr);
      const f = flanco(cTr, Math.min(0.94, -y / cTr.L), lado, gT);
      voos.push({
        de: { x: f.x, y: f.y }, para: { x: dx, y: slot(c, nIni + i) },

        bend: lado === -1 ? -p.vooArco : p.vooArco, ini, fim,
        cDest: c, gDest: lado === -1 ? Gesq : Gdir, c0: p.corComum, c1: p.corPessoal, lado,
      });
    });
  volta(p.voltaEsqFim, p.voltaEsqIni, cEsq, dxEsq, -1, p.aneisCorpo);
  volta(p.voltaDirFim, p.voltaDirIni, cDir, dxDir, 1, p.aneisCorpo);

  const emVoo = voos.filter((v) => frame >= v.ini - 1 && frame <= v.fim + 1);

  const pulsoDoFio = (lado: -1 | 1) => {
    const v = emVoo.find((x) => x.lado === lado);
    if (v) {
      const u = interpolate(frame, [v.ini, v.fim], [0, 1], { ...clamp, easing: SUCK });
      return v.cDest === cTr ? u : 1 - u;
    }

    return (((frame * 0.0075 + (lado === -1 ? 0.1 : 0.6)) % 1) + 1) % 1;
  };

  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shakePx, pulse: 0.1 });
  const flash1 = interpolate(frame - p.impactFrame, [-1, 0, 2], [0, p.flashOp, 0], clamp);

  const pisca = interpolate(frame - p.impactFrame, [-1, 0, 3, 9], [0, 0.95, 0.5, 0], clamp);

  const pulsos: number[] = [(((frame * 0.011 + 0.18) % 1) + 1) % 1];
  const descidas = [...p.voltaEsqIni, ...p.voltaDirIni];
  descidas.forEach((f0, i) => {
    const fimD = [...p.voltaEsqFim, ...p.voltaDirFim][i] ?? f0 + 11;
    if (frame >= f0 - 6 && frame <= fimD) {
      pulsos.push(interpolate(frame, [f0 - 6, fimD], [0.86, 0.06], { ...clamp, easing: SUCK }));
    }
  });

  const pilha = (c: Corpo, n: number, n0: number, fins: number[], cor: string, sw: number, G: number) =>
    Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => {
      const nasceEm = i >= n0 ? (fins[i - n0] ?? 0) : -99;
      const op = 0.9 * interpolate(frame, [nasceEm, nasceEm + 4], [0, 1], clamp);
      return op <= 0.01 ? null : (
        <Anel key={`a${i}`} c={c} i={i} cor={cor} grossura={G} op={op} sw={sw} />
      );
    });

  const tRamo = Math.min(0.94, -anelY(cTr, p.ramoAnel) / cTr.L);
  const ramos = p.ramoAlvoX.map((ax, i) => {
    const f0 = p.ramoF0 + i * p.ramoStagger;
    const cresce = interpolate(frame, [f0, f0 + p.ramoDurF], [0, 1], { ...clamp, easing: SNAP });
    const lado: -1 | 1 = ax < 0 ? -1 : 1;
    const de = flanco(cTr, tRamo, lado, Gtr);
    const para = { x: ax, y: p.ramoAlvoY[i] ?? -500 };

    const dxR = para.x - de.x;
    const dyR = para.y - de.y;
    const arco = -lado * p.ramoArco * (Math.abs(dxR) / (Math.hypot(dxR, dyR) || 1));
    return { cresce, lado, de, para, arco };
  });

  const resp =
    1 +
    p.respiraAmp *
      interpolate(frame, [p.respiraF, p.respiraF + 8, p.durF - 1], [0, 1, 0.35], clamp);

  const T = `translate(960 540) scale(${(resp * (1 + imp.pulse)).toFixed(4)}) translate(-960 -540) translate(${imp.shakeX.toFixed(2)} ${imp.shakeY.toFixed(2)})`;

  const pctX = (x: number) => (((gTr.cx + x) / 1920) * 100).toFixed(1);
  const pctY = (y: number) => (((gTr.base + y) / 1080) * 100).toFixed(1);
  const alvoImpacto = slot(cTr, p.aneisTronco);

  return (
    <AbsoluteFill style={{ backgroundColor: p.fundo }}>
      <AbsoluteFill
        style={{
          opacity: p.ambienteOp,
          background:
            `radial-gradient(62% 26% at 50% 86%, ${p.corComum}3A, transparent 76%),` +
            `radial-gradient(26% 42% at 50% 54%, ${p.corComum}14, transparent 72%),` +
            `radial-gradient(17% 13% at ${(p.corpoEsqX / 1920) * 100}% 84%, ${p.corPessoal}34, transparent 76%),` +
            `radial-gradient(17% 13% at ${(p.corpoDirX / 1920) * 100}% 84%, ${p.corPessoal}34, transparent 76%)`,
        }}
      />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <ArvoreDefs id="gg" />
        <defs>
          <linearGradient id="gg-chao" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={p.corComum} stopOpacity="0" />
            <stop offset="0.3" stopColor={p.corComum} stopOpacity="0.34" />
            <stop offset="0.7" stopColor={p.corComum} stopOpacity="0.34" />
            <stop offset="1" stopColor={p.corComum} stopOpacity="0" />
          </linearGradient>
        </defs>

        <g transform={T}>
          <rect x={170} y={gTr.base - 1} width={1580} height={2.6} fill="url(#gg-chao)" />

          <g transform={berco(gTr)}>
            <Ramo
              c={cTr} de={fioEsqDe} para={fioEsqPara} p={1} arco={p.fioArco}
              cor={p.corPessoal} sw={Math.max(2.4, cTr.sw * 0.5)} op={p.fioOp}
              pulso={pulsoDoFio(-1)}
            />
            <Ramo
              c={cTr} de={fioDirDe} para={fioDirPara} p={1} arco={-p.fioArco}
              cor={p.corPessoal} sw={Math.max(2.4, cTr.sw * 0.5)} op={p.fioOp} pulso={pulsoDoFio(1)}
            />

            <g transform={`translate(${dxEsq} 0)`}>
              <Tronco c={cEsq} p={1} aneis={0} grossura={Gesq} cor={p.corPessoal} sulco={0} />
              {pilha(cEsq, nEsq, p.aneisCorpo, p.voltaEsqFim, p.corPessoal, p.anelSwCorpo, Gesq)}
            </g>
            <g transform={`translate(${dxDir} 0)`}>
              <Tronco c={cDir} p={1} aneis={0} grossura={Gdir} cor={p.corPessoal} sulco={0} />
              {pilha(cDir, nDir, p.aneisCorpo, p.voltaDirFim, p.corPessoal, p.anelSwCorpo, Gdir)}
            </g>

            <Tronco
              c={cTr} p={1} aneis={0} grossura={Gtr} pulsos={pulsos}
              sulco={1} cor={p.corComum}
            />
            {pilha(cTr, nTronco, p.aneisTronco, p.idaFim, p.corComum, p.anelSwTronco, Gtr)}
            {pisca > 0.01 && (
              <Sulco c={cTr} p={1} cor={p.corPessoal} grossura={Gtr} op={pisca} />
            )}

            {ramos.map((r, i) =>
              r.cresce <= 0.002 ? null : (
                <Ramo
                  key={`ra${i}`} c={cTr} de={r.de} para={r.para} p={r.cresce}
                  arco={r.arco} cor={p.corComum}
                  sw={Math.max(2.8, cTr.sw * 0.72)} op={0.94}
                  glow="url(#gg-glow)"
                />
              ),
            )}

            {emVoo.map((v, i) => {

              const u = interpolate(frame, [v.ini, v.fim], [0, 1], { ...clamp, easing: SUCK });
              const ut = interpolate(frame, [v.ini, v.fim], [0, 1], clamp);
              const q = curva(v.de, v.para, v.bend);
              const pt = q(u);

              const rot =
                banco(q(Math.max(0, u - 0.05)), q(Math.min(1, u + 0.05))) *
                interpolate(ut, [0, 0.12, 0.8, 1], [0, 1, 1, 0], clamp);

              const tTroca = interpolate(ut, [0.46, 0.58], [0, 1], clamp);
              const cor = mix(v.c0, v.c1, tTroca);
              const faisca = interpolate(ut, [0.4, 0.52, 0.66], [0, 1, 0], clamp);
              const s = interpolate(ut, [0, 1], [0.72, 1], { ...clamp, easing: OUT });

              const borrao = interpolate(ut, [0.15, 0.68, 1], [0, 1, 0.35], clamp);
              const nasce = interpolate(frame, [v.ini - 1, v.ini + 3], [0.2, 1], clamp);

              const swV = Math.max(7, v.cDest.sw * 1.6);
              return (
                <g key={`v${i}`}>
                  {[0.13, 0.07].map((d0, k) => {

                    const d = d0 * (1 - u) * 1.6;
                    const qb = q(Math.max(0, u - d));
                    return (
                      <AnelEmVoo
                        key={k} c={v.cDest} pt={qb} rot={rot} cor={cor} grossura={v.gDest}
                        s={s * (1 - d0 * 0.5)} sw={swV * 0.8}
                        op={borrao * (k === 0 ? 0.16 : 0.3) * nasce}
                      />
                    );
                  })}
                  <AnelEmVoo
                    c={v.cDest} pt={pt} s={s} rot={rot} cor={cor} grossura={v.gDest}
                    op={0.98 * nasce} sw={swV}
                  />
                  {faisca > 0.02 && (
                    <circle cx={pt.x} cy={pt.y} r={10 + 26 * faisca} fill={p.corComum}
                            fillOpacity={0.26 * faisca} />
                  )}
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {frame >= p.impactFrame && frame < p.impactFrame + 26 &&
        ([-1, 1] as const).map((lado) => (
          <div
            key={lado}
            style={{
              position: "absolute",
              left: gTr.cx + lado * (gTr.w * p.grossuraTronco) * 0.5,
              top: gTr.base + alvoImpacto,
              width: 2,
              height: 2,
            }}
          >
            <Ricochet
              frame={frame} fps={fps} impactFrame={p.impactFrame}
              colors={[p.corComum, p.corPessoal]} count={p.ricoCount} spread={p.ricoSpread}
            />
          </div>
        ))}

      {[
        { fins: p.voltaEsqFim, x: p.corpoEsqX, c: cEsq, n: p.aneisCorpo },
        { fins: p.voltaDirFim, x: p.corpoDirX, c: cDir, n: p.aneisCorpo },
      ].map((b, bi) =>
        b.fins.map((f, i) =>
          frame >= f && frame < f + 20 ? (
            <div
              key={`r${bi}-${i}`}
              style={{
                position: "absolute",
                left: b.x,
                top: gTr.base + anelY(b.c, b.n + i),
                width: 2,
                height: 2,
              }}
            >
              <Ricochet
                frame={frame} fps={fps} impactFrame={f}
                colors={[p.corPessoal, p.corComum]}
                count={Math.round(p.ricoCount * 0.6)} spread={Math.round(p.ricoSpread * 0.55)}
              />
            </div>
          ) : null,
        ),
      )}

      <Flash
        opacity={Math.max(imp.flash * 0.7, flash1)}
        color={p.corComum}
        at={`${pctX(0)}% ${pctY(alvoImpacto)}%`}
      />
    </AbsoluteFill>
  );
};
