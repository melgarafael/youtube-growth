import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, MONO, PASSEIO, Pilula, Rotulo, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const instaladorEmFasesSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
type Props = z.infer<typeof instaladorEmFasesSchema>;
export const instaladorEmFasesDefaults: Props = { durF: 1063 };

const F_FASE1 = 12;
const F_SERVIDOR = 32;
const F_FASE2 = 54;
const F_INFORMACOES = 123;
const F_API = 192;
const PROVEDORES = [
  { t: "OpenAI", f: 276 },
  { t: "Gemini", f: 288 },
  { t: "Anthropic", f: 311 },
  { t: "OpenRouter", f: 336 },
  { t: "DeepSeek", f: 362 },
  { t: "personalizados", f: 385 },
];
const F_EMAIL = 486;
const F_SENHA = 494;
const F_DOMINIO = 564;
const F_DNS = 612;
const F_CORES = 659;
const F_DIGITANDO = 747;
const F_CONCLUIR = 815;
const F_DEMORAR = 846;
const F_3 = 861, F_4 = 870;
const F_BANCO = 939;
const F_ONBOARDING = 1013;
const F_CONTA = 1042;
const TROCA = [F_FASE2 - 2, F_DEMORAR - 8, F_ONBOARDING - 10];

const P = { x: 1300, y: 30, w: 560, h: 420 };
const TRILHO = 92, PALCO = P.h - TRILHO, PAD = 30;

const vis = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const Check: React.FC<{ t: number; tam?: number }> = ({ t, tam = 34 }) => (
  <svg viewBox="0 0 34 34" width={tam} height={tam} fill="none" style={{ flex: "none" }}>
    <rect x={2} y={2} width={30} height={30} rx={9} stroke={t > 0 ? VIDRO.acento : "rgba(169,187,196,0.5)"} strokeWidth={2.5}
          fill={t > 0.5 ? VIDRO.acento : "none"} />
    <path d="M 9 17.5 l 5.5 5.5 l 10.5 -12" stroke="#03161A" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round"
          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} opacity={t > 0 ? 1 : 0} />
  </svg>
);

const Palco: React.FC<{ f: number; i: number; children: React.ReactNode }> = ({ f, i, children }) => {
  const entra = i === 0 ? -100 : TROCA[i - 1];
  const sai = TROCA[i];
  const a = interpolate(f - entra, [0, 18], [0, 1], { ...clamp, easing: DESLIZE });
  const b = sai === undefined ? 0 : interpolate(f - sai, [0, 12], [0, 1], { ...clamp, easing: PASSEIO });
  if (a <= 0 || b >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: P.w, height: PALCO, padding: `18px ${PAD}px`,
      transform: `translateX(${(1 - a) * 200 - b * 200}px)`, opacity: Math.min(interpolate(a, [0, 0.35], [0, 1], clamp), 1 - b) }}>
      {children}
    </div>
  );
};

const Pergunta: React.FC<{ f: number; de: number; ate: number; marca: number; rotulo: string; children?: React.ReactNode; extra?: React.ReactNode }> = ({
  f, de, ate, marca, rotulo, children, extra,
}) => {
  const st = deslize(f, { entra: de - 4, de: "dir", dist: 40, dur: 14 });
  const vez = interpolate(f, [de - 4, de + 2, ate - 4, ate + 6], [0, 1, 1, 0], clamp);
  const t = interpolate(f - marca, [0, 10], [0, 1], { ...clamp, easing: PASSEIO });
  return (
    <div style={{ ...st, borderRadius: 16, padding: "3px 12px", marginLeft: -12, marginRight: -12,
      background: `${comAlfa(VIDRO.acento, 0.1 * vez)}`, boxShadow: vez > 0.05 ? `inset 0 0 0 ${2 * vez}px ${VIDRO.acento}` : "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, height: 42 }}>
        <Check t={t} />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: vez > 0.5 ? VIDRO.tinta : "#D5E0E6", whiteSpace: "nowrap" }}>{rotulo}</div>
        {extra}
      </div>
      {children}
    </div>
  );
};

const Conteudo: React.FC<Props> = ({ durF }) => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);
  const mov = deslize(f, { entra: F_FASE1 - 10, sai: durF - 14, de: "dir", dist: 160 });
  const op = f >= durF - 5 ? 0 : Number(mov.opacity);

  const etapa = f < TROCA[0] ? 0 : f < TROCA[1] ? 1 : f < TROCA[2] ? 2 : 3;
  const passo = (P.w - 2 * 60) / 3;

  const barra = interpolate(f, [F_SERVIDOR - 10, F_FASE2 - 4], [0, 1], { ...clamp, easing: PASSEIO });

  const fantasmas = vis(f, F_INFORMACOES - 6, 14) * (1 - vis(f, F_API - 4, 10));
  const abreIA = interpolate(f, [F_API + 60, F_API + 80, F_EMAIL - 10, F_EMAIL + 4], [0, 1, 1, 0], { ...clamp, easing: PASSEIO });
  const caret = Math.floor(f / 8) % 2 === 0;
  const digitos = Math.max(0, Math.min(6, Math.floor((f - F_DIGITANDO) / 6)));

  const relogio = interpolate(f, [F_DEMORAR, F_ONBOARDING - 14], [0, 1], { ...clamp });
  const banco = interpolate(f, [F_BANCO - 4, F_ONBOARDING - 14], [0, 1], { ...clamp, easing: PASSEIO });

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, transform: mov.transform }}>
        <Vidro densidade={0.86} raio={30} brilho={interpolate(f - F_FASE1, [-6, 24], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: op, height: P.h }}>
          <svg viewBox={`0 0 ${P.w} ${TRILHO}`} width={P.w} height={TRILHO} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            <path d={`M 60 46 H ${P.w - 60}`} stroke="rgba(169,187,196,0.35)" strokeWidth={3} />
            <path d={`M 60 46 H ${60 + passo * TROCA.reduce((n, t) => n + interpolate(f, [t - 4, t + 14], [0, 1], { ...clamp, easing: PASSEIO }), 0)}`}
                  stroke={VIDRO.acento} strokeWidth={4} style={{ filter: `drop-shadow(0 0 6px ${VIDRO.acento})` }} />
            {[0, 1, 2, 3].map((i) => {
              const x = 60 + passo * i;
              const feito = i < etapa, ativo = i === etapa;
              const cor = feito ? "#03161A" : ativo ? VIDRO.acento : VIDRO.apagado;
              return (
                <g key={i} transform={`translate(${x} 46)`}>
                  {ativo ? <circle r={30 + 4 * pulso} stroke={VIDRO.acento} strokeWidth={2} opacity={0.5} /> : null}
                  <circle r={25} fill={feito ? VIDRO.acento : "#0D141A"} stroke={feito || ativo ? VIDRO.acento : "rgba(169,187,196,0.5)"} strokeWidth={3} />
                  {i < 2 ? (
                    <text y={10} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={28} fill={cor}>{i + 1}</text>
                  ) : i === 2 ? (
                    <g stroke={cor} strokeWidth={3}><circle r={11} /><path d="M 0 -6 V 0 L 5 4" /></g>
                  ) : (
                    <g stroke={cor} strokeWidth={3}><circle cy={-5} r={6} /><path d="M -10 12 a 10 9 0 0 1 20 0" /></g>
                  )}
                </g>
              );
            })}
          </svg>

          <div style={{ position: "relative", height: PALCO, overflow: "hidden", borderTop: "1.5px solid rgba(255,255,255,0.12)" }}>
            <Palco f={f} i={0}>
              <Rotulo corpo={26}>fase 1</Rotulo>
              <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 34 }}>
                <svg viewBox="0 0 70 80" width={70} height={80} fill="none" stroke={VIDRO.tinta} strokeWidth={3} strokeLinecap="round" style={{ flex: "none" }}>
                  {[0, 1, 2].map((k) => <rect key={k} x={4} y={6 + k * 24} width={62} height={18} rx={5} />)}
                  {[0, 1, 2].map((k) => <circle key={k} cx={54} cy={15 + k * 24} r={3} fill={VIDRO.acento} stroke="none" opacity={barra > k / 3 ? 1 : 0.3} />)}
                </svg>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: VIDRO.tinta, ...deslize(f, { entra: F_SERVIDOR - 6, de: "baixo", dist: 24 }) }}>servidor</div>
              </div>
              <div style={{ marginTop: 34, height: 18, borderRadius: 9, background: "rgba(169,187,196,0.2)", overflow: "hidden" }}>
                <div style={{ width: `${barra * 100}%`, height: "100%", borderRadius: 9, background: VIDRO.acento, boxShadow: `0 0 18px ${VIDRO.acento}` }} />
              </div>
            </Palco>

            <Palco f={f} i={1}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
                <Rotulo corpo={26}>fase 2</Rotulo>
                <svg viewBox="0 0 40 40" width={36} height={36} style={{ opacity: vis(f, 95, 10) }}>
                  <circle cx={20} cy={20} r={17} fill="none" stroke={VIDRO.acento} strokeWidth={3} />
                  <text x={20} y={28} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={24} fill={VIDRO.acento}>?</text>
                </svg>
              </div>
              {fantasmas > 0 ? (
                <div style={{ position: "absolute", left: PAD, right: PAD, top: 76, opacity: fantasmas }}>
                  {[0, 1, 2, 3].map((k) => (
                    <div key={k} style={{ display: "flex", alignItems: "center", gap: 16, height: 54, transform: `translateX(${(1 - vis(f, F_INFORMACOES - 6 + k * 4, 12)) * 40}px)` }}>
                      <Check t={0} />
                      <div style={{ width: 200 - k * 30, height: 12, borderRadius: 6, background: "rgba(169,187,196,0.3)" }} />
                    </div>
                  ))}
                </div>
              ) : null}
              {f >= F_API - 6 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Pergunta f={f} de={F_API} ate={F_EMAIL} marca={F_EMAIL - 6} rotulo="API da IA">
                    {abreIA > 0 ? (
                      <div style={{ height: 196 * abreIA, overflow: "hidden" }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, padding: "10px 0 6px 50px" }}>
                          {PROVEDORES.map((p, i) => {
                            const prox = PROVEDORES[i + 1]?.f ?? F_EMAIL - 30;
                            const st = deslize(f, { entra: p.f - 4, de: "baixo", dist: 20, dur: 12 });
                            const base: React.CSSProperties = { whiteSpace: "nowrap", ...st, opacity: f < p.f - 4 ? 0 : st.opacity };
                            return f >= p.f - 3 && f < prox - 3 ? (
                              <Pilula key={p.t} corpo={28} style={base}>{p.t}</Pilula>
                            ) : (
                              <div key={p.t} style={{ ...base, padding: "8px 18px", borderRadius: 28, fontFamily: SANS, fontWeight: 700, fontSize: 28,
                                color: VIDRO.tinta, boxShadow: "inset 0 0 0 2px rgba(169,187,196,0.45)" }}>{p.t}</div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </Pergunta>
                  {f >= F_EMAIL - 6 ? (
                    <Pergunta f={f} de={F_EMAIL} ate={F_DOMINIO} marca={F_DOMINIO - 6} rotulo="e-mail"
                      extra={<div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 8, opacity: vis(f, F_SENHA - 4, 10) }}>
                        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: "#D5E0E6" }}>senha</span>
                        <span style={{ fontFamily: MONO, fontSize: 28, letterSpacing: 2, color: VIDRO.acento }}>••••</span>
                      </div>} />
                  ) : null}
                  {f >= F_DOMINIO - 6 ? (
                    <Pergunta f={f} de={F_DOMINIO} ate={F_CORES} marca={F_CORES - 6} rotulo="domínio"
                      extra={<div style={{ marginLeft: 8, padding: "2px 14px", borderRadius: 10, fontFamily: MONO, fontSize: 28, letterSpacing: 2,
                        color: VIDRO.acento, boxShadow: `inset 0 0 0 2px ${VIDRO.acento}`, ...deslize(f, { entra: F_DNS - 4, de: "dir", dist: 20, dur: 12 }) }}>DNS</div>} />
                  ) : null}
                  {f >= F_CORES - 6 ? (
                    <Pergunta f={f} de={F_CORES} ate={F_DIGITANDO} marca={F_DIGITANDO - 6} rotulo="cores"
                      extra={<div style={{ display: "flex", gap: 10, marginLeft: 8 }}>
                        {[VIDRO.acento, VIDRO.tinta, VIDRO.apagado].map((c, k) => (
                          <span key={k} style={{ width: 30, height: 30, borderRadius: 15, background: c,
                            transform: `scale(${vis(f, F_CORES + 2 + k * 4, 10)})` }} />
                        ))}
                      </div>} />
                  ) : null}
                  {f >= F_DIGITANDO - 6 ? (
                    <Pergunta f={f} de={F_DIGITANDO} ate={F_CONCLUIR} marca={F_CONCLUIR} rotulo="terminal"
                      extra={<div style={{ marginLeft: 8, fontFamily: MONO, fontSize: 30, color: VIDRO.acento, whiteSpace: "pre" }}>
                        {"› " + "•".repeat(digitos)}<span style={{ opacity: caret ? 1 : 0 }}>▌</span>
                      </div>} />
                  ) : null}
                </div>
              ) : null}
            </Palco>

            <Palco f={f} i={2}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: PALCO - 36 }}>
                <div style={{ position: "relative", width: 230, height: 230 }}>
                  <svg viewBox="0 0 230 230" width={230} height={230} fill="none" strokeLinecap="round">
                    <circle cx={115} cy={115} r={100} stroke="rgba(169,187,196,0.25)" strokeWidth={12} />
                    <circle cx={115} cy={115} r={100} stroke={VIDRO.acento} strokeWidth={12} pathLength={1} strokeDasharray="1 1"
                            strokeDashoffset={1 - relogio} transform="rotate(-90 115 115)" style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
                  </svg>
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: VIDRO.tinta, letterSpacing: -1, whiteSpace: "nowrap" }}>
                      <span style={{ opacity: vis(f, F_3 - 4, 8) }}>3</span>
                      <span style={{ opacity: vis(f, F_4 - 4, 8) }}>–4</span>
                    </div>
                    <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: VIDRO.apagado, opacity: vis(f, F_4, 10) }}>MIN</div>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, ...deslize(f, { entra: F_BANCO - 6, de: "baixo", dist: 30 }) }}>
                  <svg viewBox="0 0 120 150" width={120} height={150} fill="none" strokeWidth={4}>
                    <defs><clipPath id="corpoBanco"><path d="M 10 24 V 126 a 50 16 0 0 0 100 0 V 24 Z" /></clipPath></defs>
                    <rect x={0} y={150 - 130 * banco} width={120} height={150} fill={VIDRO.acento} opacity={0.45} clipPath="url(#corpoBanco)" />
                    <ellipse cx={60} cy={24} rx={50} ry={16} stroke={VIDRO.tinta} />
                    <path d="M 10 24 V 126 a 50 16 0 0 0 100 0 V 24 M 10 58 a 50 16 0 0 0 100 0 M 10 92 a 50 16 0 0 0 100 0" stroke={VIDRO.tinta} />
                  </svg>
                  <Rotulo corpo={26}>banco</Rotulo>
                </div>
              </div>
            </Palco>

            <Palco f={f} i={3}>
              <Rotulo corpo={26}>onboarding</Rotulo>
              <div style={{ marginTop: 26, ...deslize(f, { entra: F_CONTA - 6, de: "baixo", dist: 40 }) }}>
                <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "22px 26px", borderRadius: 22,
                  boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${24 + 12 * pulso}px ${VIDRO.acento}55`, background: comAlfa(VIDRO.acento, 0.08) }}>
                  <svg viewBox="0 0 80 80" width={84} height={84} fill="none" stroke={VIDRO.acento} strokeWidth={4} strokeLinecap="round" style={{ flex: "none" }}>
                    <circle cx={40} cy={40} r={36} />
                    <circle cx={40} cy={32} r={12} />
                    <path d="M 18 64 a 22 18 0 0 1 44 0" />
                  </svg>
                  <div>
                    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: VIDRO.tinta }}>conta</div>
                    <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                      <div style={{ width: 150, height: 12, borderRadius: 6, background: "rgba(169,187,196,0.4)" }} />
                      <div style={{ width: 80, height: 12, borderRadius: 6, background: "rgba(169,187,196,0.25)" }} />
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 26, display: "flex", gap: 10, opacity: vis(f, F_ONBOARDING, 12) * (1 - 0.5 * vis(f, F_CONTA, 10)) }}>
                {[0, 1, 2].map((k) => (
                  <span key={k} style={{ flex: 1, height: 10, borderRadius: 5, background: k === 0 ? VIDRO.acento : "rgba(169,187,196,0.3)" }} />
                ))}
              </div>
            </Palco>
          </div>
        </Vidro>
      </div>
    </AbsoluteFill>
  );
};

export const MotionInstaladorEmFases: React.FC<Props> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;
