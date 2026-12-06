import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";
import { Avatar, Rotulo, nasce } from "./avatarHumanoXIa";
import { AGENDA, Janela, Marca, Palco, ReguaDia, xNoDia } from "./agendaJanela";

export const caixaDoAtendenteSchema = z.object({
  durF: z.number().default(312),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(500),
  zonaH: z.number().default(300),
  scrimOp: z.number().default(0.88),
  fadeBorda: z.number().default(24),
  fEntra: z.number().default(4),

  fEscolhe: z.number().default(37),
  fTime: z.number().default(66),
  fRota: z.number().default(89),
  fCliente: z.number().default(95),
  fCampo: z.number().default(133),
  fPergunta: z.number().default(197),
  fNao: z.number().default(264),
  fSim: z.number().default(286),
  fSai: z.number().default(300),
  fMorre: z.number().default(311),
  boxLx: z.number().default(60),
  boxRx: z.number().default(270),
  boxY: z.number().default(146),
  boxW: z.number().default(170),
  boxH: z.number().default(100),
  labelY: z.number().default(272),
  labelCorpo: z.number().default(30),
  envX: z.number().default(250),
  envY: z.number().default(130),
  envW: z.number().default(46),
  envH: z.number().default(32),
  avatarTam: z.number().default(52),
  timeTam: z.number().default(34),
  avatarDy: z.number().default(70),
  timeDy: z.number().default(56),
  timeDx: z.number().default(42),
  pousoDy: z.number().default(32),
  campoDy: z.number().default(20),
  botaoDy: z.number().default(86),
  botaoDx: z.number().default(44),
  marcaLado: z.number().default(34),
  reguaOp: z.number().default(0.3),
  reguaS: z.number().default(0.8),
  reguaTy: z.number().default(15.2),
  shake: z.number().default(4),
  sw: z.number().default(3),
  rotuloAtendente: z.string().default(""),
  rotuloCliente: z.string().default(""),
  corOuro: z.string().default("#FFC24B"),
  corCiano: z.string().default("#4DD0E1"),
  corVermelho: z.string().default("#E4574C"),
  corVerde: z.string().default("#3BD07A"),
});

export type CaixaDoAtendenteProps = z.infer<typeof caixaDoAtendenteSchema>;
export const caixaDoAtendenteDefaults: CaixaDoAtendenteProps = caixaDoAtendenteSchema.parse({});

const osc = (f: number, periodo: number) => Math.sin((f / periodo) * Math.PI * 2);

export const MotionCaixaDoAtendente: React.FC<CaixaDoAtendenteProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.fEscolhe, { shake: p.shake, pulse: 0.16, flashDur: 9 });

  const fade = interpolate(frame, [0, p.fEntra, p.fSai, p.fMorre], [0, 1, 1, 0], clamp);
  if (fade <= 0.004) return <AbsoluteFill />;

  const mx = xNoDia(0.28) * p.reguaS;
  const my = (AGENDA.y + AGENDA.celH / 2) * p.reguaS + p.reguaTy;

  const cxL = p.boxLx + p.boxW / 2;
  const cxR = p.boxRx + p.boxW / 2;
  const cy = p.boxY + p.boxH / 2;
  const pousoY = p.boxY + p.pousoDy;
  const avY = p.boxY + p.avatarDy;
  const timeY = p.boxY + p.timeDy;

  const posEnv = (f: number) => {
    const fHes = p.fEscolhe - 8;
    const fMerg = p.fEscolhe - 4;
    if (f <= 10) {
      const t = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: SUCK });
      return { x: mx + (p.envX - mx) * t, y: my + (p.envY - my) * t, s: 0.5 + 0.5 * t, rot: -14 + 20 * t };
    }
    if (f <= fHes) return { x: p.envX, y: p.envY, s: 1, rot: 6 * osc(f - 10, 34) };
    if (f <= fMerg) {
      return { x: p.envX + osc(f - fHes, 5.4) * 6, y: p.envY, s: 1, rot: 6 * osc(f - 10, 34) };
    }
    const t = interpolate(f, [fMerg, p.fEscolhe], [0, 1], { ...clamp, easing: SUCK });
    return { x: p.envX + (cxL - p.envX) * t, y: p.envY + (pousoY - p.envY) * t, s: 1 - 0.45 * t, rot: 6 - 26 * t };
  };
  const env = posEnv(frame);
  const envOp = interpolate(frame, [p.fCampo, p.fCampo + 10], [1, 0], clamp);

  const tBoxL = nasce(frame, p.impactFrame - 6, 6);
  const tBoxR = nasce(frame, p.impactFrame - 2, 6);

  const ric =
    frame >= p.fEscolhe && frame < p.fEscolhe + 16
      ? osc(frame - p.fEscolhe, 8) * interpolate(frame - p.fEscolhe, [0, 16], [2, 0], clamp)
      : 0;
  const acesa = interpolate(frame, [p.fEscolhe - 2, p.fEscolhe], [0, 1], clamp);
  const pulsoR = interpolate(frame - p.fEscolhe, [0, 14], [0, 1], clamp);
  const pulsoOp = interpolate(frame - p.fEscolhe, [0, 2, 14], [0, 0.55, 0], clamp);

  const tTime = [nasce(frame, p.fTime, 8), nasce(frame, p.fTime + 3, 8)];

  const rev = interpolate(frame, [p.fRota, p.fRota + 8], [0, 1], { ...clamp, easing: SUCK });
  const era = interpolate(frame, [p.fCliente, p.fCliente + 8], [0, 1], { ...clamp, easing: SUCK });
  const vis = Math.max(0, Math.min(rev, 1 - era));
  const riscoU = interpolate(frame, [p.fCliente, p.fCliente + 8], [1, 0], clamp);
  const rotaD = `M ${p.envX} ${p.envY + 6} Q ${p.envX + 52} ${p.envY - 32} ${cxR} ${p.boxY - 4}`;

  const tBalao = nasce(frame, p.fCliente, 8);
  const morte = interpolate(frame, [p.fCliente + 2, p.fCliente + 12], [0, 1], { ...clamp, easing: SUCK });
  const vira = interpolate(frame, [p.fCliente + 4, p.fCliente + 14], [1, -1], { ...clamp, easing: SNAP });

  const tCampo = nasce(frame, p.fCampo, 12);
  const campoY = interpolate(frame, [p.fCampo, p.fCampo + 12], [pousoY, p.boxY + p.campoDy], { ...clamp, easing: SNAP });
  const tPerg = nasce(frame, p.fPergunta, 10);
  const encosta = interpolate(frame, [p.fPergunta, p.fPergunta + 10], [0, 14], { ...clamp, easing: SUCK });
  const tNao = nasce(frame, p.fNao, 9);
  const tSim = nasce(frame, p.fSim, 9);
  const respBotao = 1 + 0.05 * osc(frame, 26);

  const respiro = frame / 44;
  const corBoxL = acesa > 0.5 ? p.corCiano : p.corOuro;

  const caixa = (x: number, t: number, cor: string, op: number, r: number, glow: boolean) => {
    if (t <= 0.01) return null;
    const s = interpolate(t, [0, 0.62, 1], [0.72, 1.05, 1], { ...clamp, easing: SNAP });
    return (
      <g
        opacity={op * Math.min(1, t * 1.6)}
        transform={`translate(${x + p.boxW / 2} ${cy}) scale(${s}) translate(${-p.boxW / 2 - x} ${-cy})`}
      >
        {glow && (
          <rect
            x={x - r} y={p.boxY - r} width={p.boxW + r * 2} height={p.boxH + r * 2} rx={6}
            fill="none" stroke={cor} strokeWidth={p.sw * 3.4} opacity={0.16}
          />
        )}
        <rect
          x={x - r} y={p.boxY - r} width={p.boxW + r * 2} height={p.boxH + r * 2} rx={6}
          fill={cor} fillOpacity={glow ? 0.08 : 0.05} stroke={cor} strokeWidth={p.sw} strokeLinejoin="round"
        />
      </g>
    );
  };

  return (
    <AbsoluteFill>
      <Palco
        x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
        scrimOp={p.scrimOp * fade} fadeBorda={p.fadeBorda}
      >
        <defs>
          <clipPath id="cda-clip">
            <rect x={0} y={0} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <radialGradient id="cda-flash">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g opacity={fade} clipPath="url(#cda-clip)" transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g opacity={p.reguaOp} transform={`translate(0 ${p.reguaTy}) scale(${p.reguaS})`}>
            <ReguaDia p={1} acesas={[1, 3]} foco={3} stroke={2.5} />
            <Janela de={xNoDia(0.2)} ate={xNoDia(0.44)} estado="vigiando" respiro={respiro} />
            <Marca x={xNoDia(0.28)} y={AGENDA.y + AGENDA.celH / 2} estado="falha" lado={AGENDA.marcaLado} />
          </g>

          {vis > 0.01 && (
            <path
              d={rotaD} pathLength={100} fill="none" stroke={p.corCiano} strokeWidth={3}
              strokeLinecap="round" strokeDasharray={`${vis * 100} 100`} opacity={0.72}
            />
          )}
          {era > 0.01 && era < 0.99 && (
            <path
              d={rotaD} pathLength={100} fill="none" stroke={p.corVermelho} strokeWidth={3.4}
              strokeLinecap="round" strokeDasharray="7 100" strokeDashoffset={-riscoU * 93}
            />
          )}

          <g opacity={interpolate(morte, [0, 1], [1, 0.45], clamp)}>
            {caixa(p.boxRx, tBoxR, p.corOuro, interpolate(morte, [0, 1], [1, 0.45], clamp), 0, false)}
            <g transform={`translate(${cxR} ${avY}) scale(${vira} 1) translate(${-cxR} ${-avY})`}>
              <Avatar
                x={cxR} y={avY} tam={p.avatarTam} estado="silêncio" dono="humano"
                t={tBoxR} sw={p.sw} respiro={respiro}
              />
            </g>
            {tBalao > 0.01 && (
              <g
                opacity={Math.min(1, tBalao * 1.6)}
                transform={`translate(${cxR} ${p.boxY + 24}) scale(${interpolate(tBalao, [0, 0.62, 1], [0.6, 1.06, 1], { ...clamp, easing: SNAP })}) translate(${-cxR} ${-(p.boxY + 24)})`}
              >
                <rect
                  x={cxR - 54} y={p.boxY + 8} width={108} height={32} rx={8}
                  fill={p.corOuro} fillOpacity={0.07} stroke={p.corOuro} strokeWidth={2.4}
                />
                <path
                  d={`M ${cxR - 18} ${p.boxY + 40} L ${cxR - 8} ${p.boxY + 52} L ${cxR + 2} ${p.boxY + 40}`}
                  fill="none" stroke={p.corOuro} strokeWidth={2.4} strokeLinejoin="round"
                />
              </g>
            )}
          </g>

          {tTime.map((t, i) =>
            t <= 0.01 ? null : (
              <g key={i} opacity={0.62}>
                <line
                  x1={cxL + (i === 0 ? -p.timeDx : p.timeDx)} y1={timeY} x2={cxL} y2={avY - 8}
                  stroke={p.corOuro} strokeWidth={1.8} opacity={0.5 * t}
                />
                <Avatar
                  x={cxL + (i === 0 ? -p.timeDx : p.timeDx)} y={timeY} tam={p.timeTam} estado="chega"
                  dono="humano" t={t} sw={2.2} respiro={respiro + i * 0.3}
                />
              </g>
            ),
          )}
          {caixa(p.boxLx, tBoxL, corBoxL, 1, ric, acesa > 0.5)}
          <Avatar
            x={cxL} y={avY} tam={p.avatarTam * (1 + imp.pulse * 0.5)}
            estado={acesa > 0.5 ? "acesa" : "silêncio"} dono="humano"
            t={tBoxL} sw={p.sw} respiro={respiro}
          />

          {pulsoOp > 0.01 && (
            <circle
              cx={cxL} cy={cy} r={20 + pulsoR * 78} fill="none"
              stroke={p.corCiano} strokeWidth={3} opacity={pulsoOp}
            />
          )}

          {envOp > 0.01 && (
            <g opacity={envOp}>
              {[3, 2, 1].map((k) => {
                const g = posEnv(frame - k);
                const d = Math.hypot(g.x - env.x, g.y - env.y);
                if (d < 8) return null;
                return (
                  <rect
                    key={k} x={g.x - (p.envW / 2) * g.s} y={g.y - (p.envH / 2) * g.s}
                    width={p.envW * g.s} height={p.envH * g.s} rx={3}
                    fill={p.corOuro} opacity={0.055 * (4 - k)}
                    transform={`rotate(${g.rot} ${g.x} ${g.y})`}
                  />
                );
              })}
              <g transform={`translate(${env.x} ${env.y}) rotate(${env.rot}) scale(${env.s})`}>
                <rect
                  x={-p.envW / 2 + 3} y={-p.envH / 2 + 5} width={p.envW} height={p.envH} rx={3}
                  fill="#000000" opacity={0.45}
                />
                <rect x={-p.envW / 2} y={-p.envH / 2} width={p.envW} height={p.envH} rx={3} fill={p.corOuro} />
                <path
                  d={`M ${-p.envW / 2} ${-p.envH / 2} L 0 ${p.envH * 0.12} L ${p.envW / 2} ${-p.envH / 2}`}
                  fill="none" stroke={KIN.bg} strokeWidth={2.4} strokeLinejoin="round" opacity={0.75}
                />
              </g>
            </g>
          )}

          {tCampo > 0.01 && (
            <g opacity={Math.min(1, tCampo * 1.6)} transform={`translate(0 ${encosta})`}>
              <Marca x={cxL} y={campoY} estado="vazia" lado={p.marcaLado} t={tCampo} />
              {tPerg > 0.01 && (
                <g
                  opacity={Math.min(1, tPerg * 1.6)}
                  transform={`translate(${cxL} ${campoY}) scale(${interpolate(tPerg, [0, 0.62, 1], [0.5, 1.1, 1], { ...clamp, easing: SNAP })})`}
                >
                  <path
                    d="M -7 -7 a 7 7 0 1 1 7 7 v 4"
                    fill="none" stroke={p.corCiano} strokeWidth={3} strokeLinecap="round"
                  />
                  <circle cx={0} cy={10} r={2.1} fill={p.corCiano} />
                </g>
              )}
            </g>
          )}

          {tNao > 0.01 && (
            <g
              opacity={Math.min(1, tNao * 1.6)}
              transform={`translate(${cxL - p.botaoDx} ${p.boxY + p.botaoDy}) scale(${interpolate(tNao, [0, 0.62, 1], [0.4, 1.16, 1], { ...clamp, easing: SNAP }) * respBotao})`}
            >
              <circle r={12} fill="none" stroke={p.corVermelho} strokeWidth={2.4} opacity={0.85} />
              <path
                d="M -5 -5 L 5 5 M 5 -5 L -5 5"
                fill="none" stroke={p.corVermelho} strokeWidth={3} strokeLinecap="round"
              />
            </g>
          )}
          {tSim > 0.01 && (
            <g
              opacity={Math.min(1, tSim * 1.6)}
              transform={`translate(${cxL + p.botaoDx} ${p.boxY + p.botaoDy}) scale(${interpolate(tSim, [0, 0.62, 1], [0.4, 1.16, 1], { ...clamp, easing: SNAP }) * respBotao})`}
            >
              <circle r={12} fill="none" stroke={p.corVerde} strokeWidth={2.4} opacity={0.85} />
              <path
                d="M -6 0 L -1.5 4.6 L 6 -4.6"
                fill="none" stroke={p.corVerde} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
              />
            </g>
          )}

          <Rotulo
            x={cxL} y={p.labelY - interpolate(frame, [p.fEscolhe, p.fEscolhe + 4], [10, 0], clamp)}
            texto={p.rotuloAtendente} corpo={p.labelCorpo} cor={KIN.paper} peso={700}
            op={interpolate(frame, [p.fEscolhe, p.fEscolhe + 4], [0, 1], clamp)}
          />
          <Rotulo
            x={cxR} y={p.labelY} texto={p.rotuloCliente} corpo={p.labelCorpo} cor={KIN.paper} peso={600}
            op={interpolate(frame, [p.fCliente, p.fCliente + 1, p.fCliente + 12], [0, 1, 0.45], clamp)}
          />

          {imp.flash > 0.01 && (
            <circle
              cx={cxL} cy={cy} r={94} fill="url(#cda-flash)" opacity={imp.flash * 0.9}
              style={{ mixBlendMode: "screen" }}
            />
          )}
        </g>
      </Palco>
    </AbsoluteFill>
  );
};
