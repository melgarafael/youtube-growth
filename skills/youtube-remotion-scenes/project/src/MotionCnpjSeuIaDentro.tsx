import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, SANS, VIDRO, Vidro } from "./vidro";

const E = { x: 360, y: 330, w: 1200, h: 630, cab: 100 };
const SLOT = { x: 1450, y: 380 };
const FORA = { x: 960, y: 168 };
const AG = [{ x: 640, y: 590 }, { x: 900, y: 590 }, { x: 1160, y: 590 }];
const ESTEIRA_Y = 838;
const PORTA = { y0: 730, y1: 860 };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const L = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const A = VIDRO.acento;
const T = VIDRO.tinta;
const G = VIDRO.apagado;
const MIOLO = "#0B151C";

export const cnpjSeuIaDentroSchema = z.object({
  durF: z.number().int().default(335),

  beats: z.array(z.number().int()).default([40, 44, 52, 71, 92, 109, 130, 141, 156, 194, 221, 254, 270, 289, 314]),
  rotCnpj: z.string().default("CNPJ"),
  rotSeu: z.string().default("seu"),
  rotIa: z.string().default("IA"),
});
export type CnpjSeuIaDentroProps = z.infer<typeof cnpjSeuIaDentroSchema>;
export const cnpjSeuIaDentroDefaults: CnpjSeuIaDentroProps = {
  durF: 335,
  beats: [40, 44, 52, 71, 92, 109, 130, 141, 156, 194, 221, 254, 270, 289, 314],
  rotCnpj: "CNPJ",
  rotSeu: "seu",
  rotIa: "IA",
};

const Agente: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 -52L45 -26V26L0 52L-45 26V-26Z" fill={MIOLO} stroke={A} strokeWidth={3} strokeLinejoin="round" />
    <g transform={`rotate(${f * 1.2})`}>
      <circle r={26} fill="none" stroke={A} strokeWidth={2.5} strokeDasharray="24 17" />
    </g>
    <circle r={8 + 1.5 * Math.sin(f * 0.2)} fill={T} />
  </g>
);

const Conteudo: React.FC<CnpjSeuIaDentroProps> = ({ durF, beats, rotCnpj, rotSeu, rotIa }) => {
  const frame = Math.min(useCurrentFrame(), durF);
  const [bIa, bCrie, bCnpj, bCnpj2, bSeu, bIaEntra, bProduz, bTudo, bDentro, bVoce, bFica, bLider,
    bMaestro, bInvest, bOper] = beats;
  const on = (f: number, d = 12) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: DESLIZE });
  const pico = (f: number) => on(f, 10) * (1 - 0.75 * on(f + 10, 22));

  const firmada = on(bCnpj, 16);
  const aceso = Math.max(pico(bCnpj), pico(bCnpj2), pico(bDentro), pico(bOper));

  const tenta = on(bCrie, 8) * (1 - on(bCnpj + 10, 12));
  const entra = interpolate(frame, [bIaEntra, bIaEntra + 20], [0, 1], { ...clamp, easing: PASSEIO });
  const ia0 = { x: lerp(180, AG[0].x, entra), y: lerp(640, AG[0].y, entra) };

  const sobe = 0.15 * on(bVoce, 24) + 0.85 * interpolate(frame, [bFica, bFica + 22], [0, 1], { ...clamp, easing: PASSEIO });
  const tit = { x: lerp(SLOT.x, FORA.x, sobe), y: lerp(SLOT.y, FORA.y, sobe), s: lerp(0.95, 1.9, sobe) };
  const titIn = on(bSeu, 16);
  const lider = on(bLider, 14);
  const maestro = on(bMaestro, 12);
  const invest = on(bInvest, 20);
  const batuta = maestro * Math.sin((frame - bMaestro) * 0.42) * 26;
  const compasso = maestro * Math.max(0, Math.sin((frame - bMaestro) * 0.42));
  const corTit = sobe > 0.5 ? A : T;

  const pecas = frame >= bProduz
    ? Array.from({ length: 16 }, (_, n) => ({ n, x: 470 + (frame - (bProduz + n * 14)) * 11 })).filter((p) => p.x >= 470 && p.x < 1790)
    : [];

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g opacity={(1 - firmada) * 0.7}>
          <rect x={E.x} y={E.y} width={E.w} height={E.h} rx={34} {...L} stroke={G} strokeWidth={2.5}
            strokeDasharray="22 16" strokeDashoffset={-frame * 0.7} />
          <path d={`M${E.x} ${E.y + E.cab}H${E.x + E.w}`} stroke={G} strokeWidth={2.5} strokeDasharray="22 16" />
        </g>
      </svg>

      <div style={{ position: "absolute", left: E.x, top: E.y, width: E.w, height: E.h,
        transform: `translateY(${(1 - firmada) * 50}px) scale(${0.97 + 0.03 * firmada})` }}>
        <Vidro raio={34} brilho={interpolate(frame - bCnpj, [4, 34], [0, 1], { ...clamp, easing: DESLIZE })}
          style={{ width: E.w, height: E.h, opacity: interpolate(firmada, [0, 0.35], [0, 1], clamp) }}>
          <div style={{ height: E.cab, boxSizing: "border-box", borderBottom: "1.5px solid rgba(255,255,255,0.14)",
            display: "flex", alignItems: "center", paddingLeft: 44, fontFamily: SANS, fontWeight: 800, fontSize: 66,
            letterSpacing: -1, color: A, textShadow: `0 0 ${20 + 40 * aceso}px ${A}88` }}>
            {rotCnpj}
          </div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 34, border: `3px solid ${A}`, opacity: aceso * firmada,
          boxShadow: `0 0 ${60 * aceso}px ${A}66` }} />
      </div>

      <div style={{ position: "absolute", right: 1920 - (SLOT.x - 64), top: SLOT.y - 31,
        ...deslize(frame, { entra: bSeu + 2, dur: 16, de: "dir", dist: 50 }) }}>
        <Pilula corpo={38}>{rotSeu}</Pilula>
      </div>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <circle cx={SLOT.x} cy={SLOT.y} r={40} {...L} stroke={G} strokeWidth={2.5} strokeDasharray="10 9"
          strokeDashoffset={frame * 0.5} opacity={0.7} />

        {AG.map((a, k) => {
          const o = 1 - on(bIaEntra + k * 6, 10);
          return o > 0.01 ? (
            <path key={k} d="M0 -52L45 -26V26L0 52L-45 26V-26Z" transform={`translate(${a.x} ${a.y})`} {...L}
              stroke={G} strokeWidth={2.5} strokeDasharray="12 10" strokeDashoffset={frame * 0.5} opacity={o * 0.55} />
          ) : null;
        })}

        {tenta > 0 ? (
          <g opacity={tenta}>
            <path d={`M236 640H${lerp(236, 326, tenta)}`} stroke={A} strokeWidth={2.5} strokeDasharray="12 10" />
            <g transform={`translate(360 640) scale(${0.7 + 0.3 * tenta})`}
              style={{ filter: `drop-shadow(0 0 12px ${VIDRO.perigo})` }}>
              <path d="M-26 -26L26 26M26 -26L-26 26" stroke={VIDRO.perigo} strokeWidth={7} strokeLinecap="round" />
            </g>
          </g>
        ) : null}

        {frame >= bProduz ? (
          <g opacity={on(bProduz, 14)}>
            <path d={`M470 ${ESTEIRA_Y}H${E.x + E.w + 190}`} stroke={G} strokeWidth={2.5} strokeLinecap="round" />
            {Array.from({ length: 12 }, (_, k) => (
              <g key={k} transform={`translate(${490 + k * 108} ${ESTEIRA_Y + 20}) rotate(${frame * 9})`}>
                <circle r={12} {...L} stroke={G} strokeWidth={2.5} />
                <path d="M0 -12V12" stroke={G} strokeWidth={2.5} />
              </g>
            ))}
            <path d={`M${E.x + E.w - 16} ${PORTA.y0}H${E.x + E.w + 16}M${E.x + E.w - 16} ${PORTA.y1}H${E.x + E.w + 16}`}
              stroke={A} strokeWidth={3} strokeLinecap="round" />
          </g>
        ) : null}
        {pecas.map(({ n, x }) => {
          const tipo = frame >= bTudo ? n % 4 : 0;
          const etapa = (x > AG[0].x ? 1 : 0) + (x > AG[1].x ? 1 : 0) + (x > AG[2].x ? 1 : 0);
          const cor = etapa === 3 ? A : T;
          const o = Math.min(1, (x - 470) / 40) * interpolate(x, [1700, 1790], [1, 0], clamp);
          const p = { ...L, stroke: cor, strokeWidth: 3, fill: cor, fillOpacity: etapa === 3 ? 0.25 : 0.04 };
          return (
            <g key={n} transform={`translate(${x} ${ESTEIRA_Y - 44})`} opacity={o * (0.4 + 0.2 * etapa)}>
              {tipo === 0 ? <rect x={-34} y={-34} width={68} height={68} rx={10} {...p} /> : null}
              {tipo === 1 ? <circle r={36} {...p} /> : null}
              {tipo === 2 ? <path d="M0 -38L40 34H-40Z" {...p} /> : null}
              {tipo === 3 ? <path d="M-28 -38H12L30 -20V38H-28Z" {...p} /> : null}
              {etapa >= 2 ? <path d="M-14 2L-3 13L16 -10" {...L} stroke={cor} strokeWidth={3.5} /> : null}
            </g>
          );
        })}

        {AG.map((a, k) => {
          const dentro = k === 0 ? 1 : on(bIaEntra + 5 + k * 6, 16);
          if (k > 0 && dentro <= 0) return null;
          const px = k === 0 ? ia0.x : a.x;
          const py = (k === 0 ? ia0.y : a.y - (1 - dentro) * 40) - compasso * 14;
          const bate = frame >= bProduz ? Math.abs(Math.sin((frame - bProduz) * 0.3 + k * 1.1)) : 0;
          return (
            <g key={k} opacity={Math.min(1, dentro * 2.8)}>
              {frame >= bProduz ? (
                <g opacity={on(bProduz, 12)}>
                  <path d={`M${px} ${py + 52}V${lerp(py + 96, ESTEIRA_Y - 96, bate)}`} stroke={A} strokeWidth={2.5} />
                  <rect x={px - 24} y={lerp(py + 96, ESTEIRA_Y - 96, bate)} width={48} height={10} rx={5} fill={A} />
                </g>
              ) : null}
              <g transform={`translate(${px} ${py})`}><Agente f={frame + k * 11} s={0.9 + 0.1 * dentro} /></g>
            </g>
          );
        })}

        {invest > 0 ? (
          <g>
            <path d={`M1750 ${ESTEIRA_Y - 44}V${FORA.y}H${FORA.x + 110}`} {...L} stroke={A} strokeWidth={2.5}
              pathLength={1} strokeDasharray={`${invest} 1`} opacity={0.9} />
            {invest > 0.9
              ? [0, 1, 2, 3].map((k) => {
                  const u = (frame * 0.022 + k * 0.25) % 1;
                  const v = ESTEIRA_Y - 44 - FORA.y;
                  const d = u * (v + (1750 - FORA.x - 110));
                  return <circle key={k} cx={d < v ? 1750 : 1750 - (d - v)} cy={d < v ? ESTEIRA_Y - 44 - d : FORA.y} r={9} fill={A} />;
                })
              : null}
          </g>
        ) : null}

        {lider > 0 ? (
          <g>
            <path d={`M${FORA.x} ${FORA.y + 86}V${lerp(FORA.y + 86, E.y, lider)}`} stroke={A} strokeWidth={3} />
            {[0, 1].map((k) => {
              const y = lerp(FORA.y + 92, E.y - 14, (frame * 0.04 + k * 0.5) % 1);
              return <path key={k} d={`M${FORA.x - 14} ${y - 8}L${FORA.x} ${y + 6}L${FORA.x + 14} ${y - 8}`} {...L} stroke={T} strokeWidth={3} opacity={lider} />;
            })}
          </g>
        ) : null}
        {maestro > 0
          ? [0, 1, 2].map((k) => {
              const u = ((frame - bMaestro) * 0.03 + k / 3) % 1;
              const r = lerp(120, 560, u);
              return (
                <path key={k} d={`M${FORA.x - r * 0.86} ${FORA.y + r * 0.5}A${r} ${r} 0 0 0 ${FORA.x + r * 0.86} ${FORA.y + r * 0.5}`}
                  {...L} stroke={T} strokeWidth={2.5} opacity={(1 - u) * 0.5 * maestro} />
              );
            })
          : null}

        {frame >= bSeu ? (
          <g transform={`translate(${tit.x} ${tit.y + (1 - titIn) * 30}) scale(${tit.s})`} opacity={Math.min(1, titIn * 2.8)}
            style={sobe > 0.5 ? { filter: `drop-shadow(0 0 ${16 * sobe}px ${A}aa)` } : undefined}>
            <circle cy={-20} r={19} fill={MIOLO} stroke={corTit} strokeWidth={3.2 / tit.s} />
            <path d="M-34 38A34 36 0 0 1 34 38Z" fill={MIOLO} stroke={corTit} strokeWidth={3.2 / tit.s} strokeLinejoin="round" />
            {maestro > 0 ? (
              <path d="M30 20L72 -30" stroke={T} strokeWidth={2} strokeLinecap="round"
                transform={`rotate(${batuta} 30 20)`} opacity={maestro} />
            ) : null}
          </g>
        ) : null}
      </svg>

      <div style={{ position: "absolute", left: ia0.x - 100, width: 200, top: ia0.y - 132, textAlign: "center",
        fontFamily: SANS, fontWeight: 800, fontSize: 50, color: A, textShadow: `0 0 24px ${A}66`,
        opacity: frame < bIaEntra ? 0.45 + 0.55 * on(bIa, 10) : 1 }}>
        {rotIa}
      </div>
    </AbsoluteFill>
  );
};

export const MotionCnpjSeuIaDentro: React.FC<CnpjSeuIaDentroProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);
