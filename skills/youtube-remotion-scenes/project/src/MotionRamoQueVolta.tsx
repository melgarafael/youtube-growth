import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  Anel, ArvoreDefs, Corpo, Enxerto, POSES, RAMO, Ramo, TRONCO, Tronco,
  berco, corpo, flanco,
} from "./arvoreDoRepo";

export const ramoQueVoltaSchema = z.object({
  durF: z.number().default(219),

  transparent: z.boolean().default(true),

  pose: z.enum(["LATERAL"]).default("LATERAL"),

  dxQuadro: z.number().default(-20),

  impactFrame: z.number().default(136),
  fadeInF: z.number().default(4),

  fadeOutF: z.number().default(6),

  zonaX: z.number().default(1540),
  zonaY: z.number().default(0),
  zonaW: z.number().default(380),
  zonaH: z.number().default(300),

  aneis: z.number().default(6),
  grossura: z.number().default(1),

  grossuraFinal: z.number().default(1.06),

  anelNovo: z.number().default(6.37),

  fEntra: z.number().default(0),
  durEntra: z.number().default(11),
  entradaDX: z.number().default(8),
  entradaEsc: z.number().default(0.74),

  respiroS: z.number().default(3),
  respiroBaixo: z.number().default(0.1),
  respiroAlto: z.number().default(0.88),

  convergeF: z.number().default(16),

  tPiso: z.number().default(0.08),
  tTeto: z.number().default(0.92),

  brilhoAmp: z.number().default(0.06),
  brilhoHz: z.number().default(0.38),

  alturaRamo: z.number().default(0.52),

  pontaX: z.number().default(-245),
  pontaY: z.number().default(-130),
  fRamo: z.number().default(12),
  durRamo: z.number().default(30),
  swRamoMul: z.number().default(1.6),

  arcoRamo: z.number().default(26.8),

  fGira: z.number().default(43),
  durGira: z.number().default(9),
  fVolta: z.number().default(52),
  durVolta: z.number().default(39),

  cabeca: z.number().default(11),

  cauda: z.number().default(0.22),

  fContato: z.number().default(91),
  durPulsoCasca: z.number().default(30),

  faixaBulge: z.number().default(14),

  faixaBulgeDir: z.number().default(0.22),

  faixaSpan: z.number().default(44),
  durFaixa: z.number().default(12),
  durSolda: z.number().default(14),

  ricochetes: z.number().default(8),
  espalhamento: z.number().default(34),

  fDevolve: z.number().default(182),
  durDevolve: z.number().default(15),

  fBase: z.number().default(197),
  durBase: z.number().default(13),
  baseFrac: z.number().default(0.34),
  baseEngrossa: z.number().default(0.6),

  escuroOp: z.number().default(0.92),
  escuroHaloOp: z.number().default(0.44),
  escuroHaloStd: z.number().default(6.5),
  escuroMult: z.number().default(2.6),

  corTronco: z.string().default(KIN.gold),
  corSeiva: z.string().default(KIN.cyan),
});

export type RamoQueVoltaProps = z.infer<typeof ramoQueVoltaSchema>;
export const ramoQueVoltaDefaults: RamoQueVoltaProps = ramoQueVoltaSchema.parse({});

type Pt = { x: number; y: number };

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

export const MotionRamoQueVolta: React.FC<RamoQueVoltaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const last = p.durF - 1;

  const fadeIn = p.fadeInF > 0 ? interpolate(frame, [0, p.fadeInF], [0, 1], clamp) : 1;
  const fadeOut = p.fadeOutF > 0 ? interpolate(frame, [last - p.fadeOutF, last], [1, 0], clamp) : 1;
  const fade = p.transparent ? fadeIn * fadeOut : 1;

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 3, pulse: 0.12, flashDur: 5 });
  const flash = bump(frame, p.impactFrame - 1, 2);

  const g = POSES[p.pose];
  const c = corpo(g);

  const G = interpolate(frame, [p.impactFrame - 10, p.impactFrame + 4], [p.grossura, p.grossuraFinal],
    { ...clamp, easing: SNAP });

  const de: Pt = flanco(c, p.alturaRamo, -1, G);
  const ate: Pt = { x: p.pontaX, y: p.pontaY };
  const dx = ate.x - de.x, dy = ate.y - de.y;
  const len = Math.hypot(dx, dy) || 1;
  const ctrl: Pt = {
    x: (de.x + ate.x) / 2 - (dy / len) * p.arcoRamo,
    y: (de.y + ate.y) / 2 + (dx / len) * p.arcoRamo,
  };
  const via = (u: number): Pt => ({
    x: (1 - u) * (1 - u) * de.x + 2 * (1 - u) * u * ctrl.x + u * u * ate.x,
    y: (1 - u) * (1 - u) * de.y + 2 * (1 - u) * u * ctrl.y + u * u * ate.y,
  });

  const trecho = (a: number, b: number) => {
    const n = 16;
    let d = "";
    for (let i = 0; i <= n; i++) {
      const q = via(a + ((b - a) * i) / n);
      d += `${i === 0 ? "M" : "L"} ${q.x.toFixed(1)} ${q.y.toFixed(1)} `;
    }
    return d;
  };

  const angVia = (u: number) => {
    const a = via(Math.max(0, u - 0.02)), b = via(Math.min(1, u + 0.02));
    return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  };

  const pOut = interpolate(frame, [p.fRamo, p.fRamo + p.durRamo], [0, 1], { ...clamp, easing: OUT });
  const vOut = Math.max(0, pOut -
    interpolate(frame - 1, [p.fRamo, p.fRamo + p.durRamo], [0, 1], { ...clamp, easing: OUT }));

  const gira = interpolate(frame, [p.fGira, p.fGira + p.durGira], [0, 1], { ...clamp, easing: SNAP });
  const volta = interpolate(frame, [p.fVolta, p.fVolta + p.durVolta], [0, 1], { ...clamp, easing: SUCK });
  const vVolta = Math.max(0, volta -
    interpolate(frame - 1, [p.fVolta, p.fVolta + p.durVolta], [0, 1], { ...clamp, easing: SUCK }));

  const uCab = frame < p.fVolta ? pOut : 1 - volta;
  const cabPos = via(Math.max(0, Math.min(1, uCab)));

  const angCab = angVia(Math.max(0, Math.min(1, uCab))) + interpolate(gira, [0, 1], [0, 180], clamp);

  const vira = interpolate(frame, [p.fGira, p.fGira + p.durGira], [0, 1], clamp);
  const opCab = Math.min(
    pOut > 0.05 ? 1 : 0,
    interpolate(frame, [p.fContato - 4, p.fContato + 2], [1, 0], clamp),
  );

  const leque = interpolate(frame, [p.fContato, p.fContato + p.durPulsoCasca], [0, 1], { ...clamp, easing: OUT });

  const respira = p.respiroBaixo + (p.respiroAlto - p.respiroBaixo) *
    (0.5 - 0.5 * Math.cos(((frame - p.fEntra) / (fps * p.respiroS)) * 2 * Math.PI));
  const converge = interpolate(frame, [p.fContato - p.convergeF, p.fContato], [0, 1], { ...clamp, easing: OUT });
  const desce = interpolate(frame, [p.fContato + p.durPulsoCasca, p.fDevolve], [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.quad) });

  const maoDupla = interpolate(frame, [p.fDevolve, p.fDevolve + p.durDevolve + 6], [p.tPiso, p.tTeto],
    { ...clamp, easing: OUT });
  const tSeiva =
    frame < p.fContato ? respira + (p.alturaRamo - respira) * converge
      : frame < p.fContato + p.durPulsoCasca ? p.alturaRamo + (p.tTeto - p.alturaRamo) * leque
        : frame < p.fDevolve ? p.tTeto + (p.tPiso - p.tTeto) * desce
          : maoDupla;

  const tBaixo = p.alturaRamo + (p.tPiso - p.alturaRamo) * leque;
  const pulsos: number[] =
    frame >= p.fContato && frame < p.fDevolve ? [tBaixo, tSeiva] : [tSeiva];

  const devolve = interpolate(frame, [p.fDevolve, p.fDevolve + p.durDevolve], [0, 1], { ...clamp, easing: OUT });
  const vDevolve = Math.max(0, devolve -
    interpolate(frame - 1, [p.fDevolve, p.fDevolve + p.durDevolve], [0, 1], { ...clamp, easing: OUT }));

  const engole = interpolate(frame, [p.fDevolve + p.durDevolve, p.fDevolve + p.durDevolve + 8], [0, 1],
    { ...clamp, easing: SUCK });

  const engrossa = interpolate(frame, [p.fBase, p.fBase + p.durBase], [0, 1], { ...clamp, easing: SNAP });

  const pFaixa = interpolate(frame, [p.impactFrame - p.durFaixa, p.impactFrame + 5], [0, 1], { ...clamp, easing: SNAP });
  const pSolda = interpolate(frame, [p.impactFrame - p.durSolda, p.impactFrame + 4], [0, 1], { ...clamp, easing: OUT });
  const pAnelNovo = interpolate(frame, [p.impactFrame - 8, p.impactFrame + 4], [0, 1], { ...clamp, easing: SNAP });

  const funde = interpolate(frame, [p.impactFrame, p.impactFrame + 14], [0, 1], { ...clamp, easing: OUT });

  const faixaArco = (lado: -1 | 1, k: number) => {
    const t1 = Math.max(0, (-p.pontaY - p.faixaSpan / 2) / c.L);
    const t2 = Math.min(1, (-p.pontaY + p.faixaSpan / 2) / c.L);
    const a = flanco(c, t1, lado, G), b = flanco(c, t2, lado, G);
    const mx = flanco(c, -p.pontaY / c.L, lado, G).x;
    const bulge = p.faixaBulge * k * (lado < 0 ? 1 : p.faixaBulgeDir);
    return { a, b, ctrl: mx + lado * 2 * bulge };
  };
  const faixaD = (lado: -1 | 1, k: number) => {
    const { a, b, ctrl } = faixaArco(lado, k);
    return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${ctrl.toFixed(1)} ${p.pontaY.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };

  const faixaFill = (k: number) => {
    const e = faixaArco(-1, k), d = faixaArco(1, k);
    return `M ${e.a.x.toFixed(1)} ${e.a.y.toFixed(1)} Q ${e.ctrl.toFixed(1)} ${p.pontaY.toFixed(1)} ${e.b.x.toFixed(1)} ${e.b.y.toFixed(1)} ` +
      `L ${d.b.x.toFixed(1)} ${d.b.y.toFixed(1)} Q ${d.ctrl.toFixed(1)} ${p.pontaY.toFixed(1)} ${d.a.x.toFixed(1)} ${d.a.y.toFixed(1)} Z`;
  };

  const ent = interpolate(frame, [p.fEntra, p.fEntra + p.durEntra], [0, 1], { ...clamp, easing: SUCK });
  const ancora = flanco(c, 0, 1, G).x;
  const xformEntrada =
    `translate(${(p.entradaDX * (1 - ent)).toFixed(2)} 0) ` +
    `translate(${ancora.toFixed(1)} 0) scale(${interpolate(ent, [0, 1], [p.entradaEsc, 1]).toFixed(4)}) translate(${(-ancora).toFixed(1)} 0)`;

  const larg = Math.max(2.2, RAMO.sw * Math.sqrt(c.esc)) * p.swRamoMul * (1 + 0.25 * funde);
  const escuro = p.escuroOp * fade;
  const brilho = 1 - p.brilhoAmp * (0.5 - 0.5 * Math.cos((frame / fps) * 2 * Math.PI * p.brilhoHz));

  const pecas = (cor: string, mul: number) => {
    const cc: Corpo = { ...c, sw: c.sw * mul };
    return (
      <>
        <Tronco c={cc} p={1} aneis={Math.max(0, Math.round(p.aneis))} grossura={G} pulsos={[]}
                sulco={0} cor={cor} brilho={mul > 1 ? 1 : brilho} raiz />
        {pAnelNovo > 0.01 && (
          <Anel c={c} i={p.anelNovo} p={pAnelNovo} cor={cor} grossura={G}
                sw={Math.max(2, TRONCO.anelSw * Math.sqrt(c.esc)) * mul} op={mul > 1 ? 1 : 0.95} />
        )}
        {pFaixa > 0.01 && ([-1, 1] as const).map((lado) => (
          <path key={lado} d={faixaD(lado, pFaixa)} fill="none" stroke={cor}
                strokeWidth={c.sw * 1.15 * mul} strokeOpacity={mul > 1 ? 1 : 0.95}
                strokeLinecap="round" />
        ))}
        {pOut > 0.004 && (
          <>
            {vOut > 0.012 && [0.5, 1].map((k) => (
              <Ramo key={k} c={c} de={de} para={ate} p={Math.max(0, pOut - vOut * k * 1.7)}
                    arco={p.arcoRamo} cor={cor} sw={larg * mul} op={0.24 * (1 - k * 0.4)} />
            ))}
            <Ramo c={c} de={de} para={ate} p={pOut} arco={p.arcoRamo} cor={cor} sw={larg * mul} />
          </>
        )}
        {engrossa > 0.01 && [3, 2, 1, 0].map((i) => (
          <path key={i} d={trecho(0, p.baseFrac * (i + 1) / 4)} fill="none" stroke={cor}
                strokeWidth={larg * mul * (1 + p.baseEngrossa * engrossa * (1 - i / 4))}
                strokeOpacity={mul > 1 ? 1 : 0.92} strokeLinecap="round" />
        ))}
        {pSolda > 0.01 && (
          <Enxerto c={c} x={de.x} y={de.y} p={pSolda} cor={cor} soldado={pSolda} />
        )}
        {opCab > 0.01 && (
          <g transform={`translate(${cabPos.x.toFixed(1)} ${cabPos.y.toFixed(1)}) rotate(${angCab.toFixed(1)})`}
             opacity={opCab}>
            {(mul > 1 ? [[cor, 1] as const] : [[p.corTronco, 1 - vira] as const, [p.corSeiva, vira] as const])
              .map(([tinta, op], i) => op <= 0.004 ? null : (
                <path key={i}
                      d={`M ${-p.cabeca * 0.8} ${-p.cabeca} L ${p.cabeca * 0.9} 0 L ${-p.cabeca * 0.8} ${p.cabeca}`}
                      fill="none" stroke={tinta} strokeOpacity={op} strokeWidth={larg * 1.25 * mul}
                      strokeLinecap="round" strokeLinejoin="round" />
              ))}
          </g>
        )}
      </>
    );
  };

  const seiva = (
    <>
      {volta > 0.002 && volta < 0.999 && (
        <>
          <path d={trecho(Math.max(0, 1 - volta), 1)} fill="none" stroke={p.corSeiva}
                strokeWidth={Math.max(2.2, larg * 0.55)} strokeOpacity={0.42} strokeLinecap="round" />
          {vVolta > 0.004 && [1, 2].map((k) => (
            <path key={k} d={trecho(Math.max(0, 1 - volta + vVolta * k * 1.6),
              Math.min(1, 1 - volta + vVolta * k * 1.6 + p.cauda))}
                  fill="none" stroke={p.corSeiva} strokeWidth={Math.max(2.2, larg * 0.62)}
                  strokeOpacity={0.26 / k} strokeLinecap="round" />
          ))}
          <path d={trecho(Math.max(0, 1 - volta), Math.min(1, 1 - volta + p.cauda))} fill="none"
                stroke={p.corSeiva} strokeWidth={Math.max(2.8, larg * 0.8)} strokeOpacity={0.97}
                strokeLinecap="round" />
        </>
      )}
      {devolve > 0.002 && engole < 0.995 && (
        <>
          {vDevolve > 0.004 && [1, 2].map((k) => (
            <path key={k} d={trecho(Math.max(0, devolve - vDevolve * k * 1.6 - p.cauda),
              Math.max(0, devolve - vDevolve * k * 1.6))}
                  fill="none" stroke={p.corSeiva} strokeWidth={Math.max(2.2, larg * 0.62)}
                  strokeOpacity={0.26 / k} strokeLinecap="round" />
          ))}
          <path d={trecho(Math.max(0, devolve - p.cauda * (1 - engole)), devolve)} fill="none"
                stroke={p.corSeiva} strokeWidth={Math.max(2.8, larg * 0.8) * (1 - 0.85 * engole)}
                strokeOpacity={0.97} strokeLinecap="round" />
        </>
      )}
    </>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <ArvoreDefs id="rqv" />
        <defs>
          <filter id="rqv-halo" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation={p.escuroHaloStd} />
          </filter>
          <radialGradient id="rqv-flash">
            <stop offset="0%" stopColor={p.corTronco} stopOpacity="0.55" />
            <stop offset="55%" stopColor={p.corTronco} stopOpacity="0.15" />
            <stop offset="100%" stopColor={p.corTronco} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={`translate(${(imp.shakeX + p.dxQuadro).toFixed(2)} ${imp.shakeY.toFixed(2)})`}>
          <g transform={berco(g)}>
            <g transform={xformEntrada}>

              {p.escuroOp > 0.004 && (
                <>
                  <g filter="url(#rqv-halo)" opacity={p.escuroHaloOp * escuro}>
                    <Tronco c={c} p={1} aneis={0} grossura={G} pulsos={[]} sulco={0}
                            silhueta corSilhueta={KIN.bg} raiz={false} />
                    {pFaixa > 0.01 && <path d={faixaFill(pFaixa)} fill={KIN.bg} stroke="none" />}
                    {pecas(KIN.bg, p.escuroMult * 1.3)}
                  </g>
                  <g opacity={escuro}>
                    <Tronco c={c} p={1} aneis={0} grossura={G} pulsos={[]} sulco={0}
                            silhueta corSilhueta={KIN.bg} raiz={false} />
                    {pFaixa > 0.01 && <path d={faixaFill(pFaixa)} fill={KIN.bg} stroke="none" />}
                    {pecas(KIN.bg, p.escuroMult)}
                  </g>
                </>
              )}

              <g opacity={fade}>
                {pecas(p.corTronco, 1)}
                <Tronco c={c} p={1} aneis={0} grossura={G} pulsos={pulsos} sulco={0}
                        cor={p.corTronco} brilho={0} raiz={false} />
                {seiva}

                {flash > 0.01 && (
                  <>
                    <ellipse cx={de.x} cy={de.y} rx={78} ry={62} fill="url(#rqv-flash)" opacity={flash} />
                    <path d={faixaD(-1, 1)} fill="none" stroke={p.corTronco}
                          strokeWidth={c.sw * 2} strokeOpacity={flash} strokeLinecap="round" />
                    <path d={faixaD(1, 1)} fill="none" stroke={p.corTronco}
                          strokeWidth={c.sw * 2} strokeOpacity={flash} strokeLinecap="round" />
                  </>
                )}
              </g>
            </g>
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, opacity: fade, pointerEvents: "none" }}>
        {frame >= p.impactFrame && frame < p.impactFrame + 20 && (
          <div style={{
            position: "absolute",
            left: g.cx + de.x + imp.shakeX + p.dxQuadro,
            top: g.base + de.y + imp.shakeY,
            width: 0, height: 0,
          }}>
            <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                      colors={[p.corTronco, p.corSeiva]} count={Math.round(p.ricochetes)}
                      spread={p.espalhamento} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
