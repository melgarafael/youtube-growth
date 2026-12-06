import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { BOCA, Camadas, Ficha, SiloWire } from "./bancoDeDados";
import type { Estado } from "./bancoDeDados";
import { AGENDA, BALOES, FICHAS, PULSOS } from "./bancoDeDados";
import { GlowDefs, KIN, OUT, SUCK, clamp, useImpact } from "./fx";
import { Caixa, LajeDefs, MORTO, MaquinaVps, PontoStatus, flutua, poseLaje } from "./lajeVps";
import { FlashNaZona, RicocheteNaZona } from "./maquinaRemota";
import { ScrimBox } from "./scrimBox";

const SILO_TETO = 25;
const SILO_PISO = 577;

export const oBancoEhSeuSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),

  impact2Frame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  scrimOp: z.number(),
  fadeInF: z.number(),
  fadeOutF: z.number(),

  fEntra: z.number(),
  fFicha: z.number(),
  fFichaFim: z.number(),
  fCorte1: z.number(),
  fCorte2: z.number(),
  fDescida: z.number(),

  siloEsc: z.number(),
  siloCx: z.number(),
  siloBocaY: z.number(),

  entradaPx: z.number(),

  descidaPx: z.number(),

  camadasLit: z.number(),

  blocoW: z.number(),
  blocoH: z.number(),
  bloco1Cx: z.number(),
  bloco2Cx: z.number(),
  blocoBaseY: z.number(),
  blocoOp: z.number(),
});

type Props = z.infer<typeof oBancoEhSeuSchema>;

export const oBancoEhSeuDefaults: Props = {
  durF: 174,
  impactFrame: 12,
  impact2Frame: 158,
  transparent: true,
  zonaX: 20,
  zonaY: 40,
  zonaW: 525,
  zonaH: 420,
  scrimOp: 0.9,
  fadeInF: 5,
  fadeOutF: 8,
  fEntra: 6,
  fFicha: 19,
  fFichaFim: 58,
  fCorte1: 84,
  fCorte2: 100,
  fDescida: 116,
  siloEsc: 0.42,
  siloCx: 290,
  siloBocaY: 117,
  entradaPx: 284,
  descidaPx: 288,
  camadasLit: 0.45,
  blocoW: 88,
  blocoH: 52,
  bloco1Cx: 92,
  bloco2Cx: 488,
  blocoBaseY: 98,
  blocoOp: 0.55,
};

const Fio: React.FC<{
  x1: number; y1: number; x2: number; y2: number;
  cor: string; sw?: number; p?: number; corte?: number; marcha?: number; op?: number;
}> = ({ x1, y1, x2, y2, cor, sw = 2.6, p = 1, corte = 0, marcha = -1, op = 1 }) => {
  if (p <= 0.004 || op <= 0.005 || corte >= 0.999) return null;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const recua = 0.46 * corte;
  const seg = (ax: number, ay: number, t: number) => {

    const bx = ax + (mx - ax) * t, by = ay + (my - ay) * t;
    return { bx, by };
  };
  const t = Math.min(1, p) * (1 - recua);
  const a = seg(x1, y1, corte > 0 ? t : Math.min(1, p * 2));
  const b = seg(x2, y2, corte > 0 ? t : Math.min(1, p * 2));
  const linhas: [number, number, number, number][] =
    corte > 0
      ? [[x1, y1, a.bx, a.by], [x2, y2, b.bx, b.by]]
      : [[x1, y1, x1 + (x2 - x1) * Math.min(1, p), y1 + (y2 - y1) * Math.min(1, p)]];
  return (
    <g opacity={op}>
      {linhas.map(([ax, ay, bx, by], i) => (
        <g key={i}>
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={cor} strokeWidth={sw * 3}
                strokeOpacity={0.2} strokeLinecap="round" />
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={cor} strokeWidth={sw}
                strokeLinecap="round" />
          {marcha >= 0 && (
            <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#FFF3D6" strokeWidth={sw * 0.8}
                  strokeDasharray="7 26" strokeDashoffset={-marcha} strokeOpacity={0.75}
                  strokeLinecap="round" />
          )}
        </g>
      ))}
    </g>
  );
};

export const MotionOBancoEhSeu: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp1 = useImpact(frame, fps, p.impactFrame, { shake: 2.2, pulse: 0.06, flashDur: 6 });
  const imp2 = useImpact(frame, fps, p.impact2Frame, { shake: 2.6, pulse: 0.08, flashDur: 6 });

  const entra = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const sai = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], { ...clamp, easing: OUT });
  const vida = entra * sai;
  if (vida <= 0.004) return null;

  const g = poseLaje("u6-01");
  const AGUA = g.y;
  const flutLaje = flutua(frame);

  const s = p.siloEsc;
  const siloX = p.siloCx - BOCA.x * s;
  const siloY = p.siloBocaY - BOCA.y * s;
  const siloBase = siloY + SILO_PISO * s;
  const siloTopo = siloY + SILO_TETO * s;
  const siloCy = (siloTopo + siloBase) / 2;

  const siloDyEm = (f: number): number => {
    const sobe = interpolate(f, [0, p.fEntra], [p.entradaPx, 0], { ...clamp, easing: SUCK });
    const desce = interpolate(f, [p.fDescida, p.impact2Frame], [0, p.descidaPx], { ...clamp, easing: SUCK });
    const travado =
      interpolate(f, [p.fEntra, p.fEntra + 8], [0, 1], clamp) *
      interpolate(f, [p.fDescida - 6, p.fDescida], [1, 0], clamp);
    return sobe + desce + travado * flutua(f, 3, 0.8, 1.1);
  };
  const siloDy = siloDyEm(frame);
  const siloVel = siloDy - siloDyEm(frame - 1);
  const siloBlur = Math.min(6, Math.abs(siloVel) * 0.34);
  const siloPulso = 1 + imp1.pulse;

  const morto: Estado = { dy: 0, op: 0, lit: 0 };
  const vivo: Estado = { dy: 0, op: 1, lit: p.camadasLit };
  const camFichas = FICHAS.map(() => vivo);
  const camBaloes = BALOES.map(() => vivo);
  const camPulsos = PULSOS.map(() => vivo);
  const camAgenda = AGENDA.map(() => morto);

  const boca = { x: p.siloCx, y: p.siloBocaY + siloDy };
  const b1 = { x: p.bloco1Cx + p.blocoW / 2, y: p.blocoBaseY - p.blocoH * 0.5 };
  const b2 = { x: p.bloco2Cx - p.blocoW / 2, y: p.blocoBaseY - p.blocoH * 0.5 };

  const desenha = (f0: number, dur: number) =>
    interpolate(frame, [f0, f0 + dur], [0, 1], { ...clamp, easing: OUT });

  const pFioBaixo = interpolate(frame, [4, p.impactFrame], [0, 1], { ...clamp, easing: OUT });
  const pFio1 = desenha(4, 9);
  const pFio2 = desenha(6, 9);
  const pBloco1 = desenha(2, 8);
  const pBloco2 = desenha(4, 8);

  const corteEm = (f0: number) => {
    const d = frame - f0;
    if (d < 0) return 0;
    const base = interpolate(d, [0, 7], [0, 1], { ...clamp, easing: OUT });
    return Math.max(0, Math.min(1.2, base + Math.exp(-d / 4) * Math.sin(d * 0.95) * 0.18));
  };
  const corte1 = corteEm(p.fCorte1);
  const corte2 = corteEm(p.fCorte2);

  const opBlocoEm = (f0: number, pb: number) =>
    pb * (p.blocoOp - (p.blocoOp - 0.12) * Math.min(1, corteEm(f0)));
  const dyBlocoEm = (f0: number) =>
    -interpolate(frame, [f0 + 4, f0 + 22], [0, 210], { ...clamp, easing: SUCK });

  const aceso = interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], clamp);
  const flash1 = interpolate(
    frame, [p.impactFrame - 1, p.impactFrame, p.impactFrame + 4], [0, 0.85, 0], clamp,
  );

  const fichaDyEm = (f: number) =>
    interpolate(f, [p.fFicha, p.fFichaFim], [0, 292], { ...clamp, easing: SUCK });
  const fichaDy = fichaDyEm(frame);
  const fichaViva = frame >= p.fFicha && frame <= p.fFichaFim + 2;
  const fichaE: Estado = {
    dy: fichaDy,
    op: 1,
    lit: 1,
    blur: (fichaDy - fichaDyEm(frame - 1)) * 1.7,
  };
  const fichaPeca = { x: p.siloCx - 40, y: p.siloBocaY - 12 + siloDy, w: 80, h: 24 };

  const noAr = frame >= p.impact2Frame;
  const flash2 = interpolate(
    frame, [p.impact2Frame - 1, p.impact2Frame, p.impact2Frame + 4], [0, 0.8, 0], clamp,
  );
  const leds = [0, 1, 2].map((i) =>
    interpolate(frame, [p.impact2Frame + i * 2, p.impact2Frame + i * 2 + 6], [0, 1], clamp),
  );
  const costura = noAr ? 1 : 0.28 + 0.1 * Math.sin(frame * 0.12);
  const ledR = Math.max(3.5, Math.min(g.h * 0.3, g.w * 0.022));

  const shakeX = imp1.shakeX + imp2.shakeX;
  const shakeY = imp1.shakeY + imp2.shakeY;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
        fadeL={24} fadeR={24} fadeT={24} fadeB={24}
        op={p.scrimOp * vida}
      />

      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="obsGlow" std={3} />
          <clipPath id="obsZona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <clipPath id="obsAgua">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={AGUA + flutLaje - p.zonaY} />
          </clipPath>
          <filter id="obsBlur" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={`0 ${siloBlur.toFixed(2)}`} />
          </filter>
        </defs>
        <LajeDefs id="obsLaje" />

        <g clipPath="url(#obsZona)" opacity={vida}>
          <g transform={`translate(${shakeX} ${shakeY})`}>
            <g transform={`translate(0 ${dyBlocoEm(p.fCorte1)})`}>
              <Caixa x={p.bloco1Cx} y={p.blocoBaseY} w={p.blocoW} h={p.blocoH}
                     p={pBloco1} tampa={1} cor={MORTO} corLacre={MORTO} sw={2.4}
                     op={opBlocoEm(p.fCorte1, pBloco1)} />
            </g>
            <g transform={`translate(0 ${dyBlocoEm(p.fCorte2)})`}>
              <Caixa x={p.bloco2Cx} y={p.blocoBaseY} w={p.blocoW} h={p.blocoH}
                     p={pBloco2} tampa={1} cor={MORTO} corLacre={MORTO} sw={2.4}
                     op={opBlocoEm(p.fCorte2, pBloco2)} />
            </g>

            <Fio x1={boca.x} y1={boca.y} x2={b1.x} y2={b1.y} cor={MORTO} sw={2.4}
                 p={pFio1} corte={corte1} op={0.9} />
            <Fio x1={boca.x} y1={boca.y} x2={b2.x} y2={b2.y} cor={MORTO} sw={2.4}
                 p={pFio2} corte={corte2} op={0.9} />

            <g clipPath="url(#obsAgua)">
              <Fio x1={boca.x} y1={siloBase + siloDy} x2={g.centro.x - g.skew / 2} y2={AGUA + flutLaje}
                   cor={MORTO} sw={2.6} p={pFioBaixo} op={0.9 * (1 - aceso)} />
              <Fio x1={boca.x} y1={siloBase + siloDy} x2={g.centro.x - g.skew / 2} y2={AGUA + flutLaje}
                   cor={KIN.cyan} sw={2.8} p={pFioBaixo} op={aceso}
                   marcha={fichaViva ? (frame * 2.6) % 33 : -1} />
              <g filter={siloBlur > 0.06 ? "url(#obsBlur)" : undefined}>
                <g transform={`translate(${p.siloCx} ${siloCy + siloDy}) scale(${siloPulso}) translate(${-p.siloCx} ${-(siloCy + siloDy)})`}>
                  <g transform={`translate(${siloX} ${siloY + siloDy}) scale(${s})`}>
                    <SiloWire draw={1} lit={0.35 + 0.25 * aceso} cor={KIN.gold} sw={5} />
                    <Camadas fichas={camFichas} baloes={camBaloes} pulsos={camPulsos}
                             agenda={camAgenda} linhas={[0, 0.55, 0.55, 0]} />
                  </g>
                </g>
              </g>

              {fichaViva && <Ficha p={fichaPeca} e={fichaE} cor={KIN.gold} />}
            </g>

            <MaquinaVps
              g={g} fase="acesa" p={1} pulso={1 + imp2.pulse} dy={flutLaje}
              carcaca={0.96} camara={0} modulo={false} chao={0}
              corCostura={noAr ? KIN.green : KIN.cyan} costura={costura}
              tPonto={0.5 + 0.5 * Math.sin(frame * 0.16)} sw={3} glow="url(#obsLaje-glow)"
            />

            {flash2 > 0.01 && (
              <g transform={`translate(0 ${flutLaje})`} opacity={flash2}>
                <path d={g.d} fill={KIN.green} fillOpacity={0.8} stroke={KIN.green} strokeWidth={6}
                      strokeLinejoin="round" />
              </g>
            )}

            <g transform={`translate(0 ${flutLaje})`}>
              {leds.map((t, i) => (
                <PontoStatus key={i}
                  x={g.xf0 + g.w * (0.32 + i * 0.15)} y={g.yf - g.h * 0.42} r={ledR}
                  estado={t > 0.02 ? "pisca" : "apagado"} t={t}
                  op={Math.min(1, t * 3)} glow="url(#obsLaje-glow)" />
              ))}
            </g>
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: p.zonaX, top: p.zonaY, width: p.zonaW, height: p.zonaH }}>
        <FlashNaZona zw={p.zonaW} zh={p.zonaH}
          cx={p.siloCx - p.zonaX} cy={siloBase + siloDy - p.zonaY} r={130}
          opacity={flash1 * vida} color={KIN.cyan} />
        <FlashNaZona zw={p.zonaW} zh={p.zonaH}
          cx={g.centro.x - p.zonaX} cy={g.centro.y - p.zonaY} r={95}
          opacity={flash2 * 0.45 * vida} color={KIN.green} />
        <RicocheteNaZona zw={p.zonaW} zh={p.zonaH}
          cx={p.siloCx - p.zonaX} cy={siloCy + siloDy - p.zonaY}
          frame={frame} fps={fps} impactFrame={p.impactFrame}
          colors={[KIN.cyan, KIN.gold]} count={10} spread={46} opacity={vida} />
        <RicocheteNaZona zw={p.zonaW} zh={p.zonaH}
          cx={g.centro.x - p.zonaX} cy={g.centro.y + flutLaje - p.zonaY}
          frame={frame} fps={fps} impactFrame={p.impact2Frame}
          colors={[KIN.green, KIN.gold]} count={12} spread={54} opacity={vida} />
      </div>
    </AbsoluteFill>
  );
};
