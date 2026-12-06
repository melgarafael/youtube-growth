import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import {
  APAGADO,
  BolhaLead,
  CAM_PARADA,
  camera,
  camLocal,
  ROTEADOR,
  Roteador,
  Rotulo,
  transf,
  type Pose,
} from "./timeAgencia";
import { ScrimBox } from "./scrimBox";

export const POSE_ROTEADORES: Pose = { x: 30, y: 710, escala: 1.5 };

const BOCA = { x0: 293.333, w: 116.667, h: 32 };
const BOCA_CY = [92, 130, 168] as const;
type Boca = "cima" | "meio" | "baixo";
const IDX: Record<Boca, number> = { cima: 0, meio: 1, baixo: 2 };

const ANG = BOCA_CY.map((cy) => (Math.atan2(cy - ROTEADOR.cy, BOCA.x0 - ROTEADOR.cx) * 180) / Math.PI);
const AGULHA_12H = -90;

const TILE_N = { cx: 510, cy: 152, w: 126.667, h: 73.333 };

const trilho = (i: number) => {
  const y = BOCA_CY[i]!;
  const x0 = ROTEADOR.cx + ROTEADOR.r + 2;
  return `M${x0} ${ROTEADOR.cy} C${x0 + 34} ${ROTEADOR.cy} ${BOCA.x0 - 34} ${y} ${BOCA.x0} ${y}`;
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const oClassificadorErraEAcertaSchema = z.object({
  durF: z.number().int().default(159),

  impactFrame: z.number().int().default(12),

  picoF: z.number().int().default(128),
  boca: z.enum(["cima", "meio", "baixo"]).default("meio"),
  rotulo: z.string().default(""),
  scrimOp: z.number().default(0.9),
  fadeOutF: z.number().int().default(8),
  transparent: z.boolean().default(true),
});
export type OClassificadorErraEAcertaProps = z.infer<typeof oClassificadorErraEAcertaSchema>;
export const oClassificadorErraEAcertaDefaults: OClassificadorErraEAcertaProps =
  oClassificadorErraEAcertaSchema.parse({});

const BocaPeca: React.FC<{
  i: number; nasce: number; aberta: number; apaga: number; cor: string; filtro: string; erro: number;
}> = ({ i, nasce, aberta, apaga, cor, filtro, erro }) => {
  const cy = BOCA_CY[i]!;
  const n = c01(nasce);
  if (n <= 0.002) return null;
  const h = BOCA.h + 8 * c01(aberta);
  const y = cy - BOCA.h / 2;
  const tinta = apaga > 0.5 ? APAGADO : cor;
  const sc = 0.72 + 0.28 * Math.min(n * 1.25, 1.1);
  const lam = 6;
  return (
    <g opacity={c01(n * 1.6)} transform={`translate(${BOCA.x0 + BOCA.w / 2} ${cy}) scale(${sc}) translate(${-(BOCA.x0 + BOCA.w / 2)} ${-cy})`}>
      <rect x={BOCA.x0 - 6} y={y - 6} width={BOCA.w + 12} height={h + 12} rx={7} fill={KIN.bg} opacity={0.9} />
      <rect x={BOCA.x0} y={y} width={BOCA.w} height={h} rx={3}
            fill={cor} fillOpacity={0.42 * c01(aberta)} filter={aberta > 0.4 ? filtro : undefined} />
      {Array.from({ length: lam }, (_, k) => {
        const passo = BOCA.h / lam;
        const yy = y + 2.4 + k * passo - c01(aberta) * k * passo * 0.92;
        return (
          <rect key={k} x={BOCA.x0 + 3} y={yy} width={BOCA.w - 6} height={passo * 0.62}
                fill={tinta} opacity={(0.34 + 0.5 * (1 - c01(aberta))) * (apaga > 0.5 ? 0.55 : 1)} />
        );
      })}
      <rect x={BOCA.x0} y={y} width={BOCA.w} height={h} rx={3} fill="none" stroke={tinta} strokeWidth={2.6} />
      {erro > 0.004 && (
        <g stroke={KIN.red} strokeWidth={3} strokeLinecap="round" opacity={c01(erro)}>
          <line x1={BOCA.x0 + 10} y1={y + 5} x2={BOCA.x0 + 10 + (BOCA.w - 20) * c01(erro * 1.4)}
                y2={y + 5 + (BOCA.h - 10) * c01(erro * 1.4)} />
          <line x1={BOCA.x0 + BOCA.w - 10} y1={y + 5} x2={BOCA.x0 + BOCA.w - 10 - (BOCA.w - 20) * c01(erro * 1.4 - 0.3)}
                y2={y + 5 + (BOCA.h - 10) * c01(erro * 1.4 - 0.3)} />
        </g>
      )}
    </g>
  );
};

const TileAgente: React.FC<{
  p: number; dx: number; pulsa: number; vida: number; rotulo: string; filtro: string; absorve: number;
}> = ({ p, dx, pulsa, vida, rotulo, filtro, absorve }) => {
  if (p <= 0.002) return null;
  const sc = 0.62 + 0.38 * Math.min(p * 1.3, 1.1);
  const x = TILE_N.cx - TILE_N.w / 2;
  const y = TILE_N.cy - TILE_N.h / 2;
  return (
    <g opacity={c01(p * 1.7)} transform={`translate(${TILE_N.cx + dx} ${TILE_N.cy}) scale(${sc * (1 + 0.05 * pulsa)}) translate(${-TILE_N.cx} ${-TILE_N.cy})`}>
      <rect x={x - 5} y={y - 5} width={TILE_N.w + 10} height={TILE_N.h + 10} rx={11} fill={KIN.bg} opacity={0.92} />
      <rect x={x} y={y} width={TILE_N.w} height={TILE_N.h} rx={8} fill={KIN.cyan} fillOpacity={0.1 + 0.26 * absorve}
            stroke={KIN.cyan} strokeWidth={2.8} filter={absorve > 0.3 ? filtro : undefined} />
      <g transform={`translate(${x + 26} ${TILE_N.cy - 12})`}>
        <Glifo nome="etiquetapreco" cor={KIN.cyan} tam={34} peso={1.8} />
      </g>
      <circle cx={x + TILE_N.w - 13} cy={y + 13} r={4.4 + 1.6 * vida} fill={KIN.green} opacity={0.55 + 0.45 * vida} filter={filtro} />
      {rotulo !== "" && (
        <Rotulo x={x + 12} y={y + TILE_N.h - 8} linhas={[rotulo]} fs={26} peso={800} cor={KIN.gold} baseline="auto" />
      )}
    </g>
  );
};

export const MotionOClassificadorErraEAcerta: React.FC<OClassificadorErraEAcertaProps> = ({
  durF, impactFrame, picoF, boca, rotulo, scrimOp, fadeOutF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const alvo = IDX[boca];
  const nascendo = boca === "meio";

  const fade = interpolate(frame, [durF - 1 - fadeOutF, durF - 1], [1, 0], clamp);

  const entrada = nascendo
    ? interpolate(frame, [impactFrame, impactFrame + 12], [0, 1], { ...clamp, easing: SNAP })
    : interpolate(frame, [0, 5], [0, 1], { ...clamp, easing: OUT });
  const scrimIn = nascendo ? interpolate(frame, [10, 20], [0, 1], { ...clamp, easing: OUT }) : entrada;

  const NASC = [49, 70, 99];
  const nasceBoca = (i: number) =>
    nascendo ? interpolate(frame, [NASC[i]!, NASC[i]! + 10], [0, 1], { ...clamp, easing: SNAP }) : entrada;
  const trilhoP = (i: number) =>
    nascendo ? interpolate(frame, [NASC[i]! + 2, NASC[i]! + 7], [0, 1], clamp) : 1;

  let agulha: number;
  let rastro = 0;
  if (nascendo) {
    const vai = interpolate(frame, [picoF - 12, picoF - 3], [AGULHA_12H, ANG[alvo]! + 12], { ...clamp, easing: SUCK });
    const trava = interpolate(frame, [picoF - 3, picoF], [0, 1], { ...clamp, easing: SNAP });
    agulha = vai + (ANG[alvo]! - vai) * trava;
    rastro = interpolate(frame, [picoF - 12, picoF - 4, picoF], [0, 26, 0], clamp);
  } else if (boca === "cima") {
    const vira = interpolate(frame, [impactFrame, impactFrame + 8], [ANG[IDX.meio]!, ANG[alvo]! - 10], { ...clamp, easing: SUCK });
    const assenta = interpolate(frame, [impactFrame + 8, impactFrame + 12], [0, 1], { ...clamp, easing: SNAP });
    const pousado = vira + (ANG[alvo]! - vira) * assenta;
    const volta = interpolate(frame, [picoF - 12, picoF - 3], [pousado, AGULHA_12H - 12], { ...clamp, easing: SUCK });
    const fecha = interpolate(frame, [picoF - 3, picoF], [0, 1], { ...clamp, easing: SNAP });
    agulha = frame < picoF - 12 ? pousado : volta + (AGULHA_12H - volta) * fecha;
    rastro = interpolate(frame, [impactFrame, impactFrame + 5, impactFrame + 12], [0, 18, 0], clamp)
      + interpolate(frame, [picoF - 12, picoF - 5, picoF], [0, 20, 0], clamp);
  } else {
    const vira = interpolate(frame, [impactFrame, impactFrame + 8], [AGULHA_12H, ANG[alvo]! + 12], { ...clamp, easing: SUCK });
    const assenta = interpolate(frame, [impactFrame + 8, impactFrame + 12], [0, 1], { ...clamp, easing: SNAP });
    agulha = vira + (ANG[alvo]! - vira) * assenta;
    rastro = interpolate(frame, [impactFrame, impactFrame + 5, impactFrame + 13], [0, 22, 0], clamp);
  }

  const abreF = nascendo ? picoF : impactFrame + 10;

  const reset = boca === "cima" ? interpolate(frame, [picoF - 6, picoF + 2], [0, 1], { ...clamp, easing: OUT }) : 0;
  const abre = (i: number) => {
    if (i === alvo) return interpolate(frame, [abreF, abreF + 10], [0, 1], { ...clamp, easing: SNAP }) * (1 - reset);

    if (boca === "cima" && i === IDX.meio) return interpolate(frame, [impactFrame, impactFrame + 2], [1, 0], clamp);
    return 0;
  };

  const reacende = boca === "cima" ? interpolate(frame, [picoF - 20, picoF - 12], [0, 1], clamp) : 0;
  const apaga = (i: number) => {
    if (i === alvo) return 0;
    if (nascendo) return frame >= picoF ? 1 : 0;
    return frame >= impactFrame + 2 && reacende < 0.5 ? 1 : 0;
  };

  const erro = boca === "cima"
    ? interpolate(frame, [44, 50, 64, 72], [0, 1, 1, 0], clamp)
    : 0;

  const aceso = interpolate(frame, [abreF - 2, abreF + 4], [0, 1], { ...clamp, easing: OUT }) * (1 - reset);
  const pulsoT = interpolate(frame, [abreF, abreF + 6], [0, 1], { ...clamp, easing: SUCK });
  const pulsoTarde = boca === "baixo" ? interpolate(frame, [56, 62], [0, 1], { ...clamp, easing: SUCK }) : -1;

  const temBalao = !nascendo;
  const balaoT = interpolate(frame, [0, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const balaoX0 = boca === "baixo" ? 124 : 114;
  const balaoOp = interpolate(frame, [impactFrame, impactFrame + 5], [1, 0], clamp) * entrada;

  const balao2 = boca === "baixo" ? interpolate(frame, [picoF - 22, picoF], [0, 1], { ...clamp, easing: SUCK }) : -1;
  const balao2Op = boca === "baixo" ? interpolate(frame, [picoF - 24, picoF - 20, picoF - 7, picoF - 1], [0, 1, 1, 0], clamp) : 0;

  const DOCA = { x: TILE_N.cx - TILE_N.w / 2 - 2, y: TILE_N.cy - 12 };

  const tileP = boca === "baixo" ? interpolate(frame, [impactFrame + 2, impactFrame + 16], [0, 1], { ...clamp, easing: SNAP }) : 0;
  const tileDx = boca === "baixo" ? interpolate(frame, [impactFrame + 2, impactFrame + 18], [-40, 0], { ...clamp, easing: SUCK })
    + (frame >= impactFrame + 18 ? Math.sin((frame - impactFrame - 18) * 0.9) * Math.max(0, 3 - (frame - impactFrame - 18) * 0.5) : 0)
    : 0;
  const absorve = boca === "baixo" ? interpolate(frame, [picoF, picoF + 8], [0, 1], { ...clamp, easing: OUT }) : 0;
  const vida = (0.5 + 0.5 * Math.sin(frame * (absorve > 0.5 ? 0.62 : 0.31))) * (boca === "baixo" ? 1 : 0);
  const rotuloOp = boca === "baixo" ? interpolate(frame, [impactFrame + 2, impactFrame + 8], [0, 1], clamp) : 0;

  const A = useImpact(frame, fps, impactFrame, { shake: 4, flashDur: 7 });
  const B = useImpact(frame, fps, picoF, { shake: nascendo ? 4 : 3, flashDur: 7 });
  const flash = Math.max(A.flash * (nascendo ? 0.7 : 1), B.flash * (nascendo ? 1 : 0.7)) * fade;
  const shakeX = (A.shakeX + B.shakeX) * entrada;
  const shakeY = (A.shakeY + B.shakeY) * entrada;

  const ric = frame >= abreF + 10 ? Math.sin((frame - abreF - 10) * 0.85) * Math.max(0, 3 - (frame - abreF - 10) * 0.42) : 0;

  const pulsoAnel = nascendo
    ? interpolate(frame, [140, 152], [0, 1], clamp)
    : boca === "cima" ? interpolate(frame, [picoF - 20, picoF - 8], [0, 1], clamp) : 0;

  const ID = "clsf";
  const filtro = `url(#ta-glow-${ID})`;
  const largo = boca === "baixo" ? 818 : 573;

  const abertura = nascendo ? interpolate(frame, [NASC[0]!, NASC[0]! + 12], [0, 1], { ...clamp, easing: OUT }) : 1;
  const SCRIM = {
    x: 152,
    y: 821 - 21 * abertura,
    w: 273 + (largo - 273) * abertura,
    h: 168 + 42 * abertura,
    fadeL: 73, fadeR: 80, fadeT: 24, fadeB: 24,
  };
  const cam = camera([{ at: 0, ...CAM_PARADA }], frame);

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <ScrimBox {...SCRIM} op={scrimOp * fade * scrimIn} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id={`ta-glow-${ID}`} std={3.2} />
        </defs>
        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          <g transform={transf(POSE_ROTEADORES)}>
            <g transform={camLocal(cam)}>
              {[0, 1, 2].map((i) => {
                const p = trilhoP(i);
                if (p <= 0.01) return null;
                const on = i === alvo ? (boca === "baixo" ? Math.max(aceso, 0) : aceso) : 0;
                return (
                  <g key={i} opacity={c01(p) * c01(entrada * 1.6)}>
                    <path d={trilho(i)} fill="none" stroke={KIN.bg} strokeWidth={9} strokeOpacity={0.88}
                          strokeLinecap="round" pathLength={1} strokeDasharray={`${c01(p)} 1`} />
                    <path d={trilho(i)} fill="none" stroke={on > 0.02 ? KIN.gold : APAGADO}
                          strokeWidth={1.6 + 1.6 * on} strokeOpacity={0.55 + 0.45 * on}
                          pathLength={1} strokeDasharray={`${c01(p)} 1`} strokeLinecap="round" />
                    {on > 0.02 && (
                      <path d={trilho(i)} fill="none" stroke={KIN.gold} strokeWidth={6} strokeOpacity={0.16 * on}
                            pathLength={1} strokeDasharray={`${c01(p)} 1`} strokeLinecap="round" />
                    )}
                  </g>
                );
              })}
              {[pulsoT, pulsoTarde].map((t, k) => {
                if (!(t > 0.001 && t < 0.999)) return null;
                const y0 = ROTEADOR.cy, y1 = BOCA_CY[alvo]!;
                const x0 = ROTEADOR.cx + ROTEADOR.r + 2;
                return (
                  <circle key={`p${k}`} cx={x0 + (BOCA.x0 - x0) * t} cy={y0 + (y1 - y0) * t} r={5}
                          fill={KIN.gold} filter={filtro} />
                );
              })}

              {nasceBoca(0) > 0.002 && (
                <g opacity={c01(nasceBoca(0) * 1.6)}>
                  <rect x={BOCA.x0 - 12} y={70} width={BOCA.w + 24} height={120} rx={10}
                        fill={KIN.bg} opacity={0.9} />
                  <rect x={BOCA.x0 - 12} y={70} width={BOCA.w + 24} height={120} rx={10}
                        fill="none" stroke={KIN.grid} strokeWidth={1.6} />
                </g>
              )}

              {[0, 1, 2].map((i) => (
                <g key={i} transform={i === alvo ? `translate(${ric} 0)` : undefined}>
                  <BocaPeca i={i} nasce={nasceBoca(i)} aberta={abre(i)} apaga={apaga(i)}
                            cor={KIN.gold} filtro={filtro} erro={i === IDX.meio ? erro : 0} />
                </g>
              ))}

              {boca === "baixo" && (
                <TileAgente p={tileP} dx={tileDx} pulsa={B.pulse} vida={vida}
                            rotulo={rotuloOp > 0.5 ? rotulo : ""} filtro={filtro} absorve={absorve} />
              )}

              {entrada > 0.002 && (
                <g opacity={c01(entrada * 1.6)}>
                  <circle cx={ROTEADOR.cx} cy={ROTEADOR.cy} r={51} fill={KIN.bg} opacity={0.9} />
                  <circle cx={ROTEADOR.cx} cy={ROTEADOR.cy} r={38} fill={KIN.cyan} opacity={0.12} />
                  {pulsoAnel > 0.001 && pulsoAnel < 1 && (
                    <circle cx={ROTEADOR.cx} cy={ROTEADOR.cy} r={44 + 34 * pulsoAnel} fill="none"
                            stroke={KIN.cyan} strokeWidth={3} strokeOpacity={0.8 * (1 - pulsoAnel)} />
                  )}
                  <Roteador p={nascendo ? entrada : 1} agulha={agulha} rastro={rastro} estado="vivo" />
                  <circle cx={ROTEADOR.cx} cy={ROTEADOR.cy} r={45.5} fill="none" stroke={KIN.bg} strokeWidth={8} opacity={0.94} />
                  {ANG.map((a, i) => {
                    const th = (a * Math.PI) / 180;
                    const on = i === alvo ? aceso : 0;
                    return (
                      <line key={i}
                            x1={ROTEADOR.cx + (ROTEADOR.r + 2) * Math.cos(th)} y1={ROTEADOR.cy + (ROTEADOR.r + 2) * Math.sin(th)}
                            x2={ROTEADOR.cx + (ROTEADOR.r + 9) * Math.cos(th)} y2={ROTEADOR.cy + (ROTEADOR.r + 9) * Math.sin(th)}
                            stroke={on > 0.3 ? KIN.gold : KIN.cyan} strokeWidth={2.4} strokeLinecap="round"
                            opacity={trilhoP(i)} />
                    );
                  })}
                </g>
              )}

              {temBalao && balaoOp > 0.01 && (
                <g opacity={balaoOp}>
                  <circle cx={balaoX0 + (ROTEADOR.cx - balaoX0) * balaoT} cy={ROTEADOR.cy} r={26}
                          fill={KIN.bg} opacity={0.86} />
                  <BolhaLead de={{ x: balaoX0, y: ROTEADOR.cy }} para={{ x: ROTEADOR.cx, y: ROTEADOR.cy }}
                             t={balaoT} estado="quente" tam={34} filtro={filtro} />
                </g>
              )}
              {balao2 > 0 && balao2Op > 0.01 && (
                <g opacity={balao2Op}>
                  <circle cx={(BOCA.x0 + BOCA.w) + (DOCA.x - BOCA.x0 - BOCA.w) * balao2}
                          cy={BOCA_CY[2]! + (DOCA.y - BOCA_CY[2]!) * balao2} r={22} fill={KIN.bg} opacity={0.86} />
                  <BolhaLead de={{ x: BOCA.x0 + BOCA.w, y: BOCA_CY[2]! }} para={DOCA}
                             t={balao2} estado="quente" tam={28} filtro={filtro} />
                </g>
              )}
            </g>
          </g>
        </g>
        {flash > 0.004 && (
          <rect x={SCRIM.x + SCRIM.fadeL} y={SCRIM.y} width={SCRIM.w - SCRIM.fadeL - SCRIM.fadeR} height={SCRIM.h}
                fill={KIN.paper} opacity={flash * 0.5} />
        )}
      </svg>
    </AbsoluteFill>
  );
};
