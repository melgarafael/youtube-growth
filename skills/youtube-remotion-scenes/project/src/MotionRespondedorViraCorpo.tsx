import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import type { EstadoBaia } from "./chassiSoVendas";
import {
  CS,
  Chassi,
  baiasEm,
  centroBaia,
  emZona,
  mover,
  paraTela,
  respiro,
  swDaPose,
} from "./chassiSoVendas";
import { GlowDefs, KIN, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

export const respondedorViraCorpoSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  folga: z.number(),

  corpoCx: z.number(),
  corpoCy: z.number(),

  nBaias: z.number(),
  nVaos: z.number(),

  vaoPasso: z.number(),

  scrimOp: z.number(),

  fadeOutF: z.number(),

  fCongela: z.number(),
  fEstica: z.number(),
  fChassi: z.number(),
  fFecha: z.number(),
  fPulso: z.number(),

  bracoAlt: z.number(),
});

type Props = z.infer<typeof respondedorViraCorpoSchema>;

export const respondedorViraCorpoDefaults: Props = {
  durF: 158,
  impactFrame: 70,
  transparent: true,
  zonaX: 1500,
  zonaY: 0,
  zonaW: 416,
  zonaH: 260,
  folga: 71,
  corpoCx: 1650,
  corpoCy: 152,
  nBaias: 6,
  nVaos: 3,
  vaoPasso: 37,
  scrimOp: 0.9,
  fadeOutF: 12,
  fCongela: 12,
  fEstica: 37,
  fChassi: 53,
  fFecha: 104,
  fPulso: 125,
  bracoAlt: 46,
};

const BOLHAS = [0, 6, 12];
const BOLHA_VIDA = 40;
const FECHA_STAGGER = 2;
const FECHA_DUR = 10;
const BRACO_DUR = 6;

const Braco: React.FC<{
  x: number;
  raiz: number;
  tip: number;
  abre: number;
  cor: string;
  sw: number;
  op: number;
  filtro: string;
}> = ({ x, raiz, tip, abre, cor, sw, op, filtro }) => {
  const meia = 3.6 + 3.4 * abre;
  const abertura = 4 * abre;
  const presa = 13 + 3 * (1 - abre);
  const d =
    `M${x} ${raiz}V${tip}` +
    `M${x - meia} ${tip}H${x + meia}` +
    `M${x - meia} ${tip}L${x - meia - abertura} ${tip + presa}` +
    `M${x + meia} ${tip}L${x + meia + abertura} ${tip + presa}`;
  return (
    <path
      d={d}
      fill="none"
      stroke={cor}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={op}
      filter={filtro}
    />
  );
};

const Bico: React.FC<{ x: number; y: number; tam: number; abre: number; estica: number; rot: number; op: number; filtro: string }> = ({
  x,
  y,
  tam,
  abre,
  estica,
  rot,
  op,
  filtro,
}) => {
  const r = tam / 2;
  const hx = -r * 0.6;
  const spread = r * 0.44 * (0.22 + 0.78 * abre);
  const sw = 3.2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + 0.34 * estica} ${1 - 0.12 * estica})`} opacity={op}>
      <path d={`M${hx} 0 Q0 ${-spread * 0.95} ${r} ${-spread}`} fill="none" stroke={KIN.cyan} strokeWidth={sw} strokeLinecap="round" filter={filtro} />
      <path d={`M${hx} 0 Q0 ${spread * 0.95} ${r} ${spread}`} fill="none" stroke={KIN.cyan} strokeWidth={sw} strokeLinecap="round" filter={filtro} />
      <path d={`M${hx} ${-r * 0.3} Q${hx - r * 0.34} 0 ${hx} ${r * 0.3}`} fill="none" stroke={KIN.cyan} strokeWidth={sw * 0.7} opacity={0.6} />
      <circle cx={hx} cy={0} r={tam * 0.085} fill={KIN.cyan} filter={filtro} />
    </g>
  );
};

export const MotionRespondedorViraCorpo: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: 6, pulse: 0.13, flashDur: 7 });

  const pose = mover(
    emZona({ x: p.zonaX, y: p.zonaY, w: p.zonaW, h: p.zonaH }, -90, p.folga),
    p.corpoCx,
    p.corpoCy,
  );
  const e = pose.escala;
  const sw = swDaPose(pose) * e;
  const n = Math.max(1, Math.round(p.nBaias));
  const baiaLocal = baiasEm(n)[0]!;
  const larguraBaia = baiaLocal.h * e;
  const alturaBaia = baiaLocal.w * e;
  const topoFila = paraTela(pose, { x: CS.faixa.x + CS.faixa.w, y: CS.faixa.y0 }).y;
  const busY = paraTela(pose, { x: CS.bus.x, y: CS.bus.y0 }).y;
  const busX0 = paraTela(pose, { x: CS.bus.x, y: CS.bus.y0 }).x;
  const busX1 = paraTela(pose, { x: CS.bus.x, y: CS.bus.y1 }).x;
  const bicoX = (busX0 + busX1) / 2;
  const bicoY = busY;
  const nv = Math.max(0, Math.round(p.nVaos));
  const vaoX = Array.from({ length: nv }, (_, i) => busX1 + p.vaoPasso * (i + 1));

  const fSai = p.durF - p.fadeOutF - 2;
  const sai = interpolate(frame, [fSai, fSai + p.fadeOutF - 4], [0, 1], { ...clamp, easing: SUCK });
  const saiVao = interpolate(frame, [fSai + 4, fSai + p.fadeOutF], [0, 1], { ...clamp, easing: SUCK });
  const vivo = 1 - sai;
  const vivoVao = 1 - saiVao;
  const dx = 30 * sai;
  const dxVao = 30 * saiVao;

  const entra = interpolate(frame, [0, 5], [0.34, 1], clamp);
  const scrimA = p.scrimOp * entra * Math.max(vivo, vivoVao);

  const assenta = interpolate(frame - p.impactFrame, [0, 6], [0, 4], { ...clamp, easing: SNAP });
  const d = frame - p.impactFrame;
  const ric = d > 4 ? Math.exp(-d / 9) * Math.sin(d * 0.72) * 3.2 : 0;

  const bicoNasce = interpolate(frame, [0, 5], [0.28, 1], { ...clamp, easing: SNAP });
  const ultimoPulso = interpolate(frame, [p.fCongela, p.fCongela + 4, p.fCongela + 9], [0, 1, 0], clamp);
  const congelado = frame >= p.fCongela + 9 && frame < p.fEstica;
  const abreBico = congelado
    ? 0.18
    : 0.4 + 0.35 * Math.abs(Math.sin((frame / fps) * 2.4 * Math.PI)) * (frame < p.fCongela ? 1 : 0) + 0.5 * ultimoPulso;
  const estica = interpolate(frame, [p.fEstica, p.fEstica + 13], [0, 1], { ...clamp, easing: SUCK });
  const bicoVida = interpolate(frame, [p.fChassi, p.fChassi + 9], [1, 0], { ...clamp, easing: SUCK });
  const bicoResp = respiro(frame, fps, 0.03, !congelado);

  const busOn = interpolate(frame, [p.fChassi, p.fChassi + 9], [0, 1], { ...clamp, easing: SUCK });
  const nasce = interpolate(frame, [p.fChassi + 2, p.fChassi + 12], [0, 1], { ...clamp, easing: SNAP });
  const paredes = interpolate(frame, [p.fChassi + 5, p.fChassi + 15], [0, 1], { ...clamp, easing: SNAP });
  const trilhoOn = interpolate(frame, [p.fChassi + 1, p.fChassi + 10], [0, 1], clamp);
  const pulsoConf = interpolate(frame, [p.fPulso, p.fPulso + 16], [0, 1], clamp);
  const pulsos = pulsoConf > 0.01 && pulsoConf < 0.99 ? [pulsoConf] : [];

  const total = n + nv;

  const nasceStagger = Math.max(0.6, (p.impactFrame - BRACO_DUR - p.fChassi) / Math.max(1, total - 1));
  const bracos = Array.from({ length: total }, (_, i) => {
    const extra = i >= n;
    const ax = extra ? vaoX[i - n]! : paraTela(pose, centroBaia(i, n)).x;
    const t0 = p.fChassi + i * nasceStagger;
    const ext = interpolate(frame, [t0, t0 + BRACO_DUR], [0, 1], { ...clamp, easing: SUCK });
    const f0 = p.fFecha + i * FECHA_STAGGER;
    const fecha = interpolate(frame, [f0, f0 + FECHA_DUR], [0, 1], { ...clamp, easing: SUCK });
    const fim = f0 + FECHA_DUR;

    const recuo = extra ? interpolate(frame, [fim, fim + 4], [0, 10], { ...clamp, easing: SNAP }) : 0;
    const tremor = extra && frame > fim + 4 ? Math.sin((frame - fim) * 1.4) : 0;

    const tenta = extra
      ? Math.max(0, Math.sin(interpolate(frame, [p.fPulso, p.fPulso + 11], [0, Math.PI], clamp))) * 7
      : 0;
    const alvoY = extra ? topoFila - 34 : topoFila - 20;
    const abertoY = topoFila - p.bracoAlt * ext;
    const tipY = interpolate(fecha, [0, 1], [abertoY, alvoY]) - recuo + tremor + tenta;
    const acende = extra
      ? 0
      : interpolate(frame, [fim - 2, fim + 5], [0, 1], { ...clamp, easing: SUCK });
    const conf = extra ? 0 : Math.max(0, Math.sin(interpolate(frame, [p.fPulso, p.fPulso + 14], [0, Math.PI], clamp)));
    return { ax, ext, fecha, tipY, extra, acende, conf, dx: extra ? dxVao : dx, op: extra ? vivoVao : vivo };
  });

  const estados: EstadoBaia[] = Array.from({ length: n }, (_, i) =>
    (bracos[i]?.acende ?? 0) > 0.02 ? "acesa" : "vazia",
  );
  const acendeArr = Array.from({ length: n }, (_, i) => bracos[i]?.acende ?? 0);

  const pulsaVao = 0.34 + 0.16 * (0.5 + 0.5 * Math.sin((frame / fps) * 2 * Math.PI * 0.55));
  const vaoNasce = interpolate(frame, [p.fChassi + 5, p.fChassi + 15], [0, 1], { ...clamp, easing: SNAP });

  const abreIlha = interpolate(frame, [p.fChassi - 5, p.fChassi + 6], [0, 1], { ...clamp, easing: SNAP });
  const lerp = (a: number, b: number) => a + (b - a) * abreIlha;
  const sx = lerp(bicoX - 116, p.zonaX + 8);
  const sy = lerp(bicoY - 78, p.zonaY + 10);
  const swid = lerp(232, p.zonaW - 16);
  const shei = lerp(156, p.zonaH - 20);

  const flashOp = imp.flash * Math.max(vivo, 0);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={sx} y={sy} w={swid} h={shei} fadeL={22} fadeR={26} fadeT={18} fadeB={22} op={scrimA} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="rvcGlow" std={3.2} />
          <GlowDefs id="rvcSoft" std={5.5} />
        </defs>
        <rect
          x={sx + 8}
          y={sy + 8}
          width={swid - 16}
          height={shei - 16}
          rx={16}
          fill="none"
          stroke={KIN.gold}
          strokeWidth={1}
          opacity={0.16 * (scrimA / Math.max(0.001, p.scrimOp))}
        />
        <g transform={`translate(${imp.shakeX} ${imp.shakeY + assenta + ric})`}>
          {vaoNasce > 0.02 && nv > 0 ? (
            <g opacity={vivoVao} transform={`translate(${dxVao} 0)`}>
              <line
                x1={busX1 - 4}
                x2={busX1 - 4 + (vaoX[nv - 1]! - busX1 + 4) * vaoNasce}
                y1={busY}
                y2={busY}
                stroke={KIN.gold}
                strokeWidth={sw * 0.8}
                opacity={0.34}
                strokeLinecap="round"
              />
              {vaoX.map((vx, i) => {
                const a = interpolate(frame, [p.fChassi + 5 + i * 2, p.fChassi + 14 + i * 2], [0, 1], { ...clamp, easing: SNAP });
                if (a <= 0.02) return null;
                const h = alturaBaia * a;
                return (
                  <rect
                    key={i}
                    x={vx - larguraBaia / 2}
                    y={busY - h / 2}
                    width={larguraBaia}
                    height={h}
                    rx={3}
                    fill={KIN.red}
                    fillOpacity={0.05}
                    stroke={KIN.red}
                    strokeWidth={sw * 0.9}
                    strokeDasharray={`${sw * 2.4} ${sw * 2.2}`}
                    opacity={pulsaVao + 0.14 * a}
                  />
                );
              })}
            </g>
          ) : null}

          {bicoVida > 0.02 && bicoNasce > 0.02 ? (
            <g opacity={vivo}>
              <Bico
                x={bicoX}
                y={bicoY}
                tam={78 * bicoNasce * bicoResp * (0.14 + 0.86 * bicoVida)}
                abre={Math.min(1, abreBico)}
                estica={estica}
                rot={8 * estica}
                op={bicoVida * bicoNasce}
                filtro="url(#rvcGlow)"
              />
            </g>
          ) : null}

          {nasce > 0.02 || busOn > 0.02 ? (
            <g opacity={vivo} transform={`translate(${dx} 0)`}>
              <Chassi
                pose={pose}
                estados={estados}
                acende={acendeArr}
                glifos={Array.from({ length: n }, () => "")}
                nasce={nasce}
                paredes={paredes}
                trilhoOn={trilhoOn}
                busOn={busOn}
                pulsos={pulsos}
                pulse={imp.pulse}
                glowId="rvcGlow"
              />
              {busOn > 0.02 && busOn < 0.99 ? (
                <>
                  <line x1={bicoX} x2={busX0 + (bicoX - busX0) * (1 - busOn)} y1={busY} y2={busY} stroke={KIN.gold} strokeWidth={sw * 2.6} opacity={0.22} filter="url(#rvcSoft)" />
                  <line x1={bicoX} x2={bicoX + (busX1 - bicoX) * busOn} y1={busY} y2={busY} stroke={KIN.gold} strokeWidth={sw * 2.6} opacity={0.22} filter="url(#rvcSoft)" />
                </>
              ) : null}
            </g>
          ) : null}

          {bracos.map((b, i) => {
            if (b.ext <= 0.02 || b.op <= 0.01) return null;
            const raiz = topoFila + 5;
            const cor = b.extra && b.fecha > 0.75 ? KIN.red : KIN.gold;
            return (
              <g key={i} opacity={b.op} transform={`translate(${b.dx} 0)`}>
                <Braco
                  x={b.ax}
                  raiz={raiz}
                  tip={b.tipY}
                  abre={1 - b.fecha}
                  cor={cor}
                  sw={sw * (b.fecha > 0.9 && !b.extra ? 1.45 : 1.1)}
                  op={0.55 + 0.45 * b.ext}
                  filtro="url(#rvcGlow)"
                />
                {b.acende > 0.05 ? (
                  <>
                    <circle cx={b.ax} cy={raiz} r={2 + 2.6 * b.acende + 1.6 * b.conf} fill={KIN.gold} opacity={b.acende} filter="url(#rvcGlow)" />
                    <line
                      x1={b.ax}
                      x2={b.ax}
                      y1={raiz - 10 * b.acende}
                      y2={raiz + 10 * b.acende}
                      stroke={KIN.gold}
                      strokeWidth={sw * 0.9}
                      opacity={0.55 * b.acende + 0.4 * b.conf}
                      strokeLinecap="round"
                    />
                  </>
                ) : null}
              </g>
            );
          })}

          {BOLHAS.map((fb, i) => {
            const t = (frame - fb) / BOLHA_VIDA;
            if (t <= 0 || t >= 1) return null;
            const bx = bicoX + 40 + 70 * t;
            const by = bicoY + 36 * (1 + 0.15 * i) * t * t;
            const op = interpolate(t, [0, 0.12, 0.7, 0.94], [0, 0.85, 0.62, 0], clamp) * vivo;
            if (op <= 0.01) return null;
            return (
              <circle
                key={i}
                cx={bx}
                cy={by}
                r={7.5 - 1.6 * t}
                fill="none"
                stroke={KIN.cyan}
                strokeWidth={2.4}
                opacity={op}
                filter="url(#rvcGlow)"
              />
            );
          })}
        </g>
      </svg>
      {flashOp > 0.005 ? (
        <div
          style={{
            position: "absolute",
            left: sx,
            top: sy,
            width: swid,
            height: shei,
            background: `radial-gradient(56% 62% at 50% 50%, #FFFFFF, transparent 62%)`,
            opacity: flashOp,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const caixaDoDesenho = (p: Props) => {
  const pose = mover(emZona({ x: p.zonaX, y: p.zonaY, w: p.zonaW, h: p.zonaH }, -90, p.folga), p.corpoCx, p.corpoCy);
  const n = Math.round(p.nBaias);
  const b = baiasEm(n)[0]!;
  const topo = paraTela(pose, { x: CS.faixa.x + CS.faixa.w, y: CS.faixa.y0 }).y;
  const base = paraTela(pose, { x: CS.faixa.x, y: CS.faixa.y0 }).y;
  const dir = paraTela(pose, { x: CS.bus.x, y: CS.bus.y1 }).x + p.vaoPasso * p.nVaos + (b.h * pose.escala) / 2;
  const esq = paraTela(pose, { x: CS.carc.x, y: CS.carc.y }).x;
  return { esq, dir, topo: topo - p.bracoAlt - 12, base };
};
