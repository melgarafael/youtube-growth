import React from "react";
import {
  AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { arvoreGeo, berco, Copa, corpo, flanco, POSES, Ramo, Sulco, Tronco } from "./arvoreDoRepo";
import { Tr } from "./kitEnxameLoja";

export const carimboDeQuemComecouSchema = z.object({
  durF: z.number().int().default(168),
  transparent: z.boolean().default(true),
  pose: z
    .enum(["ZONA", "FULL", "CALHA", "BASE", "ILHA", "LATERAL", "COLUNA", "ZONA_CHEIA", "FAIXA", "ESTREITA"])
    .default("ZONA"),

  impactFrame: z.number().int().default(12),
  bCarimbo: z.number().int().default(42),
  bPrensa: z.number().int().default(89),
  bDissolve: z.number().int().default(117),
  dissolveF: z.number().int().default(12),
  bNeutro: z.number().int().default(145),
  bRespiro: z.number().int().default(156),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(12),
  sulcoAtrasoF: z.number().int().default(6),
  vCresceF: z.number().int().default(10),

  aneis: z.number().int().default(2),
  grossura: z.number().default(1.12),

  vT: z.number().default(0.42),
  vApiceY: z.number().default(-198),
  vArco: z.number().default(10),
  vCruza: z.number().default(11),
  vNoR: z.number().default(9),
  vSw: z.number().default(3.4),

  filhaCx: z.number().default(1854),
  filhaBase: z.number().default(430),
  filhaW: z.number().default(34),
  filhaH: z.number().default(60),
  filhaAlcance: z.number().default(46),
  filhaAbertura: z.number().default(1.4),
  filhaN: z.number().int().default(3),
  filhaSeed: z.number().default(5),
  filhaOp: z.number().default(0.72),
  filhaSw: z.number().default(3),

  fioDeX: z.number().default(104),
  fioDeY: z.number().default(-14),
  fioCtrlX: z.number().default(78),
  fioCtrlY: z.number().default(-150),
  fioSw: z.number().default(2.8),
  fioOp: z.number().default(0.72),
  fioPeriodo: z.number().int().default(24),
  rastroU: z.number().default(0.18),

  cRx: z.number().default(42),
  cRy: z.number().default(9),
  cH: z.number().default(16),
  cHasteW: z.number().default(12),
  cHasteH: z.number().default(26),
  cKnob: z.number().default(12),

  uIni: z.number().default(0.4),
  cEscIni: z.number().default(0.62),
  cSw: z.number().default(3.2),
  cFill: z.number().default(0.12),
  bandas: z.number().int().default(7),
  ghosts: z.number().int().default(3),

  shake: z.number().default(4),
  pulse: z.number().default(0.14),
  flashR: z.number().default(62),
  poeiraF: z.number().int().default(8),
  poeiraRx0: z.number().default(30),
  poeiraRx1: z.number().default(104),
  poeiraRy0: z.number().default(8),
  poeiraRy1: z.number().default(28),

  scrimOp: z.number().default(0.62),
  scrimBlur: z.number().default(9),
  scrimGrossura: z.number().default(1.25),
  scrimCor: z.string().default("#07090E"),

  zonaX: z.number().default(1540),
  zonaY: z.number().default(30),
  zonaW: z.number().default(360),
  zonaH: z.number().default(420),

  corCorpo: z.string().default(KIN.gold),
  corFio: z.string().default(KIN.cyan),
});
export const carimboDeQuemComecouDefaults: z.infer<typeof carimboDeQuemComecouSchema> =
  carimboDeQuemComecouSchema.parse({});

type P = { x: number; y: number };

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const bez = (a: P, k: P, b: P, u: number): P => {
  const m = 1 - u;
  return { x: m * m * a.x + 2 * m * u * k.x + u * u * b.x, y: m * m * a.y + 2 * m * u * k.y + u * u * b.y };
};

const bezSeg = (a: P, k: P, b: P, u0: number, u1: number, n = 14) => {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const p = bez(a, k, b, u0 + ((u1 - u0) * i) / n);
    d += `${i ? " L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return d;
};

const bowCtrl = (de: P, para: P, bend: number): P => {
  const dx = para.x - de.x, dy = para.y - de.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: (de.x + para.x) / 2 - (dy / len) * bend, y: (de.y + para.y) / 2 + (dx / len) * bend };
};

const rico = (frame: number, em: number, amp: number, vida = 14) => {
  const d = frame - em;
  if (d < 0 || d > vida) return 0;
  return Math.sin(d * 0.78) * amp * (1 - d / vida);
};

const elipseD = (cy: number, rx: number, ry: number) =>
  `M ${-rx} ${cy.toFixed(1)} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0`;

const paredeD = (rx: number, ry: number, h: number, n = 16) => {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const th = Math.PI - (Math.PI * i) / n;
    d += `${i ? " L" : "M"} ${(rx * Math.cos(th)).toFixed(1)} ${(ry * Math.sin(th)).toFixed(1)}`;
  }
  for (let i = 0; i <= n; i++) {
    const th = (Math.PI * i) / n;
    d += ` L ${(rx * Math.cos(th)).toFixed(1)} ${(-h + ry * Math.sin(th)).toFixed(1)}`;
  }
  return `${d} Z`;
};

export const MotionCarimboDeQuemComecou: React.FC<z.infer<typeof carimboDeQuemComecouSchema>> = ({
  durF, transparent, pose,
  impactFrame, bCarimbo, bPrensa, bDissolve, dissolveF, bNeutro, bRespiro,
  fadeInF, fadeOutF, sulcoAtrasoF, vCresceF,
  aneis, grossura,
  vT, vApiceY, vArco, vSw, vCruza, vNoR,
  filhaCx, filhaBase, filhaW, filhaH, filhaAlcance, filhaAbertura, filhaN, filhaSeed, filhaOp, filhaSw,
  fioDeX, fioDeY, fioCtrlX, fioCtrlY, fioSw, fioOp, fioPeriodo, rastroU,
  cRx, cRy, cH, cHasteW, cHasteH, cKnob, uIni, cEscIni, cSw, cFill, bandas, ghosts,
  shake, pulse, flashR, poeiraF, poeiraRx0, poeiraRx1, poeiraRy0, poeiraRy1,
  scrimOp, scrimBlur, scrimGrossura, scrimCor,
  zonaX, zonaY, zonaW, zonaH,
  corCorpo, corFio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u204";

  const impV = useImpact(frame, fps, impactFrame, { shake: shake * 0.35, pulse: pulse * 0.6, flashDur: 6 });
  const impP = useImpact(frame, fps, bPrensa, { shake, pulse });
  const shakeX = impV.shakeX + impP.shakeX;
  const shakeY = impV.shakeY + impP.shakeY;

  const entra = ip(frame, [0, fadeInF], [0, 1]);
  const sai = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const fade = entra * sai;

  const saiSulco = ip(frame, [durF - fadeOutF + sulcoAtrasoF, durF - 1], [1, 0]);

  const g = POSES[pose];
  const c = corpo(g);
  const G = grossura;

  const vP = Math.min(1, ip(frame, [impactFrame - vCresceF, impactFrame], [0, 1], SUCK));
  const vEsq = flanco(c, vT, -1, G);
  const vDir = flanco(c, vT, 1, G);

  const apiceY = vApiceY + rico(frame, impactFrame, 3.2);
  const apiceE: P = { x: vCruza, y: apiceY };
  const apiceD: P = { x: -vCruza, y: apiceY };

  const apice: P = {
    x: 0,
    y: vEsq.y + (Math.abs(vEsq.x) / Math.max(1, Math.abs(vEsq.x) + vCruza)) * (apiceY - vEsq.y),
  };
  const vRespira = frame >= bRespiro ? 1 + 0.045 * Math.sin((frame - bRespiro) * 0.34) : 1;
  const kEsq = bowCtrl(vEsq, apiceE, -vArco);
  const kDir = bowCtrl(vDir, apiceD, vArco);
  const vEsqD = `M ${vEsq.x.toFixed(1)} ${vEsq.y.toFixed(1)} Q ${kEsq.x.toFixed(1)} ${kEsq.y.toFixed(1)} ${apiceE.x.toFixed(1)} ${apiceE.y.toFixed(1)}`;
  const vDirD = `M ${vDir.x.toFixed(1)} ${vDir.y.toFixed(1)} Q ${kDir.x.toFixed(1)} ${kDir.y.toFixed(1)} ${apiceD.x.toFixed(1)} ${apiceD.y.toFixed(1)}`;

  const sulcoY = -c.passo * 0.45;
  const sulcoR = c.W * G * 0.3;
  const fioDe: P = { x: fioDeX, y: fioDeY };
  const fioCtrl: P = { x: fioCtrlX, y: fioCtrlY };

  const quedaY = sulcoR * 1.7;
  const fioPara: P = { x: 0, y: sulcoY - quedaY };
  const fioD = `M ${fioDe.x} ${fioDe.y} Q ${fioCtrl.x} ${fioCtrl.y} ${fioPara.x} ${fioPara.y.toFixed(1)}`;

  const uAt = (f: number) => ip(f, [bCarimbo, bPrensa], [uIni, 1], SUCK);

  const posAt = (f: number): P => {
    const uu = uAt(f);
    const p = bez(fioDe, fioCtrl, fioPara, uu);
    return { x: p.x, y: p.y + quedaY * ip(uu, [0.82, 1], [0, 1]) };
  };
  const u = uAt(frame);
  const vel = Math.max(0, uAt(frame) - uAt(frame - 1));
  const pos = posAt(frame);

  const carimboVivo = frame >= bCarimbo && frame < bDissolve + dissolveF + 10;

  const nasce = ip(frame, [bCarimbo, bPrensa], [cEscIni, 1]);
  const escC = Math.min(1.2, nasce) * (1 + 0.9 * impP.pulse);

  const fase = ((frame % (fioPeriodo * 2)) / fioPeriodo) % 2;
  const uPulso = fase < 1 ? fase : 2 - fase;
  const fioPulsando = frame < bCarimbo - 2 || frame > bPrensa + 8;

  const sulcoP = ip(frame, [bDissolve - 6, bDissolve + 2], [0, 1], SNAP);
  const sulcoOp = 0.5 + 0.5 * ip(frame, [bDissolve, bDissolve + dissolveF], [0, 1], OUT);
  const corSulco = interpolateColors(
    Math.max(bDissolve, Math.min(bNeutro, frame)), [bDissolve, bNeutro], [corCorpo, corFio],
  );

  const gf = arvoreGeo(filhaCx, filhaBase, filhaW, filhaH);
  const cf = corpo(gf);

  const trava = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const peX = trava(g.cx, zonaX + flashR + 6, zonaX + zonaW - flashR - 6);
  const peY = trava(g.base + sulcoY, zonaY + flashR + 6, zonaY + zonaH - flashR - 6);
  const poeira = ip(frame, [bPrensa, bPrensa + poeiraF], [0, 1], OUT);

  const sombraF = `url(#${uid}-sombra)`;

  const carimbo = (cor: string, opBase: number, sombra: boolean) => (
    <>
      {!sombra ? <path d={paredeD(cRx, cRy, cH)} fill={cor} fillOpacity={cFill * opBase} stroke="none" /> : null}
      {sombra ? (
        <>
          <path d={paredeD(cRx, cRy, cH)} fill={cor} />
          <path d={elipseD(-cH, cRx, cRy)} fill={cor} />
          <path d={`M ${-cHasteW / 2} ${-cH} L ${-cHasteW * 0.42} ${-cH - cHasteH} L ${cHasteW * 0.42} ${-cH - cHasteH} L ${cHasteW / 2} ${-cH} Z`} fill={cor} />
          <ellipse cx={0} cy={-cH - cHasteH - cKnob * 0.7} rx={cKnob * 1.15} ry={cKnob * 0.95} fill={cor} />
        </>
      ) : (
        <>
          <Tr d={elipseD(0, cRx, cRy)} cor={cor} sw={cSw + 0.8} op={0.96 * opBase} halo={3.2} />
          <Tr d={`M ${-cRx} ${-cH} L ${-cRx} 0`} cor={cor} sw={cSw} op={0.92 * opBase} halo={3.0} />
          <Tr d={`M ${cRx} ${-cH} L ${cRx} 0`} cor={cor} sw={cSw} op={0.92 * opBase} halo={3.0} />
          <Tr d={elipseD(-cH, cRx, cRy)} cor={cor} sw={cSw} op={0.88 * opBase} halo={3.0} />
          <Tr d={`M ${-cHasteW / 2} ${-cH} L ${-cHasteW * 0.42} ${-cH - cHasteH} L ${cHasteW * 0.42} ${-cH - cHasteH} L ${cHasteW / 2} ${-cH}`}
              cor={cor} sw={cSw} op={0.9 * opBase} halo={3.0} />
          <Tr d={elipseD(-cH - cHasteH - cKnob * 0.7, cKnob, cKnob * 0.8)} cor={cor} sw={cSw + 0.6}
              op={0.94 * opBase} halo={3.0} />
        </>
      )}
    </>
  );

  const topoC = -cH - cHasteH - cKnob * 1.6;
  const baseC = cRy + 6;
  const altB = (baseC - topoC) / Math.max(1, bandas);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <filter id={`${uid}-sombra`} x="-45%" y="-35%" width="190%" height="175%">
            <feGaussianBlur stdDeviation={scrimBlur} />
          </filter>
          <radialGradient id={`${uid}-fl`}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          {Array.from({ length: Math.max(1, bandas) }, (_, i) => (
            <clipPath key={i} id={`${uid}-b${i}`}>
              <rect x={-cRx - 14} y={topoC + i * altB} width={2 * cRx + 28} height={altB + 0.6} />
            </clipPath>
          ))}
        </defs>

        <g filter={sombraF} opacity={scrimOp * fade}>
          <g transform={`translate(${shakeX} ${shakeY})`}>
            <g transform={berco(g)}>
              <Tronco c={c} p={1} grossura={G * scrimGrossura} silhueta corSilhueta={scrimCor} raiz={false} />
              {vP > 0.02 ? (
                <g transform={`scale(${vRespira.toFixed(4)})`}>
                  <path d={vEsqD} stroke={scrimCor} strokeWidth={28} fill="none" strokeLinecap="round"
                        pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - vP)} />
                  <path d={vDirD} stroke={scrimCor} strokeWidth={28} fill="none" strokeLinecap="round"
                        pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - vP)} />
                  {vP > 0.98 ? <circle cx={apice.x} cy={apice.y} r={vNoR * 1.6} fill={scrimCor} /> : null}
                </g>
              ) : null}
              <path d={fioD} stroke={scrimCor} strokeWidth={24} fill="none" strokeLinecap="round" />
              {sulcoP > 0.02 ? (
                <circle cx={0} cy={sulcoY} r={sulcoR * 0.95} fill={scrimCor} opacity={sulcoP * saiSulco * sulcoOp} />
              ) : null}
              {carimboVivo ? (
                <g transform={`translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)}) scale(${escC.toFixed(3)})`}>
                  {carimbo(scrimCor, 1, true)}
                </g>
              ) : null}
            </g>
            <g transform={berco(gf)}>
              <Tronco c={cf} p={1} grossura={2.2} silhueta corSilhueta={scrimCor} raiz={false} />
              <Copa c={cf} p={1} alcance={filhaAlcance} n={filhaN} abertura={filhaAbertura}
                    seed={filhaSeed} cor={scrimCor} sw={24} />
            </g>
          </g>
        </g>

        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          <g transform={berco(gf)} opacity={filhaOp}>
            <Tronco c={cf} p={1} aneis={0} cor={corCorpo} raiz={false} />
            <Copa c={cf} p={1} alcance={filhaAlcance} n={filhaN} abertura={filhaAbertura}
                  seed={filhaSeed} cor={corCorpo} sw={filhaSw} />
          </g>

          <g transform={berco(g)}>
            <Tronco
              c={c} p={1} aneis={aneis} grossura={G} cor={corCorpo}
              pulsos={frame >= 16 && frame <= 44 ? [(frame - 16) / 28] : []}
            />

            <Tr d={fioD} cor={corFio} sw={fioSw} op={fioOp} halo={3.2} />
            {fioPulsando ? (
              <Tr d={bezSeg(fioDe, fioCtrl, fioPara, Math.max(0, uPulso - 0.06), Math.min(1, uPulso + 0.06), 6)}
                  cor={corFio} sw={fioSw * 1.7} op={0.95} halo={2.6} />
            ) : null}

            {vP > 0.02 ? (
              <g transform={`scale(${vRespira.toFixed(4)})`}>
                <Ramo c={c} de={vEsq} para={apiceE} p={vP} arco={-vArco} cor={corCorpo} sw={vSw} />
                <Ramo c={c} de={vDir} para={apiceD} p={vP} arco={vArco} cor={corCorpo} sw={vSw} />
                {vP > 0.98 ? (
                  <g opacity={ip(frame, [impactFrame, impactFrame + 4], [0, 1], OUT)
                              * ip(frame, [impactFrame + 14, impactFrame + 30], [1, 0.3])}>
                    <circle cx={apice.x} cy={apice.y} r={vNoR * 2.1} fill={corFio} fillOpacity={0.16} />
                    <circle cx={apice.x} cy={apice.y} r={vNoR * (1 + 0.5 * impV.pulse / Math.max(0.001, pulse))}
                            fill={corFio} fillOpacity={0.9} stroke={corFio} strokeWidth={2.4} strokeOpacity={0.95} />
                  </g>
                ) : null}
              </g>
            ) : null}

            {sulcoP > 0.02 ? (
              <g opacity={saiSulco * sulcoOp}>
                <Sulco c={c} p={sulcoP} cor={corSulco} grossura={G} />
              </g>
            ) : null}

            {frame >= bCarimbo && u < 0.999 ? (
              <Tr d={bezSeg(fioDe, fioCtrl, fioPara, Math.max(0, u - rastroU), u, 10)}
                  cor={corFio} sw={fioSw * 1.5} op={0.9} halo={2.8} />
            ) : null}

            {carimboVivo ? (
              <>
                {frame < bPrensa
                  ? Array.from({ length: Math.max(0, ghosts) }, (_, i) => {
                      const gp = posAt(frame - (i + 1) * 2.6);
                      const gop = Math.min(1, vel * 34) * (0.30 - i * 0.08);
                      if (gop <= 0.01) return null;
                      return (
                        <g key={i} opacity={gop}
                           transform={`translate(${gp.x.toFixed(1)} ${gp.y.toFixed(1)}) scale(${escC.toFixed(3)})`}>
                          {carimbo(corCorpo, 1, false)}
                        </g>
                      );
                    })
                  : null}
                <g transform={`translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)}) scale(${escC.toFixed(3)})`}>
                  {Array.from({ length: Math.max(1, bandas) }, (_, i) => {

                    const t0 = bDissolve + (i * dissolveF) / Math.max(1, bandas);
                    const morre = ip(frame, [t0, t0 + 6], [0, 1], OUT);
                    if (morre >= 0.999) return null;
                    return (
                      <g key={i} clipPath={`url(#${uid}-b${i})`}
                         transform={`translate(${(morre * (i % 2 ? 3 : -3)).toFixed(1)} ${(-morre * 7).toFixed(1)})`}
                         opacity={1 - morre}>
                        {carimbo(corCorpo, 1, false)}
                      </g>
                    );
                  })}
                </g>
              </>
            ) : null}

            {frame >= bPrensa && poeira < 1 ? (
              <ellipse
                cx={0} cy={sulcoY}
                rx={poeiraRx0 + (poeiraRx1 - poeiraRx0) * poeira}
                ry={poeiraRy0 + (poeiraRy1 - poeiraRy0) * poeira}
                fill="none" stroke={corCorpo} strokeWidth={5 - 3.4 * poeira}
                strokeOpacity={0.85 * (1 - poeira)}
              />
            ) : null}
          </g>

          {impP.flash > 0.004 ? (
            <circle cx={peX} cy={peY} r={flashR} fill={`url(#${uid}-fl)`} opacity={impP.flash * 2.2} />
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
