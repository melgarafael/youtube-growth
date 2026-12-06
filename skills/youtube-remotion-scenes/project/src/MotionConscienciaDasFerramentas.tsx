import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import {
  CS,
  Chassi,
  EstadoBaia,
  POSE_CENTRO,
  baiasEm,
  centroBaia,
  paraTela,
  respiro,
  swDaPose,
  transf,
} from "./chassiSoVendas";
import { Glifo } from "./glifosV2";

export const motionConscienciaDasFerramentasSchema = z.object({
  durF: z.number().default(186),

  impactFrame: z.number().default(171),

  transparent: z.boolean().default(true),

  entradaF: z.number().default(8),

  serialFrame: z.number().default(12),

  slotF: z.number().default(13.5),

  noFrame: z.number().default(52),

  noViagemF: z.number().default(20),

  consFrame: z.number().default(103),

  varreduraF: z.number().default(33),

  todasFrame: z.number().default(136),

  viradaFrame: z.number().default(142),

  utilFrame: z.number().default(161),

  sucFrame: z.number().default(178),
  nBaias: z.number().default(6),

  glifos: z.array(z.string()).default(["card", "whatsapp", "anel", "gradedias", "bloco", "peneira"]),
  shakePx: z.number().default(8),

  campoRx: z.number().default(600),
  campoRy: z.number().default(420),
});
export const motionConscienciaDasFerramentasDefaults =
  motionConscienciaDasFerramentasSchema.parse({});
export type ConscienciaProps = z.infer<typeof motionConscienciaDasFerramentasSchema>;

const NODE = { x: 960, y: 540 };
const LOCK_Y = 132;
const LOCK_GAP = 156;

const oscila = (dt: number, amp: number, per: number, k: number) =>
  dt <= 0 ? 0 : amp * Math.exp(-dt / k) * Math.sin((2 * Math.PI * dt) / per);

export const MotionConscienciaDasFerramentas: React.FC<ConscienciaProps> = ({
  durF,
  impactFrame,
  entradaF,
  serialFrame,
  slotF,
  noFrame,
  noViagemF,
  consFrame,
  varreduraF,
  todasFrame,
  viradaFrame,
  utilFrame,
  sucFrame,
  nBaias,
  glifos,
  shakePx,
  campoRx,
  campoRy,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.max(1, Math.round(nBaias));
  const imp = useImpact(frame, fps, impactFrame, { shake: shakePx, pulse: 0.1, flashDur: 10 });

  const ent = interpolate(frame, [0, entradaF], [0, 1], { ...clamp, easing: SNAP });
  const pose = {
    ...POSE_CENTRO,
    cy: POSE_CENTRO.cy + (1 - ent) * 74,
    escala: POSE_CENTRO.escala * (0.94 + 0.06 * ent),
  };
  const sw = swDaPose(POSE_CENTRO);
  const resp = respiro(frame, fps, 0.02, true) * (1 + imp.pulse);

  const baias = baiasEm(n);
  const ancora = baias.map((_, i) => paraTela(POSE_CENTRO, { x: 130, y: centroBaia(i, n).y }));
  const trava = baias.map((_, i) => ({ x: 960 + (i - (n - 1) / 2) * LOCK_GAP, y: LOCK_Y }));
  const tBaia = (i: number) =>
    (centroBaia(i, n).y - CS.bus.y0) / (CS.bus.y1 - CS.bus.y0);

  const serialVivo = frame >= serialFrame && frame < viradaFrame + 2;
  const slot = Math.floor((frame - serialFrame) / slotF);
  const iAtual = ((slot % n) + n) % n;
  const iPrev = slot <= 0 ? -1 : (((slot - 1) % n) + n) % n;
  const dentro = frame - serialFrame - slot * slotF;
  const mov = interpolate(dentro, [0, 4], [0, 1], { ...clamp, easing: SUCK });
  const morre = interpolate(frame, [viradaFrame, viradaFrame + 2], [1, 0], clamp);
  const pulsoT = (iPrev < 0 ? 0 : tBaia(iPrev)) * (1 - mov) + tBaia(iAtual) * mov;

  const batida = interpolate(dentro, [1, 6], [0, 1], clamp);

  const paralelo = interpolate(frame, [viradaFrame, viradaFrame + 6], [0, 1], {
    ...clamp,
    easing: SNAP,
  });
  const acende = baias.map((_, i) => {
    if (frame < serialFrame) return 0.5;
    let v: number;
    if (i === iAtual) v = interpolate(dentro, [0, 4], [0.35, 1], { ...clamp, easing: SNAP });
    else if (i === iPrev) v = interpolate(dentro, [0, 4], [1, 0.35], clamp);
    else v = 0.35;
    return Math.min(1, v + paralelo * (1 - v));
  });

  const viagem = interpolate(frame, [noFrame, noFrame + noViagemF], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const pousou = frame - (noFrame + noViagemF);
  const noX = -60 + (NODE.x + 60) * viagem + oscila(pousou, 6, 7, 5);
  const noR0 = 18 + 46 * viagem;
  const incha = interpolate(frame, [utilFrame, impactFrame], [0, 0.08], { ...clamp, easing: SUCK });
  const noR = noR0 * (1 + incha + imp.pulse * 0.6);
  const noOp = interpolate(frame, [noFrame - 4, noFrame + 2], [0, 1], clamp);
  const linhaOp = interpolate(frame, [noFrame - 6, noFrame - 2, noFrame + noViagemF + 6, noFrame + noViagemF + 20], [0, 0.55, 0.55, 0], clamp);

  const varr = interpolate(frame, [consFrame, consFrame + varreduraF], [0, 1], clamp);
  const th = ((180 + 360 * varr) * Math.PI) / 180;
  const rNoAngulo = (a: number) =>
    1 / Math.sqrt((Math.cos(a) / campoRx) ** 2 + (Math.sin(a) / campoRy) ** 2);

  const hEl = ((campoRx - campoRy) / (campoRx + campoRy)) ** 2;
  const perim =
    Math.PI * (campoRx + campoRy) * (1 + (3 * hEl) / (10 + Math.sqrt(4 - 3 * hEl)));
  const pontaR = rNoAngulo(th);
  const ponta = { x: NODE.x + Math.cos(th) * pontaR, y: NODE.y + Math.sin(th) * pontaR };
  const campoOp =
    interpolate(frame, [consFrame - 2, consFrame + 4], [0, 1], clamp) *
    interpolate(frame, [todasFrame, todasFrame + 10], [1, 0], clamp);

  const frameAnel = (i: number) => {
    const c = Math.max(-1, Math.min(1, (ancora[i]!.x - NODE.x) / campoRx));
    const ang = 360 - (Math.acos(c) * 180) / Math.PI;
    return consFrame + ((ang - 180) / 360) * varreduraF;
  };
  const anel = baias.map((_, i) => interpolate(frame, [frameAnel(i), frameAnel(i) + 5], [0, 1], clamp));
  const fechou = interpolate(frame, [todasFrame, todasFrame + 4, todasFrame + 14], [0, 1, 0], clamp);

  const sobe = interpolate(frame, [utilFrame, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const dtImp = frame - impactFrame;
  const peca = baias.map((_, i) => {
    const a = ancora[i]!;
    const t = trava[i]!;
    const arco = Math.sin(Math.PI * sobe) * -46;
    return {
      x: a.x + (t.x - a.x) * sobe,
      y: a.y + (t.y - a.y) * sobe + arco + oscila(dtImp, 13, 9, 7),
    };
  });
  const feixe = interpolate(frame, [viradaFrame, viradaFrame + 3], [0, 1], { ...clamp, easing: SNAP });

  const suc = interpolate(frame, [sucFrame, durF], [1, 0.9], { ...clamp, easing: SUCK });

  const est: EstadoBaia[] = baias.map(() => "acesa");
  const vazio = baias.map(() => "");

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <AbsoluteFill
        style={{
          transform: `translate(${imp.shakeX}px, ${imp.shakeY}px) scale(${suc})`,
          transformOrigin: "50% 50%",
        }}
      >
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <defs>
            <GlowDefs id="ccfGlow" std={3.4} />
            <GlowDefs id="ccfGlowSoft" std={7} />
          </defs>

          {ent < 1
            ? [1, 2].map((k) => (
                <g key={k} opacity={0.16 * (1 - ent)}>
                  <Chassi
                    pose={{ ...pose, cy: pose.cy + k * 16 * (1 - ent), escala: pose.escala * (1 - k * 0.008) }}
                    estados={est}
                    acende={acende}
                    glifos={vazio}
                    pulsos={[]}
                  />
                </g>
              ))
            : null}

          {linhaOp > 0.01 ? (
            <line
              x1={0}
              x2={NODE.x}
              y1={NODE.y}
              y2={NODE.y}
              stroke={KIN.cyan}
              strokeWidth={3}
              opacity={linhaOp}
            />
          ) : null}

          <Chassi
            pose={pose}
            estados={est}
            acende={acende}
            glifos={vazio}
            nasce={1}
            paredes={1}
            trilhoOn={1}
            busOn={1}
            pulsos={serialVivo && morre > 0.02 ? [pulsoT] : []}
            pulse={imp.pulse}
          />

          <g transform={transf(pose)}>
            <g
              transform={`translate(${CS.w / 2} ${CS.h / 2}) scale(${resp}) translate(${-CS.w / 2} ${-CS.h / 2})`}
            >
              {baias.map((b, i) =>
                anel[i]! <= 0.01 ? null : (
                  <rect
                    key={i}
                    x={b.x - 5}
                    y={b.y - 4}
                    width={b.w + 10}
                    height={b.h + 8}
                    rx={3}
                    fill="none"
                    stroke={KIN.cyan}
                    strokeWidth={sw * 0.75 * (1 + 0.5 * fechou)}
                    opacity={(0.55 + 0.45 * fechou) * anel[i]!}
                  />
                ),
              )}
            </g>
          </g>

          {campoOp > 0.01 ? (
            <g opacity={campoOp}>
              <ellipse
                cx={NODE.x}
                cy={NODE.y}
                rx={campoRx}
                ry={campoRy}
                fill="none"
                stroke={KIN.cyan}
                strokeWidth={2.2}
                opacity={0.5 + 0.5 * fechou}
                strokeDasharray={`${Math.max(0.001, varr) * perim} ${perim}`}
                strokeDashoffset={-perim / 2}
                filter="url(#ccfGlowSoft)"
              />
              {varr > 0 && varr < 1 ? (
                <>
                  {[0, 1, 2, 3].map((k) => {
                    const a = th - (k * 9 * Math.PI) / 180;
                    const r = rNoAngulo(a);
                    return (
                      <line
                        key={k}
                        x1={NODE.x}
                        y1={NODE.y}
                        x2={NODE.x + Math.cos(a) * r}
                        y2={NODE.y + Math.sin(a) * r}
                        stroke={KIN.cyan}
                        strokeWidth={2.4}
                        opacity={0.34 * (1 - k / 4)}
                      />
                    );
                  })}
                  <circle cx={ponta.x} cy={ponta.y} r={7} fill={KIN.cyan} filter="url(#ccfGlow)" />
                </>
              ) : null}
            </g>
          ) : null}

          {feixe > 0.01
            ? peca.map((p, i) => (
                <line
                  key={i}
                  x1={NODE.x}
                  y1={NODE.y}
                  x2={NODE.x + (p.x - NODE.x) * feixe}
                  y2={NODE.y + (p.y - NODE.y) * feixe}
                  stroke={KIN.gold}
                  strokeWidth={2.6}
                  opacity={0.62}
                  filter="url(#ccfGlow)"
                />
              ))
            : null}

          {serialVivo && morre > 0.02 && batida > 0 && batida < 1 && ancora[iAtual] ? (
            <circle
              cx={ancora[iAtual]!.x}
              cy={NODE.y}
              r={18 + batida * 74}
              fill="none"
              stroke={KIN.gold}
              strokeWidth={3}
              opacity={(1 - batida) * 0.7 * morre}
            />
          ) : null}

          {peca.map((p, i) => {
            const vivo = 0.26 + 0.74 * Math.max(0, (acende[i]! - 0.35) / 0.65);
            return (
              <Glifo
                key={i}
                nome={glifos[i] ?? ""}
                cor={KIN.gold}
                tam={78 + 8 * sobe + 40 * imp.pulse}
                x={p.x}
                y={p.y}
                peso={2.1}
                opacidade={vivo}
                filtro="url(#ccfGlow)"
              />
            );
          })}

          {noOp > 0.01 ? (
            <g opacity={noOp}>
              {viagem < 1
                ? [1, 2, 3].map((k) => (
                    <circle
                      key={k}
                      cx={noX - k * 34 * (1 - viagem) - k * 8}
                      cy={NODE.y}
                      r={noR0 * (1 - k * 0.1)}
                      fill="none"
                      stroke={KIN.cyan}
                      strokeWidth={2}
                      opacity={0.3 / k}
                    />
                  ))
                : null}
              <circle cx={noX} cy={NODE.y} r={noR * 0.42} fill={KIN.cyan} opacity={0.16} />
              <circle
                cx={noX}
                cy={NODE.y}
                r={noR}
                fill="none"
                stroke={KIN.cyan}
                strokeWidth={3.4}
                filter="url(#ccfGlow)"
              />
              <circle cx={noX} cy={NODE.y} r={7} fill={KIN.cyan} filter="url(#ccfGlow)" />
            </g>
          ) : null}
        </svg>
        {dtImp >= 0 && dtImp < 40 ? (
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[KIN.gold, KIN.cyan]}
            count={16}
            spread={210}
          />
        ) : null}
      </AbsoluteFill>
      <Flash opacity={imp.flash} color="#FFFFFF" at="50% 50%" />
    </AbsoluteFill>
  );
};

