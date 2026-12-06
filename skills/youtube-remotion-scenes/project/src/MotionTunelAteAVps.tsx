import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, MONO, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const tunelAteAVpsSchema = z.object({ durF: z.number() });
export type TunelAteAVpsProps = z.infer<typeof tunelAteAVpsSchema>;
export const tunelAteAVpsDefaults: TunelAteAVpsProps = { durF: 875 };

const F = {
  recurso: 33, computador: 54, ambiente: 93, montar: 144, empresa: 159, rodar: 218,
  controlar: 265, terminal: 366, telinha: 554, tunel: 621, ia: 758,
};
const BLOCOS = [144, 156, 163, 171, 180, 191];
const LINHAS = [392, 427, 461, 496, 532, 563, 600, 662, 705, 780, 830];
const LARG = [210, 300, 160, 340, 250, 190, 320, 230, 280, 200, 310];

const NX = 170, NY = 330, NW = 520, NH = 330;
const VX = 1130, VY = 190, VW = 640, VH = 660;
const TY = 495, TX0 = NX + NW + 10, TX1 = VX - 10;
const IW = 150, IH = 130, ICX = (TX0 + TX1) / 2;

const ativo = (f: number, janelas: [number, number][]) =>
  Math.max(...janelas.map(([a, b]) => Math.min(
    interpolate(f, [a - 6, a + 6], [0, 1], clamp), interpolate(f, [b - 8, b + 8], [1, 0], clamp))));
const cor = (a: number) => interpolateColors(a, [0, 1], [VIDRO.apagado, VIDRO.acento]);
const titulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, letterSpacing: -1,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const ICONES: React.ReactNode[] = [
  <path key="a" d="M -24 20 V 0 M -8 20 V -18 M 8 20 V -6 M 24 20 V -24" />,
  <g key="b"><circle cy={-12} r={10} /><path d="M -20 22 a 20 18 0 0 1 40 0" /></g>,
  <g key="c"><rect x={-26} y={-17} width={52} height={36} rx={5} /><path d="M -26 -14 L 0 5 L 26 -14" /></g>,
  <path key="d" d="M -22 -16 H 22 M -22 0 H 22 M -22 16 H 6" />,
  <g key="e"><circle r={21} /><circle r={8} /></g>,
  <path key="f" d="M -24 -18 H 24 V 10 H -6 L -18 22 V 10 H -24 Z" />,
];

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const aNb = ativo(f, [[0, 73], [295, 330]]);
  const aVps = ativo(f, [[73, 250], [640, 668], [835, 900]]);
  const aTerm = ativo(f, [[354, 604]]);
  const aTunel = ativo(f, [[608, 744]]);
  const aIa = ativo(f, [[750, 900]]);

  const nb = deslize(f, { entra: -8, de: "esq", dist: 150 });
  const vps = deslize(f, { entra: -4, de: "dir", dist: 150 });
  const medidor = 0.17 + 0.04 * Math.sin(f / 13) + 0.02 * Math.sin(f / 5);
  const contorno = interpolate(f, [F.ambiente - 4, F.ambiente + 24], [0, 1], { ...clamp, easing: PASSEIO });
  const nascidos = BLOCOS.filter((b) => f >= b).length;
  const carga = 0.1 + 0.11 * interpolate(f, [BLOCOS[0], BLOCOS[5] + 20], [0, 6], clamp) + 0.03 * Math.sin(f / 7);
  const term = deslize(f, { entra: F.terminal - 8, de: "baixo", dist: 70 });
  const elo = interpolate(f, [F.controlar - 4, F.controlar + 30], [0, 1], { ...clamp, easing: PASSEIO });
  const tubo = interpolate(f, [F.tunel - 4, F.tunel + 30], [0, 1], { ...clamp, easing: PASSEIO });
  const ia = deslize(f, { entra: F.ia - 5, de: "cima", dist: 90 });
  const iaIn = Number(ia.opacity);
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);
  const corTubo = cor(Math.max(aTunel, 0.45 * aIa));
  const linhas = LINHAS.map((at, i) => ({ at, w: LARG[i] })).filter((l) => f >= l.at).slice(-5);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="tunelvps" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${(1 - Number(nb.opacity)) * -150} 0)`} opacity={Number(nb.opacity)}>
          <path d={`M ${NX - 44} ${NY + NH + 14} H ${NX + NW + 44} L ${NX + NW + 14} ${NY + NH + 44} H ${NX - 14} Z`}
                stroke={cor(Math.max(aNb, aTerm * 0.6))} strokeWidth={3} fill="rgba(9,15,20,0.7)" />
          <path d={`M ${NX + NW / 2 - 50} ${NY + NH + 28} H ${NX + NW / 2 + 50}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.6} />
        </g>

        <rect x={VX - 26} y={VY - 26} width={VW + 52} height={VH + 52} rx={52} stroke={cor(aVps)} strokeWidth={3}
              pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - contorno} opacity={0.55 + 0.45 * aVps}
              style={{ filter: `drop-shadow(0 0 ${10 * aVps}px ${VIDRO.acento})` }} />

        <g opacity={(1 - tubo) * 0.8}>
          <path d={`M ${TX0} ${TY} H ${TX1}`} stroke={VIDRO.apagado} strokeWidth={2.5} strokeDasharray="4 14"
                pathLength={420} clipPath={undefined} opacity={elo} />
          {elo > 0.2 ? <circle cx={TX0 + (TX1 - TX0) * ((f * 0.016) % 1)} cy={TY} r={7} fill={VIDRO.acento} opacity={elo} /> : null}
        </g>

        {tubo > 0 ? (
          <g style={{ filter: `drop-shadow(0 0 ${6 + 12 * aTunel}px ${VIDRO.acento}88)` }}>
            <rect x={TX0} y={TY - 26} width={(TX1 - TX0) * tubo} height={52} fill={VIDRO.acento} opacity={0.08 + 0.06 * aTunel} />
            {[-26, 26].map((dy) => (
              <path key={dy} d={`M ${TX0} ${TY + dy} H ${TX0 + (TX1 - TX0) * tubo}`} stroke={corTubo} strokeWidth={3} />
            ))}
            <ellipse cx={TX0} cy={TY} rx={9} ry={26} stroke={corTubo} strokeWidth={3} />
            <ellipse cx={TX1} cy={TY} rx={9} ry={26} stroke={corTubo} strokeWidth={3} opacity={interpolate(tubo, [0.9, 1], [0, 1], clamp)} />
            {[0, 1, 2, 3].map((i) => {
              const t = (f * 0.013 + i / 4) % 1;
              if (t > tubo) return null;
              return <rect key={i} x={TX0 + (TX1 - TX0) * t - 17} y={TY - 4 - 11 * iaIn} width={34} height={8} rx={4}
                           fill={VIDRO.tinta} opacity={Math.sin(t * Math.PI)} />;
            })}
            {iaIn > 0 ? [0, 1, 2].map((i) => {
              const t = (f * 0.011 + i / 3) % 1;
              return <rect key={i} x={TX1 - (TX1 - TX0) * t - 17} y={TY + 7} width={34} height={8} rx={4}
                           fill={VIDRO.acento} opacity={iaIn * Math.sin(t * Math.PI)} />;
            }) : null}
          </g>
        ) : null}
      </svg>

      <div style={{ position: "absolute", left: NX, top: NY - 74, width: NW, display: "flex", alignItems: "center", gap: 24,
        ...deslize(f, { entra: F.recurso - 4, de: "cima", dist: 40 }) }}>
        <Rotulo corpo={30}>recurso</Rotulo>
        <div style={{ flex: 1, height: 12, borderRadius: 6, background: "rgba(169,187,196,0.22)" }}>
          <div style={{ width: `${medidor * 100}%`, height: 12, borderRadius: 6, background: VIDRO.acento,
            boxShadow: `0 0 14px ${VIDRO.acento}` }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: NX, top: NY, width: NW, height: NH, transform: nb.transform }}>
        <Vidro raio={24} densidade={0.8} brilho={interpolate(f, [0, 30], [0.2, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(nb.opacity), height: NH }}>
          <div style={{ position: "relative", width: NW, height: NH }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ position: "absolute", left: 40, top: 56 + i * 44, width: [240, 150, 200][i], height: 10,
                borderRadius: 5, background: VIDRO.apagado, opacity: 0.22 }} />
            ))}
            <div style={{ position: "absolute", left: 18, top: 18, width: NW - 36, height: NH - 36, borderRadius: 14,
              background: "#010305", overflow: "hidden", ...term,
              boxShadow: `inset 0 0 0 2px ${cor(aTerm)}, 0 0 ${30 * aTerm}px ${VIDRO.acento}55` }}>
              <div style={{ height: 52, display: "flex", alignItems: "center", gap: 9, padding: "0 18px",
                borderBottom: "1.5px solid rgba(169,187,196,0.22)" }}>
                {[0, 1, 2].map((i) => <span key={i} style={{ width: 13, height: 13, borderRadius: "50%", background: VIDRO.apagado, opacity: 0.5 }} />)}
                <span style={{ marginLeft: 14, fontFamily: MONO, fontWeight: 500, fontSize: 30, color: aTerm > 0.5 ? VIDRO.tinta : VIDRO.apagado }}>
                  terminal
                </span>
              </div>
              <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
                {linhas.map((l, i) => {
                  const ultima = i === linhas.length - 1;
                  const w = l.w * interpolate(f - l.at, [0, 22], [0, 1], clamp);
                  return (
                    <div key={l.at} style={{ display: "flex", alignItems: "center", gap: 12, height: 22 }}>
                      <svg width={16} height={22} viewBox="0 0 16 22" fill="none"><path d="M 3 3 L 12 11 L 3 19" stroke={VIDRO.acento} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
                      <div style={{ width: w, height: 10, borderRadius: 5, background: ultima ? VIDRO.tinta : VIDRO.apagado, opacity: ultima ? 0.9 : 0.4 }} />
                      {ultima ? <div style={{ width: 13, height: 22, background: VIDRO.acento, opacity: f % 24 < 14 ? 1 : 0.15 }} /> : null}
                    </div>
                  );
                })}
                {linhas.length === 0 ? <div style={{ width: 13, height: 22, background: VIDRO.acento, opacity: f % 24 < 14 ? 1 : 0.15 }} /> : null}
              </div>
            </div>
          </div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 24, pointerEvents: "none", opacity: Number(nb.opacity) * aNb,
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 40px ${VIDRO.acento}55` }} />
      </div>
      <div style={{ ...titulo, left: NX - 60, width: NW + 120, top: NY + NH + 70, fontSize: 50,
        color: interpolateColors(aNb, [0, 1], [VIDRO.apagado, VIDRO.tinta]),
        ...deslize(f, { entra: -2, de: "baixo", dist: 40 }) }}>
        seu computador
      </div>

      <div style={{ position: "absolute", left: VX, top: VY, width: VW, height: VH, transform: vps.transform }}>
        <Vidro raio={34} densidade={0.7} brilho={interpolate(f, [4, 40], [0.2, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(vps.opacity), height: VH }}>
          <div style={{ position: "relative", width: VW, height: VH }}>
            {[0, 1, 2].map((i) => (
              <span key={i} style={{ position: "absolute", left: 40 + i * 26, top: 40, width: 12, height: 12, borderRadius: "50%",
                background: VIDRO.acento, opacity: 0.35 + 0.65 * (Math.sin(f / 6 + i * 2) > 0.2 ? 1 : 0.2) }} />
            ))}
            <div style={{ position: "absolute", left: 150, top: 40, width: VW - 190, height: 12, borderRadius: 6, background: "rgba(169,187,196,0.2)" }}>
              <div style={{ width: `${Math.min(0.86, carga) * 100}%`, height: 12, borderRadius: 6, background: cor(aVps) }} />
            </div>
            <div style={{ position: "absolute", left: 40, top: 86, ...deslize(f, { entra: F.empresa - 4, de: "esq", dist: 50 }) }}>
              <Rotulo corpo={30}>empresa inteira</Rotulo>
            </div>
            {BLOCOS.map((at, i) => {
              const e = deslize(f, { entra: at - 4, de: "baixo", dist: 60, dur: 16 });
              const novo = ativo(f, [[at, at + 26]]);
              const vivo = f >= at ? (f * 0.012 + i * 0.27) % 1 : 0;
              return (
                <div key={i} style={{ position: "absolute", left: 40 + (i % 3) * 195, top: 160 + Math.floor(i / 3) * 190, width: 170, height: 160,
                  borderRadius: 20, background: "rgba(5,9,13,0.62)", ...e,
                  boxShadow: `inset 0 0 0 2.5px ${cor(Math.max(novo, 0.25 * aVps))}, 0 0 ${26 * novo}px ${VIDRO.acento}66` }}>
                  <svg width={170} height={160} viewBox="-85 -70 170 160" fill="none" strokeLinecap="round" strokeLinejoin="round"
                       stroke={novo > 0.5 ? VIDRO.acento : VIDRO.tinta} strokeWidth={4.5} opacity={0.6 + 0.4 * novo}>
                    {ICONES[i]}
                    <path d="M -56 58 H 56" stroke={VIDRO.apagado} strokeWidth={6} opacity={0.3} />
                    <path d={`M -56 58 H ${-56 + 112 * vivo}`} stroke={VIDRO.acento} strokeWidth={6} />
                  </svg>
                </div>
              );
            })}
            {[0, 1].map((i) => (
              <div key={i} style={{ position: "absolute", left: 40, top: 550 + i * 46, width: VW - 80, height: 30, borderRadius: 10,
                boxShadow: "inset 0 0 0 2px rgba(169,187,196,0.3)" }}>
                <span style={{ position: "absolute", right: 14, top: 9, width: 12, height: 12, borderRadius: "50%", background: VIDRO.acento,
                  opacity: nascidos > 0 ? 0.4 + 0.6 * (Math.sin(f / 4 + i * 3) > 0 ? 1 : 0.2) : 0.3 }} />
                <div style={{ position: "absolute", left: 14, top: 12, width: 220 + i * 90, height: 6, borderRadius: 3, background: VIDRO.apagado, opacity: 0.3 }} />
              </div>
            ))}
          </div>
        </Vidro>
      </div>
      <div style={{ position: "absolute", left: VX, width: VW, top: VY - 104, display: "flex", justifyContent: "center",
        ...deslize(f, { entra: F.ambiente - 2, de: "cima", dist: 40 }) }}>
        <Rotulo corpo={30}>ambiente controlado</Rotulo>
      </div>
      <div style={{ ...titulo, left: VX, width: VW, top: VY + VH + 44, fontSize: 64,
        color: interpolateColors(aVps, [0, 1], [VIDRO.apagado, VIDRO.acento]),
        ...deslize(f, { entra: 0, de: "baixo", dist: 40 }) }}>
        VPS
      </div>

      <div style={{ position: "absolute", left: ICX - 200, width: 400, top: TY - 150 - 30 * iaIn, display: "flex", justifyContent: "center",
        ...deslize(f, { entra: F.tunel - 2, de: "baixo", dist: 40 }) }}>
        <Rotulo corpo={32} cor={aTunel > 0.5 ? VIDRO.acento : VIDRO.apagado}>túnel</Rotulo>
      </div>
      <div style={{ position: "absolute", left: ICX - IW / 2, top: TY - IH / 2, width: IW, height: IH, transform: ia.transform }}>
        <Vidro raio={30} densidade={0.86} brilho={interpolate(f, [F.ia, F.ia + 28], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: iaIn, height: IH }}>
          <div style={{ width: IW, height: IH, display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: 70, letterSpacing: -1, color: VIDRO.acento,
            textShadow: `0 0 ${18 + 16 * pulso}px ${VIDRO.acento}99` }}>
            IA
          </div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: iaIn * aIa,
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${36 + 24 * pulso}px ${VIDRO.acento}66` }} />
      </div>
    </AbsoluteFill>
  );
};

export const MotionTunelAteAVps: React.FC<TunelAteAVpsProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);
