import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { Flash, KIN, Ricochet, SNAP, SUCK, Vignette, clamp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { AGENTES, TILE, TimeDefs, Tile, glow } from "./timeAgencia";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (frame: number, f0: number, frames: number, easing: (t: number) => number = SUCK) =>
  interpolate(frame, [f0, f0 + Math.max(1, frames)], [0, 1], { ...clamp, easing });
const bump = (frame: number, f0: number, dur = 8) => {
  const t = (frame - f0) / dur;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

const PAINEL = { x: 660, y: 360, bw: 120, bh: 64, gx: 40, gy: 24, cols: 4, linhas: 3 } as const;

const PAINEL_BASE = PAINEL.y + 2 * (PAINEL.bh + PAINEL.gy) + PAINEL.bh;

const PAINEL_DESCE = 280;
const botaoXY = (i: number) => ({
  x: PAINEL.x + (i % PAINEL.cols) * (PAINEL.bw + PAINEL.gx),
  y: PAINEL.y + Math.floor(i / PAINEL.cols) * (PAINEL.bh + PAINEL.gy),
});

const CLIQUES = [0, 5, 2, 7, 4, 9];
const PAGINA = { x: 1320, y: 360, w: 240, h: 240 } as const;
const NOS_X = [560, 840, 1120, 1400];
const NOS_Y = 470;

export const botoesViramMenteSchema = z.object({
  durF: z.number(),
  transparent: z.boolean(),

  impactFrame: z.number(),
  corMente: z.string(),
  corIA: z.string(),
  corMorta: z.string(),
  corPessoa: z.string(),
});
export type BotoesViramMenteProps = z.infer<typeof botoesViramMenteSchema>;

export const botoesViramMenteDefaults: BotoesViramMenteProps = {
  durF: 180,
  transparent: false,
  impactFrame: 146,
  corMente: KIN.gold,
  corIA: KIN.cyan,
  corMorta: KIN.grid,
  corPessoa: KIN.ink,
};

export const MotionBotoesViramMente: React.FC<BotoesViramMenteProps> = ({
  durF, transparent, impactFrame, corMente, corIA, corMorta, corPessoa,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 4 });

  const pSobe = prog(frame, 121, 10, SUCK);
  const pessoaY = 900 + (150 - 900) * pSobe;
  const painelDY = PAINEL_DESCE * prog(frame, 121, 12, SUCK);
  const dourada = prog(frame, 105, 8);
  const corPessoaAtual = dourada > 0.5 ? corMente : corPessoa;
  const opPainel = 1 - 0.8 * pSobe * (1 - prog(frame, 172, 6));
  const ciano = prog(frame, 172, 5, SNAP);

  const cliqueI = frame < 48 ? Math.floor((frame - 12) / 6) : -1;
  const cliqueIA = frame >= 172 ? Math.floor((frame - 172) / 5) : -1;
  const cursor = (() => {
    if (frame >= 172) {
      const b = botaoXY(CLIQUES[Math.min(1, Math.max(0, cliqueIA))]!);
      return { x: b.x + PAINEL.bw / 2, y: b.y + PAINEL.bh / 2, cor: corIA };
    }
    if (frame >= 48 && frame < 105) return { x: PAGINA.x + 40, y: PAGINA.y + 40 + 34 * Math.min(4, Math.floor((frame - 48) / 8)), cor: corPessoa };
    if (cliqueI >= 0 && cliqueI < 6) {
      const b = botaoXY(CLIQUES[cliqueI]!);
      return { x: b.x + PAINEL.bw / 2, y: b.y + PAINEL.bh / 2, cor: corPessoa };
    }
    return null;
  })();

  const botoes = Array.from({ length: 12 }, (_, i) => {
    const k = CLIQUES.indexOf(i);
    const clicado = k >= 0 && frame >= 12 + k * 6;
    const afunda = k >= 0 ? 4 * bump(frame, 12 + k * 6, 6) : 0;
    const kIA = CLIQUES.indexOf(i);
    const clicadoIA = kIA >= 0 && kIA < 2 && frame >= 172 + kIA * 5;
    const afundaIA = kIA >= 0 && kIA < 2 ? 4 * bump(frame, 172 + kIA * 5, 5) : 0;
    return { i, ...botaoXY(i), clicado, afunda: afunda + afundaIA, clicadoIA };
  });

  const barras = Array.from({ length: 5 }, (_, i) => c01((frame - (40 + i * 8)) / 7));

  return (
    <AbsoluteFill style={{ background: transparent ? undefined : KIN.bg }}>
      {transparent ? null : <Vignette color={corMente} />}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <TimeDefs id="bvm" />
        <g transform={`translate(${imp.shakeX},${imp.shakeY})`}>
          <g opacity={opPainel} transform={`translate(0,${painelDY})`}>
            {botoes.map((b) => {
              const cor = ciano > 0.5 ? corIA : b.clicado ? corPessoa : corPessoa;
              return (
                <g key={b.i} transform={`translate(0,${b.afunda})`}>
                  <rect x={b.x} y={b.y} width={PAINEL.bw} height={PAINEL.bh} rx={12}
                        fill={ciano > 0.5 ? corIA : corMorta} fillOpacity={ciano > 0.5 ? 0.18 * ciano : 0.42}
                        stroke={cor} strokeWidth={2.8} strokeOpacity={ciano > 0.5 ? 0.95 : b.clicado ? 0.8 : 0.34} />
                  {b.clicado ? (
                    <path d={`M ${b.x + PAINEL.bw - 34} ${b.y + PAINEL.bh / 2} l 8 9 l 16 -18`} fill="none"
                          stroke={ciano > 0.5 ? corIA : corPessoa} strokeWidth={2.6} strokeLinecap="round" opacity={0.8} />
                  ) : null}
                </g>
              );
            })}
            <rect x={PAGINA.x} y={PAGINA.y} width={PAGINA.w} height={PAGINA.h} rx={10}
                  fill={ciano > 0.5 ? corIA : corMorta} fillOpacity={ciano > 0.5 ? 0.18 : 0.42}
                  stroke={ciano > 0.5 ? corIA : corPessoa} strokeWidth={2.8}
                  strokeOpacity={ciano > 0.5 ? 0.95 : barras[0]! > 0 ? 0.8 : 0.34} />
            <Glifo nome="pagina" cor={ciano > 0.5 ? corIA : corPessoa} tam={44}
                   x={PAGINA.x + PAGINA.w - 34} y={PAGINA.y + 30} peso={2} opacidade={0.7} />
            {barras.map((b, i) =>
              b <= 0.01 ? null : (
                <rect key={i} x={PAGINA.x + 26} y={PAGINA.y + 62 + i * 34} width={(PAGINA.w - 52) * b} height={12} rx={6}
                      fill={ciano > 0.5 ? corIA : corPessoa} fillOpacity={0.75} />
              ),
            )}
          </g>

          {NOS_X.map((x, i) => {
            const p = prog(frame, 148 + i * 2, 10);
            if (p <= 0.01) return null;
            const y0 = pessoaY - 66;
            return (
              <line key={x} x1={960} y1={y0} x2={960 + (x - 960) * p} y2={y0 + (NOS_Y - 78 - y0) * p}
                    stroke={corMente} strokeWidth={2.2} strokeOpacity={0.8} strokeLinecap="round" />
            );
          })}
          {AGENTES.map((a, i) => {
            const p = prog(frame, 150 + i * 2, 9, SNAP);
            if (p <= 0.01) return null;
            return (
              <g key={a}>
                <Tile agente={a} x={NOS_X[i]!} y={NOS_Y} p={p} estado="vivo" escala={1.25} filtro={glow("bvm")} />
                {bump(frame, 156 + i * 2, 12) > 0.01 ? (() => {
                  const e = 14 + 30 * bump(frame, 156 + i * 2, 12);
                  const lado = TILE.tam * 1.25;
                  return (
                    <rect x={NOS_X[i]! - lado / 2 - e} y={NOS_Y - lado / 2 - e} width={lado + 2 * e} height={lado + 2 * e}
                          rx={TILE.r * 1.25 + e} fill="none" stroke={corIA} strokeWidth={3}
                          opacity={0.7 * (1 - bump(frame, 156 + i * 2, 12))} />
                  );
                })() : null}
              </g>
            );
          })}

          <g style={pSobe > 0.02 && pSobe < 0.99 ? { filter: `blur(0px)` } : undefined}>
            {pSobe < 0.02 ? (
              <g opacity={0.8}>
                <path d={`M ${960 - 46} ${pessoaY - 30} L ${880} ${PAINEL_BASE - 18}`} fill="none"
                      stroke={corPessoaAtual} strokeWidth={5} strokeLinecap="round" />
                <path d={`M ${960 + 46} ${pessoaY - 30} L ${1050} ${PAINEL_BASE - 18}`} fill="none"
                      stroke={corPessoaAtual} strokeWidth={5} strokeLinecap="round" />
              </g>
            ) : null}
            <g style={{ filter: `blur(${8 * Math.sin(Math.PI * pSobe)}px)` }}>
              <Glifo nome="silhueta" cor={corPessoaAtual} tam={150} x={960} y={pessoaY} peso={2.2}
                     filtro={dourada > 0.5 ? glow("bvm") : undefined} />
            </g>
            {frame >= impactFrame - 2 ? (
              <g>
                <circle cx={960} cy={pessoaY - 44} r={58 + 10 * imp.pulse} fill="none" stroke={corMente}
                        strokeWidth={4} opacity={0.95} filter={glow("bvm")} />
                <circle cx={960} cy={pessoaY - 44} r={58 + 90 * bump(frame, impactFrame, 14)} fill="none"
                        stroke={corMente} strokeWidth={2.4} opacity={0.55 * (1 - bump(frame, impactFrame, 14))} />
              </g>
            ) : null}
          </g>
          {cursor ? (
            <Glifo nome="cursor" cor={cursor.cor} tam={40} x={cursor.x} y={cursor.y} peso={2.2}
                   opacidade={0.95} />
          ) : null}
        </g>
      </svg>
      {transparent ? null : <Flash opacity={imp.flash} color={corMente} at="50% 14%" />}
      <div style={{ position: "absolute", left: 0, top: 220, width: "100%", height: "100%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={174} colors={[corIA, corMente]} count={12} spread={140} />
      </div>
    </AbsoluteFill>
  );
};
