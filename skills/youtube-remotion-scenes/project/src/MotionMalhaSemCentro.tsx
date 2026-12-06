import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, useImpact } from "./fx";
import { Caixa, Palco, parseCaixa } from "./zonaAgenda";

const CORRE = Easing.bezier(0.2, 0.65, 0.35, 1);

const ZONA_PADRAO: Caixa = [400, 145, 1700, 312];

const BASE_Y = 152;
const PE_Y = 160;
const ARCO_Y = 72;
const APICE_CURTO = 46;
const APICE_LONGO = 14;

export const malhaSemCentroSchema = z.object({
  durF: z.number().default(112),

  impactFrame: z.number().default(103),
  transparent: z.boolean().default(true),

  zona: z.string().default("400,145,1700,312"),

  centrosX: z.string().default("616,1051,1488"),

  scrim: z.number().default(0),

  fBancadaDur: z.number().default(14),
  fNos: z.number().default(12),
  staggerNo: z.number().default(4),
  fRespiro: z.number().default(28),
  fCursor: z.number().default(34),
  fGiro: z.number().default(57),
  fGiroAssenta: z.number().default(63),
  fArco1: z.number().default(81),
  fArco2: z.number().default(84),
  fArco3: z.number().default(86),
  fArcoDur: z.number().default(8),
  fPulso: z.number().default(95),

  noW: z.number().default(132),
  noH: z.number().default(78),
  bancadaMargem: z.number().default(120),
  grausGiro: z.number().default(5),
  respiroAmp: z.number().default(0.016),

  corTinta: z.string().default("#1A1D24"),
  corPulso: z.string().default(KIN.gold),
  traco: z.number().default(3),
  tracoPulso: z.number().default(8),
  contornoPulso: z.number().default(2.5),
  caudaMin: z.number().default(0.045),
  caudaMax: z.number().default(0.20),

  shake: z.number().default(2),
  pulseImpacto: z.number().default(0.08),
  ricocheteN: z.number().default(10),

  ricocheteX: z.number().default(150),
  ricocheteY: z.number().default(52),

  pingEsc: z.number().default(1.55),

  engoleF: z.number().default(6),
  fadeSaidaF: z.number().default(5),
});
type Props = z.infer<typeof malhaSemCentroSchema>;
export const malhaSemCentroDefaults: Props = malhaSemCentroSchema.parse({});

const parseCentros = (s: string, x0: number): [number, number, number] => {
  const n = (s || "").split(",").map((v) => Number(v.trim()));
  const ok = n.length === 3 && n.every((v) => Number.isFinite(v));
  const abs = ok ? n : [616, 1051, 1488];
  return [abs[0] - x0, abs[1] - x0, abs[2] - x0];
};

export const MotionMalhaSemCentro: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zona = parseCaixa(p.zona, ZONA_PADRAO);
  const ZW = zona[2] - zona[0];
  const ZH = zona[3] - zona[1];
  const cx = parseCentros(p.centrosX, zona[0]);

  const fade = interpolate(frame, [0, 6, p.durF - p.fadeSaidaF, p.durF], [0, 1, 1, 0], clamp);
  const { shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: p.shake,
    pulse: p.pulseImpacto,
  });

  const meiaW = p.noW / 2;
  const topo = BASE_Y - p.noH;

  const bancadaX0 = cx[0] - meiaW - p.bancadaMargem;
  const bancadaX1 = cx[2] + meiaW + p.bancadaMargem;
  const bancadaProg = interpolate(frame, [0, p.fBancadaDur], [0, 1], { ...clamp, easing: OUT });

  const respiroRamp = interpolate(frame, [p.fRespiro, p.fRespiro + 6], [0, 1], clamp);
  const respiro = 1 + p.respiroAmp * respiroRamp * Math.sin((frame - p.fRespiro) / 6.5);

  const giroSpring = spring({
    frame: frame - p.fGiro,
    fps,
    config: { damping: 11, mass: 0.4, stiffness: 260 },
    durationInFrames: Math.max(4, p.fGiroAssenta - p.fGiro + 4),
  });

  const giroDe = (i: number) => (i === 2 ? -p.grausGiro : p.grausGiro) * giroSpring;

  const nasce = (i: number) =>
    spring({
      frame: frame - p.fNos - i * p.staggerNo,
      fps,
      config: { damping: 13, mass: 0.45, stiffness: 220 },
    });

  const vivoInterno = (i: number) =>
    interpolate(frame, [p.fCursor + i * 2, p.fCursor + i * 2 + 5], [0, 1], { ...clamp, easing: OUT });
  const piscaOn = frame >= p.fCursor + 2 && Math.floor((frame - p.fCursor - 2) / 8) % 2 === 0;

  const arcoCurto = (a: number, b: number) =>
    `M ${a} ${ARCO_Y} Q ${(a + b) / 2} ${2 * APICE_CURTO - ARCO_Y} ${b} ${ARCO_Y}`;
  const arcos: { d: string; f: number }[] = [
    { d: arcoCurto(cx[0] + 50, cx[1] - 50), f: p.fArco1 },
    { d: arcoCurto(cx[1] + 50, cx[2] - 50), f: p.fArco2 },
    {

      d: `M ${cx[2] + 30} ${ARCO_Y} Q ${(cx[0] + cx[2]) / 2} ${2 * APICE_LONGO - ARCO_Y} ${cx[0] - 30} ${ARCO_Y}`,
      f: p.fArco3,
    },
  ];
  const desenho = (f0: number) =>
    interpolate(frame, [f0, f0 + p.fArcoDur], [0, 1], { ...clamp, easing: OUT });

  const tPulso = interpolate(frame, [p.fPulso, p.impactFrame], [0, 1], { ...clamp, easing: CORRE });

  const tEngole = interpolate(frame - p.impactFrame, [0, p.engoleF], [0, 1], { ...clamp, easing: OUT });
  const cauda = Math.max(
    0.001,
    interpolate(tPulso, [0, 0.4, 1], [p.caudaMin, p.caudaMax, p.caudaMax * 0.9], clamp) * (1 - tEngole),
  );

  const offset = cauda - tPulso;
  const pulsoVivo = frame >= p.fPulso && frame <= p.impactFrame + p.engoleF;

  const pingOp = interpolate(frame - p.impactFrame, [-1, 0, 1, 11], [0, 0.85, 1, 0], clamp);
  const pingEsc = interpolate(frame - p.impactFrame, [0, 11], [1, p.pingEsc], { ...clamp, easing: OUT });
  const ricoche = (i: number, k: number) => {
    const a = (k / p.ricocheteN) * Math.PI * 2 + 0.3 + i * 1.1;
    const s = spring({
      frame: frame - p.impactFrame - (k % 3),
      fps,
      config: { damping: 15, mass: 0.4, stiffness: 120 },
    });

    const r0x = meiaW + 10;
    const r0y = p.noH / 2 + 5;
    return {
      x: Math.cos(a) * (r0x + s * (p.ricocheteX - r0x)),
      y: Math.sin(a) * (r0y + s * (p.ricocheteY - r0y)) - s * 8,
      op: interpolate(s, [0, 0.2, 1], [0, 1, 0], clamp),
      r: interpolate(s, [0, 1], [4.2, 1.4], clamp),
    };
  };

  const No: React.FC<{ i: number }> = ({ i }) => {
    const n = nasce(i);
    if (n <= 0.001) return null;
    const x = cx[i];
    const esc = interpolate(n, [0, 1], [0.6, 1], { ...clamp, easing: SNAP }) * respiro * (1 + pulse);
    const op = interpolate(n, [0, 0.5], [0, 1], clamp);
    const dentro = vivoInterno(i);
    return (
      <g
        opacity={op}
        transform={`translate(${x} ${BASE_Y}) rotate(${giroDe(i)}) scale(${esc}) translate(${-x} ${-BASE_Y})`}
      >
        <rect
          x={x - meiaW}
          y={topo}
          width={p.noW}
          height={p.noH}
          rx={9}
          fill="none"
          stroke={p.corTinta}
          strokeWidth={p.traco}
        />
        <line
          x1={x - meiaW}
          y1={topo + 22}
          x2={x + meiaW}
          y2={topo + 22}
          stroke={p.corTinta}
          strokeWidth={p.traco - 1}
        />
        {[-52, -40, -28].map((dx) => (
          <circle
            key={dx}
            cx={x + dx}
            cy={topo + 11}
            r={3.2}
            fill="none"
            stroke={p.corTinta}
            strokeWidth={2}
          />
        ))}
        {dentro > 0.01 && (
          <g opacity={dentro}>
            <path
              d={`M ${x - 48} ${topo + 36} l 12 8 l -12 8`}
              fill="none"
              stroke={p.corTinta}
              strokeWidth={p.traco}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1={x - 48}
              y1={topo + 68}
              x2={x + 18}
              y2={topo + 68}
              stroke={p.corTinta}
              strokeWidth={p.traco - 0.5}
              opacity={0.55}
            />
            {piscaOn && (
              <rect x={x - 28} y={topo + 33} width={14} height={22} fill={p.corTinta} />
            )}
          </g>
        )}
      </g>
    );
  };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco
        caixa={zona}
        foco={[0, 0, ZW, ZH]}
        intensity={p.scrim}
        scrimOp={fade}
        shakeX={shakeX}
        shakeY={shakeY}
      >
        <g opacity={fade}>
          <line
            x1={bancadaX0}
            y1={BASE_Y}
            x2={interpolate(bancadaProg, [0, 1], [bancadaX0, bancadaX1], clamp)}
            y2={BASE_Y}
            stroke={p.corTinta}
            strokeWidth={p.traco}
            strokeLinecap="round"
          />
          {cx.map((x, i) => {
            const chegou = interpolate(
              bancadaProg,
              [(x - bancadaX0) / (bancadaX1 - bancadaX0), (x - bancadaX0) / (bancadaX1 - bancadaX0) + 0.12],
              [0, 1],
              clamp,
            );
            return (
              <line
                key={i}
                x1={x}
                y1={BASE_Y}
                x2={x}
                y2={BASE_Y + (PE_Y - BASE_Y) * chegou}
                stroke={p.corTinta}
                strokeWidth={p.traco - 0.5}
                strokeLinecap="round"
              />
            );
          })}

          {arcos.map((a, i) => {
            const d = desenho(a.f);
            if (d <= 0.001) return null;
            return (
              <path
                key={i}
                d={a.d}
                pathLength={1}
                fill="none"
                stroke={p.corTinta}
                strokeWidth={p.traco}
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset={1 - d}
              />
            );
          })}

          <No i={0} />
          <No i={1} />
          <No i={2} />

          {pulsoVivo &&
            [arcos[1].d, arcos[2].d].map((d, i) => (
              <g key={i} opacity={fade}>
                <path
                  d={d}
                  pathLength={1}
                  fill="none"
                  stroke={p.corTinta}
                  strokeWidth={p.tracoPulso + p.contornoPulso * 2}
                  strokeLinecap="round"
                  strokeDasharray={`${cauda} 2`}
                  strokeDashoffset={offset}
                />
                <path
                  d={d}
                  pathLength={1}
                  fill="none"
                  stroke={p.corPulso}
                  strokeWidth={p.tracoPulso}
                  strokeLinecap="round"
                  strokeDasharray={`${cauda} 2`}
                  strokeDashoffset={offset}
                />
              </g>
            ))}

          {pingOp > 0.01 &&
            cx.map((x, i) => (
              <g
                key={i}
                transform={`translate(${x} ${BASE_Y}) rotate(${giroDe(i)}) scale(${pingEsc}) translate(${-x} ${-BASE_Y})`}
                opacity={pingOp * fade}
              >
                <rect
                  x={x - meiaW}
                  y={topo}
                  width={p.noW}
                  height={p.noH}
                  rx={9}
                  fill="none"
                  stroke={p.corTinta}
                  strokeWidth={interpolate(pingEsc, [1, p.pingEsc], [5, 1.2], clamp)}
                />
                <rect
                  x={x - meiaW}
                  y={topo}
                  width={p.noW}
                  height={p.noH}
                  rx={9}
                  fill="none"
                  stroke={p.corPulso}
                  strokeWidth={interpolate(pingEsc, [1, p.pingEsc], [2.4, 0.7], clamp)}
                />
              </g>
            ))}
          {frame >= p.impactFrame &&
            cx.map((x, i) => (
              <g key={i} opacity={fade}>
                {Array.from({ length: p.ricocheteN }, (_, k) => {
                  const r = ricoche(i, k);
                  return r.op <= 0.01 ? null : (
                    <circle
                      key={k}
                      cx={x + r.x}
                      cy={BASE_Y - p.noH / 2 + r.y}
                      r={r.r}
                      fill={p.corTinta}
                      opacity={r.op}
                    />
                  );
                })}
              </g>
            ))}
        </g>
      </Palco>
    </AbsoluteFill>
  );
};
