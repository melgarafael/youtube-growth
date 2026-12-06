import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Tr } from "./kitEnxameLoja";
import { Avatar, GEO } from "./avatarHumanoXIa";
import {
  CS,
  Chassi,
  baiasEm,
  EstadoBaia,
  Pose,
  centroBaia,
  emZona,
  paraTela,
} from "./chassiSoVendas";

export const trintaECincoQueConstroemSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  transparent: z.boolean(),
  fadeInF: z.number(),
  fadeOutF: z.number(),

  scrimOp: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  fadeL: z.number(), fadeR: z.number(), fadeT: z.number(), fadeB: z.number(),

  scrimY0: z.number(),

  poseX: z.number(), poseY: z.number(), poseW: z.number(), poseH: z.number(),
  nBaias: z.number(),

  rodaCx: z.number(), rodaCy: z.number(), rodaRx: z.number(), rodaRy: z.number(),
  anguloInicio: z.number(), anguloArco: z.number(),
  nNos: z.number(),

  nPrimeiraLeva: z.number(),
  avatarTam: z.number(),

  staggerF: z.number(),

  fLeva1: z.number(), fPulso: z.number(), fLeva2: z.number(), fEu: z.number(), fInverte: z.number(),
  telaPxBase: z.number(), telaPxCheio: z.number(),
  corNo: z.string(), corPulso: z.string(),
});
export type TrintaECincoQueConstroemProps = z.infer<typeof trintaECincoQueConstroemSchema>;

export const trintaECincoQueConstroemDefaults: TrintaECincoQueConstroemProps = {
  durF: 118,
  impactFrame: 101,
  transparent: true,
  fadeInF: 6,
  fadeOutF: 8,
  scrimOp: 0.55,
  zonaX: 1570, zonaY: 100, zonaW: 350, zonaH: 524,
  fadeL: 100, fadeR: 0, fadeT: 68, fadeB: 120,
  scrimY0: 390,
  poseX: 1580, poseY: 360, poseW: 320, poseH: 250,
  nBaias: 6,
  rodaCx: 1740, rodaCy: 258, rodaRx: 145, rodaRy: 118,
  anguloInicio: 105, anguloArco: 330,
  nNos: 19,
  nPrimeiraLeva: 12,
  avatarTam: 36,
  staggerF: 0.8,
  fLeva1: 12, fPulso: 22, fLeva2: 29, fEu: 40, fInverte: 73,
  telaPxBase: 2.6, telaPxCheio: 3.0,
  corNo: KIN.gold, corPulso: KIN.cyan,
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const R = (g: number) => (g * Math.PI) / 180;
const prog = (frame: number, at: number, dur: number, easing?: (t: number) => number) =>
  interpolate(frame - at, [0, Math.max(1, dur)], [0, 1], easing ? { ...clamp, easing } : clamp);

const bez = (p0: number[], c: number[], p1: number[], t: number) => {
  const u = 1 - t;
  return [
    u * u * p0[0]! + 2 * u * t * c[0]! + t * t * p1[0]!,
    u * u * p0[1]! + 2 * u * t * c[1]! + t * t * p1[1]!,
  ] as [number, number];
};

export const MotionTrintaECincoQueConstroem: React.FC<TrintaECincoQueConstroemProps> = ({
  durF, impactFrame, transparent, fadeInF, fadeOutF, scrimOp,
  zonaX, zonaY, zonaW, zonaH, fadeL, fadeR, fadeT, fadeB, scrimY0,
  poseX, poseY, poseW, poseH, nBaias,
  rodaCx, rodaCy, rodaRx, rodaRy, anguloInicio, anguloArco,
  nNos, nPrimeiraLeva, avatarTam, staggerF,
  fLeva1, fPulso, fLeva2, fEu, fInverte,
  telaPxBase, telaPxCheio, corNo, corPulso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imp = useImpact(frame, fps, impactFrame, { shake: 2.0, pulse: 0.012, flashDur: 9 });
  const entra = fadeInF > 0 ? c01(interpolate(frame, [0, fadeInF], [0, 1], clamp)) : 1;
  const sai = fadeOutF > 0 ? c01(interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp)) : 1;
  const fade = entra * sai;

  const engorda = prog(frame, fPulso, 8, SUCK);
  const poseBase: Pose = emZona({ x: poseX, y: poseY, w: poseW, h: poseH }, -90);
  const pose: Pose = { ...poseBase, escala: poseBase.escala * (1 + 0.06 * engorda) };
  const telaPx = telaPxBase + (telaPxCheio - telaPxBase) * engorda;
  const estados: EstadoBaia[] = Array.from({ length: nBaias }, () => "acesa" as EstadoBaia);

  const transfPose = `translate(${pose.cx} ${pose.cy}) rotate(${pose.rot}) scale(${pose.escala}) translate(${-CS.w / 2} ${-CS.h / 2})`;
  const matéria = 0.40 + 0.15 * engorda;

  const ancoras = Array.from({ length: nBaias }, (_, i) =>
    paraTela(pose, { x: CS.bus.x, y: centroBaia(i, nBaias).y }),
  );

  const AMOSTRAS = 720;
  const ptDe = (a: number) => ({ x: rodaCx + rodaRx * Math.cos(R(a)), y: rodaCy + rodaRy * Math.sin(R(a)) });
  const acum: number[] = [0];
  for (let k = 1; k <= AMOSTRAS; k++) {
    const a0 = ptDe(anguloInicio + (anguloArco * (k - 1)) / AMOSTRAS);
    const a1 = ptDe(anguloInicio + (anguloArco * k) / AMOSTRAS);
    acum.push(acum[k - 1]! + Math.hypot(a1.x - a0.x, a1.y - a0.y));
  }
  const total = acum[AMOSTRAS]!;
  const slots = Array.from({ length: nNos }, (_, i) => {
    const alvo = (total * i) / Math.max(1, nNos - 1);
    let k = 1;
    while (k < AMOSTRAS && acum[k]! < alvo) k++;
    const seg = acum[k]! - acum[k - 1]!;
    const u = seg > 0 ? (alvo - acum[k - 1]!) / seg : 0;
    return ptDe(anguloInicio + (anguloArco * (k - 1 + u)) / AMOSTRAS);
  });

  const porX = slots.map((s, i) => ({ i, x: s.x })).sort((a, b) => a.x - b.x);
  const baiaDo = new Array<number>(nNos).fill(0);
  porX.forEach((s, k) => { baiaDo[s.i] = Math.min(nBaias - 1, Math.floor((k * nBaias) / nNos)); });

  const iEu = nNos - 1;
  const deFora = slots.map((_, i) => i).filter((i) => i !== iEu);

  const naSegunda = new Set(
    deFora.filter((i) => i % 3 === 2).slice(0, Math.max(0, deFora.length - nPrimeiraLeva)),
  );
  let c1 = 0, c2 = 0;
  const chegada = slots.map((_, i) => {
    if (i === iEu) return { at: fEu, dur: 12, deDentro: true };
    const ordem = naSegunda.has(i) ? c2++ : c1++;
    return { at: (naSegunda.has(i) ? fLeva2 : fLeva1) + ordem * staggerF, dur: 9, deDentro: false };
  });

  const tIda = prog(frame, fPulso, 8, SUCK);
  const tVolta = prog(frame, fInverte, 8, SUCK);
  const vivo = frame >= impactFrame ? c01((frame - impactFrame) / 4) : 0;

  const nos = slots.map((s, i) => {
    const ch = chegada[i]!;
    const t = prog(frame, ch.at, ch.dur, SNAP);
    const vida = prog(frame, ch.at, Math.max(1, ch.dur * 0.7));
    const org: [number, number] = ch.deDentro
      ? [pose.cx, pose.cy]
      : s.x > rodaCx
        ? [1985, s.y]
        : [s.x, -60];
    return {
      x: org[0] + (s.x - org[0]) * t,
      y: org[1] + (s.y - org[1]) * t,
      t: vida,
      chegou: t > 0.97,
    };
  });

  const abreScrim = prog(frame, fLeva1, 18, SUCK);
  const scrimTopo = scrimY0 + (zonaY - scrimY0) * abreScrim;

  const fios = nos.map((n, i) => {
    const p1 = ancoras[baiaDo[i]!]!;
    const p0: [number, number] = [n.x, n.y + avatarTam * 0.5];

    const ctl: [number, number] = [p1.x, p0[1] + (p1.y - p0[1]) * 0.58];
    return { p0, ctl, p1: [p1.x, p1.y] as [number, number] };
  });

  const gl = "url(#t35Glow)";

  const flash = c01(interpolate(frame, [impactFrame - 2, impactFrame, impactFrame + 9], [0, 1, 0], clamp));

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={zonaX} y={scrimTopo} w={zonaW} h={zonaY + zonaH - scrimTopo}
        fadeL={fadeL} fadeR={fadeR} fadeT={fadeT} fadeB={fadeB}
        op={scrimOp * fade}
      />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <GlowDefs id="t35Glow" std={3.2} />
        <defs>
          <filter id="t35-out" x="-12%" y="-12%" width="124%" height="124%">
            <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#07090E" floodOpacity="0.85" />
            <feDropShadow dx="0" dy="2" stdDeviation="8" floodColor="#07090E" floodOpacity="0.45" />
          </filter>
        </defs>
        <g opacity={fade} transform={`translate(${imp.shakeX},${imp.shakeY})`} filter="url(#t35-out)">
          <g transform={transfPose} opacity={0.94}>
            <defs>
              <linearGradient id="t35-mat" gradientUnits="userSpaceOnUse" x1={CS.faixa.x} y1={0} x2={CS.faixa.x + CS.faixa.w} y2={0}>
                <stop offset="0%" stopColor={corNo} stopOpacity={0.16} />
                <stop offset="50%" stopColor={corNo} stopOpacity={matéria} />
                <stop offset="100%" stopColor={corNo} stopOpacity={0.16} />
              </linearGradient>
            </defs>
            {baiasEm(nBaias).map((b, i) => (
              <rect key={`mat${i}`} x={b.x} y={b.y} width={b.w} height={b.h} rx={3} fill="url(#t35-mat)" />
            ))}
          </g>

          <Chassi
            pose={pose}
            estados={estados}
            acende={estados.map(() => 1)}
            nasce={1}
            paredes={1}
            trilhoOn={1}
            busOn={1}
            pulse={imp.pulse}
            respiroOn
            telaPx={telaPx}
            glowId="t35Glow"
          />

          <g transform={`translate(${rodaCx} ${rodaCy}) scale(${1 + imp.pulse}) translate(${-rodaCx} ${-rodaCy})`}>
          {fios.map((f, i) => {
            const n = nos[i]!;
            if (n.t <= 0.02) return null;
            const d = `M ${f.p0[0].toFixed(1)} ${f.p0[1].toFixed(1)} Q ${f.ctl[0].toFixed(1)} ${f.ctl[1].toFixed(1)} ${f.p1[0].toFixed(1)} ${f.p1[1].toFixed(1)}`;

            const draw = c01(n.t * 1.25);
            if (draw <= 0.01) return null;
            return (
              <g key={`fio${i}`}>
                <Tr d={d} cor={corNo} sw={2.5} op={0.6 + 0.3 * vivo} halo={2.8} draw={draw} />
                {vivo > 0.02 ? (
                  <path
                    d={d}
                    fill="none"
                    stroke={corPulso}
                    strokeWidth={2.2}
                    strokeOpacity={0.75 * vivo}
                    strokeLinecap="round"
                    strokeDasharray="10 16"
                    strokeDashoffset={-frame * 3.2}
                  />
                ) : null}
              </g>
            );
          })}

          {fios.map((f, i) => {
            const n = nos[i]!;
            if (n.t <= 0.1) return null;
            const itens: React.ReactNode[] = [];
            if (tIda > 0.001 && tIda < 0.999) {
              const p = bez(f.p0, f.ctl, f.p1, tIda);
              itens.push(<circle key="i" cx={p[0]} cy={p[1]} r={4.6} fill={corPulso} filter={gl} />);
            }
            if (tVolta > 0.001 && tVolta < 0.999) {
              const p = bez(f.p0, f.ctl, f.p1, 1 - tVolta);
              itens.push(<circle key="v" cx={p[0]} cy={p[1]} r={4.6} fill={corPulso} filter={gl} />);
            }
            return itens.length ? <g key={`pul${i}`}>{itens}</g> : null;
          })}

          {nos.map((n, i) => (
            <Avatar
              key={`no${i}`}
              x={n.x}
              y={n.y}
              tam={avatarTam}
              estado={n.chegou ? "acesa" : "chega"}
              dono="humano"
              t={n.t}
              respiro={(frame / fps) * 0.6 + i * 0.11}
              sw={Math.max(GEO.avatar.swMin, 2.3)}
            />
          ))}
          </g>
        </g>
      </svg>

      {flash > 0.004 ? (
        <div
          style={{
            position: "absolute",
            left: zonaX, top: zonaY, width: zonaW, height: zonaH,
            background: `radial-gradient(58% 44% at 50% 76%, ${corNo}, transparent 70%)`,
            opacity: flash * 0.45 * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}

      <div style={{ position: "absolute", left: pose.cx, top: pose.cy, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corNo, corPulso]} count={6} spread={70} />
      </div>
    </AbsoluteFill>
  );
};
