import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, SNAP, OUT, clamp, useImpact, GlowDefs } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  CS,
  Chassi,
  BaiaPeca,
  baiasEm,
  paraTela,
  swDaPose,
  respiro,
  mover,
  transf,
  POSE_BERCO,
  Etiqueta,
  type EstadoBaia,
} from "./chassiSoVendas";

export const motionChassiSeNomeiaSchema = z.object({
  durF: z.number().default(278),
  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  x: z.number().default(1600),
  y: z.number().default(16),
  w: z.number().default(300),
  h: z.number().default(376),
  scrimOp: z.number().default(0.88),
  fadeOutF: z.number().default(0),
  rotulo: z.string().default(""),
});

export const motionChassiSeNomeiaDefaults = {
  durF: 278,
  impactFrame: 12,
  transparent: true,
  x: 1600,
  y: 16,
  w: 300,
  h: 376,
  scrimOp: 0.88,
  fadeOutF: 0,
  rotulo: "",
};

const F_PAREDES = 0;

const F_BUS = 23;
const F_RUN = 35;
const F_CRM = 40;
const F_FIO = 58;
const F_ZAP = 68;
const F_API = 82;
const F_OFICIAL = 89;
const F_CRUA = 111;
const F_FOLLOW = 139;
const F_AUTO = 148;
const F_AGENDA1 = 179;
const F_CALL = 188;
const F_AGENDA2 = 206;
const F_CONSULTA = 215;
const F_AGENDA3 = 233;
const F_PROC = 240;
const F_TRAVA = 252;

const N = 5;
const BAIAS = baiasEm(N);

const Anel: React.FC<{ cx: number; cy: number; t: number; cor: string; r0: number; r1: number }> = ({
  cx,
  cy,
  t,
  cor,
  r0,
  r1,
}) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r0 + (r1 - r0) * t}
      fill="none"
      stroke={cor}
      strokeWidth={2.4 * (1 - t) + 0.6}
      opacity={0.85 * (1 - t)}
    />
  );
};

export const MotionChassiSeNomeia: React.FC<
  z.infer<typeof motionChassiSeNomeiaSchema>
> = ({ durF, impactFrame, x, y, w, h, scrimOp, fadeOutF, rotulo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.6, flashDur: 7, pulse: 0.1 });

  const fade = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1;

  const pose = mover(POSE_BERCO, x + 12 + CS.w / 2, y + 24 + CS.h / 2);
  const sw = swDaPose(pose);
  const P = (lx: number, ly: number) => paraTela(pose, { x: lx, y: ly });

  const resp = respiro(frame, fps, 0.02, frame >= F_TRAVA - 6) * (1 + imp.pulse);
  const vivo = `translate(${CS.w / 2} ${CS.h / 2}) scale(${resp}) translate(${-CS.w / 2} ${-CS.h / 2})`;
  const vivoTela = `translate(${pose.cx} ${pose.cy}) scale(${resp}) translate(${-pose.cx} ${-pose.cy})`;

  const paredes = interpolate(frame, [F_PAREDES, impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const busOn = interpolate(frame, [F_BUS, F_BUS + 12], [0, 1], { ...clamp, easing: SUCK });

  const acesa = (f0: number) => interpolate(frame, [f0, f0 + 5], [0, 1], { ...clamp, easing: SUCK });

  const acende1 = acesa(F_ZAP) * (1 - interpolate(frame, [F_API, F_API + 4], [0, 1], clamp));

  const estados: EstadoBaia[] = [
    frame >= F_CRM ? "acesa" : "vazia",
    frame >= F_ZAP ? "acesa" : "vazia",
    frame >= F_FOLLOW ? "acesa" : "vazia",
    frame >= F_AGENDA1 ? "acesa" : "vazia",
    "vazia",
  ];
  const acende = [acesa(F_CRM), acende1, acesa(F_FOLLOW), acesa(F_AGENDA1), 0];
  const glifos = ["card", "whatsapp", "anel", "", ""];

  const yBus = (ly: number) => (ly - CS.bus.y0) / (CS.bus.y1 - CS.bus.y0);
  const pulsos: number[] = [];
  if (frame >= F_RUN && frame <= F_RUN + 14)
    pulsos.push(interpolate(frame, [F_RUN, F_RUN + 14], [0, 1], clamp));
  if (frame >= F_CRM - 6 && frame <= F_CRM)
    pulsos.push(
      interpolate(frame, [F_CRM - 6, F_CRM], [0, yBus(BAIAS[0]!.y + BAIAS[0]!.h / 2)], {
        ...clamp,
        easing: SUCK,
      }),
    );

  const b1 = BAIAS[1]!;
  const parte = interpolate(frame, [F_API, F_API + 4], [0, 1], { ...clamp, easing: SNAP });
  const insetX = 5;
  const trilhaH = (b1.h - 4) / 2 - 2;
  const trTopo = { x: b1.x + insetX, y: b1.y + 3, w: b1.w - 2 * insetX, h: trilhaH };
  const trBaixo = { x: b1.x + insetX, y: b1.y + b1.h - 3 - trilhaH, w: b1.w - 2 * insetX, h: trilhaH };
  const acTopo = interpolate(frame, [F_OFICIAL, F_OFICIAL + 5], [0, 1], { ...clamp, easing: SUCK });
  const acBaixo = interpolate(frame, [F_CRUA, F_CRUA + 5], [0, 1], { ...clamp, easing: SUCK });
  const travaVerde = interpolate(frame - (F_OFICIAL + 5), [0, 1, 3], [0, 0.9, 0], clamp);

  const pFio = P(CS.w, b1.y + b1.h / 2);

  const bolha = { x0: x + 212, y0: y + 44, x1: x + 288, y1: y + 109 };
  const alvo = { x: bolha.x0 + 8, y: bolha.y1 + 6 };
  const tFio = interpolate(frame, [F_FIO, F_ZAP], [0, 1], { ...clamp, easing: SUCK });
  const procura = frame < F_ZAP ? Math.sin((frame - F_FIO) * 0.9) * 7 * (1 - tFio) : 0;
  const fioTip = {
    x: pFio.x + (alvo.x - pFio.x) * tFio,
    y: pFio.y + (alvo.y - pFio.y) * tFio + procura,
  };
  const opFio = interpolate(frame, [F_FIO, F_FIO + 4], [0, 1], clamp);

  const nBolha = interpolate(frame, [F_ZAP, F_ZAP + 7], [0, 1], { ...clamp, easing: SNAP });
  const opBolha = nBolha * interpolate(frame, [F_FOLLOW - 9, F_FOLLOW + 6], [1, 0.55], clamp);

  const b2 = BAIAS[2]!;
  const pArco = P(CS.w, b2.y + b2.h / 2);
  const arcos = [30, 45, 60].map((r, i) => {
    const f0 = i === 0 ? F_FOLLOW : F_AUTO + i * 3;
    return { r, t: interpolate(frame, [f0, f0 + 8], [0, 1], { ...clamp, easing: SUCK }) };
  });
  const arcoD = (r: number) =>
    `M${pArco.x} ${pArco.y - r} A ${r} ${r} 0 0 1 ${pArco.x} ${pArco.y + r}`;

  const tPulsoArco =
    frame < F_AUTO
      ? interpolate(frame, [F_FOLLOW, F_AUTO], [0, 1], clamp)
      : ((frame - F_AUTO) % 9) / 9;
  const pontoArco = (r: number, t: number) => {
    const a = Math.PI * (t - 0.5);
    return { x: pArco.x + Math.cos(a) * r, y: pArco.y + Math.sin(a) * r };
  };

  const b3 = BAIAS[3]!;
  const g0 = P(b3.x + 6, b3.y + 4);
  const gW = b3.w - 12 - 26;
  const gH = b3.h - 8;
  const cw = gW / 3;
  const ch = gH / 4;
  const tGrade = interpolate(frame, [F_AGENDA1, F_AGENDA1 + 11], [0, 1], { ...clamp, easing: SUCK });
  const slots = [F_CALL, F_CONSULTA, F_PROC].map((f0, i) => ({
    linhas: i + 1,
    t: interpolate(frame, [f0, f0 + 3], [0, 1], { ...clamp, easing: OUT }),
  }));

  const ricoGrade = interpolate(frame, [F_PROC, F_PROC + 2, F_PROC + 6], [0, 1, 0], clamp);

  const pulsaBaia = (f0: number) => (frame < f0 ? 0 : interpolate(frame - f0, [0, 6], [1, 0], clamp));
  const glowAgenda = Math.max(pulsaBaia(F_AGENDA2) * 0.55, pulsaBaia(F_AGENDA3) * 0.85);
  const cBaia3 = P(b3.x + b3.w / 2, b3.y + b3.h / 2);
  const cBaia0 = P(BAIAS[0]!.x + BAIAS[0]!.w / 2, BAIAS[0]!.y + BAIAS[0]!.h / 2);

  const flashCrm = frame >= F_CRM && frame <= F_CRM + 1 ? 0.85 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          overflow: "hidden",
        }}
      >
        <ScrimBox x={0} y={0} w={w} h={h} fadeL={90} fadeR={24} fadeT={24} fadeB={70} op={scrimOp * fade} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(46% 34% at 36% 26%, #FFFFFF, transparent 70%)",
            opacity: imp.flash * 0.55 * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
        <svg
          width={w}
          height={h}
          viewBox={`${x} ${y} ${w} ${h}`}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <defs>
            <GlowDefs id="csnGlow" std={2.8} />
            <clipPath id="csnClipGrade">
              <rect x={g0.x - 2} y={g0.y - 2} width={gW + 4} height={gH + 4} />
            </clipPath>
          </defs>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} opacity={fade}>
            <Chassi
              pose={pose}
              estados={estados}
              acende={acende}
              glifos={glifos}
              nasce={1}
              paredes={paredes}
              trilhoOn={1}
              busOn={busOn}
              pulsos={pulsos}
              pulse={imp.pulse}
              respiroOn={frame >= F_TRAVA - 6}
              glowId="csnGlow"
            />

            {flashCrm > 0 ? (
              <circle cx={cBaia0.x} cy={cBaia0.y} r={13} fill="#FFFFFF" opacity={flashCrm} filter="url(#csnGlow)" />
            ) : null}
            <Anel
              cx={cBaia0.x}
              cy={cBaia0.y}
              t={interpolate(frame, [F_CRM, F_CRM + 4], [0, 1], clamp)}
              cor={KIN.gold}
              r0={10}
              r1={34}
            />

            {parte > 0.02 ? (
              <g transform={transf(pose)}>
                <g transform={vivo}>
                  <line
                    x1={b1.x + 2}
                    x2={b1.x + 2 + (b1.w - 4) * parte}
                    y1={b1.y + b1.h / 2}
                    y2={b1.y + b1.h / 2}
                    stroke={KIN.gold}
                    strokeWidth={sw * 0.8}
                    opacity={0.55}
                  />
                  {acTopo > 0.01 ? (
                    <BaiaPeca baia={trTopo} estado="selada" acende={acTopo} sw={sw * 0.85} glowId="csnGlow" />
                  ) : null}
                  {acBaixo > 0.01 ? (
                    <BaiaPeca baia={trBaixo} estado="crua" acende={acBaixo} sw={sw * 0.85} glowId="csnGlow" />
                  ) : null}
                  {travaVerde > 0.02 ? (
                    <rect x={trTopo.x} y={trTopo.y} width={trTopo.w} height={trTopo.h} fill={KIN.green} opacity={0.4 * travaVerde} />
                  ) : null}
                </g>
              </g>
            ) : null}

            {opFio > 0.01 ? (
              <>
                <path
                  d={`M${pFio.x} ${pFio.y} Q ${(pFio.x + fioTip.x) / 2} ${pFio.y - 14 + procura} ${fioTip.x} ${fioTip.y}`}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={2.6}
                  opacity={opFio}
                  filter="url(#csnGlow)"
                />
                <circle cx={fioTip.x} cy={fioTip.y} r={3.4} fill={KIN.cyan} opacity={opFio} filter="url(#csnGlow)" />
              </>
            ) : null}
            {nBolha > 0.01 ? (
              <g
                opacity={opBolha}
                transform={`translate(${(bolha.x0 + bolha.x1) / 2} ${(bolha.y0 + bolha.y1) / 2}) scale(${0.7 + 0.3 * nBolha}) translate(${-(bolha.x0 + bolha.x1) / 2} ${-(bolha.y0 + bolha.y1) / 2})`}
              >
                <path
                  d={
                    `M${bolha.x0 + 10} ${bolha.y0}H${bolha.x1 - 10}A10 10 0 0 1 ${bolha.x1} ${bolha.y0 + 10}` +
                    `V${bolha.y1 - 10}A10 10 0 0 1 ${bolha.x1 - 10} ${bolha.y1}H${bolha.x0 + 26}` +
                    `L${bolha.x0 + 6} ${bolha.y1 + 13}L${bolha.x0 + 14} ${bolha.y1}H${bolha.x0 + 10}` +
                    `A10 10 0 0 1 ${bolha.x0} ${bolha.y1 - 10}V${bolha.y0 + 10}A10 10 0 0 1 ${bolha.x0 + 10} ${bolha.y0}Z`
                  }
                  fill="rgba(11,13,18,0.86)"
                  stroke={KIN.cyan}
                  strokeWidth={2.8}
                  strokeLinejoin="round"
                />
                <line x1={bolha.x0 + 14} y1={bolha.y0 + 22} x2={bolha.x1 - 16} y2={bolha.y0 + 22} stroke={KIN.cyan} strokeWidth={2.4} opacity={0.62} />
                <line x1={bolha.x0 + 14} y1={bolha.y0 + 36} x2={bolha.x1 - 30} y2={bolha.y0 + 36} stroke={KIN.cyan} strokeWidth={2.4} opacity={0.42} />
              </g>
            ) : null}

            {arcos.map((a, i) =>
              a.t <= 0.01 ? null : (
                <path
                  key={i}
                  d={arcoD(a.r * a.t + 6 * (1 - a.t))}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={2.2}
                  opacity={(i === 0 ? 0.95 : 0.62) * a.t}
                  strokeLinecap="round"
                />
              ),
            )}
            {arcos[0]!.t > 0.9
              ? [0, 1, 2].map((i) => {
                  const t = frame < F_AUTO && i > 0 ? -1 : (tPulsoArco + i * 0.12) % 1;
                  if (t < 0 || arcos[i]!.t < 0.9) return null;
                  const p = pontoArco(arcos[i]!.r, t);
                  return (
                    <circle key={i} cx={p.x} cy={p.y} r={3.6} fill={KIN.cyan} filter="url(#csnGlow)" opacity={0.95} />
                  );
                })
              : null}

            {tGrade > 0.02 ? (
              <g
                opacity={tGrade}
                transform={`${vivoTela} translate(${cBaia3.x} ${cBaia3.y}) scale(${1 + 0.07 * ricoGrade}) translate(${-cBaia3.x} ${-cBaia3.y})`}
                clipPath="url(#csnClipGrade)"
              >
                {slots.map((s, i) =>
                  s.t <= 0.01 ? null : (
                    <rect
                      key={i}
                      x={g0.x + i * cw + 1.5}
                      y={g0.y + gH - ch * s.linhas * s.t}
                      width={cw - 3}
                      height={ch * s.linhas * s.t}
                      fill={KIN.gold}
                      opacity={0.72}
                    />
                  ),
                )}
                <g stroke={KIN.gold} strokeWidth={1.5} opacity={0.85}>
                  {[0, 1, 2, 3].map((c) => (
                    <line key={`c${c}`} x1={g0.x + c * cw} x2={g0.x + c * cw} y1={g0.y + gH * (1 - tGrade)} y2={g0.y + gH} />
                  ))}
                  {[0, 1, 2, 3, 4].map((r) => (
                    <line key={`r${r}`} x1={g0.x} x2={g0.x + gW} y1={g0.y + r * ch} y2={g0.y + r * ch} opacity={g0.y + r * ch >= g0.y + gH * (1 - tGrade) ? 1 : 0} />
                  ))}
                </g>
              </g>
            ) : null}
            {glowAgenda > 0.01 ? (
              <g transform={vivoTela}>
                <rect
                  x={P(b3.x, 0).x}
                  y={P(0, b3.y).y}
                  width={b3.w}
                  height={b3.h}
                  fill={KIN.gold}
                  opacity={0.22 * glowAgenda}
                />
                <Anel cx={cBaia3.x} cy={cBaia3.y} t={1 - glowAgenda} cor={KIN.gold} r0={14} r1={40} />
              </g>
            ) : null}
          </g>
          <Etiqueta texto={rotulo} x={x + w / 2} y={y + h - 14} corpo={30} op={fade} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
