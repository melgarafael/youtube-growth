import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import {
  Caixa, Camara, compartimentoXY, flutua, fusaoLajes, Laje, LajeDefs, lajeGeo, LAJE, MORTO,
  Onda, POSES, TileCliente,
} from "./lajeVps";

const INTERROG_D = "M9 9.5a3 3 0 1 1 4.2 2.7c-.8.4-1.2 1-1.2 1.8v.5M12 17.3v.2";
const INTERROG_CX = 11.5;
const INTERROG_CY = 12;
const INTERROG_UN = 12;

export const topologiaDaVpsSchema = z.object({
  durF: z.number().int().default(98),
  transparent: z.boolean().default(true),
  estado: z.enum(["pergunta", "unica", "privacidade", "comecando"]).default("pergunta"),
  impactFrame: z.number().int().default(30),

  zonaX: z.number().default(1450),
  zonaY: z.number().default(0),
  zonaW: z.number().default(470),
  zonaH: z.number().default(360),
  scrimOp: z.number().default(0.74),
  fadeL: z.number().default(46),
  fadeR: z.number().default(46),
  fadeT: z.number().default(0),
  fadeB: z.number().default(64),

  fadeOutF: z.number().int().default(6),

  bA: z.number().int().default(12),
  bB: z.number().int().default(30),
  bC: z.number().int().default(39),
  bD: z.number().int().default(77),
  bE: z.number().int().default(115),
  bF: z.number().int().default(150),
  bG: z.number().int().default(212),
  bH: z.number().int().default(245),
  bI: z.number().int().default(259),
  staggerF: z.number().int().default(3),

  escala: z.number().default(1),
  pivotY: z.number().default(540),

  pivotX: z.number().default(960),
  alvoX: z.number().default(960),
  alvoY: z.number().default(540),

  shake: z.number().default(3),
  pulse: z.number().default(0.1),
  corCostura: z.string().default(KIN.cyan),
  corNoAr: z.string().default(KIN.green),
});
export const topologiaDaVpsDefaults: z.infer<typeof topologiaDaVpsSchema> =
  topologiaDaVpsSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const Interrog: React.FC<{ x: number; y: number; h: number; op: number; sw?: number; cor?: string }> =
  ({ x, y, h, op, sw = 3, cor = KIN.gold }) => {
    if (op <= 0.005) return null;
    const k = h / INTERROG_UN;
    return (
      <g opacity={op} transform={`translate(${x} ${y}) scale(${k}) translate(${-INTERROG_CX} ${-INTERROG_CY})`}>
        <path d={INTERROG_D} fill="none" stroke={cor} strokeWidth={(sw * 2.6) / k} strokeOpacity={0.22}
              strokeLinecap="round" />
        <path d={INTERROG_D} fill="none" stroke={cor} strokeWidth={sw / k} strokeLinecap="round" />
      </g>
    );
  };

export const MotionTopologiaDaVps: React.FC<z.infer<typeof topologiaDaVpsSchema>> = ({
  durF, transparent, estado, impactFrame,
  zonaX, zonaY, zonaW, zonaH, scrimOp, fadeL, fadeR, fadeT, fadeB, fadeOutF,
  bA, bB, bC, bD, bE, bF, bG, bH, bI, staggerF, escala, pivotY, pivotX, alvoX, alvoY,
  shake, pulse, corCostura, corNoAr,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse });
  const full = estado === "unica";

  const fade = fadeOutF > 0 ? ip(frame, [durF - fadeOutF, durF - 1], [1, 0]) : 1;

  const entra = ip(frame, [0, 5], [0, 1]);
  const alfa = fade * entra;

  const G = "url(#topo-glow)";
  const shakeT = `translate(${imp.shakeX} ${imp.shakeY})`;

  let corpo: React.ReactNode = null;

  if (estado === "pergunta") {
    const P = POSES.topologia.pergunta;
    const sobe = ip(frame, [bA, bA + 10], [0, 10], OUT);
    const costura = frame < bA ? 0.25 : 0.7 + 0.3 * Math.sin((frame / 30) * 2.2 * Math.PI);
    const opQ = ip(frame, [bC, bC + 8], [0, 1], OUT) * (frame >= bD ? ip(frame, [bD, bD + 10], [1, 0.4]) : 1);
    const pulsaQ = 1 + 0.06 * Math.sin(((frame - bC) / 30) * 0.9 * Math.PI * 2);
    corpo = (
      <g transform={shakeT}>
        {P.xs.map((x, i) => {
          const p = ip(frame, [i * 2, i * 2 + 8], [0, 1], OUT);
          if (p <= 0.01) return null;
          const fl = flutua(frame, 3, 0.8, i * 0.7) * 0.8;
          const y = P.y - sobe + fl;
          const g = lajeGeo(x, y, P.lajeW);
          const fTile = bB + i * staggerF;
          const pTile = ip(frame, [fTile, fTile + 7], [0, 1], SUCK);
          const quique = ip(frame, [fTile + 7, fTile + 9, fTile + 12], [0, -4, 0]);
          const pPlaca = ip(frame, [bD + i * 2, bD + i * 2 + 8], [0, 1], OUT);
          return (
            <g key={i}>
              <Laje g={g} p={p} costura={costura} corCostura={corCostura} />
              <Camara x={g.centro.x} y={y} w={P.lajeW * 0.72} h={P.camaraH} p={p} sw={1.6} />
              <Caixa x={g.centro.x} y={y} w={P.caixa.w} h={P.caixa.h} p={p} tampa={1} sw={2} />
              {pTile > 0.01 && (
                <TileCliente x={g.centro.x} y={y - P.camaraH - 26 + 26 * pTile + quique} tam={P.tile}
                             aceso={pTile > 0.8 ? 1 : 0} p={pTile} glow={G} />
              )}
              {pPlaca > 0.01 && (
                <g opacity={pPlaca} transform={`translate(${g.centro.x} ${g.pes[0]!.y1 + 22})`}>
                  <Glifo nome="placa" cor={KIN.gold} tam={24} peso={2} />
                </g>
              )}
            </g>
          );
        })}
        <g transform={`translate(${P.interrog.x} ${P.interrog.y}) scale(${pulsaQ}) translate(${-P.interrog.x} ${-P.interrog.y})`}>
          <Interrog x={P.interrog.x} y={P.interrog.y} h={P.interrog.h} op={opQ} />
        </g>
      </g>
    );
  }

  if (estado === "unica") {
    const U = POSES.topologia.unica;

    const tremeQ = frame >= bA && frame < bB ? Math.sin(frame * 2.6) * 4 : 0;
    const rachou = ip(frame, [bA, bA + 6], [0, 1]);
    const quebra = ip(frame, [bB, bB + 14], [0, 1], SUCK);
    const opQ = ip(frame, [bB, bB + 6], [1, 0]) * 0.75;

    const t = ip(frame, [bC, impactFrame], [0, 1], SUCK);

    const lajes = fusaoLajes(t, U.xs as unknown as number[], U.lajeW,
                             U.fusao.cx - (U.fusao.w * LAJE.skew) / 2, U.fusao.w);
    const sobe = ip(frame, [impactFrame, impactFrame + 12], [0, U.fusao.sobe], OUT);
    const fl = flutua(frame, 3, 0.8);
    const yL = U.y - sobe + fl;
    const balanca = frame >= bI ? Math.sin((frame - bI) * 0.5) * 4 * ip(frame, [bI, bI + 24], [1, 0]) : 0;
    const camW = U.camaraH;
    const cxF = U.fusao.cx;
    const caixaW = U.lajeW * 0.5 + (U.fusao.caixa.w - U.lajeW * 0.5) * t;
    const caixaH = U.caixa.h + (U.fusao.caixa.h - U.caixa.h) * t;
    const cGeo = { x: cxF, y: yL, w: caixaW, h: caixaH };
    const nDiv = ip(frame, [bD, bD + 9], [0, 3]);
    const divP = ip(frame, [bD, bD + 9], [0, 1], OUT);
    const lacre = ip(frame, [impactFrame, impactFrame + 12], [0, 1], OUT);
    const brilho = frame >= bI ? ip(frame, [bI, bI + 12], [0, 1]) : -1;
    const pulsoCaixa = 1 + 0.05 * ip(frame, [bI, bI + 5, bI + 16], [0, 1, 0]);
    corpo = (
      <g transform={`${shakeT} translate(${balanca} 0)`}>
        {lajes.map((l, i) => {
          const primeira = i === 0;
          if (t > 0.985 && !primeira) return null;
          const g = lajeGeo(l.cx, yL, l.w, { h: U.lajeH + (U.fusao.h - U.lajeH) * t });
          return (
            <g key={i}>
              <Laje g={g} costura={0.75 + 0.25 * Math.sin((frame / 30) * 2 * Math.PI)}
                    corCostura={t > 0.9 ? corNoAr : corCostura} />
              <Camara x={g.centro.x} y={yL} w={l.w * 0.7} h={camW + (caixaH - camW) * t}
                      p={1} sw={2} />
            </g>
          );
        })}
        {t < 0.985
          ? lajes.map((l, i) => (
              <Caixa key={i} x={l.cx + l.w * LAJE.skew / 2} y={yL} w={U.caixa.w} h={U.caixa.h}
                     tampa={1} lacre={0} sw={2.6} />
            ))
          : (
            <g transform={`translate(${cxF} ${yL}) scale(${pulsoCaixa}) translate(${-cxF} ${-yL})`}>
              <Caixa x={cxF} y={yL} w={cGeo.w} h={cGeo.h} tampa={1} lacre={lacre}
                     divisorias={Math.floor(nDiv + 0.001)} brilho={brilho} glow={G} sw={3.4} />
              {divP > 0.01 && divP < 0.999 && (
                <rect x={cxF - cGeo.w / 2} y={yL - cGeo.h * (1 - LAJE.caixa.tampa) * divP}
                      width={cGeo.w} height={cGeo.h} fill={KIN.bg} opacity={0} />
              )}
            </g>
          )}
        {U.xs.map((x, i) => {
          const decola = ip(frame, [bE, bE + 12], [0, 40], OUT);
          const cai = ip(frame, [bF + i * staggerF, bF + i * staggerF + 10], [0, 1], SUCK);
          const quique = ip(frame, [bF + i * staggerF + 10, bF + i * staggerF + 13, bF + i * staggerF + 17], [0, -5, 0]);
          const alvo = compartimentoXY(i, cGeo, 3);
          const camAtual = camW + (U.fusao.camara.h - camW) * t;
          const orig = { x: x + U.lajeW * LAJE.skew / 2, y: yL - camAtual - 34 - decola };
          const px = orig.x + (alvo.x - orig.x) * cai;
          const py = orig.y + (alvo.y - orig.y) * cai + quique;
          return <TileCliente key={i} x={px} y={py} tam={U.tile} aceso={cai > 0.85 ? 1 : 0} glow={G} />;
        })}
        {opQ > 0.01 && quebra < 0.02 && (
          <g transform={`translate(${tremeQ} 0)`}>
            <Interrog x={U.interrog.x} y={U.interrog.y} h={U.interrog.h} op={0.75} sw={4} />
            {rachou > 0.01 && (
              <g stroke={KIN.bg} strokeWidth={5} opacity={rachou}>
                <line x1={U.interrog.x - 44} y1={U.interrog.y - 10} x2={U.interrog.x + 30} y2={U.interrog.y + 6} />
                <line x1={U.interrog.x - 24} y1={U.interrog.y + 34} x2={U.interrog.x + 40} y2={U.interrog.y + 20} />
              </g>
            )}
          </g>
        )}
        {quebra > 0.01 && quebra < 0.999 && (
          <g opacity={1 - quebra} style={{ filter: `blur(${quebra * 5}px)` }}>
            {[-40, -14, 10, 30, 0].map((dx, i) => (
              <line key={i} x1={U.interrog.x + dx} y1={U.interrog.y - 40 + i * 22 + quebra * 120}
                    x2={U.interrog.x + dx + 16} y2={U.interrog.y - 26 + i * 22 + quebra * 120}
                    stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
            ))}
          </g>
        )}
      </g>
    );
  }

  if (estado === "privacidade") {
    const P = POSES.topologia.privacidade;
    const t = 1 - ip(frame, [bD, impactFrame], [0, 1], SUCK);
    const partiu = 1 - t;
    const recua = ip(frame, [bF, bF + 12], [0, 1], OUT);
    const esc = 1 - 0.15 * recua;
    const opGeral = 1 - 0.3 * recua;
    const lajes = fusaoLajes(t, P.partes as unknown as number[], 100, P.laje.cx, P.laje.w);
    const fl = flutua(frame, 3, 0.8) * 0.73;
    const yL = P.laje.y + fl;
    const nComp = 4;
    const cGeoUnica = { x: P.laje.cx, y: yL, w: P.caixa.w, h: P.caixa.h };
    const piscaCad = 0.45 + 0.35 * Math.sin(frame * 0.42);
    const yFundo = P.fundo.y - 40;
    corpo = (
      <g transform={`${shakeT} translate(${P.laje.cx} ${P.laje.y}) scale(${esc}) translate(${-P.laje.cx} ${-P.laje.y})`}>
        {frame >= bG && P.partes.map((x, i) => {
          const p = ip(frame, [bG + i * 2, bG + i * 2 + 10], [0, 1], OUT);
          const g = lajeGeo(x, yFundo, 100 * P.fundo.escala);
          const pT = ip(frame, [bH + i * 2, bH + i * 2 + 8], [0, 1], SUCK);
          return (
            <g key={`f${i}`} opacity={p * Math.min(1, P.fundo.op * 1.5)}>
              <Laje g={g} p={p} costura={0.6} corCostura={corCostura} sw={2} />
              <Caixa x={g.centro.x} y={yFundo} w={62} h={40} p={p} tampa={1} sw={1.8} />
              {pT > 0.01 && <TileCliente x={g.centro.x} y={yFundo - 62} tam={22} aceso={1} p={pT} />}
            </g>
          );
        })}
        <g opacity={opGeral}>
        {lajes.map((l, i) => {
          if (t > 0.985 && i > 0) return null;
          const g = lajeGeo(l.cx, yL, l.w, { h: P.laje.h });
          return (
            <g key={i}>
              <Laje g={g} costura={0.7 + 0.3 * Math.sin((frame / 30) * 2 * Math.PI)} corCostura={corCostura} sw={2.4} />
              <Camara x={g.centro.x} y={yL} w={l.w * 0.66} h={P.camaraH * (t > 0.5 ? 1 : 0.8)} sw={1.6} />
            </g>
          );
        })}
        {t > 0.985 ? (
          <Caixa x={P.laje.cx} y={yL} w={P.caixa.w} h={P.caixa.h} tampa={1} divisorias={3} sw={2.6} />
        ) : (
          lajes.map((l, i) => (
            <Caixa key={i} x={l.cx + l.w * LAJE.skew / 2} y={yL} w={P.caixa.w / nComp - 6} h={P.caixa.h}
                   tampa={1} divisoriasSolidas lacre={ip(frame, [impactFrame + i * 2, impactFrame + i * 2 + 8], [0, 1], OUT)}
                   corLacre={corNoAr} sw={2.6} glow={G} />
          ))
        )}
        {Array.from({ length: nComp }, (_, i) => {
          const alvo = t > 0.985
            ? compartimentoXY(i, cGeoUnica, 3)
            : { x: lajes[i]!.cx + lajes[i]!.w * LAJE.skew / 2, y: yL - P.caixa.h * 0.4 };
          return <TileCliente key={i} x={alvo.x} y={alvo.y} tam={P.tile} aceso={1} glow={G} />;
        })}
        {frame >= bB && Array.from({ length: nComp }, (_, i) => {
          const base = t > 0.985 ? compartimentoXY(i, cGeoUnica, 3) : { x: lajes[i]!.cx, y: yL - P.caixa.h * 0.4 };
          const deriva = ip(frame, [bB + 6, bB + 18], [0, 30], SUCK) * t;
          const volta = ip(frame, [impactFrame, impactFrame + 10], [1, 0], OUT);
          const vaz = deriva * volta;
          const nasce = ip(frame, [bB + i * 2, bB + i * 2 + 8], [0, 1], OUT);
          return (
            <g key={`d${i}`} opacity={nasce}>
              <circle cx={base.x - 16} cy={base.y + 12} r={3.2} fill={KIN.cyan} />
              <circle cx={base.x} cy={base.y + 18} r={3.2} fill={KIN.cyan} />
              <circle cx={base.x + 12 + vaz} cy={base.y + 14} r={3.6}
                      fill={vaz > 6 ? KIN.red : KIN.cyan} filter={vaz > 6 ? G : undefined} />
            </g>
          );
        })}
        {frame >= bA && Array.from({ length: nComp }, (_, i) => {
          const alvo = t > 0.985 ? compartimentoXY(i, cGeoUnica, 3) : { x: lajes[i]!.cx + 8, y: yL - P.caixa.h * 0.4 };
          const desce = ip(frame, [bA + i * 2, bA + i * 2 + 8], [0, 1], OUT);
          const fecha = ip(frame, [bE + i * 2, bE + i * 2 + 7], [0, 1], OUT);
          const pairando = 6 * (1 - fecha) * Math.sin(frame * 0.3 + i);
          const cor = fecha > 0.5 ? corNoAr : KIN.gold;
          return (
            <g key={`c${i}`} opacity={desce * (fecha > 0.5 ? 1 : piscaCad)}
               transform={`translate(${alvo.x} ${alvo.y - P.caixa.h * 0.62 - 14 * (1 - fecha) + pairando})`}>
              <Glifo nome="cadeado" cor={cor} tam={P.cadeado} peso={2.2} filtro={fecha > 0.5 ? G : undefined} />
            </g>
          );
        })}
        </g>
        {frame >= bI && Array.from({ length: 8 }, (_, i) => {
          const f0 = bI + Math.round(i * 1.5);
          const p = ip(frame, [f0, f0 + 16], [0, 1], OUT);
          if (p <= 0.01 || p >= 0.999) return null;
          const atras = i >= 4;
          const x = atras ? P.partes[i - 4]! : lajes[i]!.cx;
          const y0 = atras ? yFundo - 70 : yL - P.caixa.h - 20;
          return (
            <g key={`m${i}`} opacity={(1 - p) * (atras ? 0.55 : 1)} transform={`translate(${x} ${y0 - 40 * p})`}>
              <Glifo nome="moeda" cor={corNoAr} tam={20} peso={2} />
            </g>
          );
        })}
        {partiu > 0.02 && partiu < 0.6 && (
          <Onda x={P.laje.cx} y={yL - 30} r0={20} r1={110} t={ip(frame, [impactFrame, impactFrame + 14], [0, 1])}
                cor={corNoAr} />
        )}
      </g>
    );
  }

  if (estado === "comecando") {
    const C = POSES.topologia.comecando;
    const P = POSES.topologia.privacidade;
    const some = ip(frame, [bA, bA + 15], [0, 1], OUT);

    const desliza = ip(frame, [bA + 20, bA + 38], [0, 1], SUCK);
    const sobe = ip(frame, [bB, bB + 9], [0, C.sobe], OUT);
    const fl = flutua(frame, 3, 0.8) * 0.67;
    const xIni = P.partes[1]!;
    const yIni = P.laje.y;
    const cx = xIni + (C.cx - xIni) * desliza;
    const yL = yIni + (C.y - yIni) * desliza - sobe + fl;
    const w = 100 + (C.laje.w - 100) * desliza;
    const cw = (P.caixa.w / 4 - 6) + (C.caixa.w - (P.caixa.w / 4 - 6)) * desliza;
    const ch = P.caixa.h + (C.caixa.h - P.caixa.h) * desliza;
    const g = lajeGeo(cx, yL, w, { h: C.laje.h });
    const cGeo = { x: g.centro.x, y: yL, w: cw, h: ch };
    const tAnel = frame >= bD ? ip(frame, [bD, durF - 1], [0, 1]) : -1;

    const kEsc = 1 + (escala - 1) * desliza;
    const escSobrev = escala === 1 ? undefined
      : `translate(${alvoX} ${alvoY}) scale(${kEsc}) translate(${-alvoX} ${-alvoY})`;
    corpo = (
      <g transform={shakeT}>
        {Array.from({ length: 8 }, (_, i) => {
          const atras = i >= 4;
          const idx = atras ? i - 4 : i;
          if (!atras && idx === 1) return null;
          const f0 = bA + (atras ? idx : 4 + idx) * 1;
          const op = (atras ? P.fundo.op : 1) * ip(frame, [f0, f0 + 12], [0.6, 0]);
          if (op <= 0.01) return null;
          const gg = atras
            ? lajeGeo(P.partes[idx]!, P.fundo.y - 40, 100 * P.fundo.escala)
            : lajeGeo(P.partes[idx]!, P.laje.y + fl, 100, { h: P.laje.h });
          return (
            <g key={i} opacity={op} style={{ filter: `blur(${some * 3}px)` }}>
              <Laje g={gg} costura={0.4} corCostura={corCostura} sw={2} />
              <Caixa x={gg.centro.x} y={gg.y} w={atras ? 62 : P.caixa.w / 4 - 6} h={atras ? 40 : P.caixa.h}
                     tampa={1} sw={1.8} />
            </g>
          );
        })}
        <g transform={escSobrev}>
          <Laje g={g} costura={0.7 + 0.3 * Math.sin((frame / 30) * 2 * Math.PI)}
                corCostura={frame >= bB ? corNoAr : corCostura} sw={2.6} />
          <Caixa x={g.centro.x} y={yL} w={cw} h={ch} tampa={1} divisorias={3} sw={2.8} glow={G} />
          {Array.from({ length: 4 }, (_, i) => {
            const a = ip(frame, [bB + i * 2, bB + i * 2 + 7], [0, 1], OUT);
            const pos = compartimentoXY(i, cGeo, 3);
            return <TileCliente key={i} x={pos.x} y={pos.y} tam={22 + 6 * desliza} aceso={a} glow={G} />;
          })}
          {tAnel > 0 && tAnel < 1 && (
            <Onda x={g.centro.x} y={yL - ch * 0.5} r0={20} r1={90} t={tAnel} cor={corNoAr} opMax={0.75} />
          )}
        </g>
      </g>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: full ? KIN.bg : (transparent ? "transparent" : KIN.bg) }}>
      {full && <Vignette color="#05070B" />}
      {!full && (
        <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH}
                  fadeL={fadeL} fadeR={fadeR} fadeT={fadeT} fadeB={fadeB}
                  op={scrimOp * alfa} />
      )}
      <AbsoluteFill style={{ opacity: full ? 1 : alfa }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs><GlowDefs id="topo-glow" std={3.5} /></defs>
          <LajeDefs id="topo" />
          <g transform={escala === 1 || estado === "comecando" ? undefined
            : `translate(${alvoX} ${alvoY}) scale(${escala}) translate(${-pivotX} ${-pivotY})`}>
            {corpo}
          </g>
        </svg>
      </AbsoluteFill>
      {full && (
        <>
          <Flash opacity={imp.flash} color="rgba(255,194,75,0.55)" at="50% 60%" />
          <div style={{ position: "absolute", left: 860, top: 560, width: 200, height: 200 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} count={10} spread={150}
                      colors={[KIN.gold, corCostura]} />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

export const _topologiaCores = { MORTO, c01 };
