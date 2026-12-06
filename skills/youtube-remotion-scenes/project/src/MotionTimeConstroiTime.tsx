import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { FlashLocal, parseCaixa, type Caixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";
import {
  BolhaLead, Humano, Lead, Roteador, Tile, TimeDefs, glow, type Agente,
} from "./timeAgencia";

export const timeConstroiTimeSchema = z.object({
  durF: z.number(),

  fase: z.enum(["constroi", "fecha"]),
  transparent: z.boolean(),

  anchor: z.string(),
  scrim: z.number(),
  fadeInF: z.number(),

  fadeOutIniF: z.number(),
  fadeOutF: z.number(),
  impactFrame: z.number(),

  fFicha: z.number(),
  fTerm0: z.number(), fTerm1: z.number(), fTerm2: z.number(),
  fSuga: z.number(),
  fFeixes: z.number(),
  fRoteador: z.number(),
  fTile0: z.number(), fTile1: z.number(), fTile2: z.number(), fTile3: z.number(),
  fPerimetro: z.number(),
  perimetroDrawF: z.number(),

  fLead: z.number(),
  fBolha: z.number(),
  fContrato: z.number(),
  fSelo: z.number(),
  fHumano: z.number(),
  corSistema: z.string(),
  corIa: z.string(),
  corOk: z.string(),
  rotulos: z.array(z.string()),
});
type Props = z.infer<typeof timeConstroiTimeSchema>;

const CAIXA_PADRAO: Caixa = [1450, 0, 1920, 380];
const MORTO = "#5A626D";

const O = {
  ficha: { x: 78, y: 62, tam: 64 },
  term: { cx: [110, 240, 370], cy: 120, w: 88, h: 56 },
  roteador: { x: 240, y: 230, escala: 0.5 },
  tile: { cx: [110, 195, 285, 370], cy: 300, escala: 0.55 },
  perim: { x0: 61, y0: 188, x1: 418, y1: 349, r: 8 },

  lead: { x: 66, y: 336, tam: 38 },
  contrato: { x: 70, y: 250, tam: 40 },
  selo: { x: 70, yDe: 190, yPara: 250, tam: 32 },
  humano: { x: 443, y: 300, tam: 28 },
  feixeY: 250,
};
const AG: Agente[] = ["comercial", "onboarding", "suporte", "recepcao"];

export const MotionTimeConstroiTime: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [zx, zy, zx1, zy1] = parseCaixa(p.anchor, CAIXA_PADRAO);
  const X = (v: number) => zx + v;
  const Y = (v: number) => zy + v;
  const fecha = p.fase === "fecha";

  const entrada = p.fadeInF <= 0 ? 1 : interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const saida = p.fadeOutIniF < 0
    ? 1
    : interpolate(frame, [p.fadeOutIniF, p.fadeOutIniF + p.fadeOutF], [1, 0], { ...clamp, easing: OUT });
  const fade = entrada * saida;

  const pFicha = interpolate(frame, [0, p.fFicha], [0, 1], { ...clamp, easing: SNAP });

  const suga = interpolate(frame, [p.fSuga - 10, p.fSuga], [0, 1], { ...clamp, easing: SUCK });
  const fichaX = O.ficha.x + (O.term.cx[1]! - O.ficha.x) * suga;
  const fichaY = O.ficha.y + (O.term.cy - O.ficha.y) * suga;
  const fichaEsc = 1 - 0.88 * suga;
  const velFicha = Math.abs(suga - interpolate(frame - 1, [p.fSuga - 10, p.fSuga], [0, 1], { ...clamp, easing: SUCK }));
  const blurFicha = Math.min(7, velFicha * 150);

  const fTerm = [p.fTerm0, p.fTerm1, p.fTerm2];
  const pTerm = fTerm.map((f) => interpolate(frame, [f - 8, f], [0, 1], { ...clamp, easing: SNAP }));

  const recuo = fecha
    ? 0.4
    : interpolate(frame, [p.fPerimetro, p.fPerimetro + p.perimetroDrawF], [1, 0.4], { ...clamp, easing: OUT });

  const pFeixe = interpolate(frame, [p.fFeixes, p.fFeixes + 8], [0, 1], { ...clamp, easing: OUT });
  const pRoteador = fecha ? 1 : interpolate(frame, [p.fRoteador - 8, p.fRoteador], [0, 1], { ...clamp, easing: SNAP });
  const fTile = [p.fTile0, p.fTile1, p.fTile2, p.fTile3];
  const pTile = fTile.map((f) => (fecha ? 1 : interpolate(frame, [f - 6, f], [0, 1], { ...clamp, easing: SNAP })));
  const pPerim = fecha
    ? 1
    : interpolate(frame, [p.fPerimetro, p.fPerimetro + p.perimetroDrawF], [0, 1], { ...clamp, easing: OUT });

  const dePe = fecha ? 1 : interpolate(frame, [p.fPerimetro + p.perimetroDrawF, p.fPerimetro + p.perimetroDrawF + 6], [0, 1], clamp);
  const respira = 1 + 0.02 * dePe * Math.sin(frame * 0.13);

  const pLead = interpolate(frame, [p.fLead, p.fLead + 8], [0, 1], { ...clamp, easing: SNAP });
  const tBolha = interpolate(frame, [p.fBolha, p.fBolha + 12], [0, 1], { ...clamp, easing: SUCK });
  const pAresta = interpolate(frame, [p.fBolha + 10, p.fBolha + 18], [0, 1], { ...clamp, easing: OUT });
  const tContrato = interpolate(frame, [p.fContrato, p.fContrato + 14], [0, 1], { ...clamp, easing: SUCK });
  const seloCai = interpolate(frame, [p.fSelo - 9, p.fSelo], [0, 1], { ...clamp, easing: SUCK });
  const pHumano = interpolate(frame, [p.fHumano, p.fHumano + 12], [0, 1], { ...clamp, easing: OUT });
  const pFio = interpolate(frame, [p.fHumano + 6, p.fHumano + 18], [0, 1], { ...clamp, easing: OUT });

  const cresce = (f0: number, f1: number, a: number, b: number) =>
    interpolate(frame, [f0, f1], [a, b], { ...clamp, easing: OUT });

  const camaX1 = fecha ? zx1 : Math.max(
    cresce(p.fTerm0 - 8, p.fTerm2, 1640, 1900),
    cresce(p.fRoteador - 12, p.fTile0, 1900, zx1),
  );
  const camaY1 = fecha ? zy1 : Math.max(
    cresce(p.fTerm0 - 8, p.fTerm2, zy + 155, zy + 190),
    cresce(p.fFeixes - 4, p.fFeixes + 12, zy + 190, zy + 280),
    cresce(p.fRoteador - 12, p.fTile0, zy + 280, zy1),
  );
  const camaFadeR = fecha ? 0 : Math.max(0, Math.min(70, (zx1 - camaX1) * 0.9 + (camaX1 < zx1 - 2 ? 20 : 0)));

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: fecha ? 3 : 2, pulse: fecha ? 0.1 : 0.07,
  });

  const contratoX = O.tile.cx[0]! + (O.contrato.x - O.tile.cx[0]!) * tContrato;
  const contratoY = O.tile.cy + (O.contrato.y - O.tile.cy) * tContrato;
  const seloY = O.selo.yDe + (O.selo.yPara - O.selo.yDe) * seloCai;

  const bolhaDe = { x: X(O.lead.x + 26), y: Y(O.lead.y - 18) };
  const bolhaPara = { x: X(O.roteador.x), y: Y(O.roteador.y) };

  const ID = fecha ? "tct-f" : "tct-c";
  const G = glow(ID);

  const { x0: px0, y0: py0, x1: px1, y1: py1, r: pr } = O.perim;
  const D_PERIM =
    `M ${X(px0 + pr)} ${Y(py0)} L ${X(px1 - pr)} ${Y(py0)} Q ${X(px1)} ${Y(py0)} ${X(px1)} ${Y(py0 + pr)}` +
    ` L ${X(px1)} ${Y(py1 - pr)} Q ${X(px1)} ${Y(py1)} ${X(px1 - pr)} ${Y(py1)}` +
    ` L ${X(px0 + pr)} ${Y(py1)} Q ${X(px0)} ${Y(py1)} ${X(px0)} ${Y(py1 - pr)}` +
    ` L ${X(px0)} ${Y(py0 + pr)} Q ${X(px0)} ${Y(py0)} ${X(px0 + pr)} ${Y(py0)} Z`;

  const D_FIO =
    `M ${X(O.tile.cx[0]!)} ${Y(O.tile.cy + 27)} L ${X(O.tile.cx[0]!)} ${Y(358)}` +
    ` L ${X(O.humano.x)} ${Y(358)} L ${X(O.humano.x)} ${Y(O.humano.y + 18)}`;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={zx} y={zy} w={camaX1 - zx} h={camaY1 - zy}
        fadeL={60} fadeR={camaFadeR} fadeT={0} fadeB={60} op={p.scrim * fade} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} opacity={fade}>
        <defs>
          <TimeDefs id={ID} />
          <filter id={`${ID}-mb`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={`${blurFicha} 0`} />
          </filter>
          <mask id={`${ID}-perim`} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
            <path d={D_PERIM} fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="butt"
              pathLength={1} strokeDasharray={`${Math.max(0.001, pPerim)} 1`} />
          </mask>
        </defs>

        <g opacity={recuo}>
          {O.term.cx.map((cx, i) => {
            const q = pTerm[i]!;
            if (q <= 0.01) return null;
            const sc = 0.6 + 0.4 * Math.min(q, 1.35);
            const cursorOn = frame % 24 < 13 ? 1 : 0.15;
            return (
              <g key={i} transform={`translate(${X(cx)} ${Y(O.term.cy)}) scale(${sc})`} opacity={Math.min(1, q * 1.6)}>
                <rect x={-O.term.w / 2} y={-O.term.h / 2} width={O.term.w} height={O.term.h} rx={8}
                  fill={KIN.bg} fillOpacity={0.92} stroke={p.corIa} strokeWidth={2.2} />
                <line x1={-O.term.w / 2 + 2} y1={-O.term.h / 2 + 13} x2={O.term.w / 2 - 2} y2={-O.term.h / 2 + 13}
                  stroke={p.corIa} strokeWidth={1.2} strokeOpacity={0.5} />
                {[0, 1, 2].map((k) => (
                  <circle key={k} cx={-O.term.w / 2 + 10 + k * 9} cy={-O.term.h / 2 + 6.5} r={2.2} fill={p.corIa} opacity={0.65} />
                ))}
                <rect x={-O.term.w / 2 + 10} y={2} width={13} height={17} fill={p.corIa} opacity={cursorOn} />
              </g>
            );
          })}
        </g>

        {!fecha && suga < 0.995 && pFicha > 0.01 && (
          <g transform={`translate(${X(fichaX)} ${Y(fichaY)}) scale(${(0.6 + 0.4 * Math.min(pFicha, 1.35)) * fichaEsc})`}
            opacity={Math.min(1, pFicha * 1.6) * (1 - suga * 0.35)}
            filter={blurFicha > 0.5 ? `url(#${ID}-mb)` : undefined}>
            <rect x={-O.ficha.tam / 2 - 5} y={-O.ficha.tam / 2 - 5} width={O.ficha.tam + 10} height={O.ficha.tam + 10}
              rx={7} fill={KIN.bg} fillOpacity={0.7} />
            <Glifo nome="pagina" cor={p.corSistema} tam={O.ficha.tam} peso={1.8} filtro={G} />
          </g>
        )}

        {!fecha && pFeixe > 0.01 && O.term.cx.map((cx, i) => (
          <line key={i} x1={X(cx)} y1={Y(O.term.cy + O.term.h / 2 + 4)}
            x2={X(cx)} y2={Y(O.term.cy + O.term.h / 2 + 4 + (O.feixeY - O.term.cy - O.term.h / 2 - 4) * pFeixe)}
            stroke={p.corIa} strokeWidth={2} strokeOpacity={0.85 * (1 - 0.75 * pPerim)} strokeLinecap="round" />
        ))}
        {!fecha && O.tile.cx.map((cx, i) => {
          const q = pTile[i]!;
          const vivo = interpolate(q, [0, 0.35, 1], [0, 1, 0], clamp);
          if (vivo <= 0.02) return null;
          const orig = O.term.cx[Math.min(2, Math.round((i / 3) * 2))]!;
          return (
            <line key={i} x1={X(orig)} y1={Y(O.feixeY)} x2={X(cx)} y2={Y(O.tile.cy - 26)}
              stroke={p.corIa} strokeWidth={1.8} strokeOpacity={0.8 * vivo} strokeLinecap="round" />
          );
        })}

        {pPerim > 0.005 && (
          <g mask={`url(#${ID}-perim)`}>
            <path d={D_PERIM} fill="none" stroke={KIN.bg} strokeWidth={7} strokeOpacity={0.5}
              strokeDasharray="9 7" strokeLinecap="round" />
            <path d={D_PERIM} fill="none" stroke={p.corSistema} strokeWidth={2.4} strokeOpacity={0.9}
              strokeDasharray="9 7" strokeLinecap="round" />
          </g>
        )}

        <g transform={`translate(${X(O.roteador.x)} ${Y(O.roteador.y + 40)}) scale(${respira * (1 + (fecha ? pulse : 0))}) translate(${-X(O.roteador.x)} ${-Y(O.roteador.y + 40)})`}>
          {fecha && pAresta > 0.005 && (
            <line x1={X(O.roteador.x)} y1={Y(O.roteador.y)} x2={X(O.roteador.x + (O.tile.cx[0]! - O.roteador.x) * pAresta)}
              y2={Y(O.roteador.y + (O.tile.cy - 26 - O.roteador.y) * pAresta)}
              stroke={p.corIa} strokeWidth={2.6} strokeLinecap="round" filter={G} />
          )}
          {pRoteador > 0.01 && (
            <Roteador x={X(O.roteador.x)} y={Y(O.roteador.y)} escala={O.roteador.escala} p={pRoteador}
              agulha={fecha ? 96 : 90} estado={fecha && frame >= p.fBolha + 10 && frame < p.fBolha + 22 ? "ativo" : "vivo"}
              filtro={G} glowOp={1} />
          )}
          {O.tile.cx.map((cx, i) => {
            const q = pTile[i]!;
            if (q <= 0.01) return null;
            const aceso = fecha && i === 0 && frame >= p.fBolha + 16 && frame < p.fContrato + 10;
            return (
              <Tile key={i} agente={AG[i]!} x={X(cx)} y={Y(O.tile.cy)} escala={O.tile.escala} p={q}
                estado={aceso ? "ativo" : "vivo"} filtro={G} glowOp={1} />
            );
          })}
        </g>

        {fecha && (
          <g transform={`translate(${shakeX} ${shakeY})`}>
            {pLead > 0.01 && <Lead x={X(O.lead.x)} y={Y(O.lead.y)} tam={O.lead.tam} p={pLead} />}
            {pLead > 0.01 && tBolha < 0.995 && (
              <BolhaLead de={bolhaDe} para={bolhaPara} t={tBolha} p={pLead} tam={30} whats={false}
                cor={p.corIa} estado="quente" filtro={G} />
            )}
            {tContrato > 0.005 && (
              <g transform={`translate(${X(contratoX)} ${Y(contratoY)})`} opacity={Math.min(1, tContrato * 3)}>
                <rect x={-O.contrato.tam / 2 - 4} y={-O.contrato.tam / 2 - 4} width={O.contrato.tam + 8}
                  height={O.contrato.tam + 8} rx={6} fill={KIN.bg} fillOpacity={0.72} />
                <Glifo nome="documento" cor={p.corSistema} tam={O.contrato.tam} peso={1.8} filtro={G} />
                <line x1={-11} y1={13} x2={11} y2={13} stroke={p.corSistema} strokeWidth={1.6} strokeOpacity={0.8} />
              </g>
            )}
            {seloCai > 0.005 && (
              <g transform={`translate(${X(O.selo.x)} ${Y(seloY)}) scale(${1 + pulse})`} opacity={Math.min(1, seloCai * 3)}>
                <Glifo nome="selo" cor={p.corOk} tam={O.selo.tam} peso={2} filtro={G} />
              </g>
            )}
            {pFio > 0.005 && (
              <path d={D_FIO} fill="none" stroke={MORTO} strokeWidth={1.4} strokeDasharray="5 6"
                pathLength={1} strokeDashoffset={1 - pFio} style={{ strokeDasharray: "0.02 0.024" }} opacity={0.75} />
            )}
            {pHumano > 0.01 && (
              <Humano x={X(O.humano.x)} y={Y(O.humano.y)} tam={O.humano.tam} p={pHumano} estado="morto" />
            )}
          </g>
        )}
      </svg>

      <div style={{ position: "absolute", left: fecha ? X(O.selo.x) : X(O.term.cx[1]!), top: fecha ? Y(O.selo.yPara) : Y(O.term.cy), width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
          colors={fecha ? [p.corOk, p.corSistema] : [p.corIa, p.corSistema]} count={6} spread={30} />
      </div>

      <FlashLocal x={fecha ? X(O.selo.x) : X(O.term.cx[1]!)} y={fecha ? Y(O.selo.yPara) : Y(O.term.cy)}
        r={74} opacity={flash * 0.55 * fade} color={fecha ? p.corOk : p.corIa} />
    </AbsoluteFill>
  );
};

export const timeConstroiTimeDefaults: Props = {
  durF: 277,
  fase: "constroi",
  transparent: true,
  anchor: "1450,0,1920,380",
  scrim: 0.72,
  fadeInF: 6,
  fadeOutIniF: -1,
  fadeOutF: 10,
  impactFrame: 79,
  fFicha: 12,
  fTerm0: 59, fTerm1: 66, fTerm2: 74,
  fSuga: 79,
  fFeixes: 109,
  fRoteador: 136,
  fTile0: 142, fTile1: 145, fTile2: 148, fTile3: 151,
  fPerimetro: 191,
  perimetroDrawF: 16,
  fLead: 0,
  fBolha: 12,
  fContrato: 26,
  fSelo: 87,
  fHumano: 100,
  corSistema: KIN.gold,
  corIa: KIN.cyan,
  corOk: KIN.green,
  rotulos: [],
};
