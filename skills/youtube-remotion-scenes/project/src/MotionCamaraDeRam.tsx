import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { SANS } from "./kitB3";
import { ScrimBox } from "./scrimBox";
import { Caixa, Camara, Laje, LajeDefs, MORTO, POSES, TileCliente, lajeGeo } from "./lajeVps";
import { Glifo } from "./glifosV2";

export const camaraDeRamSchema = z.object({
  durF: z.number(), impactFrame: z.number(), transparent: z.boolean(), fSai: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  scrimOp: z.number(), fadeL: z.number(), fadeR: z.number(), fadeT: z.number(), fadeB: z.number(),
  camaraH: z.number(),
  rotuloGb2: z.string(), rotuloGb4: z.string(), rotuloUso17: z.string(), rotuloUso18: z.string(),
  rotuloTam: z.number(), rotuloUsoTam: z.number(), rotuloX: z.number(), rotuloUsoX: z.number(),
  fGb2: z.number(), fCaixa: z.number(), fIncha: z.number(), fPesado: z.number(),
  fSimples: z.number(), fTeto4: z.number(), fTiles: z.number(), fClientes: z.number(),
  fPequenos: z.number(), fFunde: z.number(),
  shake: z.number(),
  corOuro: z.string(), corCiano: z.string(), corVerde: z.string(), corVermelho: z.string(), corMorto: z.string(),
});
type Props = z.infer<typeof camaraDeRamSchema>;
const ip = (f: number, a: number, b: number, x: number, y: number, e?: (t: number) => number) =>
  interpolate(f, [a, b], [x, y], e ? { ...clamp, easing: e } : clamp);

export const MotionCamaraDeRam: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.14, flashDur: 9 });
  const fade = ip(frame, 0, 4, 0, 1) * (1 - ip(frame, p.fSai, p.durF, 0, 1));
  const C = POSES.camaraDeRam;
  const verga = ip(frame, p.fPesado, p.fPesado + 10, 0, 8, SNAP) * (1 - ip(frame, p.fTeto4, p.fTeto4 + 10, 0, 1, SNAP));
  const g = lajeGeo(C.laje.cx, C.laje.y, C.laje.w, { h: C.laje.h });
  const pBase = ip(frame, 0, 9, 0, 1, OUT);
  const esmaece = 1 - 0.3 * ip(frame, p.fSimples, p.fSimples + 10, 0, 1) * (1 - ip(frame, p.fTeto4, p.fTeto4 + 8, 0, 1));

  const tetoY = ip(frame, p.fTeto4, p.fTeto4 + 15, C.tetoY.gb2, C.tetoY.gb4, SNAP);
  const tetoH = C.laje.y - tetoY;

  const caixaH = ip(frame, p.fIncha, p.fIncha + 7, C.caixa.h17, C.caixa.h18, SNAP);
  const desce = ip(frame, p.fCaixa, p.fCaixa + 11, -260, 0, SUCK);
  const opCaixa = ip(frame, p.fCaixa, p.fCaixa + 4, 0, 1);
  const caixaTopo = C.laje.y - caixaH + desce;
  const flex = ip(frame, p.fPesado, p.fPesado + 10, 0, 1) * (1 - ip(frame, p.fTeto4, p.fTeto4 + 10, 0, 1));
  const alertaFresta = frame >= p.fIncha && frame < p.fTeto4
    ? (Math.floor((frame - p.fIncha) / 5) % 2 === 0 ? 1 : 0.15) : 0;

  const tFunde = ip(frame, p.fFunde, p.impactFrame, 0, 1, SUCK);
  const encolhe = 1 - 0.1 * ip(frame, p.fPequenos, p.fPequenos + 10, 0, 1, SNAP);
  const cx = g.centro.x;
  const tiles = [0, 1, 2, 3].map((i) => {
    const x0 = C.tiles.xs[i % 2]!; const y0 = C.tiles.ys[Math.floor(i / 2)]!;
    return { x: x0 + tFunde * (cx - x0), y: y0 + tFunde * (525 - y0) };
  });
  const opGb2 = ip(frame, p.fGb2, p.fGb2 + 5, 0, 1) * (1 - ip(frame, p.fTeto4, p.fTeto4 + 5, 0, 1));
  const opGb4 = ip(frame, p.fTeto4, p.fTeto4 + 6, 0, 1, SNAP);
  const opUso = ip(frame, p.fCaixa + 6, p.fCaixa + 12, 0, 1) * (1 - ip(frame, p.fTeto4, p.fTeto4 + 8, 0, 1));

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
                fadeL={p.fadeL} fadeR={p.fadeR} fadeT={p.fadeT} fadeB={p.fadeB}
                op={p.scrimOp * fade} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <LajeDefs id="cdr" />
          <clipPath id="cdr-clip">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
        </defs>
        <g clipPath="url(#cdr-clip)" opacity={fade}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} opacity={esmaece}>
            <Camara x={cx} y={C.laje.y} w={C.camaraW} h={p.camaraH} p={pBase}
                    regua={{ n: 4, passo: C.unidade }}
                    teto={{ h: tetoH, p: pBase, cor: p.corOuro, brilho: frame >= p.fTeto4 ? 1 : 0.4 }}
                    flex={flex} tinta={flex > 0.02 ? { cor: p.corVermelho, op: 0.4 * flex } : undefined} />
            {opCaixa > 0.01 && (
              <Caixa x={cx} y={C.laje.y + desce} w={C.caixa.w} h={caixaH} p={1} tampa={1}
                     lacre={1} op={opCaixa} cor={p.corOuro} corLacre={p.corCiano} glow="url(#cdr-glow)" />
            )}
            {alertaFresta > 0.05 && (
              <line x1={cx - C.caixa.w / 2} y1={(caixaTopo + tetoY) / 2} x2={cx + C.caixa.w / 2}
                    y2={(caixaTopo + tetoY) / 2} stroke={p.corVermelho} strokeWidth={2.6}
                    opacity={alertaFresta * 0.9} />
            )}
            <Laje g={g} p={pBase} costura={0.75 + 0.25 * Math.sin(frame * 0.18)} verga={verga}
                  grade={0.4} />
            {tiles.map((t, i) => {
              const nasce = ip(frame, p.fTiles + i * 3.6, p.fTiles + 14 + i * 3.6, 0, 1, SNAP);
              if (nasce <= 0.01) return null;
              const op = (1 - tFunde * 0.9) * nasce;
              return (
                <TileCliente key={i} x={t.x} y={t.y - (1 - nasce) * 60} tam={C.tiles.tam * encolhe}
                             aceso={nasce} p={nasce} op={op} cor={p.corMorto} corAceso={p.corOuro}
                             glow="url(#cdr-glow)" />
              );
            })}
            {tFunde > 0.4 && (
              <g opacity={ip(tFunde, 0.4, 1, 0, 1)}>
                <rect x={cx - 40} y={485} width={80} height={80} rx={14} fill="none"
                      stroke={p.corOuro} strokeWidth={3} />
                <Glifo nome="agente" cor={p.corOuro} tam={46} x={cx} y={525} peso={2}
                       filtro="url(#cdr-glow)" />
              </g>
            )}
            {opGb2 > 0.01 && (
              <text x={p.rotuloX} y={tetoY - 18} fontFamily={SANS} fontWeight={800}
                    fontSize={p.rotuloTam} fill={p.corOuro} opacity={opGb2}>{p.rotuloGb2}</text>
            )}
            {opGb4 > 0.01 && (
              <text x={p.rotuloX} y={tetoY - 18} fontFamily={SANS} fontWeight={800}
                    fontSize={p.rotuloTam} fill={p.corOuro} opacity={opGb4}>{p.rotuloGb4}</text>
            )}
            {opUso > 0.01 && (
              <text x={p.rotuloUsoX} y={caixaTopo + 46} fontFamily={SANS} fontWeight={800}
                    fontSize={p.rotuloUsoTam} fill={p.corOuro} opacity={opUso}>
                {frame >= p.fIncha ? p.rotuloUso18 : p.rotuloUso17}
              </text>
            )}
          </g>
        </g>
      </svg>
      <div style={{ display: "none" }}>{`${MORTO}${p.corVerde}`}</div>
    </AbsoluteFill>
  );
};

export const camaraDeRamDefaults: Props = {
  durF: 343, impactFrame: 334, transparent: true, fSai: 335,
  zonaX: 110, zonaY: 250, zonaW: 330, zonaH: 750,
  scrimOp: 0.88, fadeL: 30, fadeR: 30, fadeT: 40, fadeB: 40,
  camaraH: 520,
  rotuloGb2: "2 GB", rotuloGb4: "4 GB", rotuloUso17: "1,7", rotuloUso18: "1,8",
  rotuloTam: 40, rotuloUsoTam: 30, rotuloX: 182, rotuloUsoX: 205,
  fGb2: 12, fCaixa: 38, fIncha: 60, fPesado: 99,
  fSimples: 160, fTeto4: 202, fTiles: 254, fClientes: 272,
  fPequenos: 283, fFunde: 322,
  shake: 3,
  corOuro: KIN.gold, corCiano: KIN.cyan, corVerde: KIN.green, corVermelho: KIN.red, corMorto: MORTO,
};
