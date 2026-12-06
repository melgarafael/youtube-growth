import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { baiaRect, CHASSI, Chassi, Traco, useFade } from "./kitAgenda";
import { FlashLocal, Placa, parseCaixa, type Caixa } from "./zonaAgenda";

export const instalaNaSuaMaquinaSchema = z.object({
  durF: z.number().default(150),
  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),

  anchor: z.string().default("0,0,440,520"),
  fadeOutF: z.number().default(11),

  placaX: z.number().default(-48),
  placaY: z.number().default(-40),
  placaW: z.number().default(452),
  placaH: z.number().default(492),
  placaOpacidade: z.number().default(0.93),
  placaFeather: z.number().default(13),

  chassiX: z.number().default(32),
  chassiY: z.number().default(150),
  chassiW: z.number().default(306),
  chassiH: z.number().default(252),
  padX: z.number().default(CHASSI.padX),
  padY: z.number().default(18),
  gap: z.number().default(CHASSI.gap),
  chassiStroke: z.number().default(3),
  fChassi: z.number().default(0),
  dChassi: z.number().default(8),

  fBloco: z.number().default(2),
  dQueda: z.number().default(8),
  blocoTrajetoPx: z.number().default(132),
  blocoRibs: z.number().default(3),
  fRibsSaem: z.number().default(36),
  shakeEncaixe: z.number().default(2.6),
  pulseEncaixe: z.number().default(0.055),
  flashR: z.number().default(170),
  ricochetN: z.number().default(12),
  ricochetSpread: z.number().default(120),

  fPreenche: z.number().default(31),
  dPreenche: z.number().default(14),
  fLed: z.number().default(34),
  ledDx: z.number().default(118),
  ledBarraW: z.number().default(70),

  fBaias: z.number().default(56),
  staggerBaias: z.number().default(4),
  fArestas: z.number().default(65),
  fTrava: z.number().default(83),
  pulseTrava: z.number().default(0.045),
  fRespiro: z.number().default(115),
  pulsosNoAnel: z.number().default(2),
  velPulsoAnel: z.number().default(0.016),

  corCorpo: z.string().default(CHASSI.cor),
  corAgente: z.string().default(KIN.cyan),
  corPosse: z.string().default(KIN.green),
});
type Props = z.infer<typeof instalaNaSuaMaquinaSchema>;

const CAIXA_PADRAO: Caixa = [0, 0, 440, 520];

export const MotionInstalaNaSuaMaquina: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);

  const corpo = { x: p.chassiX, y: p.chassiY, w: p.chassiW, h: p.chassiH };
  const cx = corpo.x + corpo.w / 2;
  const cy = corpo.y + corpo.h / 2;
  const geo = { ...corpo, padX: p.padX, padY: p.padY, gap: p.gap };
  const baias = [0, 1, 2, 3].map((i) => baiaRect(i, geo));
  const centro = baias.map((b) => [b.x + b.w / 2, b.y + b.h / 2] as [number, number]);
  const bloco = {
    x: corpo.x + p.padX,
    y: corpo.y + p.padY,
    w: corpo.w - 2 * p.padX,
    h: corpo.h - 2 * p.padY,
  };

  const enc = useImpact(frame, fps, p.impactFrame, { shake: p.shakeEncaixe, pulse: p.pulseEncaixe });
  const janela = interpolate(frame - p.impactFrame, [0, 3], [1, 0], clamp);
  const shakeX = enc.shakeX * janela;
  const shakeY = enc.shakeY * janela;

  const trava = useImpact(frame, fps, p.fTrava, { shake: 0, pulse: p.pulseTrava, flashDur: 11 });

  const pChassi = interpolate(frame, [p.fChassi, p.fChassi + p.dChassi], [0, 1], { ...clamp, easing: OUT });

  const nasceOp = interpolate(frame, [p.fBloco, p.fBloco + 4], [0, 1], clamp);
  const nasceS = interpolate(frame, [p.fBloco, p.fBloco + 5], [0.74, 1], { ...clamp, easing: SNAP });
  const tQueda = interpolate(frame, [p.impactFrame - p.dQueda, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const blocoDy = -(1 - tQueda) * p.blocoTrajetoPx;

  const borr = interpolate(tQueda, [0, 0.4, 0.9, 1], [0, 0.3, 1, 0], clamp) * (frame >= p.fBloco ? 1 : 0);

  const tFill = interpolate(frame, [p.fPreenche, p.fPreenche + p.dPreenche], [0, 1], { ...clamp, easing: OUT });
  const rFill = 12 + tFill * 175;
  const strokeCorpo = p.chassiStroke + 1.3 * tFill;

  const ribOp = interpolate(frame, [p.fRibsSaem, p.fRibsSaem + 10], [1, 0], clamp);

  const blocoMassa = interpolate(frame, [p.impactFrame, p.fPreenche - 1], [1, 0], clamp);
  const linhaBloco = interpolate(frame, [p.fPreenche, p.fPreenche + p.dPreenche], [1, 0.34], clamp);

  const ledIn = spring({ frame: frame - p.fLed, fps, config: { damping: 12, mass: 0.4, stiffness: 200 } });
  const ledResp = 0.82 + 0.18 * Math.sin((frame - p.fLed) * 0.19);
  const ledX = corpo.x + p.ledDx;
  const ledY = baias[2].y + baias[2].h + (corpo.y + corpo.h - baias[2].y - baias[2].h) / 2;

  const acesa = (i: number) => {
    const f0 = p.fBaias + i * p.staggerBaias;
    return interpolate(frame, [f0, f0 + 6], [0, 1], { ...clamp, easing: SNAP });
  };
  const travada = interpolate(frame, [p.fTrava, p.fTrava + 5], [0, 1], { ...clamp, easing: SNAP });
  const respiro = interpolate(frame, [p.fRespiro, p.fRespiro + 10], [1, 0.72], clamp);
  const batida = (i: number) => 0.72 + 0.28 * Math.sin((frame - p.fBaias) * 0.24 + i * 1.6);

  const anel: [number, number][] = [[0, 1], [1, 3], [3, 2], [2, 0]];
  const segLen = anel.map(([a, b]) => Math.hypot(centro[b][0] - centro[a][0], centro[b][1] - centro[a][1]));
  const perim = segLen.reduce((s, v) => s + v, 0);
  const pontoNoAnel = (u: number): [number, number] => {
    let d = ((u % 1) + 1) % 1 * perim;
    for (let k = 0; k < anel.length; k++) {
      if (d <= segLen[k]) {
        const t = segLen[k] === 0 ? 0 : d / segLen[k];
        const [a, b] = anel[k];
        return [
          centro[a][0] + (centro[b][0] - centro[a][0]) * t,
          centro[a][1] + (centro[b][1] - centro[a][1]) * t,
        ];
      }
      d -= segLen[k];
    }
    return centro[0];
  };
  const pAresta = (k: number) =>
    interpolate(frame, [p.fArestas + k * 2, p.fArestas + k * 2 + 8], [0, 1], { ...clamp, easing: OUT });
  const anelVivo = interpolate(frame, [p.fArestas + 6, p.fArestas + 12], [0, 1], clamp);

  const flashOp = (enc.flash + trava.flash * 0.55) * fade;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <g transform={`translate(${caixa[0]} ${caixa[1]})`}>
          <Placa
            id="inm-placa"
            x={p.placaX}
            y={p.placaY}
            w={p.placaW}
            h={p.placaH}
            opacity={p.placaOpacidade * fade}
            feather={p.placaFeather}
          />
          <defs>
            <radialGradient id="inm-wash">
              <stop offset="0%" stopColor={p.corCorpo} stopOpacity={0.34} />
              <stop offset="62%" stopColor={p.corCorpo} stopOpacity={0.15} />
              <stop offset="100%" stopColor={p.corCorpo} stopOpacity={0} />
            </radialGradient>
            <radialGradient id="inm-no">
              <stop offset="0%" stopColor={p.corAgente} stopOpacity={0.42} />
              <stop offset="55%" stopColor={p.corAgente} stopOpacity={0.14} />
              <stop offset="100%" stopColor={p.corAgente} stopOpacity={0} />
            </radialGradient>
            <clipPath id="inm-corpo">
              <rect x={corpo.x} y={corpo.y} width={corpo.w} height={corpo.h} rx={CHASSI.raio} />
            </clipPath>
          </defs>

          <g
            opacity={fade}
            transform={
              `translate(${shakeX} ${shakeY}) translate(${cx} ${cy}) ` +
              `scale(${1 + enc.pulse + trava.pulse}) translate(${-cx} ${-cy})`
            }
          >
            <Chassi
              x={corpo.x} y={corpo.y} w={corpo.w} h={corpo.h}
              baias={[]}
              p={pChassi}
              cor={p.corCorpo}
              stroke={strokeCorpo}
            />

            {tFill > 0.001 && (
              <g clipPath="url(#inm-corpo)">
                <circle cx={cx} cy={cy} r={rFill} fill="url(#inm-wash)" />
              </g>
            )}

            {baias.map((b, i) => {
              const a = acesa(i);
              const respira = 0.42 + 0.16 * Math.sin(frame * 0.16 + i * 1.3);
              return a >= 0.995 ? null : (
                <rect
                  key={`v${i}`}
                  x={b.x} y={b.y} width={b.w} height={b.h} rx={3} fill="none"
                  stroke={p.corCorpo} strokeWidth={2.5} strokeDasharray="9 7"
                  opacity={pChassi * respira * (1 - a)}
                />
              );
            })}

            {nasceOp > 0.001 && (
              <g
                opacity={nasceOp}
                transform={
                  `translate(0 ${blocoDy}) translate(${cx} ${bloco.y + bloco.h}) ` +
                  `scale(${nasceS} ${nasceS * (1 + 0.16 * borr)}) translate(${-cx} ${-(bloco.y + bloco.h)})`
                }
              >
                {[0, 1, 2].map((k) =>
                  borr <= 0.02 ? null : (
                    <g key={`t${k}`} opacity={[0.34, 0.2, 0.1][k] * borr}>
                      <rect
                        x={bloco.x} y={bloco.y - (26 + k * 30) * borr}
                        width={bloco.w} height={bloco.h} rx={4}
                        fill={KIN.bg} fillOpacity={0.55}
                        stroke={p.corCorpo} strokeWidth={2}
                      />
                    </g>
                  ),
                )}
                <rect
                  x={bloco.x} y={bloco.y} width={bloco.w} height={bloco.h} rx={4}
                  fill={KIN.bg} fillOpacity={0.9 * blocoMassa}
                />
                <rect
                  x={bloco.x} y={bloco.y} width={bloco.w} height={bloco.h} rx={4}
                  fill={p.corCorpo} fillOpacity={0.05 + 0.07 * blocoMassa}
                  stroke={p.corCorpo} strokeWidth={2.6} opacity={linhaBloco}
                />
                {ribOp > 0.01 &&
                  Array.from({ length: p.blocoRibs }, (_, k) => {
                    const vao = 12;
                    const lh = (bloco.h - (p.blocoRibs + 1) * vao) / p.blocoRibs;
                    const ly = bloco.y + vao + k * (lh + vao);
                    return (
                      <g key={`r${k}`} opacity={ribOp}>
                        <rect
                          x={bloco.x + 14} y={ly} width={bloco.w - 28} height={lh} rx={3}
                          fill={p.corCorpo} fillOpacity={0.06}
                          stroke={p.corCorpo} strokeWidth={1.8} opacity={0.72}
                        />
                        <Traco
                          x1={bloco.x + 54} y1={ly + lh / 2} x2={bloco.x + bloco.w - 40} y2={ly + lh / 2}
                          w={1.6} cor={p.corCorpo} opacity={0.3}
                        />
                        <circle
                          cx={bloco.x + 36} cy={ly + lh / 2} r={5}
                          fill={p.corAgente}
                          opacity={0.45 + 0.55 * Math.sin(frame * 0.22 + k * 1.9)}
                        />
                      </g>
                    );
                  })}
              </g>
            )}

            {baias.map((b, i) => {
              const a = acesa(i);
              return a <= 0.01 ? null : (
                <g key={`a${i}`} opacity={a}>
                  <rect
                    x={b.x} y={b.y} width={b.w} height={b.h} rx={3}
                    fill={p.corAgente}
                    fillOpacity={(0.1 + 0.06 * travada) * batida(i) * respiro + 0.04}
                    stroke={p.corAgente} strokeWidth={2.4 + 0.8 * travada}
                  />
                  <circle
                    cx={centro[i][0]} cy={centro[i][1]} r={Math.min(b.w, b.h) * 0.46}
                    fill="url(#inm-no)"
                    opacity={(0.5 + 0.5 * batida(i)) * respiro}
                  />
                  <circle
                    cx={centro[i][0]} cy={centro[i][1]} r={15}
                    fill="none" stroke={p.corAgente} strokeWidth={1.8}
                    opacity={0.35 + 0.35 * batida(i)}
                  />
                  <circle
                    cx={centro[i][0]} cy={centro[i][1]} r={7}
                    fill={p.corAgente} opacity={0.55 + 0.45 * batida(i)}
                  />
                </g>
              );
            })}

            {anel.map(([a, b], k) => {
              const q = pAresta(k);
              return q <= 0.01 ? null : (
                <Traco
                  key={`a${k}`}
                  x1={centro[a][0]} y1={centro[a][1]} x2={centro[b][0]} y2={centro[b][1]}
                  p={q} w={2.2} cor={p.corAgente} opacity={0.62} halo
                />
              );
            })}
            {anelVivo > 0.01 &&
              Array.from({ length: p.pulsosNoAnel }, (_, k) => {
                const u = (frame - p.fArestas) * p.velPulsoAnel + k / Math.max(1, p.pulsosNoAnel);
                const [px, py] = pontoNoAnel(u);
                return (
                  <g key={`p${k}`} opacity={anelVivo}>
                    <circle cx={px} cy={py} r={9} fill={p.corAgente} opacity={0.2} />
                    <circle cx={px} cy={py} r={4.4} fill={p.corAgente} />
                  </g>
                );
              })}

            {ledIn > 0.01 && (
              <g opacity={Math.min(1, ledIn)}>
                <circle cx={ledX} cy={ledY} r={13} fill={p.corPosse} opacity={0.18 * ledResp} />
                <circle cx={ledX} cy={ledY} r={6.2} fill={p.corPosse} opacity={0.7 + 0.3 * ledResp} />
                <Traco
                  x1={ledX + 14} y1={ledY} x2={ledX + 14 + p.ledBarraW} y2={ledY}
                  p={Math.min(1, ledIn)} w={3} cor={p.corPosse} opacity={0.55}
                />
              </g>
            )}
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: caixa[0] + cx, top: caixa[1] + cy, width: 0, height: 0 }}>
        <Ricochet
          frame={frame} fps={fps} impactFrame={p.impactFrame}
          colors={[p.corCorpo, p.corAgente]}
          count={p.ricochetN} spread={p.ricochetSpread}
        />
      </div>
      <FlashLocal
        x={caixa[0] + cx} y={caixa[1] + cy} r={p.flashR}
        opacity={flashOp} color={p.corCorpo}
      />
    </AbsoluteFill>
  );
};

export const instalaNaSuaMaquinaDefaults: Props = {
  durF: 150,
  impactFrame: 12,
  transparent: true,
  anchor: "0,0,440,520",
  fadeOutF: 11,
  placaX: -48, placaY: -40, placaW: 452, placaH: 492,
  placaOpacidade: 0.93, placaFeather: 13,
  chassiX: 32, chassiY: 150, chassiW: 306, chassiH: 252,
  padX: CHASSI.padX, padY: 18, gap: CHASSI.gap,
  chassiStroke: 3, fChassi: 0, dChassi: 8,
  fBloco: 2, dQueda: 8, blocoTrajetoPx: 132, blocoRibs: 3, fRibsSaem: 36,
  shakeEncaixe: 2.6, pulseEncaixe: 0.055, flashR: 170,
  ricochetN: 12, ricochetSpread: 120,
  fPreenche: 31, dPreenche: 14, fLed: 34, ledDx: 118, ledBarraW: 70,
  fBaias: 56, staggerBaias: 4, fArestas: 65, fTrava: 83,
  pulseTrava: 0.045, fRespiro: 115, pulsosNoAnel: 2, velPulsoAnel: 0.016,
  corCorpo: CHASSI.cor, corAgente: KIN.cyan, corPosse: KIN.green,
};
