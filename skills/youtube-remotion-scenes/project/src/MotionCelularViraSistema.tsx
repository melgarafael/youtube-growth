import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, Fundo, PASSEIO, SANS, VIDRO, Vidro, comAlfa } from "./vidro";
import { CEL_H, CEL_W, Celular, ChatAntes } from "./MotionCelularChatbot";

export const celularViraSistemaSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
export type CelularViraSistemaProps = z.infer<typeof celularViraSistemaSchema>;
export const celularViraSistemaDefaults: CelularViraSistemaProps = { durF: 100 };

const F_VERSAO = 16;
const F_ULTRA = 27;
const F_EVOLUIDA = 39;
const F_DESSA = 61;
const F_SOLUCAO = 79;
const F_MESMA = 70;

const CX = 960, CY = 540;
const ESC = 0.86;
const MW = 250, MH = 200;
type Pt = [number, number];
type Modulo = { nome: string; x: number; y: number; icone: (c: string) => React.ReactNode };
const MODULOS: Modulo[] = [
  { nome: "CRM", x: 470, y: 250, icone: (c) => (
    <g stroke={c}>
      {[6, 30, 54].map((x, i) => <rect key={i} x={x} y={8} width={20} height={64} rx={5} />)}
      {[[10, 16], [10, 30], [34, 16], [58, 16], [58, 30], [58, 44]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={12} height={9} rx={2} fill={c} stroke="none" opacity={0.85} />
      ))}
    </g>
  ) },
  { nome: "agentes", x: 1450, y: 250, icone: (c) => (
    <g stroke={c}>
      <path d="M 40 16 L 15 62 H 65 Z" opacity={0.6} />
      {([[40, 16], [15, 62], [65, 62]] as Pt[]).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill="#0B151C" />)}
      <circle cx={40} cy={16} r={4.5} fill={c} stroke="none" />
    </g>
  ) },
  { nome: "follow-up", x: 380, y: 540, icone: (c) => (
    <g stroke={c}>
      <path d="M 66 40 A 26 26 0 1 1 52 17" />
      <path d="M 52 7 L 54 18 L 43 21" />
      <path d="M 40 26 V 41 L 50 48" />
    </g>
  ) },
  { nome: "WhatsApp", x: 1540, y: 540, icone: (c) => (
    <g stroke={c}>
      <path d="M 12 16 h 56 a 6 6 0 0 1 6 6 v 32 a 6 6 0 0 1 -6 6 H 34 L 20 72 V 60 h -8 a 6 6 0 0 1 -6 -6 V 22 a 6 6 0 0 1 6 -6 Z" />
      {[26, 40, 54].map((x) => <circle key={x} cx={x} cy={38} r={3.6} fill={c} stroke="none" />)}
    </g>
  ) },
  { nome: "Instagram", x: 470, y: 830, icone: (c) => (
    <g stroke={c}>
      <rect x={8} y={8} width={64} height={64} rx={19} />
      <circle cx={40} cy={40} r={15} />
      <circle cx={58} cy={22} r={3.6} fill={c} stroke="none" />
    </g>
  ) },
  { nome: "painel", x: 1450, y: 830, icone: (c) => (
    <g stroke={c}>
      <path d="M 8 72 H 74 M 8 72 V 8" opacity={0.6} />
      {[[20, 44], [36, 26], [52, 52], [66, 14]].map(([x, h], i) => (
        <path key={i} d={`M ${x} 66 V ${66 - h}`} strokeWidth={8} />
      ))}
    </g>
  ) },
];

const ORDEM = [0, 1, 2, 3, 4, 5];
const saidaDe = (i: number) => F_EVOLUIDA + ORDEM.indexOf(i) * 3;

const bz = (t: number, [a, b, c, d]: [Pt, Pt, Pt, Pt]): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: [Pt, Pt, Pt, Pt]) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;

const fio = (m: Modulo): [Pt, Pt, Pt, Pt] => {
  const esq = m.x < CX;
  const x0 = CX + (esq ? -1 : 1) * (CEL_W * ESC) / 2;
  const y0 = Math.min(Math.max(m.y, CY - 250), CY + 250);
  const x1 = m.x + (esq ? 1 : -1) * MW / 2;
  const meio = (x0 + x1) / 2;
  return [[x0, y0], [meio, y0], [meio, m.y], [x1, m.y]];
};

const ANEL: [Pt, Pt, Pt, Pt][] = [
  [[470, 350], [470, 400], [380, 400], [380, 440]],
  [[380, 640], [380, 680], [470, 680], [470, 730]],
  [[1450, 350], [1450, 400], [1540, 400], [1540, 440]],
  [[1540, 640], [1540, 680], [1450, 680], [1450, 730]],
  [[595, 220], [760, 90], [1160, 90], [1325, 220]],
  [[595, 860], [760, 990], [1160, 990], [1325, 860]],
];

const Conteudo: React.FC<CelularViraSistemaProps> = () => {
  const f = useCurrentFrame();

  const avanca = interpolate(f, [F_VERSAO - 4, F_EVOLUIDA - 2], [0, 1], { ...clamp, easing: PASSEIO });
  const recua = interpolate(f, [F_EVOLUIDA - 2, F_EVOLUIDA + 16], [0, 1], { ...clamp, easing: DESLIZE });
  const escala = 1 + 0.06 * avanca - (1.06 - ESC) * recua;
  const carga = interpolate(f, [F_ULTRA - 4, F_EVOLUIDA - 1], [0, 1], clamp);
  const borda = recua > 0 ? 1 - 0.45 * recua : carga;
  const vivo = interpolate(f, [F_DESSA - 2, F_SOLUCAO], [0, 1], { ...clamp, easing: PASSEIO });
  const sinais = interpolate(f, [F_SOLUCAO - 4, F_SOLUCAO + 6], [0, 1], clamp);
  const anel = interpolate(f, [F_MESMA - 4, F_MESMA + 12], [0, 1], { ...clamp, easing: PASSEIO });

  const onda = interpolate(f, [F_EVOLUIDA - 2, F_EVOLUIDA + 20], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="celularvirasistema" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        {onda > 0 && onda < 1 ? (
          <ellipse cx={CX} cy={CY} rx={180 + onda * 520} ry={330 + onda * 260} stroke={VIDRO.acento} strokeWidth={3} opacity={(1 - onda) * 0.6} />
        ) : null}
        {ANEL.map((c, i) => (
          <path key={`a${i}`} d={dPath(c)} stroke={VIDRO.acento} strokeWidth={2.5} opacity={0.45}
                pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - interpolate(anel, [i * 0.08, 0.6 + i * 0.08], [0, 1], clamp)} />
        ))}
        {MODULOS.map((m, i) => {
          const c = fio(m);
          const t = interpolate(f, [saidaDe(i) + 8, saidaDe(i) + 20], [0, 1], { ...clamp, easing: PASSEIO });
          if (t <= 0) return null;
          return (
            <g key={i}>
              <path d={dPath(c)} stroke={sinais > 0 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3}
                    opacity={0.5 + 0.35 * sinais} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
              {sinais > 0 ? [0, 0.5].map((d) => {
                const k = ((f - F_SOLUCAO) * 0.03 + d + i * 0.13) % 1;
                const [x, y] = bz(k, c);
                return <circle key={d} cx={x} cy={y} r={7} fill={VIDRO.acento} opacity={sinais * Math.sin(k * Math.PI)}
                               style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }} />;
              }) : null}
            </g>
          );
        })}
        {anel >= 1 ? ANEL.map((c, i) => {
          const k = ((f - F_MESMA - 12) * 0.04 + i * 0.29) % 1;
          const [x, y] = bz(k, c);
          return <circle key={`s${i}`} cx={x} cy={y} r={5} fill={VIDRO.acento} opacity={Math.sin(k * Math.PI)} />;
        }) : null}
      </svg>

      <div style={{ position: "absolute", left: CX - CEL_W / 2, top: CY - CEL_H / 2, transform: `scale(${escala})` }}>
        <Celular borda={borda}>
          <ChatAntes f={9999} vivo={vivo} />
        </Celular>
      </div>

      {MODULOS.map((m, i) => {
        const a = interpolate(f - saidaDe(i), [0, 18], [0, 1], { ...clamp, easing: DESLIZE });
        if (a <= 0) return null;
        const x = CX + (m.x - CX) * a, y = CY + (m.y - CY) * a;
        const aceso = interpolate(f - F_SOLUCAO - i * 2, [0, 10], [0, 1], clamp);
        const cor = aceso > 0.5 ? VIDRO.acento : VIDRO.tinta;
        return (
          <div key={i} style={{ position: "absolute", left: x - MW / 2, top: y - MH / 2, width: MW, height: MH,
            transform: `scale(${0.35 + 0.65 * a})` }}>
            <Vidro raio={30} densidade={0.72} brilho={interpolate(a, [0.3, 1], [0, 1], clamp)}
                   style={{ opacity: Math.min(1, a * 2.2), height: MH,
                     boxShadow: `0 30px 80px rgba(0,0,0,0.45), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 ${2 * aceso}px ${VIDRO.acento}, 0 0 ${36 * aceso}px ${comAlfa(VIDRO.acento, 0.35 * aceso)}` }}>
              <svg viewBox="0 0 80 80" width={84} height={84} fill="none" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"
                   style={{ display: "block", margin: "30px auto 0" }}>
                {m.icone(cor)}
              </svg>
              <div style={{ textAlign: "center", marginTop: 14, fontFamily: SANS, fontWeight: 700, fontSize: 36,
                letterSpacing: -0.5, color: VIDRO.tinta, whiteSpace: "nowrap" }}>{m.nome}</div>
            </Vidro>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const MotionCelularViraSistema: React.FC<CelularViraSistemaProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);
