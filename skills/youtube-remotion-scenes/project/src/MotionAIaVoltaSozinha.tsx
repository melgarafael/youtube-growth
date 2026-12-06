import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { OUT, SNAP, SUCK, clamp, KIN, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  Avatar,
  Bolha,
  GEO,
  Lane,
  MORTO,
  NoIa,
  POSE_ILHA,
  Rotulo,
  pontoNaLane,
  swDaPose,
} from "./avatarHumanoXIa";
import {
  CARD_XY,
  CardCaso,
  CasoDefs,
  Fenda,
  Ficha,
  LANE_CANON,
  Lacre,
  glowCaso,
  piscaFenda,
  poseCaso,
  voltaAoCliente,
} from "./casoTicket";
import { transf } from "./trioAgentesLoja";

export const aIaVoltaSozinhaSchema = z.object({
  durF: z.number().default(102),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(500),
  zonaH: z.number().default(300),
  scrimOp: z.number().default(0.84),

  scrimSangria: z.number().default(30),
  scrimFadeR: z.number().default(112),
  scrimFadeB: z.number().default(100),
  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(5),

  palcoX: z.number().default(26),
  palcoY: z.number().default(16),
  palcoW: z.number().default(372),
  palcoH: z.number().default(232),

  fSolda: z.number().default(20),

  fComEla: z.number().default(21),

  fLiberar: z.number().default(48),

  fEntrar: z.number().default(74),

  fSistema: z.number().default(92),
  uNo: z.number().default(0.07),
  uCliente: z.number().default(0.95),
  fendaU: z.number().default(GEO.lane.fendaU),
  avatarX: z.number().default(1548),
  avatarY: z.number().default(742),
  avatarTam: z.number().default(92),
  recuoDx: z.number().default(18),
  recuoDy: z.number().default(-24),
  avatarOpFinal: z.number().default(0.25),
  clienteR: z.number().default(13),
  rotuloIa: z.string().default(""),
  rotuloCliente: z.string().default(""),
});
export type AIaVoltaSozinhaProps = z.infer<typeof aIaVoltaSozinhaSchema>;
export const aIaVoltaSozinhaDefaults: AIaVoltaSozinhaProps = aIaVoltaSozinhaSchema.parse({});

const GID = "u708";

export const MotionAIaVoltaSozinha: React.FC<AIaVoltaSozinhaProps> = ({
  durF,
  impactFrame,
  transparent,
  zonaX,
  zonaY,
  zonaW,
  zonaH,
  scrimOp,
  scrimSangria,
  scrimFadeR,
  scrimFadeB,
  fadeInF,
  fadeOutF,
  palcoX,
  palcoY,
  palcoW,
  palcoH,
  fSolda,
  fComEla,
  fLiberar,
  fEntrar,
  fSistema,
  uNo,
  uCliente,
  fendaU,
  avatarX,
  avatarY,
  avatarTam,
  recuoDx,
  recuoDy,
  avatarOpFinal,
  clienteR,
  rotuloIa,
  rotuloCliente,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.6, pulse: 0.12 });

  const fade =
    interpolate(frame, [0, fadeInF], [0, 1], clamp) *
    interpolate(frame, [durF - fadeOutF - 1, durF - 2], [1, 0], clamp);

  const pose = poseCaso({ x: palcoX, y: palcoY, w: palcoW, h: palcoH });

  const sw = swDaPose(POSE_ILHA) / pose.escala;

  const pNo = pontoNaLane(LANE_CANON, uNo);
  const pCli = pontoNaLane(LANE_CANON, uCliente);
  const pFenda = pontoNaLane(LANE_CANON, fendaU);

  const fichaT = interpolate(frame, [2, 8], [0, 1], clamp);
  const fichaU = interpolate(frame, [4, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const fichaX = interpolate(fichaU, [0, 1], [CARD_XY.x + 148, pFenda.x]);
  const fichaY = interpolate(fichaU, [0, 1], [CARD_XY.y + 16, pFenda.y]);
  const engole = interpolate(frame, [impactFrame - 2, impactFrame + 5], [0, 1], { ...clamp, easing: SUCK });

  const solda = interpolate(frame, [impactFrame, fSolda], [0, 1], { ...clamp, easing: SUCK });
  const aberta = 1 - solda;

  const flashSolda = interpolate(frame, [fSolda - 1, fSolda, fSolda + 2], [0, 1, 0], clamp);

  const portinhola = interpolate(frame, [impactFrame, impactFrame + 12], [1, 0], { ...clamp, easing: OUT });
  const lacreV = interpolate(frame, [impactFrame, impactFrame + 10], [0.35, 0], clamp);

  const tBolha = interpolate(frame, [fComEla, fLiberar, fEntrar], [0, 0.55, 1], clamp);
  const vac = voltaAoCliente(tBolha);
  const uBolha = uNo + ((vac - 0.06) / 0.94) * (uCliente - uNo);
  const pBolha = pontoNaLane(LANE_CANON, uBolha);
  const bolhaOp = interpolate(frame, [fComEla, fComEla + 4, fEntrar - 3, fEntrar + 3], [0, 1, 1, 0], clamp);

  const recuo = interpolate(frame, [fComEla, fComEla + 9], [0, 1], { ...clamp, easing: OUT });
  const avatarOp = interpolate(frame, [fComEla, fComEla + 10], [1, avatarOpFinal], clamp);
  const respiroAvatar = frame < fComEla ? frame / 46 : fComEla / 46;

  const aceso = interpolate(frame, [fLiberar - 4, fLiberar], [0, 1], { ...clamp, easing: SNAP });
  const cravaPulso = interpolate(frame, [fLiberar - 3, fLiberar, fLiberar + 8], [0, 1, 0], { ...clamp, easing: SNAP });
  const ric = interpolate(frame, [fLiberar, fLiberar + 16], [0, 1], { ...clamp, easing: OUT });
  const ricOp = interpolate(frame, [fLiberar, fLiberar + 4, fLiberar + 16], [0, 1, 0], clamp);

  const pulsos = [
    { a: fEntrar - 2, b: fEntrar + 10 },
    { a: fEntrar + 6, b: fSistema },
  ];
  const travado = interpolate(frame, [fSistema - 2, fSistema], [0, 1], clamp);

  const GL = glowCaso(GID);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox
        x={zonaX - scrimSangria}
        y={zonaY - scrimSangria}
        w={zonaW + scrimSangria}
        h={zonaH + scrimSangria}
        fadeL={2}
        fadeT={2}
        fadeR={scrimFadeR}
        fadeB={scrimFadeB}
        op={scrimOp * fade}
      />
      <svg
        width={zonaW}
        height={zonaH}
        viewBox={`0 0 ${zonaW} ${zonaH}`}
        style={{ position: "absolute", left: zonaX, top: zonaY, overflow: "visible" }}
      >
        <CasoDefs id={GID} std={3} />
        <defs>
          <radialGradient id={`${GID}-fl`}>
            <stop offset="0%" stopColor={KIN.paper} stopOpacity={0.95} />
            <stop offset="42%" stopColor={KIN.green} stopOpacity={0.42} />
            <stop offset="100%" stopColor={KIN.green} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${GID}-fc`}>
            <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.8} />
            <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g opacity={fade} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g transform={transf(pose)}>
            <Lane
              {...LANE_CANON}
              estado="acesa"
              t={1}
              fenda={aberta}
              fendaU={fendaU}
              sw={sw * (1 + 0.16 * travado)}
              filtro={GL}
            />

            <NoIa
              x={pNo.x}
              y={pNo.y}
              r={GEO.no.r}
              estado="acesa"
              t={1}
              bracoT={0.55}
              pulso={imp.pulse * 0.5}
              respiro={frame / 46}
              sw={sw * 0.9}
              filtro={GL}
            />
            <Rotulo x={pNo.x} y={pNo.y + 52} texto={rotuloIa} corpo={28 / pose.escala} cor={KIN.cyan} />

            <g transform={`translate(${pCli.x} ${pCli.y}) scale(${1 + 0.35 * cravaPulso})`}>
              {aceso > 0.02 && <circle r={clienteR * 1.9} fill={KIN.green} opacity={0.16 * aceso} />}
              <circle
                r={clienteR}
                fill={aceso > 0.5 ? KIN.green : MORTO}
                fillOpacity={0.12 + 0.16 * aceso}
                stroke={MORTO}
                strokeWidth={sw}
                opacity={1 - aceso}
              />
              <circle
                r={clienteR}
                fill={KIN.green}
                fillOpacity={0.2}
                stroke={KIN.green}
                strokeWidth={sw}
                opacity={aceso}
                filter={GL}
              />
            </g>
            <Rotulo x={pCli.x} y={pCli.y + 52} texto={rotuloCliente} corpo={28 / pose.escala} cor={KIN.green} />

            {ricOp > 0.02 && (
              <g stroke={KIN.green} strokeWidth={sw * 0.8} strokeLinecap="round" opacity={ricOp}>
                {Array.from({ length: 8 }, (_, i) => {
                  const a = (i / 8) * Math.PI * 2 + 0.4;
                  const d0 = clienteR + 4 + 16 * ric;
                  const d1 = d0 + 9 - 5 * ric;
                  return (
                    <line
                      key={i}
                      x1={pCli.x + Math.cos(a) * d0}
                      y1={pCli.y + Math.sin(a) * d0}
                      x2={pCli.x + Math.cos(a) * d1}
                      y2={pCli.y + Math.sin(a) * d1}
                    />
                  );
                })}
              </g>
            )}

            <CardCaso
              estado="resolvido"
              t={1}
              portinhola={portinhola}
              escala={1 + imp.pulse * 0.35}
              sw={sw}
              filtro={GL}
            />
            <Lacre estado={lacreV} estala={1} filtro={GL} />

            <Ficha
              x={fichaX}
              y={fichaY}
              t={fichaT}
              engole={engole}
              cor={KIN.green}
              sw={sw * 0.7}
              filtro={GL}
            />

            <Fenda
              l={LANE_CANON}
              u={fendaU}
              t={1}
              solda={solda}
              brilho={piscaFenda(frame)}
              sw={sw * (1 + imp.pulse)}
              filtro={GL}
            />
            {flashSolda > 0.02 && (
              <circle
                cx={pFenda.x}
                cy={pFenda.y}
                r={22 + 26 * flashSolda}
                fill={`url(#${GID}-fl)`}
                opacity={flashSolda}
              />
            )}
            {imp.flash > 0.01 && (
              <circle cx={pFenda.x} cy={pFenda.y} r={40 + 40 * imp.flash} fill={`url(#${GID}-fc)`} opacity={Math.min(1, imp.flash * 2.2)} />
            )}

            <Avatar
              x={avatarX + recuoDx * recuo}
              y={avatarY + recuoDy * recuo}
              tam={avatarTam}
              estado="acesa"
              dono="humano"
              t={1}
              respiro={respiroAvatar}
              op={avatarOp}
              sw={sw * 0.85}
            />

            <Bolha
              x={pBolha.x}
              y={pBolha.y}
              r={GEO.lane.bolhaR * (1 + 0.5 * cravaPulso)}
              cor={KIN.cyan}
              op={bolhaOp}
              filtro={GL}
            />

            {pulsos.map((p, i) => {
              const t = interpolate(frame, [p.a, p.b], [0, 1], { ...clamp, easing: SUCK });
              if (t <= 0.01 || t >= 0.999) return null;
              const pt = pontoNaLane(LANE_CANON, uNo + t * (uCliente - uNo));
              const o = interpolate(t, [0, 0.12, 0.86, 1], [0, 1, 1, 0], clamp);
              return (
                <g key={i} opacity={o}>
                  <circle cx={pt.x} cy={pt.y} r={GEO.lane.bolhaR * 1.7} fill={KIN.cyan} opacity={0.14} />
                  <circle cx={pt.x} cy={pt.y} r={GEO.lane.bolhaR * 0.66} fill={KIN.cyan} filter={GL} />
                </g>
              );
            })}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
