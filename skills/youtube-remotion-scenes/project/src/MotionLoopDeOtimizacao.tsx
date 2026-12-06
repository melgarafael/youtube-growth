import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, random, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, deslize, Fundo, PASSEIO, Rotulo, VIDRO, Vidro } from "./vidro";

export const loopDeOtimizacaoSchema = z.object({ durF: z.number() });
export type LoopDeOtimizacaoProps = z.infer<typeof loopDeOtimizacaoSchema>;
export const loopDeOtimizacaoDefaults: LoopDeOtimizacaoProps = { durF: 452 };

const W = { trabalhando: 19, claude: 50, vps: 78, prompt: 114 } as const;
const GIRA = 150;
const VOLTA = 90;

type R = { x: number; y: number; w: number; h: number };
const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const ativo = (f: number, iv: [number, number][]) =>
  Math.max(0, ...iv.map(([a, b]) => Math.min(vis(f, a - 4, 8), 1 - vis(f, b - 4, 8))));

const CX = 960, CY = 540, RX = 470, RY = 330;
const pt = (g: number): [number, number] => [CX + RX * Math.cos((g * Math.PI) / 180), CY + RY * Math.sin((g * Math.PI) / 180)];
const arco = (g0: number, g1: number) => {
  let d = "";
  for (let g = g0; g <= g1 + 0.01; g += 3) d += `${g === g0 ? "M" : "L"} ${pt(g)[0].toFixed(1)} ${pt(g)[1].toFixed(1)} `;
  return d;
};
const LIG: R = { x: 330, y: 440, w: 320, h: 200 };
const GRV: R = { x: 845, y: 130, w: 230, h: 160 };
const BLOCO: R = { x: 1225, y: 385, w: 430, h: 310 };
const CLA: R = { x: 1280, y: 468, w: 320, h: 196 };
const PRM: R = { x: 805, y: 790, w: 310, h: 170 };

const ARCOS: [number, number, number, number][] = [[180, 270, 4, 30], [270, 360, W.claude - 14, W.claude + 6], [360, 450, W.prompt - 14, W.prompt + 4], [450, 540, W.prompt + 8, GIRA]];

const Peca: React.FC<{ f: number; r: R; entra: number; de?: "dir" | "esq" | "cima" | "baixo"; foco: number; children: React.ReactNode }> = ({
  f, r, entra, de = "dir", foco, children,
}) => {
  const d = deslize(f, { entra, de, dist: 110, dur: 17 });
  const op = Number(d.opacity);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, transform: d.transform }}>
      <Vidro densidade={0.82} brilho={interpolate(f - entra, [0, 28], [0.1, 1], clamp)} style={{ opacity: op * (0.55 + 0.45 * foco), height: r.h }}>
        <div style={{ height: r.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
          {children}
        </div>
      </Vidro>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: op * foco,
        boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 50px ${VIDRO.acento}55` }} />
    </div>
  );
};

const Conteudo: React.FC<LoopDeOtimizacaoProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const cor = (k: number) => interpolateColors(k, [0, 1], [VIDRO.tinta, VIDRO.acento]);

  const girando = vis(f, GIRA, 10);
  const ang = 180 + (360 * Math.max(0, f - GIRA)) / VOLTA;
  const perto = (g: number) => {
    const d = Math.abs((((ang - g) % 360) + 540) % 360 - 180);
    return girando * interpolate(d, [0, 38], [1, 0], clamp);
  };
  const fLig = Math.max(ativo(f, [[-99, 14]]), perto(180));
  const fGrv = Math.max(ativo(f, [[14, W.claude]]), perto(270));
  const fCla = Math.max(ativo(f, [[W.claude, W.vps], [W.vps + 12, W.prompt]]), perto(0));
  const fBloco = ativo(f, [[W.vps, W.vps + 12]]);
  const fPrm = Math.max(ativo(f, [[W.prompt, GIRA]]), perto(90));

  const ch = (k: number) => GIRA + k * VOLTA;
  const ruido = interpolate(f, [ch(1) - 8, ch(1) + 10, ch(2) - 8, ch(2) + 10, ch(3) - 8, ch(3) + 10], [1, 0.6, 0.6, 0.28, 0.28, 0.04], clamp);

  const ajuste = (k: number) => vis(f, GIRA + VOLTA * 0.75 + k * VOLTA - 6, 12);

  const onda = () => {
    let d = "";
    for (let x = 0; x <= 250; x += 5) {
      const env = Math.sin((x / 250) * Math.PI);
      const limpo = Math.sin(x * 0.075 - f * 0.28) * 34;
      const sujo = (random(`lig-${x}-${Math.floor(f / 2)}`) - 0.5) * 92;
      d += `${x === 0 ? "M" : "L"} ${x} ${(60 + env * (limpo * (1 - 0.35 * ruido) + sujo * ruido)).toFixed(1)} `;
    }
    return d;
  };

  const blocoDesenha = interpolate(f, [W.vps - 6, W.vps + 14], [0, 1], { ...clamp, easing: PASSEIO });
  const deriva = 1 + 0.03 * (f / durF);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="loopotim" />
      <AbsoluteFill style={{ transform: `scale(${deriva}) rotate(${-0.6 + 1.2 * (f / durF)}deg)` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
          {ARCOS.map(([g0, g1, a, b], i) => {
            const p = interpolate(f, [a, b], [0, 1], { ...clamp, easing: PASSEIO });
            const [mx, my] = pt((g0 + g1) / 2);
            const [tx, ty] = [-RX * Math.sin(((g0 + g1) / 2) * Math.PI / 180), RY * Math.cos(((g0 + g1) / 2) * Math.PI / 180)];
            const rot = (Math.atan2(ty, tx) * 180) / Math.PI;
            return (
              <g key={i}>
                <path d={arco(g0 + 24, g1 - 24)} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.75} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
                <path d="M -14 -16 L 6 0 L -14 16" transform={`translate(${mx} ${my}) rotate(${rot})`} stroke={VIDRO.apagado} strokeWidth={3.5}
                      opacity={vis(f, b - 4, 8) * 0.9} />
              </g>
            );
          })}
          {girando > 0 ? Array.from({ length: 7 }, (_, i) => {
            const [x, y] = pt(ang - i * 4);
            return <circle key={i} cx={x} cy={y} r={11 - i * 1.2} fill={VIDRO.acento} opacity={girando * (1 - i / 7)} />;
          }) : null}
          <rect x={BLOCO.x} y={BLOCO.y} width={BLOCO.w} height={BLOCO.h} rx={34} stroke={cor(fBloco)} strokeWidth={3}
                strokeDasharray="14 12" opacity={(0.55 + 0.45 * fBloco) * blocoDesenha}
                transform={`translate(0 ${(1 - blocoDesenha) * 30})`} />
        </svg>

        <div style={{ position: "absolute", left: BLOCO.x + 34, top: BLOCO.y + 22, ...deslize(f, { entra: W.vps - 4, de: "esq", dist: 40, dur: 14 }) }}>
          <Rotulo corpo={32}>VPS</Rotulo>
        </div>

        <Peca f={f} r={LIG} entra={-14} de="esq" foco={fLig}>
          <svg width={250} height={120} viewBox="0 0 250 120" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={onda()} stroke={interpolateColors(1 - ruido, [0, 1], [VIDRO.tinta, VIDRO.acento])} strokeWidth={3.5} />
          </svg>
        </Peca>

        <Peca f={f} r={GRV} entra={12} de="cima" foco={fGrv}>
          <svg width={150} height={70} viewBox="0 0 150 70" fill="none" strokeLinecap="round">
            <circle cx={35} cy={35} r={26} stroke={cor(fGrv)} strokeWidth={5} />
            <circle cx={35} cy={35} r={12 + 2 * Math.sin(f / 6)} fill={cor(fGrv)} />
            {[78, 94, 110, 126, 142].map((x, i) => {
              const h = 6 + 18 * Math.abs(Math.sin(i * 1.9 + 0.7));
              return <path key={i} d={`M ${x} ${35 - h} V ${35 + h}`} stroke={VIDRO.apagado} strokeWidth={6} />;
            })}
          </svg>
        </Peca>

        <Peca f={f} r={CLA} entra={W.claude - 4} foco={fCla}>
          <Rotulo corpo={34}>Claude</Rotulo>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 240 }}>
            {[0, 1].map((i) => {
              const fala = interpolate((f + i * 25) % 50, [0, 30], [0.25, 1], clamp);
              return <div key={i} style={{ alignSelf: i ? "flex-end" : "flex-start", width: (i ? 150 : 190) * (fCla > 0.3 ? fala : 1), height: 16,
                borderRadius: 8, background: i ? VIDRO.acento : "rgba(255,255,255,0.28)", opacity: i ? 0.5 + 0.5 * fCla : 1 }} />;
            })}
          </div>
        </Peca>

        <Peca f={f} r={PRM} entra={W.prompt - 4} de="baixo" foco={fPrm}>
          <Rotulo corpo={32}>prompt</Rotulo>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 230 }}>
            {[0, 1, 2].map((i) => {
              const a = ajuste(i);
              return <div key={i} style={{ width: [200, 160, 210][i] * (1 - 0.25 * Math.sin(a * Math.PI)) + 20 * a, height: 12, borderRadius: 6,
                background: interpolateColors(a, [0, 1], ["rgba(255,255,255,0.26)", VIDRO.acento]) }} />;
            })}
          </div>
        </Peca>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MotionLoopDeOtimizacao: React.FC<LoopDeOtimizacaoProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);
