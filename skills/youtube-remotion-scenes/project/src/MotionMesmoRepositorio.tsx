import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Anel, anelY, ArvoreDefs, berco, corpo, flanco, POSES, Ramo, Tronco } from "./arvoreDoRepo";

export const mesmoRepositorioSchema = z.object({
  durF: z.number().int().default(170),
  transparent: z.boolean().default(true),
  pose: z
    .enum(["ZONA", "FULL", "CALHA", "BASE", "ILHA", "LATERAL", "COLUNA", "ZONA_CHEIA", "FAIXA", "ESTREITA"])
    .default("ZONA"),

  impactFrame: z.number().int().default(12),
  bVender: z.number().int().default(27),
  bMitose: z.number().int().default(35),
  bColar: z.number().int().default(54),
  bRespiro: z.number().int().default(74),
  bTenso: z.number().int().default(86),
  bPulsos: z.number().int().default(98),
  bInverte: z.number().int().default(131),
  bFecha: z.number().int().default(142),
  abreF: z.number().int().default(8),
  extrudeF: z.number().int().default(10),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(14),
  staggerF: z.number().int().default(3),

  aneis: z.number().int().default(2),
  grossura0: z.number().default(1),
  grossura1: z.number().default(1.12),

  nosX: z.array(z.number()).default([108, 104, 90, 64]),
  nosY: z.array(z.number()).default([-62, -136, -212, -284]),
  pousoX: z.array(z.number()).default([-42, -14, 14, 42]),
  ramoLen: z.number().default(40),
  noA: z.number().default(19),
  noB: z.number().default(23),
  noSw: z.number().default(4),
  noEscPouso: z.number().default(0.76),
  fioSw: z.number().default(2.6),
  verdeR: z.number().default(9),

  scrimOp: z.number().default(0.78),
  scrimBlur: z.number().default(9),
  scrimGrossura: z.number().default(1.55),
  scrimCor: z.string().default("#07090E"),

  zonaX: z.number().default(1540),
  zonaY: z.number().default(30),
  zonaW: z.number().default(360),
  zonaH: z.number().default(420),

  shake: z.number().default(2),
  pulse: z.number().default(0.12),
  flashR: z.number().default(62),
  ricochete: z.number().int().default(10),

  corCorpo: z.string().default(KIN.gold),
  corFio: z.string().default(KIN.cyan),
  corDinheiro: z.string().default(KIN.green),
});
export const mesmoRepositorioDefaults: z.infer<typeof mesmoRepositorioSchema> =
  mesmoRepositorioSchema.parse({});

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

export const MotionMesmoRepositorio: React.FC<z.infer<typeof mesmoRepositorioSchema>> = ({
  durF, transparent, pose,
  impactFrame, bVender, bMitose, bColar, bRespiro, bTenso, bPulsos, bInverte, bFecha,
  abreF, extrudeF, fadeInF, fadeOutF, staggerF,
  aneis, grossura0, grossura1,
  nosX, nosY, pousoX, ramoLen, noA, noB, noSw, noEscPouso, fioSw, verdeR,
  scrimOp, scrimBlur, scrimGrossura, scrimCor,
  zonaX, zonaY, zonaW, zonaH,
  shake, pulse, flashR, ricochete,
  corCorpo, corFio, corDinheiro,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u201";

  const impA = useImpact(frame, fps, impactFrame, { shake: shake * 0.7, pulse: pulse * 0.8, flashDur: 6 });
  const impB = useImpact(frame, fps, bMitose, { shake, pulse });
  const impC = useImpact(frame, fps, bFecha, { shake: shake * 1.2, pulse: pulse * 1.2 });
  const shakeX = impA.shakeX + impB.shakeX + impC.shakeX;
  const shakeY = impA.shakeY + impB.shakeY + impC.shakeY;

  const entra = ip(frame, [0, fadeInF], [0, 1]);
  const sai = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const fade = entra * sai;

  const g = POSES[pose];
  const c = corpo(g);
  const abre = ip(frame, [0, abreF], [0, 1], SUCK);
  const extrude = ip(frame, [0, extrudeF], [0, 1], OUT);
  const GR = grossura0 + (grossura1 - grossura0) * ip(frame, [bFecha - 4, bFecha], [0, 1], SNAP);
  const respira =
    1 + 0.02 * (frame >= bRespiro && frame < bPulsos ? Math.sin((frame - bRespiro) * 0.27) : 0);
  const tenso = ip(frame, [bTenso, bTenso + 7], [0, 1], OUT);

  const O = flanco(c, -anelY(c, 0) / c.L, 1);
  const bojo = Math.min(c.W * 0.16, c.passo * 0.42);
  const r0 = Math.abs(flanco(c, -anelY(c, 0) / c.L, -1).x) * 0.82;

  const arcoY = (x: number) => {
    const u = Math.max(0, Math.min(1, (x / r0 + 1) / 2));
    return anelY(c, 0) + 2 * u * (1 - u) * bojo;
  };

  const nos = [0, 1, 2, 3].map((i) => {
    const alvo = { x: nosX[i] ?? 0, y: nosY[i] ?? 0 };
    const dx = alvo.x - O.x, dy = alvo.y - O.y;
    const len = Math.hypot(dx, dy) || 1;
    const tip = { x: O.x + (dx / len) * ramoLen, y: O.y + (dy / len) * ramoLen };

    const sai0 = i === 0 ? impactFrame - 8 : i === 1 ? bVender - 8 : i === 2 ? bMitose : bColar - 10;
    const chega = i === 0 ? impactFrame : i === 1 ? bVender : i === 2 ? bMitose + 12 : bColar;
    const gesta = i === 2 ? ip(frame, [bVender + 4, bMitose], [0, 1], OUT) : 1;
    const voa = ip(frame, [sai0, chega], [0, 1], i === 3 ? SNAP : SUCK);

    const mae = { x: nosX[1] ?? 0, y: nosY[1] ?? 0 };
    const broto = { x: mae.x - noA * 0.15, y: mae.y - noB * 1.75 };
    const de = i === 2
      ? { x: mae.x + (broto.x - mae.x) * gesta, y: mae.y + (broto.y - mae.y) * gesta }
      : tip;

    const pousa = ip(frame, [bInverte, bFecha - 6 + i * 2], [0, 1], SUCK);
    const px = pousoX[i] ?? 0;
    const noAnel = { x: px, y: arcoY(px) };
    const alvoPouso = { x: px, y: arcoY(px) - 4 };

    const orb = frame >= bRespiro && frame < bTenso ? (frame - bRespiro) * 0.16 : 0;
    const orbX = orb ? Math.cos(orb + i) * 3 : 0;
    const orbY = orb ? Math.sin(orb + i) * 3 : 0;

    const wob = rico(frame, chega, 3) + rico(frame, bFecha - 6 + i * 2, 2.4);
    const voando = { x: de.x + (alvo.x - de.x) * voa, y: de.y + (alvo.y - de.y) * voa };
    const x = voando.x + (alvoPouso.x - voando.x) * pousa + orbX * (1 - pousa) + wob * (1 - pousa);
    const y = voando.y + (alvoPouso.y - voando.y) * pousa + orbY * (1 - pousa) - wob * 0.4;

    const folego = frame > bFecha ? 1 + 0.035 * Math.sin((frame - bFecha) * 0.19 + i) : 1;
    const esc = (i === 2 ? 0.34 + 0.66 * gesta : Math.min(1, 0.42 + 0.58 * ip(frame, [sai0, sai0 + 7], [0, 1], OUT)))
      * (1 - (1 - noEscPouso) * pousa) * folego;
    const vivo = i === 2 ? gesta > 0.02 : frame >= sai0;

    const raizFio = { x: tip.x + (noAnel.x - tip.x) * pousa, y: tip.y + (noAnel.y - tip.y) * pousa };
    const fioLen = Math.hypot(x - raizFio.x, y - raizFio.y);
    const pulsoFio =
      frame >= bFecha ? -1
        : frame >= bInverte ? 1 - Math.max(0, ciclo(frame, bInverte + i * 3, 12))
        : frame < bPulsos ? -1 : ciclo(frame, bPulsos + i * 4, 17);
    const ramoPara = { x: tip.x + (O.x - tip.x) * pousa * 0.8, y: tip.y + (O.y - tip.y) * pousa * 0.8 };

    return { alvo, tip, raizFio, ramoPara, x, y, esc, vivo, voa, gesta, pousa, fioLen, pulsoFio, sai0 };
  });

  const ringPulse = ip(frame, [bFecha - 3, bFecha, bFecha + 10], [0.85, 1, 0.85]);
  const anelBase = { x: g.cx, y: g.base + anelY(c, 0) };

  const trava = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const naZonaX = (x: number) => trava(x, zonaX + flashR + 6, zonaX + zonaW - flashR - 6);
  const naZonaY = (y: number) => trava(y, zonaY + flashR + 6, zonaY + zonaH - flashR - 6);

  const sombraF = `url(#${uid}-sombra)`;
  const glow = `url(#${uid}-glow)`;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <ArvoreDefs id={uid} />
          <filter id={`${uid}-sombra`} x="-30%" y="-18%" width="160%" height="136%">
            <feGaussianBlur stdDeviation={scrimBlur} />
          </filter>
          <clipPath id={`${uid}-abre`}>
            <rect x={zonaX} y={g.base + 30 - (g.h + 90) * abre} width={zonaW} height={(g.h + 90) * abre} />
          </clipPath>
          <radialGradient id={`${uid}-fl`}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-fo`}>
            <stop offset="0%" stopColor={corCorpo} stopOpacity="0.95" />
            <stop offset="52%" stopColor={corCorpo} stopOpacity="0.30" />
            <stop offset="100%" stopColor={corCorpo} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g filter={sombraF} opacity={scrimOp * fade}>
          <g clipPath={`url(#${uid}-abre)`}>
            <g transform={`${berco(g)} translate(${shakeX} ${shakeY}) scale(${respira} 1)`}>
              <Tronco c={c} p={1} grossura={GR * scrimGrossura} silhueta corSilhueta={scrimCor} raiz={false} />
            </g>
            <g transform={`${berco(g)} translate(${shakeX} ${shakeY})`}>
              {nos.map((n, i) =>
                !n.vivo ? null : (
                  <g key={i}>
                    <path
                      d={`M ${n.raizFio.x.toFixed(1)} ${n.raizFio.y.toFixed(1)} L ${n.x.toFixed(1)} ${n.y.toFixed(1)}`}
                      stroke={scrimCor} strokeWidth={14} strokeLinecap="round" fill="none"
                    />
                    <g transform={`translate(${n.x.toFixed(1)} ${n.y.toFixed(1)}) scale(${(n.esc * 1.3).toFixed(3)})`}>
                      <path d={losango(noA, noB)} fill={scrimCor} />
                    </g>
                  </g>
                ),
              )}
              <path
                d={`M ${O.x.toFixed(1)} ${O.y.toFixed(1)} L ${(O.x - c.W * 0.5).toFixed(1)} ${O.y.toFixed(1)}`}
                stroke={scrimCor} strokeWidth={26} strokeLinecap="round" fill="none"
              />
            </g>
          </g>
        </g>

        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          <g transform={berco(g)}>
            <g transform={`scale(${respira} 1)`}>
              <Tronco
                c={c} p={extrude} aneis={0} grossura={GR} cor={corCorpo}
                pulsos={frame > extrudeF ? [0.16 + 0.84 * Math.max(0, ciclo(frame, extrudeF, 46))] : []}
              />
              {Array.from({ length: Math.max(0, aneis) }, (_, i) => (
                <Anel
                  key={i} c={c} i={i} cor={corCorpo} grossura={GR}
                  p={ip(frame, [staggerF * 2 + i * staggerF, staggerF * 2 + i * staggerF + 6], [0, 1], OUT)}
                  op={(i === 0 ? 0.95 : 0.85) * (i === 0 ? ringPulse : 1)}
                />
              ))}
              {frame > bFecha ? (() => {
                const u = ciclo(frame, bFecha, 34);
                const ax = r0 * (2 * u - 1);
                const ay = anelY(c, 0) + 2 * u * (1 - u) * bojo;
                return (
                  <g opacity={ip(frame, [bFecha, bFecha + 6], [0, 1], OUT)}>
                    <circle cx={ax} cy={ay + 15} r={12} fill={corFio} fillOpacity={0.18} />
                    <circle cx={ax} cy={ay + 15} r={5.5} fill={corFio} fillOpacity={0.95} />
                  </g>
                );
              })() : null}
            </g>

            {nos.map((n, i) => {
              if (!n.vivo) return null;
              const pesc = 1 + 0.16 * (i === 0 ? impA.pulse : i === 2 ? impB.pulse : 0) / Math.max(0.001, pulse);
              return (
                <g key={i}>
                  <Ramo
                    c={c} de={O} para={n.ramoPara} cor={corCorpo} sw={2.6}
                    p={ip(frame, [n.sai0, n.sai0 + 7], [0, 1], OUT)}
                  />
                  {(n.voa > 0.02 || n.pousa > 0.02) && n.fioLen > 9 ? (
                    <Ramo
                      c={c} de={n.raizFio} para={{ x: n.x, y: n.y }} cor={corFio}
                      sw={fioSw + 0.9 * tenso} arco={n.fioLen * 0.14 * (1 - tenso)}
                      op={0.72 + 0.28 * tenso} pulso={n.pulsoFio}
                    />
                  ) : null}
                  <g transform={`translate(${n.x.toFixed(1)} ${n.y.toFixed(1)}) scale(${(n.esc * pesc).toFixed(3)})`}>
                    <path
                      d={losango(noA, noB)} fill="none" stroke={corCorpo}
                      strokeWidth={noSw} strokeLinejoin="round" strokeOpacity={0.95}
                    />
                    <path
                      d={losango(noA * 0.52, noB * 0.52)} fill="none" stroke={corFio}
                      strokeWidth={2.2} strokeLinejoin="round" strokeOpacity={0.55 + 0.4 * tenso}
                    />
                    {i === 1 && frame >= bVender + 4 ? (
                      <g filter={glow} opacity={ip(frame, [bVender + 4, bVender + 11], [0, 1], OUT)}>
                        <circle cx={noA} cy={0} r={verdeR * 1.9} fill={corDinheiro} fillOpacity={0.16} />
                        <circle cx={noA} cy={0} r={verdeR} fill={corDinheiro} fillOpacity={0.62}
                                stroke={corDinheiro} strokeWidth={2.4} strokeOpacity={0.95} />
                      </g>
                    ) : null}
                  </g>
                </g>
              );
            })}
          </g>

          {impB.flash > 0.004 ? (
            <circle cx={naZonaX(g.cx + (nos[1]?.alvo.x ?? 0))} cy={naZonaY(g.base + (nos[1]?.alvo.y ?? 0))}
                    r={flashR} fill={`url(#${uid}-fl)`} opacity={impB.flash * 2.2} />
          ) : null}
          {impC.flash > 0.004 ? (
            <circle cx={naZonaX(anelBase.x)} cy={naZonaY(anelBase.y)} r={flashR}
                    fill={`url(#${uid}-fo)`} opacity={impC.flash * 2.2} />
          ) : null}
        </g>
      </svg>

      {frame >= bFecha && frame < bFecha + 26 ? (
        <div style={{
          position: "absolute", left: anelBase.x - 64, top: anelBase.y - 64,
          width: 128, height: 128, overflow: "hidden", opacity: fade, pointerEvents: "none",
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={bFecha}
                    colors={[corCorpo, corFio]} count={ricochete} spread={26} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
