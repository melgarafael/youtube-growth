import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";

export const maoQueSoltaSchema = z.object({

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),
  durF: z.number(),

  impactFrame: z.number(),

  fDente1: z.number(),

  fDente2: z.number(),

  fDente3: z.number(),

  fAcelera: z.number(),

  fRicochete: z.number(),

  framesPorVolta: z.number(),

  angInicial: z.number(),

  grausAcelera: z.number(),

  fNasceEixo: z.number(),
  fNasceDente1: z.number(),
  fNasceDente2: z.number(),
  fNasceDente3: z.number(),
  fNasceManivela: z.number(),
  fNasceMao: z.number(),

  corTraco: z.string(),

  corNucleo: z.string(),

  corVao: z.string(),

  traco: z.number(),

  escalaMao: z.number(),

  vooX: z.number(),
  vooY: z.number(),

  anelR: z.number(),
  transparent: z.boolean(),
});

export type MaoQueSoltaProps = z.infer<typeof maoQueSoltaSchema>;

export const maoQueSoltaDefaults: MaoQueSoltaProps = {
  zonaX: 900,
  zonaY: 665,
  zonaW: 480,
  zonaH: 180,
  durF: 87,
  impactFrame: 64,
  fDente1: 12,
  fDente2: 23,
  fDente3: 37,
  fAcelera: 68,
  fRicochete: 79,
  framesPorVolta: 52,
  angInicial: -173.1,
  grausAcelera: 170,
  fNasceEixo: 0,
  fNasceDente1: 4,
  fNasceDente2: 6,
  fNasceDente3: 8,
  fNasceManivela: 2,
  fNasceMao: 3,
  corTraco: "#0E3A44",
  corNucleo: KIN.cyan,
  corVao: "#FFFFFF",
  traco: 6,
  escalaMao: 0.86,
  vooX: 62,
  vooY: -6,
  anelR: 30,
  transparent: true,
};

const RAD = Math.PI / 180;

const Dente: React.FC<{
  cx: number;
  cy: number;
  r: number;
  ang: number;
  nasce: number;
  opNasce: number;
  viva: number;
  nucleo: number;
  cor: string;
  corNucleo: string;
  traco: number;
  glow: string;
}> = ({ cx, cy, r, ang, nasce, opNasce, viva, nucleo, cor, corNucleo, traco, glow }) => {
  if (nasce <= 0.01 || opNasce <= 0.01) return null;

  const op = 0.72 + 0.28 * viva;
  const sw = traco * (0.8 + 0.3 * viva);
  const pontas = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * 360 * RAD;
    return {
      x1: cx + Math.cos(a) * (r - 2),
      y1: cy + Math.sin(a) * (r - 2),
      x2: cx + Math.cos(a) * (r + r * 0.19),
      y2: cy + Math.sin(a) * (r + r * 0.19),
    };
  });
  const raios = Array.from({ length: 3 }, (_, i) => {
    const a = (i / 3) * 360 * RAD;
    return {
      x1: cx + Math.cos(a) * (r * 0.34),
      y1: cy + Math.sin(a) * (r * 0.34),
      x2: cx + Math.cos(a) * (r - 3),
      y2: cy + Math.sin(a) * (r - 3),
    };
  });
  return (
    <g
      transform={`translate(${cx} ${cy}) scale(${nasce}) translate(${-cx} ${-cy})`}
      opacity={opNasce}
    >
      <g transform={`rotate(${ang} ${cx} ${cy})`} stroke={cor} fill="none" opacity={op}>
        <circle cx={cx} cy={cy} r={r} strokeWidth={sw} />
        {pontas.map((p, i) => (
          <line
            key={i}
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            strokeWidth={sw + 2}
            strokeLinecap="round"
          />
        ))}
        {raios.map((p, i) => (
          <line
            key={i}
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            strokeWidth={sw * 0.7}
            strokeLinecap="round"
          />
        ))}
        <circle cx={cx} cy={cy} r={r * 0.32} strokeWidth={sw * 0.8} />
      </g>
      {nucleo > 0.01 ? (
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.21}
          fill={corNucleo}
          opacity={Math.min(1, nucleo)}
          filter={`url(#${glow})`}
        />
      ) : null}
    </g>
  );
};

const DEDO_W = 9;
const VAO_DEDO = 6;
const PASSO = DEDO_W + VAO_DEDO;
const HALO_W = DEDO_W + VAO_DEDO * 2;

const DEDO_X = [0, 1, 2, 3].map((i) => -25 + i * PASSO);

const DEDOS = DEDO_X.map((x, i) => {
  const tip = [12, 15, 14, 8][i];
  const bulge = [-6, -5, -4, -3][i];
  return `M ${x} -20 C ${x + bulge} -10, ${x + bulge} 2, ${x + bulge * 0.2} ${tip}`;
});

const Mao: React.FC<{ cor: string; vao: string; solta: number; camada: "halo" | "corpo" }> = ({
  cor,
  vao,
  solta,
  camada,
}) => {

  const abre = `rotate(${-30 * solta} -5 -19)`;
  if (camada === "halo") {
    return (
      <g fill="none" strokeLinecap="round">
        <g transform={abre}>
          {DEDOS.map((d, i) => (
            <path key={i} d={d} stroke={vao} strokeWidth={HALO_W} />
          ))}
        </g>
        <path
          d="M 28 -22 C 41 -18, 45 -5, 39 5"
          stroke={vao}
          strokeWidth={10 + VAO_DEDO * 2}
          transform={`rotate(${-16 * solta} 28 -22)`}
        />
      </g>
    );
  }
  return (
    <>
      <g transform={abre} fill="none" strokeLinecap="round">
        {DEDOS.map((d, i) => (
          <path key={i} d={d} stroke={cor} strokeWidth={DEDO_W} />
        ))}
      </g>
      <path
        d="M -34 -28 C -34 -39, -26 -44, -14 -43 L 16 -41 C 27 -40, 31 -34, 29 -26
           C 27 -19, 22 -16, 12 -16 L -14 -16 C -26 -16, -34 -20, -34 -28 Z"
        fill={cor}
      />
      <path
        d="M 28 -22 C 41 -18, 45 -5, 39 5"
        stroke={cor}
        strokeWidth={10}
        strokeLinecap="round"
        fill="none"
        transform={`rotate(${-16 * solta} 28 -22)`}
      />
      <path d="M 14 -40 L 62 -42 L 66 -22 L 20 -20 Z" fill={cor} />
      <path d="M 47 -40.9 L 51 -21.3" stroke={vao} strokeWidth={4.5} />
      <path d="M 55 -41.2 L 58.5 -21.7" stroke={vao} strokeWidth={2.2} />
      <path
        d="M -28 -18 C -14 -13, 8 -13, 24 -19"
        stroke={vao}
        strokeWidth={3.5}
        strokeLinecap="round"
        fill="none"
        opacity={0.9}
      />
    </>
  );
};

export const MotionMaoQueSolta: React.FC<MaoQueSoltaProps> = ({
  zonaX,
  zonaY,
  zonaW,
  zonaH,
  durF,
  impactFrame,
  fDente1,
  fDente2,
  fDente3,
  fAcelera,
  fRicochete,
  framesPorVolta,
  angInicial,
  grausAcelera,
  fNasceEixo,
  fNasceDente1,
  fNasceDente2,
  fNasceDente3,
  fNasceManivela,
  fNasceMao,
  corTraco,
  corNucleo,
  corVao,
  traco,
  escalaMao,
  vooX,
  vooY,
  anelR,
  transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 2.6,
    pulse: 0.14,
  });

  const cy = zonaY + zonaH * 0.578;
  const eixoX0 = zonaX + zonaW * 0.05;
  const hubX = zonaX + zonaW * 0.72;
  const dentes = [
    { cx: zonaX + zonaW * 0.115, r: zonaH * 0.144 },
    { cx: zonaX + zonaW * 0.281, r: zonaH * 0.156 },
    { cx: zonaX + zonaW * 0.448, r: zonaH * 0.167 },
  ];

  const bracoR = zonaH * 0.178;
  const punhoR = zonaH * 0.089;
  const sw = traco;

  const nasc = (f0: number) =>
    frame < f0
      ? 0
      : interpolate(
          spring({ frame: frame - f0, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } }),
          [0, 1],
          [0.6, 1],
          clamp,
        );

  const nascOp = (f0: number) =>
    frame < f0 ? 0 : interpolate(frame - f0, [0, 5], [0.15, 1], { ...clamp, easing: OUT });

  const grausPorFrame = 360 / framesPorVolta;

  const extra =
    frame <= fAcelera
      ? 0
      : interpolate(
          spring({
            frame: frame - fAcelera,
            fps,
            config: { damping: 7, mass: 0.5, stiffness: 150 },
          }),
          [0, 1],
          [0, grausAcelera],
        );
  const angMan = angInicial + grausPorFrame * Math.max(0, frame - fNasceEixo) + extra;

  const fEngole = fDente3 + 9;
  const trilho = [fNasceEixo, fDente1, fDente2, fDente3, fEngole];
  const paradas = [eixoX0, dentes[0].cx, dentes[1].cx, dentes[2].cx, hubX];
  const drvX = interpolate(frame, trilho, paradas, clamp);
  const drvVel = Math.abs(drvX - interpolate(frame - 1, trilho, paradas, clamp));

  const drvLen = 20 + Math.min(38, drvVel * 2.8);
  const drvNasce = interpolate(frame - fNasceEixo, [0, 4], [0, 1], clamp);
  const drvMorre = interpolate(frame - fEngole, [0, 7], [1, 0], { ...clamp, easing: SUCK });
  const drvEsc = interpolate(frame - fEngole, [0, 7], [1, 0.12], { ...clamp, easing: SUCK });
  const drvOp = drvNasce * drvMorre;

  const fase =
    frame <= fEngole
      ? -1
      : frame <= fAcelera
        ? (frame - fEngole) / 15
        : (fAcelera - fEngole) / 15 + (frame - fAcelera) / 8;
  const carriers =
    fase < 0
      ? []
      : [0, 0.5].map((off) => {
          const t = (fase + off) % 1;
          return {
            x: eixoX0 + (hubX - eixoX0) * t,
            op: Math.sin(Math.PI * t) * 0.9,
            len: 18 + 18 * t,
          };
        });

  const capsula = (x: number, len: number, h: number, op: number, glow: string, key?: string) => {
    const x1 = Math.max(eixoX0 + 4, x - len / 2);
    const x2 = Math.min(hubX - 4, x + len / 2);
    if (x2 - x1 < 2) return null;
    return (
      <rect
        key={key}
        x={x1}
        y={cy - h / 2}
        width={x2 - x1}
        height={h}
        rx={h / 2}
        fill={corNucleo}
        opacity={op}
        filter={`url(#${glow})`}
      />
    );
  };

  const beats = [fDente1, fDente2, fDente3];
  const dentesEstado = dentes.map((d, i) => {
    const b = beats[i];
    const viva = interpolate(frame, [b - 4, b], [0, 1], clamp);
    const cfg =
      i === 2
        ? { damping: 12, mass: 1.1, stiffness: 150 }
        : { damping: 9, mass: 0.6, stiffness: 175 };
    const snap =
      frame < b ? 0 : interpolate(spring({ frame: frame - b, fps, config: cfg }), [0, 1], [0, 90]);
    const gira = frame < b ? 0 : grausPorFrame * (frame - b) + extra;
    const ang = -12 * (i + 1) + snap + gira;
    const nucleo = viva * (0.62 + 0.22 * Math.sin((frame - b) * 0.34)) + flash * 1.9;
    return { ...d, ang, viva, nucleo };
  });

  const punhoX = hubX + Math.cos(angMan * RAD) * bracoR;
  const punhoY = cy + Math.sin(angMan * RAD) * bracoR;
  const solta = interpolate(frame, [impactFrame - 6, impactFrame], [0, 1], {
    ...clamp,
    easing: OUT,
  });
  const voo = interpolate(frame, [impactFrame, impactFrame + 10], [0, 1], clamp);
  const maoOp =
    nascOp(fNasceMao) *
    interpolate(frame, [impactFrame, impactFrame + 2, impactFrame + 6], [1, 0.72, 0], clamp);

  const maoX = punhoX + voo * vooX;
  const maoY = punhoY - punhoR * 0.8 - 10 * solta + voo * vooY;
  const maoTilt = Math.sin(angMan * RAD) * 4 + voo * 16;
  const maoEsc = nasc(fNasceMao) * escalaMao * (1 - voo * 0.14);
  const blurX = voo > 0 ? 2 + voo * 15 : 0;
  const blurY = voo > 0 ? 0.6 + voo * 4 : 0;

  const angSolta = angInicial + grausPorFrame * Math.max(0, impactFrame - fNasceEixo);
  const anelX = hubX + Math.cos(angSolta * RAD) * bracoR;
  const anelY = cy + Math.sin(angSolta * RAD) * bracoR;

  const anelT = interpolate(frame - impactFrame, [0, 13], [0, 1], { ...clamp, easing: OUT });
  const anelOp =
    frame < impactFrame ? 0 : interpolate(anelT, [0, 0.05, 0.5, 1], [0, 1, 0.6, 0], clamp);
  const anelRaio = 7 + anelT * anelR * 0.55;
  const fachos = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * 360 * RAD + 0.2;
    const r0 = anelRaio + 5;
    const r1 = r0 + 10 - anelT * 5;
    return {
      x1: anelX + Math.cos(a) * r0,
      y1: anelY + Math.sin(a) * r0,
      x2: anelX + Math.cos(a) * r1,
      y2: anelY + Math.sin(a) * r1,
    };
  });

  const eixoOp = nascOp(fNasceEixo);
  const manNasce = nasc(fNasceManivela);
  const manOp = nascOp(fNasceManivela);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? undefined : KIN.bg }}>
      <AbsoluteFill
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px)`,
          filter:
            "drop-shadow(0 5px 8px rgba(11,13,18,0.24)) drop-shadow(0 1px 2px rgba(11,13,18,0.2))",
        }}
      >
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <GlowDefs id="mqsGlow" std={5} />
            <GlowDefs id="mqsGlowS" std={2.6} />
            <filter id="mqsVoo" x="-90%" y="-90%" width="280%" height="280%">
              <feGaussianBlur stdDeviation={`${blurX} ${blurY}`} />
            </filter>
          </defs>

          {eixoOp > 0.01 ? (
            <g opacity={eixoOp}>
              <line
                x1={eixoX0}
                y1={cy}
                x2={hubX}
                y2={cy}
                stroke={corTraco}
                strokeWidth={sw * 2.2}
                strokeLinecap="round"
              />
              {carriers.map((c, i) => capsula(c.x, c.len, sw * 1.05, c.op, "mqsGlowS", `c${i}`))}
              {drvOp > 0.01 ? (
                <g
                  transform={`translate(${drvX} ${cy}) scale(${drvEsc}) translate(${-drvX} ${-cy})`}
                >
                  {capsula(drvX, drvLen, sw * 1.15, drvOp, "mqsGlow")}
                </g>
              ) : null}
            </g>
          ) : null}

          {dentesEstado.map((d, i) => (
            <Dente
              key={i}
              cx={d.cx}
              cy={cy}
              r={d.r}
              ang={d.ang}
              nasce={nasc([fNasceDente1, fNasceDente2, fNasceDente3][i])}
              opNasce={nascOp([fNasceDente1, fNasceDente2, fNasceDente3][i])}
              viva={d.viva}
              nucleo={d.nucleo}
              cor={corTraco}
              corNucleo={corNucleo}
              traco={sw}
              glow="mqsGlowS"
            />
          ))}

          {manNasce > 0.01 ? (
            <g
              opacity={manOp}
              transform={`translate(${hubX} ${cy}) scale(${manNasce * (1 + pulse)}) translate(${-hubX} ${-cy})`}
            >
              <line
                x1={hubX}
                y1={cy}
                x2={punhoX}
                y2={punhoY}
                stroke={corTraco}
                strokeWidth={sw * 2}
                strokeLinecap="round"
              />
              <circle
                cx={hubX}
                cy={cy}
                r={zonaH * 0.044}
                fill="none"
                stroke={corTraco}
                strokeWidth={sw}
              />
              <circle
                cx={hubX}
                cy={cy}
                r={zonaH * 0.022}
                fill={corNucleo}
                opacity={Math.min(1, 0.6 + flash)}
              />
            </g>
          ) : null}

          {maoOp > 0.01 ? (
            <g
              opacity={maoOp}
              filter={voo > 0 ? "url(#mqsVoo)" : undefined}
              transform={`translate(${maoX} ${maoY}) rotate(${maoTilt}) scale(${maoEsc})`}
            >
              <Mao cor={corTraco} vao={corVao} solta={solta} camada="halo" />
            </g>
          ) : null}

          {manNasce > 0.01 ? (
            <g opacity={manOp}>
              <circle
                cx={punhoX}
                cy={punhoY}
                r={punhoR * manNasce}
                fill="none"
                stroke={corTraco}
                strokeWidth={sw * 1.15}
              />
              <circle cx={punhoX} cy={punhoY} r={punhoR * 0.3 * manNasce} fill={corTraco} />
            </g>
          ) : null}

          {maoOp > 0.01 ? (
            <g
              opacity={maoOp}
              filter={voo > 0 ? "url(#mqsVoo)" : undefined}
              transform={`translate(${maoX} ${maoY}) rotate(${maoTilt}) scale(${maoEsc})`}
            >
              <Mao cor={corTraco} vao={corVao} solta={solta} camada="corpo" />
            </g>
          ) : null}

          {anelOp > 0.01 ? (
            <g opacity={anelOp} stroke={corTraco} fill="none" strokeLinecap="round">
              <circle
                cx={anelX}
                cy={anelY}
                r={anelRaio}
                strokeWidth={interpolate(anelT, [0, 1], [11, 3], clamp)}
              />
              {fachos.map((f, i) => (
                <line
                  key={i}
                  x1={f.x1}
                  y1={f.y1}
                  x2={f.x2}
                  y2={f.y2}
                  strokeWidth={interpolate(anelT, [0, 1], [7, 2], clamp)}
                />
              ))}
            </g>
          ) : null}
        </svg>
      </AbsoluteFill>

      {frame >= fRicochete && frame < durF ? (
        <div
          style={{
            position: "absolute",
            left: hubX - 80,
            top: cy - 88,
            width: 160,
            height: 160,
            overflow: "hidden",
            pointerEvents: "none",
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={fRicochete}
            colors={[corTraco, corTraco]}
            count={10}
            spread={22}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
