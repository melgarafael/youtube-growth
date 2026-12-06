import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import {
  CARD, CARDS, CardWire, COLS, DUST, DUST_COL, Lacre, MOVES, PainelChassi, PANEL, Poeira,
} from "./painelCrm";

export const iaAssumeOPainelSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  colorIa: z.string(),
  scale: z.number(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof iaAssumeOPainelSchema>;

const DW = 840, DH = 520, PX = 30, PY = 30;
const NODE = { x: PX + PANEL.w / 2, y: PY - 2, r: 30 };

const distSeg = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
  const vx = bx - ax, vy = by - ay;
  const L = vx * vx + vy * vy;
  const t = L === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L));
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
};

export const MotionIaAssumeOPainel: React.FC<Props> = ({
  impactFrame, durF, color, colorIa, scale, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const K = impactFrame;
  const { flash, shakeX, shakeY } = useImpact(frame, fps, K, { shake: 3.4, pulse: 0 });

  const F_NODE = 12;
  const nodeS = spring({ frame: frame - F_NODE, fps, config: { damping: 12, mass: 0.5, stiffness: 220 } });
  const nodeY = frame < F_NODE ? -220 : interpolate(nodeS, [0, 1], [-220, NODE.y], { ...clamp, easing: SNAP });
  const nodeOp = interpolate(frame, [F_NODE - 8, F_NODE - 2], [0, 1], clamp);
  const nodePulse = 1 + Math.sin(frame * 0.42) * 0.05;

  const F_ARMS = 26;

  const MOV_F = [K, K + 20, K + 35];
  const MOV_D = 16;

  const moveOf = (cardIdx: number) => MOVES.findIndex((m) => m.card === cardIdx);

  const cards = CARDS.map((c, i) => {
    const mi = moveOf(i);
    if (mi < 0) return { x: PX + c.x, y: PY + c.y, held: 0, lit: 0, mi: -1, prog: 0 };
    const t0 = MOV_F[mi];
    const p = spring({ frame: frame - t0, fps, config: { damping: 14, mass: 0.45, stiffness: 190 } });
    const e = interpolate(p, [0, 1], [0, 1], clamp);
    const ax = PX + c.x, ay = PY + c.y;
    const bx = PX + MOVES[mi].to.x, by = PY + MOVES[mi].to.y;

    const arc = -70 * Math.sin(Math.PI * e);
    const held = interpolate(frame, [t0 - 3, t0 + 2, t0 + MOV_D - 2, t0 + MOV_D + 4], [0, 1, 1, 0], clamp);
    return {
      x: interpolate(e, [0, 1], [ax, bx]),
      y: interpolate(e, [0, 1], [ay, by]) + arc,
      held, mi, prog: e,
      lit: interpolate(frame, [t0 + MOV_D - 6, t0 + MOV_D + 4], [0, 1], clamp),
    };
  });

  const colLit = COLS.map((c) => interpolate(frame, [K + c.i * 9, K + c.i * 9 + 11], [0, 1], clamp));
  const lit = interpolate(frame, [K, K + 46], [0, 1], clamp);

  const blow = DUST.map((p, i) => {
    let b = 0;
    for (let m = 0; m < MOVES.length; m++) {
      const c = CARDS[MOVES[m].card];
      const ax = PX + c.x + CARD.w / 2, ay = PY + c.y + CARD.h / 2;
      const cd = cards[MOVES[m].card];
      const hx = cd.x + CARD.w / 2, hy = cd.y + CARD.h / 2;
      if (cd.prog <= 0.001) continue;
      const d = distSeg(PX + p.x, PY + p.y, ax, ay, hx, hy);
      b = Math.max(b, interpolate(d, [66, 116], [1, 0], clamp));
    }
    const ci = DUST_COL[i];
    if (ci >= 0) b = Math.max(b, interpolate(colLit[ci], [0.35, 0.85], [0, 1], clamp));
    return b;
  });
  const dustA = blow.map((b) => 1 - b);
  const dustDx = blow.map((b, i) => (DUST[i].x - PANEL.w / 2) * 0.09 * b);
  const dustDy = blow.map((b) => -26 * b);

  const bx0 = (1920 - DW * scale) / 2;
  const by0 = (1080 - DH * scale) / 2;
  const hitX = bx0 + (PX + MOVES[0].to.x + CARD.w / 2) * scale;
  const hitY = by0 + (PY + MOVES[0].to.y + CARD.h / 2) * scale;
  const lastX = bx0 + (PX + MOVES[2].to.x + CARD.w / 2) * scale;
  const lastY = by0 + (PY + MOVES[2].to.y + CARD.h / 2) * scale;

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      transform: `translate(${shakeX}px, ${shakeY}px)`,
    }}>
      {!transparent && <Vignette color={colorIa} />}

      <div style={{
        position: "absolute", left: bx0, top: by0, width: DW, height: DH,
        transform: `scale(${scale})`, transformOrigin: "top left",
      }}>
        <svg width={DW} height={DH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform={`translate(${PX},${PY})`}>
            <PainelChassi color={color} lit={lit} colLit={colLit} draw={1} frame={frame} />
            <Lacre color={color} lit={lit} />
            <Poeira alpha={dustA} dx={dustDx} dy={dustDy} />
          </g>

          {MOVES.map((m, k) => {
            const cd = cards[m.card];
            if (cd.prog <= 0.02) return null;
            const c = CARDS[m.card];
            const fade = interpolate(frame, [MOV_F[k] + MOV_D, MOV_F[k] + MOV_D + 16], [1, 0], clamp);
            return (
              <g key={k} opacity={fade}>
                <line x1={PX + c.x + CARD.w / 2} y1={PY + c.y + CARD.h / 2}
                  x2={cd.x + CARD.w / 2} y2={cd.y + CARD.h / 2}
                  stroke={color} strokeOpacity={0.2} strokeWidth={30} strokeLinecap="round" />
                <line x1={PX + c.x + CARD.w / 2} y1={PY + c.y + CARD.h / 2}
                  x2={cd.x + CARD.w / 2} y2={cd.y + CARD.h / 2}
                  stroke={color} strokeOpacity={0.85} strokeWidth={4} strokeLinecap="round" />
              </g>
            );
          })}

          {cards.map((c, i) => (
            <CardWire key={i} x={c.x} y={c.y} color={color}
              lit={c.mi < 0 ? lit * 0.55 * (colLit[CARDS[i].col] ?? 0) : Math.max(c.lit, c.held)}
              held={c.held} />
          ))}

          {MOVES.map((m, k) => {
            const grow = interpolate(frame, [F_ARMS + k * 4, F_ARMS + k * 4 + 11], [0, 1], { ...clamp, easing: OUT });
            if (grow <= 0.02) return null;
            const cd = cards[m.card];
            const tx = cd.x + CARD.w / 2;
            const ty = cd.y + CARD.h * 0.3;

            const sway = Math.sin(frame * 0.3 + k * 2.1) * 9;
            const ex = NODE.x + (tx - NODE.x) * grow + sway * 0.3;
            const ey = nodeY + (ty - nodeY) * grow;
            const cxq = NODE.x + (tx - NODE.x) * 0.35 + (k - 1) * 130 + sway;
            const cyq = nodeY + (ty - nodeY) * 0.62;
            const d = `M ${NODE.x} ${nodeY} Q ${cxq} ${cyq} ${ex} ${ey}`;
            return (
              <g key={k} opacity={nodeOp}>
                <path d={d} fill="none" stroke={colorIa} strokeOpacity={0.16} strokeWidth={16}
                  strokeLinecap="round" />
                <path d={d} fill="none" stroke={colorIa} strokeOpacity={0.95} strokeWidth={3.6}
                  strokeLinecap="round" />
                <path d={d} fill="none" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={4.4}
                  pathLength={100} strokeDasharray="7 93"
                  strokeDashoffset={-((frame * 3.4 + k * 33) % 100)} strokeLinecap="round" />
                <circle cx={ex} cy={ey} r={9} fill={colorIa} opacity={0.95} />
                <circle cx={ex} cy={ey} r={16} fill="none" stroke={colorIa} strokeOpacity={0.45}
                  strokeWidth={3} />
              </g>
            );
          })}

          <g transform={`translate(${NODE.x},${nodeY}) scale(${nodePulse})`} opacity={nodeOp}>
            <circle r={NODE.r + 16} fill={colorIa} fillOpacity={0.1} />
            <circle r={NODE.r} fill={KIN.bg} fillOpacity={0.9} stroke={colorIa}
              strokeOpacity={0.3} strokeWidth={13} />
            <circle r={NODE.r} fill="none" stroke={colorIa} strokeOpacity={1} strokeWidth={4} />
            <circle r={NODE.r * 0.44} fill={colorIa} fillOpacity={0.95} />
            {Array.from({ length: 8 }, (_, k) => {
              const a = (k / 8) * Math.PI * 2 + frame * 0.02;
              return (
                <line key={k}
                  x1={Math.cos(a) * (NODE.r * 0.6)} y1={Math.sin(a) * (NODE.r * 0.6)}
                  x2={Math.cos(a) * (NODE.r - 3)} y2={Math.sin(a) * (NODE.r - 3)}
                  stroke={colorIa} strokeOpacity={0.8} strokeWidth={2.6} />
              );
            })}
          </g>
        </svg>
      </div>

      <div style={{ position: "absolute", left: lastX, top: lastY, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={MOV_F[2] + MOV_D} colors={[color, colorIa]}
          count={12} spread={120} />
      </div>

      <Flash opacity={flash} color={color} at={`${hitX}px ${hitY}px`} />
    </AbsoluteFill>
  );
};

export const iaAssumeOPainelDefaults: Props = {
  impactFrame: 46,
  durF: 108,
  color: KIN.gold,
  colorIa: KIN.cyan,
  scale: 1.78,
  transparent: false,
};
