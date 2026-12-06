import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, deslize, Fundo, MONO, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const ferramentasNaLigacaoSchema = z.object({ durF: z.number() });
export type FerramentasNaLigacaoProps = z.infer<typeof ferramentasNaLigacaoSchema>;
export const ferramentasNaLigacaoDefaults: FerramentasNaLigacaoProps = { durF: 796 };

const W = { webhook: 45, externo: 67, task: 104, pessoa: 265, marca: 283, agend: 307, cria: 327, agend2: 376,
  desligar: 524, trote: 623, creditos: 669, desligar2: 762 } as const;

type Lado = "dir" | "esq" | "cima" | "baixo";
const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const ativo = (f: number, iv: [number, number][]) =>
  Math.max(0, ...iv.map(([a, b]) => Math.min(vis(f, a - 4, 8), 1 - vis(f, b - 4, 8))));

const IA = { x: 190, y: 600, w: 350, h: 230 };
const PE = { x: 1380, y: 600, w: 350, h: 230 };
const WH = { x: 100, y: 200, w: 460, h: 200 };
const TK = { x: 640, y: 160, w: 430, h: 260 };
const DS = { x: 1170, y: 200, w: 290, h: 200 };
const LY = 715;
const L0 = IA.x + IA.w, L1 = PE.x, CORTE = 960;
const RAMO_WH = `M 330 600 C 330 520, 330 470, 330 402`;
const RAMO_TK = `M 420 600 C 420 500, 855 530, 855 422`;
const RAMO_DS = `M 510 600 C 530 500, 1315 540, 1315 402`;
const RAMO_CORTE = `M 1315 402 C 1315 580, ${CORTE} 560, ${CORTE} ${LY - 10}`;

const Peca: React.FC<{ f: number; r: { x: number; y: number; w: number; h: number }; entra: number; de?: Lado; foco: number;
  anel?: string; anelForca?: number; children: React.ReactNode }> = ({ f, r, entra, de = "baixo", foco, anel = VIDRO.acento, anelForca, children }) => {
  const d = deslize(f, { entra, de, dist: 120, dur: 17 });
  const op = Number(d.opacity);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, transform: d.transform }}>
      <Vidro densidade={0.8} brilho={interpolate(f - entra, [0, 28], [0.1, 1], clamp)} style={{ opacity: op * (0.55 + 0.45 * foco), height: r.h }}>
        <div style={{ height: r.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
          {children}
        </div>
      </Vidro>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: op * (anelForca ?? foco),
        boxShadow: `inset 0 0 0 3px ${anel}, 0 0 50px ${anel}55` }} />
    </div>
  );
};

const Conteudo: React.FC<FerramentasNaLigacaoProps> = ({ durF }) => {
  const f = useCurrentFrame();

  const fLig = ativo(f, [[-99, 41]]);
  const fWh = ativo(f, [[41, 100]]);
  const fTk = ativo(f, [[100, 261], [303, 520]]);
  const fPe = ativo(f, [[261, 303], [619, 665]]);
  const fDs = ativo(f, [[520, 619], [758, 9999]]);
  const fCr = ativo(f, [[665, 758]]);
  const cor = (k: number) => interpolateColors(k, [0, 1], [VIDRO.tinta, VIDRO.acento]);

  const trote = vis(f, W.trote - 4, 12);
  const corte = interpolate(f, [W.desligar2 + 6, W.desligar2 + 24], [0, 1], { ...clamp, easing: PASSEIO });
  const vivo = 1 - corte;
  const desenha = (a: number, b: number) => 1 - interpolate(f, [a, b], [0, 1], { ...clamp, easing: PASSEIO });

  const nivel = interpolate(f, [W.creditos, W.desligar2 + 4], [1, 0.3], clamp);
  const escorre = f >= W.creditos && f < W.desligar2 + 6;

  const passo = (a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: PASSEIO });
  const pMarca = passo(W.marca, W.agend + 2);
  const pCria = passo(W.cria - 4, W.agend2 - 10);
  const press = Math.sin(Math.PI * interpolate(f, [W.desligar2, W.desligar2 + 10], [0, 1], clamp));
  const apertado = vis(f, W.desligar2, 6);
  const marcado = vis(f, W.agend2 - 4, 8);

  const deriva = 1 + 0.025 * (f / durF);
  const gap = 240 * corte;

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="ferramentas" />
      <AbsoluteFill style={{ transform: `scale(${deriva}) translateY(${-8 * (f / durF)}px)` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          <path d={`M ${L0} ${LY} H ${CORTE - gap / 2}`} stroke={cor(fLig)} strokeWidth={3} opacity={0.9} />
          <path d={`M ${CORTE + gap / 2} ${LY} H ${L1}`} stroke={interpolateColors(trote, [0, 1], [cor(fLig), VIDRO.perigo])} strokeWidth={3} opacity={0.9 - 0.5 * corte} />
          {vivo > 0.02 ? Array.from({ length: 6 }, (_, i) => {
            const t = (f * 0.011 + i / 6) % 1;
            const ida = i % 2 === 0;
            const x = ida ? L0 + t * (L1 - L0) : L1 - t * (L1 - L0);
            const c = !ida && trote > 0.5 ? VIDRO.perigo : VIDRO.acento;
            return <circle key={i} cx={x} cy={LY} r={7} fill={c} opacity={vivo * Math.sin(t * Math.PI) * 0.9} />;
          }) : null}
          {pMarca > 0 && pMarca < 1 ? <rect x={L1 - pMarca * (L1 - L0) - 14} y={LY - 14} width={28} height={28} rx={6} fill={VIDRO.acento} /> : null}

          <path d={RAMO_WH} stroke={cor(fWh)} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={desenha(W.webhook - 8, W.webhook + 6)} />
          <path d={RAMO_TK} stroke={cor(fTk)} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={desenha(W.task - 8, W.task + 8)} />
          <path d={RAMO_DS} stroke={cor(fDs)} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={desenha(W.desligar - 10, W.desligar + 8)} />
          {pCria > 0 && pCria < 1 ? (
            <path d={RAMO_TK} stroke={VIDRO.acento} strokeWidth={7} pathLength={1} strokeDasharray="0.08 1" strokeDashoffset={-pCria * 0.92} />
          ) : null}
          <g opacity={0.55 + 0.45 * fWh}>
            <path d={`M 330 200 V 70`} stroke={cor(fWh)} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={desenha(W.externo - 4, W.externo + 10)} />
            <path d="M 312 90 L 330 68 L 348 90" stroke={cor(fWh)} strokeWidth={3} strokeLinejoin="round" opacity={vis(f, W.externo + 8, 6)} />
            {f > W.externo + 8 ? [0, 1].map((i) => {
              const t = (f * 0.03 + i / 2) % 1;
              return <circle key={i} cx={330} cy={196 - t * 120} r={6} fill={VIDRO.acento} opacity={Math.sin(t * Math.PI)} />;
            }) : null}
          </g>
          <path d={RAMO_CORTE} stroke={VIDRO.acento} strokeWidth={4} pathLength={1} strokeDasharray="1 1"
                strokeDashoffset={desenha(W.desligar2 - 2, W.desligar2 + 10)} opacity={1 - 0.6 * vis(f, W.desligar2 + 30, 20)} />
        </svg>

        <Peca f={f} r={IA} entra={-12} de="esq" foco={Math.max(fLig, fCr * 0.4)}>
          <svg width={150} height={80} viewBox="-75 -40 150 80" fill="none" strokeLinecap="round">
            {[-56, -28, 0, 28, 56].map((x, i) => {
              const h = 14 + 22 * Math.abs(Math.sin(f / 7 + i * 1.3)) * (0.35 + 0.65 * vivo);
              return <path key={i} d={`M ${x} ${-h} V ${h}`} stroke={cor(fLig)} strokeWidth={9} />;
            })}
          </svg>
          <Rotulo corpo={34}>IA</Rotulo>
        </Peca>

        <Peca f={f} r={PE} entra={-8} de="dir" foco={fPe} anel={trote > 0 ? VIDRO.perigo : VIDRO.acento}
              anelForca={Math.max(fPe * (1 - trote), trote * (0.6 + 0.4 * fPe))}>
          <svg width={120} height={110} viewBox="-60 -60 120 110" fill="none" strokeLinecap="round">
            <circle cx={0} cy={-26} r={26} stroke={interpolateColors(trote, [0, 1], [cor(fPe), VIDRO.perigo])} strokeWidth={6} />
            <path d="M -48 46 Q -48 10 0 10 Q 48 10 48 46" stroke={interpolateColors(trote, [0, 1], [cor(fPe), VIDRO.perigo])} strokeWidth={6} />
          </svg>
          <div style={{ position: "relative", height: 40, width: 300 }}>
            <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", opacity: 1 - trote }}>
              <Rotulo corpo={34}>pessoa</Rotulo>
            </div>
            <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", opacity: trote }}>
              <Rotulo corpo={34} cor={VIDRO.perigo}>trote</Rotulo>
            </div>
          </div>
        </Peca>

        <Peca f={f} r={WH} entra={W.webhook - 4} foco={fWh}>
          <svg width={90} height={90} viewBox="-45 -45 90 90" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 4 -32 H -32 V 32 H 32 V -4" stroke={cor(fWh)} strokeWidth={6} />
            <path d={`M -6 6 L ${30 + 4 * vis(f, W.externo, 10)} ${-30 - 4 * vis(f, W.externo, 10)} M 10 -32 H 32 V -10`} stroke={cor(fWh)} strokeWidth={6} />
          </svg>
          <div style={{ display: "flex", gap: 14 }}>
            <Rotulo corpo={32}>webhook</Rotulo>
            <div style={{ fontFamily: MONO, fontSize: 32, fontWeight: 500, color: VIDRO.tinta, letterSpacing: 32 * 0.14,
              ...deslize(f, { entra: W.externo - 4, de: "dir", dist: 30, dur: 12 }) }}>EXTERNO</div>
          </div>
        </Peca>

        <Peca f={f} r={TK} entra={W.task - 4} foco={fTk}>
          <Rotulo corpo={32}>create task</Rotulo>
          <div style={{ width: 350, height: 84, borderRadius: 18, background: "rgba(255,255,255,0.05)",
            boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.12)", display: "flex", alignItems: "center", gap: 22, padding: "0 24px",
            ...deslize(f, { entra: W.agend - 4, de: "baixo", dist: 40, dur: 15 }) }}>
            <svg width={42} height={42} viewBox="0 0 42 42" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <rect x={3} y={3} width={36} height={36} rx={9} stroke={VIDRO.acento} strokeWidth={4} fill={VIDRO.acento} fillOpacity={0.9 * marcado} />
              <path d="M 11 21 L 18 28 L 31 14" stroke="#03161A" strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - marcado} />
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: VIDRO.tinta }}>agendamento</div>
          </div>
        </Peca>

        <Peca f={f} r={DS} entra={W.desligar - 4} foco={fDs}>
          <div style={{ width: 96, height: 96, borderRadius: 48, display: "flex", alignItems: "center", justifyContent: "center",
            transform: `scale(${1 - 0.1 * press})`,
            background: interpolateColors(apertado, [0, 1], ["rgba(255,255,255,0.06)", VIDRO.acento]),
            boxShadow: `inset 0 0 0 3px ${cor(fDs)}, 0 0 ${30 * apertado}px ${VIDRO.acento}` }}>
            <svg width={64} height={40} viewBox="-42 -22 84 44" fill="none" strokeLinejoin="round">
              <path d="M -38 8 Q 0 -26 38 8 L 32 20 L 16 14 L 14 2 Q 0 -2 -14 2 L -16 14 L -32 20 Z"
                    stroke={apertado > 0.5 ? "#03161A" : cor(fDs)} strokeWidth={5} />
            </svg>
          </div>
          <Rotulo corpo={32}>desligar</Rotulo>
        </Peca>

        <Peca f={f} r={{ x: 760, y: 810, w: 400, h: 150 }} entra={W.creditos - 4} foco={fCr} anel={VIDRO.perigo}>
          <Rotulo corpo={32} cor={VIDRO.perigo}>créditos</Rotulo>
          <div style={{ position: "relative", width: 320, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.10)" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 320 * nivel, borderRadius: 9, background: VIDRO.perigo,
              boxShadow: `0 0 18px ${VIDRO.perigo}88` }} />
            {escorre ? [0, 1, 2].map((i) => {
              const t = ((f - W.creditos) / 18 + i / 3) % 1;
              return <div key={i} style={{ position: "absolute", left: 320 * nivel - 6, top: 12 + t * 34, width: 10, height: 14,
                borderRadius: "50% 50% 50% 50% / 30% 30% 70% 70%", background: VIDRO.perigo, opacity: 1 - t }} />;
            }) : null}
          </div>
        </Peca>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MotionFerramentasNaLigacao: React.FC<FerramentasNaLigacaoProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);
