import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  ArvoreDefs, arvoreGeo, berco, Copa, corpo, flanco, forquilha, Fruto, POSES,
  pontaDaCopa, Ramo, Tronco, type Corpo,
} from "./arvoreDoRepo";

export const copiaComFioVivoSchema = z.object({
  durF: z.number().int().default(207),
  transparent: z.boolean().default(true),
  pose: z
    .enum(["ZONA", "FULL", "CALHA", "BASE", "ILHA", "LATERAL", "COLUNA", "ZONA_CHEIA", "FAIXA", "ESTREITA"])
    .default("ZONA"),

  impactFrame: z.number().int().default(12),
  bMiolo: z.number().int().default(27),
  bClonar: z.number().int().default(47),
  bAfasta: z.number().int().default(72),
  bTenso: z.number().int().default(86),
  bFio: z.number().int().default(94),
  bMonetiza: z.number().int().default(130),
  bVende: z.number().int().default(168),
  bPerfilNasce: z.number().int().default(188),
  bPerfil: z.number().int().default(199),
  abreF: z.number().int().default(8),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(8),
  staggerF: z.number().int().default(3),

  aneis: z.number().int().default(2),
  grossura: z.number().default(1.12),
  pulsoPeriodo: z.number().int().default(52),

  filhaW: z.number().default(36),
  filhaH: z.number().default(104),
  filhaX0: z.number().default(1841),
  filhaY0: z.number().default(402),
  filhaX1: z.number().default(1848),
  filhaY1: z.number().default(427),
  filhaAlcance: z.number().default(32),

  filhaAbertura: z.number().default(2.4),
  filhaSombra: z.number().default(1.5),
  filhaCopaSw: z.number().default(3),
  frutoEsc: z.number().default(1.35),
  filhaGalhos: z.number().int().default(3),
  filhaSeed: z.number().int().default(7),

  noA: z.number().default(19),
  noB: z.number().default(23),
  noSw: z.number().default(4),
  noEscFinal: z.number().default(0.5),
  saidaT: z.number().default(0.62),
  rastro: z.number().int().default(3),

  fioSw: z.number().default(2.8),
  fioDegrau: z.number().default(1.5),
  fioArco: z.number().default(22),
  fioPeriodo: z.number().int().default(12),
  claraoR: z.number().default(46),

  frutoQuedaX: z.number().default(1886),
  frutoQuedaY: z.number().default(438),
  frutoQuedaF: z.number().int().default(22),

  perfilT0: z.number().default(0.72),
  perfilEsc: z.number().default(0.46),
  perfilX: z.number().default(1848),
  perfilY: z.number().default(300),
  perfilOp: z.number().default(0.5),

  scrimOp: z.number().default(0.8),
  scrimBlur: z.number().default(9),
  scrimBlurFilha: z.number().default(5),
  scrimGrossura: z.number().default(1.55),
  scrimCor: z.string().default("#07090E"),

  zonaX: z.number().default(1540),
  zonaY: z.number().default(30),
  zonaW: z.number().default(360),
  zonaH: z.number().default(420),

  shake: z.number().default(2),
  pulse: z.number().default(0.12),
  flashR: z.number().default(58),
  ricochete: z.number().int().default(9),

  corCorpo: z.string().default(KIN.gold),

  corFilha: z.string().default(KIN.cyan),
  corFio: z.string().default(KIN.cyan),
  corDinheiro: z.string().default(KIN.green),
});
export const copiaComFioVivoDefaults: z.infer<typeof copiaComFioVivoSchema> =
  copiaComFioVivoSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const ciclo = (frame: number, de: number, periodo: number) =>
  frame < de ? -1 : ((frame - de) % periodo) / periodo;

const rico = (frame: number, em: number, amp: number, vida = 14) => {
  const d = frame - em;
  if (d < 0 || d > vida) return 0;
  return Math.sin(d * 0.78) * amp * (1 - d / vida);
};

const losango = (a: number, b: number) => `M 0 ${-b} L ${a} 0 L 0 ${b} L ${-a} 0 Z`;

type P = { x: number; y: number };
const quad = (p0: P, p1: P, p2: P, u: number): P => ({
  x: (1 - u) * (1 - u) * p0.x + 2 * (1 - u) * u * p1.x + u * u * p2.x,
  y: (1 - u) * (1 - u) * p0.y + 2 * (1 - u) * u * p1.y + u * u * p2.y,
});
const lerp = (a: P, b: P, u: number): P => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });

const perfilTopo = (c: Corpo, G: number, t0: number) => {
  const e0 = flanco(c, t0, -1, G), e1 = flanco(c, 1, -1, G);
  const d1 = flanco(c, 1, 1, G), d0 = flanco(c, t0, 1, G);
  return (
    `M ${e0.x.toFixed(1)} ${e0.y.toFixed(1)} L ${e1.x.toFixed(1)} ${e1.y.toFixed(1)} ` +
    `Q 0 ${(e1.y - c.W * G * 0.2).toFixed(1)} ${d1.x.toFixed(1)} ${d1.y.toFixed(1)} ` +
    `L ${d0.x.toFixed(1)} ${d0.y.toFixed(1)}`
  );
};

export const MotionCopiaComFioVivo: React.FC<z.infer<typeof copiaComFioVivoSchema>> = ({
  durF, transparent, pose,
  impactFrame, bMiolo, bClonar, bAfasta, bTenso, bFio, bMonetiza, bVende, bPerfilNasce, bPerfil,
  abreF, fadeInF, fadeOutF, staggerF,
  aneis, grossura, pulsoPeriodo,
  filhaW, filhaH, filhaX0, filhaY0, filhaX1, filhaY1, filhaAlcance, filhaAbertura, filhaSombra,
  filhaCopaSw, frutoEsc, filhaGalhos, filhaSeed,
  noA, noB, noSw, noEscFinal, saidaT, rastro,
  fioSw, fioDegrau, fioArco, fioPeriodo, claraoR,
  frutoQuedaX, frutoQuedaY, frutoQuedaF,
  perfilT0, perfilEsc, perfilX, perfilY, perfilOp,
  scrimOp, scrimBlur, scrimBlurFilha, scrimGrossura, scrimCor,
  zonaX, zonaY, zonaW, zonaH,
  shake, pulse, flashR, ricochete,
  corCorpo, corFilha, corFio, corDinheiro,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u203";

  const impA = useImpact(frame, fps, impactFrame, { shake: shake * 0.6, pulse: pulse * 0.8, flashDur: 6 });
  const impB = useImpact(frame, fps, bMonetiza, { shake, pulse });
  const impC = useImpact(frame, fps, bPerfil, { shake: shake * 0.8, pulse: pulse * 0.9, flashDur: 6 });
  const shakeX = impA.shakeX + impB.shakeX + impC.shakeX;
  const shakeY = impA.shakeY + impB.shakeY + impC.shakeY;

  const entra = ip(frame, [0, fadeInF], [0, 1]);
  const fade = entra * ip(frame, [durF - fadeOutF, durF - 2], [1, 0]);
  const fadeFio = entra * ip(frame, [durF - fadeOutF + 2, durF - 1], [1, 0]);
  const abre = ip(frame, [0, abreF], [0, 1], SUCK);

  const frenteY = zonaY + zonaH + 70 - (zonaH + 140) * abre;

  const g = POSES[pose];
  const c = corpo(g);
  const G = Math.max(1, grossura);

  const dPosAt = (f: number): P => {
    const a = ip(f, [bAfasta, bTenso + 6], [0, 1], OUT);
    const v = rico(f, bTenso, 3.4, 18);
    return {
      x: filhaX0 + (filhaX1 - filhaX0) * a + v,
      y: filhaY0 + (filhaY1 - filhaY0) * a + rico(f, bClonar, 3) * 0.5 - v * 0.4,
    };
  };
  const dPos = dPosAt(frame);
  const gf = arvoreGeo(dPos.x, dPos.y, filhaW, filhaH);
  const cf = corpo(gf);
  const fq = forquilha(cf);

  const saida = flanco(c, saidaT, 1, G);
  const P0: P = { x: g.cx + saida.x, y: g.base + saida.y };
  const contorno = ip(frame, [impactFrame - 9, impactFrame], [0, 1], SNAP);
  const miolo = ip(frame, [bMiolo - 7, bMiolo], [0, 1], OUT);
  const noAt = (f: number): P => {
    const u = ip(f, [bMiolo, bClonar], [0, 1], SUCK);
    const alvo = dPosAt(f);
    const alvoTopo: P = { x: alvo.x + fq.x, y: alvo.y + fq.y };
    const ctrl: P = { x: P0.x + 44, y: P0.y + 22 };
    return quad(P0, ctrl, alvoTopo, u);
  };
  const noPos = noAt(frame);
  const noEsc =
    (0.42 + 0.58 * contorno) *
    (1 - (1 - noEscFinal) * ip(frame, [bClonar, bClonar + 12], [0, 1], OUT)) *
    (1 + 0.14 * (impA.pulse / Math.max(0.001, pulse)));
  const noVivo = frame >= impactFrame - 9;

  const nasceFilha = ip(frame, [bClonar, bClonar + 13], [0, 1], OUT);
  const abreCopa = ip(frame, [bClonar + 4, bClonar + 22], [0, 1], SNAP);
  const pontas = Array.from({ length: filhaGalhos }, (_, i) =>
    pontaDaCopa(cf, i, { n: filhaGalhos, alcance: filhaAlcance, seed: filhaSeed, abertura: filhaAbertura }),
  );

  const vira = ip(frame, [bClonar, bClonar + 12], [0, 1], OUT);

  const ancora: P = { x: g.cx + flanco(c, 0.07, 1, G).x * 0.82, y: g.base - c.passo };
  const migra = ip(frame, [bMiolo, bClonar], [0, 1], OUT);
  const fioA = lerp(P0, ancora, migra);
  const fioB = noPos;
  const tenso = ip(frame, [bTenso - 8, bTenso], [0, 1], OUT);
  const fioLen = Math.hypot(fioB.x - fioA.x, fioB.y - fioA.y);
  const degrau = ip(frame, [bFio - 4, bFio], [0, 1], SNAP);

  const cicloFio = ciclo(frame, bFio, fioPeriodo * 2);
  const pulsoFio =
    frame < bClonar ? -1
      : frame < bFio ? ciclo(frame, bClonar, 26)
      : cicloFio < 0.5 ? cicloFio * 2 : 1 - (cicloFio - 0.5) * 2;
  const brilhoFio = ip(frame, [bPerfilNasce, bPerfil], [0, 1], OUT) * ip(frame, [bPerfil, bPerfil + 8], [1, 0]);

  const frutoP = (i: number) => ip(frame, [bMonetiza - 10 + i * staggerF, bMonetiza + i * staggerF], [0, 1], SNAP);
  const cai = ip(frame, [bVende, bVende + frutoQuedaF], [0, 1], SUCK);
  const caiOp = ip(frame, [bVende + frutoQuedaF * 0.45, bVende + frutoQuedaF], [1, 0]);
  const pt2 = pontas[filhaGalhos - 1] ?? { x: 0, y: 0, a: 0 };
  const frutoIda = (u: number): P =>
    quad(
      { x: dPos.x + pt2.x, y: dPos.y + pt2.y },
      { x: dPos.x + pt2.x + 22, y: dPos.y + pt2.y + 34 },
      { x: frutoQuedaX, y: frutoQuedaY },
      u,
    );

  const vooPerfil = ip(frame, [bPerfilNasce, bPerfil], [0, 1], SUCK);
  const perfilVivo = frame >= bPerfilNasce;
  const perfilPos = quad(
    { x: g.cx, y: g.base - c.L },
    { x: g.cx + 78, y: g.base - c.L + 118 },
    { x: perfilX, y: perfilY },
    vooPerfil,
  );
  const perfilS = 1 + (perfilEsc - 1) * vooPerfil;
  const perfilAlpha =
    (perfilOp + (0.9 - perfilOp) * ip(frame, [bPerfil - 2, bPerfil], [0, 1], OUT)) *
    ip(frame, [bPerfilNasce, bPerfilNasce + 5], [0, 1], OUT);
  const perfilRico = rico(frame, bPerfil, 2, 12);

  const clarao =
    ip(frame, [bTenso - 4, bTenso], [0, 1], OUT) * ip(frame, [bTenso + 2, bTenso + 8], [1, 0]);

  const trava = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const naZonaX = (x: number, r: number) => trava(x, zonaX + r + 4, zonaX + zonaW - r - 4);
  const naZonaY = (y: number, r: number) => trava(y, zonaY + r + 4, zonaY + zonaH - r - 4);

  const dPerfil = perfilTopo(c, G, perfilT0);
  const glow = `url(#${uid}-glow)`;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <ArvoreDefs id={uid} />
          <filter id={`${uid}-sombra`} x="-40%" y="-24%" width="180%" height="148%">
            <feGaussianBlur stdDeviation={scrimBlur} />
          </filter>
          <filter id={`${uid}-sombraf`} x="-60%" y="-30%" width="220%" height="160%">
            <feGaussianBlur stdDeviation={scrimBlurFilha} />
          </filter>
          <linearGradient id={`${uid}-sw`} x1="0" y1={frenteY - 70} x2="0" y2={frenteY}
                          gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
          <mask id={`${uid}-abre`} maskUnits="userSpaceOnUse"
                x={zonaX - 40} y={zonaY - 40} width={zonaW + 80} height={zonaH + 80}>
            <rect x={zonaX - 40} y={zonaY - 40} width={zonaW + 80} height={zonaH + 80}
                  fill={`url(#${uid}-sw)`} />
          </mask>
          <radialGradient id={`${uid}-fv`}>
            <stop offset="0%" stopColor={corDinheiro} stopOpacity="0.95" />
            <stop offset="52%" stopColor={corDinheiro} stopOpacity="0.28" />
            <stop offset="100%" stopColor={corDinheiro} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-fc`}>
            <stop offset="0%" stopColor={corFio} stopOpacity="0.9" />
            <stop offset="50%" stopColor={corFio} stopOpacity="0.24" />
            <stop offset="100%" stopColor={corFio} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-fo`}>
            <stop offset="0%" stopColor={corCorpo} stopOpacity="0.92" />
            <stop offset="52%" stopColor={corCorpo} stopOpacity="0.28" />
            <stop offset="100%" stopColor={corCorpo} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g mask={`url(#${uid}-abre)`} filter={`url(#${uid}-sombra)`} opacity={scrimOp * fade}>
          <g transform={`translate(${shakeX} ${shakeY})`}>
            <g transform={berco(g)}>
              <Tronco c={c} p={1} grossura={G * scrimGrossura} silhueta corSilhueta={scrimCor} raiz={false} />
            </g>
            {nasceFilha > 0.02 ? (
              <g transform={berco(gf)} filter={`url(#${uid}-sombraf)`}>
                <Tronco c={cf} p={1} grossura={filhaSombra} silhueta corSilhueta={scrimCor} raiz={false} />
                {pontas.map((p, i) => (

                  <path key={i} d={`M ${fq.x} ${fq.y} L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`}
                        stroke={scrimCor} strokeWidth={filhaCopaSw * 4} strokeLinecap="round" fill="none"
                        opacity={abreCopa} />
                ))}
              </g>
            ) : null}
            {noVivo ? (
              <>
                <path d={`M ${fioA.x.toFixed(1)} ${fioA.y.toFixed(1)} L ${fioB.x.toFixed(1)} ${fioB.y.toFixed(1)}`}
                      stroke={scrimCor} strokeWidth={15} strokeLinecap="round" fill="none" />
                <circle cx={noPos.x} cy={noPos.y} r={26 * noEsc} fill={scrimCor} />
              </>
            ) : null}
            {perfilVivo ? (
              <circle cx={perfilPos.x} cy={perfilPos.y + 30 * perfilS} r={44 * perfilS}
                      fill={scrimCor} opacity={perfilAlpha} />
            ) : null}
          </g>
        </g>

        {noVivo && fioLen > 8 ? (
          <g mask={`url(#${uid}-abre)`} opacity={fadeFio} transform={`translate(${shakeX} ${shakeY})`}>
            <Ramo
              c={c} de={fioA} para={fioB} cor={corFio}
              sw={(fioSw + fioDegrau * degrau) * (1 + 0.5 * brilhoFio)}
              arco={fioArco * (1 - tenso) * Math.min(1, fioLen / 70)}
              op={0.72 + 0.28 * tenso}
              pulso={pulsoFio}
            />
          </g>
        ) : null}

        <g mask={`url(#${uid}-abre)`} opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          <g transform={berco(g)}>
            <Tronco
              c={c} p={1} aneis={aneis} grossura={G} cor={corCorpo}
              pulsos={[
                0.05 + 0.95 * Math.max(0, ciclo(frame, 0, pulsoPeriodo)),
                0.05 + 0.95 * Math.max(0, ciclo(frame, Math.round(pulsoPeriodo / 2), pulsoPeriodo)),
              ]}
            />
          </g>

          {nasceFilha > 0.01 ? (
            <g transform={berco(gf)}>
              <Tronco c={cf} p={nasceFilha} aneis={0} grossura={1} cor={corFilha} raiz />
              <Copa c={cf} p={abreCopa} alcance={filhaAlcance} n={filhaGalhos} seed={filhaSeed}
                    abertura={filhaAbertura} cor={corFilha} sw={filhaCopaSw} />
              {pontas.map((p, i) => {
                const caindo = i === filhaGalhos - 1 && frame >= bVende;
                if (caindo) return null;
                const fp = frutoP(i);
                if (fp <= 0.01) return null;
                const inch = frutoEsc * (1 + 0.22 * (impB.pulse / Math.max(0.001, pulse)) * (i === 0 ? 1 : 0.5));
                return (
                  <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${inch.toFixed(3)})`}>
                    <Fruto c={cf} x={0} y={0} p={fp} cor={corDinheiro} glow={glow} />
                  </g>
                );
              })}
            </g>
          ) : null}

          {noVivo ? (
            <>
              {frame > bMiolo && frame < bClonar + 4
                ? Array.from({ length: rastro }, (_, k) => {
                    const q = noAt(frame - (k + 1) * 2);
                    return (
                      <g key={k} transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${noEsc.toFixed(3)})`}
                         opacity={0.26 - k * 0.07}>
                        <path d={losango(noA, noB)} fill="none" stroke={corCorpo} strokeWidth={noSw} />
                      </g>
                    );
                  })
                : null}
              <g transform={`translate(${noPos.x.toFixed(1)} ${noPos.y.toFixed(1)}) scale(${noEsc.toFixed(3)})`}>
                <path d={losango(noA, noB)} fill="none" stroke={corCorpo} strokeWidth={noSw}
                      strokeLinejoin="round" strokeOpacity={0.95 * contorno * (1 - vira)} />
                <path d={losango(noA, noB)} fill="none" stroke={corFilha} strokeWidth={noSw}
                      strokeLinejoin="round" strokeOpacity={0.95 * contorno * vira} />
                <path d={losango(noA * 0.52, noB * 0.52)} fill="none" stroke={corFio} strokeWidth={2.4}
                      strokeLinejoin="round" strokeOpacity={0.9 * miolo} />
              </g>
            </>
          ) : null}

          {frame >= bVende && caiOp > 0.01
            ? (() => {
                const pos = frutoIda(cai);
                return (
                  <g opacity={caiOp}>
                    {[1, 2, 3].map((k) => {
                      const q = frutoIda(Math.max(0, cai - k * 0.07));
                      return (
                        <circle key={k} cx={q.x} cy={q.y} r={7 - k} fill={corDinheiro}
                                fillOpacity={0.24 - k * 0.06} />
                      );
                    })}
                    <circle cx={pos.x} cy={pos.y} r={12} fill={corDinheiro} fillOpacity={0.16} />
                    <circle cx={pos.x} cy={pos.y} r={7} fill={corDinheiro} fillOpacity={0.5}
                            stroke={corDinheiro} strokeWidth={2.4} strokeOpacity={0.95} />
                  </g>
                );
              })()
            : null}

          {perfilVivo ? (
            <g transform={`translate(${perfilPos.x.toFixed(1)} ${(perfilPos.y + perfilRico).toFixed(1)}) scale(${perfilS.toFixed(3)}) translate(0 ${c.L})`}
               opacity={perfilAlpha}>
              <path d={dPerfil} fill="none" stroke={corCorpo}
                    strokeWidth={(c.sw * 3.6) / Math.max(0.05, perfilS)}
                    strokeOpacity={0.16} strokeLinecap="round" />
              <path d={dPerfil} fill="none" stroke={corCorpo}
                    strokeWidth={(c.sw * 1.15) / Math.max(0.05, perfilS)}
                    strokeOpacity={0.95} strokeLinecap="round" />
            </g>
          ) : null}

          {clarao > 0.01 ? (
            <circle cx={naZonaX(ancora.x, claraoR)} cy={naZonaY(ancora.y, claraoR)} r={claraoR}
                    fill={`url(#${uid}-fc)`} opacity={clarao * 0.9} />
          ) : null}
          {impB.flash > 0.004 ? (
            <circle cx={naZonaX(dPos.x, flashR)} cy={naZonaY(dPos.y - filhaH * 0.9, flashR)} r={flashR}
                    fill={`url(#${uid}-fv)`} opacity={impB.flash * 2.1} />
          ) : null}
          {impC.flash > 0.004 ? (
            <circle cx={naZonaX(perfilX, flashR * 0.8)} cy={naZonaY(perfilY + 14, flashR * 0.8)}
                    r={flashR * 0.8} fill={`url(#${uid}-fo)`} opacity={impC.flash * 1.8} />
          ) : null}
        </g>
      </svg>

      {frame >= bMonetiza && frame < bMonetiza + 24 ? (
        <div style={{

          position: "absolute", left: dPos.x - 42, top: dPos.y - filhaH - 12,
          width: 84, height: 104, overflow: "hidden", opacity: fade, pointerEvents: "none",
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={bMonetiza}
                    colors={[corDinheiro, corCorpo]} count={ricochete} spread={20} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
