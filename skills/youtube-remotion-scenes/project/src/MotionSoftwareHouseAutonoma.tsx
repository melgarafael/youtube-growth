import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const softwareHouseAutonomaSchema = z.object({ durF: z.number() });
export type SoftwareHouseAutonomaProps = z.infer<typeof softwareHouseAutonomaSchema>;
export const softwareHouseAutonomaDefaults: SoftwareHouseAutonomaProps = { durF: 155 };

const F_SOFTWARE = 29, F_AUTONOMA = 53, F_NAOE = 105;

const SX = [240, 560, 880, 1200];
const CW = 260, CH = 290, CTOP = 230;
const EY = 680, EX0 = 90, EX1 = 1470;
const PX = 1530, PW = 280, PH = 168, PBASE = 610;
const PDX = [0, 26, -8, 30, 6, 28, -4, 22, 4, 18];
const N_TAREFAS = 6;

const Conteudo: React.FC<SoftwareHouseAutonomaProps> = () => {
  const f = useCurrentFrame();

  const fase = 0.003 * f + 0.009 * interpolate(f, [F_AUTONOMA - 4, F_AUTONOMA + 17, 400], [0, 9, 339], clamp);
  const prontos = fase * N_TAREFAS + 2;
  const destaque = interpolate(f, [F_NAOE, F_NAOE + 18], [0, 1], { ...clamp, easing: PASSEIO });
  const assenta = 1 - 0.45 * destaque;
  const pulso = 0.5 + 0.5 * Math.sin(f / 7);
  const corPilha = interpolateColors(destaque, [0, 1], [VIDRO.tinta, VIDRO.acento]);
  const tarefas = Array.from({ length: N_TAREFAS }, (_, i) => (fase + i / N_TAREFAS) % 1);
  const xTarefa = (t: number) => EX0 + t * (EX1 - EX0);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="softwarehouse" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${EX0} ${EY} H ${EX1}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} />
        <path d={`M ${EX0} ${EY} H ${EX1}`} stroke={VIDRO.acento} strokeWidth={3} strokeDasharray="26 60"
              strokeDashoffset={-fase * (EX1 - EX0)} opacity={0.9} />
        <path d={`M ${EX1 - 22} ${EY - 16} L ${EX1 + 4} ${EY} L ${EX1 - 22} ${EY + 16}`} stroke={VIDRO.acento} strokeWidth={3} />
        {SX.map((x, i) => {
          const aceso = interpolate(f - (F_AUTONOMA - 4 + i * 4), [0, 10], [0, 1], clamp);
          return <path key={i} d={`M ${x} ${CTOP + CH} V ${EY - 34}`} strokeWidth={3} opacity={0.75 * assenta}
                       stroke={interpolateColors(aceso, [0, 1], [VIDRO.apagado, VIDRO.acento])} />;
        })}
        {tarefas.map((t, i) => {
          const x = xTarefa(t);
          const feitas = SX.filter((s) => x > s).length;
          const pronta = feitas === SX.length;
          return (
            <g key={i} transform={`translate(${x} ${EY})`} opacity={Math.min(1, t * 12, (1 - t) * 16)}>
              <rect x={-34} y={-27} width={68} height={54} rx={10} fill="rgba(9,15,20,0.96)"
                    stroke={pronta ? VIDRO.acento : VIDRO.tinta} strokeWidth={3} />
              {[0, 1, 2, 3].map((k) => (
                <path key={k} d={`M -20 ${-15 + k * 10} H ${k % 2 ? 8 : 20}`} strokeWidth={3}
                      stroke={k < feitas ? VIDRO.acento : VIDRO.apagado} opacity={k < feitas ? 1 : 0.3} />
              ))}
            </g>
          );
        })}
      </svg>

      {SX.map((x, i) => {
        const e = deslize(f, { entra: -16 + i * 4, de: "baixo", dist: 90 });
        const aceso = interpolate(f - (F_AUTONOMA - 4 + i * 4), [0, 10], [0, 1], { ...clamp, easing: DESLIZE });
        const perto = Math.max(0, ...tarefas.map((t) => 1 - Math.abs(xTarefa(t) - x) / 110));
        const cor = interpolateColors(aceso, [0, 1], [VIDRO.apagado, VIDRO.acento]);
        const forca = aceso * (0.55 + 0.45 * perto);
        return (
          <div key={i} style={{ position: "absolute", left: x - CW / 2, top: CTOP, width: CW, height: CH, transform: e.transform }}>
            <Vidro densidade={0.7} brilho={interpolate(f - (F_AUTONOMA - 4 + i * 4), [0, 22], [0, 1], clamp)}
                   style={{ height: CH, opacity: Number(e.opacity) * assenta }}>
              <svg viewBox={`0 0 ${CW} ${CH}`} width={CW} height={CH} fill="none" strokeLinecap="round" style={{ display: "block" }}>
                <circle cx={CW / 2} cy={118} r={66} stroke={cor} strokeWidth={3} opacity={0.9} />
                <circle cx={CW / 2} cy={118} r={46} stroke={cor} strokeWidth={3} strokeDasharray="14 22" opacity={0.7}
                        transform={`rotate(${f * (1 + 3 * aceso) + i * 40} ${CW / 2} 118)`} />
                <circle cx={CW / 2} cy={118} r={30 + 8 * forca} fill={VIDRO.acento} opacity={0.22 * forca} />
                <circle cx={CW / 2} cy={118} r={15 + 3 * forca * pulso} fill={cor}
                        style={{ filter: `drop-shadow(0 0 ${16 * forca}px ${VIDRO.acento})` }} />
                {[0, 1].map((k) => (
                  <g key={k}>
                    <path d={`M 44 ${224 + k * 24} H ${CW - 44}`} stroke={VIDRO.apagado} strokeWidth={6} opacity={0.25} />
                    <path d={`M 44 ${224 + k * 24} H ${44 + (CW - 88) * (0.25 + 0.75 * perto) * (k ? 0.6 : 1)}`} stroke={cor} strokeWidth={6} />
                  </g>
                ))}
              </svg>
            </Vidro>
          </div>
        );
      })}

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 ${6 + 26 * destaque + 8 * destaque * pulso}px ${VIDRO.acento}${destaque > 0.05 ? "AA" : "00"})` }}>
        {PDX.map((dx, k) => {
          const a = interpolate(prontos - (k + 1), [0, 0.5], [0, 1], { ...clamp, easing: DESLIZE });
          if (a <= 0) return null;
          return (
            <g key={k} transform={`translate(${PX + dx} ${PBASE - k * 40 - (1 - a) * 90})`} opacity={Math.min(1, a * 3)}>
              <rect width={PW} height={PH} rx={16} fill="rgba(9,15,20,0.97)" stroke={corPilha} strokeWidth={3} />
              <path d={`M 0 34 H ${PW}`} stroke={corPilha} strokeWidth={3} opacity={0.7} />
              {[0, 1, 2].map((d) => <circle key={d} cx={22 + d * 20} cy={17} r={5} fill={corPilha} opacity={0.8} />)}
              <rect x={20} y={54} width={70} height={94} rx={8} stroke={corPilha} strokeWidth={3} opacity={0.55} />
              <rect x={108} y={54} width={152} height={38} rx={8} fill={VIDRO.acento} fillOpacity={0.12 + 0.3 * destaque} stroke={corPilha} strokeWidth={3} />
              <path d="M 108 116 H 260 M 108 140 H 210" stroke={corPilha} strokeWidth={3} opacity={0.55} />
            </g>
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: 60, width: 1320, top: 790, display: "flex", justifyContent: "center", gap: 26,
        fontFamily: SANS, fontWeight: 800, fontSize: 84, letterSpacing: -2, whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" }}>
        <span style={{ color: VIDRO.tinta, ...deslize(f, { entra: F_SOFTWARE - 4, de: "baixo", dist: 40 }) }}>software house</span>
        <span style={{ color: VIDRO.acento, textShadow: `0 0 34px ${VIDRO.acento}77, 0 4px 18px #000C`,
          ...deslize(f, { entra: F_AUTONOMA - 4, de: "baixo", dist: 40 }) }}>autônoma</span>
      </div>
    </AbsoluteFill>
  );
};

export const MotionSoftwareHouseAutonoma: React.FC<SoftwareHouseAutonomaProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;
