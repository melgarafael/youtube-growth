import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const todoFluxoTemGatilhoSchema = z.object({ durF: z.number() });
export type TodoFluxoTemGatilhoProps = z.infer<typeof todoFluxoTemGatilhoSchema>;
export const todoFluxoTemGatilhoDefaults: TodoFluxoTemGatilhoProps = { durF: 550 };

const F_GATILHO = 50;
const F_GATILHO2 = 160;
const F_ATIVA = 194;
const F_SETE = 356;

type Tipo = "webhook" | "relogio" | "planilha" | "site" | "mensagem";

const GATILHOS: { tipo: Tipo; rotulo: string; entra: number; rotuloEm?: number; pulso: number; retira?: number; slotY: number }[] = [
  { tipo: "webhook", rotulo: "webhook", entra: 255, pulso: 269, retira: 309, slotY: 110 },
  { tipo: "relogio", rotulo: "7 horas", entra: 315, rotuloEm: 352, pulso: 366, retira: 437, slotY: 230 },
  { tipo: "planilha", rotulo: "planilha", entra: 441, pulso: 455, retira: 481, slotY: 745 },
  { tipo: "site", rotulo: "site", entra: 484, pulso: 497, retira: 511, slotY: 865 },
  { tipo: "mensagem", rotulo: "WhatsApp", entra: 513, pulso: 527, slotY: 0 },
];

const CY = 540;
const KX = 110, KW = 400, KH = 150;
const GX = 610, GW = 240;
const NW = 220;
const NOS = [950, 1270, 1590];
const X_FIM = NOS[2] + NW / 2;
const DUR_PULSO = 30;

const PULSOS = [{ f: F_ATIVA, x0: GX + GW / 2 }, ...GATILHOS.map((g) => ({ f: g.pulso, x0: KX + KW }))];

const luz = (f: number, cx: number) =>
  Math.max(0, ...PULSOS.map((p) => {
    const passa = p.f + (DUR_PULSO * Math.max(0, cx - p.x0)) / (X_FIM - p.x0);
    return f < passa ? 0 : interpolate(f - passa, [0, 4, 50], [0, 1, 0.22], clamp);
  }));

const Icone: React.FC<{ tipo: Tipo | "raio" | "lista" | "ramo" | "ok"; cor: string; t?: number; lado?: number }> = ({ tipo, cor, t = 1, lado = 90 }) => (
  <svg viewBox="0 0 80 80" width={lado} height={lado} fill="none" stroke={cor} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0 }}>
    {tipo === "webhook" ? (<>
      <path d="M 8 40 H 46 M 34 26 L 48 40 L 34 54" />
      <path d="M 56 14 H 70 V 66 H 56" />
    </>) : null}
    {tipo === "relogio" ? (<>
      <circle cx={40} cy={40} r={31} />
      <path d="M 40 40 V 24" transform={`rotate(${150 + 60 * t} 40 40)`} />
      <path d="M 40 40 V 15" strokeWidth={4} transform={`rotate(${720 * t} 40 40)`} />
    </>) : null}
    {tipo === "planilha" ? (<>
      <rect x={10} y={12} width={60} height={56} rx={6} />
      <path d="M 10 31 H 70 M 10 50 H 70 M 32 12 V 68" />
      <rect x={36} y={35} width={30} height={11} fill={cor} stroke="none" />
    </>) : null}
    {tipo === "site" ? (<>
      <rect x={8} y={12} width={64} height={56} rx={7} />
      <path d="M 8 28 H 72" />
      <path d="M 18 20 h 1 M 27 20 h 1" />
      <path d="M 20 42 H 48 M 20 54 H 38" />
    </>) : null}
    {tipo === "mensagem" ? (<>
      <path d="M 12 14 H 68 a 6 6 0 0 1 6 6 V 50 a 6 6 0 0 1 -6 6 H 34 L 18 70 V 56 H 12 a 6 6 0 0 1 -6 -6 V 20 a 6 6 0 0 1 6 -6 Z" />
      <path d="M 22 30 H 58 M 22 42 H 46" />
    </>) : null}
    {tipo === "raio" ? <path d="M 46 6 L 16 46 H 38 L 32 74 L 64 32 H 42 Z" fill={cor} fillOpacity={0.25} /> : null}
    {tipo === "lista" ? <path d="M 14 22 H 66 M 14 40 H 66 M 14 58 H 46" /> : null}
    {tipo === "ramo" ? (<>
      <path d="M 10 40 H 30 C 44 40 40 20 56 20 H 70 M 30 40 C 44 40 40 60 56 60 H 70" />
    </>) : null}
    {tipo === "ok" ? (<>
      <circle cx={40} cy={40} r={30} />
      <path d="M 26 41 L 36 51 L 55 30" />
    </>) : null}
  </svg>
);

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const g = deslize(f, { entra: F_GATILHO - 10, dur: 18, de: "esq", dist: 150 });
  const gOp = Number(g.opacity);
  const forte = interpolate(f - F_GATILHO2, [-4, 4, 40], [0, 1, 0], clamp);
  const luzG = Math.min(1, 0.55 + 0.45 * luz(f, GX + GW / 2) + 0.45 * forte + 0.06 * Math.sin(f / 9));
  const anel = ((f - F_GATILHO) % 54) / 54;
  const primeiro = interpolate(f, [GATILHOS[0].entra, GATILHOS[0].entra + 12], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="gatilho" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <rect x={GX} y={CY - GW / 2} width={GW} height={GW} rx={30} stroke={VIDRO.apagado} strokeWidth={3}
              strokeDasharray="14 12" strokeDashoffset={-f * 0.6} opacity={0.5 * (1 - gOp)} />
        {f > F_GATILHO ? <rect x={GX - 60 * anel} y={CY - GW / 2 - 60 * anel} width={GW + 120 * anel} height={GW + 120 * anel}
              rx={30 + 40 * anel} stroke={VIDRO.acento} strokeWidth={3} opacity={0.4 * (1 - anel) * gOp} /> : null}
        <path d={`M ${KX + KW} ${CY} H ${GX}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5 * primeiro} />
        {[GX + GW, NOS[0] + NW, NOS[1] + NW].map((x, i) => (
          <path key={i} d={`M ${x} ${CY} H ${NOS[i]}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} />
        ))}
        {PULSOS.map((p, i) => {
          if (f < p.f || f > p.f + DUR_PULSO + 6) return null;
          const x = interpolate(f, [p.f, p.f + DUR_PULSO], [p.x0, X_FIM], clamp);
          const op = interpolate(f, [p.f + DUR_PULSO, p.f + DUR_PULSO + 6], [1, 0], clamp);
          return (
            <g key={i} opacity={op} style={{ filter: `drop-shadow(0 0 14px ${VIDRO.acento})` }}>
              <path d={`M ${Math.max(p.x0, x - 220)} ${CY} H ${x}`} stroke={VIDRO.acento} strokeWidth={5} />
              <circle cx={x} cy={CY} r={11} fill={VIDRO.tinta} stroke={VIDRO.acento} strokeWidth={4} />
            </g>
          );
        })}
      </svg>

      {NOS.map((x, i) => {
        const e = deslize(f, { entra: -12 + i * 4, de: "dir", dist: 120 });
        const l = luz(f, x + NW / 2);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: CY - NW / 2, width: NW, height: NW, transform: e.transform }}>
            <Vidro densidade={0.8} style={{ opacity: Number(e.opacity), height: NW }}>
              <div style={{ height: NW, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.45 + 0.55 * l }}>
                <Icone tipo={(["lista", "ramo", "ok"] as const)[i]} lado={110} cor={interpolateColors(l, [0, 1], [VIDRO.apagado, VIDRO.acento])} />
              </div>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: l,
              boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 50px ${VIDRO.acento}66` }} />
          </div>
        );
      })}

      <div style={{ position: "absolute", left: GX, top: CY - GW / 2, width: GW, height: GW, transform: g.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f, [F_GATILHO - 10, F_GATILHO + 16], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: gOp, height: GW }}>
          <div style={{ height: GW, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icone tipo="raio" lado={130} cor={VIDRO.acento} />
          </div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: gOp * luzG,
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${40 + 40 * luzG}px ${VIDRO.acento}88` }} />
      </div>
      <div style={{ position: "absolute", left: GX - 80, width: GW + 160, top: CY + GW / 2 + 22, textAlign: "center",
        fontFamily: SANS, fontWeight: 800, fontSize: 56, letterSpacing: -1.2, color: VIDRO.acento, textShadow: "0 4px 18px #000C",
        ...deslize(f, { entra: F_GATILHO - 4, de: "baixo", dist: 40 }) }}>
        gatilho
      </div>

      {GATILHOS.map((k) => {
        if (f < k.entra - 1) return null;
        const e = deslize(f, { entra: k.entra, dur: 16, de: "esq", dist: 220 });
        const r = k.retira === undefined ? 0 : interpolate(f, [k.retira, k.retira + 16], [0, 1], { ...clamp, easing: PASSEIO });
        const y = interpolate(r, [0, 1], [CY - KH / 2, k.slotY]);
        const cor = interpolateColors(r, [0, 1], [VIDRO.acento, VIDRO.apagado]);
        const rot = k.rotuloEm === undefined ? 1 : interpolate(f - k.rotuloEm, [0, 10], [0, 1], { ...clamp, easing: DESLIZE });
        const hora = k.tipo === "relogio" ? interpolate(f, [k.entra + 14, F_SETE + 6], [0, 1], { ...clamp, easing: PASSEIO }) : 1;
        return (
          <div key={k.tipo} style={{ position: "absolute", left: KX, top: y, width: KW, height: KH, transformOrigin: "0 0",
            transform: `${e.transform} scale(${1 - 0.3 * r})` }}>
            <Vidro densidade={0.8} raio={26} brilho={interpolate(f - k.entra, [0, 24], [0.1, 1], { ...clamp, easing: DESLIZE })}
                   style={{ opacity: Number(e.opacity) * (1 - 0.45 * r), height: KH }}>
              <div style={{ height: KH, display: "flex", alignItems: "center", gap: 24, padding: "0 30px" }}>
                <Icone tipo={k.tipo} cor={cor} t={hora} />
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: -1, whiteSpace: "nowrap",
                  color: interpolateColors(r, [0, 1], [VIDRO.tinta, VIDRO.apagado]), opacity: rot, transform: `translateX(${(1 - rot) * 18}px)` }}>
                  {k.rotulo}
                </div>
              </div>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, pointerEvents: "none", opacity: Number(e.opacity) * (1 - r),
              boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 44px ${VIDRO.acento}66` }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const MotionTodoFluxoTemGatilho: React.FC<TodoFluxoTemGatilhoProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);
