import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  ArvoreDefs,
  BaciaDeEstrelas,
  baciaParedeEsq,
  berco,
  corpo,
  Enxerto,
  estrelaPath,
  flanco,
  PERFIL_BACIA,
  POSES,
  Ramo,
  Tronco,
} from "./arvoreDoRepo";

export const troncoEstrelasEEnxertosSchema = z.object({
  durF: z.number().int().default(212),
  transparent: z.boolean().default(true),
  pose: z
    .enum(["ZONA", "FULL", "CALHA", "BASE", "ILHA", "LATERAL", "COLUNA", "ZONA_CHEIA", "FAIXA", "ESTREITA"])
    .default("CALHA"),

  impactFrame: z.number().int().default(12),
  bBacia: z.number().int().default(20),
  bChuva: z.number().int().default(32),
  bPico: z.number().int().default(101),
  bRetardataria: z.number().int().default(139),
  bEnxertos: z.number().int().default(168),
  voltaF: z.number().int().default(12),
  baciaDesenhaF: z.number().int().default(12),
  fadeInF: z.number().int().default(8),
  fadeOutF: z.number().int().default(17),
  baciaLagF: z.number().int().default(4),

  aneis: z.number().int().default(3),
  grossura0: z.number().default(1),
  grossura1: z.number().default(1.12),
  voltaDY: z.number().default(-72),
  voltaEsc: z.number().default(0.94),
  pulsoPeriodoF: z.number().int().default(54),
  tocoT: z.number().default(0.9),
  tocoDX: z.number().default(-30),
  tocoDY: z.number().default(-16),

  nEstrelas: z.number().int().default(24),
  estrelaStaggerF: z.number().int().default(2),
  estrelaQuedaF: z.number().int().default(22),
  estrelaY0: z.number().default(300),
  estrelaRMin: z.number().default(8),
  estrelaRMax: z.number().default(10.5),
  corredorX0: z.number().default(248),
  corredorX1: z.number().default(364),
  estrelaAro: z.number().default(2.5),
  rastroK: z.number().default(1.2),

  baciaCx: z.number().default(305),
  baciaBocaY: z.number().default(820),
  baciaBoca: z.number().default(110),
  baciaH: z.number().default(160),
  nivelMax: z.number().default(0.74),
  nivelRetardataria: z.number().default(0.025),
  ondaAmp: z.number().default(3.2),

  nEnxertos: z.number().int().default(8),
  enxertoStaggerF: z.number().int().default(3),
  enxertoEntradaF: z.number().int().default(6),
  enxertoT0: z.number().default(0.14),
  enxertoDT: z.number().default(0.095),
  enxertoP0: z.number().default(0.5),
  enxertoXFrac: z.number().default(0.72),
  enxertoEsc: z.number().default(1.22),

  scrimOp: z.number().default(0.9),
  scrimBlur: z.number().default(7),
  scrimGrossura: z.number().default(1.5),
  scrimBacia: z.number().default(1.16),
  scrimCor: z.string().default("#07090E"),

  zonaX: z.number().default(80),
  zonaY: z.number().default(270),
  zonaW: z.number().default(300),
  zonaH: z.number().default(740),
  clipPad: z.number().default(16),

  shake: z.number().default(3),
  pulse: z.number().default(0.14),
  flashR: z.number().default(70),
  ricochete: z.number().int().default(10),

  corCorpo: z.string().default(KIN.gold),
  corEstrela: z.string().default(KIN.cyan),
  corEnxerto: z.string().default(KIN.green),
});
export const troncoEstrelasEEnxertosDefaults: z.infer<typeof troncoEstrelasEEnxertosSchema> =
  troncoEstrelasEEnxertosSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const rnd = (i: number, seed: number) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const rico = (frame: number, em: number, amp: number, vida = 14) => {
  const d = frame - em;
  if (d < 0 || d > vida) return 0;
  return Math.sin(d * 0.78) * amp * (1 - d / vida);
};

export const MotionTroncoEstrelasEEnxertos: React.FC<
  z.infer<typeof troncoEstrelasEEnxertosSchema>
> = ({
  durF, transparent, pose,
  impactFrame, bBacia, bChuva, bPico, bRetardataria, bEnxertos,
  voltaF, baciaDesenhaF, fadeInF, fadeOutF, baciaLagF,
  aneis, grossura0, grossura1, voltaDY, voltaEsc, pulsoPeriodoF, tocoT, tocoDX, tocoDY,
  nEstrelas, estrelaStaggerF, estrelaQuedaF, estrelaY0, estrelaRMin, estrelaRMax,
  corredorX0, corredorX1, estrelaAro, rastroK,
  baciaCx, baciaBocaY, baciaBoca, baciaH, nivelMax, nivelRetardataria, ondaAmp,
  nEnxertos, enxertoStaggerF, enxertoEntradaF, enxertoT0, enxertoDT, enxertoP0, enxertoXFrac, enxertoEsc,
  scrimOp, scrimBlur, scrimGrossura, scrimBacia, scrimCor,
  zonaX, zonaY, zonaW, zonaH, clipPad,
  shake, pulse, flashR, ricochete,
  corCorpo, corEstrela, corEnxerto,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u101";

  const impA = useImpact(frame, fps, impactFrame, { shake: shake * 0.7, pulse: pulse * 0.7, flashDur: 6 });
  const impB = useImpact(frame, fps, bPico, { shake, pulse, flashDur: 5 });
  const shakeX = impA.shakeX + impB.shakeX;
  const shakeY = impA.shakeY + impB.shakeY;

  const entra = ip(frame, [0, fadeInF], [0, 1]);
  const fadeTronco = entra * ip(frame, [durF - fadeOutF, durF - 4], [1, 0]);
  const fadeBacia = entra * ip(frame, [durF - fadeOutF + baciaLagF, durF - 1], [1, 0]);

  const g = POSES[pose];
  const c = corpo(g);

  const volta = ip(frame, [0, voltaF], [0, 1], SUCK);
  const dyVolta = voltaDY * (1 - volta) + rico(frame, voltaF, 3.4);
  const escVolta = voltaEsc + (1 - voltaEsc) * volta;

  const baciaFundoY = baciaBocaY + baciaH;
  const baciaO = {
    x: baciaCx,
    y: baciaBocaY,
    bocaW: baciaBoca,
    fundoW: baciaBoca * PERFIL_BACIA.razaoFundoBoca,
    h: baciaH,
  };

  let assentadas = 0;
  for (let i = 0; i < nEstrelas; i++) {
    assentadas += ip(frame, [bChuva + i * estrelaStaggerF + estrelaQuedaF,
                             bChuva + i * estrelaStaggerF + estrelaQuedaF + 5], [0, 1], OUT);
  }
  const nivelBase = (assentadas / Math.max(1, nEstrelas)) * nivelMax;
  const nivelExtra = nivelRetardataria * ip(frame, [bRetardataria, bRetardataria + 5], [0, 1], SNAP);
  const nivel = Math.max(0, Math.min(1, nivelBase + nivelExtra));
  const onda =
    (rico(frame, bPico, ondaAmp, 10) + rico(frame, bRetardataria + 4, ondaAmp * 0.8, 8)) *
    (nivel > 0.02 ? 1 : 0);

  const baciaP = ip(frame, [bBacia, bBacia + baciaDesenhaF], [0, 1], OUT);
  const sup = baciaParedeEsq(baciaO, nivel);
  const fun = baciaParedeEsq(baciaO, 0);
  const supY = sup.y + onda;

  const estrelas = Array.from({ length: nEstrelas + 1 }, (_, i) => {
    const sai = i < nEstrelas ? bChuva + i * estrelaStaggerF : bRetardataria - estrelaQuedaF;
    const chega = sai + estrelaQuedaF;
    const vivo = frame >= sai - 1 && frame <= chega + 7;
    const q = ip(frame, [sai, chega], [0, 1], SUCK);
    const x0 = corredorX0 + (corredorX1 - corredorX0) * rnd(i, 3.1);

    const alvoX = baciaCx + (rnd(i, 9.4) - 0.5) * (baciaBoca * 0.52);
    const x = x0 + (alvoX - x0) * q;
    const y = estrelaY0 + (supY - 10 - estrelaY0) * q;
    const r = estrelaRMin + (estrelaRMax - estrelaRMin) * rnd(i, 5.7);

    const engole = ip(frame, [chega, chega + 6], [0, 1], OUT);
    const esc = (0.5 + 0.5 * ip(frame, [sai, sai + 4], [0, 1], SNAP)) * (1 - 0.88 * engole);
    const op = ip(frame, [sai, sai + 3], [0, 1]) * (1 - engole);

    const vel = (supY - 10 - estrelaY0) * (ip(frame + 1, [sai, chega], [0, 1], SUCK) - q);
    return { x, y, r, esc, op, vivo, rastro: Math.max(0, vel * rastroK), giro: rnd(i, 2.2) * 40 - 20 };
  });

  const enx = Array.from({ length: nEnxertos }, (_, i) => {
    const t = enxertoT0 + i * enxertoDT;
    const a = flanco(c, t, -1, grossura1);
    const de = bEnxertos + i * enxertoStaggerF;
    const p = enxertoP0 + (1 - enxertoP0) * ip(frame, [de, de + enxertoEntradaF], [0, 1], SUCK);
    const solda = ip(frame, [de + enxertoEntradaF, de + enxertoEntradaF + 8], [0, 1], OUT);
    const op = ip(frame, [de, de + 3], [0, 1]);
    return { x: a.x * enxertoXFrac, y: a.y, p, solda, op, vivo: frame >= de - 1, de };
  });
  const soldados = enx.reduce((s, e) => s + e.solda, 0);
  const GR = grossura0 + (grossura1 - grossura0) * (soldados / Math.max(1, nEnxertos));

  const toco = {
    de: flanco(c, tocoT, -1, GR),
    para: { x: flanco(c, tocoT, -1, GR).x + tocoDX, y: -c.L * tocoT + tocoDY },
  };

  const sombraF = `url(#${uid}-sombra)`;
  const glow = `url(#${uid}-glow)`;
  const clipId = `url(#${uid}-clip)`;
  const flashX = Math.max(zonaX + flashR + 6, Math.min(zonaX + zonaW - flashR - 6, baciaCx));
  const flashY = Math.max(zonaY + flashR + 6, Math.min(zonaY + zonaH - flashR - 6, supY + 30));

  const corpoJSX = (
    <g transform={`translate(0 ${dyVolta.toFixed(2)}) scale(${escVolta.toFixed(3)})`}>
      <Tronco
        c={c}
        p={1}
        aneis={aneis}
        grossura={GR}
        cor={corCorpo}
        pulsos={[0.06 + 0.94 * (((frame - voltaF + pulsoPeriodoF) % pulsoPeriodoF) / pulsoPeriodoF)]}
      />
      <Ramo c={c} de={toco.de} para={toco.para} p={1} cor={corCorpo} sw={3.1} op={0.8} arco={5} />
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <ArvoreDefs id={uid} />
          <filter id={`${uid}-sombra`} x="-40%" y="-24%" width="180%" height="148%">
            <feGaussianBlur stdDeviation={scrimBlur} />
          </filter>
          <clipPath id={`${uid}-clip`}>
            <rect
              x={zonaX - clipPad}
              y={zonaY - clipPad}
              width={zonaW + clipPad * 2}
              height={zonaH + clipPad * 2}
            />
          </clipPath>
          <radialGradient id={`${uid}-fc`}>
            <stop offset="0%" stopColor={corEstrela} stopOpacity="0.95" />
            <stop offset="50%" stopColor={corEstrela} stopOpacity="0.30" />
            <stop offset="100%" stopColor={corEstrela} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-fg`}>
            <stop offset="0%" stopColor={corCorpo} stopOpacity="0.85" />
            <stop offset="52%" stopColor={corCorpo} stopOpacity="0.24" />
            <stop offset="100%" stopColor={corCorpo} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g clipPath={clipId}>
          <g filter={sombraF}>
            <g opacity={scrimOp * fadeTronco} transform={`translate(${shakeX} ${shakeY})`}>
              <g transform={berco(g)}>
                <g transform={`translate(0 ${dyVolta.toFixed(2)}) scale(${escVolta.toFixed(3)})`}>
                  <Tronco c={c} p={1} grossura={GR * scrimGrossura} silhueta corSilhueta={scrimCor} raiz={false} />
                  <path
                    d={`M ${toco.de.x.toFixed(1)} ${toco.de.y.toFixed(1)} L ${toco.para.x.toFixed(1)} ${toco.para.y.toFixed(1)}`}
                    stroke={scrimCor}
                    strokeWidth={17}
                    strokeLinecap="round"
                    fill="none"
                  />
                  {enx.map((e, i) =>
                    !e.vivo ? null : (
                      <path
                        key={i}
                        d={`M ${e.x.toFixed(1)} ${e.y.toFixed(1)} L ${(e.x - 21 * (2 - e.p)).toFixed(1)} ${e.y.toFixed(1)}`}
                        stroke={scrimCor}
                        strokeWidth={18}
                        strokeLinecap="round"
                        fill="none"
                        opacity={e.op}
                      />
                    ),
                  )}
                </g>
              </g>
            </g>
            <g opacity={scrimOp * fadeBacia * baciaP}>
              <path
                d={
                  `M ${(baciaCx - (baciaBoca / 2) * scrimBacia).toFixed(1)} ${(baciaBocaY - 6).toFixed(1)} ` +
                  `L ${(baciaCx - fun.meia * scrimBacia).toFixed(1)} ${(baciaFundoY + 6).toFixed(1)} ` +
                  `L ${(baciaCx + fun.meia * scrimBacia).toFixed(1)} ${(baciaFundoY + 6).toFixed(1)} ` +
                  `L ${(baciaCx + (baciaBoca / 2) * scrimBacia).toFixed(1)} ${(baciaBocaY - 6).toFixed(1)} Z`
                }
                fill={scrimCor}
              />
            </g>
          </g>

          <g opacity={fadeTronco} transform={`translate(${shakeX} ${shakeY})`}>
            <g transform={berco(g)}>{corpoJSX}</g>
          </g>

          <g opacity={fadeBacia} transform={`translate(${shakeX * 0.6} ${shakeY * 0.6})`}>
            <BaciaDeEstrelas
              x={baciaCx}
              y={baciaBocaY}
              bocaW={baciaO.bocaW}
              fundoW={baciaO.fundoW}
              h={baciaH}
              nivel={0}
              cor={corCorpo}
              stroke={3.4}
              p={baciaP}
              id={uid}
            />
            {nivel > 0.012 ? (
              <g>
                <path
                  d={
                    `M ${(baciaCx - sup.meia).toFixed(1)} ${supY.toFixed(1)} ` +
                    `L ${(baciaCx - fun.meia).toFixed(1)} ${fun.y.toFixed(1)} ` +
                    `L ${(baciaCx + fun.meia).toFixed(1)} ${fun.y.toFixed(1)} ` +
                    `L ${(baciaCx + sup.meia).toFixed(1)} ${supY.toFixed(1)} Z`
                  }
                  fill={corEstrela}
                  fillOpacity={0.3}
                />
                <line
                  x1={baciaCx - sup.meia}
                  y1={supY}
                  x2={baciaCx + sup.meia}
                  y2={supY}
                  stroke={corEstrela}
                  strokeWidth={3.6}
                  strokeOpacity={0.95}
                  strokeLinecap="round"
                />
              </g>
            ) : null}
          </g>

          <g opacity={fadeBacia} transform={`translate(${shakeX * 0.6} ${shakeY * 0.6})`}>
            {estrelas.map((s, i) =>
              !s.vivo || s.op <= 0.01 ? null : (
                <g key={i} opacity={s.op}>
                  {s.rastro > 2 ? (
                    <path
                      d={`M ${(s.x - s.r * 0.42).toFixed(1)} ${s.y.toFixed(1)} L ${s.x.toFixed(1)} ${(s.y - s.rastro).toFixed(1)} L ${(s.x + s.r * 0.42).toFixed(1)} ${s.y.toFixed(1)} Z`}
                      fill={corEstrela}
                      fillOpacity={0.4}
                    />
                  ) : null}
                  <g transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.giro.toFixed(1)}) scale(${s.esc.toFixed(3)})`}>
                    <path
                      d={estrelaPath(s.r)}
                      fill="none"
                      stroke={scrimCor}
                      strokeWidth={estrelaAro * 2}
                      strokeLinejoin="round"
                    />
                    <path d={estrelaPath(s.r)} fill={corEstrela} fillOpacity={0.95} />
                  </g>
                </g>
              ),
            )}
          </g>

          <g opacity={fadeTronco} transform={`translate(${shakeX} ${shakeY})`}>
            <g transform={berco(g)}>
              <g transform={`translate(0 ${dyVolta.toFixed(2)}) scale(${escVolta.toFixed(3)})`}>
                {enx.map((e, i) =>
                  !e.vivo ? null : (
                    <g key={i} opacity={e.op}>
                      <g transform={`translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) scale(${enxertoEsc}) translate(${(-e.x).toFixed(1)} ${(-e.y).toFixed(1)})`}>
                        <Enxerto c={c} x={e.x} y={e.y} p={e.p} cor={corEnxerto} soldado={e.solda} glow={glow} />
                      </g>
                      {frame >= e.de + enxertoEntradaF && frame < e.de + enxertoEntradaF + 4 ? (() => {
                        const u = (frame - e.de - enxertoEntradaF) / 4;
                        return (
                          <g opacity={1 - u}>
                            <circle cx={e.x} cy={e.y} r={11 + 16 * u} fill="none" stroke={corEnxerto}
                                    strokeWidth={3.2} strokeOpacity={0.85} />
                            <circle cx={e.x} cy={e.y} r={7 * (1 - u)} fill={corEnxerto} fillOpacity={0.9} />
                          </g>
                        );
                      })() : null}
                    </g>
                  ),
                )}
              </g>
            </g>
          </g>

          {impA.flash > 0.004 ? (
            <circle
              cx={g.cx}
              cy={Math.max(zonaY + flashR + 6, g.base - c.L * 0.45)}
              r={flashR}
              fill={`url(#${uid}-fg)`}
              opacity={impA.flash * 1.7}
            />
          ) : null}
          {impB.flash > 0.004 ? (
            <circle cx={flashX} cy={flashY} r={flashR} fill={`url(#${uid}-fc)`} opacity={impB.flash * 2.2} />
          ) : null}
        </g>
      </svg>

      {frame >= bPico && frame < bPico + 26 ? (
        <div
          style={{
            position: "absolute",
            left: baciaCx - 56,
            top: supY - 56,
            width: 112,
            height: 112,
            overflow: "hidden",
            opacity: fadeBacia,
            pointerEvents: "none",
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={bPico}
            colors={[corEstrela, corCorpo]}
            count={ricochete}
            spread={24}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
