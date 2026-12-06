import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, OUT, clamp, useImpact, GlowDefs } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  Chassi,
  Etiqueta,
  POSE_CANTO,
  entrePoses,
  mover,
  paraTela,
  respiro,
  type EstadoBaia,
} from "./chassiSoVendas";
import { Avatar } from "./avatarHumanoXIa";

export const sistemaRespiraComHumanoSchema = z.object({
  durF: z.number().default(102),
  impactFrame: z.number().default(12),
  fIntegrado: z.number().default(37),
  fPico: z.number().default(64),
  transparent: z.boolean().default(true),
  zx: z.number().default(0),
  zy: z.number().default(0),
  zw: z.number().default(560),
  zh: z.number().default(300),
  chassiX: z.number().default(210),
  chassiY: z.number().default(140),
  humanoX: z.number().default(418),
  humanoY: z.number().default(140),
  humanoTam: z.number().default(76),
  anelR: z.number().default(52),
  scrimOp: z.number().default(0.55),
  fadeOutF: z.number().default(7),
  entradaF: z.number().default(8),
  rotulo: z.string().default(""),
});

export const sistemaRespiraComHumanoDefaults = {
  durF: 102,
  impactFrame: 12,
  fIntegrado: 37,
  fPico: 64,
  transparent: true,
  zx: 0,
  zy: 0,
  zw: 560,
  zh: 300,
  chassiX: 210,
  chassiY: 140,
  humanoX: 418,
  humanoY: 140,
  humanoTam: 76,
  anelR: 52,
  scrimOp: 0.55,
  fadeOutF: 7,
  entradaF: 8,
  rotulo: "",
};

const N_BAIAS = 6;
type P = { x: number; y: number; seg: number };

const bez = (a: P, c: { x: number; y: number }, b: P, t: number) => {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
    seg: a.seg,
  };
};

function laco(saida: P, volta: P, hx: number, hy: number, R: number): P[] {
  const T: P = { x: hx, y: hy - R, seg: 1 };
  const B: P = { x: hx, y: hy + R, seg: 3 };
  const pts: P[] = [];

  for (let i = 0; i <= 14; i++) {
    const p = bez(saida, { x: (saida.x + hx) / 2, y: hy - R - 22 }, { ...T, seg: 0 }, i / 14);
    pts.push({ ...p, seg: 0 });
  }

  for (let i = 1; i <= 34; i++) {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / 34;
    pts.push({ x: hx + R * Math.cos(a), y: hy + R * Math.sin(a), seg: 1 });
  }

  for (let i = 1; i <= 14; i++) pts.push({ x: hx, y: T.y + ((B.y - T.y) * i) / 14, seg: 2 });

  for (let i = 1; i <= 14; i++) {
    const p = bez(B, { x: (volta.x + hx) / 2, y: hy + R + 14 }, volta, i / 14);
    pts.push({ ...p, seg: 3 });
  }
  return pts;
}

const comprimentos = (pts: P[]) => {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y);
    acc.push(acc[i - 1]! + d);
  }
  return acc;
};

const emS = (pts: P[], acc: number[], s: number): P => {
  const alvo = Math.max(0, Math.min(1, s)) * acc[acc.length - 1]!;
  let i = 1;
  while (i < acc.length - 1 && acc[i]! < alvo) i++;
  const t = (alvo - acc[i - 1]!) / Math.max(0.001, acc[i]! - acc[i - 1]!);
  return {
    x: pts[i - 1]!.x + (pts[i]!.x - pts[i - 1]!.x) * t,
    y: pts[i - 1]!.y + (pts[i]!.y - pts[i - 1]!.y) * t,
    seg: pts[i]!.seg,
  };
};

const dAte = (pts: P[], acc: number[], r: number) => {
  const alvo = Math.max(0, Math.min(1, r)) * acc[acc.length - 1]!;
  let d = `M${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    if (acc[i]! <= alvo) {
      d += `L${pts[i]!.x.toFixed(1)} ${pts[i]!.y.toFixed(1)}`;
    } else {
      const p = emS(pts, acc, r);
      d += `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      break;
    }
  }
  return d;
};

export const MotionSistemaRespiraComHumano: React.FC<
  z.infer<typeof sistemaRespiraComHumanoSchema>
> = ({
  durF,
  impactFrame,
  fIntegrado,
  fPico,
  zx,
  zy,
  zw,
  zh,
  chassiX,
  chassiY,
  humanoX,
  humanoY,
  humanoTam,
  anelR,
  scrimOp,
  fadeOutF,
  entradaF,
  rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 1.4, pulse: 0.05 });
  const imp2 = useImpact(frame, fps, fPico, { shake: 3, pulse: 0.09 });

  const entrada = interpolate(frame, [0, Math.max(1, entradaF)], [0, 1], { ...clamp, easing: OUT });
  const fSaida = durF - fadeOutF;
  const fade = interpolate(frame, [fSaida, durF - 1], [1, 0], clamp);
  const sug = interpolate(frame, [fSaida, durF], [1, 0.12], { ...clamp, easing: SUCK });
  const viva = entrada * fade;

  const poseFim = mover(POSE_CANTO, chassiX, chassiY);
  const nasceT = interpolate(frame, [0, 9], [0, 1], { ...clamp, easing: SUCK });
  const pose = entrePoses({ ...poseFim, escala: poseFim.escala * 0.34 }, poseFim, nasceT);

  const estados: EstadoBaia[] = Array.from({ length: N_BAIAS }, () => "acesa");
  const acende = Array.from({ length: N_BAIAS }, (_, i) =>
    interpolate(frame, [impactFrame + i * 3, impactFrame + i * 3 + 10], [0, 1], {
      ...clamp,
      easing: SUCK,
    }),
  );

  const vivoOn = frame >= impactFrame;
  const degrau = interpolate(frame, [fPico - 4, fPico], [0, 1], clamp);
  const extra = respiro(frame, fps, 0.014 * degrau, vivoOn) - 1;

  const fLaco0 = fIntegrado + 4;
  const fLaco1 = fIntegrado + 22;
  const busOn = interpolate(frame, [8, 18], [0, 1], clamp);
  const pulsos: number[] = [];
  if (vivoOn && frame < fLaco1) {
    pulsos.push(((frame - impactFrame) % 20) / 20);
    if (frame > impactFrame + 10) pulsos.push(((frame - impactFrame - 10) % 20) / 20);
  }

  const busA = paraTela(pose, { x: 95, y: 16 });
  const busB = paraTela(pose, { x: 95, y: 306 });
  const em = (u: number, seg: number): P => ({
    x: busA.x + (busB.x - busA.x) * u,
    y: busA.y + (busB.y - busA.y) * u,
    seg,
  });
  const pts = laco(em(0.86, 0), em(0.66, 3), humanoX, humanoY, anelR);
  const acc = comprimentos(pts);
  const revela = interpolate(frame, [fLaco0, fLaco1], [0, 1], { ...clamp, easing: SUCK });

  const swLaco = 2.6 + interpolate(frame, [fPico - 4, fPico], [0, 1], clamp);

  const sPulso = frame >= fLaco1 ? (((frame - fLaco1) % 34) / 34) * 1.0 : -1;
  const pulso = sPulso >= 0 ? emS(pts, acc, sPulso) : null;
  const rastro =
    sPulso >= 0
      ? [0.03, 0.06, 0.09].map((d) => emS(pts, acc, Math.max(0, sPulso - d)))
      : [];
  const corDe = (p: P) => (p.seg === 2 ? KIN.green : KIN.cyan);

  const hT = interpolate(frame, [fIntegrado, fIntegrado + 10], [0, 1], { ...clamp, easing: SUCK });
  const hX = interpolate(frame, [fIntegrado, fIntegrado + 12], [humanoX + 82, humanoX], {
    ...clamp,
    easing: SUCK,
  });

  const anel = (f0: number) => {
    const t = interpolate(frame, [f0, f0 + 20], [0, 1], clamp);
    return t <= 0 || t >= 1 ? null : { rx: 20 + 130 * t, ry: 12 + 68 * t, op: 0.5 * (1 - t) };
  };
  const anel1 = anel(impactFrame);
  const anel2 = anel(fPico);

  if (viva <= 0.004) return null;
  const shakeX = imp.shakeX + imp2.shakeX;
  const shakeY = imp.shakeY + imp2.shakeY;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <ScrimBox
        x={zx + 24}
        y={zy + 28}
        w={496}
        h={232}
        fadeL={24}
        fadeR={40}
        fadeT={28}
        fadeB={40}
        op={scrimOp * fade}
      />
      {imp2.flash > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: zx,
            top: zy,
            width: zw,
            height: zh,
            background: `radial-gradient(46% 52% at ${((humanoX - zx) / zw) * 100}% ${((humanoY - zy) / zh) * 100}%, rgba(255,255,255,0.9), transparent 62%)`,
            opacity: imp2.flash * 1.07,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="srchG" std={2.6} />
          <clipPath id="srchClip">
            <rect x={zx} y={zy} width={zw} height={zh} />
          </clipPath>
        </defs>
        <g
          clipPath="url(#srchClip)"
          opacity={viva}
          transform={
            `translate(${shakeX} ${shakeY}) ` +
            `translate(${chassiX} ${chassiY}) scale(${sug}) translate(${-chassiX} ${-chassiY})`
          }
        >
          {[anel1, anel2].map((a, i) =>
            a === null ? null : (
              <ellipse
                key={`an${i}`}
                cx={chassiX}
                cy={chassiY}
                rx={a.rx}
                ry={a.ry}
                fill="none"
                stroke={KIN.cyan}
                strokeWidth={1.6}
                opacity={a.op}
              />
            ),
          )}

          <Chassi
            pose={pose}
            estados={estados}
            acende={acende}
            nasce={nasceT}
            paredes={interpolate(frame, [4, 14], [0, 1], { ...clamp, easing: SUCK })}
            trilhoOn={interpolate(frame, [0, 8], [0, 1], clamp)}
            busOn={busOn}
            pulsos={pulsos}
            pulse={imp.pulse + imp2.pulse + extra}
            respiroOn={vivoOn}
            telaPx={3}
          />

          <Avatar
            x={hX}
            y={humanoY}
            tam={humanoTam}
            estado="acesa"
            dono="humano"
            t={hT}
            respiro={vivoOn ? (frame * 0.6) / fps : 0}
          />

          {revela > 0.01 ? (
            <>
              <path
                d={dAte(pts, acc, revela)}
                fill="none"
                stroke="rgba(7,9,14,0.9)"
                strokeWidth={swLaco + 3.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={dAte(pts, acc, revela)}
                fill="none"
                stroke={KIN.cyan}
                strokeWidth={swLaco}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#srchG)"
              />
            </>
          ) : null}

          {rastro.map((p, i) => (
            <circle
              key={`r${i}`}
              cx={p.x}
              cy={p.y}
              r={3.4 - i * 0.7}
              fill={corDe(p)}
              opacity={0.4 - i * 0.11}
            />
          ))}
          {pulso ? (
            <circle cx={pulso.x} cy={pulso.y} r={5} fill={corDe(pulso)} filter="url(#srchG)" />
          ) : null}

          <Etiqueta texto={rotulo} x={chassiX} y={zy + 214} corpo={30} op={viva} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const motionSistemaRespiraComHumanoSchema = sistemaRespiraComHumanoSchema;
export const motionSistemaRespiraComHumanoDefaults = sistemaRespiraComHumanoDefaults;
