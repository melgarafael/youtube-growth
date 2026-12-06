import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Chassi, GEO, baiasEm, useTrilho } from "./chassiEnxame";
import { Glifo } from "./glifosV2";
import { Horario } from "./kitAgenda";

const GLOW = "pfc-glow";
const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const pecasFechamCorpoSchema = z.object({

  durF: z.number().default(150),

  transparent: z.boolean().default(false),

  nasceF: z.number().default(5),

  fSuccao: z.number().default(12),

  fCorpo: z.number().default(43),

  chegadaStaggerF: z.number().default(2),

  cascaF: z.number().default(12),

  fPulso: z.number().default(59),

  impactFrame: z.number().default(64),

  fTrava: z.number().default(79),

  fBase1: z.number().default(99),
  baseSobeF: z.number().default(5),

  fAssenta1: z.number().default(107),
  assentaF: z.number().default(5),
  cliqueF: z.number().default(6),

  fTroca: z.number().default(122),

  saiF: z.number().default(9),
  entraAtrasoF: z.number().default(4),
  entra2F: z.number().default(8),

  fAssenta2: z.number().default(136),

  fRespira: z.number().default(137),
  respiroPx: z.number().default(5),
  respiroEsc: z.number().default(0.01),

  chassiX: z.number().default(484),
  chassiY: z.number().default(150),
  chassiEscala: z.number().default(1.7),

  nBaias: z.number().default(6),
  baiasGap: z.number().default(12),

  assentaPx: z.number().default(18),

  pecaW: z.number().default(90),

  pecaH: z.array(z.number()).default([117, 52, 158, 126, 140]),

  pecaInsetY: z.number().default(16),

  escalaVoo: z.number().default(2),
  pecaX0: z.array(z.number()).default([300, 1610, 1545, 385, 975]),
  pecaY0: z.array(z.number()).default([388, 300, 892, 968, 985]),
  pecaRot0: z.array(z.number()).default([-14, 11, -9, 13, -6]),

  pecaSw: z.number().default(3),

  plintoW: z.number().default(1200),
  plintoH: z.number().default(175),

  plintoSobePx: z.number().default(270),

  fantasmaDx: z.number().default(-1180),
  fantasmaOp: z.number().default(0.12),

  base2EntraDx: z.number().default(1180),

  acesoBase: z.number().default(0.28),
  acesoPico: z.number().default(0.66),
  acesoTravado: z.number().default(0.95),
  shake: z.number().default(3.6),
  tremorPx: z.number().default(1.8),
  ricochetN: z.number().default(14),
  ricochetSpread: z.number().default(150),

  rastroPx: z.number().default(190),

  estouroR: z.number().default(250),
  nPulsosTrilho: z.number().default(6),
  velTrilho: z.number().default(0.013),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corMorto: z.string().default("#48525F"),
  corCorte: z.string().default(KIN.red),
  corFundo: z.string().default(KIN.bg),
  sw: z.number().default(3.4),
});
type Props = z.infer<typeof pecasFechamCorpoSchema>;
export const pecasFechamCorpoDefaults: Props = pecasFechamCorpoSchema.parse({});

const PecaFunil: React.FC<{ w: number; h: number; cor: string; sw: number }> = ({ w, h, cor, sw }) => {
  const gap = w * 0.0625;
  const colW = (w - 3 * gap) / 4;
  const fichas = [4, 3, 2, 1];
  const cardH = h * 0.115;
  const passo = cardH * 1.42;
  const pad = colW * 0.16;
  return (
    <g>
      {[0, 1, 2, 3].map((c) => {
        const x = -w / 2 + c * (colW + gap);
        return (
          <g key={c}>
            <rect x={x} y={-h} width={colW} height={h} fill={cor} fillOpacity={0.05}
                  stroke={cor} strokeWidth={sw} />
            {Array.from({ length: fichas[c]! }, (_, j) => (
              <rect key={j} x={x + pad} y={-h + h * 0.075 + j * passo}
                    width={colW - 2 * pad} height={cardH}
                    fill={cor} fillOpacity={0.34} stroke={cor} strokeWidth={sw * 0.55} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

const PecaFita: React.FC<{ w: number; h: number; cor: string; sw: number }> = ({ w, h, cor, sw }) => {
  const meia = w / 2;
  const cortes = [0.18, 0.34, 0.52, 0.74];
  const xs = [0, ...cortes, 1].map((f) => -meia + w * f);
  const cy = -h / 2;
  return (
    <g>
      <rect x={-meia} y={-h} width={w} height={h} fill={cor} fillOpacity={0.05}
            stroke={cor} strokeWidth={sw} />
      <line x1={-meia + sw} y1={-h} x2={-meia + sw} y2={0} stroke={cor} strokeWidth={sw * 1.6} />
      {cortes.map((f, i) => (
        <line key={i} x1={-meia + w * f} y1={-h} x2={-meia + w * f} y2={0}
              stroke={cor} strokeWidth={sw * 0.6} strokeOpacity={0.72} />
      ))}
      {[0, 2, 4].map((i, k) => (
        <circle key={i} cx={(xs[i]! + xs[i + 1]!) / 2} cy={cy}
                r={h * (0.11 + k * 0.025)} fill={cor} fillOpacity={0.55 + k * 0.15} stroke="none" />
      ))}
    </g>
  );
};

const PecaCaso: React.FC<{ w: number; h: number; cor: string; corIA: string; sw: number }> = ({
  w, h, cor, corIA, sw,
}) => {
  const meia = w / 2;
  const faixaH = h * 0.2;
  const prat = -h + h * 0.2;
  const cardW = w * 0.34;
  const cardH = h * 0.135;
  const cardX = w * 0.05;
  const setaX = cardX + cardW / 2;
  const cabeca = h * 0.045;
  return (
    <g>
      <line x1={-meia} y1={prat} x2={meia} y2={prat} stroke={cor} strokeWidth={sw * 1.2} strokeLinecap="round" />
      <line x1={-meia} y1={prat} x2={-meia} y2={prat + h * 0.06} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={meia} y1={prat} x2={meia} y2={prat + h * 0.06} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <rect x={cardX} y={prat - cardH} width={cardW} height={cardH} rx={2}
            fill={cor} fillOpacity={0.07} stroke={cor} strokeWidth={sw} />
      <Glifo nome="lacre" cor={cor} tam={cardH * 0.66} x={cardX + cardW / 2} y={prat - cardH / 2} peso={2.6} />
      <line x1={setaX} y1={-faixaH - h * 0.02} x2={setaX} y2={prat + h * 0.03}
            stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={setaX - cabeca} y1={prat + h * 0.03 + cabeca} x2={setaX} y2={prat + h * 0.03}
            stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={setaX + cabeca} y1={prat + h * 0.03 + cabeca} x2={setaX} y2={prat + h * 0.03}
            stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={-meia} y1={-faixaH} x2={meia} y2={-faixaH} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={-meia} y1={0} x2={meia} y2={0} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      {[-0.38, -0.2, 0.3].map((f, i) => (
        <circle key={i} cx={w * f} cy={-faixaH / 2} r={faixaH * 0.2}
                fill={corIA} fillOpacity={0.85} stroke="none" />
      ))}
      <circle cx={w * 0.03} cy={-faixaH / 2} r={faixaH * 0.32}
              fill={corIA} fillOpacity={0.16} stroke={corIA} strokeWidth={sw * 0.85} />
    </g>
  );
};

const PecaHandoff: React.FC<{
  w: number; h: number; cor: string; corIA: string; corMorto: string; corCorte: string; sw: number;
}> = ({ w, h, cor, corIA, corMorto, corCorte, sw }) => {
  const meia = w / 2;
  const y = -h * 0.13;
  const corte = -w * 0.05;
  const noR = h * 0.062;
  const noX = meia - noR - w * 0.03;
  const humX = w * 0.24;
  const humY = -h + h * 0.11;
  const cab = h * 0.068;
  return (
    <g>
      <line x1={-meia} y1={y} x2={corte} y2={y} stroke={cor} strokeWidth={sw * 3.2}
            strokeOpacity={0.16} strokeLinecap="round" />
      <line x1={-meia} y1={y} x2={corte} y2={y} stroke={cor} strokeWidth={sw * 1.2} strokeLinecap="round" />
      <line x1={corte} y1={y - h * 0.085} x2={corte} y2={y + h * 0.085}
            stroke={corCorte} strokeWidth={sw * 1.4} strokeLinecap="round" />
      <line x1={corte + w * 0.05} y1={y} x2={noX - noR - 2} y2={y} stroke={corMorto}
            strokeWidth={sw * 0.85} strokeDasharray="5 5" strokeLinecap="butt" />
      <circle cx={noX} cy={y} r={noR} fill={corIA} fillOpacity={0.08} stroke={corIA}
              strokeWidth={sw * 0.85} strokeOpacity={0.36} />
      <path d={`M ${corte} ${y - h * 0.035} Q ${(corte + humX) / 2} ${humY - h * 0.04} ${humX} ${humY + cab * 1.9}`}
            fill="none" stroke={cor} strokeWidth={sw * 1.1} strokeLinecap="round" />
      <circle cx={humX} cy={humY} r={cab} fill={cor} fillOpacity={0.12} stroke={cor} strokeWidth={sw} />
      <path d={`M ${humX - cab * 1.5} ${humY + cab * 2.7} Q ${humX} ${humY + cab * 0.95} ${humX + cab * 1.5} ${humY + cab * 2.7}`}
            fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" />
    </g>
  );
};

const PecaAgenda: React.FC<{ w: number; h: number; brilho: number }> = ({ w, h, brilho }) => {
  const n = 4;
  const gap = h * 0.033;
  const ch = (h - (n - 1) * gap) / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <Horario key={i} x={-w / 2} y={-h + i * (ch + gap)} w={w} h={ch}
                 estado={i === 2 ? "tomado" : "neutro"} t={1} lacre={i === 2 ? 1 : 0}
                 brilho={i === 2 ? brilho : 0} />
      ))}
    </g>
  );
};

const Peca: React.FC<{
  i: number; w: number; h: number; cor: string; corIA: string; corMorto: string;
  corCorte: string; sw: number; brilho: number;
}> = ({ i, w, h, cor, corIA, corMorto, corCorte, sw, brilho }) => {
  if (i === 0) return <PecaFunil w={w} h={h} cor={cor} sw={sw} />;
  if (i === 1) return <PecaFita w={w} h={h} cor={cor} sw={sw} />;
  if (i === 2) return <PecaCaso w={w} h={h} cor={cor} corIA={corIA} sw={sw} />;
  if (i === 3) {
    return <PecaHandoff w={w} h={h} cor={cor} corIA={corIA} corMorto={corMorto}
                        corCorte={corCorte} sw={sw} />;
  }
  return <PecaAgenda w={w} h={h} brilho={brilho} />;
};

const Encaixes: React.FC<{ cor: string; sw: number; dx: number; aceso: number }> = ({
  cor, sw, dx, aceso,
}) => (
  <g>
    {[-dx, dx].map((x, i) => (
      <g key={i}>
        <line x1={x - 22} y1={0} x2={x - 22} y2={-13} stroke={cor} strokeWidth={sw}
              strokeOpacity={0.5 + aceso * 0.5} strokeLinecap="round" />
        <line x1={x + 22} y1={0} x2={x + 22} y2={-13} stroke={cor} strokeWidth={sw}
              strokeOpacity={0.5 + aceso * 0.5} strokeLinecap="round" />
        <line x1={x - 22} y1={-13} x2={x + 22} y2={-13} stroke={cor} strokeWidth={sw * 0.8}
              strokeOpacity={0.24 + aceso * 0.5} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

const BaseFachada: React.FC<{ w: number; h: number; cor: string; sw: number; aceso: number }> = ({
  w, h, cor, sw, aceso,
}) => {
  const meia = w / 2;
  const toldoY0 = h * 0.09;
  const toldoY1 = h * 0.29;
  const tl = meia - w * 0.05;
  const n = 11;
  const passo = (tl * 2) / n;
  let festao = `M ${-tl} ${toldoY1}`;
  for (let k = 0; k < n; k++) {
    festao += ` A ${passo / 2} ${passo * 0.42} 0 0 0 ${-tl + (k + 1) * passo} ${toldoY1}`;
  }
  const portaW = w * 0.135;
  const portaTopo = h * 0.5;
  const porta =
    `M ${-portaW / 2} ${h} L ${-portaW / 2} ${portaTopo + portaW * 0.4} ` +
    `A ${portaW / 2} ${portaW * 0.4} 0 0 1 ${portaW / 2} ${portaTopo + portaW * 0.4} L ${portaW / 2} ${h}`;

  const janW = w * 0.19;
  const janH = h * 0.22;
  const janY = toldoY1 + passo * 0.42 + h * 0.06;
  return (
    <g>
      <path
        d={`M ${-meia} 0 L ${meia} 0 L ${meia} ${h} L ${portaW / 2} ${h} ` +
           `M ${-portaW / 2} ${h} L ${-meia} ${h} Z`}
        fill={cor} fillOpacity={0.035} stroke="none" />
      <path d={`M ${-meia} ${h} L ${-meia} 0 L ${meia} 0 L ${meia} ${h}`} fill="none"
            stroke={cor} strokeOpacity={0.16} strokeWidth={sw * 3.4} strokeLinejoin="round" />
      <path d={`M ${-meia} ${h} L ${-meia} 0 L ${meia} 0 L ${meia} ${h}`} fill="none"
            stroke={cor} strokeOpacity={0.55 + aceso * 0.4} strokeWidth={sw * 1.15}
            strokeLinejoin="round" strokeLinecap="round" />
      <line x1={-meia} y1={h} x2={-portaW / 2} y2={h} stroke={cor}
            strokeOpacity={0.55 + aceso * 0.4} strokeWidth={sw * 1.15} strokeLinecap="round" />
      <line x1={portaW / 2} y1={h} x2={meia} y2={h} stroke={cor}
            strokeOpacity={0.55 + aceso * 0.4} strokeWidth={sw * 1.15} strokeLinecap="round" />

      <line x1={-tl} y1={toldoY0} x2={tl} y2={toldoY0} stroke={cor}
            strokeOpacity={0.8} strokeWidth={sw} strokeLinecap="round" />
      <path d={festao} fill={cor} fillOpacity={0.07} stroke={cor} strokeOpacity={0.85}
            strokeWidth={sw} strokeLinejoin="round" />
      {Array.from({ length: n - 1 }, (_, k) => (
        <line key={k} x1={-tl + (k + 1) * passo} y1={toldoY0} x2={-tl + (k + 1) * passo} y2={toldoY1}
              stroke={cor} strokeOpacity={0.34} strokeWidth={sw * 0.6} />
      ))}

      <path d={porta} fill={KIN.bg} fillOpacity={0.85} stroke={cor}
            strokeOpacity={0.9} strokeWidth={sw} strokeLinejoin="round" />
      <line x1={portaW * 0.24} y1={h * 0.78} x2={portaW * 0.24} y2={h * 0.86}
            stroke={cor} strokeOpacity={0.7} strokeWidth={sw * 1.1} strokeLinecap="round" />

      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s * (portaW * 0.5 + w * 0.06) - (s > 0 ? 0 : janW)} y={janY}
                width={janW} height={janH} fill={cor} fillOpacity={0.06}
                stroke={cor} strokeOpacity={0.62} strokeWidth={sw} />
          <line x1={s * (portaW * 0.5 + w * 0.06) - (s > 0 ? 0 : janW)} y1={janY + janH * 0.42}
                x2={s * (portaW * 0.5 + w * 0.06) + (s > 0 ? janW : 0)} y2={janY + janH * 0.42}
                stroke={cor} strokeOpacity={0.3} strokeWidth={sw * 0.6} />
        </g>
      ))}
    </g>
  );
};

const BaseNavegador: React.FC<{ w: number; h: number; cor: string; sw: number; aceso: number }> = ({
  w, h, cor, sw, aceso,
}) => {
  const meia = w / 2;
  const barra = h * 0.29;
  const pr = h * 0.045;
  const campoX0 = -meia + w * 0.16;
  const campoX1 = meia - w * 0.09;
  const campoY = barra * 0.24;
  const campoH = barra * 0.52;
  const conY = barra + h * 0.1;
  const conH = h - conY - h * 0.1;
  const latW = w * 0.13;
  return (
    <g>
      <rect x={-meia} y={0} width={w} height={h} fill={cor} fillOpacity={0.035} stroke="none" />
      <rect x={-meia} y={0} width={w} height={h} rx={10} fill="none"
            stroke={cor} strokeOpacity={0.16} strokeWidth={sw * 3.4} />
      <rect x={-meia} y={0} width={w} height={h} rx={10} fill="none"
            stroke={cor} strokeOpacity={0.55 + aceso * 0.4} strokeWidth={sw * 1.15} />

      <line x1={-meia} y1={barra} x2={meia} y2={barra} stroke={cor}
            strokeOpacity={0.62} strokeWidth={sw} />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={-meia + w * 0.035 + k * pr * 2.9} cy={barra / 2} r={pr}
                fill={cor} fillOpacity={0.16} stroke={cor} strokeOpacity={0.82} strokeWidth={sw * 0.8} />
      ))}
      <rect x={campoX0} y={campoY} width={campoX1 - campoX0} height={campoH} rx={campoH / 2}
            fill={cor} fillOpacity={0.05} stroke={cor} strokeOpacity={0.66} strokeWidth={sw * 0.9} />
      <line x1={campoX0 + campoH * 0.6} y1={barra / 2} x2={campoX0 + (campoX1 - campoX0) * 0.34}
            y2={barra / 2} stroke={cor} strokeOpacity={0.34} strokeWidth={sw * 0.9}
            strokeLinecap="round" />

      <rect x={-meia + w * 0.035} y={conY} width={latW} height={conH} rx={6} fill={cor}
            fillOpacity={0.05} stroke={cor} strokeOpacity={0.34} strokeWidth={sw * 0.8} />
      {[0, 1].map((k) => (
        <rect key={k} x={-meia + w * 0.035 + latW + w * 0.03} y={conY + k * (conH * 0.56)}
              width={w * 0.5} height={conH * 0.44} rx={6} fill={cor} fillOpacity={0.04}
              stroke={cor} strokeOpacity={0.3} strokeWidth={sw * 0.8} />
      ))}

      <Glifo nome="cursor" cor={cor} tam={h * 0.34} x={meia - w * 0.055} y={h * 0.72} peso={2.4} />
    </g>
  );
};

export const MotionPecasFechamCorpo: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const E = p.chassiEscala;
  const slots = baiasEm(p.nBaias, p.baiasGap);
  const baseY = p.chassiY + GEO.h * E;
  const corpoW = GEO.w * E;
  const cxCorpo = p.chassiX + corpoW / 2;
  const cyCorpo = p.chassiY + (GEO.h * E) / 2;

  const montagem = interpolate(frame, [p.fCorpo - p.cascaF, p.fCorpo], [0, 1], { ...clamp, easing: OUT });
  const casca: [number, number, number] = [
    c01(montagem * 1.5),
    c01((montagem - 0.28) * 1.4),
    c01((montagem - 0.28) * 1.4),
  ];

  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.05 });
  const tremor =
    interpolate(frame, [p.impactFrame + 6, p.fTrava], [1, 0], { ...clamp, easing: OUT }) *
    Math.sin(frame * 1.7) * p.tremorPx;

  const aceso = interpolate(
    frame,
    [p.fPulso - 6, p.impactFrame, p.fTrava],
    [p.acesoBase, p.acesoPico, p.acesoTravado],
    clamp,
  );
  const baiasAcesas = interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 5], clamp);

  const { pulsos } = useTrilho({
    n: frame > p.fCorpo ? p.nPulsosTrilho : 0,
    vel: (f) => interpolate(f, [p.fCorpo, p.impactFrame], [0, p.velTrilho], clamp),
  });

  const plintoTop = baseY + p.assentaPx;
  const sobe1 = interpolate(frame, [p.fBase1, p.fBase1 + p.baseSobeF], [1, 0], { ...clamp, easing: SNAP });
  const base1Vive = frame >= p.fBase1;

  const troca = interpolate(frame, [p.fTroca, p.fTroca + p.saiF], [0, 1], { ...clamp, easing: OUT });
  const base1Dx = troca * p.fantasmaDx;
  const base1Op = interpolate(frame, [p.fTroca, p.fTroca + 6], [1, p.fantasmaOp], clamp);
  const fEntra2 = p.fTroca + p.entraAtrasoF;
  const base2Dx = interpolate(
    frame, [fEntra2, fEntra2 + p.entra2F], [p.base2EntraDx, 0], { ...clamp, easing: SNAP },
  );
  const base2Vive = frame >= fEntra2;

  const desce1 = interpolate(frame, [p.fAssenta1 - p.assentaF, p.fAssenta1], [0, 1], { ...clamp, easing: SUCK });
  const sobeTroca = interpolate(frame, [p.fTroca, p.fTroca + 6], [0, 1], { ...clamp, easing: OUT });
  const desce2 = interpolate(frame, [p.fAssenta2 - p.assentaF, p.fAssenta2], [0, 1], { ...clamp, easing: SUCK });
  const assentado = c01(desce1 - sobeTroca + desce2);

  const clique = (f0: number) => {
    if (frame < f0 || frame > f0 + p.cliqueF + 4) return 0;
    const t = (frame - f0) / p.cliqueF;
    return Math.sin(t * Math.PI * 2.2) * Math.exp(-t * 3.4) * 5;
  };
  const bounce = clique(p.fAssenta1) + clique(p.fAssenta2);

  const resp = frame < p.fRespira ? 0 : Math.sin(((frame - p.fRespira) / (p.durF - p.fRespira)) * Math.PI);
  const corpoDY = assentado * p.assentaPx + bounce + tremor - resp * p.respiroPx;

  const posPeca = (i: number, f: number) => {
    const chega = p.fCorpo - (4 - i) * p.chegadaStaggerF;
    const t = interpolate(f, [p.fSuccao, chega], [0, 1], { ...clamp, easing: SUCK });
    const b = slots[i]!;
    const alvoX = p.chassiX + (b.x + b.w / 2) * E;
    const alvoY = p.chassiY + (b.y + b.h) * E - p.pecaInsetY;
    return {
      x: interpolate(t, [0, 1], [p.pecaX0[i] ?? 0, alvoX]),
      y: interpolate(t, [0, 1], [p.pecaY0[i] ?? 0, alvoY]),
      rot: interpolate(t, [0, 1], [p.pecaRot0[i] ?? 0, 0]),
      esc: interpolate(t, [0, 1], [p.escalaVoo, 1]),
      chega,
      t,
    };
  };

  const fundo = p.transparent ? undefined : p.corFundo;

  return (
    <AbsoluteFill style={{ backgroundColor: fundo }}>
      {!p.transparent ? <Vignette color={p.corCorpo} /> : null}

      <AbsoluteFill style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs>
            <GlowDefs id={GLOW} std={3.2} />
            <linearGradient id={`${GLOW}-rastro`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={p.corPulso} stopOpacity={0.5} />
              <stop offset="100%" stopColor={p.corPulso} stopOpacity={0} />
            </linearGradient>
            <clipPath id={`${GLOW}-corpo`}>
              <rect x={p.chassiX} y={p.chassiY} width={corpoW} height={GEO.h * E} rx={GEO.r * E} />
            </clipPath>
          </defs>

          {base1Vive ? (
            <g transform={`translate(${cxCorpo + base1Dx}, ${plintoTop + sobe1 * p.plintoSobePx})`}
               opacity={base1Op}>
              <BaseFachada w={p.plintoW} h={p.plintoH} cor={p.corCorpo} sw={p.sw}
                           aceso={c01(1 - sobe1) * (1 - troca * 0.6)} />
              <Encaixes cor={p.corCorpo} sw={p.sw} dx={corpoW * 0.36}
                        aceso={assentado * (1 - troca)} />
            </g>
          ) : null}

          {base2Vive ? (
            <g transform={`translate(${cxCorpo + base2Dx}, ${plintoTop})`}>
              <BaseNavegador w={p.plintoW} h={p.plintoH} cor={p.corCorpo} sw={p.sw}
                             aceso={interpolate(base2Dx, [0, p.base2EntraDx], [1, 0], clamp)} />
              <Encaixes cor={p.corCorpo} sw={p.sw} dx={corpoW * 0.36} aceso={assentado} />
            </g>
          ) : null}

          <g transform={`translate(0, ${corpoDY})`}>
            {montagem > 0.004 ? (
              <g opacity={interpolate(frame, [p.fCorpo - p.cascaF, p.fCorpo - p.cascaF + 7], [0, 1], clamp)}
                 transform={`translate(${cxCorpo}, ${cyCorpo}) scale(${1 + imp.pulse + resp * p.respiroEsc}) translate(${-cxCorpo}, ${-cyCorpo})`}>
                <Chassi
                  posicao={{ x: p.chassiX, y: p.chassiY }} escala={E} cor={p.corCorpo}
                  aceso={aceso} baiasAcesas={baiasAcesas} baias={slots} nervuras={false}
                  casca={casca} pulsos={pulsos} sw={p.sw} glowId="pfc" />
              </g>
            ) : null}

            {frame >= p.fPulso - 1 && frame <= p.impactFrame + 4 ? (
              (() => {
                const t = interpolate(frame, [p.fPulso, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
                const y = interpolate(t, [0, 1], [baseY - 6, p.chassiY + 8]);
                const op = interpolate(frame, [p.impactFrame, p.impactFrame + 4], [1, 0], clamp);

                const rastroH = Math.min(p.rastroPx, baseY - y);
                return (
                  <g clipPath={`url(#${GLOW}-corpo)`} opacity={op}>
                    <rect x={p.chassiX} y={y} width={corpoW} height={rastroH}
                          fill={`url(#${GLOW}-rastro)`} />
                    <line x1={p.chassiX + 6} y1={y} x2={p.chassiX + corpoW - 6} y2={y}
                          stroke={p.corPulso} strokeOpacity={0.22} strokeWidth={22}
                          strokeLinecap="round" />
                    <line x1={p.chassiX + 6} y1={y} x2={p.chassiX + corpoW - 6} y2={y}
                          stroke={p.corPulso} strokeWidth={5} strokeLinecap="round"
                          filter={`url(#${GLOW})`} />
                  </g>
                );
              })()
            ) : null}

            {frame >= p.impactFrame && frame <= p.impactFrame + 9 ? (
              (() => {
                const t = (frame - p.impactFrame) / 9;
                const r = interpolate(t, [0, 1], [18, p.estouroR], { ...clamp, easing: OUT });
                return (
                  <ellipse cx={cxCorpo} cy={p.chassiY + 12} rx={r * 1.9} ry={r * 0.6} fill="none"
                           stroke={p.corPulso} strokeOpacity={interpolate(t, [0, 1], [0.9, 0], clamp)}
                           strokeWidth={interpolate(t, [0, 1], [10, 1.5], clamp)} />
                );
              })()
            ) : null}

            {[0, 1, 2, 3, 4].map((i) => {
              const a = posPeca(i, frame);
              const nasce = interpolate(frame, [i, i + p.nasceF], [0, 1], { ...clamp, easing: SNAP });
              const op = interpolate(nasce, [0, 1], [0.55, 1]);
              const vivo = interpolate(nasce, [0, 1], [0.82, 1]);

              const snap = a.t >= 1
                ? interpolate(
                    spring({ frame: frame - a.chega, fps, config: { damping: 11, mass: 0.4, stiffness: 220 } }),
                    [0, 0.5, 1], [1.1, 0.985, 1], clamp,
                  )
                : 1;

              const flare = frame < a.chega ? 0 : interpolate(frame, [a.chega, a.chega + 7], [0.9, 0], clamp);

              const g1 = posPeca(i, frame - 1);
              const g2 = posPeca(i, frame - 2);
              const vel = Math.hypot(a.x - g1.x, a.y - g1.y);
              const blur = c01(vel / 26);

              const w = p.pecaW;
              const h = p.pecaH[i] ?? 100;
              const desenho = (s: number, o: number, gx: number, gy: number, grot: number, gesc: number) => (
                <g transform={`translate(${gx},${gy}) rotate(${grot}) scale(${gesc * s})`} opacity={o}>
                  <Peca i={i} w={w} h={h} cor={p.corCorpo} corIA={p.corPulso}
                        corMorto={p.corMorto} corCorte={p.corCorte}
                        sw={p.pecaSw / (gesc * s)} brilho={0.35 + flare * 0.6} />
                </g>
              );

              return (
                <g key={i}>
                  {blur > 0.06 ? desenho(1, op * 0.2 * blur, g2.x, g2.y, g2.rot, g2.esc) : null}
                  {blur > 0.06 ? desenho(1, op * 0.36 * blur, g1.x, g1.y, g1.rot, g1.esc) : null}
                  {flare > 0.02 ? (
                    <circle cx={a.x} cy={a.y - h / 2} r={h * 0.62} fill={p.corPulso}
                            fillOpacity={0.13 * flare} />
                  ) : null}
                  {desenho(snap * vivo, op, a.x, a.y, a.rot, a.esc)}
                </g>
              );
            })}
          </g>
        </svg>
      </AbsoluteFill>

      <AbsoluteFill style={{ transform: `translate(0px, ${p.chassiY + 40 - 540}px)` }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corPulso, p.corCorpo]} count={p.ricochetN} spread={p.ricochetSpread} />
      </AbsoluteFill>

      <Flash opacity={imp.flash} color={p.corPulso} at={`50% ${Math.round((p.chassiY / 1080) * 100)}%`} />
    </AbsoluteFill>
  );
};
