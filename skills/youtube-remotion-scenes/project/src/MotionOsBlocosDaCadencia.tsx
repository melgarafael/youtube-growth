import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, SUCK, OUT, SNAP, KIN, useImpact } from "./fx";

export const osBlocosDaCadenciaSchema = z.object({
  durF: z.number().default(156),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(580),
  zonaY: z.number().default(470),
  zonaW: z.number().default(348),
  zonaH: z.number().default(530),

  eixoX: z.number().default(754),
  eixoTop: z.number().default(496),
  eixoH: z.number().default(470),
  eixoW: z.number().default(12),
  eixoDrawF: z.number().default(11),

  pastW: z.number().default(96),
  pastH: z.number().default(44),
  shrink: z.number().default(0.88),
  p1Off: z.number().default(40),
  gapU: z.number().default(66),
  gap1: z.number().default(1.4),
  gap2: z.number().default(2.0),
  gap3: z.number().default(2.8),

  bornF: z.array(z.number()).default([12, 55, 98, 112]),
  bornDurF: z.number().default(10),

  preF: z.number().default(4),

  litDurF: z.number().default(6),
  litW: z.number().default(26),

  eloW: z.number().default(44),
  eloH: z.number().default(14),
  ricochetePx: z.number().default(2),

  microF: z.number().default(12),
  microDurF: z.number().default(12),
  microReach: z.number().default(46),
  msgF: z.number().default(68),
  msgDurF: z.number().default(26),

  volleyF: z.number().default(142),
  volleyStepF: z.number().default(2),
  volleyDurF: z.number().default(9),
  flashF: z.number().default(144),
  shakePx: z.number().default(3),

  scrimOp: z.number().default(0.88),
  scrimW: z.number().default(56),
  scrimPadY: z.number().default(16),
  featherX: z.number().default(18),
  featherY: z.number().default(40),

  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(8),

  gold: z.string().default(KIN.gold),
  cyan: z.string().default(KIN.cyan),
  bg: z.string().default(KIN.bg),
});

export type OsBlocosDaCadenciaProps = z.infer<typeof osBlocosDaCadenciaSchema>;

export const osBlocosDaCadenciaDefaults: OsBlocosDaCadenciaProps =
  osBlocosDaCadenciaSchema.parse({});

const bounce = (dt: number, amp: number) =>
  dt < 0 || dt > 9 ? 0 : amp * Math.exp(-dt / 2.6) * Math.sin(dt * 1.15);

export const MotionOsBlocosDaCadencia: React.FC<OsBlocosDaCadenciaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const fadeOutStart = p.durF - 2 - p.fadeOutF;
  const fadeOut = interpolate(
    frame,
    [fadeOutStart, fadeOutStart + p.fadeOutF],
    [1, 0],
    clamp,
  );
  const fade = Math.min(fadeIn, fadeOut);

  const ancora = useImpact(frame, fps, p.impactFrame, { shake: 0, flashDur: 6, pulse: 0.1 });
  const soco = useImpact(frame, fps, p.flashF, { shake: p.shakePx, flashDur: 6, pulse: 0.06 });

  const eixoBot = p.eixoTop + p.eixoH;
  const gaps = [p.gap1, p.gap2, p.gap3].map((g) => g * p.gapU);
  const cys: number[] = [p.eixoTop + p.p1Off];
  gaps.forEach((g) => cys.push(cys[cys.length - 1] + g));
  const dims = [0, 1, 2, 3].map((i) => ({
    w: p.pastW * Math.pow(p.shrink, i),
    h: p.pastH * Math.pow(p.shrink, i),
  }));

  const eixoProg = interpolate(frame, [0, p.eixoDrawF], [0, 1], { ...clamp, easing: SUCK });
  const eixoY2 = p.eixoTop + p.eixoH * eixoProg;

  const pastilhas = [0, 1, 2, 3].map((i) => {
    const born = p.bornF[i] ?? 0;

    const t0 = born - p.preF;
    const t = interpolate(frame, [t0, t0 + p.bornDurF], [0, 1], { ...clamp, easing: SNAP });
    const dy = bounce(frame - (t0 + p.bornDurF), p.ricochetePx);
    const pulso = i === 0 ? ancora.pulse : 0;
    return {
      ...dims[i],
      cy: cys[i] + dy,
      op: interpolate(frame, [t0, born + 1], [0, 1], clamp),
      scale: interpolate(t, [0, 1], [0.6, 1]) * (1 + pulso),
      nasceu: frame >= t0,
    };
  });

  const lits = [0, 1, 2].map((i) => {
    const start = p.bornF[i + 1] ?? 0;
    const y0 = cys[i] + dims[i].h / 2;
    const y1 = cys[i + 1] - dims[i + 1].h / 2;
    const prog = interpolate(frame, [start, start + p.litDurF], [0, 1], {
      ...clamp,
      easing: OUT,
    });
    return { y0, y1: y0 + (y1 - y0) * prog, cheio: y1, on: frame >= start };
  });

  const elos = [0, 1, 2].map((i) => {
    const start = (p.bornF[i + 1] ?? 0) + 4;
    const t = interpolate(frame, [start, start + 7], [0, 1], { ...clamp, easing: SNAP });
    const cy = lits[i].cheio + bounce(frame - (start + 7), p.ricochetePx);
    return { cy, op: interpolate(frame, [start, start + 4], [0, 1], clamp), s: t, on: frame >= start };
  });

  const zonaR = p.zonaX + p.zonaW;
  const pulso = (start: number, dur: number, cy: number, x0: number, reach: number) => {
    const t = interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing: OUT });
    const op = interpolate(frame, [start, start + 2, start + dur], [0, 1, 0], clamp);
    return { x: x0 + reach * t, cy, op: frame < start ? 0 : op };
  };

  const micro = pulso(
    p.microF,
    p.microDurF,
    cys[0],
    p.eixoX + dims[0].w / 2,
    p.microReach,
  );
  const msg = pulso(
    p.msgF,
    p.msgDurF,
    cys[1],
    p.eixoX + dims[1].w / 2,
    zonaR - 10 - (p.eixoX + dims[1].w / 2),
  );

  const salva = [3, 2, 1, 0].map((i, k) => {
    const st = p.volleyF + k * p.volleyStepF;
    const x0 = p.eixoX + dims[i].w / 2;
    return pulso(st, p.volleyDurF, cys[i], x0, zonaR - 14 - x0);
  });

  const ouro = interpolate(frame - p.flashF, [-2, 0, 4], [0, 1, 0], clamp);
  const eixoCor = ouro > 0.5 ? p.gold : p.cyan;

  const zonaStyle: React.CSSProperties = {
    position: "absolute",
    left: p.zonaX,
    top: p.zonaY,
    width: p.zonaW,
    height: p.zonaH,
    overflow: "hidden",
    pointerEvents: "none",
  };
  const svgStyle: React.CSSProperties = {
    position: "absolute",
    left: -p.zonaX,
    top: -p.zonaY,
    width: 1920,
    height: 1080,
    overflow: "visible",
  };

  const sOp = p.scrimOp * fade;
  const sx = p.eixoX - p.scrimW / 2;
  const sy = p.eixoTop - p.scrimPadY;

  const sh = p.eixoH * eixoProg + p.scrimPadY * 2;
  const fx = (p.featherX / p.scrimW) * 100;
  const fy = Math.min(46, (p.featherY / Math.max(1, sh)) * 100);
  const cRGBA = (a: number) => `rgba(7,9,14,${a})`;
  const maskV =
    `linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgb(0,0,0) ${fy}%, ` +
    `rgb(0,0,0) ${100 - fy}%, rgba(0,0,0,0) 100%)`;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <div style={zonaStyle}>
        <div
          style={{
            position: "absolute",
            left: sx - p.zonaX,
            top: sy - p.zonaY,
            width: p.scrimW,
            height: sh,
            transform: `translate(${soco.shakeX}px, ${soco.shakeY}px)`,
            background:
              `linear-gradient(to right, ${cRGBA(0)} 0%, ${cRGBA(sOp)} ${fx}%, ` +
              `${cRGBA(sOp)} ${100 - fx}%, ${cRGBA(0)} 100%)`,
            maskImage: maskV,
            WebkitMaskImage: maskV,
            pointerEvents: "none",
          }}
        />
      </div>

      <div style={zonaStyle}>
        <svg style={svgStyle} viewBox="0 0 1920 1080">
          <defs>
            <filter id="obc-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="obc-halo" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
          </defs>

          <g
            opacity={fade}
            transform={`translate(${soco.shakeX}, ${soco.shakeY})`}
          >
            <rect
              x={p.eixoX - p.eixoW / 2}
              y={p.eixoTop}
              width={p.eixoW}
              height={Math.max(0, eixoY2 - p.eixoTop)}
              rx={p.eixoW / 2}
              fill={eixoCor}
              opacity={ouro > 0.5 ? 1 : 0.55}
              filter="url(#obc-glow)"
            />

            {lits.map((l, i) =>
              l.on ? (
                <g key={`lit${i}`}>
                  <rect
                    x={p.eixoX - p.litW / 2}
                    y={l.y0}
                    width={p.litW}
                    height={Math.max(0, l.y1 - l.y0)}
                    rx={p.litW / 2}
                    fill={p.bg}
                    opacity={0.92}
                  />
                  <rect
                    x={p.eixoX - (p.litW - 10) / 2}
                    y={l.y0 + 3}
                    width={p.litW - 10}
                    height={Math.max(0, l.y1 - l.y0 - 6)}
                    rx={(p.litW - 10) / 2}
                    fill={ouro > 0.5 ? p.gold : p.cyan}
                    opacity={0.95}
                    filter="url(#obc-glow)"
                  />
                </g>
              ) : null,
            )}

            {elos.map((e, i) =>
              e.on ? (
                <g key={`elo${i}`} opacity={e.op}>
                  <rect
                    x={p.eixoX - (p.eloW * e.s) / 2}
                    y={e.cy - p.eloH / 2}
                    width={p.eloW * e.s}
                    height={p.eloH}
                    rx={p.eloH / 2}
                    fill={p.bg}
                    opacity={0.95}
                  />
                  <rect
                    x={p.eixoX - (p.eloW * e.s) / 2 + 2}
                    y={e.cy - p.eloH / 2 + 2}
                    width={Math.max(0, p.eloW * e.s - 4)}
                    height={p.eloH - 4}
                    rx={(p.eloH - 4) / 2}
                    fill="none"
                    stroke={p.gold}
                    strokeWidth={2.5}
                  />
                </g>
              ) : null,
            )}

            {[micro, msg, ...salva].map((u, i) =>
              u.op > 0.01 ? (
                <g key={`pul${i}`}>
                  <ellipse
                    cx={u.x}
                    cy={u.cy}
                    rx={26}
                    ry={16}
                    fill="#05070B"
                    opacity={u.op * 0.85}
                    filter="url(#obc-halo)"
                  />
                  <rect
                    x={u.x - 13}
                    y={u.cy - 5}
                    width={26}
                    height={10}
                    rx={5}
                    fill={p.cyan}
                    opacity={u.op}
                    filter="url(#obc-glow)"
                  />
                </g>
              ) : null,
            )}

            {pastilhas.map((b, i) =>
              b.nasceu ? (
                <g
                  key={`past${i}`}
                  opacity={b.op}
                  transform={`translate(${p.eixoX}, ${b.cy}) scale(${b.scale}) translate(${-p.eixoX}, ${-b.cy})`}
                >
                  <rect
                    x={p.eixoX - b.w / 2}
                    y={b.cy - b.h / 2}
                    width={b.w}
                    height={b.h}
                    rx={8}
                    fill={p.bg}
                    opacity={0.94}
                  />
                  <rect
                    x={p.eixoX - b.w / 2}
                    y={b.cy - b.h / 2}
                    width={b.w}
                    height={b.h}
                    rx={8}
                    fill="none"
                    stroke={p.gold}
                    strokeWidth={3.5}
                    filter="url(#obc-glow)"
                  />
                  <rect
                    x={p.eixoX - b.w / 2 + 12}
                    y={b.cy - b.h * 0.16}
                    width={b.w * 0.46}
                    height={b.h * 0.14}
                    rx={b.h * 0.07}
                    fill={p.gold}
                    opacity={0.85}
                  />
                  <rect
                    x={p.eixoX - b.w / 2 + 12}
                    y={b.cy + b.h * 0.06}
                    width={b.w * 0.3}
                    height={b.h * 0.14}
                    rx={b.h * 0.07}
                    fill={p.gold}
                    opacity={0.5}
                  />
                  <circle
                    cx={p.eixoX + b.w / 2 - 15}
                    cy={b.cy}
                    r={Math.max(4, b.h * 0.13)}
                    fill={p.cyan}
                    opacity={0.9}
                  />
                </g>
              ) : null,
            )}
          </g>
        </svg>
      </div>

      {soco.flash > 0.005 ? (
        <div style={zonaStyle}>
          <div
            style={{
              position: "absolute",
              left: p.eixoX - 90 - p.zonaX,
              top: p.eixoTop - 30 - p.zonaY,
              width: 180,
              height: p.eixoH + 60,
              background:
                "radial-gradient(46% 52% at 50% 50%, #FFE9BF, rgba(255,233,191,0) 74%)",
              mixBlendMode: "screen",
              opacity: soco.flash * fade,
              pointerEvents: "none",
            }}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
