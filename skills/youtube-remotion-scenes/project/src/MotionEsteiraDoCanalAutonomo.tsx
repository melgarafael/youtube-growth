import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SAIDA, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const esteiraDoCanalAutonomoSchema = z.object({ durF: z.number() });
export type EsteiraDoCanalAutonomoProps = z.infer<typeof esteiraDoCanalAutonomoSchema>;
export const esteiraDoCanalAutonomoDefaults: EsteiraDoCanalAutonomoProps = { durF: 486 };

const ESTACOES = ["pesquisa", "animações", "personagem", "voz", "legenda", "roteiro", "constrói o vídeo", "postar"];

const B = [0, 116, 168, 199, 257, 298, 334, 428];
const F_TEMA = 55;
const F_ENCAIXA = 344;
const F_PRONTO = 374;
const F_POST = 428;
const F_DESC = 454;

const FW = 960, FH = 540, FX = 480, FY = 215;
const PASSO = 480;
const Y_EST = 800;
const TW = 400, TH = 225;
const slot = (i: number): [number, number] => [320 + (i % 3) * 440, 90 + Math.floor(i / 3) * 345];

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const nasce = (i: number) => (i === 0 ? 1 : vis(f, B[i] - 4, 8));
  const ativo = (i: number) => nasce(i) * (i < 7 ? 1 - vis(f, B[i + 1] - 4, 10) : 1);
  const pronto = interpolate(f, [F_PRONTO, F_PRONTO + 14], [0, 1], { ...clamp, easing: DESLIZE });
  const cor = (i: number) => interpolateColors(ativo(i), [0, 1], [VIDRO.tinta, VIDRO.acento]);
  const op = (i: number) => nasce(i) * (0.55 + 0.45 * Math.max(ativo(i), pronto * 0.85));
  const chega = (i: number) => interpolate(f - (B[i] - 4), [0, 16], [0, 1], { ...clamp, easing: DESLIZE });

  const pos = B.slice(1).reduce((s, b) => s + interpolate(f, [b - 4, b + 14], [0, 1], { ...clamp, easing: PASSEIO }), 0);

  const postX = interpolate(f, [F_POST, F_POST + 22], [0, 1], { ...clamp, easing: PASSEIO });
  const postY = interpolate(f, [F_POST, F_POST + 22], [0, 1], { ...clamp, easing: DESLIZE });
  const [sx, sy] = slot(0);
  const escala = 1 - postX * (1 - TW / FW);
  const qx = (sx + TW / 2 - (FX + FW / 2)) * postX;
  const qy = (sy + TH / 2 - (FY + FH / 2)) * postY + Math.sin(f / 16) * 3 * (1 - postY);

  const encaixa = interpolate(f, [F_ENCAIXA, F_ENCAIXA + 26], [0, 1], { ...clamp, easing: PASSEIO });
  const roteiro = deslize(f, { entra: B[5] - 4, de: "esq", dist: 120 });
  const lupaSai = interpolate(f, [96, 110], [0, 1], { ...clamp, easing: SAIDA });
  const tema = interpolate(f - F_TEMA, [0, 16], [0, 1], { ...clamp, easing: DESLIZE });
  const progresso = interpolate(f, [F_PRONTO, 486], [0.06, 0.62], clamp);
  const desc = [0, 1].map((i) => interpolate(f - (F_DESC + i * 5), [0, 16], [0, 1], { ...clamp, easing: DESLIZE }));

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="esteira" />

      {[1, 2, 3, 4, 5].map((i) => {
        const [x, y] = slot(i);
        const d = deslize(f, { entra: F_POST - 2 + i * 3, de: "cima", dist: 60 });
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: TW, transform: d.transform }}>
            <Vidro raio={22} style={{ height: TH, opacity: Number(d.opacity) * 0.6 }}>
              <svg viewBox={`0 0 ${TW} ${TH}`} width={TW} height={TH} fill="none" style={{ display: "block" }}>
                <path d="M 182 86 L 228 112 L 182 138 Z" stroke={VIDRO.apagado} strokeWidth={4} strokeLinejoin="round" opacity={0.7} />
              </svg>
            </Vidro>
            {[300, 190].map((w, k) => (
              <div key={k} style={{ marginTop: k ? 18 : 24, width: w, height: 10, borderRadius: 5, background: VIDRO.apagado,
                opacity: Number(d.opacity) * 0.35 }} />
            ))}
          </div>
        );
      })}
      {[340, 230].map((w, k) => (
        <div key={k} style={{ position: "absolute", left: sx, top: sy + TH + 24 + k * 28, width: w, height: 10, borderRadius: 5,
          background: "rgba(169,187,196,0.3)", opacity: vis(f, F_POST + 10, 10) }}>
          <div style={{ width: `${desc[k] * 100}%`, height: 10, borderRadius: 5, background: VIDRO.acento,
            boxShadow: `0 0 14px ${VIDRO.acento}` }} />
        </div>
      ))}

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <path d={`M 60 ${Y_EST} H 1860`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.3} />
        <path d={`M 60 ${Y_EST} H 1860`} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.75}
              strokeDasharray="22 38" strokeDashoffset={pos * PASSO + f * 0.8} />
        <g opacity={1 - postX} stroke={VIDRO.apagado} strokeWidth={3}>
          <path d={`M ${FX + 230} ${FY + FH + 4} V ${Y_EST - 6}`} />
          <path d={`M ${FX + FW - 230} ${FY + FH + 4} V ${Y_EST - 6}`} />
        </g>
        <circle cx={60 + ((f * 9) % 900)} cy={Y_EST} r={5} fill={VIDRO.acento} opacity={0.9 * Math.sin((((f * 9) % 900) / 900) * Math.PI)} />
      </svg>

      {ESTACOES.map((nome, i) => {
        const x = 960 + (i - pos) * PASSO;
        if (x < -400 || x > 2320 || nasce(i) <= 0) return null;
        const a = ativo(i);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: Y_EST + 36, transform: "translateX(-50%)" }}>
            <svg width={6} height={36} style={{ position: "absolute", left: "50%", top: -36, marginLeft: -3, opacity: nasce(i) * (0.4 + 0.6 * a) }}>
              <path d="M 3 0 V 36" stroke={cor(i)} strokeWidth={3} />
            </svg>
            <Vidro raio={44} densidade={0.72} style={{ opacity: nasce(i) * (0.55 + 0.45 * a) }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 36px", fontFamily: SANS, fontWeight: 800,
                fontSize: 40, letterSpacing: -0.5, whiteSpace: "nowrap", color: cor(i) }}>
                <span style={{ width: 16, height: 16, borderRadius: "50%", background: cor(i), boxShadow: `0 0 ${18 * a}px ${VIDRO.acento}` }} />
                {nome}
              </div>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 44, pointerEvents: "none", opacity: a,
              boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, 0 0 34px ${VIDRO.acento}55` }} />
          </div>
        );
      })}

      <div style={{ position: "absolute", left: 180, top: 285, width: 270, transform: `${roteiro.transform} translateX(${encaixa * 280}px)` }}>
        <Vidro raio={24} densidade={0.7} style={{ height: 400, opacity: Number(roteiro.opacity) * (1 - encaixa) * (0.6 + 0.4 * ativo(5)) }}>
          <svg viewBox="0 0 270 400" width={270} height={400} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            {[190, 150, 200, 120, 180, 205, 140, 90].map((w, i) => (
              <path key={i} d={`M 36 ${56 + i * 42} h ${w * interpolate(f - (B[5] + i * 4), [0, 12], [0, 1], { ...clamp, easing: DESLIZE })}`}
                    stroke={i === 0 ? cor(5) : VIDRO.tinta} strokeWidth={i === 0 ? 10 : 7} opacity={i === 0 ? 1 : 0.7} />
            ))}
          </svg>
        </Vidro>
      </div>

      <div style={{ position: "absolute", left: FX, top: FY, width: FW, height: FH, transform: `translate(${qx}px, ${qy}px) scale(${escala})` }}>
        <Vidro densidade={0.74} brilho={interpolate(f, [F_PRONTO, F_PRONTO + 26], [0, 1], clamp)} style={{ height: FH }}>
          <svg viewBox="0 0 880 495" width={FW} height={FH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <g opacity={op(1)} stroke={cor(1)} strokeWidth={5} transform={`translate(${(1 - chega(1)) * 70} 0)`}>
              <circle cx={700 + Math.cos(f / 12) * 64} cy={215 + Math.sin(f / 12) * 46} r={32} />
              <rect x={-30} y={-30} width={60} height={60} rx={8} transform={`translate(620 320) rotate(${f * 2.2})`} />
              <path d="M -32 26 L 0 -30 L 32 26 Z" transform={`translate(790 ${305 + Math.sin(f / 9) * 30}) rotate(${Math.sin(f / 15) * 20})`} />
            </g>
            <g opacity={op(2)} stroke={cor(2)} strokeWidth={6} transform={`translate(0 ${(1 - chega(2)) * 60})`}>
              <circle cx={240} cy={205} r={50} fill="rgba(9,15,20,0.5)" />
              <path d="M 140 372 C 140 285, 340 285, 340 372 Z" fill="rgba(9,15,20,0.5)" />
            </g>
            <g opacity={op(3)} stroke={cor(3)} strokeWidth={7}>
              {Array.from({ length: 8 }, (_, i) => {
                const h = (12 + 46 * Math.abs(Math.sin(f / 5 + i * 0.9))) * interpolate(f - (B[3] - 4 + i * 2), [0, 10], [0, 1], clamp);
                return <path key={i} d={`M ${388 + i * 20} ${205 - h} V ${205 + h}`} />;
              })}
            </g>
            <g opacity={op(4)} transform={`translate(0 ${(1 - chega(4)) * 50})`}>
              <rect x={190} y={394} width={500} height={52} rx={14} fill="rgba(3,8,12,0.72)" stroke={cor(4)} strokeWidth={3} />
              {[90, 130, 70, 110].map((w, i, arr) => {
                const x = 220 + arr.slice(0, i).reduce((s, v) => s + v + 14, 0);
                const vez = Math.floor(f / 10) % 4 === i;
                return <rect key={i} x={x} y={413} width={w} height={14} rx={7} fill={vez ? VIDRO.acento : VIDRO.tinta} opacity={vez ? 1 : 0.6} />;
              })}
            </g>
            <g transform={`translate(${440 + Math.cos(f / 14) * 90 + lupaSai * 160} ${255 + Math.sin(f / 11) * 40})`} opacity={1 - lupaSai}
               stroke={VIDRO.acento} strokeWidth={9}>
              <circle r={66} fill={comAlfa(VIDRO.acento, 0.08)} />
              <path d="M 48 48 L 104 104" strokeWidth={14} />
            </g>
            <g opacity={tema * (0.55 + 0.45 * Math.max(ativo(0), pronto * 0.85))} transform={`translate(${(1 - tema) * -50} 0)`}>
              <text x={44} y={84} fontFamily={SANS} fontWeight={800} fontSize={48} letterSpacing={-1} fill={cor(0)}>tema de vídeo</text>
              <path d="M 46 112 h 150" stroke={VIDRO.apagado} strokeWidth={6} opacity={0.6} />
            </g>
            <g opacity={pronto} transform={`translate(0 ${(1 - pronto) * 24})`}>
              <path d="M 40 470 H 840" stroke={VIDRO.apagado} strokeWidth={7} opacity={0.4} />
              <path d={`M 40 470 H ${40 + 800 * progresso}`} stroke={VIDRO.acento} strokeWidth={7} />
              <circle cx={40 + 800 * progresso} cy={470} r={11} fill={VIDRO.acento} />
            </g>
          </svg>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: pronto,
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${50 + 14 * Math.sin(f / 8)}px ${VIDRO.acento}66` }} />
      </div>
    </AbsoluteFill>
  );
};

export const MotionEsteiraDoCanalAutonomo: React.FC<EsteiraDoCanalAutonomoProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);
