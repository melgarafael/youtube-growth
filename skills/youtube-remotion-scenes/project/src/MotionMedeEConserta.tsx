import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  CS,
  Chassi,
  Etiqueta,
  POSE_BANDA,
  centroBaia,
  paraTela,
  type EstadoBaia,
  type Pose,
} from "./chassiSoVendas";

export const medeEConsertaSchema = z.object({
  durF: z.number().default(192),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),

  zx: z.number().default(0),
  zy: z.number().default(0),
  zw: z.number().default(620),
  zh: z.number().default(200),

  scrimOp: z.number().default(0.88),
  fadeInF: z.number().default(5),

  fadeOutIniF: z.number().default(186),
  fadeOutF: z.number().default(6),

  cx: z.number().default(240),
  cy: z.number().default(100),
  escala: z.number().default(0.66),

  telaPx: z.number().default(4),
  nBaias: z.number().default(6),

  fNo: z.number().default(12),
  fMarca: z.number().default(41),
  fExec: z.number().default(86),
  fCodex: z.number().default(133),
  fTroca: z.number().default(164),

  corA: z.string().default(KIN.cyan),
  corB: z.string().default(KIN.gold),

  rotuloA: z.string().default(""),
  rotuloB: z.string().default(""),
  rotuloB2: z.string().default(""),
  corpoRotulo: z.number().default(30),
});

export const medeEConsertaDefaults = medeEConsertaSchema.parse({});

type P = z.infer<typeof medeEConsertaSchema>;

const Faisca: React.FC<{ frame: number; fps: number; at: number; x: number; y: number; cor: string }> = ({
  frame,
  fps,
  at,
  x,
  y,
  cor,
}) => {
  if (frame < at || frame > at + 26) return null;
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.4;
        const p = spring({ frame: frame - at - (i % 3), fps, config: { damping: 15, mass: 0.4, stiffness: 130 } });
        const d = interpolate(p, [0, 1], [6, 22 + (i % 3) * 6]);
        const op = interpolate(p, [0, 0.18, 1], [0, 0.9, 0], clamp);
        if (op <= 0.01) return null;
        return (
          <line
            key={i}
            x1={x + Math.cos(a) * d * 0.55}
            y1={y + Math.sin(a) * d * 0.55}
            x2={x + Math.cos(a) * d}
            y2={y + Math.sin(a) * d}
            stroke={cor}
            strokeWidth={2.6}
            strokeLinecap="round"
            opacity={op}
          />
        );
      })}
    </g>
  );
};

export const MotionMedeEConserta: React.FC<P> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wipe = interpolate(frame, [0, p.fadeInF], [0, 1], { ...clamp, easing: SNAP });
  const saida = interpolate(frame, [p.fadeOutIniF, p.fadeOutIniF + p.fadeOutF], [1, 0], { ...clamp, easing: OUT });
  const fade = interpolate(frame, [0, 2], [0, 1], clamp) * saida;

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 2.2, pulse: 0.07 });
  const impT = useImpact(frame, fps, p.fTroca, { shake: 3.2, pulse: 0.16, flashDur: 9 });

  const pose: Pose = { ...POSE_BANDA, cx: p.cx, cy: p.cy, escala: p.escala };
  const n = Math.max(1, Math.round(p.nBaias));
  const nasce = interpolate(frame, [1, 10], [0, 1], { ...clamp, easing: SNAP });
  const paredes = interpolate(frame, [4, 14], [0, 1], { ...clamp, easing: SNAP });
  const trilhoOn = interpolate(frame, [0, 8], [0, 1], clamp);
  const busOn = interpolate(frame, [8, 18], [0, 1], clamp);

  const xBaia = Array.from({ length: n }, (_, i) => paraTela(pose, centroBaia(i, n)).x);
  const meiaAltura = ((CS.faixa.w / 2) * p.escala) + 8;
  const x0Corpo = paraTela(pose, { x: CS.w / 2, y: CS.carc.y }).x;
  const x1Corpo = paraTela(pose, { x: CS.w / 2, y: CS.carc.y + CS.carc.h }).x;

  const passo = (p.fMarca - p.fNo) / n;
  const paradaDaBaia = (i: number) => p.fNo + (i + 1) * passo;
  const xDaVarredura = (f: number) => {
    if (f <= p.fNo) return x0Corpo - 6;
    let x = x0Corpo - 6;
    for (let i = 0; i < n; i++) {
      const chega = paradaDaBaia(i);
      const parte = p.fNo + i * passo;
      if (f <= chega) {
        return interpolate(f, [parte, chega - passo * 0.4], [x, xBaia[i]!], { ...clamp, easing: SUCK });
      }
      x = xBaia[i]!;
    }
    return xBaia[n - 1]!;
  };
  const varrendo = frame >= p.fNo && frame <= p.fMarca + 2;
  const xVarre = xDaVarredura(frame);

  const fResolve = (i: number) => (i === n - 1 ? p.fExec + 6 : p.fTroca + (n - 2 - i) * 3);
  const estados: EstadoBaia[] = Array.from({ length: n }, (_, i) => {
    if (frame >= fResolve(i)) return "resolvida";
    if (frame >= paradaDaBaia(i)) return "marcada";
    return "vazia";
  });
  const acende = Array.from({ length: n }, (_, i) =>
    interpolate(frame, [fResolve(i), fResolve(i) + 6], [0, 1], { ...clamp, easing: SUCK }),
  );

  const entraA = interpolate(frame, [p.fNo - 9, p.fNo], [0, 1], { ...clamp, easing: OUT });
  const recuaA = interpolate(frame, [p.fMarca, p.fMarca + 14], [0, 1], { ...clamp, easing: SUCK });
  const xA = interpolate(entraA, [0, 1], [14, 105]) - 88 * recuaA;
  const opA = fade * interpolate(entraA, [0, 0.35], [0, 1], clamp) * interpolate(recuaA, [0, 1], [1, 0.15], clamp);
  const rA = 13 * (1 + imp.pulse);

  const entraB = interpolate(frame, [p.fExec, p.fExec + 6], [0, 1], { ...clamp, easing: SUCK });
  const xB = interpolate(entraB, [0, 1], [p.zw - 18, x1Corpo + 22]);
  const opB = fade * interpolate(frame, [p.fExec, p.fExec + 3], [0, 1], clamp);
  const cheioB = interpolate(frame, [p.fCodex - 8, p.fCodex], [0, 1], { ...clamp, easing: SNAP });
  const rB = 15 * (1 + impT.pulse);
  const velB = Math.abs(xDaVelocidade(frame, p, x1Corpo));

  const opRotA =
    fade *
    interpolate(frame, [p.fNo, p.fNo + 3], [0, 1], clamp) *
    interpolate(frame, [48, 56], [1, 0], { ...clamp, easing: OUT });
  const opRotB = fade * interpolate(frame, [p.fCodex - 3, p.fCodex], [0, 1], { ...clamp, easing: SNAP });
  const trocado = frame >= p.fTroca;
  const textoB = trocado ? p.rotuloB2 : p.rotuloB;

  const yRotA = Math.min(p.zh - 46, p.cy + 40);
  const xRotA = Math.max(52, xA - 40);
  const xRotB = Math.min(p.zw - 60, x1Corpo + 138);

  const shakeX = imp.shakeX + impT.shakeX;
  const shakeY = imp.shakeY + impT.shakeY;
  const flash = Math.max(imp.flash * 0.5, impT.flash);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox
        x={p.zx}
        y={p.zy}
        w={p.zw}
        h={p.zh * wipe}
        fadeL={0}
        fadeR={46}
        fadeT={0}
        fadeB={40 * wipe}
        op={p.scrimOp * fade}
      />
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "hidden" }}
      >
        <defs>
          <GlowDefs id="mecGlow" std={3.0} />
          <clipPath id="mecClip">
            <rect x={p.zx} y={p.zy} width={p.zw} height={p.zh} />
          </clipPath>
        </defs>
        <g clipPath="url(#mecClip)" transform={`translate(${shakeX} ${shakeY})`}>
          <Chassi
            pose={pose}
            estados={estados}
            acende={acende}
            nasce={nasce}
            paredes={paredes}
            trilhoOn={trilhoOn}
            busOn={busOn}
            pulse={impT.pulse * 0.5}
            op={fade}
            telaPx={p.telaPx}
            glowId="mecGlow"
          />

          {varrendo && fade > 0.01 ? (
            <g opacity={fade * interpolate(frame, [p.fMarca, p.fMarca + 2], [1, 0], clamp)}>
              <line
                x1={xA}
                y1={p.cy}
                x2={xVarre}
                y2={p.cy}
                stroke={p.corA}
                strokeWidth={2}
                opacity={0.5}
                strokeDasharray="7 6"
              />
              <line
                x1={xVarre}
                y1={p.cy - meiaAltura}
                x2={xVarre}
                y2={p.cy + meiaAltura}
                stroke={p.corA}
                strokeWidth={11}
                opacity={0.22}
                strokeLinecap="round"
              />
              <line
                x1={xVarre}
                y1={p.cy - meiaAltura}
                x2={xVarre}
                y2={p.cy + meiaAltura}
                stroke={p.corA}
                strokeWidth={3.4}
                strokeLinecap="round"
              />
              <circle cx={xVarre} cy={p.cy} r={4.6} fill={p.corA} filter="url(#mecGlow)" />
            </g>
          ) : null}

          {opA > 0.01 ? (
            <g opacity={opA}>
              <circle cx={xA} cy={p.cy} r={rA} fill="none" stroke={p.corA} strokeWidth={3} />
              <circle cx={xA} cy={p.cy} r={rA * 0.34} fill={p.corA} filter="url(#mecGlow)" />
              {[-1, 1].map((s) => (
                <line
                  key={s}
                  x1={xA + s * (rA + 4)}
                  y1={p.cy}
                  x2={xA + s * (rA + 13)}
                  y2={p.cy}
                  stroke={p.corA}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
              ))}
            </g>
          ) : null}

          {opB > 0.01 ? (
            <g opacity={opB}>
              {velB > 1.5 ? (
                <circle cx={xB + Math.min(46, velB * 1.6)} cy={p.cy} r={rB * 0.9} fill={p.corB} opacity={0.16} filter="url(#mecGlow)" />
              ) : null}
              <circle cx={xB} cy={p.cy} r={rB + 6} fill={p.corB} opacity={0.13 * cheioB} filter="url(#mecGlow)" />
              <circle cx={xB} cy={p.cy} r={rB} fill={p.corB} opacity={0.1 + 0.62 * cheioB} />
              <circle cx={xB} cy={p.cy} r={rB} fill="none" stroke={p.corB} strokeWidth={5} filter="url(#mecGlow)" />
            </g>
          ) : null}

          {fade > 0.01 ? <Faisca frame={frame} fps={fps} at={p.fTroca} x={xB} y={p.cy} cor={p.corB} /> : null}

          <Etiqueta texto={p.rotuloA} x={xRotA} y={yRotA} cor={p.corA} corpo={p.corpoRotulo} op={opRotA} />
          <Etiqueta texto={textoB} x={xRotB} y={p.cy} cor={p.corB} corpo={p.corpoRotulo} op={opRotB} />
        </g>
      </svg>
      {flash > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: p.zx,
            top: p.zy,
            width: p.zw,
            height: p.zh,
            background: `radial-gradient(38% 62% at ${((xB - p.zx) / p.zw) * 100}% ${((p.cy - p.zy) / p.zh) * 100}%, ${p.corB}, transparent 70%)`,
            opacity: flash * 0.8 * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

function xDaVelocidade(frame: number, p: P, x1Corpo: number): number {
  const at = (f: number) =>
    interpolate(
      interpolate(f, [p.fExec, p.fExec + 6], [0, 1], { ...clamp, easing: SUCK }),
      [0, 1],
      [p.zw - 18, x1Corpo + 22],
    );
  return at(frame) - at(frame - 1);
}
