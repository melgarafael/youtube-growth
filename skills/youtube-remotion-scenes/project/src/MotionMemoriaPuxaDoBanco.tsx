import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { Camadas, SiloWire, type Estado } from "./bancoDeDados";
import { BalaoFala, FIO, Fio, NoBalao, Vao, nosDoFull, stagger } from "./fioDoAssunto";
import { KIN, OUT, Ricochet, SNAP, SUCK, Vignette, clamp, useImpact } from "./fx";

export const memoriaPuxaDoBancoSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  scrimOp: z.number(),

  fadeOutF: z.number(),

  fAcende: z.number(),
  fVao: z.number(),
  fOi: z.number(),
  fMergulha: z.number(),
  fHistorico: z.number(),

  rotuloVao: z.string(),
  rotuloPx: z.number(),

  nFichas: z.number(),

  siloK: z.number(),
  siloX: z.number(),
  siloY: z.number(),
});

type Props = z.infer<typeof memoriaPuxaDoBancoSchema>;

export const memoriaPuxaDoBancoDefaults: Props = {
  durF: 288,
  impactFrame: 241,
  transparent: true,
  scrimOp: 0.92,
  fadeOutF: 10,
  fAcende: 12,
  fVao: 91,
  fOi: 164,
  fMergulha: 180,
  fHistorico: 265,
  rotuloVao: "",
  rotuloPx: 68,
  nFichas: 7,
  siloK: 0.85,
  siloX: 866.5,
  siloY: 538.75,
};

const NOS = nosDoFull();
const VAO = FIO.full.vao;
const LANE = FIO.full.lane;
const DESVIO = FIO.full.desvioY;
const NO_R = 16;
const AFASTA_PX = 26;

const yFio = (x: number): number => {
  for (let i = 1; i < NOS.length; i++) {
    const a = NOS[i - 1]!;
    const b = NOS[i]!;
    if (x <= b.x) return interpolate(x, [a.x, b.x], [a.y, b.y], clamp);
  }
  return NOS[NOS.length - 1]!.y;
};

const PONTA_E = yFio(VAO.x1 + AFASTA_PX);
const PONTA_D = yFio(VAO.x2 - AFASTA_PX);

const D_DESVIO =
  `M ${VAO.x1} ${PONTA_E} C ${VAO.x1 + 10} ${DESVIO - 40}, ${VAO.x1 + 60} ${DESVIO}, ` +
  `${VAO.x1 + 110} ${DESVIO} L ${VAO.x2 - 110} ${DESVIO} C ${VAO.x2 - 60} ${DESVIO}, ` +
  `${VAO.x2 - 10} ${DESVIO - 40}, ${VAO.x2} ${PONTA_D}`;

const POEIRA = [
  { x: 742, y: 268, v: 5 }, { x: 828, y: 316, v: 3 }, { x: 905, y: 262, v: 6 },
  { x: 986, y: 322, v: 4 }, { x: 1064, y: 276, v: 5 }, { x: 1148, y: 310, v: 3 },
  { x: 1190, y: 284, v: 6 },
];

const Metade: React.FC<{ acende: number; dx: number; clip?: string }> = ({ acende, dx, clip }) => (
  <g clipPath={clip} >
    <g transform={`translate(${dx} 0)`}>
      <Fio nos={NOS} p={1} opacity={0.55} />
      {acende > 0.002 && <Fio nos={NOS} p={acende} opacity={0.95} />}
    </g>
  </g>
);

export const MotionMemoriaPuxaDoBanco: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: 3, pulse: 0.1 });

  const acende = interpolate(frame - p.fAcende, [0, 14], [0, 1], { ...clamp, easing: OUT });

  const siloDraw = interpolate(frame - p.fAcende, [0, 10], [0, 1], { ...clamp, easing: OUT });

  const abre = interpolate(frame - p.fVao, [0, 8], [0, 1], { ...clamp, easing: SUCK });
  const rot = interpolate(frame - p.fVao, [0, 10], [0, 1], { ...clamp, easing: SNAP });
  const rotPulso = interpolate(frame - p.fVao, [0, 4, 12], [0, 1, 0], clamp);

  const pousa = interpolate(frame - p.fOi, [0, 3], [0, 1], { ...clamp, easing: SNAP });
  const anel = interpolate(frame - p.fOi, [3, 8], [0, 1], clamp);

  const mergulho = interpolate(frame - p.fMergulha, [0, 10], [0, 1], { ...clamp, easing: SUCK });

  const camada = (i: number) =>
    interpolate(frame - p.impactFrame - i * 3, [-8, 0], [0, 1], { ...clamp, easing: OUT });

  const fichaT = (i: number) => stagger(frame - p.fHistorico, i, 1.5, 5);
  const cascata = (i: number) => stagger(frame - p.fHistorico, i, 2, 6);
  const desvio = interpolate(frame - p.fHistorico, [0, 13], [0, 1], { ...clamp, easing: OUT });

  const respira = interpolate(frame - (p.durF - p.fadeOutF - 6), [0, 3, 6], [0, 1, 0], clamp);
  const sug = interpolate(frame - (p.durF - p.fadeOutF), [0, p.fadeOutF], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const esc = (1 + 0.03 * respira) * (1 - 0.88 * sug);
  const ancX = interpolate(sug, [0, 1], [960, 310]);
  const ancY = interpolate(sug, [0, 1], [540, 85]);

  const flashOn = frame >= p.impactFrame && frame <= p.impactFrame + 1;
  const K = p.siloK;
  const bocaX = p.siloX + 110 * K;
  const bocaY = p.siloY + 46 * K;

  const est = (i: number, nasc: number): Estado => {
    const lit = camada(i);
    return { dy: 0, op: nasc * (0.28 + 0.72 * lit), lit, dx: 0 };
  };
  const fichas = Array.from({ length: 6 }, () => est(0, siloDraw));
  const baloes = Array.from({ length: 20 }, () => est(1, siloDraw));
  const pulsos = Array.from({ length: 4 }, () => est(2, siloDraw));
  const agenda = Array.from({ length: 6 }, (): Estado => ({ dy: 0, op: 0, lit: 0 }));

  return (
    <AbsoluteFill style={{ backgroundColor: `rgba(11,13,18,${p.scrimOp})` }}>
      <Vignette color={KIN.gold} />
      <AbsoluteFill
        style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <clipPath id="mpb-esq">
              <rect x={0} y={0} width={VAO.x1} height={1080} />
            </clipPath>
            <clipPath id="mpb-dir">
              <rect x={VAO.x2} y={0} width={1920 - VAO.x2} height={1080} />
            </clipPath>
          </defs>

          <g
            transform={`translate(${ancX * (1 - esc)} ${ancY * (1 - esc)}) scale(${esc})`}
            opacity={1}
          >
            {abre <= 0.002 ? (
              <Metade acende={acende} dx={0} />
            ) : (
              <>
                <Metade acende={acende} dx={-AFASTA_PX * abre} clip="url(#mpb-esq)" />
                <Metade acende={acende} dx={AFASTA_PX * abre} clip="url(#mpb-dir)" />
              </>
            )}

            {abre > 0.002 && (
              <>
                <Vao x1={VAO.x1} x2={VAO.x2} y={LANE} h={52} fase="buraco" t={abre} />
                <g opacity={abre * 0.55}>
                  {POEIRA.map((d, i) => (
                    <circle
                      key={i}
                      cx={d.x}
                      cy={d.y + ((frame - p.fVao) * d.v) / 30}
                      r={2.4}
                      fill={KIN.gold}
                      opacity={0.5}
                    />
                  ))}
                </g>
              </>
            )}

            {desvio > 0.004 && (
              <g>
                <path
                  d={D_DESVIO}
                  fill="none"
                  stroke={KIN.gold}
                  strokeWidth={FIO.stroke * 7}
                  strokeOpacity={0.16}
                  strokeLinecap="round"
                  pathLength={1000}
                  strokeDasharray={1000}
                  strokeDashoffset={1000 * (1 - desvio)}
                />
                <path
                  d={D_DESVIO}
                  fill="none"
                  stroke={KIN.gold}
                  strokeWidth={FIO.stroke * 1.9}
                  strokeLinecap="round"
                  pathLength={1000}
                  strokeDasharray={1000}
                  strokeDashoffset={1000 * (1 - desvio)}
                />
              </g>
            )}

            {NOS.map((n, i) => {

              const noVao = i === 2;
              if (noVao && abre > 0.002 && desvio < 0.55) return null;
              const dx = i < 2 ? -AFASTA_PX * abre : i > 2 ? AFASTA_PX * abre : 0;
              const pos =
                noVao && desvio >= 0.55 ? { x: 960, y: DESVIO } : { x: n.x + dx, y: n.y };
              return (
                <NoBalao
                  key={i}
                  x={pos.x}
                  y={pos.y}
                  estado="aceso"
                  r={NO_R}
                  t={1}
                  opacity={0.42 + 0.58 * cascata(i)}
                  brilho={cascata(i)}
                />
              );
            })}

            {rot > 0.004 && p.rotuloVao !== "" && (
              <g
                transform={
                  `translate(${FIO.full.rotulo.x} ${FIO.full.rotulo.y}) ` +
                  `scale(${interpolate(rot, [0, 0.62, 1], [0.5, 1.2, 1], { ...clamp, easing: SNAP })}) ` +
                  `translate(${-FIO.full.rotulo.x} ${-FIO.full.rotulo.y})`
                }
                opacity={rot}
              >
                <text
                  x={FIO.full.rotulo.x}
                  y={FIO.full.rotulo.y}
                  textAnchor="middle"
                  fontFamily="Inter, sans-serif"
                  fontWeight={800}
                  fontSize={p.rotuloPx}
                  fill={KIN.gold}
                  opacity={0.22 + 0.6 * rotPulso}
                  stroke={KIN.gold}
                  strokeWidth={10}
                  strokeOpacity={0.1 + 0.16 * rotPulso}
                >
                  {p.rotuloVao}
                </text>
                <text
                  x={FIO.full.rotulo.x}
                  y={FIO.full.rotulo.y}
                  textAnchor="middle"
                  fontFamily="Inter, sans-serif"
                  fontWeight={800}
                  fontSize={p.rotuloPx}
                  fill={KIN.gold}
                >
                  {p.rotuloVao}
                </text>
              </g>
            )}

            {siloDraw > 0.004 && (
              <g transform={`translate(${p.siloX} ${p.siloY}) scale(${K})`}>
                <SiloWire
                  draw={siloDraw}
                  lit={0.25 + 0.75 * Math.max(camada(0), camada(2)) + imp.pulse}
                  sw={5 / K / 1.6}
                />
                <Camadas
                  fichas={fichas}
                  baloes={baloes}
                  pulsos={pulsos}
                  agenda={agenda}
                  linhas={[siloDraw * 0.45, siloDraw * 0.45, siloDraw * 0.45, 0]}
                />
              </g>
            )}

            {pousa > 0.004 && (
              <g transform={`translate(0 ${interpolate(pousa, [0, 1], [-50, 0])})`}>
                <BalaoFala
                  x={VAO.x2 + 14}
                  y={LANE - 50}
                  w={170}
                  h={52}
                  estado="solido"
                  cor={KIN.green}
                  t={pousa}
                  caudaX={VAO.x2 + 24}
                />
              </g>
            )}
            {anel > 0.004 && anel < 1 && (
              <circle
                cx={VAO.x2 + 30}
                cy={PONTA_D}
                r={interpolate(anel, [0, 1], [14, 82])}
                fill="none"
                stroke={KIN.green}
                strokeWidth={4}
                opacity={1 - anel}
              />
            )}

            {mergulho > 0.004 && (
              <g>
                <path
                  d={`M ${VAO.x2 + 30} ${LANE + 14} C ${VAO.x2 + 10} ${DESVIO}, ${bocaX + 150} ${bocaY - 120}, ${bocaX} ${bocaY}`}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={14}
                  strokeOpacity={0.16 * (1 - 0.4 * mergulho)}
                  strokeLinecap="round"
                  pathLength={1000}
                  strokeDasharray="220 1000"
                  strokeDashoffset={220 - 1220 * mergulho}
                />
                <path
                  d={`M ${VAO.x2 + 30} ${LANE + 14} C ${VAO.x2 + 10} ${DESVIO}, ${bocaX + 150} ${bocaY - 120}, ${bocaX} ${bocaY}`}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={3.4}
                  strokeLinecap="round"
                  pathLength={1000}
                  strokeDasharray="220 1000"
                  strokeDashoffset={220 - 1220 * mergulho}
                />
              </g>
            )}

            {Array.from({ length: p.nFichas }, (_, i) => {
              const t = fichaT(i);
              if (t <= 0.01) return null;
              const alvoX = 1250 + i * 60 + AFASTA_PX * abre;
              const alvoY = yFio(1250 + i * 60);
              const e = interpolate(t, [0, 0.7, 1], [0, 1.08, 1], { ...clamp, easing: SNAP });
              const x = interpolate(e, [0, 1], [bocaX, alvoX]);
              const y = interpolate(e, [0, 1], [bocaY, alvoY]) + 30 * Math.sin(Math.PI * Math.min(1, t));
              const ang = 8 * (1 - Math.min(1, t));
              const st = 1 + Math.min(0.5, (1 - t) * 0.5);
              return (
                <g key={i} transform={`translate(${x} ${y}) rotate(${ang}) scale(1 ${st})`} opacity={Math.min(1, t * 2)}>
                  <rect x={-27} y={-17} width={54} height={34} rx={5} fill={KIN.gold} fillOpacity={0.12} />
                  <rect x={-27} y={-17} width={54} height={34} rx={5} fill="none" stroke={KIN.gold} strokeWidth={2.4} />
                  <rect x={-19} y={-9} width={30} height={4} rx={2} fill={KIN.gold} fillOpacity={0.7} />
                  <rect x={-19} y={1} width={20} height={4} rx={2} fill={KIN.gold} fillOpacity={0.45} />
                </g>
              );
            })}
          </g>
        </svg>
      </AbsoluteFill>

      {flashOn && (
        <AbsoluteFill
          style={{
            background:
              `radial-gradient(17% 19% at ${((bocaX / 1920) * 100).toFixed(1)}% ` +
              `${(((bocaY + 190) / 1080) * 100).toFixed(1)}%, ` +
              `rgba(255,255,255,${frame === p.impactFrame ? 0.6 : 0.22}), transparent 72%)`,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
      <div style={{ position: "absolute", left: bocaX - 100, top: bocaY + 120, width: 200, height: 200 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[KIN.green, KIN.gold]} count={12} spread={120} />
      </div>
    </AbsoluteFill>
  );
};
