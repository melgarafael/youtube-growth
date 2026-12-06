import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, MONO, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const iaRespondeComentariosSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
type Props = z.infer<typeof iaRespondeComentariosSchema>;
export const iaRespondeComentariosDefaults: Props = { durF: 180 };

const F_IA = 21;
const F_RESPONDER = 43;
const F_TODOS = 51;
const F_DUVIDA = 99;
const F_SUPORTE = 131;
const F_XING = 149;
const F_TUDO = 163;

const CX = 230, CW = 820, CH = 150;
const RX = 350, RW = 700, RH = 100;
const NO = { x: 1400, y: 410, s: 260 };
const NC = NO.s / 2;
const LINHAS = [
  { tag: "dúvida técnica", f: F_DUVIDA, top: 90 },
  { tag: "suporte", f: F_SUPORTE, top: 400 },
  { tag: "xingamento", f: F_XING, top: 710 },
];

const vis = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const Avatar: React.FC<{ cor: string }> = ({ cor }) => (
  <g stroke={cor} strokeWidth={3} fill="none" strokeLinecap="round">
    <circle cx={70} cy={75} r={36} />
    <circle cx={70} cy={66} r={11} />
    <path d="M 49 98 a 21 19 0 0 1 42 0" />
  </g>
);

const Centelha: React.FC<{ cx: number; cy: number; r: number; cheio: number }> = ({ cx, cy, r, cheio }) => {
  const q = r * 0.15;
  return (
    <path d={`M ${cx} ${cy - r} Q ${cx + q} ${cy - q} ${cx + r} ${cy} Q ${cx + q} ${cy + q} ${cx} ${cy + r} Q ${cx - q} ${cy + q} ${cx - r} ${cy} Q ${cx - q} ${cy - q} ${cx} ${cy - r} Z`}
          stroke={VIDRO.acento} strokeWidth={3.5} fill={VIDRO.acento} fillOpacity={cheio} strokeLinejoin="round" />
  );
};

const Conteudo: React.FC<Props> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 7);

  const abre = interpolate(f, [38, 72], [0, 1], { ...clamp, easing: PASSEIO });
  const esc = 1.3 - 0.3 * abre;
  const tx = (960 - NO.x - NC) * (1 - abre);

  const acorda = vis(f, F_IA - 4, 14);
  const onda = interpolate(f, [F_RESPONDER - 2, F_RESPONDER + 22], [0, 1], clamp);
  const tudo = vis(f, F_TUDO - 3, 10);
  const no = deslize(f, { entra: -10, de: "baixo", dist: 60 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="iarespondecomentarios" />
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${NO.x + NC}px ${NO.y + NC}px`, transform: `translateX(${tx}px) scale(${esc})` }}>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          {LINHAS.map((l, i) => {
            const de = l.f + 2;
            const t = interpolate(f, [de, de + 12], [0, 1], { ...clamp, easing: PASSEIO });
            const y1 = l.top + CH + 14 + RH / 2;
            const x0 = NO.x - 8, x1 = RX + RW + 12;
            const d = `M ${x0} ${NO.y + NC + (i - 1) * 60} C ${x0 - 160} ${NO.y + NC + (i - 1) * 60}, ${x1 + 160} ${y1}, ${x1} ${y1}`;
            const aceso = Math.max(interpolate(f, [de, de + 4, de + 18, de + 30], [0, 1, 1, 0.35], clamp), tudo);
            return (
              <g key={i}>
                <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} stroke={VIDRO.acento} strokeWidth={3.5}
                      opacity={0.35 + 0.65 * aceso} style={{ filter: aceso > 0.6 ? `drop-shadow(0 0 8px ${VIDRO.acento})` : undefined }} />
              </g>
            );
          })}
          {onda > 0 && onda < 1 ? (
            <circle cx={NO.x + NC} cy={NO.y + NC} r={NC + 90 * onda} stroke={VIDRO.acento} strokeWidth={3} opacity={1 - onda} />
          ) : null}
        </svg>

        <div style={{ position: "absolute", left: NO.x, top: NO.y, width: NO.s, height: NO.s, transform: no.transform }}>
          <Vidro densidade={0.8} raio={40} brilho={interpolate(f, [0, 26], [0.1, 1], { ...clamp, easing: DESLIZE })}
                 style={{ opacity: no.opacity, height: NO.s }}>
            <svg viewBox={`0 0 ${NO.s} ${NO.s}`} width={NO.s} height={NO.s} fill="none" style={{ display: "block" }}>
              <circle cx={NC} cy={NC} r={92} fill={VIDRO.acento} opacity={(0.1 + 0.18 * tudo) * acorda * (0.75 + 0.25 * pulso)} />
              <circle cx={NC} cy={NC} r={92} stroke={acorda > 0.5 ? VIDRO.acento : VIDRO.apagado} strokeWidth={4} pathLength={3}
                      strokeDasharray="0.8 0.2" transform={`rotate(${-90 + f * 0.6} ${NC} ${NC})`} opacity={0.4 + 0.6 * acorda} />
              <g transform={`rotate(${Math.sin(f / 30) * 6} ${NC} ${NC})`}>
                <Centelha cx={NC} cy={NC} r={58} cheio={0.15 + 0.75 * Math.max(acorda * 0.5, tudo)} />
              </g>
            </svg>
          </Vidro>
          <div style={{ position: "absolute", inset: 0, borderRadius: 40, pointerEvents: "none", opacity: Number(no.opacity) * Math.max(acorda * 0.7, tudo),
            boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${40 + 20 * pulso}px ${VIDRO.acento}66` }} />
        </div>

        {LINHAS.map((l, i) => {
          const stC = deslize(f, { entra: F_TODOS - 4 + i * 5, de: "esq", dist: 160 });
          const tag = vis(f, l.f - 3, 10);
          const vez = interpolate(f, [l.f - 3, l.f + 4, (LINHAS[i + 1]?.f ?? F_TUDO) - 3, (LINHAS[i + 1]?.f ?? F_TUDO) + 8], [0, 1, 1, 0.25], clamp);
          const stR = deslize(f, { entra: l.f + 4, de: "cima", dist: 46, dur: 14 });
          const linhas = interpolate(f - l.f - 8, [0, 14], [0, 1], { ...clamp, easing: DESLIZE });
          const check = interpolate(f, [F_TUDO - 2 + i * 2, F_TUDO + 10 + i * 2], [0, 1], { ...clamp, easing: PASSEIO });
          const xing = i === 2;
          return (
            <React.Fragment key={i}>
              <svg width={1920} height={1080} viewBox="0 0 1920 1080" fill="none" style={{ position: "absolute", inset: 0 }}>
                <path d={`M ${CX + 70} ${l.top + CH + 4} V ${l.top + CH + 14 + RH / 2 - 20} a 20 20 0 0 0 20 20 H ${RX - 8}`}
                      stroke={VIDRO.acento} strokeWidth={3} strokeLinecap="round" opacity={0.8 * Number(stR.opacity)} />
              </svg>
              <div style={{ position: "absolute", left: CX, top: l.top, width: CW, height: CH, transform: stC.transform }}>
                <Vidro densidade={0.8} raio={28} brilho={interpolate(f - F_TODOS - i * 5, [0, 24], [0.1, 1], { ...clamp, easing: DESLIZE })}
                       style={{ opacity: Number(stC.opacity) * (0.6 + 0.4 * Math.max(vez, tag * 0.6, 1 - vis(f, F_DUVIDA - 6, 10))), height: CH }}>
                  <svg viewBox={`0 0 ${CW} ${CH}`} width={CW} height={CH} fill="none" strokeLinecap="round" style={{ display: "block" }}>
                    <Avatar cor={VIDRO.tinta} />
                    {xing && tag > 0.3 ? null : (
                      <>
                        <path d={`M 136 62 h ${240 - i * 30}`} stroke={VIDRO.tinta} strokeWidth={10} opacity={0.8} />
                        <path d={`M 136 98 h ${150 + i * 20}`} stroke={VIDRO.apagado} strokeWidth={10} opacity={0.55} />
                      </>
                    )}
                    {xing ? (
                      <text x={136} y={98} fontFamily={SANS} fontWeight={800} fontSize={60} fill={VIDRO.tinta} opacity={tag}
                            transform={`rotate(${Math.sin(f * 1.3) * 1.5 * tag} 220 80)`}>#@%&!</text>
                    ) : null}
                  </svg>
                  <div style={{ position: "absolute", right: 28, top: CH / 2 - 26, height: 52, display: "flex", alignItems: "center", gap: 12,
                    padding: "0 20px", borderRadius: 26, fontFamily: MONO, fontSize: 28, letterSpacing: 2, textTransform: "uppercase",
                    color: vez > 0.5 ? "#03161A" : VIDRO.tinta, background: vez > 0.5 ? VIDRO.acento : "rgba(255,255,255,0.08)",
                    boxShadow: vez > 0.5 ? `0 0 28px ${VIDRO.acento}77` : "inset 0 0 0 1.5px rgba(255,255,255,0.2)",
                    opacity: tag, transform: `translateX(${(1 - tag) * 40}px)` }}>{l.tag}</div>
                </Vidro>
                <div style={{ position: "absolute", inset: 0, borderRadius: 28, pointerEvents: "none", opacity: vez * Number(stC.opacity),
                  boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 40px ${VIDRO.acento}44` }} />
              </div>
              <div style={{ position: "absolute", left: RX, top: l.top + CH + 14, width: RW, height: RH, transform: stR.transform }}>
                <Vidro densidade={0.8} raio={24} style={{ opacity: stR.opacity, height: RH }}>
                  <svg viewBox={`0 0 ${RW} ${RH}`} width={RW} height={RH} fill="none" strokeLinecap="round" style={{ display: "block" }}>
                    <circle cx={52} cy={RH / 2} r={28} stroke={VIDRO.acento} strokeWidth={3} />
                    <Centelha cx={52} cy={RH / 2} r={17} cheio={0.6} />
                    <path d={`M 104 ${RH / 2 - 14} h ${(xing ? 150 : 300 - i * 40) * linhas}`} stroke={VIDRO.tinta} strokeWidth={9} opacity={0.8} />
                    <path d={`M 104 ${RH / 2 + 16} h ${(xing ? 90 : 200) * linhas}`} stroke={VIDRO.apagado} strokeWidth={9} opacity={0.55} />
                    {xing ? (
                      <g transform={`translate(${290} ${RH / 2})`} opacity={linhas} stroke={VIDRO.acento} strokeWidth={4}>
                        <circle r={26} />
                        <circle cx={-9} cy={-6} r={2.5} fill={VIDRO.acento} />
                        <circle cx={9} cy={-6} r={2.5} fill={VIDRO.acento} />
                        <path d="M -13 6 Q 0 19 13 6" />
                      </g>
                    ) : null}
                    <path d={`M ${RW - 92} ${RH / 2} l 18 19 l 34 -40`} stroke={VIDRO.acento} strokeWidth={8} strokeLinejoin="round"
                          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check} opacity={check > 0 ? 1 : 0}
                          style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }} />
                  </svg>
                </Vidro>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const MotionIaRespondeComentarios: React.FC<Props> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;
