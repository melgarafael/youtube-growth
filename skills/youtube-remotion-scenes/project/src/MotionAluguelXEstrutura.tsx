import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const aluguelXEstruturaSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
export type AluguelXEstruturaProps = z.infer<typeof aluguelXEstruturaSchema>;
export const aluguelXEstruturaDefaults: AluguelXEstruturaProps = { durF: 290, transparent: true };

const F_CUSTO = 12;
const F_FERRAMENTA = 41;
const F_ZERO = 56;
const F_CUSTO2 = 79;
const F_ESTRUTURA = 110;
const F_RODAR = 138;
const F_BAIXINHO = 164;
const F_BARATINHO = 182;
const F_SISTEMA = 219;
const F_TERIA = 240;
const F_ASSINAR = 260;

const CX = 60, CY = 125, CW = 540, CH = 830;
const TX = 36, TW = CW - 72;
const N = 12, PASSO = TW / N, BW = PASSO * 0.68;
const bx = (i: number) => TX + i * PASSO + (PASSO - BW) / 2;
const R1 = { top: 100, base: 236 }, R2 = { top: 282, base: 444 }, R3 = { top: 490, base: 796 };
const A = VIDRO.acento, T = VIDRO.tinta, G = VIDRO.apagado, P = VIDRO.perigo;

const Conteudo: React.FC<AluguelXEstruturaProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const on = (at: number, d = 14) => interpolate(f, [at, at + d], [0, 1], { ...clamp, easing: DESLIZE });
  const cartao = deslize(f, { entra: 0, sai: durF - 11, dur: 16, durSai: 7, de: "baixo", dist: 120 });
  const brilho = interpolate(f, [2, 30], [0, 1], { ...clamp, easing: DESLIZE });
  const rot = (at: number) => deslize(f, { entra: at - 2, dur: 14, de: "esq", dist: 28 });

  const zero = on(F_ZERO, 12);
  const baixo = on(F_BAIXINHO, 10);
  const barato = on(F_BARATINHO, 10);
  const vermelho = on(F_TERIA - 2, 8);
  const r3 = on(F_SISTEMA - 4, 14);
  const pico = on(F_ASSINAR, 6) * (1 - on(F_ASSINAR + 8, 14) * 0.6);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: CX, top: CY, width: CW, height: CH, transform: cartao.transform }}>
        <Vidro brilho={brilho} raio={34} style={{ width: CW, height: CH, opacity: Number(cartao.opacity) }}>
          <div style={{ position: "absolute", left: 36, top: 34, ...rot(F_CUSTO) }}><Rotulo corpo={26}>custo</Rotulo></div>

          <svg width={CW} height={CH} viewBox={`0 0 ${CW} ${CH}`} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            {[R1.base + 22, R2.base + 22].map((y, k) => (
              <path key={k} d={`M${TX} ${y}H${TX + TW}`} stroke={T} strokeWidth={1.5} opacity={0.12 * on(k ? F_SISTEMA : F_CUSTO2, 10)} />
            ))}

            <path d={`M${TX} ${R1.base}H${TX + TW * on(F_FERRAMENTA, 18)}`} stroke={zero > 0 ? A : G} strokeWidth={3} />
            {Array.from({ length: N }, (_, i) => (
              <circle key={i} cx={bx(i) + BW / 2} cy={R1.base} r={5} fill={A} opacity={on(F_ZERO + i, 6)} />
            ))}

            <path d={`M${TX} ${R2.base}H${TX + TW * on(F_ESTRUTURA, 18)}`} stroke={G} strokeWidth={3} />
            {Array.from({ length: N }, (_, i) => {
              const e = on(F_RODAR + i * 1.5, 10);
              const h = 34 * e;
              return (
                <rect key={i} x={bx(i)} y={R2.base - 4 - h} width={BW} height={h} rx={5}
                  fill={A} fillOpacity={0.35 + 0.5 * barato} style={{ filter: `drop-shadow(0 0 ${12 * barato}px ${A})` }} />
              );
            })}
            <path d={`M${TX} ${R2.base - 50}H${TX + TW * baixo}`} stroke={A} strokeWidth={2.5} strokeDasharray="10 10"
              strokeDashoffset={-f * 0.6} opacity={0.8 * baixo} />

            <path d={`M${TX} ${R3.base}H${TX + TW * r3}`} stroke={interpolateColors(vermelho, [0, 1], [G, P])} strokeWidth={3} />
            {Array.from({ length: N }, (_, i) => {
              const e = interpolate(f, [F_TERIA + i * 2, F_TERIA + 10 + i * 2], [0, 1], { ...clamp, easing: PASSEIO });
              const h = (34 + i * 22) * e;
              return (
                <rect key={i} x={bx(i)} y={R3.base - 4 - h} width={BW} height={h} rx={5} fill={P} fillOpacity={0.85}
                  style={{ filter: `drop-shadow(0 0 ${10 + 18 * pico}px ${P}88)` }} />
              );
            })}
            {(() => {
              const s = on(F_TERIA + 30, 6);
              const x = bx(N - 1) + BW / 2, y = R3.base - 4 - (34 + 11 * 22) - 16;
              return <path d={`M${x} ${y}V${y - 34 * s}M${x - 14} ${y - 20 * s}L${x} ${y - 34 * s}L${x + 14} ${y - 20 * s}`}
                stroke={P} strokeWidth={5} strokeLinejoin="round" opacity={s} />;
            })()}
          </svg>

          <div style={{ position: "absolute", left: 36, top: R1.top - 4, fontFamily: SANS, fontWeight: 700, fontSize: 40, color: T, ...rot(F_FERRAMENTA) }}>
            ferramenta
          </div>
          <div style={{ position: "absolute", right: 36, top: R1.top - 26, fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: -2,
            color: A, textShadow: `0 0 ${36 * zero}px ${A}88`, ...deslize(f, { entra: F_ZERO - 2, dur: 14, de: "cima", dist: 30 }) }}>
            R$ 0
          </div>
          <div style={{ position: "absolute", left: 36, top: R2.top, display: "flex", alignItems: "center", gap: 16, ...rot(F_ESTRUTURA) }}>
            <svg width={52} height={34} viewBox="-26 -17 52 34" fill="none">
              <rect x={-24} y={-15} width={48} height={30} rx={6} stroke={T} strokeWidth={3} />
              {[0, 1, 2].map((k) => <circle key={k} cx={-13 + k * 9} cy={0} r={3} fill={A} opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 6 + k))} />)}
              <path d="M8 0H16" stroke={T} strokeWidth={3} strokeLinecap="round" />
            </svg>
            <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: T }}>estrutura</span>
          </div>
          <div style={{ position: "absolute", left: 36, top: R3.top, fontFamily: SANS, fontWeight: 700, fontSize: 40,
            color: interpolateColors(vermelho, [0, 1], [T, P]), ...rot(F_SISTEMA) }}>
            sistema
          </div>
        </Vidro>
      </div>
    </AbsoluteFill>
  );
};

export const MotionAluguelXEstrutura: React.FC<AluguelXEstruturaProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);
