import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const oQueDiferenciaSchema = z.object({ durF: z.number() });
export type OQueDiferenciaProps = z.infer<typeof oQueDiferenciaSchema>;
export const oQueDiferenciaDefaults: OQueDiferenciaProps = { durF: 383 };

const F_OUTRO = 62;
const F_COMUNIDADE = 82;
const F_EMVOLTA = 150;
const F_FUNCIONA = 219;
const F_REGRAS = [259, 290, 339];

const OX = 600, OY = 520, CX = 1450, W = 500, H = 340;
const RX = 400, RY = 320, N = 12;
const PESSOAS = Array.from({ length: N }, (_, i) => {
  const a = ((-75 + i * 30) * Math.PI) / 180;
  const dx = Math.cos(a) * RX, dy = Math.sin(a) * RY, len = Math.hypot(dx, dy);
  const t = Math.min((W / 2 + 8) / Math.abs(dx), (H / 2 + 8) / Math.abs(dy));
  return { ux: dx / len, uy: dy / len, x: OX + dx, y: OY + dy, bx: OX + dx * t, by: OY + dy * t };
});

const vis = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], clamp);
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: -1,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Engrenagem: React.FC<{ x: number; y: number; r: number; dentes: number; giro: number }> = ({ x, y, r, dentes, giro }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <circle r={r} stroke={VIDRO.acento} strokeWidth={r * 0.36} strokeDasharray={`${(Math.PI * r) / dentes} ${(Math.PI * r) / dentes}`} strokeLinecap="butt" />
    <circle r={r * 0.74} stroke={VIDRO.acento} strokeWidth={5} />
    <circle r={r * 0.26} stroke={VIDRO.acento} strokeWidth={5} />
  </g>
);

const Casca: React.FC<{ traco: string; destaque: string; miolo: number; children?: React.ReactNode }> = ({ traco, destaque, miolo, children }) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
    {[34, 62, 90].map((x) => <circle key={x} cx={x} cy={32} r={7} fill={traco} opacity={0.7} />)}
    <path d={`M 0 62 H ${W}`} stroke={traco} strokeWidth={2.5} opacity={0.35} />
    <g opacity={miolo}>
      <rect x={28} y={88} width={110} height={224} rx={14} stroke={traco} strokeWidth={3} opacity={0.6} />
      {[300, 210, 270, 170].map((w, i) => (
        <path key={i} d={`M 172 ${112 + i * 58} h ${w}`} stroke={i === 0 ? destaque : traco} strokeWidth={14} opacity={i === 0 ? 0.95 : 0.5} />
      ))}
    </g>
    {children}
  </svg>
);

const Conteudo: React.FC<OQueDiferenciaProps> = () => {
  const f = useCurrentFrame();
  const fantasma = interpolate(f, [18, 54], [0, 1], { ...clamp, easing: PASSEIO });
  const copia = vis(f, 44, 16);
  const cinza = interpolate(f, [F_COMUNIDADE + 14, F_COMUNIDADE + 44], [0, 1], { ...clamp, easing: PASSEIO });
  const dentro = interpolate(f, [F_FUNCIONA - 6, F_FUNCIONA + 14], [0, 1], { ...clamp, easing: PASSEIO });
  const anel = vis(f, F_EMVOLTA - 4, 16);
  const assenta = 1 - 0.45 * dentro;
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);
  const flutua = Math.sin(f / 38) * 5;

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="diferencia" />
      <div style={{ position: "absolute", inset: 0, transformOrigin: "960px 520px", transform: "scale(1.08)" }}>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <g opacity={(1 - cinza) * 0.8}>
          <path d={`M ${OX + W / 2 + 10} ${OY} H ${CX - W / 2 - 10}`} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="4 14"
                opacity={vis(f, 8, 20)} strokeDashoffset={-f * 0.9} />
          <rect x={OX - W / 2 + (CX - OX) * fantasma} y={OY - H / 2} width={W} height={H} rx={30} stroke={VIDRO.tinta} strokeWidth={3}
                strokeDasharray="10 12" opacity={Math.min(vis(f, 0, 8), 1 - copia) * 0.8} />
        </g>

        <g opacity={assenta}>
          <ellipse cx={OX} cy={OY} rx={RX} ry={RY} stroke={VIDRO.acento} strokeWidth={2.5} strokeDasharray="3 16"
                   strokeDashoffset={-f * 0.5} opacity={anel * 0.7} />
          {PESSOAS.map((p, i) => {
            const e = interpolate(f - (F_COMUNIDADE - 4 + i * 5), [0, 16], [0, 1], { ...clamp, easing: DESLIZE });
            if (e <= 0) return null;
            const fio = interpolate(f - (F_COMUNIDADE + 4 + i * 5), [0, 14], [0, 1], { ...clamp, easing: PASSEIO });
            const fora = (1 - e) * 130;
            const x = p.x + p.ux * fora, y = p.y + p.uy * fora + Math.sin(f / 30 + i) * 4;
            const x0 = p.x - p.ux * 34, y0 = p.y - p.uy * 34;
            const t = (f * 0.018 + i * 0.37) % 1;
            return (
              <g key={i}>
                <path d={`M ${x0} ${y0} L ${p.bx} ${p.by}`} stroke={VIDRO.acento} strokeWidth={2.5} opacity={0.45}
                      pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fio} />
                {fio >= 1 ? <circle cx={x0 + (p.bx - x0) * t} cy={y0 + (p.by - y0) * t} r={5} fill={VIDRO.acento} opacity={Math.sin(t * Math.PI)} /> : null}
                <g transform={`translate(${x} ${y})`} opacity={Math.min(1, e * 3)} strokeLinejoin="round">
                  <circle r={30} fill="rgba(9,15,20,0.92)" stroke={VIDRO.acento} strokeWidth={3} />
                  <circle cy={-8} r={8} stroke={VIDRO.tinta} strokeWidth={3} />
                  <path d="M -14 17 a 14 12 0 0 1 28 0" stroke={VIDRO.tinta} strokeWidth={3} />
                </g>
              </g>
            );
          })}
        </g>

        <path d={`M ${OX} 142 V ${OY - H / 2 - 10}`} stroke={VIDRO.acento} strokeWidth={2.5} opacity={vis(f, F_REGRAS[2] - 4, 12) * 0.8} />
      </svg>

      <div style={{ position: "absolute", left: OX - W / 2, top: OY - H / 2, width: W, height: H,
        transform: `${deslize(f, { entra: -14, de: "esq", dist: 120 }).transform} translateY(${flutua}px)` }}>
        <Vidro densidade={0.8} brilho={interpolate(f, [0, 28], [0.25, 1], { ...clamp, easing: DESLIZE })} style={{ height: H }}>
          <Casca traco={VIDRO.tinta} destaque={VIDRO.acento} miolo={1 - dentro}>
            <g opacity={dentro}>
              <Engrenagem x={82} y={158} r={40} dentes={8} giro={f * 1.4} />
              <Engrenagem x={104} y={258} r={26} dentes={6} giro={-f * 2.15 + 12} />
            </g>
            {F_REGRAS.map((fr, i) => {
              const a = interpolate(f - (fr - 4), [0, 16], [0, 1], { ...clamp, easing: DESLIZE });
              if (a <= 0) return null;
              const y = 118 + i * 82;
              const atual = i === 2 || f < F_REGRAS[i + 1] - 4;
              const cor = atual ? VIDRO.acento : VIDRO.tinta;
              const t = (f * 0.03 + i * 0.31) % 1;
              return (
                <g key={i} transform={`translate(${(1 - a) * 46} 0)`} opacity={Math.min(1, a * 3) * (atual ? 1 : 0.7)} stroke={cor} strokeWidth={3}>
                  <path d={`M 200 ${y - 22} L 222 ${y} L 200 ${y + 22} L 178 ${y} Z`} fill={`${VIDRO.acento}22`} />
                  <path d={`M 236 ${y} H 322 M 310 ${y - 10} L 324 ${y} L 310 ${y + 10}`} />
                  <rect x={338} y={y - 22} width={130} height={44} rx={13} fill={`${VIDRO.acento}${atual ? "44" : "1C"}`} />
                  <circle cx={236 + 80 * t} cy={y} r={5} fill={VIDRO.acento} stroke="none" opacity={Math.sin(t * Math.PI)} />
                </g>
              );
            })}
          </Casca>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: vis(f, F_COMUNIDADE - 4, 14),
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${36 + 26 * pulso}px ${VIDRO.acento}66` }} />
      </div>

      <div style={{ position: "absolute", left: CX - W / 2, top: OY - H / 2, width: W, height: H, transform: `translateY(${-flutua}px)` }}>
        <Vidro densidade={0.8 - 0.3 * cinza} brilho={interpolate(f, [44, 72], [0, 1], { ...clamp, easing: DESLIZE })}
               style={{ height: H, opacity: copia * (1 - 0.4 * cinza) }}>
          <Casca traco={interpolateColors(cinza, [0, 1], [VIDRO.tinta, VIDRO.apagado])}
                 destaque={interpolateColors(cinza, [0, 1], [VIDRO.acento, VIDRO.apagado])}
                 miolo={(1 - 0.45 * cinza) * (1 - 0.82 * dentro)} />
        </Vidro>
      </div>

      <div style={{ ...rotulo, left: OX - 400, width: 800, top: 908, color: interpolateColors(dentro, [0, 1], [VIDRO.acento, VIDRO.apagado]),
        ...deslize(f, { entra: F_COMUNIDADE - 4, de: "baixo", dist: 40 }) }}>
        comunidade
      </div>
      <div style={{ ...rotulo, left: OX - 400, width: 800, top: 62, color: VIDRO.acento,
        ...deslize(f, { entra: F_REGRAS[2] - 4, de: "cima", dist: 40 }) }}>
        regras de negócio
      </div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionOQueDiferencia: React.FC<OQueDiferenciaProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;
