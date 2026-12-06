import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const portaDeEntradaDoLoginSchema = z.object({ durF: z.number() });
export type PortaDeEntradaDoLoginProps = z.infer<typeof portaDeEntradaDoLoginSchema>;
export const portaDeEntradaDoLoginDefaults: PortaDeEntradaDoLoginProps = { durF: 445 };

const F_AUTH = 56;
const F_PORTA = 104;
const F_LOGIN = 133;
const F_FORMA = 202;
const F_ARQ = 252;
const F_ERRADO = 387;
const F_RUIM = 410;

const CHAO = 900;
const PX = 640, PW = 640;
const TH = 240, AH = 110, GAP = 10, N = 4;
const topo = (k: number) => (k === 0 ? CHAO - TH : CHAO - TH - k * (AH + GAP));
const alt = (k: number) => (k === 0 ? TH : AH);
const DX = 870, DW = 180, DY = 700;
const KX = 1370, KY = 610, KW = 390, KH = 230;
const PILARES = [780, 960, 1140];
const SOLTOS: [number, number, number, number][] = [
  [780, 640, 780, 560], [770, 500, 796, 440], [782, 300, 792, 240],
  [960, 650, 960, 596], [948, 470, 974, 398],
  [1140, 620, 1140, 540], [1152, 380, 1128, 318],
];
const RACHAS = [
  "M 930 700 L 915 650 L 940 600 L 900 540 L 925 480 L 880 410 L 905 340 L 870 260 L 890 185",
  "M 990 700 L 1010 640 L 985 580 L 1030 520 L 1010 450 L 1060 380 L 1040 300 L 1075 230",
  "M 900 540 L 840 500 L 800 430 L 760 400",
  "M 1030 520 L 1090 470 L 1120 400 L 1170 370",
];
const ESCORREGA = [[0, 0, 0], [16, 3, 1.2], [-28, 7, -2.3], [44, 12, 3.4], [-20, 18, -1.8]];

const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 56, letterSpacing: -1.5,
  whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };
const sobe = (f: number, at: number, d = 16) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const Conteudo: React.FC<PortaDeEntradaDoLoginProps> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);

  const acesa = sobe(f, F_PORTA - 4, 18);
  const xray = sobe(f, F_FORMA - 4, 22);
  const soltos = sobe(f, F_ARQ - 4, 20);
  const err = interpolate(f, [F_ERRADO - 4, F_ERRADO + 14], [0, 1], clamp);
  const racha = interpolate(f, [F_ERRADO - 4, F_ERRADO + 26], [0, 1], { ...clamp, easing: PASSEIO });
  const cai = interpolate(f, [F_RUIM, F_RUIM + 26], [0, 1], { ...clamp, easing: PASSEIO });
  const xis = sobe(f, F_RUIM + 4, 12);
  const cor = interpolateColors(err, [0, 1], [VIDRO.acento, VIDRO.perigo]);
  const forcaPorta = (1 - 0.45 * xray) + 0.45 * err;

  const cartao = deslize(f, { entra: F_AUTH - 4, de: "dir", dist: 150 });
  const fio = interpolate(f, [F_AUTH + 6, F_AUTH + 30], [0, 1], { ...clamp, easing: PASSEIO });
  const digita = (i: number, k: number) => sobe(f, F_LOGIN - 2 + i * 14 + k * 3, 8);

  const tFila = Math.min(f, F_RUIM + 8) - F_PORTA;
  const fila = sobe(f, F_PORTA - 4, 14);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="portalogin" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <path d={`M 100 ${CHAO} H 1820`} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.8} />
        <circle cx={100 + ((f * 6) % 1720)} cy={CHAO} r={5} fill={VIDRO.tinta} opacity={0.7} />
      </svg>

      {Array.from({ length: N + 1 }, (_, k) => {
        const [dx, dy, g] = ESCORREGA[k];
        const y = topo(k), h = alt(k);
        return (
          <div key={k} style={{ position: "absolute", left: PX, top: y, width: PW, height: h, transformOrigin: "50% 100%",
            transform: `translate(${dx * cai}px, ${dy * cai}px) rotate(${g * cai}deg)` }}>
            <Vidro raio={14} densidade={0.7} brilho={interpolate(f - k * 4, [0, 30], [0.1, 1], clamp)} style={{ height: h, opacity: 1 - 0.3 * xray }}>
              <svg viewBox={`0 0 ${PW} ${h}`} width={PW} height={h} fill="none" style={{ display: "block" }}>
                {k === 0
                  ? [44, 446].map((x) => <rect key={x} x={x} y={70} width={150} height={120} rx={8} stroke={VIDRO.tinta} strokeWidth={2.5} opacity={0.45} />)
                  : Array.from({ length: 7 }, (_, i) => {
                      const viva = 0.5 + 0.5 * Math.sin(f / 14 + i * 2.1 + k * 1.3);
                      return <rect key={i} x={40 + i * 82} y={32} width={50} height={46} rx={6} stroke={VIDRO.tinta} strokeWidth={2.5}
                                   opacity={0.5} fill={VIDRO.tinta} fillOpacity={(0.04 + 0.2 * viva * ((i + k) % 3 === 0 ? 1 : 0.15)) * (1 - 0.8 * xray)} />;
                    })}
              </svg>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 14 }}>
              <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
                   style={{ position: "absolute", left: -PX, top: -y }}>
                <g stroke={VIDRO.apagado} opacity={xray * 0.8}>
                  {PILARES.map((x) => (
                    <path key={x} d={`M 960 ${DY} L ${x} 652 V 182`} strokeWidth={3} strokeDasharray="14 13" strokeDashoffset={-f * 0.4} opacity={0.55} />
                  ))}
                  {SOLTOS.map(([x1, y1, x2, y2], i) => {
                    const a = interpolate(soltos, [i * 0.08, i * 0.08 + 0.5], [0, 1], clamp);
                    const bamba = Math.sin(f / 11 + i) * 3;
                    return (
                      <g key={i} opacity={a}>
                        <path d={`M ${x1} ${y1} L ${x2 + bamba} ${y2}`} strokeWidth={7} />
                        <circle cx={x2 + bamba} cy={y2} r={7} strokeWidth={3} fill={VIDRO.bg} />
                      </g>
                    );
                  })}
                </g>
                {racha > 0 ? (
                  <g stroke={VIDRO.perigo} strokeWidth={5} style={{ filter: `drop-shadow(0 0 8px ${VIDRO.perigo})` }}>
                    {RACHAS.map((d, i) => (
                      <path key={i} d={d} pathLength={1} strokeDasharray="1 1"
                            strokeDashoffset={1 - interpolate(racha, i < 2 ? [0, 0.85] : [0.4, 1], [0, 1], clamp)} />
                    ))}
                  </g>
                ) : null}
              </svg>
            </div>
            <div style={{ position: "absolute", inset: 0, borderRadius: 14, pointerEvents: "none", opacity: err * 0.9,
              boxShadow: `inset 0 0 0 3px ${VIDRO.perigo}, 0 0 ${24 + 14 * pulso}px ${VIDRO.perigo}66` }} />
          </div>
        );
      })}

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
        <g opacity={forcaPorta} style={{ filter: `drop-shadow(0 0 ${(10 + 22 * pulso) * acesa}px ${cor})` }}>
          <path d={`M ${DX} ${CHAO} V ${DY + 26} a 26 26 0 0 1 26 -26 H ${DX + DW - 26} a 26 26 0 0 1 26 26 V ${CHAO}`}
                fill={acesa > 0 ? cor : VIDRO.tinta} fillOpacity={0.05 + acesa * (0.2 + 0.12 * pulso) + 0.15 * err}
                stroke={acesa > 0 ? cor : VIDRO.apagado} strokeWidth={5} />
          <path d={`M ${DX + DW / 2} ${DY + 8} V ${CHAO}`} stroke={acesa > 0 ? cor : VIDRO.apagado} strokeWidth={3} opacity={0.7} />
          <circle cx={DX + DW / 2 - 16} cy={810} r={5} fill={acesa > 0 ? cor : VIDRO.apagado} />
          <circle cx={DX + DW / 2 + 16} cy={810} r={5} fill={acesa > 0 ? cor : VIDRO.apagado} />
        </g>

        <g opacity={(1 - 0.45 * xray) + 0.45 * err}>
          <path d={`M ${KX} ${KY + KH / 2} C 1240 ${KY + KH / 2}, 1190 800, ${DX + DW + 6} 800`} stroke={cor} strokeWidth={3}
                pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fio} />
          {fio >= 1 && cai <= 0 ? (() => {
            const t = (f * 0.02) % 1, u = 1 - t;
            const x = u * u * u * KX + 3 * u * u * t * 1240 + 3 * u * t * t * 1190 + t * t * t * (DX + DW + 6);
            const y = u * u * u * (KY + KH / 2) + 3 * u * u * t * (KY + KH / 2) + 3 * u * t * t * 800 + t * t * t * 800;
            return <circle cx={x} cy={y} r={6} fill={VIDRO.tinta} opacity={Math.sin(t * Math.PI)} />;
          })() : null}
        </g>

        {Array.from({ length: 7 }, (_, i) => {
          const t = (((tFila * 0.0042 + i / 7) % 1) + 1) % 1;
          const x = 150 + t * 800;
          const op = fila * Math.min(1, t * 14, (1 - t) * 11) * (1 - 0.3 * cai);
          const passo = cai > 0 ? 0 : Math.sin(f / 4 + i * 2) * 2.5;
          return (
            <g key={i} transform={`translate(${x} ${CHAO - 4 + passo})`} opacity={op} stroke={VIDRO.tinta} strokeWidth={3.5}>
              <circle cx={0} cy={-62} r={14} fill={VIDRO.bg} />
              <path d="M -22 0 V -22 a 22 22 0 0 1 44 0 V 0" fill={VIDRO.bg} />
            </g>
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: KX, top: KY, width: KW, height: KH, transform: cartao.transform }}>
        <Vidro raio={26} densidade={0.78} brilho={interpolate(f - F_AUTH, [0, 28], [0.1, 1], clamp)}
               style={{ height: KH, opacity: Number(cartao.opacity) * ((1 - 0.4 * xray) + 0.4 * err) }}>
          <svg viewBox={`0 0 ${KW} ${KH}`} width={KW} height={KH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <g stroke={cor} strokeWidth={5}>
              <path d="M 52 108 V 84 a 26 26 0 0 1 52 0 V 108" />
              <rect x={36} y={108} width={84} height={70} rx={12} fill={cor} fillOpacity={0.16} />
              <path d="M 78 134 V 152" />
            </g>
            {[0, 1].map((i) => (
              <g key={i}>
                <rect x={150} y={52 + i * 76} width={204} height={54} rx={12} stroke={VIDRO.tinta} strokeWidth={2.5} opacity={0.6} />
                {[0, 1, 2, 3, 4].map((k) => (
                  <circle key={k} cx={176 + k * 28} cy={79 + i * 76} r={6} fill={i === 0 ? VIDRO.tinta : cor} opacity={digita(i, k)} />
                ))}
              </g>
            ))}
            {xis > 0 ? (
              <g stroke={VIDRO.perigo} strokeWidth={9} opacity={xis} transform={`translate(78 132) scale(${0.7 + 0.3 * xis})`}>
                <circle r={58} fill="rgba(9,15,20,0.9)" strokeWidth={5} />
                <path d="M -26 -26 L 26 26 M 26 -26 L -26 26" />
              </g>
            ) : null}
          </svg>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 26, pointerEvents: "none",
          opacity: Number(cartao.opacity) * Math.max(interpolate(f - F_AUTH, [0, 12, 60], [0, 1, 0.35], clamp) * (1 - xray), err),
          boxShadow: `inset 0 0 0 3px ${cor}, 0 0 30px ${cor}77` }} />
      </div>

      <div style={{ ...rotulo, left: KX, top: KY - 96, color: VIDRO.acento, textShadow: `0 0 26px ${VIDRO.acento}66, 0 4px 18px #000C`,
        ...deslize(f, { entra: F_AUTH, sai: F_LOGIN - 8, de: "dir", dist: 60 }) }}>autenticação</div>
      {(() => {
        const d = deslize(f, { entra: F_LOGIN, de: "dir", dist: 60 });
        return <div style={{ ...rotulo, left: KX, top: KY - 96, color: interpolateColors(xray, [0, 1], [VIDRO.acento, VIDRO.tinta]),
          transform: d.transform, opacity: Number(d.opacity) * (1 - 0.45 * xray) }}>login</div>;
      })()}
      {(() => {
        const d = deslize(f, { entra: F_ARQ, de: "esq", dist: 60 });
        return <div style={{ ...rotulo, left: 150, width: 440, textAlign: "right", top: 380, color: VIDRO.tinta,
          transform: d.transform, opacity: Number(d.opacity) * (1 - 0.45 * err) }}>arquitetura</div>;
      })()}
    </AbsoluteFill>
  );
};

export const MotionPortaDeEntradaDoLogin: React.FC<PortaDeEntradaDoLoginProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;
