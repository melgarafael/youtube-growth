import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, PISO, SNAP, SUCK, useImpact } from "./fx";
import {
  arcoPath, celulaXY, comprimentoArco, COR, pontoNoArco, Regua, ScrimBox,
} from "./agendaJanela";
import { contornoDe, Par, Rastro, Rot } from "./kitB3";

const GRADE = { w: 90, h: 30, gap: 5, n: 3, y: 30 } as const;
const ESQ = { x: 15, y: GRADE.y, eixo: "vertical" as const, w: GRADE.w, h: GRADE.h, gap: GRADE.gap };
const DIR = { x: 200, y: GRADE.y, eixo: "vertical" as const, w: GRADE.w, h: GRADE.h, gap: GRADE.gap };
const CEL_VIVA = 1;

const IDA_A: [number, number] = [105, 72];
const IDA_C: [number, number] = [200, 72];
const IDA_TOP = 12;
const VOL_A: [number, number] = [200, 90];
const VOL_C: [number, number] = [105, 90];
const VOL_TOP = 150;

const FALHA_CX = 152.5;
const FALHA_W = 14;

const ROT_Y = 182;
const TALO_X = 245;

const tNoX = (a: [number, number], c: [number, number], x: number) => (x - a[0]) / (c[0] - a[0]);
const yNoX = (a: [number, number], c: [number, number], topo: number, x: number) =>
  pontoNoArco(a, c, topo, tNoX(a, c, x)).y;

const B = {
  grades: 0,
  laco: 3,
  parte: 12,
  corre: 13,
  pendura: 9,
  volta: 55,
  falha: 83,
  solda: 114,
} as const;

export const circuitoCortadoNoVaoSchema = z.object({
  durF: z.number().default(126),
  impactFrame: z.number().default(B.parte),
  transparent: z.boolean().default(true),
  x: z.number().default(1600),
  y: z.number().default(16),
  w: z.number().default(300),
  h: z.number().default(204),
  scrimOp: z.number().default(0),
  fadeOutF: z.number().default(5),
  faseVoltaF: z.number().default(B.volta),
  falhaF: z.number().default(B.falha),
  soldaF: z.number().default(B.solda),
  rotuloCalendar: z.string().default(""),
});
export type CircuitoCortadoNoVaoProps = z.infer<typeof circuitoCortadoNoVaoSchema>;
export const circuitoCortadoNoVaoDefaults: CircuitoCortadoNoVaoProps =
  circuitoCortadoNoVaoSchema.parse({});

const Perna: React.FC<{
  a: [number, number]; c: [number, number]; topo: number;
  cor: string; p: number; w?: number; opacity?: number;

  seg?: number;
}> = ({ a, c, topo, cor, p, w = 4, opacity = 1, seg = 0 }) => {
  const L = comprimentoArco(a, c, topo);
  const q = Math.max(0, Math.min(1, p));
  return (
    <Par cor={cor} w={w} opacity={opacity}>
      <path d={arcoPath(a, c, topo)}
        strokeDasharray={seg > 0 ? `${seg} ${L}` : L}
        strokeDashoffset={seg > 0 ? seg - q * (L + seg) : L * (1 - q)} />
    </Par>
  );
};

const Grade: React.FC<{
  geo: typeof ESQ; cor: string; p: number; opacity?: number; filtro?: string;
}> = ({ geo, cor, p, opacity = 1, filtro }) => {
  const ct = contornoDe(cor);
  if (opacity <= 0.005) return null;
  return (
    <g opacity={opacity}>
      <Regua {...geo} n={GRADE.n} p={p} stroke={3 + ct.extra * 2} cor={ct.c} corBloco={ct.c} />
      <g filter={filtro}>
        <Regua {...geo} n={GRADE.n} p={p} stroke={3} cor={cor} corBloco={cor} />
      </g>
    </g>
  );
};

const Ponta: React.FC<{ px: number; py: number; dir: number; cor: string; op: number }> = ({
  px, py, dir, cor, op,
}) => {
  if (op <= 0.01) return null;
  const d = (k: number) => px - dir * k;
  return (
    <Par cor={cor} w={2.4} opacity={op}>
      <polyline points={`${d(11)},${py - 5} ${d(6)},${py - 1} ${d(9)},${py + 2} ${d(1)},${py + 5}`} />
    </Par>
  );
};

const Pacote: React.FC<{
  px: number; py: number; vx: number; vy: number; cor: string; s: number; op: number;
}> = ({ px, py, vx, vy, cor, s, op }) => {
  if (op <= 0.01) return null;
  return (
    <g opacity={op}>
      <Rastro x={px} y={py} vx={vx} vy={vy} cor={cor} r={8} n={4} />
      <g transform={`translate(${px} ${py}) scale(${s})`}>
        <Par cor={cor} w={2.4} preenche>
          <rect x={-17} y={-8} width={34} height={16} rx={3} />
        </Par>
      </g>
    </g>
  );
};

export const MotionCircuitoCortadoNoVao: React.FC<CircuitoCortadoNoVaoProps> = ({
  durF, impactFrame, transparent, x, y, w, h, scrimOp, fadeOutF,
  faseVoltaF, falhaF, soldaF, rotuloCalendar,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "ccv";
  const imp = useImpact(frame, fps, soldaF, { shake: 3, pulse: 0.1, flashDur: 7 });

  const entrada = interpolate(frame, [0, 4], [0, 1], clamp);
  const saida = interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp);
  const fade = entrada * saida;
  const succao = interpolate(frame, [durF - 3, durF], [1, 0.9], { ...clamp, easing: SUCK });

  const pEsq = interpolate(frame, [B.grades, B.grades + 8], [0, 1], { ...clamp, easing: SNAP });
  const pDir = interpolate(frame, [B.grades + 3, B.grades + 11], [0, 1], { ...clamp, easing: SNAP });

  const pLaco = interpolate(frame, [B.laco, B.laco + 8], [0, 1], { ...clamp, easing: OUT });
  const respira = 0.82 + 0.18 * Math.sin((frame - B.laco) * 0.34);
  const vivo = frame < falhaF ? respira : 1;

  const atraiF = soldaF - 10;
  const abre = interpolate(frame, [falhaF - 5, falhaF], [0, 1], { ...clamp, easing: SUCK });
  const fecha = interpolate(frame, [atraiF, soldaF], [1, 0], { ...clamp, easing: SUCK });
  const vao = FALHA_W * abre * (frame >= atraiF ? fecha : 1);
  const xL = FALHA_CX - vao / 2;
  const xR = FALHA_CX + vao / 2;
  const opFalha = interpolate(frame, [falhaF - 5, falhaF - 2, soldaF - 2, soldaF], [0, 1, 1, 0], clamp);

  const flashFalha = interpolate(frame, [falhaF - 1, falhaF, falhaF + 4], [0, 0.9, 0], clamp);
  const faisca = interpolate(frame, [soldaF - 1, soldaF, soldaF + 5], [0, 1, 0], clamp);

  const celE = celulaXY(CEL_VIVA, ESQ);
  const celD = celulaXY(CEL_VIVA, DIR);
  const encheE = interpolate(frame, [impactFrame - 6, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const tIda = interpolate(frame, [impactFrame, impactFrame + B.corre],
    [0, tNoX(IDA_A, IDA_C, FALHA_CX - 7)], { ...clamp, easing: SUCK });
  const pIda = pontoNoArco(IDA_A, IDA_C, IDA_TOP, tIda);
  const pIdaAnt = pontoNoArco(IDA_A, IDA_C, IDA_TOP, Math.max(0, tIda - 0.05));
  const idaCai = impactFrame + B.corre + B.pendura;
  const morreIda = interpolate(frame, [idaCai, idaCai + 8], [0, 1], { ...clamp, easing: SUCK });
  const opIda = frame < impactFrame ? 0 : 1 - morreIda;
  const sIda = interpolate(morreIda, [0, 1], [1, 0.12]);

  const encheD = interpolate(frame, [faseVoltaF - 6, faseVoltaF], [0, 1], { ...clamp, easing: SUCK });
  const tVol = interpolate(frame, [faseVoltaF, faseVoltaF + B.corre],
    [0, tNoX(VOL_A, VOL_C, FALHA_CX + 7)], { ...clamp, easing: SUCK });
  const pVol = pontoNoArco(VOL_A, VOL_C, VOL_TOP, tVol);
  const pVolAnt = pontoNoArco(VOL_A, VOL_C, VOL_TOP, Math.max(0, tVol - 0.05));

  const morreVol = interpolate(frame, [falhaF - 6, falhaF], [0, 1], { ...clamp, easing: SUCK });
  const opVol = frame < faseVoltaF ? 0 : 1 - morreVol;
  const sVol = interpolate(morreVol, [0, 1], [1, 0.12]);

  const anel = interpolate(frame, [soldaF, soldaF + 6], [0, 1], { ...clamp, easing: OUT });
  const pLoop = interpolate(frame, [soldaF, soldaF + 8], [0, 1], { ...clamp, easing: OUT });
  const gIda = Math.min(1, pLoop * 2);
  const gVol = Math.max(0, pLoop * 2 - 1);
  const dot = gVol > 0
    ? pontoNoArco(VOL_A, VOL_C, VOL_TOP, gVol)
    : pontoNoArco(IDA_A, IDA_C, IDA_TOP, gIda);

  const yIdaCorte = yNoX(IDA_A, IDA_C, IDA_TOP, xL);
  const yVolCorte = yNoX(VOL_A, VOL_C, VOL_TOP, xL);

  const rotOp = interpolate(frame, [B.grades + 2, B.grades + 8], [0, 1], clamp) * fade;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
        <ScrimBox x={0} y={0} w={w} h={h} fadeL={36} fadeR={36} fadeT={30} fadeB={30}
          op={scrimOp * fade} />
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}
          style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <GlowDefs id={G} std={2.4} />
            <radialGradient id={`fl-${G}`}>
              <stop offset="0%" stopColor={COR.ok} stopOpacity={0.95} />
              <stop offset="100%" stopColor={COR.ok} stopOpacity={0} />
            </radialGradient>
            <radialGradient id={`fr-${G}`}>
              <stop offset="0%" stopColor={COR.falha} stopOpacity={0.9} />
              <stop offset="100%" stopColor={COR.falha} stopOpacity={0} />
            </radialGradient>
            <mask id={`cut-${G}`}>
              <rect x={0} y={0} width={w} height={h} fill="#fff" />
              {vao > 0.2 && <rect x={xL} y={0} width={vao} height={h} fill="#000" />}
            </mask>
          </defs>

          <g opacity={fade}
            transform={`translate(${w / 2 + imp.shakeX} ${h / 2 + imp.shakeY}) scale(${succao * (1 + imp.pulse * 0.4)}) translate(${-w / 2} ${-h / 2})`}>

            <g mask={`url(#cut-${G})`} opacity={vivo}>
              <Perna a={IDA_A} c={IDA_C} topo={IDA_TOP} cor={COR.corpo} p={pLaco} />
              <Perna a={VOL_A} c={VOL_C} topo={VOL_TOP} cor={COR.ia} p={pLaco} />
              {gIda > 0 && gIda < 1 && (
                <Perna a={IDA_A} c={IDA_C} topo={IDA_TOP} cor={COR.ok} p={gIda} w={5} seg={46} />
              )}
              {gVol > 0 && (
                <Perna a={VOL_A} c={VOL_C} topo={VOL_TOP} cor={COR.ok} p={gVol} w={5} seg={46} />
              )}
            </g>

            {pLoop > 0 && pLoop < 1 && (
              <g filter={`url(#${G})`}>
                <circle cx={dot.x} cy={dot.y} r={7} fill={COR.ok} />
                <circle cx={dot.x} cy={dot.y} r={12} fill="none" stroke={COR.ok}
                  strokeWidth={2} opacity={0.5} />
              </g>
            )}

            <Ponta px={xL} py={yIdaCorte} dir={1} cor={COR.corpo} op={opFalha} />
            <Ponta px={xR} py={yIdaCorte} dir={-1} cor={COR.corpo} op={opFalha} />
            <Ponta px={xL} py={yVolCorte} dir={1} cor={COR.ia} op={opFalha} />
            <Ponta px={xR} py={yVolCorte} dir={-1} cor={COR.ia} op={opFalha} />

            {opFalha > 0.01 && (
              <Par cor={COR.falha} w={2.6} opacity={opFalha * 0.9}>
                <line x1={FALHA_CX} y1={yIdaCorte - 7} x2={FALHA_CX} y2={yVolCorte + 7}
                  strokeDasharray="7 9" />
              </Par>
            )}

            <Grade geo={ESQ} cor={COR.corpo} p={pEsq} filtro={`url(#${G})`} />
            <Grade geo={DIR} cor={COR.ia} p={pDir} filtro={`url(#${G})`} />

            {encheE > 0.01 && frame < impactFrame && (
              <Par cor={COR.corpo} w={1.5} opacity={encheE} preenche>
                <rect x={celE.x + 4} y={celE.y + 4} width={celE.w - 8} height={celE.h - 8} rx={3} />
              </Par>
            )}
            {encheD > 0.01 && frame < faseVoltaF && (
              <Par cor={COR.ia} w={1.5} opacity={encheD} preenche>
                <rect x={celD.x + 4} y={celD.y + 4} width={celD.w - 8} height={celD.h - 8} rx={3} />
              </Par>
            )}

            <Pacote px={pIda.x} py={pIda.y} vx={pIda.x - pIdaAnt.x} vy={pIda.y - pIdaAnt.y}
              cor={COR.corpo} s={sIda} op={opIda} />
            <Pacote px={pVol.x} py={pVol.y} vx={pVol.x - pVolAnt.x} vy={pVol.y - pVolAnt.y}
              cor={COR.ia} s={sVol} op={opVol} />

            {frame >= soldaF && anel < 1 && [yIdaCorte, yVolCorte].map((cy, i) => (
              <circle key={i} cx={FALHA_CX} cy={cy} r={6 + anel * 26} fill="none"
                stroke={COR.ok} strokeWidth={3.4 * (1 - anel * 0.8)} opacity={1 - anel}
                filter={`url(#${G})`} />
            ))}

            {rotuloCalendar !== "" && (
              <>
                <Par cor={COR.ia} w={2.4} opacity={rotOp}>
                  <line x1={TALO_X} y1={GRADE.y + GRADE.n * GRADE.h + (GRADE.n - 1) * GRADE.gap}
                    x2={TALO_X} y2={ROT_Y - 16} />
                </Par>
                <Rot t={rotuloCalendar} x={290} y={ROT_Y} fs={PISO} o={rotOp} anchor="end" />
              </>
            )}

            {flashFalha > 0.005 && (
              <ellipse cx={FALHA_CX} cy={(yIdaCorte + yVolCorte) / 2} rx={62} ry={92}
                fill={`url(#fr-${G})`} style={{ mixBlendMode: "screen" }} opacity={flashFalha} />
            )}
            {(faisca > 0.005 || imp.flash > 0.005) && (
              <ellipse cx={FALHA_CX} cy={(yIdaCorte + yVolCorte) / 2} rx={74} ry={100}
                fill={`url(#fl-${G})`} opacity={Math.max(faisca * 0.9, imp.flash)}
                style={{ mixBlendMode: "screen" }} />
            )}
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
