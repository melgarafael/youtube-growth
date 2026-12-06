import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const celularChatbotSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
export type CelularChatbotProps = z.infer<typeof celularChatbotSchema>;
export const celularChatbotDefaults: CelularChatbotProps = { durF: 184 };

const F_ATENDENDO = 44;
const F_WHATSAPP = 67;
const F_CHAT = 100;
const F_OPERANDO = 117;
const F_RESP2 = 136;
const F_CELULAR = 143;
const F_LEAD3 = 150;
const F_RESP3 = 158;

export const CEL_W = 340;
export const CEL_H = 680;
const TOPO = 136;
const PASSO = 80;
const ALT = 62;

type Msg = { de: "lead" | "robo"; f: number; linhas?: number[]; duvida?: boolean; digita?: number };
const CONVERSA: Msg[] = [
  { de: "lead", f: F_ATENDENDO, linhas: [150, 96] },
  { de: "robo", f: F_CHAT, digita: F_WHATSAPP },
  { de: "lead", f: F_OPERANDO, linhas: [164, 70], duvida: true },
  { de: "robo", f: F_RESP2, digita: F_RESP2 - 10 },
  { de: "lead", f: F_LEAD3, linhas: [112] },
  { de: "robo", f: F_RESP3, digita: F_LEAD3 + 2 },
];

const ent = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const Robo: React.FC<{ x: number; y: number; cor: string }> = ({ x, y, cor }) => (
  <g transform={`translate(${x} ${y})`} stroke={cor} strokeWidth={2.6}>
    <rect x={-12} y={-9} width={24} height={20} rx={5} />
    <path d="M 0 -9 V -15" />
    <circle cy={-16} r={2} fill={cor} stroke="none" />
    <circle cx={-5} cy={1} r={2.4} fill={cor} stroke="none" />
    <circle cx={5} cy={1} r={2.4} fill={cor} stroke="none" />
  </g>
);

export const ChatAntes: React.FC<{ f: number; vivo?: number }> = ({ f, vivo = 0 }) => (
  <g>
    {CONVERSA.map((m, i) => {
      const y = TOPO + i * PASSO;
      const a = ent(f, m.f);
      const dots = m.digita !== undefined && f >= m.digita && a === 0;
      if (m.de === "robo") {
        const x = 114, w = 200;
        const fundo = interpolateColors(vivo, [0, 1], ["rgba(120,134,142,0.42)", comAlfa(VIDRO.acento, 0.20)]);
        const traco = interpolateColors(vivo, [0, 1], ["#C6D0D5", VIDRO.acento]);
        return (
          <g key={i}>
            {dots ? (
              <g>
                <rect x={x + w - 92} y={y + 10} width={92} height={42} rx={21} fill="rgba(120,134,142,0.42)" />
                {[0, 1, 2].map((k) => (
                  <circle key={k} cx={x + w - 66 + k * 20} cy={y + 31} r={5} fill="#C6D0D5"
                          opacity={0.35 + 0.65 * Math.max(0, Math.sin((f - k * 4) / 4))} />
                ))}
              </g>
            ) : null}
            {a > 0 ? (
              <g transform={`translate(0 ${(1 - a) * 18})`} opacity={Math.min(1, a * 2.5)}>
                <rect x={x} y={y} width={w} height={ALT} rx={18} fill={fundo}
                      stroke={VIDRO.acento} strokeWidth={2.5} strokeOpacity={vivo} />
                <Robo x={x + 30} y={y + 31} cor={traco} />
                <path d={`M ${x + 58} ${y + 24} H ${x + 176} M ${x + 58} ${y + 42} H ${x + 132}`} stroke={traco} strokeWidth={5} />
              </g>
            ) : null}
          </g>
        );
      }
      const x = 26, w = 214;
      return a > 0 ? (
        <g key={i} transform={`translate(0 ${(1 - a) * 18})`} opacity={Math.min(1, a * 2.5)}>
          <rect x={x} y={y} width={w} height={ALT} rx={18} fill="rgba(255,255,255,0.09)" stroke={VIDRO.apagado} strokeWidth={2} strokeOpacity={0.55} />
          {(m.linhas ?? []).map((l, k) => {
            const ly = (m.linhas ?? []).length === 1 ? y + 31 : y + 22 + k * 18;
            return <path key={k} d={`M ${x + 22} ${ly} H ${x + 22 + l}`} stroke={VIDRO.tinta} strokeWidth={5} opacity={0.85} />;
          })}
          {m.duvida ? (
            <text x={x + 22 + 70 + 22} y={y + 49} fontFamily={SANS} fontWeight={800} fontSize={24} fill={VIDRO.tinta}>?</text>
          ) : null}
        </g>
      ) : null;
    })}
  </g>
);

export const Celular: React.FC<{ opacity?: number; brilho?: number; borda?: number; children?: React.ReactNode }> = ({
  opacity = 1, brilho, borda = 0, children,
}) => (
  <div style={{ position: "relative", width: CEL_W, height: CEL_H }}>
    <Vidro raio={54} densidade={0.84} brilho={brilho} style={{ opacity, height: CEL_H }}>
      <svg viewBox={`0 0 ${CEL_W} ${CEL_H}`} width={CEL_W} height={CEL_H} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
        <rect x={125} y={18} width={90} height={20} rx={10} fill={VIDRO.apagado} opacity={0.45} />
        <circle cx={50} cy={80} r={21} stroke={VIDRO.apagado} strokeWidth={2.5} />
        <circle cx={50} cy={74} r={7} stroke={VIDRO.apagado} strokeWidth={2.5} />
        <path d="M 37 94 a 13 11 0 0 1 26 0" stroke={VIDRO.apagado} strokeWidth={2.5} />
        <path d="M 86 72 H 176 M 86 90 H 136" stroke={VIDRO.apagado} strokeWidth={5} opacity={0.7} />
        <path d="M 20 116 H 320" stroke={VIDRO.apagado} strokeWidth={1.5} opacity={0.25} />
        {children}
        <rect x={20} y={612} width={244} height={44} rx={22} stroke={VIDRO.apagado} strokeWidth={2} opacity={0.4} />
        <circle cx={294} cy={634} r={22} stroke={VIDRO.apagado} strokeWidth={2} opacity={0.4} />
      </svg>
    </Vidro>
    {borda > 0 ? (
      <div style={{ position: "absolute", inset: 0, borderRadius: 54, pointerEvents: "none", opacity: opacity * borda,
        boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 40px ${VIDRO.acento}66` }} />
    ) : null}
  </div>
);

const Conteudo: React.FC<CelularChatbotProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const sai = durF - 14;
  const mov = deslize(f, { entra: 0, sai, dur: 18, durSai: 9, de: "baixo", dist: 120 });
  const brilho = interpolate(f, [2, 30], [0, 1], { ...clamp, easing: DESLIZE });

  const borda = interpolate(f - F_CELULAR, [-3, 4, 22], [0, 1, 0.25], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 160, top: 200, transformOrigin: "50% 50%",
        transform: `${mov.transform} scale(1.1)` }}>
        <Celular opacity={Number(mov.opacity)} brilho={brilho} borda={borda}>
          <ChatAntes f={f} />
        </Celular>
      </div>
    </AbsoluteFill>
  );
};

export const MotionCelularChatbot: React.FC<CelularChatbotProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);
