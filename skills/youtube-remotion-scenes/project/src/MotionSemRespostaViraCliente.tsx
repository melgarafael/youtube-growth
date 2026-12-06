import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";
import { Avatar, Bolha, MORTO, NoIa, Rotulo, nasce } from "./avatarHumanoXIa";
import { AGENDA, Janela, Marca, Palco, ReguaDia, xNoDia } from "./agendaJanela";

export const semRespostaViraClienteSchema = z.object({
  durF: z.number().default(318),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(500),
  zonaH: z.number().default(300),
  scrimOp: z.number().default(0.88),
  fadeBorda: z.number().default(24),

  fEntra: z.number().default(6),

  fPara: z.number().default(55),

  fEstouro: z.number().default(89),

  fPega: z.number().default(104),

  fRota: z.number().default(175),

  fEntrega: z.number().default(232),

  fRetorno: z.number().default(284),
  fPulso2: z.number().default(295),
  fPulso3: z.number().default(312),
  fSai: z.number().default(313),
  fMorre: z.number().default(318),

  boxLx: z.number().default(60),
  boxRx: z.number().default(270),
  boxY: z.number().default(146),
  boxW: z.number().default(170),
  boxH: z.number().default(100),
  avatarTam: z.number().default(52),
  avatarDy: z.number().default(70),
  botaoDy: z.number().default(86),
  botaoDx: z.number().default(44),
  envX: z.number().default(250),
  envY: z.number().default(130),
  envW: z.number().default(40),
  envH: z.number().default(28),
  envDy: z.number().default(20),
  labelY: z.number().default(272),
  labelCorpo: z.number().default(30),
  reguaOp: z.number().default(0.3),
  reguaS: z.number().default(0.8),
  reguaTy: z.number().default(15.2),

  arcoY: z.number().default(126),
  arcoR: z.number().default(18),
  arcoMarcas: z.number().default(12),
  arcoSw: z.number().default(2.4),
  noR: z.number().default(18),
  noY0: z.number().default(102),
  noY1: z.number().default(132),
  noCasaY: z.number().default(120),
  noSegueDx: z.number().default(-26),
  noSegueDy: z.number().default(-22),
  bolhaDx: z.number().default(-46),
  bolhaR: z.number().default(8),
  bolhaDy: z.number().default(22),
  sw: z.number().default(3),
  shake: z.number().default(2.2),
  shakeEstouro: z.number().default(5),
  rotuloAtendente: z.string().default(""),
  rotuloCliente: z.string().default(""),
  corOuro: z.string().default("#FFC24B"),
  corCiano: z.string().default("#4DD0E1"),
  corVermelho: z.string().default("#E4574C"),
  corVerde: z.string().default("#3BD07A"),
});

export type SemRespostaViraClienteProps = z.infer<typeof semRespostaViraClienteSchema>;
export const semRespostaViraClienteDefaults: SemRespostaViraClienteProps =
  semRespostaViraClienteSchema.parse({});

const osc = (f: number, periodo: number) => Math.sin((f / periodo) * Math.PI * 2);

const quad = (
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  u: number,
): { x: number; y: number } => {
  const k = 1 - u;
  return {
    x: k * k * p0[0] + 2 * k * u * p1[0] + u * u * p2[0],
    y: k * k * p0[1] + 2 * k * u * p1[1] + u * u * p2[1],
  };
};

export const MotionSemRespostaViraCliente: React.FC<SemRespostaViraClienteProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const impA = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.1, flashDur: 7 });
  const impB = useImpact(frame, fps, p.fEstouro, { shake: p.shakeEstouro, pulse: 0.16, flashDur: 6 });

  const fade = interpolate(frame, [0, p.fEntra, p.fSai, p.fMorre], [0, 1, 1, 0], clamp);
  if (fade <= 0.004) return <AbsoluteFill />;

  const cxL = p.boxLx + p.boxW / 2;
  const cxR = p.boxRx + p.boxW / 2;
  const cy = p.boxY + p.boxH / 2;
  const avY = p.boxY + p.avatarDy;
  const envRepY = p.boxY + p.envDy;

  const respiro = Math.min(frame, p.fPara) / 44;
  const respiroIa = frame / 38;

  const tArco = nasce(frame, p.impactFrame - 6, 6);
  const volta = interpolate(frame, [p.impactFrame, p.fEstouro], [0, 1], clamp);
  const solta = interpolate(frame, [p.fEstouro, p.fEstouro + 10], [0, 1], { ...clamp, easing: SUCK });
  const arcoOp = interpolate(frame, [p.fEstouro, p.fEstouro + 12], [1, 0], clamp);
  const estala = interpolate(frame - p.fEstouro, [0, 2, 8], [0, 1, 0], clamp);
  const flashEst = interpolate(frame - p.fEstouro, [-1, 0, 5], [0, 1, 0], clamp);

  const botaoOp = interpolate(frame, [p.fPara, p.fPara + 8], [0.85, 0.45], clamp);
  const botaoDy = interpolate(frame, [p.fEstouro, p.fEstouro + 18], [0, 190], { ...clamp, easing: SUCK });
  const respBotao = 1 + 0.05 * osc(Math.min(frame, p.fPara), 26);

  const tNo = nasce(frame, p.fEstouro, 9);
  const noY = interpolate(frame, [p.fEstouro, p.fPega - 4], [p.noY0, p.noY1], { ...clamp, easing: SUCK });
  const bracoT = interpolate(frame, [p.fPega - 10, p.fPega], [0, 1], { ...clamp, easing: SUCK });

  const pega = interpolate(frame, [p.fPega - 6, p.fPega], [0, 1], { ...clamp, easing: SUCK });
  const soltaBraco = interpolate(frame, [p.fPega + 16, p.fPega + 26], [1, 0], clamp);
  const voltaCasa = interpolate(frame, [p.fPega + 30, p.fPega + 52], [0, 1], { ...clamp, easing: SUCK });

  const dessat = interpolate(frame, [p.fEstouro, p.fEstouro + 4], [0, 1], clamp);
  const corEnv = dessat > 0.5 ? MORTO : p.corOuro;
  const tPuxa = interpolate(frame, [p.fPega, p.fPega + 28], [0, 1], { ...clamp, easing: SUCK });
  const envPos = {
    x: cxL + (p.envX - cxL) * tPuxa,
    y: envRepY + (p.envY - envRepY) * tPuxa - Math.sin(tPuxa * Math.PI) * 14 + (tPuxa >= 1 ? osc(frame, 52) * 3 : 0),
  };
  const dobra = interpolate(tPuxa, [0.42, 0.58], [0, 1], clamp);

  const rotaP0: [number, number] = [p.envX, p.envY + 6];
  const rotaP1: [number, number] = [p.envX + 52, p.envY - 32];
  const rotaP2: [number, number] = [cxR, p.boxY - 4];
  const rotaD = `M ${rotaP0[0]} ${rotaP0[1]} Q ${rotaP1[0]} ${rotaP1[1]} ${rotaP2[0]} ${rotaP2[1]}`;
  const rota = interpolate(frame, [p.fRota, p.fRota + 12], [0, 1], { ...clamp, easing: SUCK });
  const vivo = interpolate(frame, [p.fRota, p.fRota + 12], [0.35, 1], { ...clamp, easing: SUCK });
  const vira = interpolate(frame, [p.fRota + 4, p.fRota + 16], [-1, 1], { ...clamp, easing: SNAP });

  const tVoa = interpolate(frame, [p.fEntrega - 18, p.fEntrega], [0, 1], { ...clamp, easing: SUCK });
  const bolhaVoo = quad(rotaP0, rotaP1, rotaP2, tVoa);
  const pousoY = p.boxY + p.envDy - 6;
  const sug = interpolate(frame, [p.fEntrega, p.fEntrega + 6], [0, 1], { ...clamp, easing: SUCK });
  const pousoX = cxR + p.bolhaDx;
  const bolhaX = tVoa < 1 ? bolhaVoo.x : bolhaVoo.x + (pousoX - bolhaVoo.x) * sug;
  const bolhaY = tVoa < 1 ? bolhaVoo.y : bolhaVoo.y + (pousoY - bolhaVoo.y) * sug;
  const bolhaEscala = 1 - 0.28 * sug;
  const pulsoCaixa = interpolate(frame - (p.fEntrega + 3), [0, 4, 14], [0, 1, 0], clamp);
  const tBolha2 = nasce(frame, p.fEntrega + 12, 8);

  const bolhaViva = frame >= p.fPega + 8 ? 1 : 0;

  const retP0: [number, number] = [cxR - 5, p.boxY + p.boxH + 4];
  const retP1: [number, number] = [250, p.boxY + p.boxH + 36];
  const retP2: [number, number] = [cxL + 3, p.boxY + p.boxH + 6];
  const retD = `M ${retP0[0]} ${retP0[1]} Q ${retP1[0]} ${retP1[1]} ${retP2[0]} ${retP2[1]}`;
  const ret = interpolate(frame, [p.fRetorno, p.fRetorno + 10], [0, 1], { ...clamp, easing: SUCK });
  const ric =
    frame >= p.fPulso3 && frame < p.fPulso3 + 14
      ? osc(frame - p.fPulso3, 7) * interpolate(frame - p.fPulso3, [0, 14], [2, 0], clamp)
      : 0;
  const pulsos = [p.fRetorno, p.fPulso2, p.fPulso3].map((f0) => ({
    f0,
    u: interpolate(frame, [f0, f0 + 10], [0, 1], { ...clamp, easing: SUCK }),
    on: frame >= f0 && frame < f0 + 12,
  }));

  const noSegX = cxL + (envPos.x + p.noSegueDx - cxL) * tPuxa;
  const noSegY = noY + (envPos.y + p.noSegueDy - noY) * tPuxa;
  const noX = noSegX + (cxL - noSegX) * voltaCasa;
  const noYf = noSegY + (p.noCasaY - noSegY) * voltaCasa;

  const shakeX = impA.shakeX + impB.shakeX;
  const shakeY = impA.shakeY + impB.shakeY;

  const marcas = Array.from({ length: p.arcoMarcas }, (_, i) => {
    const a = -Math.PI / 2 + (i / p.arcoMarcas) * Math.PI * 2;
    const vivaEm = i / p.arcoMarcas;
    const t = interpolate(volta, [vivaEm, vivaEm + 0.06], [0, 1], clamp);
    return { i, a, t, dx: Math.cos(a), dy: Math.sin(a) };
  });

  return (
    <AbsoluteFill>
      <Palco
        x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
        scrimOp={p.scrimOp * fade} fadeBorda={p.fadeBorda}
      >
        <defs>
          <clipPath id="srvc-clip">
            <rect x={0} y={0} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <radialGradient id="srvc-flash">
            <stop offset="0" stopColor={p.corOuro} stopOpacity="1" />
            <stop offset="1" stopColor={p.corOuro} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g opacity={fade} clipPath="url(#srvc-clip)" transform={`translate(${shakeX} ${shakeY})`}>
          <g opacity={p.reguaOp} transform={`translate(0 ${p.reguaTy}) scale(${p.reguaS})`}>
            <ReguaDia p={1} acesas={[1, 3]} foco={3} stroke={2.5} />
            <Janela de={xNoDia(0.2)} ate={xNoDia(0.44)} estado="vigiando" respiro={respiro} />
            <Marca x={xNoDia(0.28)} y={AGENDA.y + AGENDA.celH / 2} estado="falha" lado={AGENDA.marcaLado} />
          </g>

          {rota > 0.01 && (
            <>
              <path
                d={rotaD} pathLength={100} fill="none" stroke={p.corCiano} strokeWidth={9}
                strokeLinecap="round" strokeDasharray={`${rota * 100} 100`} opacity={0.14}
              />
              <path
                d={rotaD} pathLength={100} fill="none" stroke={p.corCiano} strokeWidth={3}
                strokeLinecap="round" strokeDasharray={`${rota * 100} 100`} opacity={0.9}
              />
            </>
          )}

          <g opacity={vivo}>
            <rect
              x={p.boxRx} y={p.boxY} width={p.boxW} height={p.boxH} rx={6}
              fill={p.corOuro} fillOpacity={0.05} stroke={p.corOuro} strokeWidth={p.sw}
              strokeLinejoin="round"
              transform={
                pulsoCaixa > 0.01
                  ? `translate(${cxR} ${cy}) scale(${1 + pulsoCaixa * 0.05}) translate(${-cxR} ${-cy})`
                  : undefined
              }
            />
            <g transform={`translate(${cxR} ${avY}) scale(${vira} 1) translate(${-cxR} ${-avY})`}>
              <Avatar
                x={cxR} y={avY} tam={p.avatarTam}
                estado={frame >= p.fRota + 8 ? "acesa" : "silêncio"} dono="humano"
                t={1} sw={p.sw} respiro={respiroIa}
              />
            </g>
            {sug > 0.4 && (
              <Bolha x={pousoX} y={pousoY} r={p.bolhaR} cor={p.corCiano} op={Math.min(1, (sug - 0.4) * 3)} />
            )}
            {tBolha2 > 0.01 && (
              <g opacity={Math.min(1, tBolha2 * 1.6)}>
                <Bolha
                  x={pousoX} y={pousoY + p.bolhaDy}
                  r={p.bolhaR * interpolate(tBolha2, [0, 0.62, 1], [0.5, 1.1, 1], { ...clamp, easing: SNAP })}
                  cor={p.corCiano}
                />
              </g>
            )}
          </g>

          <g>
            <rect
              x={p.boxLx} y={p.boxY} width={p.boxW} height={p.boxH} rx={6}
              fill="none" stroke={p.corCiano} strokeWidth={p.sw * 3.4} opacity={0.16}
            />
            <rect
              x={p.boxLx} y={p.boxY} width={p.boxW} height={p.boxH} rx={6}
              fill={p.corCiano} fillOpacity={0.08} stroke={p.corCiano} strokeWidth={p.sw}
              strokeLinejoin="round"
            />
            <Avatar
              x={cxL} y={avY} tam={p.avatarTam}
              estado={frame >= p.fPara ? "silêncio" : "acesa"} dono="humano"
              t={1} sw={p.sw} respiro={respiro}
            />
            {(() => {
              const s = p.avatarTam / 24;
              const hx = cxL;
              const hy = avY + (6.8 - 12) * s;
              const r = 3.4 * s * 1.55;
              return (
                <g fill="none" stroke={p.corOuro} strokeWidth={2.2} strokeLinecap="round" opacity={0.9}>
                  <path d={`M ${hx - r} ${hy + 1} A ${r} ${r} 0 0 1 ${hx + r} ${hy + 1}`} />
                  <path d={`M ${hx - r} ${hy + 1} v 4`} />
                  <path d={`M ${hx + r} ${hy + 1} v 4 q 0 6 -6 7`} />
                </g>
              );
            })()}
          </g>

          {dobra < 0.99 && (
            <g
              opacity={1 - dobra}
              transform={`translate(${envPos.x} ${envPos.y}) rotate(${tPuxa * 18}) scale(${1 - dobra * 0.35})`}
            >
              <rect
                x={-p.envW / 2} y={-p.envH / 2} width={p.envW} height={p.envH} rx={3}
                fill={corEnv} fillOpacity={dessat > 0.5 ? 0.5 : 1} stroke={corEnv} strokeWidth={2}
              />
              <path
                d={`M ${-p.envW / 2} ${-p.envH / 2} L 0 ${p.envH * 0.12} L ${p.envW / 2} ${-p.envH / 2}`}
                fill="none" stroke={KIN.bg} strokeWidth={2.2} strokeLinejoin="round" opacity={0.75}
              />
            </g>
          )}
          {dobra > 0.01 && bolhaViva > 0 && sug < 0.98 && (
            <g
              opacity={Math.min(1, dobra * 1.6)}
              transform={`translate(${tVoa > 0 ? bolhaX : envPos.x} ${tVoa > 0 ? bolhaY : envPos.y}) scale(${bolhaEscala})`}
            >
              <circle r={p.bolhaR * 2.1} fill={p.corCiano} opacity={0.16} />
              <circle r={p.bolhaR} fill={p.corCiano} />
              <path
                d={`M ${-p.bolhaR * 0.5} ${p.bolhaR * 0.85} L ${-p.bolhaR * 0.1} ${p.bolhaR * 1.9} L ${p.bolhaR * 0.6} ${p.bolhaR * 0.7}`}
                fill={p.corCiano}
              />
            </g>
          )}

          {tArco > 0.01 && arcoOp > 0.01 && (
            <g opacity={Math.min(1, tArco * 1.6) * arcoOp}>
              <circle
                cx={cxL} cy={p.arcoY} r={p.arcoR}
                fill="none" stroke={estala > 0.01 ? p.corVermelho : p.corCiano}
                strokeWidth={estala > 0.01 ? 2.4 : 1.4}
                opacity={estala > 0.01 ? 0.45 + 0.55 * estala : 0.32}
              />
              {marcas.map((m) =>
                m.t <= 0.01 ? null : (
                  <line
                    key={m.i}
                    x1={cxL + m.dx * (p.arcoR - 4)}
                    y1={p.arcoY + m.dy * (p.arcoR - 4) + solta * 6}
                    x2={cxL + m.dx * (p.arcoR + 3)}
                    y2={p.arcoY + m.dy * (p.arcoR + 3) + solta * 6}
                    stroke={p.corCiano} strokeWidth={p.arcoSw} strokeLinecap="round"
                    opacity={Math.min(1, m.t * 1.8) * (1 - solta * 0.8)}
                  />
                ),
              )}
            </g>
          )}

          {tNo > 0.01 && (
            <>
              {pega > 0.01 && soltaBraco > 0.01 && (
                <line
                  x1={noX} y1={noYf + p.noR} x2={noX} y2={noYf + p.noR + (envPos.y - noYf - p.noR) * pega}
                  stroke={p.corCiano} strokeWidth={2.4} strokeLinecap="round"
                  opacity={0.8 * soltaBraco}
                />
              )}
              <NoIa
                x={noX} y={noYf} r={p.noR} estado="acesa" t={tNo}
                bracoT={bracoT} pulso={impB.pulse} respiro={respiroIa}
              />
            </>
          )}

          <g transform={`translate(0 ${botaoDy})`} opacity={botaoOp}>
            <g
              transform={`translate(${cxL - p.botaoDx} ${p.boxY + p.botaoDy}) scale(${respBotao})`}
            >
              <circle r={12} fill="none" stroke={p.corVermelho} strokeWidth={2.4} />
              <path d="M -5 -5 L 5 5 M 5 -5 L -5 5" fill="none" stroke={p.corVermelho} strokeWidth={3} strokeLinecap="round" />
            </g>
            <g
              transform={`translate(${cxL + p.botaoDx} ${p.boxY + p.botaoDy}) scale(${respBotao})`}
            >
              <circle r={12} fill="none" stroke={p.corVerde} strokeWidth={2.4} />
              <path d="M -6 0 L -1.5 4.6 L 6 -4.6" fill="none" stroke={p.corVerde} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>

          {ret > 0.01 && (
            <g transform={`translate(0 ${ric})`}>
              <path
                d={retD} pathLength={100} fill="none" stroke={p.corVerde} strokeWidth={8}
                strokeLinecap="round" strokeDasharray={`${ret * 100} 100`} opacity={0.12}
              />
              <path
                d={retD} pathLength={100} fill="none" stroke={p.corVerde} strokeWidth={3}
                strokeLinecap="round" strokeDasharray={`${ret * 100} 100`} opacity={0.92}
              />
              {pulsos.map((q, i) => {
                if (!q.on) return null;
                const pt = quad(retP0, retP1, retP2, q.u);
                return (
                  <circle
                    key={i} cx={pt.x} cy={pt.y} r={5}
                    fill={p.corVerde} opacity={interpolate(q.u, [0, 0.12, 0.9, 1], [0, 1, 1, 0], clamp)}
                  />
                );
              })}
            </g>
          )}

          <Rotulo x={cxL} y={p.labelY} texto={p.rotuloAtendente} corpo={p.labelCorpo} cor={KIN.paper} peso={700} />
          <Rotulo x={cxR} y={p.labelY} texto={p.rotuloCliente} corpo={p.labelCorpo} cor={KIN.paper} peso={600} />

          {flashEst > 0.01 && (
            <circle
              cx={cxL} cy={p.arcoY} r={86} fill="url(#srvc-flash)" opacity={flashEst * 0.85}
              style={{ mixBlendMode: "screen" }}
            />
          )}
        </g>
      </Palco>
    </AbsoluteFill>
  );
};
