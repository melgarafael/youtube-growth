import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, SUCK, SNAP, useImpact, Flash } from "./fx";
import {
  CS,
  baiasEm,
  emZona,
  POSE_CENTRO,
  respiro,
  swDaPose,
  Chassi,
  type EstadoBaia,
} from "./chassiSoVendas";
import { Avatar } from "./avatarHumanoXIa";

export const oSistemaSeMoldaSchema = z.object({
  durF: z.number().default(85),

  impactFrame: z.number().default(12),

  moldaF: z.number().default(25),

  passoCfgF: z.number().default(7),

  baseF: z.number().default(36),

  baseStaggerF: z.number().default(3),

  suasF: z.number().default(53),

  configF: z.number().default(57),

  chaveStaggerF: z.number().default(2),

  chaveVooF: z.number().default(8),

  nBaias: z.number().default(6),

  desvioBus: z.number().default(26),

  avatarTam: z.number().default(150),

  chaveL: z.number().default(112),

  opSilhueta: z.number().default(0.55),

  telaPx: z.number().default(3.2),

  brilhoFundo: z.number().default(0.15),

  shakePx: z.number().default(6),

  transparent: z.boolean().default(false),
});
type Props = z.infer<typeof oSistemaSeMoldaSchema>;

export const oSistemaSeMoldaDefaults: Props = {
  durF: 85,
  impactFrame: 12,
  moldaF: 25,
  passoCfgF: 7,
  baseF: 36,
  baseStaggerF: 3,
  suasF: 53,
  configF: 57,
  chaveStaggerF: 2,
  chaveVooF: 8,
  nBaias: 6,
  desvioBus: 26,
  avatarTam: 150,
  chaveL: 112,
  opSilhueta: 0.55,
  telaPx: 3.2,
  brilhoFundo: 0.15,
  shakePx: 6,
  transparent: false,
};

const FECHADAS: number[][] = [[], [1, 4], [0, 2, 3], [0, 1, 3, 4, 5], [3]];

const estadosDe = (cfg: number, n: number): EstadoBaia[] => {
  const f = FECHADAS[Math.max(0, Math.min(FECHADAS.length - 1, cfg))] ?? [];
  return Array.from({ length: n }, (_, i) => (f.includes(i) ? "fechada" : "acesa"));
};

const busDx = (estados: EstadoBaia[], desvio: number, y: number) => {
  const baias = baiasEm(estados.length);
  let dx = 0;
  baias.forEach((b, i) => {
    if (estados[i] !== "fechada") return;
    const yc = b.y + b.h / 2;
    const s = i % 2 === 0 ? -1 : 1;
    dx += s * desvio * Math.exp(-Math.pow((y - yc) / (b.h * 0.52), 2));
  });
  return dx;
};

const busY = (u: number) => CS.bus.y0 + (CS.bus.y1 - CS.bus.y0) * Math.max(0, Math.min(1, u));

const busPath = (estados: EstadoBaia[], desvio: number): string => {
  const N = 72;
  const pts: string[] = [];
  for (let k = 0; k <= N; k++) {
    const y = busY(k / N);
    pts.push(`${(CS.bus.x + busDx(estados, desvio, y)).toFixed(2)} ${y.toFixed(2)}`);
  }
  return `M${pts.join("L")}`;
};

const Chave: React.FC<{
  x: number;
  y: number;
  ang: number;
  L: number;
  dentes: number[];
  op?: number;
  filtro?: string;
}> = ({ x, y, ang, L, dentes, op = 1, filtro }) => {
  if (op <= 0.004) return null;
  const sw = Math.max(3, L * 0.055);
  const rBow = L * 0.155;
  const xBow = -L * 0.5 + rBow;
  const xTip = L * 0.5;
  const xDentes = xTip - L * 0.34;
  const passo = L * 0.085;
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`} opacity={op}>
      <g fill="none" stroke={KIN.gold} strokeWidth={sw} strokeLinecap="round" filter={filtro}>
        <circle cx={xBow} cy={0} r={rBow} />
        <line x1={xBow + rBow} y1={0} x2={xTip} y2={0} />
        {dentes.map((d, i) =>
          d > 0 ? (
            <line
              key={i}
              x1={xDentes + i * passo}
              y1={0}
              x2={xDentes + i * passo}
              y2={L * 0.13 * d}
            />
          ) : null,
        )}
      </g>
      <circle cx={xBow} cy={0} r={rBow * 0.42} fill={KIN.bg} />
    </g>
  );
};

export const MotionOSistemaSeMolda: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.max(2, Math.round(p.nBaias));

  const pico = useImpact(frame, fps, p.moldaF, { shake: p.shakePx, flashDur: 7, pulse: 0.05 });
  const flashExtra = frame === p.moldaF ? 0.26 : 0;

  const cfg =
    frame < p.moldaF
      ? 0
      : Math.min(4, 1 + Math.floor((frame - p.moldaF) / Math.max(1, p.passoCfgF)));
  const estados = estadosDe(cfg, n);
  const segIni = cfg === 0 ? 0 : p.moldaF + (cfg - 1) * p.passoCfgF;

  const quique =
    cfg === 0
      ? 0
      : interpolate(frame - segIni, [0, 2, 6], [0.02, 0.007, 0], { ...clamp, easing: SNAP });
  const pulseTotal = pico.pulse + quique;

  const pose = POSE_CENTRO;
  const sw = swDaPose(pose, p.telaPx);
  const resp = respiro(frame, fps, 0.02, true) * (1 + pulseTotal);
  const respT = `translate(${CS.w / 2} ${CS.h / 2}) scale(${resp}) translate(${-CS.w / 2} ${-CS.h / 2})`;
  const transfPose = `translate(${pose.cx} ${pose.cy}) rotate(${pose.rot}) scale(${pose.escala}) translate(${-CS.w / 2} ${-CS.h / 2})`;

  const COL = [155, 1765, 155, 1765];
  const LIN = [170, 170, 620, 620];
  const DENTES: number[][] = [
    [1, 0, 0.62, 1],
    [0, 1, 0.62, 0.62],
    [0.62, 1, 0, 1],
    [1, 0.62, 0, 0.62],
  ];

  const trilhoXTela = pose.cx + (CS.trilho.y - CS.h / 2) * pose.escala;
  const slotY = (i: number) => {
    const lx = CS.trilho.x0 + ((CS.trilho.x1 - CS.trilho.x0) * (i + 0.7)) / 4.4;
    return pose.cy - (lx - CS.w / 2) * pose.escala;
  };

  const voo = (i: number, f: number) => {
    const ini = p.impactFrame + i * p.chaveStaggerF;
    const t = interpolate(f, [ini, ini + p.chaveVooF], [0, 1], { ...clamp, easing: SUCK });
    const ts = interpolate(f, [ini, ini + p.chaveVooF], [0, 1], { ...clamp, easing: SNAP });
    const x0 = COL[i]!;
    const y0 = LIN[i]! + p.avatarTam * 0.62;
    const x1 = trilhoXTela;
    const y1 = slotY(i);

    const cxq = (x0 + x1) / 2 + (i % 2 === 0 ? -90 : 90);
    const cyq = (y0 + y1) / 2 + (i < 2 ? -130 : 130);
    const u = ts;
    const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cxq + u * u * x1;
    const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cyq + u * u * y1;

    const dx = 2 * (1 - u) * (cxq - x0) + 2 * u * (x1 - cxq);
    const dy = 2 * (1 - u) * (cyq - y0) + 2 * u * (y1 - cyq);
    const angVoo = (Math.atan2(dy, dx) * 180) / Math.PI;

    const ang = interpolate(t, [0, 0.15, 0.68, 1], [-28, angVoo, angVoo, 180], clamp);
    const vel = t > 0.02 && t < 0.98 ? 1 : 0;
    return { x, y, ang, t, vel, voando: f >= ini && f < ini + p.chaveVooF };
  };

  const dBus = busPath(estados, p.desvioBus);

  const reconIni = p.impactFrame + 3 * p.chaveStaggerF + p.chaveVooF - 1;
  const reconU = interpolate(frame, [reconIni - 6, reconIni + 2], [0, 1], clamp);
  const brilhoBus = interpolate(
    frame,
    [reconIni - 7, reconIni - 2, reconIni + 3],
    [0.55, 0.98, 0.55],
    clamp,
  );
  const pulsos: number[] = [];
  if (frame < reconIni - 6) {
    for (let j = 0; j < 3; j++) pulsos.push((frame * 0.013 + j * 0.34) % 1);
  } else if (frame <= reconIni + 2) {
    pulsos.push(reconU);
  } else if (frame >= p.configF) {
    for (let j = 0; j < 2; j++) pulsos.push(((frame - p.configF) * 0.048 + j * 0.5) % 1);
  }

  const sucSil = interpolate(frame, [p.suasF, p.suasF + 5], [0, 1], { ...clamp, easing: SUCK });
  const silhueta = (i: number) => {
    const nasce = interpolate(
      frame,
      [p.baseF + i * p.baseStaggerF, p.baseF + i * p.baseStaggerF + 5],
      [0, 1],
      { ...clamp, easing: SNAP },
    );
    return { nasce, op: Math.max(0, nasce * (1 - sucSil)) };
  };
  const silCx = (i: number) => COL[i]!;
  const silCy = (i: number) => LIN[i]! + 205;

  const fundo = p.transparent
    ? "transparent"
    : `radial-gradient(64% 70% at 50% 50%, rgba(255,194,75,${p.brilhoFundo}), rgba(77,208,225,${(
        p.brilhoFundo * 0.5
      ).toFixed(3)}) 44%, #131A24 72%, ${KIN.bg} 96%), ${KIN.bg}`;

  return (
    <AbsoluteFill style={{ background: fundo }}>
      <AbsoluteFill style={{ transform: `translate(${pico.shakeX}px, ${pico.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <GlowDefs id="moldaGlow" std={4.0} />
            <GlowDefs id="moldaGlowS" std={2.2} />
          </defs>

          <g transform={transfPose}>
            <g transform={respT}>
              <line
                x1={CS.trilho.x0}
                x2={CS.trilho.x1}
                y1={CS.trilho.y}
                y2={CS.trilho.y}
                stroke={KIN.gold}
                strokeWidth={sw * 3.4}
                strokeLinecap="round"
                opacity={0.16}
              />
              <line
                x1={CS.trilho.x0}
                x2={CS.trilho.x1}
                y1={CS.trilho.y}
                y2={CS.trilho.y}
                stroke={KIN.gold}
                strokeWidth={sw * 1.25}
                strokeLinecap="round"
              />
              <path
                d={dBus}
                fill="none"
                stroke={KIN.cyan}
                strokeWidth={sw * 2.6}
                opacity={brilhoBus * 0.16}
                strokeLinecap="round"
              />
              <path
                d={dBus}
                fill="none"
                stroke={KIN.cyan}
                strokeWidth={sw * 0.85}
                opacity={brilhoBus}
                strokeLinecap="round"
              />
              {pulsos.map((u, i) => (
                <circle
                  key={i}
                  cx={CS.bus.x + busDx(estados, p.desvioBus, busY(u))}
                  cy={busY(u)}
                  r={sw * 1.7}
                  fill={KIN.cyan}
                  filter="url(#moldaGlow)"
                />
              ))}
            </g>
          </g>

          <Chassi
            pose={pose}
            estados={estados}
            nasce={1}
            paredes={1}
            trilhoOn={0}
            busOn={0}
            pulse={pulseTotal}
            respiroOn
            telaPx={p.telaPx}
            glowId="moldaGlow"
          />

          {[0, 1, 2, 3].map((i) => {
            const v = voo(i, frame);
            const assentou = v.t >= 0.999;
            return (
              <g key={i}>
                <Avatar
                  x={COL[i]!}
                  y={LIN[i]!}
                  tam={p.avatarTam}
                  estado="acesa"
                  dono="humano"
                  t={1}
                  respiro={(frame / fps) * 0.6 + i * 0.25}
                  op={0.86}
                />
                {v.voando
                  ? [0.055, 0.11].map((d, k) => {
                      const g = voo(i, frame - d * fps);
                      return (
                        <Chave
                          key={k}
                          x={g.x}
                          y={g.y}
                          ang={g.ang}
                          L={p.chaveL}
                          dentes={DENTES[i]!}
                          op={0.3 - k * 0.14}
                        />
                      );
                    })
                  : null}
                <Chave
                  x={v.x}
                  y={v.y}
                  ang={v.ang}
                  L={p.chaveL * (assentou ? 0.82 : 1)}
                  dentes={DENTES[i]!}
                  op={1}
                  filtro={assentou ? "url(#moldaGlowS)" : undefined}
                />
              </g>
            );
          })}

          {[0, 1, 2, 3].map((i) => {
            const s = silhueta(i);
            if (s.op <= 0.01) return null;
            const cx = silCx(i);
            const cy = silCy(i);
            const k = sucSil;
            const esc = (0.62 + 0.38 * s.nasce) * (1 - 0.88 * k);
            const tx = cx + (960 - cx) * k;
            const ty = cy + (540 - cy) * k;
            const miniPose = emZona({ x: cx - 122, y: cy - 76, w: 244, h: 152 }, -90, 8);
            const est = estadosDe(i + 1, n);
            return (
              <g
                key={i}
                transform={`translate(${tx} ${ty}) scale(${esc}) translate(${-cx} ${-cy})`}
                opacity={s.op * p.opSilhueta}
              >
                <path
                  d={busPath(est, p.desvioBus)}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={swDaPose(miniPose, 2.2) * 0.85}
                  opacity={0.8}
                  transform={`translate(${miniPose.cx} ${miniPose.cy}) rotate(${miniPose.rot}) scale(${miniPose.escala}) translate(${-CS.w / 2} ${-CS.h / 2})`}
                />
                <Chassi
                  pose={miniPose}
                  estados={est}
                  nasce={1}
                  paredes={1}
                  trilhoOn={1}
                  busOn={0}
                  pulse={0}
                  respiroOn={false}
                  telaPx={2.2}
                  glowId="moldaGlowS"
                />
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>

      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <Flash opacity={pico.flash * 0.7 + flashExtra} color={KIN.gold} at="50% 50%" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
