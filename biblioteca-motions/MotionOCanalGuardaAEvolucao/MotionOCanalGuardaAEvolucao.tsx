import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  ANCORA_END_SCREEN,
  CtaDefs,
  Fileira,
  MOLDURA,
  MolduraThumb,
  SW,
} from "./ctaYoutube";

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const oCanalGuardaAEvolucaoSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),

  impactFrame: z.number().int(),
  entradaF: z.number().int(),
  fadeOutF: z.number().int(),

  molduraF: z.number().int(),
  molduraGapF: z.number().int(),
  molduraVooF: z.number().int(),

  corpoF: z.number().int(),
  corpoGapF: z.number().int(),

  linhaF: z.number().int(),

  picoF: z.number().int(),

  trilhoX: z.number(),
  trilhoY0: z.number(),
  trilhoY1: z.number(),
  trilhoDurF: z.number().int(),
  entalheW: z.number(),

  moldX: z.number(),
  moldY0: z.number(),
  moldY1: z.number(),
  moldY2: z.number(),
  baias0: z.number().int(),
  baias1: z.number().int(),
  baias2: z.number().int(),
  esticaK: z.number(),

  fileiraTx: z.number(),
  fileiraTy: z.number(),
  fileiraEsc: z.number(),
  fileiraOpInerte: z.number(),
  fileiraMatte: z.number(),
  rotulo: z.string(),

  scrimX: z.number(),
  scrimY: z.number(),
  scrimW: z.number(),
  scrimH: z.number(),
  scrimFade: z.number(),
  scrimOp: z.number(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  pulsoR: z.number(),
  pulsoDurF: z.number().int(),
  flashOp: z.number(),

  corOuro: z.string(),
  corCiano: z.string(),
  corVermelho: z.string(),
  corVerde: z.string(),
});

export const oCanalGuardaAEvolucaoDefaults: z.infer<typeof oCanalGuardaAEvolucaoSchema> = {
  durF: 145,
  transparent: true,
  impactFrame: 12,
  entradaF: 6,
  fadeOutF: 8,

  molduraF: 43,
  molduraGapF: 7,
  molduraVooF: 12,
  corpoF: 84,
  corpoGapF: 4,
  linhaF: 103,
  picoF: 110,

  trilhoX: 92,
  trilhoY0: 340,
  trilhoY1: 880,
  trilhoDurF: 8,
  entalheW: 10,

  moldX: 120,
  moldY0: 760,
  moldY1: 600,
  moldY2: 440,
  baias0: 2,
  baias1: 4,
  baias2: 6,
  esticaK: 1.28,

  fileiraTx: -493.6,
  fileiraTy: 624,
  fileiraEsc: 1.6,
  fileiraOpInerte: 0.42,
  fileiraMatte: 0.72,
  rotulo: "",

  scrimX: 96,
  scrimY: 412,
  scrimW: 190,
  scrimH: 472,
  scrimFade: 60,
  scrimOp: 0.88,

  zonaX: 40,
  zonaY: 300,
  zonaW: 320,
  zonaH: 740,

  pulsoR: 120,
  pulsoDurF: 9,
  flashOp: 0.55,

  corOuro: KIN.gold,
  corCiano: KIN.cyan,
  corVermelho: KIN.red,
  corVerde: KIN.green,
};

const MiniCorpo: React.FC<{
  cx: number;
  cy: number;
  w: number;
  h: number;
  n: number;

  p: number;

  bus: number;

  estica: number;
  ouro: string;
  ciano: string;
  glow: string;
}> = ({ cx, cy, w, h, n, p, bus, estica, ouro, ciano, glow }) => {
  const t = Math.max(0, Math.min(1, p));
  if (t <= 0.005) return null;
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  const base = y0 + h;
  const s = 0.62 + 0.38 * t;
  const faixaW = w * 0.86;
  const gap = 3;
  const colW = (faixaW - gap * (n - 1)) / n;
  const colH = h * 0.62;
  const fx0 = cx - faixaW / 2;
  return (
    <g
      opacity={t}
      transform={
        `translate(${cx} ${base}) scale(1 ${estica}) translate(${-cx} ${-base}) ` +
        `translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`
      }
    >
      <rect x={x0} y={y0} width={w} height={h} rx={4} fill={KIN.bg} fillOpacity={0.62} />
      <rect
        x={x0}
        y={y0}
        width={w}
        height={h}
        rx={4}
        fill="none"
        stroke={ouro}
        strokeWidth={2.4}
        filter={glow}
      />
      {Array.from({ length: n }, (_, i) => (
        <rect
          key={i}
          x={fx0 + i * (colW + gap)}
          y={cy - colH / 2}
          width={colW}
          height={colH}
          rx={1.5}
          fill={ouro}
          fillOpacity={0.86}
        />
      ))}
      {bus > 0.01 ? (
        <rect
          x={fx0 - 3}
          y={cy - 1.4}
          width={faixaW + 6}
          height={2.8}
          rx={1.4}
          fill={ciano}
          opacity={bus}
        />
      ) : null}
    </g>
  );
};

const Barra: React.FC<{
  x: number; y: number; w: number; h: number; cor: string; op?: number;
}> = ({ x, y, w, h, cor, op = 1 }) => {
  if (op <= 0.005 || w <= 0 || h <= 0) return null;
  const vert = h >= w;
  const eng = (k: number) => (vert
    ? { x: x + w / 2 - k / 2, y: y - k * 0.4, width: k, height: h + k * 0.8 }
    : { x: x - k * 0.4, y: y + h / 2 - k / 2, width: w + k * 0.8, height: k });
  const nucleo = vert ? Math.min(w, 3) : Math.min(h, 3);
  return (
    <g opacity={op}>
      <rect {...eng(nucleo * 7)} rx={nucleo * 3.5} fill={KIN.bg} fillOpacity={0.16} />
      <rect {...eng(nucleo * 4.6)} rx={nucleo * 2.3} fill={KIN.bg} fillOpacity={0.34} />
      <rect {...eng(nucleo * 2.8)} rx={nucleo * 1.4} fill={KIN.bg} fillOpacity={0.52} />
      <rect {...eng(nucleo * 3)} rx={nucleo * 1.5} fill={cor} fillOpacity={0.2} />
      <rect x={x} y={y} width={w} height={h} rx={nucleo / 2} fill={cor} />
    </g>
  );
};

type P = z.infer<typeof oCanalGuardaAEvolucaoSchema>;

const CORPO_W = [54, 84, 116];
const CORPO_H = [31, 48, 67];

const VOO_Y0 = 950;

export const MotionOCanalGuardaAEvolucao: React.FC<P> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ent = ip(frame, [0, p.entradaF], [0, 1]);

  const sai = p.fadeOutF > 0 ? ip(frame, [p.durF - 1 - p.fadeOutF, p.durF - 1], [1, 0]) : 1;
  const fade = ent * sai;

  const dPico = frame - p.picoF;
  const flashRaw = ip(dPico, [0, 3, 9], [0, 1, 0]);
  const flash = flashRaw * p.flashOp * fade;
  const shakeAmt = ip(dPico, [0, 7], [2.6, 0]);
  const shakeOn = dPico >= 0 && dPico < 7;
  const shakeX = shakeOn ? Math.sin(frame * 3.1) * shakeAmt : 0;
  const shakeY = shakeOn ? Math.cos(frame * 2.7) * shakeAmt : 0;

  const trilhoY = ip(frame, [0, p.trilhoDurF], [p.trilhoY0, p.trilhoY1], SUCK);
  const entalhes = [p.trilhoY1, p.moldY0, p.moldY1, p.moldY2];

  const alvos = [p.moldY0, p.moldY1, p.moldY2];
  const fichas = alvos.map((alvo, i) => {
    const t0 = p.molduraF + i * p.molduraGapF;
    const desl = (f: number) =>
      ip(f, [t0, t0 + p.molduraVooF], [VOO_Y0 - alvo, 0], SNAP);
    const dy = desl(frame);
    const vel = Math.abs(dy - desl(frame - 1));
    return {
      alvo,
      dy,

      blur: Math.min(9, vel * 0.22),
      op: ip(frame, [t0, t0 + 4], [0, 1]),
      tracos: ip(frame, [t0 + p.molduraVooF, t0 + p.molduraVooF + 8], [0, 1], OUT),
      corpo: ip(frame, [p.corpoF + i * p.corpoGapF, p.corpoF + i * p.corpoGapF + 9], [0, 1], SNAP),
    };
  });

  const linhaP = ip(frame, [p.linhaF, p.linhaF + 10], [0, 1], OUT);
  const noY = alvos.map((a) => a + 37);
  const linhaX = p.moldX + MOLDURA.w + 12;
  const linhaY2 = noY[0]! + (noY[2]! - noY[0]!) * linhaP;
  const estica = ip(frame, [p.linhaF + 6, p.linhaF + 16], [1, p.esticaK], SNAP);

  const ilhaCx = 434 * p.fileiraEsc + p.fileiraTx;
  const ilhaCy = 220 * p.fileiraEsc + p.fileiraTy;
  const sinoCx = 457 * p.fileiraEsc + p.fileiraTx;
  const sinoCy = 220 * p.fileiraEsc + p.fileiraTy;
  const nascer = {
    botao: ip(frame, [p.impactFrame - 10, p.impactFrame], [0, 1], OUT),
    sino: ip(frame, [p.impactFrame - 7, p.impactFrame], [0, 1], OUT),
    polegar: ip(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], OUT),
  };
  const fileiraOp = ip(frame, [p.picoF - 2, p.picoF + 2], [p.fileiraOpInerte, 1]);
  const apertado = ip(frame, [p.picoF, p.picoF + 3], [0, 1]);
  const polegarOn = ip(frame, [p.picoF, p.picoF + 4], [0, 1], SNAP);
  const molaSino =
    dPico >= 0
      ? spring({ frame: dPico, fps, config: { damping: 6, mass: 0.5, stiffness: 180 } })
      : 0;
  const balanco = dPico >= 0 ? 12 * (1 - molaSino) : 0;
  const prensa = {
    botao: ip(dPico, [0, 3, 9], [0, 1, 0]),
    sino: 0,
    polegar: ip(dPico, [0, 4, 11], [0, 1, 0]),
  };

  const pulsoR = ip(dPico, [0, p.pulsoDurF], [10, p.pulsoR], OUT);
  const pulsoOp = ip(dPico, [0, p.pulsoDurF], [0.9, 0]);

  const arco = (r: number) => {
    const a0 = (-78 * Math.PI) / 180;
    const a1 = (-30 * Math.PI) / 180;
    const x0 = sinoCx + r * Math.cos(a0);
    const y0 = sinoCy - 8 + r * Math.sin(a0);
    const x1 = sinoCx + r * Math.cos(a1);
    const y1 = sinoCy - 8 + r * Math.sin(a1);
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={p.scrimX}
        y={p.scrimY}
        w={p.scrimW}
        h={p.scrimH}
        fadeL={p.scrimFade}
        fadeR={p.scrimFade}
        fadeT={p.scrimFade}
        fadeB={p.scrimFade}
        op={p.scrimOp * ip(frame, [p.molduraF - 6, p.molduraF + 4], [0, 1]) * fade}
      />

      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <GlowDefs id="u104-glow" std={3.2} />
          <CtaDefs id="u104cta" std={3.2} />
          <clipPath id="u104-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <filter id="u104-halo" x="-60%" y="-10%" width="220%" height="120%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          {fichas.map((f, i) => (
            <filter key={i} id={`u104-mb${i}`} x="-20%" y="-90%" width="140%" height="280%">
              <feGaussianBlur stdDeviation={`0 ${f.blur.toFixed(2)}`} />
            </filter>
          ))}
        </defs>

        <g
          clipPath="url(#u104-zona)"
          opacity={fade}
          transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}
        >
          <g>
            <Barra
              x={p.trilhoX - 1.5}
              y={p.trilhoY0}
              w={3}
              h={Math.max(0, trilhoY - p.trilhoY0)}
              cor={p.corOuro}
            />
            {entalhes.map((ey, i) => (
              <Barra
                key={i}
                x={p.trilhoX - p.entalheW / 2 - 4}
                y={ey - 2}
                w={p.entalheW + 8}
                h={4}
                cor={p.corOuro}
                op={ip(trilhoY, [ey - 8, ey + 2], [0, 1])}
              />
            ))}
          </g>

          {linhaP > 0.01 ? (
            <g>
              <Barra
                x={linhaX - 1.5}
                y={linhaY2}
                w={3}
                h={Math.max(0, noY[0]! - linhaY2)}
                cor={p.corCiano}
              />
              {noY.map((ny, i) => {

                const chegou = ip(-linhaY2, [-(ny + 10), -(ny - 2)], [0, 1]);
                if (chegou <= 0.02) return null;
                return (
                  <g key={i} opacity={chegou}>
                    <Barra
                      x={p.moldX + MOLDURA.w}
                      y={ny - 1.5}
                      w={linhaX - (p.moldX + MOLDURA.w)}
                      h={3}
                      cor={p.corCiano}
                    />
                    <circle cx={linhaX} cy={ny} r={6} fill={KIN.bg} fillOpacity={0.55} />
                    <circle cx={linhaX} cy={ny} r={4.5} fill={p.corCiano} />
                  </g>
                );
              })}
            </g>
          ) : null}

          {fichas.map((f, i) => {
            if (f.op <= 0.005) return null;
            const dx = p.moldX - MOLDURA.x;
            const dy = f.alvo - MOLDURA.y + f.dy;
            const cx = p.moldX + MOLDURA.w / 2;
            const cy = f.alvo + MOLDURA.h / 2 + f.dy;
            const topo = i === 2;
            return (
              <g key={i} filter={f.blur > 0.4 ? `url(#u104-mb${i})` : undefined}>
                <g transform={`translate(${dx} ${dy.toFixed(2)})`}>
                  <MolduraThumb
                    p={1}
                    op={f.op}
                    tracos={f.tracos}
                    ancora={ANCORA_END_SCREEN}
                    cor={p.corOuro}
                    sw={SW}
                    matte={0.78}
                    glow="url(#u104-glow)"
                    defsId="u104cta"
                  />
                </g>
                <MiniCorpo
                  cx={cx}
                  cy={cy}
                  w={CORPO_W[i]!}
                  h={CORPO_H[i]!}
                  n={[p.baias0, p.baias1, p.baias2][i]!}
                  p={f.corpo * f.op}
                  bus={topo ? ip(frame, [p.linhaF, p.linhaF + 8], [0, 1]) : 0}
                  estica={topo ? estica : 1}
                  ouro={p.corOuro}
                  ciano={p.corCiano}
                  glow="url(#u104-glow)"
                />
              </g>
            );
          })}

          <g transform={`translate(${p.fileiraTx} ${p.fileiraTy}) scale(${p.fileiraEsc})`}>
            <Fileira
              ancora={ANCORA_END_SCREEN}
              escala={1}
              acesos={{ botao: 1, sino: 1, polegar: polegarOn }}
              nascer={nascer}
              prensa={prensa}
              apertado={apertado}
              balanco={balanco}
              rotulo={p.rotulo}
              sw={SW}
              matte={p.fileiraMatte}
              op={fileiraOp}
              glow="url(#u104-glow)"
              uid="u104"
            />
          </g>

          {dPico >= 0 ? (
            <g>
              {[18, 26, 34].map((r, i) => {
                const o = ip(dPico - i * 2, [0, 2, 12], [0, 0.95, 0]);
                if (o <= 0.01) return null;
                return (
                  <path
                    key={r}
                    d={arco(r)}
                    fill="none"
                    stroke={p.corOuro}
                    strokeWidth={3}
                    strokeLinecap="round"
                    opacity={o}
                    filter="url(#u104-glow)"
                  />
                );
              })}
              {pulsoOp > 0.01 ? (
                <ellipse
                  cx={ilhaCx}
                  cy={ilhaCy}
                  rx={pulsoR}
                  ry={pulsoR * 0.48}
                  fill="none"
                  stroke={p.corOuro}
                  strokeWidth={4}
                  opacity={pulsoOp}
                />
              ) : null}
              {Array.from({ length: 10 }, (_, i) => {
                const mola = spring({
                  frame: dPico - (i % 4),
                  fps,
                  config: { damping: 15, mass: 0.4, stiffness: 120 },
                });
                const d = mola * (34 + (i % 3) * 14);
                const o = ip(mola, [0, 0.2, 1], [0, 0.9, 0]);
                if (o <= 0.02) return null;
                const a = (i / 10) * Math.PI * 2 + 0.3;
                return (
                  <circle
                    key={i}
                    cx={ilhaCx + Math.cos(a) * d}
                    cy={ilhaCy + Math.sin(a) * d * 0.8}
                    r={3.4 * (1 - 0.5 * mola)}
                    fill={i % 2 ? p.corOuro : p.corVerde}
                    opacity={o}
                  />
                );
              })}
            </g>
          ) : null}
        </g>

        {flash > 0.004 ? (
          <g clipPath="url(#u104-zona)">
            <radialGradient id="u104-flash" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={p.corOuro} stopOpacity={flash} />
              <stop offset="60%" stopColor={p.corOuro} stopOpacity={flash * 0.35} />
              <stop offset="100%" stopColor={p.corOuro} stopOpacity={0} />
            </radialGradient>
            <ellipse
              cx={p.zonaX + p.zonaW / 2}
              cy={p.zonaY + p.zonaH * 0.54}
              rx={p.zonaW * 0.475}
              ry={p.zonaH * 0.445}
              fill="url(#u104-flash)"
            />
          </g>
        ) : null}
      </svg>

    </AbsoluteFill>
  );
};

export const verificaOCanalGuardaAEvolucao = (): string[] => {
  const e: string[] = [];
  const d = oCanalGuardaAEvolucaoDefaults;
  const tx = (x: number) => x * d.fileiraEsc + d.fileiraTx;
  const ty = (y: number) => y * d.fileiraEsc + d.fileiraTy;
  const perto = (a: number, b: number) => Math.abs(a - b) < 0.5;
  if (!perto(tx(356), 76)) e.push(`botão x0 ${tx(356)} ≠ 76`);
  if (!perto(tx(512), 325.6)) e.push(`fileira x1 ${tx(512)} ≠ 325,6`);
  if (!perto(ty(205), 952)) e.push(`fileira y0 ${ty(205)} ≠ 952`);
  if (!perto(ty(235), 1000)) e.push(`fileira y1 ${ty(235)} ≠ 1000`);
  const x1 = d.zonaX + d.zonaW;
  const y1 = d.zonaY + d.zonaH;
  if (tx(512) > x1 || ty(235) > y1) e.push("fileira fora da zona");
  if (d.moldX < d.zonaX || d.moldX + MOLDURA.w > x1) e.push("moldura fora da zona");
  if (d.moldY2 - 24 < d.zonaY) e.push("moldura de cima fora da zona");
  if (d.fadeOutF < 6) e.push("fadeOutF < 6 numa partial");
  return e;
};
