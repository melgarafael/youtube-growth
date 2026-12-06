import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, SANS, VIDRO, Vidro } from "./vidro";
import { Agente, BOCA, OndasEntrando, ondaSaindo, Parte } from "./agenteDeVoz";

export const pipelineDaVozSchema = z.object({ durF: z.number() });
export type PipelineDaVozProps = z.infer<typeof pipelineDaVozSchema>;
export const pipelineDaVozDefaults: PipelineDaVozProps = { durF: 444 };

const F_CEREBRO = 18, F_RACIOCINAR = 109, F_ANTHROPIC = 219, F_VOZES = 348, F_ELEVEN = 361, F_SUA_CONTA = 411;

const SW = 420, SY = 320, CYS = SY + SW / 2;
const XS = [360, 960, 1560];
const S = 0.66;
const NADA: Parte = { vis: 0, aceso: 0 };

const sobe = (f: number, at: number, d = 14) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const aceso = (f: number, de: number, ate: number) => sobe(f, de - 4, 12) * (1 - sobe(f, ate - 4, 14));

const rotulo: React.CSSProperties = { position: "absolute", width: SW + 80, textAlign: "center", fontFamily: SANS, fontWeight: 800,
  fontSize: 54, letterSpacing: -1.2, whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Conteudo: React.FC<PipelineDaVozProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const fim = durF + 10;

  const ac = [aceso(f, -20, F_CEREBRO), aceso(f, F_CEREBRO, F_VOZES), aceso(f, F_VOZES, fim)];
  const entra = [-8, F_CEREBRO - 6, 22];
  const est = entra.map((e, i) => deslize(f, { entra: e, de: "dir", dist: 120 + 20 * i }));
  const pensa = 0.35 + 0.65 * sobe(f, F_RACIOCINAR - 4, 12);
  const nomes = ["transcrição", "cérebro", "vozes"];
  const fRot = [-8, F_CEREBRO - 4, F_VOZES - 4];

  const fio = [sobe(f, 8, 18), sobe(f, 26, 18)];
  const chip = deslize(f, { entra: F_ANTHROPIC - 6, de: "cima", dist: 140 });
  const chipAtivo = aceso(f, F_ANTHROPIC, F_VOZES);
  const conta = deslize(f, { entra: F_SUA_CONTA - 6, de: "cima", dist: 40 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="pipeline" />

      {XS.map((x, i) => (
        <div key={i} style={{ position: "absolute", left: x - SW / 2, top: SY, width: SW, height: SW, transform: est[i].transform }}>
          <Vidro raio={40} densidade={0.6} brilho={interpolate(f - entra[i], [0, 28], [0.15, 1], { ...clamp, easing: DESLIZE })}
                 style={{ opacity: Number(est[i].opacity), height: SW }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 40, pointerEvents: "none", opacity: Number(est[i].opacity) * ac[i],
            boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 40px ${VIDRO.acento}55` }} />
        </div>
      ))}

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[0, 1].map((k) => {
          const x0 = XS[k] + SW / 2 + 6, x1 = XS[k + 1] - SW / 2 - 6;
          const vivo = k === 0 ? 1 : 0.4 + 0.6 * sobe(f, F_VOZES - 4);
          return (
            <g key={k} opacity={fio[k]}>
              <path d={`M ${x0} ${CYS} H ${x0 + (x1 - x0) * fio[k]}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.6} />
              {[0, 1].map((j) => {
                const t = (f * 0.022 + j / 2 + k * 0.25) % 1;
                return <circle key={j} cx={x0 + (x1 - x0) * t} cy={CYS} r={8} fill={VIDRO.acento} opacity={vivo * Math.sin(Math.PI * t)}
                               style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />;
              })}
            </g>
          );
        })}
        {XS.map((x, i) => {
          const tx = x - 335 * S, ty = CYS - 345 * S;
          const op = Number(est[i].opacity);
          const parte: Parte = { vis: op, aceso: ac[i] };
          return (
            <g key={i} style={{ transform: est[i].transform, transformBox: "view-box", transformOrigin: `${x}px ${CYS}px` }}>
             <g transform={`translate(${tx} ${ty}) scale(${S})`}>
              {i === 0 ? <OndasEntrando f={f} forca={op * (0.45 + 0.55 * ac[0])} alcance={250} traco={3 / S} /> : null}
              {i === 2 ? (
                <polyline points={ondaSaindo(f, { x0: BOCA[0] + 46, x1: 700, y: BOCA[1], amp: 42 * sobe(f, F_VOZES - 4, 16) })} fill="none"
                          stroke={interpolateColors(ac[2], [0, 1], [VIDRO.apagado, VIDRO.acento])} strokeWidth={3.4 / S} strokeLinejoin="round"
                          opacity={sobe(f, F_VOZES - 4)} />
              ) : null}
              <Agente f={f} id={`pipe${i}`} escala={S} contorno={op * 0.9} pensa={i === 1 ? pensa * ac[1] : 0}
                      ouvido={i === 0 ? parte : NADA} cerebro={i === 1 ? parte : NADA} boca={i === 2 ? parte : NADA} />
             </g>
            </g>
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: XS[1] - 150, top: SY - 52, width: 300, height: 84, transform: chip.transform }}>
        <Vidro raio={22} densidade={0.8} style={{ opacity: Number(chip.opacity), height: 84 }}>
          <div style={{ height: 84, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700,
            fontSize: 42, letterSpacing: -0.8, color: interpolateColors(chipAtivo, [0, 1], [VIDRO.tinta, VIDRO.acento]) }}>Anthropic</div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 22, pointerEvents: "none", opacity: Number(chip.opacity) * (0.35 + 0.65 * chipAtivo),
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${14 + 20 * chipAtivo}px ${VIDRO.acento}88` }} />
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${XS[2]} 120 V 160`} stroke={VIDRO.acento} strokeWidth={3} strokeDasharray="6 8" opacity={Number(conta.opacity) * 0.8} />
      </svg>
      <div style={{ position: "absolute", left: XS[2] - 200, width: 400, top: 52, textAlign: "center", fontFamily: SANS, fontWeight: 800,
        fontSize: 46, letterSpacing: -1, color: VIDRO.tinta, textShadow: "0 4px 18px #000C", ...conta }}>sua conta</div>
      {[2, 1, 0].map((k) => {
        const d = deslize(f, { entra: F_ELEVEN - 6 + k * 4, de: "cima", dist: 260 });
        const topo = 228 - k * 30;
        const frente = k === 0;
        return (
          <div key={k} style={{ position: "absolute", left: XS[2] - 180 + k * 14, top: topo, width: 360 - k * 28, height: 72, transform: d.transform }}>
            <Vidro raio={20} densidade={0.82} style={{ opacity: Number(d.opacity), height: 72 }}>
              <div style={{ height: 72, display: "flex", alignItems: "center", gap: 14, padding: "0 20px" }}>
                <svg viewBox="0 0 90 40" width={90} height={40} style={{ flex: "none" }}>
                  <polyline points={ondaSaindo(f + k * 9, { x0: 2, x1: 88, y: 20, amp: 14, fase: 0.22 })} fill="none"
                            stroke={frente ? VIDRO.acento : VIDRO.apagado} strokeWidth={3} strokeLinejoin="round" />
                </svg>
                {frente ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: VIDRO.tinta, whiteSpace: "nowrap" }}>Eleven Labs</div> : null}
              </div>
            </Vidro>
          </div>
        );
      })}

      {XS.map((x, i) => {
        const d = deslize(f, { entra: fRot[i], de: "baixo", dist: 40 });
        return (
          <div key={i} style={{ ...rotulo, left: x - SW / 2 - 40, top: SY + SW + 30, ...d,
            opacity: Number(d.opacity) * (0.55 + 0.45 * ac[i]), color: interpolateColors(ac[i], [0, 1], [VIDRO.tinta, VIDRO.acento]) }}>
            {nomes[i]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const MotionPipelineDaVoz: React.FC<PipelineDaVozProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);
