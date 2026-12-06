import React from "react";
import {
  AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Bancada, Chassi, GEO, TRILHO_LEN, baiasEm, type Pulso } from "./chassiEnxame";
import { Horario } from "./kitAgenda";
import { Glifo } from "./glifosV2";

const GLOW = "mqo-glow";

export const maquinaOperadaSchema = z.object({

  durF: z.number().default(198),

  transparent: z.boolean().default(false),

  impactFrame: z.number().default(123),

  fBraco: z.number().default(12),

  fAlavanca: z.number().default(50),

  fTique: z.number().default(76),

  fIdx1: z.number().default(146),

  fIdx2: z.number().default(161),

  fEntrega: z.number().default(177),
  staggerF: z.number().default(3),
  tiqueF: z.number().default(16),
  entregaF: z.number().default(14),

  chassiX: z.number().default(344),
  chassiY: z.number().default(156),
  chassiEscala: z.number().default(2.2),

  nBaias: z.number().default(6),
  baiasGap: z.number().default(12),

  baiaY: z.number().default(34),
  baiaH: z.number().default(150),
  bancadaLargura: z.number().default(830),
  bancadaEscala: z.number().default(1.8),
  bancadaSw: z.number().default(5),

  nPulsos: z.number().default(6),
  velAntes: z.number().default(0.0085),
  velDepois: z.number().default(0.019),
  rampaF: z.number().default(12),

  ombroX: z.number().default(2100),
  ombroY: z.number().default(-140),
  cotoveloX: z.number().default(1560),
  cotoveloY: z.number().default(150),
  alavancaL: z.number().default(30),
  alavancaA0: z.number().default(48),
  alavancaA1: z.number().default(-42),

  acesoBase: z.number().default(0.6),
  acesoTravado: z.number().default(0.92),
  assentaPx: z.number().default(6),
  shake: z.number().default(4),
  ricochetN: z.number().default(12),
  ricochetSpread: z.number().default(96),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corMorto: z.string().default("#48525F"),
  corCorte: z.string().default(KIN.red),
  corFundo: z.string().default(KIN.bg),
  sw: z.number().default(3.4),
});
type Props = z.infer<typeof maquinaOperadaSchema>;
export const maquinaOperadaDefaults: Props = maquinaOperadaSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const PecaFunil: React.FC<{ w: number; h: number; cor: string; sw: number; tq: number }> = ({
  w, h, cor, sw, tq,
}) => {
  const gap = 3.4;
  const colW = (w - 3 * gap) / 4;
  const fichas = [3, 2, 2, 1];
  const xc = (c: number) => -w / 2 + c * (colW + gap);
  const fx = interpolate(tq, [0, 1], [xc(0), xc(1)], { ...clamp, easing: SNAP });
  const fy = -h + 6 + interpolate(tq, [0, 1], [0, 20], clamp)
    - 9 * Math.sin(Math.PI * c01(tq));
  return (
    <g>
      {[0, 1, 2, 3].map((c) => (
        <g key={c}>
          <rect x={xc(c)} y={-h} width={colW} height={h} fill={cor} fillOpacity={0.05}
            stroke={cor} strokeWidth={sw * 0.8} />
          {Array.from({ length: fichas[c]! }, (_, j) => (
            <rect key={j} x={xc(c) + 1.6} y={-h + 6 + j * 10} width={colW - 3.2} height={6.6}
              rx={1.4} fill={cor} fillOpacity={0.34} stroke={cor} strokeWidth={sw * 0.4} />
          ))}
        </g>
      ))}
      {tq > 0.005 && tq < 0.998 ? (
        <rect x={fx + 1.6} y={fy} width={colW - 3.2} height={6.6} rx={1.4}
          fill={cor} fillOpacity={0.85} stroke={cor} strokeWidth={sw * 0.5} />
      ) : null}
    </g>
  );
};

const PecaFita: React.FC<{ w: number; h: number; cor: string; corIA: string; sw: number; tq: number }> = ({
  w, h, cor, corIA, sw, tq,
}) => {
  const meia = w / 2;
  const cy = -h / 2;
  const rolo = -meia + 12;
  const x0 = rolo + 13;
  const topo = cy - 13;
  const base = cy + 13;
  const passo = (meia - x0) / 5;
  const marcas = [0, 1, 2, 3, 4].map((i) => x0 + passo * (i + 0.5));
  const lx = interpolate(tq, [0, 1], [x0, meia], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <g>
      <g transform={`rotate(${tq * 260} ${rolo} ${cy})`}>
        <circle cx={rolo} cy={cy} r={11.5} fill={cor} fillOpacity={0.05} stroke={cor} strokeWidth={sw} />
        {[0, 60, 120].map((g) => (
          <line key={g} x1={rolo - Math.cos((g * Math.PI) / 180) * 11.5}
            y1={cy - Math.sin((g * Math.PI) / 180) * 11.5}
            x2={rolo + Math.cos((g * Math.PI) / 180) * 11.5}
            y2={cy + Math.sin((g * Math.PI) / 180) * 11.5}
            stroke={cor} strokeOpacity={0.5} strokeWidth={sw * 0.55} />
        ))}
      </g>
      <circle cx={rolo} cy={cy} r={3.4} fill={cor} fillOpacity={0.8} />
      <line x1={x0} y1={topo} x2={meia} y2={topo} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={x0} y1={base} x2={meia} y2={base} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={meia} y1={topo} x2={meia} y2={base} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      {marcas.map((x, i) => (
        <rect key={i} x={x - 2.4} y={topo + 3.4} width={4.8} height={4.4} rx={1.4}
          fill={cor} fillOpacity={0.55} />
      ))}
      <line x1={x0 + 3} y1={cy + 5.5} x2={meia - 3} y2={cy + 5.5} stroke={cor}
        strokeOpacity={0.4} strokeWidth={sw * 0.6} />
      {[0, 2, 4].map((i) => (
        <circle key={i} cx={marcas[i]!} cy={cy + 5.5} r={3.4} fill={cor} fillOpacity={0.85} />
      ))}
      {tq > 0.005 && tq < 0.998 ? (
        <g>
          <line x1={lx - 13} y1={cy + 5.5} x2={lx} y2={cy + 5.5} stroke={corIA} strokeOpacity={0.4}
            strokeWidth={sw * 1.1} strokeLinecap="round" />
          <circle cx={lx} cy={cy + 5.5} r={4} fill={corIA} />
        </g>
      ) : null}
    </g>
  );
};

const PecaCaso: React.FC<{
  w: number; h: number; cor: string; corIA: string; sw: number; tq: number;
}> = ({ w, h, cor, corIA, sw, tq }) => {
  const meia = w / 2;
  const prat = -h + 16;
  const cardW = 22;
  const cardH = 15;
  const cardX = 2;
  const sobe = interpolate(tq, [0, 0.62], [0, 1], { ...clamp, easing: SUCK });
  const bate = interpolate(tq, [0.55, 0.72, 1], [0, 1, 0], clamp);
  const sy = interpolate(sobe, [0, 1], [-14, prat + cardH + 3], clamp);
  return (
    <g>
      <line x1={-meia} y1={prat} x2={meia} y2={prat} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={-meia} y1={prat} x2={-meia} y2={prat + 6} stroke={cor} strokeWidth={sw * 0.7} strokeLinecap="round" />
      <line x1={meia} y1={prat} x2={meia} y2={prat + 6} stroke={cor} strokeWidth={sw * 0.7} strokeLinecap="round" />
      <g transform={`translate(${cardX + cardW / 2} ${prat - cardH / 2}) scale(${1 + bate * 0.09}) translate(${-(cardX + cardW / 2)} ${-(prat - cardH / 2)})`}>
        <rect x={cardX} y={prat - cardH} width={cardW} height={cardH} rx={2}
          fill={cor} fillOpacity={0.07} stroke={cor} strokeWidth={sw * 0.8} />
        <Glifo nome="lacre" cor={cor} tam={10} x={cardX + cardW / 2} y={prat - cardH / 2} peso={2.6} />
      </g>
      <line x1={cardX + cardW / 2} y1={-15} x2={cardX + cardW / 2} y2={prat + 4}
        stroke={cor} strokeOpacity={0.6} strokeWidth={sw * 0.6} strokeLinecap="round" />
      <line x1={-meia} y1={-14} x2={meia} y2={-14} stroke={cor} strokeWidth={sw * 0.8} strokeLinecap="round" />
      <line x1={-meia} y1={0} x2={meia} y2={0} stroke={cor} strokeWidth={sw * 0.8} strokeLinecap="round" />
      {[-22, -11, 16].map((x, i) => (
        <circle key={i} cx={x} cy={-7} r={2.6} fill={corIA} fillOpacity={0.8} />
      ))}
      {tq > 0.005 && sobe < 0.995 ? (
        <rect x={cardX + 2} y={sy - 9} width={cardW - 4} height={9} rx={1.6}
          fill={cor} fillOpacity={0.5} stroke={cor} strokeWidth={sw * 0.5} />
      ) : null}
    </g>
  );
};

const PecaHandoff: React.FC<{
  w: number; h: number; cor: string; corIA: string; corMorto: string; corCorte: string;
  sw: number; tq: number;
}> = ({ w, h, cor, corIA, corMorto, corCorte, sw, tq }) => {
  const meia = w / 2;
  const y = -12;
  const corte = -6;
  const noX = meia - 6;
  const humX = 14;
  const humY = -h + 10;
  const q = c01(tq);
  const cyq = (1 - q) * (1 - q) * y + 2 * (1 - q) * q * (humY - 6) + q * q * (humY + 11);
  const cxq = (1 - q) * (1 - q) * corte + 2 * (1 - q) * q * ((corte + humX) / 2) + q * q * humX;
  return (
    <g>
      <line x1={-meia} y1={y} x2={corte} y2={y} stroke={cor} strokeOpacity={0.16}
        strokeWidth={sw * 2.6} strokeLinecap="round" />
      <line x1={-meia} y1={y} x2={corte} y2={y} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={corte} y1={y - 8} x2={corte} y2={y + 8} stroke={corCorte} strokeWidth={sw} strokeLinecap="round" />
      <line x1={corte + 4} y1={y} x2={noX - 6} y2={y} stroke={corMorto} strokeWidth={sw * 0.7}
        strokeDasharray="3.4 3.4" />
      <circle cx={noX} cy={y} r={5} fill={corIA} fillOpacity={0.08} stroke={corIA}
        strokeWidth={sw * 0.6} strokeOpacity={0.34} />
      <path d={`M ${corte} ${y} Q ${(corte + humX) / 2} ${humY - 6} ${humX} ${humY + 11}`}
        fill="none" stroke={cor} strokeOpacity={0.35 + q * 0.55} strokeWidth={sw * 0.8} strokeLinecap="round" />
      <circle cx={humX} cy={humY} r={5} fill={cor} fillOpacity={0.1 + q * 0.16} stroke={cor} strokeWidth={sw * 0.8} />
      <path d={`M ${humX - 8} ${humY + 15} Q ${humX} ${humY + 5} ${humX + 8} ${humY + 15}`}
        fill="none" stroke={cor} strokeWidth={sw * 0.8} strokeLinecap="round" />
      {tq > 0.005 && tq < 0.998 ? (
        <circle cx={cxq} cy={cyq} r={3} fill={corIA} />
      ) : null}
    </g>
  );
};

const PecaAgenda: React.FC<{ w: number; h: number; tq: number }> = ({ w, h, tq }) => {
  const gap = 3.4;
  const ch = (h - 2 * gap) / 3;
  const marca = tq > 0.02;
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const tomado = i === 1 || (i === 2 && marca);
        return (
          <Horario key={i} x={-w / 2} y={-h + i * (ch + gap)} w={w} h={ch}
            estado={tomado ? "tomado" : "neutro"}
            t={i === 2 && marca ? Math.min(1, tq * 1.7) : 1}
            lacre={i === 1 ? 1 : marca ? c01(tq * 1.4) : 0} />
        );
      })}
    </g>
  );
};

export const MotionMaquinaOperada: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const E = p.chassiEscala;
  const W = p.sw / E;
  const slots = baiasEm(p.nBaias, p.baiasGap).map((b) => ({ ...b, y: p.baiaY, h: p.baiaH }));
  const vazia = slots[slots.length - 1]!;
  const baseY = p.chassiY + GEO.h * E;

  const velEm = (f: number) =>
    interpolate(f, [p.fAlavanca - 4, p.fAlavanca + p.rampaF - 4], [p.velAntes, -p.velDepois], {
      ...clamp, easing: Easing.inOut(Easing.quad),
    });
  let fase = 0.31;
  for (let f = 1; f <= frame; f++) fase += velEm(f);
  const vAgora = velEm(frame);
  const blur = c01(Math.abs(vAgora) / 0.022);
  const pulsos: Pulso[] = Array.from({ length: p.nPulsos }, (_, i) => ({
    t: fase + i / p.nPulsos, preso: false, blur,
  }));
  const fluxoOff = -((fase * TRILHO_LEN) % 36);

  const { shakeX, shakeY } = useImpact(frame, fps, p.impactFrame, { shake: p.shake });
  const desce = interpolate(frame, [p.impactFrame - 6, p.impactFrame], [-p.assentaPx, 0], {
    ...clamp, easing: SUCK,
  });
  const quique = frame > p.impactFrame
    ? -p.assentaPx * 0.5 * Math.exp(-(frame - p.impactFrame) / 5)
      * Math.abs(Math.sin((Math.PI * (frame - p.impactFrame)) / 7))
    : 0;
  const assenta = desce + quique;

  const aceso = interpolate(frame, [p.impactFrame - 9, p.impactFrame], [p.acesoBase, p.acesoTravado], {
    ...clamp, easing: Easing.out(Easing.quad),
  });

  const ent = interpolate(frame, [0, p.fBraco], [0, 1], { ...clamp, easing: OUT });
  const gira = interpolate(frame, [p.fAlavanca - 8, p.fAlavanca], [0, 1], { ...clamp, easing: SNAP });
  const ang = (p.alavancaA0 + (p.alavancaA1 - p.alavancaA0) * gira) * (Math.PI / 180);
  const pivoX = p.chassiX + (slots[2]!.x + slots[2]!.w / 2) * E;
  const pivoY = p.chassiY + slots[2]!.y * E + assenta;

  const tique = (i: number) =>
    interpolate(frame, [p.fTique + i * p.staggerF, p.fTique + i * p.staggerF + p.tiqueF], [0, 1], clamp);

  const passo = (fim: number, de: number, para: number) =>
    interpolate(frame, [fim - 9, fim], [de, para], { ...clamp, easing: SUCK });

  const idxX =
    frame < p.fIdx2 - 9 ? passo(p.fIdx1, 150, 262)
      : frame < p.fEntrega - 9 ? passo(p.fIdx2, 262, 380)
        : passo(p.fEntrega, 380, vazia.x + vazia.w / 2);

  const abre = interpolate(
    frame,
    [p.fIdx1 + 2, p.fIdx2, p.fEntrega + p.entregaF - 3, p.fEntrega + p.entregaF + 4],
    [0, 1, 1, 0],
    { ...clamp, easing: SNAP },
  );
  const sobe = interpolate(frame, [p.fEntrega, p.fEntrega + p.entregaF], [0, 1], { ...clamp, easing: SNAP });
  const alvo = { x: vazia.x + vazia.w / 2, y: vazia.y + vazia.h / 2 };
  const berco = { x: idxX, y: 332 };
  const ctrl = { x: 600, y: 240 };
  const bez = (t: number) => ({
    x: (1 - t) * (1 - t) * berco.x + 2 * (1 - t) * t * ctrl.x + t * t * alvo.x,
    y: (1 - t) * (1 - t) * berco.y + 2 * (1 - t) * t * ctrl.y + t * t * alvo.y,
  });
  const nova = bez(c01(sobe));
  const novaAnt = bez(c01(sobe - 0.09));

  const novaW = interpolate(sobe, [0.6, 1], [26, 32], { ...clamp, easing: SNAP });
  const novaH = interpolate(sobe, [0.6, 1], [14, 44], { ...clamp, easing: SNAP });

  const fEncaixe = p.fEntrega + p.entregaF;
  const pulsoFinal = frame >= fEncaixe
    ? interpolate(
      spring({ frame: frame - fEncaixe, fps, config: { damping: 10, mass: 0.5, stiffness: 190 } }),
      [0, 0.45, 1], [0, 0.013, 0], clamp,
    )
    : 0;
  const cxq = p.chassiX + (GEO.w * E) / 2;
  const cyq = p.chassiY + (GEO.h * E) / 2;

  const kPulso = 1 + pulsoFinal;
  const punhoX = cxq + (pivoX + Math.sin(ang) * p.alavancaL * E - cxq) * kPulso;
  const punhoY = cyq + (pivoY - Math.cos(ang) * p.alavancaL * E - cyq) * kPulso;

  const pose = (t: number) => ({
    cx: p.cotoveloX + (1 - t) * 588,
    cy: p.cotoveloY + (1 - t) * -102,
    wx: punhoX + (1 - t) * 1425,
    wy: punhoY + (1 - t) * -126,
    ox: p.ombroX + (1 - t) * 300,
    oy: p.ombroY + (1 - t) * -30,
  });
  const braco = pose(ent);
  const vBraco = ent - interpolate(frame - 1, [0, p.fBraco], [0, 1], { ...clamp, easing: OUT });

  const pecaEm = (i: number) => {
    const b = slots[i]!;
    const tq = tique(i);
    const hs = [88, 58, 116, 98, 120];
    const h = hs[i]!;
    const wpz = b.w - 14;
    const corpo =
      i === 0 ? <PecaFunil w={wpz} h={h} cor={p.corCorpo} sw={W} tq={tq} />
        : i === 1 ? <PecaFita w={wpz} h={h} cor={p.corCorpo} corIA={p.corPulso} sw={W} tq={tq} />
          : i === 2 ? <PecaCaso w={wpz} h={h} cor={p.corCorpo} corIA={p.corPulso} sw={W} tq={tq} />
            : i === 3 ? (
              <PecaHandoff w={wpz} h={h} cor={p.corCorpo} corIA={p.corPulso} corMorto={p.corMorto}
                corCorte={p.corCorte} sw={W} tq={tq} />
            ) : <PecaAgenda w={wpz} h={h} tq={tq} />;
    return (
      <g key={i} transform={`translate(${b.x + b.w / 2} ${b.y + (b.h + h) / 2})`}>{corpo}</g>
    );
  };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : p.corFundo, overflow: "hidden" }}>
      {p.transparent ? null : <Vignette color={p.corCorpo} />}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs><GlowDefs id={GLOW} std={3.4} /></defs>

        <g transform={`translate(${shakeX} ${shakeY})`}>
          <Bancada posicao={{ x: 960, y: baseY }} escala={p.bancadaEscala} largura={p.bancadaLargura}
            cor={p.corCorpo} brilho={0.5 + aceso * 0.45} sw={p.bancadaSw} />

          <g transform={`translate(${cxq} ${cyq}) scale(${1 + pulsoFinal}) translate(${-cxq} ${-cyq}) translate(0 ${assenta})`}>
            <Chassi posicao={{ x: p.chassiX, y: p.chassiY }} escala={E} cor={p.corCorpo}
              aceso={aceso} baias={slots} baiasAcesas={5 + c01(sobe)} nervuras={false}
              fluxoOff={fluxoOff} pulsos={pulsos} sw={p.sw} glowId="mqo" />

            <g transform={`translate(${p.chassiX} ${p.chassiY}) scale(${E})`}>
              {[0, 1, 2, 3, 4].map(pecaEm)}

              {abre > 0.01 ? (
                <g>
                  <line x1={vazia.x + 14} y1={vazia.y + vazia.h} x2={vazia.x + vazia.w - 14}
                    y2={vazia.y + vazia.h} stroke={p.corFundo} strokeOpacity={abre} strokeWidth={W * 2} />
                  {[-1, 1].map((s) => (
                    <line key={s} x1={vazia.x + vazia.w / 2 + s * 14} y1={vazia.y + vazia.h}
                      x2={vazia.x + vazia.w / 2 + s * (14 + 7 * abre)} y2={vazia.y + vazia.h + 13 * abre}
                      stroke={p.corCorpo} strokeOpacity={0.9} strokeWidth={W * 0.9} strokeLinecap="round" />
                  ))}
                  <line x1={alvo.x} y1={vazia.y + vazia.h + 14} x2={alvo.x} y2={344}
                    stroke={p.corPulso} strokeOpacity={0.34 * abre} strokeWidth={W * 0.6}
                    strokeDasharray="6 8" />
                </g>
              ) : null}

              <line x1={100} y1={350} x2={520} y2={350} stroke={p.corCorpo} strokeOpacity={0.34}
                strokeWidth={W * 0.8} strokeLinecap="round" />
              <g transform={`translate(${idxX} 0)`}>
                <rect x={-15} y={342} width={30} height={8} rx={3} fill={p.corCorpo}
                  fillOpacity={0.12} stroke={p.corCorpo} strokeOpacity={0.75} strokeWidth={W * 0.7} />
                {[-9, 9].map((s) => (
                  <circle key={s} cx={s} cy={350} r={2.6} fill={p.corPulso} fillOpacity={0.8} />
                ))}
              </g>
              <g>
                {sobe > 0.04 && sobe < 0.92 ? (
                  <rect x={novaAnt.x - novaW / 2} y={novaAnt.y - novaH / 2} width={novaW} height={novaH}
                    rx={3} fill="none" stroke={p.corCorpo} strokeOpacity={0.26} strokeWidth={W * 0.9} />
                ) : null}
                <rect x={nova.x - novaW / 2} y={nova.y - novaH / 2} width={novaW} height={novaH} rx={3}
                  fill={p.corCorpo} fillOpacity={0.1 + 0.06 * c01(sobe)} stroke={p.corCorpo} strokeWidth={W} />
                {[0, 1, 2].map((k) => (
                  <rect key={k} x={nova.x - novaW / 2 + 4}
                    y={nova.y - novaH / 2 + (novaH - 8) * (k / 3) + 4}
                    width={novaW - 8} height={Math.max(2.4, novaH * 0.09)} rx={1.3}
                    fill={p.corCorpo} fillOpacity={0.7} />
                ))}
              </g>

              <g transform={`translate(${slots[2]!.x + slots[2]!.w / 2} ${slots[2]!.y})`}>
                <circle cx={0} cy={0} r={4.4} fill={p.corCorpo} fillOpacity={0.5}
                  stroke={p.corCorpo} strokeWidth={W * 0.8} />
                <g transform={`rotate(${(ang * 180) / Math.PI})`}>
                  <line x1={0} y1={0} x2={0} y2={-p.alavancaL} stroke={p.corCorpo}
                    strokeWidth={W * 1.3} strokeLinecap="round" />
                  <circle cx={0} cy={-p.alavancaL} r={6.5} fill={p.corCorpo} fillOpacity={0.28}
                    stroke={p.corCorpo} strokeWidth={W} />
                </g>
              </g>
            </g>
          </g>

          {[0.34, 0.66].map((k, j) =>
            Math.abs(vBraco) > 0.035 ? (
              <g key={j} opacity={0.2 / (j + 1)}>
                <Braco pose={pose(Math.max(0, ent - k * 0.16))} cor={p.corPulso} sw={p.sw} glow={`url(#${GLOW})`} />
              </g>
            ) : null,
          )}
          <Braco pose={braco} cor={p.corPulso} sw={p.sw} glow={`url(#${GLOW})`} />
        </g>
      </svg>

      {frame >= p.impactFrame && frame < p.impactFrame + 26
        ? [p.chassiX + 128, p.chassiX + GEO.w * E - 128].map((bx, j) => (
          <div key={j} style={{ position: "absolute", left: bx + shakeX, top: baseY + shakeY, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
              colors={[p.corCorpo, p.corPulso]} count={p.ricochetN} spread={p.ricochetSpread} />
          </div>
        ))
        : null}
    </AbsoluteFill>
  );
};

const Braco: React.FC<{
  pose: { ox: number; oy: number; cx: number; cy: number; wx: number; wy: number };
  cor: string; sw: number; glow: string;
}> = ({ pose, cor, sw, glow }) => {
  const elo = (x1: number, y1: number, x2: number, y2: number, larg: number, k: string) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const nx = -Math.sin(a) * larg;
    const ny = Math.cos(a) * larg;
    return (
      <g key={k}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={cor} strokeOpacity={0.1}
          strokeWidth={larg * 2.6} strokeLinecap="round" />
        <line x1={x1 + nx} y1={y1 + ny} x2={x2 + nx} y2={y2 + ny} stroke={cor}
          strokeOpacity={0.92} strokeWidth={sw * 1.15} strokeLinecap="round" />
        <line x1={x1 - nx} y1={y1 - ny} x2={x2 - nx} y2={y2 - ny} stroke={cor}
          strokeOpacity={0.92} strokeWidth={sw * 1.15} strokeLinecap="round" />
        <line x1={(x1 + x2) / 2 + nx} y1={(y1 + y2) / 2 + ny} x2={(x1 + x2) / 2 - nx}
          y2={(y1 + y2) / 2 - ny} stroke={cor} strokeOpacity={0.55} strokeWidth={sw * 0.9} />
      </g>
    );
  };
  const a = Math.atan2(pose.wy - pose.cy, pose.wx - pose.cx);
  const gx = Math.cos(a);
  const gy = Math.sin(a);
  const junta = (x: number, y: number, r: number, k: string) => (
    <g key={k}>
      <circle cx={x} cy={y} r={r} fill={KIN.bg} fillOpacity={0.85} stroke={cor}
        strokeOpacity={0.95} strokeWidth={sw * 1.2} />
      <circle cx={x} cy={y} r={r * 0.34} fill={cor} filter={glow} />
    </g>
  );
  return (
    <g>
      {elo(pose.ox, pose.oy, pose.cx, pose.cy, 15, "u")}
      {elo(pose.cx, pose.cy, pose.wx, pose.wy, 12, "f")}
      {junta(pose.cx, pose.cy, 17, "c")}
      {[-1, 1].map((sd) => (
        <path key={sd}
          d={`M ${pose.wx - gx * 34 - gy * sd * 6} ${pose.wy - gy * 34 + gx * sd * 6} ` +
            `L ${pose.wx - gx * 16 - gy * sd * 19} ${pose.wy - gy * 16 + gx * sd * 19} ` +
            `L ${pose.wx + gx * 13 - gy * sd * 15} ${pose.wy + gy * 13 + gx * sd * 15}`}
          fill="none" stroke={cor} strokeOpacity={0.95} strokeWidth={sw * 1.5}
          strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {junta(pose.wx - gx * 30, pose.wy - gy * 30, 11, "w")}
    </g>
  );
};
