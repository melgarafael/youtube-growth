import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const seteNaVpsSchema = z.object({ durF: z.number() });
export type SeteNaVpsProps = z.infer<typeof seteNaVpsSchema>;
export const seteNaVpsDefaults: SeteNaVpsProps = { durF: 178 };

const F7 = 32, FIA = 51, F7B = 96, FFERR = 103, FRODAR = 140, FVPS = 156;

const L = 160, T = 400, W = 1600, H = 500;
const MW = 188, MH = 250, GAP = 28, MX0 = L + 58, MY = T + 56;
const mx = (i: number) => MX0 + i * (MW + GAP);
const BUS = T + 352;
const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);

const Modulo: React.FC<{ x: number; y: number; w: number; h: number; aceso: number; op: number; led: number; transform?: string }> = ({
  x, y, w, h, aceso, op, led, transform,
}) => {
  const cor = interpolateColors(aceso, [0, 1], [VIDRO.tinta, VIDRO.acento]);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform }}>
      <Vidro raio={22} densidade={0.8} style={{ opacity: op, height: h }}>
        <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
          <g transform={`translate(${w / 2} ${h * 0.42})`} stroke={cor} strokeWidth={5}>
            <rect x={-38} y={-38} width={76} height={76} rx={14} />
            <rect x={-14} y={-14} width={28} height={28} rx={5} fill={cor} fillOpacity={0.25 + 0.6 * aceso} />
            {[-20, 0, 20].map((d) => (
              <path key={d} d={`M ${d} -38 V -54 M ${d} 38 V 54 M -38 ${d} H -54 M 38 ${d} H 54`} />
            ))}
          </g>
          <path d={`M 28 ${h - 34} H ${w - 64}`} stroke={VIDRO.apagado} strokeWidth={5} opacity={0.45} />
          <circle cx={w - 34} cy={h - 34} r={7} fill={VIDRO.acento} opacity={0.25 + 0.75 * led} />
        </svg>
      </Vidro>
      <div style={{ position: "absolute", inset: 0, borderRadius: 22, pointerEvents: "none", opacity: op * aceso,
        boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 34px ${VIDRO.acento}66` }} />
    </div>
  );
};

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const roda = vis(f, FRODAR - 4, 12);
  const acende = interpolate(f, [FVPS - 4, FVPS + 12], [0, 1], { ...clamp, easing: PASSEIO });
  const pulso = 0.5 + 0.5 * Math.sin(f / 7);
  const corLaje = interpolateColors(acende, [0, 1], [VIDRO.apagado, VIDRO.acento]);

  const sete = deslize(f, { entra: F7 - 4, de: "cima", dist: 70 });
  const bis = vis(f, F7B - 4, 6) * (1 - vis(f, F7B + 16, 14));
  const seteForca = 1 - 0.45 * vis(f, FIA + 6, 12) + 0.45 * bis;

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="setenavps" />

      <div style={{ position: "absolute", left: L, top: T, width: W, height: H }}>
        <Vidro raio={36} densidade={0.7} brilho={interpolate(f, [0, 30], [0.25, 1], { ...clamp, easing: DESLIZE })} style={{ height: H }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 36, pointerEvents: "none", opacity: acende,
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${70 + 30 * pulso}px ${VIDRO.acento}77` }} />
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={mx(i)} y={MY} width={MW} height={MH} rx={22} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="10 12"
                opacity={(0.3 + 0.25 * vis(f, i * 2, 12)) * (1 - vis(f, FIA + i * 6, 8))} />
        ))}
        <path d={`M ${MX0} ${BUS} H ${L + W - 58} ${Array.from({ length: 7 }, (_, i) => `M ${mx(i) + MW / 2} ${MY + MH + 6} V ${BUS}`).join(" ")}`}
              stroke={VIDRO.apagado} strokeWidth={3} opacity={0.4} />
        <path d={`M ${MX0} ${BUS} H ${L + W - 58} ${Array.from({ length: 7 }, (_, i) => `M ${mx(i) + MW / 2} ${MY + MH + 6} V ${BUS}`).join(" ")}`}
              stroke={VIDRO.acento} strokeWidth={3} opacity={Math.max(0.75 * roda, acende)} />
        {[0, 1, 2, 3].map((k) => {
          const t = (f * 0.012 + k / 4) % 1;
          return <circle key={k} cx={MX0 + t * (W - 116)} cy={BUS} r={7} fill={VIDRO.acento} opacity={(0.4 + 0.6 * roda) * Math.sin(t * Math.PI)} />;
        })}
        {roda > 0 ? Array.from({ length: 7 }, (_, i) => {
          const t = (f * 0.06 + i * 0.37) % 1;
          return <circle key={i} cx={mx(i) + MW / 2} cy={BUS - t * (BUS - MY - MH - 6)} r={6} fill={VIDRO.acento} opacity={roda * Math.sin(t * Math.PI)} />;
        }) : null}
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={L + 76 + k * 36} cy={T + 428} r={9} fill={VIDRO.acento}
                  opacity={0.3 + 0.7 * Math.max(0, Math.sin(f / (5 + 3 * roda) + k * 2.1)) * (0.5 + 0.5 * roda)} />
        ))}
        {Array.from({ length: 40 }, (_, k) => (
          <path key={k} d={`M ${L + 230 + k * 22} ${T + 408} V ${T + 448}`} stroke={corLaje} strokeWidth={3} opacity={0.35 + 0.3 * acende} />
        ))}
      </svg>

      {Array.from({ length: 7 }, (_, i) => {
        const e = FIA - 4 + i * 6;
        const d = deslize(f, { entra: e, dur: 16, de: "cima", dist: 200 });
        const chegou = vis(f, e, 4) * (1 - vis(f, e + 8, 10));
        const onda = vis(f, FFERR - 4 + i * 4, 4) * (1 - vis(f, FFERR + 6 + i * 4, 10));
        const aceso = Math.max(chegou, onda);
        return (
          <Modulo key={i} x={mx(i)} y={MY} w={MW} h={MH} transform={d.transform} aceso={aceso}
                  op={Number(d.opacity) * (0.55 + 0.45 * Math.max(aceso, roda))}
                  led={Math.max(aceso, roda * (0.5 + 0.5 * Math.sin(f / 4 + i * 1.7)))} />
        );
      })}

      <div style={{ position: "absolute", left: 660, width: 600, top: 120, textAlign: "center", fontFamily: SANS, fontWeight: 800,
        fontSize: 140, lineHeight: 1.6, letterSpacing: -4, color: VIDRO.acento,
        textShadow: `0 0 ${30 + 50 * bis}px ${VIDRO.acento}88, 0 4px 18px #000C`,
        opacity: Number(sete.opacity) * seteForca, transform: `${sete.transform} scale(${1 + 0.06 * bis})` }}>
        7
      </div>

      <div style={{ position: "absolute", left: L + W - 58 - 300, width: 300, top: T + 384, textAlign: "right", fontFamily: SANS, fontWeight: 800,
        fontSize: 76, lineHeight: 1.15, letterSpacing: 2, color: VIDRO.acento, textShadow: `0 0 ${24 * acende}px ${VIDRO.acento}88, 0 4px 18px #000C`,
        ...deslize(f, { entra: FVPS - 4, de: "dir", dist: 60 }) }}>
        VPS
      </div>
    </AbsoluteFill>
  );
};

export const MotionSeteNaVps: React.FC<SeteNaVpsProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);
