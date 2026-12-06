import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const manivelaManutencaoSchema = z.object({
  durF: z.number().default(168),

  impactFrame: z.number().default(12),
  transparent: z.boolean().optional(),

  picoFrame: z.number().default(139),

  zona: z.array(z.number()).length(4).default([1560, 0, 1920, 420]),

  eixo: z.array(z.number()).length(2).default([1712, 118]),
  raioCorpo: z.number().default(58),
  raioDentes: z.number().default(74),
  dentes: z.number().default(12),
  raioManivela: z.number().default(70),

  entradaMoeda: z.number().default(112),

  raioMoeda: z.array(z.number()).length(2).default([24, 31]),

  frameMoeda1: z.number().default(16),

  frameNasceMoeda2: z.number().default(36),

  frameMoeda2: z.number().default(45),

  frameDente1: z.number().default(76),
  frameDente2: z.number().default(99),
  denteIndice1: z.number().default(2),
  denteIndice2: z.number().default(8),
  rotulo1: z.string().default("R$ 1.200"),
  rotulo2: z.string().default("R$ 2.000"),
  rotuloPx: z.number().default(34),

  pilula: z.array(z.number()).length(2).default([1762, 242]),

  roleteA: z.array(z.number()).length(2).default([1672, 356]),
  roleteB: z.array(z.number()).length(2).default([1864, 356]),
  raioRolete: z.number().default(26),

  sistemaW: z.number().default(88),
  sistemaH: z.number().default(50),
  sistemaX0: z.number().default(1700),
  passo: z.number().default(42),

  scrim: z.array(z.number()).length(4).default([1620, 34, 272, 360]),
  scrimOp: z.number().default(0.62),
  scrimFeather: z.number().default(72),
  fadeInF: z.number().default(6),
  fadeOutF: z.number().default(8),
  corCorpo: z.string().default("#FFC24B"),
  corMoeda: z.string().default("#4DD0E1"),
});

type Props = z.infer<typeof manivelaManutencaoSchema>;

export const manivelaManutencaoDefaults: Props = {
  durF: 168,
  impactFrame: 12,
  transparent: true,
  picoFrame: 139,
  zona: [1560, 0, 1920, 420],
  eixo: [1712, 118],
  raioCorpo: 58,
  raioDentes: 74,
  dentes: 12,
  raioManivela: 70,
  entradaMoeda: 112,
  raioMoeda: [24, 31],
  frameMoeda1: 16,
  frameNasceMoeda2: 36,
  frameMoeda2: 45,
  frameDente1: 76,
  frameDente2: 99,
  denteIndice1: 2,
  denteIndice2: 8,
  rotulo1: "R$ 1.200",
  rotulo2: "R$ 2.000",
  rotuloPx: 34,
  pilula: [1762, 242],
  roleteA: [1672, 356],
  roleteB: [1864, 356],
  raioRolete: 26,
  sistemaW: 88,
  sistemaH: 50,
  sistemaX0: 1700,
  passo: 42,
  scrim: [1620, 34, 272, 360],
  scrimOp: 0.62,
  scrimFeather: 72,
  fadeInF: 6,
  fadeOutF: 8,
  corCorpo: "#FFC24B",
  corMoeda: "#4DD0E1",
};

const HALO =
  "drop-shadow(0 0 6px rgba(7,9,14,0.95)) drop-shadow(0 0 18px rgba(7,9,14,0.85))";

const rad = (deg: number) => (deg * Math.PI) / 180;

const Dente: React.FC<{ ang: number; r0: number; r1: number; cor: string; aceso: number }> = ({
  ang,
  r0,
  r1,
  cor,
  aceso,
}) => {
  const meia0 = 13;
  const meia1 = 9;
  const p = (r: number, m: number, s: number) => {
    const a = rad(ang + s * m);
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  };
  const d = `M ${p(r0, meia0, -1)} L ${p(r1, meia1, -1)} L ${p(r1, meia1, 1)} L ${p(r0, meia0, 1)} Z`;
  return (
    <path
      d={d}
      fill={aceso > 0.01 ? KIN.cyan : cor}
      opacity={aceso > 0.01 ? 1 : 0.96}
      stroke={aceso > 0.01 ? "#EAFDFF" : "none"}
      strokeWidth={aceso > 0.01 ? 2.5 * aceso : 0}
    />
  );
};

export const MotionAManivelaDaManutencao: React.FC<Props> = (raw) => {
  const p = { ...manivelaManutencaoDefaults, ...raw };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [zx0, zy0, zx1, zy1] = p.zona;
  const [ex, ey] = p.eixo;
  const [px, py] = p.pilula;
  const [ax, ay] = p.roleteA;
  const [bx, by] = p.roleteB;

  const fimFade = p.durF - 2;
  const fade =
    interpolate(frame, [0, p.fadeInF], [0, 1], clamp) *
    interpolate(frame, [fimFade - p.fadeOutF, fimFade], [1, 0], clamp);

  const imp = useImpact(frame, fps, p.picoFrame, { shake: 3, pulse: 0.1, flashDur: 6 });

  const nasce = (f0: number, dur: number) => ({
    o: interpolate(frame, [f0, f0 + dur], [0, 1], clamp),
    s: interpolate(frame, [f0, f0 + dur], [0.6, 1], { ...clamp, easing: SNAP }),
  });

  const nGear = nasce(0, 5);
  const nDrive = nasce(2, 5);
  const nBelt = nasce(3, 6);
  const nSis = nasce(5, 6);

  const montagem = interpolate(frame, [0, 11], [0, 1], clamp);

  const anguloEm = (f: number) =>
    interpolate(f, [p.frameMoeda1, p.frameMoeda1 + 14], [0, 360], { ...clamp, easing: OUT }) +
    interpolate(f, [p.frameMoeda2, p.frameMoeda2 + 17], [0, 360], { ...clamp, easing: OUT }) +

    interpolate(f, [p.picoFrame - 8, p.picoFrame], [0, -360], { ...clamp, easing: SNAP });
  const ang = anguloEm(frame);
  const vel = Math.abs(ang - anguloEm(frame - 1));
  const blur = interpolate(vel, [6, 46], [0, 7], clamp);

  const passoEm = (f: number) =>
    interpolate(f, [p.frameMoeda1, p.frameMoeda1 + 14], [0, 1], { ...clamp, easing: OUT }) +
    interpolate(f, [p.frameMoeda2, p.frameMoeda2 + 17], [0, 1], { ...clamp, easing: OUT }) +
    interpolate(f, [p.picoFrame - 8, p.picoFrame], [0, -0.5], { ...clamp, easing: SNAP });
  const passos = passoEm(frame);

  const trem =
    frame >= p.frameMoeda2 && frame < p.frameMoeda2 + 3 ? (frame % 2 === 0 ? 2 : -2) : 0;

  const moeda = (nasceF: number, pousaF: number, r: number) => {
    const t = interpolate(frame, [nasceF, pousaF], [0, 1], { ...clamp, easing: SUCK });
    const engole = interpolate(frame, [pousaF, pousaF + 9], [1, 0], clamp);
    return {
      x: ex + p.entradaMoeda * (1 - t),
      op: frame < nasceF ? 0 : engole,
      s:
        (frame < pousaF
          ? interpolate(frame, [nasceF, nasceF + 3], [0.7, 1], clamp)
          : interpolate(frame, [pousaF, pousaF + 9], [1, 0.12], clamp)) * r,
      bl: interpolate(t, [0.35, 0.95], [0, 5], clamp) * (frame < pousaF ? 1 : 0),
    };
  };
  const m1 = moeda(p.impactFrame, p.frameMoeda1, p.raioMoeda[0]);
  const m2 = moeda(p.frameNasceMoeda2, p.frameMoeda2, p.raioMoeda[1]);

  const aceso1 = interpolate(frame, [p.frameDente1 - 4, p.frameDente1], [0, 1], clamp);
  const aceso2 = interpolate(frame, [p.frameDente2 - 4, p.frameDente2], [0, 1], clamp);

  const capsula = interpolate(frame, [p.frameMoeda1, p.frameMoeda1 + 4], [0, 1], clamp);
  const op1 =
    interpolate(frame, [p.frameMoeda1, p.frameMoeda1 + 4], [0, 1], clamp) *
    interpolate(frame, [p.frameMoeda2, p.frameMoeda2 + 3], [1, 0], clamp);
  const op2 = interpolate(frame, [p.frameMoeda2, p.frameMoeda2 + 3], [0, 1], clamp);

  const pilW = Math.round(
    Math.max(p.rotulo1.length, p.rotulo2.length) * p.rotuloPx * 0.6 + 38,
  );
  const pilH = Math.round(p.rotuloPx * 1.58);

  const sisX = p.sistemaX0 + passos * p.passo;
  const beltY0 = ay - p.raioRolete;
  const beltH = p.raioRolete * 2;

  const [sx, sy, sw, sh] = p.scrim;
  const fe = p.scrimFeather;

  if (fade <= 0.004) return null;

  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          clipPath: `inset(${zy0}px ${1920 - zx1}px ${1080 - zy1}px ${zx0}px)`,
          transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)`,
        }}
      >
        <ScrimBox
          x={sx}
          y={sy}
          w={sw}
          h={sh}
          fadeL={fe}
          fadeR={fe}
          fadeT={fe}
          fadeB={fe}
          op={p.scrimOp * fade * montagem}
        />

        {imp.flash > 0.01 ? (
          <div
            style={{
              position: "absolute",
              left: sx - 40,
              top: sy - 40,
              width: sw + 80,
              height: sh + 80,
              background: `radial-gradient(46% 40% at 50% 34%, ${p.corCorpo}, transparent 66%)`,
              opacity: imp.flash * fade * 0.8,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />
        ) : null}

        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", left: 0, top: 0, filter: HALO, opacity: fade }}
        >
          <g opacity={nDrive.o}>
            <line
              x1={ex - p.raioCorpo}
              y1={ey}
              x2={ax - p.raioRolete}
              y2={ay}
              stroke={p.corCorpo}
              strokeOpacity={0.9}
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray="22 14"
              strokeDashoffset={-passos * 36}
            />
          </g>

          <g opacity={nBelt.o} transform={`translate(0 ${trem * 0.5})`}>
            <rect
              x={ax}
              y={beltY0}
              width={bx - ax}
              height={beltH}
              fill="#0E1219"
              fillOpacity={0.92}
            />
            <line x1={ax} y1={beltY0} x2={bx} y2={beltY0} stroke={p.corCorpo} strokeWidth={5} />
            <line
              x1={ax}
              y1={beltY0 + beltH}
              x2={bx}
              y2={beltY0 + beltH}
              stroke={p.corCorpo}
              strokeWidth={5}
              strokeOpacity={0.8}
            />
            {[0, 1, 2, 3, 4].map((i) => {
              const step = (bx - ax) / 5;
              const x = ax + ((i * step - passos * p.passo) % (bx - ax) + (bx - ax)) % (bx - ax);
              return (
                <line
                  key={i}
                  x1={x}
                  y1={beltY0 + 6}
                  x2={x}
                  y2={beltY0 + beltH - 6}
                  stroke={p.corCorpo}
                  strokeOpacity={0.42}
                  strokeWidth={3}
                />
              );
            })}
            {[
              [ax, ay],
              [bx, by],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={p.raioRolete}
                  fill="#0E1219"
                  fillOpacity={0.94}
                  stroke={p.corCorpo}
                  strokeWidth={5}
                />
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx + Math.cos(rad(ang + i * 40)) * (p.raioRolete - 7)}
                  y2={cy + Math.sin(rad(ang + i * 40)) * (p.raioRolete - 7)}
                  stroke={p.corCorpo}
                  strokeOpacity={0.75}
                  strokeWidth={4}
                />
              </g>
            ))}
          </g>

          <g opacity={nSis.o} transform={`translate(${sisX} ${beltY0 - p.sistemaH})`}>
            <rect
              x={0}
              y={0}
              width={p.sistemaW}
              height={p.sistemaH}
              rx={9}
              fill="#0E1219"
              fillOpacity={0.9}
              stroke={p.corCorpo}
              strokeWidth={5}
            />
            <line
              x1={13}
              y1={p.sistemaH * 0.36}
              x2={p.sistemaW - 13}
              y2={p.sistemaH * 0.36}
              stroke={p.corCorpo}
              strokeOpacity={0.55}
              strokeWidth={4}
            />
            <circle cx={22} cy={p.sistemaH * 0.7} r={6} fill={KIN.green} opacity={0.85} />
            <circle cx={44} cy={p.sistemaH * 0.7} r={6} fill={p.corCorpo} opacity={0.6} />
            <circle cx={66} cy={p.sistemaH * 0.7} r={6} fill={p.corCorpo} opacity={0.35} />
          </g>

          <g
            opacity={nGear.o}
            transform={`translate(${ex + trem} ${ey}) scale(${nGear.s * (1 + imp.pulse)})`}
          >
            <g transform={`rotate(${ang})`} style={{ filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>
              {Array.from({ length: p.dentes }, (_, i) => (
                <Dente
                  key={i}
                  ang={(360 / p.dentes) * i}
                  r0={p.raioCorpo - 4}
                  r1={p.raioDentes}
                  cor={p.corCorpo}
                  aceso={i === p.denteIndice1 ? aceso1 : i === p.denteIndice2 ? aceso2 : 0}
                />
              ))}
            </g>
            <circle cx={0} cy={0} r={p.raioCorpo} fill="#0E1219" fillOpacity={0.93} />
            <circle
              cx={0}
              cy={0}
              r={p.raioCorpo}
              fill="none"
              stroke={p.corCorpo}
              strokeWidth={7}
            />
            <g transform={`rotate(${ang})`}>
              <circle
                cx={0}
                cy={0}
                r={p.raioCorpo - 20}
                fill="none"
                stroke={p.corCorpo}
                strokeOpacity={0.4}
                strokeWidth={4}
                strokeDasharray="10 12"
              />
            </g>
            <circle cx={0} cy={0} r={15} fill={p.corCorpo} />
            <g
              transform={`rotate(${ang})`}
              style={{ filter: blur > 0.4 ? `blur(${blur * 0.7}px)` : undefined }}
            >
              <line
                x1={0}
                y1={0}
                x2={p.raioManivela}
                y2={0}
                stroke={p.corCorpo}
                strokeWidth={13}
                strokeLinecap="round"
              />
              <circle
                cx={p.raioManivela}
                cy={0}
                r={11}
                fill="#0E1219"
                stroke={p.corCorpo}
                strokeWidth={5}
              />
            </g>
          </g>

          {[m1, m2].map((m, i) =>
            m.op <= 0.01 ? null : (
              <g
                key={i}
                transform={`translate(${m.x} ${ey}) scale(${m.s / 20})`}
                opacity={m.op}
                style={{ filter: m.bl > 0.3 ? `blur(${m.bl}px)` : undefined }}
              >
                <circle cx={0} cy={0} r={20} fill={p.corMoeda} fillOpacity={0.5} />
                <circle
                  cx={0}
                  cy={0}
                  r={20}
                  fill="none"
                  stroke={p.corMoeda}
                  strokeWidth={7}
                />
                <line x1={-8} y1={0} x2={8} y2={0} stroke={p.corMoeda} strokeWidth={6} />
              </g>
            ),
          )}
        </svg>

        {capsula > 0.01 ? (
          <div
            style={{
              position: "absolute",
              left: px - pilW / 2,
              top: py - pilH / 2,
              width: pilW,
              height: pilH,
              borderRadius: pilH / 2,
              background: "rgba(11,13,18,0.94)",
              border: `3px solid ${p.corMoeda}`,
              boxShadow: `0 0 22px rgba(7,9,14,0.9), 0 0 34px ${p.corMoeda}33`,
              opacity: capsula * fade,
              transform: `scale(${interpolate(capsula, [0, 1], [0.72, 1])})`,
            }}
          />
        ) : null}
        {[
          { t: p.rotulo1, o: op1 },
          { t: p.rotulo2, o: op2 },
        ].map((r, i) =>
          r.o <= 0.01 || !r.t ? null : (
            <div
              key={i}
              style={{
                position: "absolute",
                left: px - pilW / 2,
                top: py - pilH / 2,
                width: pilW,
                height: pilH,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: p.rotuloPx,
                fontWeight: 800,
                letterSpacing: -0.4,
                color: p.corMoeda,
                textShadow: "0 0 10px rgba(7,9,14,0.95)",
                opacity: r.o * fade,
              }}
            >
              {r.t}
            </div>
          ),
        )}

        <div style={{ position: "absolute", left: ex, top: ey, opacity: fade }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.picoFrame}
            colors={[p.corCorpo, p.corMoeda]}
            count={10}
            spread={72}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
