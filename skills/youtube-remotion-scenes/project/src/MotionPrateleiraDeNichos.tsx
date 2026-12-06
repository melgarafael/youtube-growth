import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { FlashLocal, parseCaixa, type Caixa } from "./zonaAgenda";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { CINZA_FANTASMA, tremorDoPalco } from "./pilha";

export const prateleiraDeNichosSchema = z.object({
  durF: z.number().default(150),
  transparent: z.boolean().default(true),

  anchor: z.string().default("60,110,620,580"),

  impactFrame: z.number().default(115),
  fadeInF: z.number().default(9),
  fadeOutF: z.number().default(10),

  molduraX0: z.number().default(42),
  molduraX1: z.number().default(514),
  molduraY0: z.number().default(122),
  molduraY1: z.number().default(348),

  molduraSw: z.number().default(4.6),

  fMoldura: z.number().default(0),
  staggerMoldura: z.number().default(3),
  durMoldura: z.number().default(8),

  colX0: z.number().default(58),
  cardW: z.number().default(136),
  cardH: z.number().default(76),
  gapCol: z.number().default(16),
  row1Y: z.number().default(138),
  row2Y: z.number().default(244),

  tabuaGap: z.number().default(4),
  cardRaio: z.number().default(8),

  fSlot: z.number().default(6),
  staggerSlot: z.number().default(2),
  durSlot: z.number().default(9),

  fCima: z.number().default(12),
  staggerCima: z.number().default(6),

  fBaixo: z.number().default(73),
  staggerBaixo: z.number().default(5),
  durCartao: z.number().default(12),

  subida: z.number().default(96),

  fCarimbo: z.number().default(43),
  staggerCarimbo: z.number().default(4),
  durCarimbo: z.number().default(6),

  atrasoCarimboBaixo: z.number().default(8),
  carimboTam: z.number().default(20),

  carimboOp: z.number().default(0.5),
  tremorAmp: z.number().default(1.7),
  tremorDur: z.number().default(6),

  retStopsF: z.array(z.number()).default([80, 85, 90, 95, 100, 105, 115]),
  retStopsI: z.array(z.number()).default([0, 1, 2, 5, 3, 2, 4]),

  retMov: z.number().default(3),
  retMovFinal: z.number().default(8),
  retFolga: z.number().default(5),
  retBraco: z.number().default(19),
  retSw: z.number().default(3),

  retOpPos: z.number().default(0.7),

  travaIndex: z.number().default(4),

  brilhoApagado: z.number().default(0.55),

  saltoEscala: z.number().default(1.13),

  glifos: z
    .array(z.string())
    .default(["etiquetapreco", "clinica", "caixa", "tesoura", "bandeja", "celular"]),
  glifoTam: z.number().default(44),

  progresso: z.array(z.number()).default([0.62, 0.38, 0.81, 0.47, 0.72, 0.29]),

  panelOpacity: z.number().default(0.9),
  featherX: z.number().default(42),
  featherY: z.number().default(40),

  flashR: z.number().default(150),
  ricocheteSpread: z.number().default(58),
  ricocheteCount: z.number().default(12),

  corMoldura: z.string().default(KIN.gold),
  corCartao: z.string().default(KIN.gold),
  corGlifo: z.string().default(KIN.paper),
  corBarra: z.string().default(KIN.red),
  corReticulo: z.string().default(KIN.cyan),
  corVazio: z.string().default(CINZA_FANTASMA),
});
type Props = z.infer<typeof prateleiraDeNichosSchema>;

export const prateleiraDeNichosDefaults: Props = prateleiraDeNichosSchema.parse({});

const CAIXA_PADRAO: Caixa = [60, 110, 620, 580];

const Traco: React.FC<{
  d: string; cor: string; sw: number; draw: number; op?: number;
}> = ({ d, cor, sw, draw, op = 0.95 }) =>
  draw <= 0.001 ? null : (
    <>
      <path
        d={d} fill="none" stroke={cor} strokeOpacity={0.16 * op} strokeWidth={sw * 3.4}
        strokeLinecap="round" pathLength={1000}
        strokeDasharray={1000} strokeDashoffset={1000 * (1 - draw)}
      />
      <path
        d={d} fill="none" stroke={cor} strokeOpacity={op} strokeWidth={sw}
        strokeLinecap="round" pathLength={1000}
        strokeDasharray={1000} strokeDashoffset={1000 * (1 - draw)}
      />
    </>
  );

export const MotionPrateleiraDeNichos: React.FC<Props> = (props) => {
  const p = { ...prateleiraDeNichosDefaults, ...props };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [x0, y0, x1, y1] = parseCaixa(p.anchor, CAIXA_PADRAO);
  const uid = `pdn-${Math.round(x0)}-${Math.round(y0)}`;

  const entrada = interpolate(frame, [0, p.fadeInF], [0, 1], { ...clamp, easing: OUT });
  const saida = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], clamp);
  const fade = entrada * saida;

  const abrePlano = interpolate(frame, [0, p.fadeInF], [0.18, 1], { ...clamp, easing: SUCK });

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 2.4,
    pulse: 0.12,
  });

  const passo = p.cardW + p.gapCol;
  const cardXY = (i: number) => ({
    x: p.colX0 + (i % 3) * passo,
    y: i < 3 ? p.row1Y : p.row2Y,
  });
  const centroDo = (i: number) => {
    const c = cardXY(i);
    return { x: c.x + p.cardW / 2, y: c.y + p.cardH / 2 };
  };
  const nasceEm = (i: number) =>
    i < 3 ? p.fCima + i * p.staggerCima : p.fBaixo + (i - 3) * p.staggerBaixo;
  const carimboEm = (i: number) =>
    i < 3 ? p.fCarimbo + i * p.staggerCarimbo : nasceEm(i) + p.durCartao + p.atrasoCarimboBaixo;

  const tremor = tremorDoPalco(
    frame,
    [0, 1, 2, 3, 4, 5].map(carimboEm),
    p.tremorAmp,
    p.tremorDur,
  );

  const sF = p.retStopsF;
  const n = Math.min(sF.length, p.retStopsI.length);

  const sI = p.retStopsI.slice(0, n);
  if (n > 0) sI[n - 1] = p.travaIndex;
  const posReticulo = () => {
    if (n === 0) return centroDo(p.travaIndex);
    if (frame <= (sF[0] ?? 0)) return centroDo(sI[0] ?? 0);
    for (let k = 0; k < n - 1; k++) {
      const f1 = sF[k + 1] ?? 0;
      if (frame < f1) {
        const ultimo = k === n - 2;
        const mov = ultimo ? p.retMovFinal : p.retMov;
        const t = interpolate(frame, [f1 - mov, f1], [0, 1], {
          ...clamp,
          easing: ultimo ? OUT : SNAP,
        });
        const a = centroDo(sI[k] ?? 0);
        const b = centroDo(sI[k + 1] ?? 0);
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
    }
    return centroDo(p.travaIndex);
  };
  const fRet = sF[0] ?? 80;
  const nasceRet = interpolate(frame, [fRet - 4, fRet + 3], [0, 1], { ...clamp, easing: SNAP });
  const ret = posReticulo();
  const travado = frame >= p.impactFrame;
  const opRet = nasceRet * (travado
    ? interpolate(frame, [p.impactFrame, p.impactFrame + 10], [1, p.retOpPos], clamp)
    : 1);

  const acende = interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], {
    ...clamp,
    easing: SNAP,
  });
  const apaga = interpolate(
    frame,
    [p.impactFrame - 4, p.impactFrame + 5],
    [1, p.brilhoApagado],
    clamp,
  );
  const salto = interpolate(frame, [p.impactFrame - 5, p.impactFrame], [1, p.saltoEscala], {
    ...clamp,
    easing: SNAP,
  });

  const mx0 = p.molduraX0;
  const mx1 = p.molduraX1;
  const my0 = p.molduraY0;
  const my1 = p.molduraY1;
  const tabua1 = p.row1Y + p.cardH + p.tabuaGap;
  const tabua2 = p.row2Y + p.cardH + p.tabuaGap;
  const drawMold = (k: number) =>
    interpolate(
      frame,
      [p.fMoldura + k * p.staggerMoldura, p.fMoldura + k * p.staggerMoldura + p.durMoldura],
      [0, 1],
      { ...clamp, easing: OUT },
    );

  const travaC = centroDo(p.travaIndex);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: `${x0 + (mx0 + mx1) / 2}px ${y0 + (my0 + my1) / 2}px`,
          transform: `scaleY(${abrePlano})`,
        }}
      >
        <ScrimBox
          x={x0 + mx0 - p.featherX}
          y={y0 + my0 - p.featherY}
          w={mx1 - mx0 + 2 * p.featherX}
          h={my1 - my0 + 2 * p.featherY}
          fadeL={p.featherX}
          fadeR={p.featherX}
          fadeT={p.featherY}
          fadeB={p.featherY}
          op={p.panelOpacity * fade}
        />
      </div>

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <g
          opacity={fade}
          transform={`translate(${x0 + shakeX + tremor.x} ${y0 + shakeY + tremor.y})`}
        >
          <Traco d={`M ${mx0} ${my0} V ${my1}`} cor={p.corMoldura} sw={p.molduraSw} draw={drawMold(0)} />
          <Traco d={`M ${mx1} ${my0} V ${my1}`} cor={p.corMoldura} sw={p.molduraSw} draw={drawMold(0)} />
          <Traco d={`M ${mx0} ${tabua1} H ${mx1}`} cor={p.corMoldura} sw={p.molduraSw} draw={drawMold(1)} />
          <Traco d={`M ${mx0} ${tabua2} H ${mx1}`} cor={p.corMoldura} sw={p.molduraSw} draw={drawMold(2)} />

          {[0, 1, 2, 3, 4, 5].map((i) => {
            const c = cardXY(i);
            const nasce = nasceEm(i);
            const t = interpolate(frame, [nasce, nasce + p.durCartao], [0, 1], {
              ...clamp,
              easing: SNAP,
            });
            const tAnt = interpolate(frame - 1, [nasce, nasce + p.durCartao], [0, 1], {
              ...clamp,
              easing: SNAP,
            });

            const tEsc = interpolate(frame, [nasce, nasce + p.durCartao], [0, 1], {
              ...clamp,
              easing: SUCK,
            });

            const dy = i < 3 ? (1 - t) * p.subida : 0;

            const vel = i < 3 ? Math.abs(t - tAnt) * p.subida : 0;
            const borrao = Math.min(9, vel * 0.62);
            const esc = i < 3 ? 0.86 + 0.14 * tEsc : 0.42 + 0.58 * tEsc;

            const dSlot = interpolate(
              frame,
              [p.fSlot + i * p.staggerSlot, p.fSlot + i * p.staggerSlot + p.durSlot],
              [0, 1],
              { ...clamp, easing: OUT },
            );
            const opSlot = dSlot * interpolate(frame, [nasce, nasce + 6], [1, 0], clamp);

            const escolhido = i === p.travaIndex;
            const brilho = escolhido ? 1 : apaga;
            const luz = escolhido ? acende : 0;
            const k = escolhido ? salto * (1 + pulse) : 1;
            const cx = c.x + p.cardW / 2;
            const cy = c.y + p.cardH / 2;

            const cCar = carimboEm(i);
            const tCar = interpolate(frame, [cCar - p.durCarimbo, cCar], [0, 1], {
              ...clamp,
              easing: SNAP,
            });

            return (
              <g key={`lugar${i}`}>
                {opSlot > 0.004 ? (
                  <rect
                    x={c.x}
                    y={c.y}
                    width={p.cardW}
                    height={p.cardH}
                    rx={p.cardRaio}
                    fill="none"
                    stroke={p.corVazio}
                    strokeWidth={1.9}
                    strokeDasharray="9 7"
                    opacity={0.55 * opSlot}
                    pathLength={1000}
                    strokeDashoffset={0}
                  />
                ) : null}

                {t > 0.001 ? (
                  <>
                    {borrao > 0.15 ? (
                      <defs>
                        <filter
                          id={`${uid}-mb${i}`}
                          x="-40%"
                          y="-160%"
                          width="180%"
                          height="420%"
                        >
                          <feGaussianBlur stdDeviation={`0 ${borrao.toFixed(2)}`} />
                        </filter>
                      </defs>
                    ) : null}
                    <g
                      filter={borrao > 0.15 ? `url(#${uid}-mb${i})` : undefined}
                      transform={
                        `translate(0 ${dy.toFixed(2)}) ` +
                        `translate(${cx} ${cy}) scale(${(esc * k).toFixed(4)}) translate(${-cx} ${-cy})`
                      }
                    >
                      {luz > 0.02 ? (
                        <rect
                          x={c.x - 7}
                          y={c.y - 7}
                          width={p.cardW + 14}
                          height={p.cardH + 14}
                          rx={p.cardRaio + 5}
                          fill={p.corCartao}
                          opacity={0.17 * luz}
                        />
                      ) : null}

                      <rect
                        x={c.x}
                        y={c.y}
                        width={p.cardW}
                        height={p.cardH}
                        rx={p.cardRaio}
                        fill="#090B0F"
                        opacity={0.965}
                      />
                      <rect
                        x={c.x}
                        y={c.y}
                        width={p.cardW}
                        height={p.cardH}
                        rx={p.cardRaio}
                        fill={p.corCartao}
                        opacity={(0.06 + 0.14 * luz) * brilho}
                      />
                      <rect
                        x={c.x}
                        y={c.y}
                        width={p.cardW}
                        height={p.cardH}
                        rx={p.cardRaio}
                        fill="none"
                        stroke={p.corCartao}
                        strokeWidth={2.2 + 1.4 * luz}
                        opacity={(0.55 + 0.45 * luz) * brilho}
                      />

                      <Glifo
                        nome={p.glifos[i] ?? ""}
                        cor={luz > 0.02 ? p.corCartao : p.corGlifo}
                        tam={p.glifoTam}
                        x={c.x + p.cardW * 0.37}
                        y={c.y + p.cardH * 0.44}
                        peso={2.3 + 0.5 * luz}
                        opacidade={(0.92 + 0.08 * luz) * brilho}
                      />

                      <rect
                        x={c.x + 3}
                        y={c.y + p.cardH - 7}
                        width={p.cardW - 6}
                        height={4.4}
                        rx={1}
                        fill="#FFFFFF"
                        opacity={0.18 * brilho}
                      />
                      <rect
                        x={c.x + 3}
                        y={c.y + p.cardH - 7}
                        width={(p.cardW - 6) * Math.max(0, Math.min(1, p.progresso[i] ?? 0.5))}
                        height={4.4}
                        rx={1}
                        fill={p.corBarra}
                        opacity={(0.9 + 0.1 * luz) * brilho}
                      />

                      {tCar > 0.004 ? (
                        <g
                          opacity={Math.min(1, tCar) * brilho}
                          transform={
                            `translate(${c.x + p.cardW - 19} ${c.y + p.cardH - 24}) ` +
                            `scale(${(2.4 - 1.4 * Math.min(1, tCar)).toFixed(3)}) ` +
                            `translate(${-(c.x + p.cardW - 19)} ${-(c.y + p.cardH - 24)})`
                          }
                        >
                          <Glifo
                            nome="chassi"
                            cor={p.corCartao}
                            tam={p.carimboTam}
                            x={c.x + p.cardW - 19}
                            y={c.y + p.cardH - 24}
                            peso={2.0}
                            opacidade={p.carimboOp + 0.3 * luz}
                          />
                        </g>
                      ) : null}
                    </g>
                  </>
                ) : null}
              </g>
            );
          })}

          {nasceRet > 0.004 ? (
            <g
              opacity={opRet}
              transform={
                `translate(${ret.x.toFixed(2)} ${ret.y.toFixed(2)}) ` +
                `scale(${(1 + (1 - nasceRet) * 0.8 + (travado ? pulse * 0.5 : 0)).toFixed(4)})`
              }
            >
              {(() => {
                const hw = p.cardW / 2 + p.retFolga;
                const hh = p.cardH / 2 + p.retFolga;
                const b = p.retBraco;
                const cantos = [
                  `M ${-hw} ${-hh + b} V ${-hh} H ${-hw + b}`,
                  `M ${hw - b} ${-hh} H ${hw} V ${-hh + b}`,
                  `M ${hw} ${hh - b} V ${hh} H ${hw - b}`,
                  `M ${-hw + b} ${hh} H ${-hw} V ${hh - b}`,
                ];
                return (
                  <>
                    <rect
                      x={-hw}
                      y={-hh}
                      width={hw * 2}
                      height={hh * 2}
                      rx={6}
                      fill="none"
                      stroke={p.corReticulo}
                      strokeWidth={1.4}
                      opacity={0.3}
                    />
                    {cantos.map((d, k) => (
                      <React.Fragment key={`ct${k}`}>
                        <path
                          d={d}
                          fill="none"
                          stroke={p.corReticulo}
                          strokeWidth={p.retSw * 3.2}
                          strokeOpacity={0.18}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d={d}
                          fill="none"
                          stroke={p.corReticulo}
                          strokeWidth={p.retSw}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </React.Fragment>
                    ))}
                    <path
                      d={`M ${-hw - 7} 0 H ${-hw + 5} M ${hw - 5} 0 H ${hw + 7}`}
                      stroke={p.corReticulo}
                      strokeWidth={p.retSw * 0.9}
                      strokeLinecap="round"
                    />
                  </>
                );
              })()}
            </g>
          ) : null}
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: x0 + travaC.x,
          top: y0 + travaC.y,
          width: 0,
          height: 0,
          opacity: fade,
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={p.impactFrame}
          colors={[p.corReticulo, p.corCartao]}
          count={p.ricocheteCount}
          spread={p.ricocheteSpread}
        />
      </div>

      <FlashLocal
        x={x0 + travaC.x}
        y={y0 + travaC.y}
        r={p.flashR}
        opacity={flash * 0.7 * fade}
        color={p.corCartao}
      />
    </AbsoluteFill>
  );
};
