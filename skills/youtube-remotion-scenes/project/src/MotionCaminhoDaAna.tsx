import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { SANS } from "./kitB3";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { Cartao, POSES_CARTAO, paraQuadro, sementeXY } from "./cartaoDaCall";
import { LajeDefs, MORTO, ModuloSistema } from "./lajeVps";

export const caminhoDaAnaSchema = z.object({
  durF: z.number(), impactFrame: z.number(), transparent: z.boolean(), fSai: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  scrimOp: z.number(), fadeL: z.number(), fadeR: z.number(), fadeT: z.number(), fadeB: z.number(),
  pistaFantasmaX: z.number(), pistaRealX: z.number(),
  partidaY: z.number(), prateleiraY: z.number(), casoY: z.number(), callFantasmaY: z.number(),
  no1Y: z.number(), no2Y: z.number(), blocoX: z.number(), blocoY: z.number(),
  blocoW: z.number(), blocoH: z.number(),
  moduloX: z.number(), moduloY: z.number(), moduloW: z.number(), moduloH: z.number(),
  silhuetaXs: z.array(z.number()), silhuetaY: z.number(), silhuetaTam: z.number(),
  portaEsqX: z.number(), portaDirX: z.number(), portaY: z.number(),
  portaW: z.number(), portaH: z.number(),
  chegadaY: z.number(), encolhe: z.number(),
  rotuloRag: z.string(), rotuloRagTam: z.number(), rotuloBarra: z.string(),
  fCaminhoFantasma: z.number(), fReal: z.number(), fMelhor: z.number(), fPerguntas: z.number(),
  fWhats: z.number(), fCrm: z.number(), fBloco: z.number(), fModulo: z.number(),
  fFollow: z.number(), fPassagem: z.number(), fMigrar: z.number(), fPortas: z.number(),
  fEscolhe: z.number(), fCartao: z.number(), fBarra: z.number(), fMeet: z.number(),
  fPosto1: z.number(), fPosto2: z.number(), fPosto3: z.number(),
  shake: z.number(),
  corOuro: z.string(), corCiano: z.string(), corVerde: z.string(), corMorto: z.string(),
});
type Props = z.infer<typeof caminhoDaAnaSchema>;
const ip = (f: number, a: number, b: number, x: number, y: number, e?: (t: number) => number) =>
  interpolate(f, [a, b], [x, y], e ? { ...clamp, easing: e } : clamp);

export const MotionCaminhoDaAna: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.14, flashDur: 9 });
  const fade = ip(frame, 0, 8, 0, 1) * (1 - ip(frame, p.fSai, p.durF - 1, 0, 1));
  const F = p.pistaFantasmaX; const R = p.pistaRealX;

  const pPartida = ip(frame, 0, 8, 0, 1, OUT);
  const pFant = ip(frame, p.fCaminhoFantasma, p.fCaminhoFantasma + 16, 0, 1, OUT);

  const opFant = pFant * (1 - 0.55 * ip(frame, p.fMelhor, p.fMelhor + 12, 0, 1));
  const pReal = ip(frame, p.fReal, p.fReal + 20, 0, 1, OUT);
  const glowVerde = ip(frame, p.fMelhor, p.fMelhor + 4, 0, 1) * (1 - ip(frame, p.fMelhor + 8, p.fMelhor + 20, 0, 1));
  const pNos = [p.no1Y, p.no2Y].map((_, i) => ip(frame, p.fPerguntas + i * 4, p.fPerguntas + 14 + i * 4, 0, 1, SNAP));
  const pWhats = ip(frame, p.fWhats, p.fWhats + 8, 0, 1, SNAP);
  const pCrm = ip(frame, p.fCrm, p.fCrm + 8, 0, 1, SNAP);
  const pBloco = ip(frame, p.fBloco, p.fBloco + 10, 0, 1, OUT);
  const pModulo = ip(frame, p.fModulo, p.fModulo + 12, 0, 1, SNAP);
  const encaixe = ip(frame, p.fModulo, p.fModulo + 12, -70, 0, SNAP);
  const tFollow = ((frame - p.fFollow) / 24) % 1;
  const opFollow = ip(frame, p.fFollow, p.fFollow + 8, 0, 1);
  const pPass = ip(frame, p.fPassagem, p.fPassagem + 12, 0, 1, OUT);
  const trava = ip(frame, p.fMigrar, p.fMigrar + 8, 0, 1, SNAP);
  const tremeBloco = frame >= p.fMigrar && frame < p.fMigrar + 10 ? Math.sin(frame * 2.4) * 2 : 0;
  const pPortas = ip(frame, p.fPortas, p.fPortas + 12, 0, 1, OUT);
  const abreEsq = ip(frame, p.fEscolhe, p.fEscolhe + 8, 0, 1, SNAP);
  const apagaDir = 1 - ip(frame, p.fEscolhe, p.fEscolhe + 10, 0, 1);

  const tChega = ip(frame, p.impactFrame - 20, p.impactFrame, 0, 1, SUCK);
  const solidoCal = ip(frame, p.impactFrame, p.impactFrame + 5, 0, 1, SNAP);
  const sem = paraQuadro(sementeXY(), POSES_CARTAO.b9_06);
  const tMigra = ip(frame, p.fCartao - 6, p.fCartao, 0, 1, SUCK);
  const calX = F + tChega * (R - F) + tMigra * (sem.x - (F + (R - F)));
  const calY = p.callFantasmaY + tChega * (p.chegadaY - p.callFantasmaY) + tMigra * (sem.y - p.chegadaY);
  const opCal = ip(frame, p.fCaminhoFantasma + 10, p.fCaminhoFantasma + 18, 0, 1) * (1 - ip(frame, p.fCartao, p.fCartao + 3, 0, 1));

  const k = 1 - (1 - p.encolhe) * ip(frame, p.fCartao, p.fCartao + 12, 0, 1, SUCK);
  const pCartao = ip(frame, p.fCartao, p.fCartao + 20, 0, 1, SNAP);
  const barra = ip(frame, p.fBarra, p.fBarra + 12, 0, 1, SNAP);
  const video = ip(frame, p.fMeet, p.fMeet + 10, 0, 1, SNAP);
  const postos: [number, number, number] = [
    ip(frame, p.fPosto1, p.fPosto1 + 8, 0, 1, SNAP),
    ip(frame, p.fPosto2, p.fPosto2 + 8, 0, 1, SNAP),
    ip(frame, p.fPosto3, p.fPosto3 + 8, 0, 1, SNAP),
  ];
  const ancX = R; const ancY = p.zonaY + 10;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
                fadeL={p.fadeL} fadeR={p.fadeR} fadeT={p.fadeT} fadeB={p.fadeB}
                op={p.scrimOp * fade} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <LajeDefs id="cdn" />
          <clipPath id="cdn-clip">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
        </defs>
        <g clipPath="url(#cdn-clip)" opacity={fade}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <g transform={`translate(${ancX} ${ancY}) scale(${k}) translate(${-ancX} ${-ancY})`}>
              <g opacity={pPartida}>
                <rect x={R - 50} y={p.partidaY - 17} width={100} height={34} rx={8}
                      fill="none" stroke={p.corMorto} strokeWidth={2.4} />
              </g>
              <g opacity={opFant}>
                <path d={`M ${F} ${p.prateleiraY + 18} L ${F} ${p.callFantasmaY - 22}`}
                      stroke={p.corMorto} strokeWidth={2.2} strokeDasharray="7 6" fill="none" />
                {[0, 1, 2].map((i) => (
                  <Glifo key={i} nome="livro" cor={p.corMorto} tam={28}
                         x={F - 30 + i * 30} y={p.prateleiraY} peso={1.8} />
                ))}
                <text x={F} y={p.prateleiraY + 40} fontFamily={SANS} fontWeight={800}
                      fontSize={p.rotuloRagTam} fill={p.corOuro} textAnchor="middle" opacity={0.95}>
                  {p.rotuloRag}
                </text>
                <Glifo nome="documento" cor={p.corMorto} tam={38} x={F} y={p.casoY} peso={1.8} />
              </g>
              <path d={`M ${R} ${p.partidaY + 16} L ${R} ${p.portaY - p.portaH - 12}`}
                    stroke={p.corOuro} strokeWidth={3} fill="none" opacity={0.9}
                    strokeDasharray={620} strokeDashoffset={(1 - pReal) * 620} />
              {glowVerde > 0.02 && (
                <path d={`M ${R} ${p.partidaY + 16} L ${R} ${p.portaY - p.portaH - 12}`}
                      stroke={p.corVerde} strokeWidth={7} fill="none" opacity={glowVerde * 0.4} />
              )}
              {[p.no1Y, p.no2Y].map((y, i) => (
                <g key={i} opacity={pNos[i]}>
                  <circle cx={R} cy={y} r={24} fill={KIN.bg} fillOpacity={0.6}
                          stroke={p.corCiano} strokeWidth={2.6} />
                  <text x={R} y={y + 8} fontFamily={SANS} fontWeight={800} fontSize={28}
                        fill={p.corCiano} textAnchor="middle"
                        opacity={1 - (i === 0 ? pWhats : pCrm)}>?</text>
                  <Glifo nome={i === 0 ? "whatsapp" : "kanban"} cor={i === 0 ? p.corVerde : p.corCiano}
                         tam={34} x={R} y={y} peso={2} opacidade={i === 0 ? pWhats : pCrm} />
                </g>
              ))}
              {pBloco > 0.01 && (
                <g opacity={pBloco} transform={`translate(${tremeBloco} 0)`}>
                  <rect x={p.blocoX - p.blocoW / 2} y={p.blocoY - p.blocoH / 2}
                        width={p.blocoW} height={p.blocoH} rx={7}
                        fill={p.corMorto} fillOpacity={0.35} stroke={p.corMorto} strokeWidth={2.4} />
                  {trava > 0.02 && (
                    <path d={`M ${p.blocoX - p.blocoW / 2 - 9} ${p.blocoY - 16} l 0 32 M ${p.blocoX + p.blocoW / 2 + 9} ${p.blocoY - 16} l 0 32`}
                          stroke={p.corOuro} strokeWidth={3} opacity={trava} strokeLinecap="round" />
                  )}
                </g>
              )}
              {pModulo > 0.01 && (
                <g opacity={pModulo}>
                  <ModuloSistema x={p.moduloX + encaixe} y={p.moduloY} w={p.moduloW} h={p.moduloH}
                                 estado="solido" whats={pModulo} cor={p.corOuro}
                                 pulso={1 + 0.1 * ip(frame, p.fModulo + 10, p.fModulo + 18, 1, 0, SNAP)}
                                 glow="url(#cdn-glow)" />
                  {opFollow > 0.02 && (
                    <g opacity={opFollow}>
                      <path d={`M ${p.moduloX - 26} ${p.moduloY - p.moduloH - 4} C ${p.moduloX - 76} ${p.moduloY - p.moduloH - 54}, ${p.moduloX + 26} ${p.moduloY - p.moduloH - 58}, ${p.moduloX + 2} ${p.moduloY - p.moduloH - 6}`}
                            fill="none" stroke={p.corCiano} strokeWidth={2.4} />
                      <circle cx={p.moduloX - 26 + Math.sin(tFollow * Math.PI * 2) * 34}
                              cy={p.moduloY - p.moduloH - 30 - Math.cos(tFollow * Math.PI * 2) * 22}
                              r={4.5} fill={p.corCiano} filter="url(#cdn-glow)" />
                    </g>
                  )}
                  {pPass > 0.02 && (
                    <g opacity={pPass}>
                      <line x1={p.moduloX + p.moduloW / 2} y1={p.moduloY - p.moduloH / 2}
                            x2={p.silhuetaXs[0]! - 14} y2={p.silhuetaY} stroke={p.corOuro}
                            strokeWidth={2} opacity={0.7} />
                      {p.silhuetaXs.map((sx, i) => (
                        <Glifo key={i} nome="silhueta" cor={p.corOuro} tam={p.silhuetaTam}
                               x={sx} y={p.silhuetaY} peso={1.8}
                               opacidade={ip(frame, p.fPassagem + 6 + i * 4, p.fPassagem + 16 + i * 4, 0, 1)} />
                      ))}
                    </g>
                  )}
                </g>
              )}
              {pPortas > 0.01 && (
                <g opacity={pPortas}>
                  {[{ x: p.portaEsqX, gl: "chavedefenda", ab: abreEsq, op: 1 },
                    { x: p.portaDirX, gl: "mira", ab: 0, op: 0.6 * apagaDir }].map((d, i) => (
                    <g key={i} opacity={d.op}>
                      <g transform={`translate(${d.x} ${p.portaY}) scale(${1 - 0.55 * d.ab} 1) translate(${-d.x} ${-p.portaY})`}>
                        <rect x={d.x - p.portaW / 2} y={p.portaY - p.portaH} width={p.portaW}
                              height={p.portaH} rx={5} fill={KIN.bg} fillOpacity={0.45}
                              stroke={d.ab > 0.5 ? p.corVerde : p.corOuro} strokeWidth={2.8} />
                        <Glifo nome={d.gl} cor={d.ab > 0.5 ? p.corVerde : p.corOuro} tam={30}
                               x={d.x} y={p.portaY - p.portaH / 2} peso={1.9} />
                      </g>
                      {d.ab > 0.1 && (
                        <line x1={d.x - p.portaW / 2} y1={p.portaY} x2={d.x + p.portaW / 2} y2={p.portaY}
                              stroke={p.corVerde} strokeWidth={3} opacity={d.ab} />
                      )}
                    </g>
                  ))}
                </g>
              )}
              {opCal > 0.01 && (
                <g opacity={opCal}>
                  <Glifo nome="gradedias" cor={solidoCal > 0.5 ? p.corOuro : p.corMorto} tam={40}
                         x={calX} y={calY} peso={solidoCal > 0.5 ? 2.2 : 1.8}
                         filtro={solidoCal > 0.5 ? "url(#cdn-glow)" : undefined} />
                </g>
              )}
            </g>

            {pCartao > 0.005 && (
              <Cartao id="cdn-cartao" x={POSES_CARTAO.b9_06.x} y={POSES_CARTAO.b9_06.y}
                      escala={POSES_CARTAO.b9_06.escala} p={pCartao} slot={1}
                      barra={barra} rotuloBarra={p.rotuloBarra} video={video}
                      postos={postos} linhas={[0, 0]} op={1} />
            )}
          </g>
        </g>
      </svg>
      <div style={{ display: "none" }}>{MORTO}</div>
    </AbsoluteFill>
  );
};

export const caminhoDaAnaDefaults: Props = {
  durF: 909, impactFrame: 697, transparent: true, fSai: 897,
  zonaX: 1560, zonaY: 30, zonaW: 340, zonaH: 620,
  scrimOp: 0.82, fadeL: 40, fadeR: 0, fadeT: 30, fadeB: 60,
  pistaFantasmaX: 1620, pistaRealX: 1716,
  partidaY: 70, prateleiraY: 158, casoY: 232, callFantasmaY: 288,
  no1Y: 250, no2Y: 332, blocoX: 1830, blocoY: 340, blocoW: 90, blocoH: 54,
  moduloX: 1722, moduloY: 392, moduloW: 70, moduloH: 54,
  silhuetaXs: [1812, 1846], silhuetaY: 400, silhuetaTam: 22,
  portaEsqX: 1660, portaDirX: 1746, portaY: 520, portaW: 60, portaH: 80,
  chegadaY: 570, encolhe: 0.55,
  rotuloRag: "RAG", rotuloRagTam: 32, rotuloBarra: "30 min",
  fCaminhoFantasma: 57, fReal: 68, fMelhor: 127, fPerguntas: 197,
  fWhats: 269, fCrm: 298, fBloco: 337, fModulo: 391,
  fFollow: 434, fPassagem: 494, fMigrar: 536, fPortas: 569,
  fEscolhe: 622, fCartao: 710, fBarra: 757, fMeet: 776,
  fPosto1: 810, fPosto2: 832, fPosto3: 889,
  shake: 2,
  corOuro: KIN.gold, corCiano: KIN.cyan, corVerde: KIN.green, corMorto: MORTO,
};
