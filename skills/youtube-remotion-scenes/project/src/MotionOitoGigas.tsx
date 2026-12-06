import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const oitoGigasSchema = z.object({ durF: z.number() });
export type OitoGigasProps = z.infer<typeof oitoGigasSchema>;
export const oitoGigasDefaults: OitoGigasProps = { durF: 452 };

const FVPS = 24, F8 = 42, FRAM = 68, F4 = 88, F8B = 152, FRODA = 173, FPESADO = 222, FNAOUSA = 297, FTRANQ = 405;

const X0 = 190, W = 1480, Y = 400, H = 340;
const gbx = (g: number) => X0 + 14 + (g / 8) * (W - 28);
const BY = Y + 40, BH = H - 80;
const BASE = [1.1, 0.9, 1.0, 0.8, 0.9, 0.9, 0.8];
const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const numero: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, lineHeight: 1.15, letterSpacing: -3,
  whiteSpace: "nowrap" };

const Modulo: React.FC<{ x: number; y: number; w: number; h: number; aceso: number; op: number; led: number; cor?: string; transform?: string }> = ({
  x, y, w, h, aceso, op, led, cor: acento = VIDRO.acento, transform,
}) => {
  const cor = interpolateColors(aceso, [0, 1], [VIDRO.tinta, acento]);
  const k = Math.min(1, Math.max(0.3, (w - 16) / 130));
  const rodape = interpolate(w, [100, 130], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform }}>
      <Vidro raio={22} densidade={0.8} style={{ opacity: op, height: h }}>
        <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
          <g transform={`translate(${w / 2} ${h * 0.42}) scale(${k})`} stroke={cor} strokeWidth={5}>
            <rect x={-38} y={-38} width={76} height={76} rx={14} />
            <rect x={-14} y={-14} width={28} height={28} rx={5} fill={cor} fillOpacity={0.25 + 0.6 * aceso} />
            {[-20, 0, 20].map((d) => (
              <path key={d} d={`M ${d} -38 V -54 M ${d} 38 V 54 M -38 ${d} H -54 M 38 ${d} H 54`} />
            ))}
          </g>
          <path d={`M 28 ${h - 34} H ${Math.max(29, w - 64)}`} stroke={VIDRO.apagado} strokeWidth={5} opacity={0.45 * rodape} />
          <circle cx={w - 34} cy={h - 34} r={7} fill={acento} opacity={(0.25 + 0.75 * led) * rodape} />
        </svg>
      </Vidro>
      <div style={{ position: "absolute", inset: 0, borderRadius: 22, pointerEvents: "none", opacity: op * aceso,
        boxShadow: `inset 0 0 0 3px ${acento}, 0 0 34px ${acento}66` }} />
    </div>
  );
};

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const errado = vis(f, F4 - 4, 8) * (1 - vis(f, F8B - 6, 10));
  const cabe = interpolate(f, [F8B - 4, F8B + 12], [0, 1], { ...clamp, easing: PASSEIO });
  const pesado = interpolate(f, [FPESADO - 4, FPESADO + 24], [0, 1], { ...clamp, easing: PASSEIO });
  const solta = interpolate(f, [FNAOUSA - 4, FNAOUSA + 24], [0, 1], { ...clamp, easing: PASSEIO });
  const tranq = vis(f, FTRANQ - 4, 14);
  const pulso = 0.5 + 0.5 * Math.sin(f / 7);

  const osc = BASE.map((_, i) => 0.5 + 0.5 * Math.sin(f / (10 + i * 2.3) + i * 1.9));
  const uso = BASE.map((b, i) => b * ((1 + 0.2 * pesado) * (1 - solta) + (0.6 + 0.4 * osc[i]) * solta));
  const ini = uso.map((_, i) => uso.slice(0, i).reduce((a, b) => a + b, 0));
  const total = ini[6] + uso[6];

  const oito = deslize(f, { entra: F8 - 4, de: "cima", dist: 60 });
  const bis = vis(f, F8B - 4, 6) * (1 - vis(f, F8B + 18, 14));
  const forca8 = 1 - 0.5 * errado;
  const quatro = deslize(f, { entra: F4 - 6, de: "cima", dist: 60 });
  const check = interpolate(f, [FRODA - 4, FRODA + 10], [0, 1], { ...clamp, easing: PASSEIO });
  const dentes = (f * 0.5) % 40;

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="oitogigas" />

      <div style={{ position: "absolute", left: X0, top: Y, width: W, height: H }}>
        <Vidro raio={36} densidade={0.7} brilho={interpolate(f, [0, 34], [0.2, 1], { ...clamp, easing: DESLIZE })} style={{ height: H }} />
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 40 }, (_, k) => {
          const d = Math.min(Math.abs(k - dentes), 40 - Math.abs(k - dentes));
          return <rect key={k} x={X0 + 8 + k * 37} y={Y + H + 10} width={22} height={34} rx={5} fill={d < 3 ? VIDRO.acento : VIDRO.apagado}
                       opacity={d < 3 ? 0.9 - d * 0.2 : 0.3} />;
        })}
        {solta > 0 ? (
          <rect x={gbx(total) + 8} y={BY} width={Math.max(0, gbx(8) - gbx(total) - 16)} height={BH} rx={22} stroke={VIDRO.acento} strokeWidth={3}
                strokeDasharray="10 12" strokeDashoffset={-f * 0.6} fill={VIDRO.acento} fillOpacity={0.05} opacity={0.75 * solta} />
        ) : null}
        <path d={`M ${gbx(8) + 14} ${Y - 46} V ${Y + H + 52}`} stroke={VIDRO.acento} strokeWidth={4}
              opacity={Number(oito.opacity) * forca8} style={{ filter: `drop-shadow(0 0 ${8 + 14 * Math.max(bis, tranq * pulso)}px ${VIDRO.acento})` }} />
        <path d={`M ${gbx(4)} ${Y - 46} V ${Y + H + 52}`} stroke={VIDRO.perigo} strokeWidth={5}
              opacity={Number(quatro.opacity) * (0.18 + 0.82 * errado)} />
        <g transform={`translate(${gbx(8) - 316} 262)`} stroke={VIDRO.acento} strokeWidth={7} opacity={check * (0.6 + 0.4 * Math.max(1 - vis(f, FRODA + 30, 20), tranq))}
           style={{ filter: `drop-shadow(0 0 ${10 + 14 * tranq * pulso}px ${VIDRO.acento})` }}>
          <circle r={44} strokeWidth={5} fill={VIDRO.acento} fillOpacity={0.1} />
          <path d="M -20 2 L -5 17 L 22 -14" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check} />
        </g>
      </svg>

      {BASE.map((_, i) => {
        const d = deslize(f, { entra: F4 - 6 + i * 4, dur: 16, de: "esq", dist: 140 });
        const fora = i >= 4 ? errado : 0;
        const onda = vis(f, F8B - 4 + i * 3, 4) * (1 - vis(f, F8B + 8 + i * 3, 12));
        const emUso = solta * osc[i] * osc[i];
        const aceso = Math.max(fora, onda, emUso);
        return (
          <Modulo key={i} x={gbx(ini[i]) + 5} y={BY} w={(uso[i] / 8) * (W - 28) - 10} h={BH} transform={d.transform}
                  cor={fora > 0 ? VIDRO.perigo : VIDRO.acento} aceso={aceso}
                  op={Number(d.opacity) * (1 - 0.4 * solta * (1 - osc[i]))}
                  led={Math.max(aceso, cabe * (0.5 + 0.5 * Math.sin(f / 4 + i * 1.7)))} />
        );
      })}

      <div style={{ position: "absolute", left: X0, top: 226, display: "flex", alignItems: "center", gap: 26,
        ...deslize(f, { entra: FVPS - 4, de: "esq", dist: 60 }) }}>
        <svg viewBox="-80 -44 160 88" width={160} height={88} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g stroke={VIDRO.tinta} strokeWidth={4}>
            <rect x={-76} y={-40} width={152} height={80} rx={12} />
            {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-64 + i * 18.6} y={-28} width={13} height={30} rx={3} />)}
            <path d="M -64 14 H 64" strokeWidth={2.5} />
            {[0, 1, 2].map((k) => <circle key={k} cx={-58 + k * 13} cy={27} r={3.5} fill={VIDRO.acento} stroke="none" opacity={0.4 + 0.6 * Math.max(0, Math.sin(f / 5 + k * 2.1))} />)}
          </g>
        </svg>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: 1, color: VIDRO.tinta, textShadow: "0 4px 18px #000C" }}>VPS</div>
      </div>

      <div style={{ ...numero, left: gbx(4) - 300, width: 600, top: 198, textAlign: "center", fontSize: 110, color: VIDRO.perigo,
        textShadow: `0 0 ${26 * errado}px ${VIDRO.perigo}88, 0 4px 18px #000C`,
        opacity: Number(quatro.opacity) * (0.35 + 0.65 * errado), transform: quatro.transform }}>
        4 GB
      </div>
      <div style={{ ...numero, left: gbx(8) + 60 - 600, width: 600, top: 186, textAlign: "right", fontSize: 130, color: VIDRO.acento,
        textShadow: `0 0 ${28 + 40 * Math.max(bis, tranq * pulso)}px ${VIDRO.acento}88, 0 4px 18px #000C`,
        opacity: Number(oito.opacity) * forca8, transform: `${oito.transform} scale(${1 + 0.05 * bis})`, transformOrigin: "right center" }}>
        8 GB
      </div>
      <div style={{ ...numero, left: X0 + 4, top: Y + H + 66, fontSize: 52, letterSpacing: 6, color: VIDRO.tinta, textShadow: "0 4px 18px #000C",
        ...deslize(f, { entra: FRAM - 4, de: "baixo", dist: 40 }) }}>
        RAM
      </div>
    </AbsoluteFill>
  );
};

export const MotionOitoGigas: React.FC<OitoGigasProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);
