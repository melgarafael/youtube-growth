import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, MONO, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const vpsMaoUnicaSchema = z.object({ durF: z.number() });
export type VpsMaoUnicaProps = z.infer<typeof vpsMaoUnicaSchema>;
export const vpsMaoUnicaDefaults: VpsMaoUnicaProps = { durF: 462 };

const F_ELE = 20;
const F_ACESSAR = 53;
const F_COMPUTADOR = 105;
const F_COMUNICAR = 227;
const F_FERRAMENTAS = 252;
const F_IA = 298;
const F_DENTRO = 349;
const F_NADA = 373;
const F_VOLTA = 403;

const NB = { x: 170, y: 340, w: 520, h: 330 };
const VP = { x: 1270, y: 270, w: 440, h: 560 };
const IDA_Y = 440, VOLTA_Y = 660;
const IDA_X0 = NB.x + NB.w + 30, IDA_X1 = VP.x - 30;
const BAR_X = 960;

const vis = (f: number, at: number, d = 10) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const assenta = (f: number, ate: number) => 1 - 0.45 * vis(f, ate, 16);

const Conteudo: React.FC<VpsMaoUnicaProps> = () => {
  const f = useCurrentFrame();

  const nb = deslize(f, { entra: -8, de: "esq", dist: 160 });
  const vp = deslize(f, { entra: -4, de: "dir", dist: 160 });

  const volta1 = interpolate(f, [F_ELE + 6, F_ACESSAR + 2], [0, 1], { ...clamp, easing: PASSEIO });
  const barreira = vis(f, F_ACESSAR - 6, 12);
  const choque = (at: number) => Math.exp(-Math.max(0, f - at) / 10) * (f >= at ? 1 : 0);
  const choques = choque(F_ACESSAR + 2) + choque(F_VOLTA);
  const voltaAtiva = Math.max(1 - 0.5 * vis(f, F_COMPUTADOR, 20), vis(f, F_NADA - 4, 12));

  const t2 = interpolate(f, [F_NADA - 2, F_VOLTA], [0, 1], { ...clamp, easing: PASSEIO });
  const x2 = IDA_X1 - (IDA_X1 - BAR_X - 26) * t2;

  const ida = interpolate(f, [F_COMUNICAR - 8, F_COMUNICAR + 14], [0, 1], { ...clamp, easing: PASSEIO });
  const idaAtiva = 1 - 0.4 * vis(f, F_NADA - 4, 16);
  const ia = vis(f, F_IA - 4, 14);

  const focoNb = vis(f, F_COMPUTADOR - 6, 12) * assenta(f, F_COMUNICAR) + ia * assenta(f, F_DENTRO) * 0.9;
  const focoVp = vis(f, F_ELE - 4, 10) * assenta(f, F_ACESSAR + 10) + vis(f, F_FERRAMENTAS - 4, 12) * assenta(f, F_NADA);
  const leds = vis(f, F_FERRAMENTAS - 4, 14);
  const pulso = 0.5 + 0.5 * Math.sin(f / 7);
  const cedeAoVermelho = 1 - 0.55 * vis(f, F_NADA, 16);

  const rotuloBarreira = 1 - vis(f, F_NADA - 4, 10);
  const rotuloNada = vis(f, F_NADA, 12);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="vpsmaounica" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0 }}>
        <g opacity={voltaAtiva}>
          <path d={`M ${IDA_X1} ${VOLTA_Y} H ${BAR_X + 26}`} stroke={VIDRO.perigo} strokeWidth={3} opacity={0.85}
                pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - volta1} />
          <path d={`M ${BAR_X - 26} ${VOLTA_Y} H ${IDA_X0}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.22 * barreira}
                strokeDasharray="4 16" />
          <g transform={`translate(${BAR_X + 30 - (1 - volta1) * (IDA_X1 - BAR_X)} ${VOLTA_Y})`} opacity={volta1 > 0.02 ? 1 : 0}>
            <path d="M 26 -18 L 0 0 L 26 18" stroke={VIDRO.perigo} strokeWidth={4} />
          </g>
          {f >= F_NADA - 2 && f <= F_VOLTA + 6 ? (
            <circle cx={x2} cy={VOLTA_Y} r={12} fill={VIDRO.perigo} opacity={f > F_VOLTA ? 1 - (f - F_VOLTA) / 6 : 1}
                    style={{ filter: `drop-shadow(0 0 12px ${VIDRO.perigo})` }} />
          ) : null}
        </g>
        <g opacity={barreira} transform={`translate(${BAR_X} ${VOLTA_Y}) scale(${0.85 + 0.15 * barreira})`}>
          <rect x={-9} y={-92} width={18} height={184} rx={9} fill={VIDRO.perigo}
                style={{ filter: `drop-shadow(0 0 ${12 + 30 * Math.min(1, choques)}px ${VIDRO.perigo})` }} />
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${-30 * s} -34 L ${-50 * s} -54 M ${-30 * s} 34 L ${-50 * s} 54`} stroke={VIDRO.perigo}
                  strokeWidth={3} opacity={Math.min(1, choques)} />
          ))}
        </g>

        <g opacity={idaAtiva}>
          <path d={`M ${IDA_X0} ${IDA_Y} H ${IDA_X1}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.35}
                pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ida} />
          <path d={`M ${IDA_X0} ${IDA_Y} H ${IDA_X0 + (IDA_X1 - IDA_X0) * ida}`} stroke={VIDRO.acento} strokeWidth={3}
                style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
          <g transform={`translate(${IDA_X0 + (IDA_X1 - IDA_X0) * ida} ${IDA_Y})`} opacity={ida > 0.02 ? 1 : 0}>
            <path d="M -26 -18 L 0 0 L -26 18" stroke={VIDRO.acento} strokeWidth={4} />
          </g>
          {ida >= 1 ? [0, 1, 2, 3].map((i) => {
            const t = ((f - F_COMUNICAR - 14) * (1 + ia * 0.6) * 0.012 + i / 4) % 1;
            const x = IDA_X0 + (IDA_X1 - IDA_X0 - 30) * t;
            return <circle key={i} cx={x} cy={IDA_Y} r={10} fill={VIDRO.acento} opacity={Math.min(1, t * 6, (1 - t) * 6)}
                           style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }} />;
          }) : null}
        </g>
      </svg>

      <div style={{ position: "absolute", left: NB.x, top: NB.y, width: NB.w, transform: nb.transform }}>
        <Vidro densidade={0.8} raio={24} brilho={interpolate(f, [0, 28], [0.15, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(nb.opacity), height: NB.h }}>
          <svg viewBox={`0 0 ${NB.w} ${NB.h}`} width={NB.w} height={NB.h} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M 52 ${70 + i * 52} H ${52 + [300, 380, 220, 330][i] * (i === 3 ? 0.4 + 0.6 * ia : 1)}`}
                    stroke={i === 0 ? VIDRO.acento : VIDRO.apagado} strokeWidth={8} opacity={i === 0 ? 0.8 : 0.32} />
            ))}
            <rect x={52 + (f % 30 < 15 ? 0 : 0)} y={262} width={22} height={34} fill={VIDRO.acento} opacity={f % 30 < 15 ? 0.9 : 0.2} />
          </svg>
        </Vidro>
        <div style={{ position: "absolute", left: 0, top: 0, width: NB.w, height: NB.h, borderRadius: 24, pointerEvents: "none",
          opacity: Number(nb.opacity) * focoNb * cedeAoVermelho, boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` }} />
        <div style={{ position: "absolute", left: NB.w - 190, top: NB.h - 140, width: 140, height: 100, borderRadius: 22,
          display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 56,
          color: "#03161A", background: VIDRO.acento, opacity: ia,
          transform: `translateY(${(1 - ia) * 40}px)`, boxShadow: `0 0 ${24 + 18 * pulso}px ${VIDRO.acento}88` }}>IA</div>
        <svg viewBox="0 0 620 60" width={620} height={60} fill="none" style={{ position: "absolute", left: -50, top: NB.h + 4, opacity: Number(nb.opacity) }}>
          <path d="M 40 6 H 580 L 612 44 a 8 8 0 0 1 -8 10 H 16 a 8 8 0 0 1 -8 -10 Z" fill="rgba(20,30,38,0.9)" stroke={VIDRO.apagado} strokeWidth={3} />
          <path d="M 260 24 H 360" stroke={VIDRO.apagado} strokeWidth={3} opacity={0.6} />
        </svg>
        <div style={{ position: "absolute", left: 0, width: NB.w, top: NB.h + 100, display: "flex", justifyContent: "center",
          ...deslize(f, { entra: F_COMPUTADOR - 8, de: "baixo", dist: 30 }) }}>
          <Rotulo corpo={34}>seu computador</Rotulo>
        </div>
      </div>

      <div style={{ position: "absolute", left: VP.x, top: VP.y, width: VP.w, transform: vp.transform }}>
        <Vidro densidade={0.8} raio={26} brilho={interpolate(f, [4, 32], [0.15, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(vp.opacity), height: VP.h }}>
          <svg viewBox={`0 0 ${VP.w} ${VP.h}`} width={VP.w} height={VP.h} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            {[0, 1, 2, 3, 4].map((i) => {
              const y = 40 + i * 100;
              const aceso = interpolate(leds, [i * 0.12, i * 0.12 + 0.4], [0, 1], clamp);
              const pisca = f > F_DENTRO - 20 ? 0.6 + 0.4 * Math.sin(f / 4 + i * 1.7) : 1;
              return (
                <g key={i}>
                  <rect x={34} y={y} width={VP.w - 68} height={76} rx={12} stroke={aceso > 0.5 ? VIDRO.acento : VIDRO.apagado}
                        strokeWidth={3} opacity={0.5 + 0.5 * aceso} fill="rgba(255,255,255,0.03)" />
                  {[0, 1, 2, 3].map((k) => (
                    <path key={k} d={`M ${70 + k * 26} ${y + 22} V ${y + 54}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.35} />
                  ))}
                  <circle cx={VP.w - 104} cy={y + 38} r={8} fill={aceso > 0.1 ? VIDRO.acento : VIDRO.apagado} opacity={0.35 + 0.65 * aceso * pisca} />
                  <circle cx={VP.w - 72} cy={y + 38} r={8} fill={VIDRO.apagado} opacity={0.3 + 0.2 * Math.sin(f / 11 + i)} />
                </g>
              );
            })}
          </svg>
        </Vidro>
        <div style={{ position: "absolute", left: 0, top: 0, width: VP.w, height: VP.h, borderRadius: 26, pointerEvents: "none",
          opacity: Number(vp.opacity) * focoVp * cedeAoVermelho, boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` }} />
        <div style={{ position: "absolute", left: -40, width: VP.w + 80, top: VP.h + 34, display: "flex", justifyContent: "center",
          ...deslize(f, { entra: F_ELE - 8, de: "baixo", dist: 30 }) }}>
          <Rotulo corpo={34}>lá dentro</Rotulo>
        </div>
      </div>

      <div style={{ position: "absolute", left: IDA_X0, width: IDA_X1 - IDA_X0, top: IDA_Y - 84, display: "flex", justifyContent: "center",
        ...deslize(f, { entra: F_COMUNICAR - 4, de: "baixo", dist: 30 }) }}>
        <Rotulo corpo={34}>comunicar</Rotulo>
      </div>
      <div style={{ position: "absolute", left: BAR_X - 300, width: 600, top: VOLTA_Y + 122, display: "flex", justifyContent: "center",
        opacity: barreira * rotuloBarreira, transform: `translateY(${(1 - barreira) * 30}px)` }}>
        <Rotulo corpo={34} cor={VIDRO.perigo}>não consegue acessar</Rotulo>
      </div>
      <div style={{ position: "absolute", left: BAR_X - 300, width: 600, top: VOLTA_Y + 122, display: "flex", justifyContent: "center",
        opacity: rotuloNada, transform: `translateY(${(1 - rotuloNada) * 30}px)` }}>
        <div style={{ fontFamily: MONO, fontSize: 40, letterSpacing: 5, textTransform: "uppercase", color: VIDRO.tinta,
          display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ width: 16, height: 16, borderRadius: "50%", background: VIDRO.perigo, boxShadow: `0 0 18px ${VIDRO.perigo}` }} />
          nada volta
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionVpsMaoUnica: React.FC<VpsMaoUnicaProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);
