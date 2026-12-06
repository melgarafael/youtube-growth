import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { COR, Horario, Palco, Regua } from "./agendaJanela";
import { Glifo } from "./glifosV2";

export const motionLinkSemMateriaSchema = z.object({
  durF: z.number().default(273),
  impactFrame: z.number().default(200),
  transparent: z.boolean().default(true),
  x: z.number().default(160),
  y: z.number().default(540),
  w: z.number().default(380),
  h: z.number().default(450),
  scrimOp: z.number().default(0.92),
  fadeOutF: z.number().default(5),
});
export type MotionLinkSemMateriaProps = z.infer<typeof motionLinkSemMateriaSchema>;
export const motionLinkSemMateriaDefaults: MotionLinkSemMateriaProps =
  motionLinkSemMateriaSchema.parse({});

const G = { x: 36, y: 26, colW: 84, colH: 140, gap: 6 };
const BLOCO = { x: 126, y: 74, w: 84, h: 50 };
const M0 = { cx: 254, cy: 106, tam: 44 };
const M1 = { cx: 215, cy: 250, tam: 88 };
const FIO = { y0: 44, y1: 82 };
const NOS = [
  { cy: 250, nasce: 51, tenta: 51, recolhe: 116 },
  { cy: 194, nasce: 87, tenta: 91, recolhe: 119 },
  { cy: 306, nasce: 91, tenta: 95, recolhe: 122 },
];
const NO_X = 62;
const NO_R = 17;
const ALVO: [number, number] = [264, 250];
const BOLHA = { x: 256, y: 352, w: 96, h: 64 };

const ponto = (a: [number, number], b: [number, number], p: number): [number, number] => [
  a[0] + (b[0] - a[0]) * p,
  a[1] + (b[1] - a[1]) * p,
];

const arco = (a: [number, number], b: [number, number], topo: number) =>
  `M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${topo} ${b[0]} ${b[1]}`;
const noArco = (a: [number, number], b: [number, number], topo: number, t: number): [number, number] => {
  const u = 1 - t;
  return [
    u * u * a[0] + 2 * u * t * ((a[0] + b[0]) / 2) + t * t * b[0],
    u * u * a[1] + 2 * u * t * topo + t * t * b[1],
  ];
};

export const MotionLinkSemMateria: React.FC<MotionLinkSemMateriaProps> = ({
  durF, impactFrame, transparent, x, y, w, h, scrimOp, fadeOutF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 4, pulse: 0.18 });

  const fadeIn = interpolate(frame, [1, 8], [0, 1], clamp);
  const fadeOut = interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp);
  const fade = fadeIn * fadeOut;

  const ent = (d: number, dur = 12, ease = SUCK) =>
    interpolate(frame, [d, d + dur], [0, 1], { ...clamp, easing: ease });

  const pDest = ent(12, 18);
  const pEscorre = interpolate(frame, [12, 18], [0, 1], clamp);
  const pFio = ent(32, 8);
  const balanco = Math.sin(((frame - 32) / fps) * 2 * Math.PI * 0.8);
  const pEnche = interpolate(frame, [130, 188], [0, 1], { ...clamp, easing: SUCK });
  const cheio = pEnche >= 1;
  const pTrava = ent(188, 2, SNAP);
  const pAfunda = interpolate(frame, [impactFrame, impactFrame + 3, impactFrame + 8],
    [0, 1, 0], clamp);
  const pGarra = ent(208, 5);
  const pArco = interpolate(frame, [225, 237], [0, 1], { ...clamp, easing: SUCK });
  const pBolha = ent(230, 7, SNAP);
  const pCrava = ent(237, 4, SNAP);
  const pLiga = interpolate(frame, [254, 260], [0, 1], clamp);
  const pJuntos = interpolate(frame, [260, 264, 272], [0, 1, 0], clamp);

  const temMateria = pEscorre < 1 || cheio;
  const pSuga = ent(215, 5);
  const mcx = interpolate(pSuga, [0, 1],
    [interpolate(pDest, [0, 1], [M0.cx, M1.cx]), NO_X], { ...clamp, easing: SUCK });
  const mcy = interpolate(pSuga, [0, 1],
    [interpolate(pDest, [0, 1], [M0.cy, M1.cy]), NOS[0].cy], { ...clamp, easing: SUCK });
  const mtam = interpolate(pDest, [0, 1], [M0.tam, M1.tam]) * (1 + imp.pulse * (cheio ? 1 : 0));
  const mHalf = mtam / 2;

  const mIx = mtam * 0.4, mIy = mtam * 0.3167;
  const afunda = pAfunda * 4;
  const sugada = interpolate(pSuga, [0, 1], [1, 0.12], { ...clamp, easing: SUCK });
  const naBolha = pCrava > 0.001;
  const arcoA: [number, number] = [NO_X, NOS[0].cy];
  const arcoB: [number, number] = [BOLHA.x + BOLHA.w / 2, BOLHA.y + BOLHA.h / 2];
  const voando = pArco > 0.001 && pArco < 1;
  const pv = noArco(arcoA, arcoB, 196, pArco);

  const pulsoBloco =
    interpolate(frame, [188, 192, 200], [0, 1, 0], clamp) * 0.5 + pJuntos;

  const blurEnche = pEnche > 0 && pEnche < 1 ? 2.4 : 0;
  const blurVoo = voando ? 3.2 : pSuga > 0 && pSuga < 1 ? 3.6 : 0;

  const pontaDoBraco = (i: number, centro: [number, number]): [number, number] | null => {
    const n = NOS[i];
    if (i === 0 && frame >= impactFrame - 8) {
      const naBorda = interpolate(frame, [impactFrame - 8, impactFrame], [0, 1], { ...clamp, easing: SUCK });
      const aoPino = interpolate(frame, [204, 212], [0, 1], { ...clamp, easing: SUCK });
      const recua = interpolate(frame, [215, 220], [0, 1], { ...clamp, easing: SUCK });
      const toque = ponto(centro, [M1.cx - 48, M1.cy], naBorda);
      const pino = ponto(toque, [M1.cx, M1.cy + FIO.y1 + 4], aoPino);
      return ponto(pino, centro, recua);
    }
    if (frame < n.tenta) return null;
    const ida = interpolate(frame, [n.tenta, n.tenta + 12], [0, 1], { ...clamp, easing: SUCK });
    const volta = interpolate(frame, [n.recolhe, n.recolhe + 8], [1, 0], clamp);
    const b = Math.min(ida, volta);
    return b <= 0.01 ? null : ponto(centro, ALVO, b);
  };
  const pisca = (i: number) =>
    frame === NOS[i].tenta + 12 || frame === NOS[i].tenta + 13 ? 1 : 0;
  const piscando = !cheio && (pisca(0) || pisca(1) || pisca(2)) > 0;

  const corpo = (
    <g opacity={fade} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
      <g opacity={0.72}>
        <Regua n={3} eixo="horizontal" x={G.x} y={G.y} w={G.colW} h={G.colH} gap={G.gap}
          p={1} cor={COR.apagado} stroke={2} />
      </g>
      <g transform={`translate(${BLOCO.x + BLOCO.w / 2} ${BLOCO.y + BLOCO.h / 2}) scale(${1 + pulsoBloco * 0.06}) translate(${-BLOCO.x - BLOCO.w / 2} ${-BLOCO.y - BLOCO.h / 2})`}>
        <Horario x={BLOCO.x} y={BLOCO.y} w={BLOCO.w} h={BLOCO.h} estado="tomado"
          brilho={pulsoBloco} />
      </g>

      {pEnche > 0.001 && pEnche < 1 && (
        <>
          <path d={`M ${BLOCO.x + BLOCO.w / 2} ${BLOCO.y + BLOCO.h} L ${BLOCO.x + BLOCO.w / 2} 186 L ${M1.cx} 194 L ${M1.cx} ${M1.cy - mIy}`}
            fill="none" stroke={COR.corpo} strokeWidth={3} strokeLinecap="round"
            strokeLinejoin="round" opacity={0.9}
            strokeDasharray={132} strokeDashoffset={132 * (1 - Math.min(1, (frame - 130) / 10))} />
          <g filter="url(#lsm-mb)">
            <line x1={mcx - mIx + 3} y1={mcy + mIy - 3 - (mIy * 2 - 6) * pEnche}
              x2={mcx + mIx - 3} y2={mcy + mIy - 3 - (mIy * 2 - 6) * pEnche}
              stroke={COR.corpo} strokeWidth={3} strokeLinecap="round" />
          </g>
        </>
      )}

      {sugada > 0.13 && !naBolha && (
        <g transform={`translate(${mcx} ${mcy + afunda}) scale(${sugada}) translate(${-mcx} ${-mcy})`}
          filter={blurVoo > 0 ? "url(#lsm-mb)" : undefined}
          opacity={piscando ? 0.55 : 1}>
          <clipPath id="lsm-clip">
            <rect x={mcx - mIx + 3} y={mcy + mIy - 3 - (mIy * 2 - 6) * Math.max(1 - pEscorre, pEnche)}
              width={mIx * 2 - 6} height={(mIy * 2 - 6) * Math.max(1 - pEscorre, pEnche)} />
          </clipPath>
          <rect x={mcx - mIx + 3} y={mcy - mIy + 3} width={mIx * 2 - 6} height={mIy * 2 - 6} rx={3}
            fill={COR.corpo} fillOpacity={0.42} clipPath="url(#lsm-clip)" />
          <Glifo nome="molduravideo" cor={temMateria ? COR.corpo : COR.ia} tam={mtam}
            x={mcx} y={mcy} peso={temMateria ? 2.2 : 1.2} opacidade={temMateria ? 1 : 0.92} />
        </g>
      )}

      {pFio > 0.01 && sugada > 0.13 && !naBolha && (
        <g transform={`translate(${mcx} ${mcy + mIy + afunda})`}>
          <line x1={0} y1={0}
            x2={cheio ? 0 : balanco * 5 * (1 - pTrava)} y2={(FIO.y1 - FIO.y0) * pFio + FIO.y0 * 0}
            stroke={cheio ? COR.corpo : COR.ia}
            strokeWidth={cheio ? 3.4 : 1.8}
            strokeDasharray={cheio ? undefined : "4 5"}
            strokeLinecap="round" opacity={cheio ? 1 : 0.75} />
          {pTrava > 0.05 && (
            <circle cx={0} cy={(FIO.y1 - FIO.y0) * pFio} r={6 * pTrava} fill="none"
              stroke={COR.corpo} strokeWidth={3} />
          )}
        </g>
      )}

      {NOS.map((n, i) => {
        const nasce = ent(n.nasce, 10, SNAP);
        if (nasce <= 0.001) return null;
        const nx = interpolate(nasce, [0, 1], [10, NO_X], clamp);
        const centro: [number, number] = [nx, n.cy];
        const acorda = i === 0 ? ent(159, 8) : 0;
        const sw = 1.5 + acorda * 1.0;
        const dentro = pSuga > 0.001 && i === 0;
        const pta = pontaDoBraco(i, centro);
        return (
          <g key={i}>
            {pta && (
              <>
                <line x1={centro[0]} y1={centro[1]} x2={pta[0]} y2={pta[1]}
                  stroke={COR.ia} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
                {Math.hypot(pta[0] - centro[0], pta[1] - centro[1]) > 34 && <g transform={`translate(${pta[0]} ${pta[1]})`}>
                  <line x1={-7} y1={-9 + pGarra * 6} x2={2} y2={-3 + pGarra * 2}
                    stroke={COR.ia} strokeWidth={2} strokeLinecap="round" />
                  <line x1={-7} y1={9 - pGarra * 6} x2={2} y2={3 - pGarra * 2}
                    stroke={COR.ia} strokeWidth={2} strokeLinecap="round" />
                </g>}
              </>
            )}
            <g transform={`translate(${centro[0]} ${centro[1]}) scale(${interpolate(nasce, [0, 0.62, 1], [0.6, 1.14, 1], { ...clamp, easing: SNAP })})`}>
              <circle r={NO_R} fill="none" stroke={COR.ia} strokeWidth={sw + acorda * 0.5}
                opacity={0.9} />
              <circle r={NO_R * (0.42 + 0.1 * Math.sin(frame / 6 + i))} fill="none"
                stroke={COR.ia} strokeWidth={1.6} opacity={0.55 + acorda * 0.35} />
              {dentro && (
                <circle r={NO_R * 0.7 * (1 - pSuga)} fill={COR.ia} fillOpacity={0.35} />
              )}
            </g>
          </g>
        );
      })}

      {pArco > 0.001 && (
        <path d={arco(arcoA, arcoB, 196)} fill="none" stroke={COR.ia} strokeWidth={2}
          strokeLinecap="round" opacity={0.55}
          strokeDasharray={420} strokeDashoffset={420 * (1 - pArco)} />
      )}
      {voando && (
        <g filter="url(#lsm-mb)">
          <Glifo nome="molduravideo" cor={COR.corpo} tam={46} x={pv[0]} y={pv[1]} peso={2.2} />
        </g>
      )}

      {pBolha > 0.01 && (
        <g transform={`translate(${BOLHA.x + BOLHA.w / 2} ${BOLHA.y + BOLHA.h / 2}) scale(${interpolate(pBolha, [0, 0.62, 1], [0.7, 1.1, 1], { ...clamp, easing: SNAP }) * (1 + pJuntos * 0.05)}) translate(${-BOLHA.x - BOLHA.w / 2} ${-BOLHA.y - BOLHA.h / 2})`}>
          <rect x={BOLHA.x} y={BOLHA.y} width={BOLHA.w} height={BOLHA.h} rx={12} fill="none"
            stroke={COR.ok} strokeWidth={2.4} opacity={0.95} />
          <path d={`M ${BOLHA.x + 20} ${BOLHA.y + BOLHA.h} l 0 14 l 16 -14`} fill="none"
            stroke={COR.ok} strokeWidth={2.4} strokeLinejoin="round" />
          {naBolha && (
            <g transform={`translate(${BOLHA.x + BOLHA.w / 2} ${BOLHA.y + BOLHA.h / 2}) scale(${interpolate(pCrava, [0, 0.62, 1], [1.5, 0.92, 1], { ...clamp, easing: SNAP })}) translate(${-BOLHA.x - BOLHA.w / 2} ${-BOLHA.y - BOLHA.h / 2})`}>
              <Glifo nome="molduravideo" cor={COR.corpo} tam={46}
                x={BOLHA.x + BOLHA.w / 2} y={BOLHA.y + BOLHA.h / 2} peso={2.2} />
            </g>
          )}
        </g>
      )}

      {pLiga > 0.001 && (
        <line x1={BOLHA.x} y1={BOLHA.y + 12}
          x2={BOLHA.x + (BLOCO.x + BLOCO.w / 2 - BOLHA.x) * pLiga}
          y2={BOLHA.y + 12 + (BLOCO.y + BLOCO.h - BOLHA.y - 12) * pLiga}
          stroke={COR.ok} strokeWidth={2} strokeLinecap="round" opacity={0.5 + pJuntos * 0.5} />
      )}
    </g>
  );

  return (
    <AbsoluteFill style={{ background: transparent ? undefined : KIN.bg }}>
      <Palco x={x} y={y} w={w} h={h} scrimOp={scrimOp * fade} fadeBorda={24}>
        <defs>
          <filter id="lsm-mb" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={`${Math.max(blurEnche, blurVoo)} 0.4`} />
          </filter>
        </defs>
        {corpo}
      </Palco>

      {imp.flash > 0.01 && (
        <div style={{
          position: "absolute", left: x, top: y, width: w, height: h,
          background: `radial-gradient(38% 32% at ${(M1.cx / w) * 100}% ${(M1.cy / h) * 100}%, ${KIN.cyan}, transparent 70%)`,
          opacity: imp.flash * fade, mixBlendMode: "screen", pointerEvents: "none",
        }} />
      )}
      <div style={{ position: "absolute", left: x + M1.cx, top: y + M1.cy, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={188} colors={[KIN.gold, KIN.cyan]}
          count={8} spread={34} />
      </div>
      <div style={{ position: "absolute", left: x + BOLHA.x + BOLHA.w / 2, top: y + BOLHA.y + BOLHA.h / 2, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={237} colors={[KIN.green, KIN.gold]}
          count={8} spread={30} />
      </div>
    </AbsoluteFill>
  );
};
