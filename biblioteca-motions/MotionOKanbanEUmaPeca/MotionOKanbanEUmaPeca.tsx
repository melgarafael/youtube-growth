import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { SUCK, OUT, clamp, useImpact } from "./fx";
import { KANBAN, colunaRect } from "./funilEstagios";

export const motionOKanbanEUmaPecaSchema = z.object({
  durF: z.number().default(129),

  impactFrame: z.number().default(12),

  replicaF: z.number().default(68),

  picoF: z.number().default(107),
  fadeInF: z.number().default(5),
  fadeOutF: z.number().default(8),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(960),
  zonaY: z.number().default(710),
  zonaW: z.number().default(520),
  zonaH: z.number().default(290),
  contornoW: z.number().default(460),
  contornoH: z.number().default(250),
  baiasCols: z.number().default(4),
  baiasRows: z.number().default(2),

  tiquePx: z.number().default(26),

  escalaPequena: z.number().default(0.40),
  encolheDurF: z.number().default(14),
  nasceDurF: z.number().default(9),
  ricochetePx: z.number().default(3),
  copias: z.number().default(6),
  staggerF: z.number().default(3),
  copiaDurF: z.number().default(14),
  copiaOp: z.number().default(0.62),

  copiaEsc: z.number().default(0.85),
  lequePassoX: z.number().default(64),
  lequePassoY: z.number().default(15),
  colunas: z.number().default(3),
  cartoes: z.number().default(4),

  sw: z.number().default(4.2),
  swKanban: z.number().default(3),
  haloGanho: z.number().default(3.2),
  haloStd: z.number().default(7),
  haloOp: z.number().default(0.92),
  blurMax: z.number().default(11),
  shakePx: z.number().default(3),

  corContorno: z.string().default("#FFC24B"),
  corKanban: z.string().default("#4DD0E1"),
  corFrio: z.string().default("#5A6470"),
  corHalo: z.string().default("#070910"),
});

export type MotionOKanbanEUmaPecaProps = z.infer<typeof motionOKanbanEUmaPecaSchema>;
export const motionOKanbanEUmaPecaDefaults: MotionOKanbanEUmaPecaProps =
  motionOKanbanEUmaPecaSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const KanbanArt: React.FC<{
  colunas: number; cartoes: number; cor: string; sw: number; fillOp: number;
}> = ({ colunas, cartoes, cor, sw, fillOp }) => {
  const c0 = colunaRect(0, 0, 0);
  const cN = colunaRect(colunas - 1, 0, 0);
  const off = -((c0.x + cN.x + KANBAN.colW) / 2);
  const pad = 9, gap = 9;
  const ch = (KANBAN.colH - 2 * pad - (cartoes - 1) * gap) / cartoes;
  return (
    <g>
      {Array.from({ length: colunas }, (_, i) => {
        const col = colunaRect(i, 0, 0);
        const x = col.x + off;
        return (
          <g key={i}>
            <rect
              x={x} y={col.y} width={col.w} height={col.h} rx={5}
              fill={cor} fillOpacity={fillOp * 0.10} stroke={cor} strokeWidth={sw} strokeOpacity={0.85}
            />
            {Array.from({ length: cartoes }, (_, j) => (
              <rect
                key={j} x={x + 6} y={col.y + pad + j * (ch + gap)} width={col.w - 12} height={ch} rx={3}
                fill={cor} fillOpacity={fillOp * 0.72} stroke={cor} strokeWidth={sw * 0.7}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
};

const Kanban: React.FC<{
  cx: number; cy: number; esc: number; cor: string; op: number; sw: number;
  haloGanho: number; haloOp: number; haloId: string; blurId?: string; corHalo: string;
  colunas: number; cartoes: number;
}> = ({ cx, cy, esc, cor, op, sw, haloGanho, haloOp, haloId, blurId, corHalo, colunas, cartoes }) => {
  if (op <= 0.008 || esc <= 0.02) return null;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${esc})`} opacity={op} filter={blurId ? `url(#${blurId})` : undefined}>
      <g filter={`url(#${haloId})`} opacity={haloOp}>
        <KanbanArt colunas={colunas} cartoes={cartoes} cor={corHalo} sw={(sw * haloGanho) / esc} fillOp={1} />
      </g>
      <KanbanArt colunas={colunas} cartoes={cartoes} cor={cor} sw={sw / esc} fillOp={1} />
    </g>
  );
};

const ContornoArt: React.FC<{
  x: number; y: number; w: number; h: number; cols: number; rows: number;
  tique: number; cor: string; sw: number; abre: number;
}> = ({ x, y, w, h, cols, rows, tique, cor, sw, abre }) => {
  const bw = w / cols, bh = h / rows;
  const seg: string[] = [];
  for (let k = 1; k < cols; k++) {
    const cx = x + k * bw;
    seg.push(`M ${cx} ${y} L ${cx} ${y + tique}`);
    seg.push(`M ${cx} ${y + h - tique} L ${cx} ${y + h}`);
    for (let r = 1; r < rows; r++) {
      const cy = y + r * bh;
      seg.push(`M ${cx} ${cy - tique / 2} L ${cx} ${cy + tique / 2}`);
    }
  }
  for (let r = 1; r < rows; r++) {
    const cy = y + r * bh;
    seg.push(`M ${x} ${cy} L ${x + tique} ${cy}`);
    seg.push(`M ${x + w - tique} ${cy} L ${x + w} ${cy}`);
    for (let k = 1; k < cols; k++) {
      const cx = x + k * bw;
      seg.push(`M ${cx - tique / 2} ${cy} L ${cx + tique / 2} ${cy}`);
    }
  }
  const per = 2 * (w + h);
  return (
    <g>
      <rect
        x={x} y={y} width={w} height={h} rx={12} fill="none" stroke={cor} strokeWidth={sw}
        strokeLinejoin="round" strokeDasharray={per} strokeDashoffset={per * (1 - c01(abre))}
      />
      <path
        d={seg.join(" ")} fill="none" stroke={cor} strokeWidth={sw * 0.85} strokeLinecap="round"
        strokeOpacity={0.72 * c01((abre - 0.35) / 0.65)}
      />
    </g>
  );
};

export const MotionOKanbanEUmaPeca: React.FC<MotionOKanbanEUmaPecaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, p.fadeInF], [0.70, 1], clamp);
  const fadeOut = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], clamp);
  const fade = fadeIn * fadeOut;
  if (fade <= 0.004) return null;

  const cxZ = p.zonaX + p.zonaW / 2;
  const cyZ = p.zonaY + p.zonaH / 2;
  const bx0 = cxZ - p.contornoW / 2;
  const by0 = cyZ - p.contornoH / 2;
  const baiaW = p.contornoW / p.baiasCols;
  const baiaH = p.contornoH / p.baiasRows;

  const abre = 1;

  const alvoX = bx0 + baiaW / 2;
  const alvoY = by0 + p.contornoH - baiaH / 2;

  const nasceF = p.impactFrame - p.nasceDurF;
  const escNasce = interpolate(frame, [nasceF, p.impactFrame], [0.48, 1], { ...clamp, easing: SUCK });
  const opNasce = interpolate(frame, [nasceF, nasceF + 4], [0, 1], clamp);
  const enc = (f: number) =>
    interpolate(f, [p.impactFrame, p.impactFrame + p.encolheDurF], [0, 1], { ...clamp, easing: SUCK });
  const e = enc(frame);
  const esc = interpolate(e, [0, 1], [escNasce, p.escalaPequena]);
  const landF = p.impactFrame + p.encolheDurF;
  const ric = spring({ frame: frame - landF, fps, config: { damping: 6, mass: 0.4, stiffness: 190 } });
  const rico = frame >= landF ? (1 - ric) * p.ricochetePx : 0;
  const kx = interpolate(e, [0, 1], [cxZ, alvoX]) + rico * 1.0;
  const ky = interpolate(e, [0, 1], [cyZ, alvoY]) - rico * 0.9;

  const de = (e - enc(frame - 1)) * interpolate(e, [0.72, 0.97], [1, 0], clamp);
  const bx = Math.min(p.blurMax, Math.abs(de * (alvoX - cxZ)) * 0.30);
  const by = Math.min(p.blurMax, Math.abs(de * (alvoY - cyZ)) * 0.30);
  const temBlur = bx + by > 0.35;

  const imp = useImpact(frame, fps, p.picoF, { shake: p.shakePx, pulse: 0 });
  const frio = frame >= p.picoF && frame < p.picoF + 2;

  const copias = Array.from({ length: p.copias }, (_, i) => {
    const ini = p.replicaF + i * p.staggerF;
    const t = interpolate(frame, [ini, ini + p.copiaDurF], [0, 1], { ...clamp, easing: OUT });
    const fanX = alvoX + 64 + i * p.lequePassoX;
    const fanY = alvoY - 6 - i * p.lequePassoY;
    const ultima = i === p.copias - 1;
    const voaF = ini + p.copiaDurF + 2;
    const fl = ultima ? interpolate(frame, [voaF, voaF + 12], [0, 1], { ...clamp, easing: SUCK }) : 0;
    return {
      x: interpolate(t, [0, 1], [alvoX, fanX]) + fl * 27,
      y: interpolate(t, [0, 1], [alvoY, fanY]),
      esc: p.escalaPequena * p.copiaEsc * (1 - 0.45 * fl),
      op: interpolate(frame, [ini, ini + 5], [0, p.copiaOp], clamp) * (1 - fl),
    };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="kb-halo" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={p.haloStd} />
          </filter>
          <filter id="kb-halo-s" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={p.haloStd * 0.5} />
          </filter>
          <filter id="kb-mb" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={`${bx} ${by}`} />
          </filter>
        </defs>

        <g opacity={fade}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <g filter="url(#kb-halo)" opacity={p.haloOp}>
              <ContornoArt
                x={bx0} y={by0} w={p.contornoW} h={p.contornoH} cols={p.baiasCols} rows={p.baiasRows}
                tique={p.tiquePx} cor={p.corHalo} sw={p.sw * p.haloGanho} abre={abre}
              />
            </g>
            <ContornoArt
              x={bx0} y={by0} w={p.contornoW} h={p.contornoH} cols={p.baiasCols} rows={p.baiasRows}
              tique={p.tiquePx} cor={p.corContorno} sw={p.sw} abre={abre}
            />
          </g>

          {copias.map((c, i) => (
            <Kanban
              key={i} cx={c.x} cy={c.y} esc={c.esc} op={c.op} cor={frio ? p.corFrio : p.corKanban}
              sw={p.swKanban} haloGanho={p.haloGanho * 0.75} haloOp={Math.min(p.haloOp, c.op * 0.8)} haloId="kb-halo-s" corHalo={p.corHalo}
              colunas={p.colunas} cartoes={p.cartoes}
            />
          ))}

          <Kanban
            cx={kx} cy={ky} esc={esc} op={opNasce} cor={p.corKanban} sw={p.swKanban}
            haloGanho={p.haloGanho} haloOp={p.haloOp} haloId="kb-halo" corHalo={p.corHalo}
            blurId={temBlur ? "kb-mb" : undefined}
            colunas={p.colunas} cartoes={p.cartoes}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
