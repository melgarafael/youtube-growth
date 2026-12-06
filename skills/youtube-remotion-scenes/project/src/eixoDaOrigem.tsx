import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, clamp, useImpact } from "./fx";

export const EIXO = {
  y: 150, x0: 1400, x1: 1880, sw: 2, cor: KIN.gold,
  sulco: { h: 8, n: 12 },
  marca: { i: 3, h: 18 },
  ponto: { r: 5, cor: KIN.cyan },
  dobraX: 1560, dobraRaio: 12,
} as const;

export const ROTA = { y: 78, xEntra: 1904 } as const;

export const sulcoX = (i: number, n: number = EIXO.sulco.n) =>
  EIXO.x0 + (i * (EIXO.x1 - EIXO.x0)) / (n - 1);

export const Eixo: React.FC<{
  p: number;
  cresce?: "esq" | "dir";
  x0?: number; x1?: number; y?: number;
  n?: number;
  marcaI?: number; marcaX?: number; pMarca?: number; marcaH?: number;
  pulso?: number;
  sulcoH?: number; sw?: number; cor?: string;
  esmaece?: number; esmaeceAte?: number;
  casing?: number; casingOp?: number;
  opacity?: number; filtro?: string;
}> = ({
  p, cresce = "esq", x0 = EIXO.x0, x1 = EIXO.x1, y = EIXO.y, n = EIXO.sulco.n,
  marcaI = -1, marcaX, pMarca = 0, marcaH = EIXO.marca.h, pulso = 0,
  sulcoH = EIXO.sulco.h, sw = EIXO.sw, cor = EIXO.cor,
  esmaece = 0, esmaeceAte = 0, casing = 0, casingOp = 0.86, opacity = 1, filtro,
}) => {
  if (opacity <= 0.004) return null;
  const pc = Math.max(0, Math.min(1, p));
  const frente = cresce === "esq" ? x1 - pc * (x1 - x0) : x0 + pc * (x1 - x0);
  const a = cresce === "esq" ? frente : x0;
  const b = cresce === "esq" ? x1 : frente;
  const visivel = (x: number) => x >= a - 0.6 && x <= b + 0.6;

  const xEsm = x0 + Math.max(0, Math.min(1, esmaeceAte)) * (x1 - x0);
  const temEsm = esmaece > 0.004 && xEsm > a + 0.6;

  const mx = marcaX ?? (marcaI >= 0 ? sulcoX(marcaI, n) : NaN);
  const temMarca = Number.isFinite(mx) && visivel(mx);
  const gm = interpolate(pMarca, [0, 1], [0, 1], clamp);
  const hM = sulcoH + (marcaH - sulcoH) * gm * (1 + pulso * 0.18);
  const swM = sw + (3 - sw) * gm;

  const casingEls = casing > 0.05 && b - a > 0.6 ? (
    <g opacity={casingOp} stroke={KIN.bg} strokeLinecap="round" fill="none">
      <line x1={a} y1={y} x2={b} y2={y} strokeWidth={sw + casing} />
      {Array.from({ length: Math.max(0, n) }, (_, i) => {
        const sx = sulcoX(i, n);
        return visivel(sx) ? (
          <line key={i} x1={sx} y1={y - sulcoH} x2={sx} y2={y} strokeWidth={sw * 0.95 + casing} />
        ) : null;
      })}
      {temMarca ? (
        <line x1={mx} y1={y - hM} x2={mx} y2={y + hM * 0.3} strokeWidth={swM + casing} />
      ) : null}
    </g>
  ) : null;

  return (
    <g opacity={opacity} filter={filtro}>
      {casingEls}
      {b - a > 0.6 ? (
        temEsm ? (
          <>
            <line x1={a} y1={y} x2={Math.min(b, xEsm)} y2={y} stroke={cor} strokeWidth={sw}
              strokeLinecap="round" opacity={1 - esmaece * 0.30} />
            <line x1={Math.min(b, xEsm)} y1={y} x2={b} y2={y} stroke={cor} strokeWidth={sw}
              strokeLinecap="round" />
          </>
        ) : (
          <line x1={a} y1={y} x2={b} y2={y} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
        )
      ) : null}
      {Array.from({ length: Math.max(0, n) }, (_, i) => {
        const sx = sulcoX(i, n);
        if (!visivel(sx)) return null;
        if (temMarca && Math.abs(sx - mx) < 0.6) return null;
        const esm = temEsm && sx <= xEsm ? 1 - esmaece * 0.30 : 1;
        return (
          <line key={i} x1={sx} y1={y - sulcoH} x2={sx} y2={y} stroke={cor}
            strokeWidth={sw * 0.95} strokeLinecap="round" opacity={0.78 * esm} />
        );
      })}
      {temMarca ? (
        <line x1={mx} y1={y - hM} x2={mx} y2={y + hM * 0.3} stroke={cor} strokeWidth={swM}
          strokeLinecap="round" />
      ) : null}
    </g>
  );
};

export const Ponto: React.FC<{
  x?: number; y?: number; p: number; pulso?: number; r?: number; cor?: string;
  halo?: boolean; opacity?: number;
}> = ({
  x = EIXO.dobraX, y = EIXO.y, p, pulso = 0, r = EIXO.ponto.r, cor = EIXO.ponto.cor,
  halo = true, opacity = 1,
}) => {
  const g = Math.max(0, Math.min(1, p));
  const op = opacity * g;
  if (op <= 0.004) return null;
  const s = interpolate(g, [0, 1], [0.55, 1], clamp) * (1 + pulso * 0.28);
  return (
    <g opacity={op}>
      {halo ? (
        <circle cx={x} cy={y} r={r * s * (2.8 + pulso * 1.5)} fill={cor}
          opacity={0.16 + pulso * 0.12} />
      ) : null}
      <circle cx={x} cy={y} r={r * s * 1.75} fill={cor} opacity={0.3} />
      <circle cx={x} cy={y} r={r * s} fill={cor} />
    </g>
  );
};

export const Rota: React.FC<{
  p: number; dobra?: number;
  y?: number; xEntra?: number; xDobra?: number; descida?: number;
  fantasma?: number; xFantasma?: number;
  seta?: boolean; borrao?: number; sw?: number; cor?: string;
  casing?: number; casingOp?: number; opacity?: number; uid?: string;
}> = ({
  p, dobra = 0, y = ROTA.y, xEntra = ROTA.xEntra, xDobra = EIXO.dobraX,
  descida = EIXO.y - ROTA.y, fantasma = 0, xFantasma = 1396,
  seta = true, borrao = 0, sw = 3, cor = EIXO.cor,
  casing = 0, casingOp = 0.86, opacity = 1, uid = "eo",
}) => {
  if (opacity <= 0.004) return null;
  const g = Math.max(0, Math.min(1, p));
  const d = Math.max(0, Math.min(1, dobra));
  const xTip = xEntra + g * (xDobra - xEntra);
  const r = EIXO.dobraRaio;
  const yFim = y + r + d * (descida - r);
  const path = d <= 0.001
    ? `M ${xEntra} ${y} L ${xTip} ${y}`
    : `M ${xEntra} ${y} L ${xDobra + r} ${y} A ${r} ${r} 0 0 0 ${xDobra} ${y + r} L ${xDobra} ${yFim}`;
  const fid = `rota-blur-${uid}`;
  return (
    <g opacity={opacity}>
      <defs>
        <filter id={fid} x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation={`${Math.max(0.001, borrao)} 0`} />
        </filter>
      </defs>
      {casing > 0.05 ? (
        <g opacity={casingOp} stroke={KIN.bg} strokeLinecap="round" strokeLinejoin="round" fill="none">
          {fantasma > 0.004 ? (
            <line x1={xDobra} y1={y} x2={xFantasma} y2={y} strokeWidth={sw * 0.8 + casing} />
          ) : null}
          <path d={path} strokeWidth={sw + casing} />
        </g>
      ) : null}
      {fantasma > 0.004 ? (
        <line x1={xDobra} y1={y} x2={xFantasma} y2={y} stroke={cor} strokeWidth={sw * 0.8}
          strokeDasharray="9 8" strokeLinecap="round" opacity={fantasma} />
      ) : null}
      <path d={path} stroke={cor} strokeWidth={sw} fill="none" strokeLinecap="round"
        strokeLinejoin="round" filter={borrao > 0.05 ? `url(#${fid})` : undefined} />
      {seta && d <= 0.001 ? (
        <path d={`M ${xTip - 13} ${y} L ${xTip + 2} ${y - 7.5} L ${xTip + 2} ${y + 7.5} Z`}
          fill={cor} />
      ) : null}
    </g>
  );
};

export const provaEixoDaOrigemSchema = z.object({
  durF: z.number().default(500),
});
export const provaEixoDaOrigemDefaults: z.infer<typeof provaEixoDaOrigemSchema> =
  provaEixoDaOrigemSchema.parse({});

const ESTADOS = [
  { t: "rota", a: 0, b: 60 },
  { t: "dobra + fantasma", a: 60, b: 120 },
  { t: "ponto", a: 120, b: 180 },
  { t: "eixo · cresce esq · marca i=3", a: 180, b: 270 },
  { t: "trecho direito · cresce dir", a: 270, b: 360 },
  { t: "fim do eixo (u1-01) · y=470", a: 360, b: 430 },
  { t: "parede CLARA · f<465 sem casing · f>=465 com casing", a: 430, b: 500 },
] as const;

export const ProvaEixoDaOrigem: React.FC<z.infer<typeof provaEixoDaOrigemSchema>> = ({ durF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const est = ESTADOS.findIndex((e) => frame >= e.a && frame < e.b);
  const iEst = est < 0 ? ESTADOS.length - 1 : est;
  const l = frame - ESTADOS[iEst].a;
  const ent = (d: number, dur = 12) =>
    interpolate(l, [d, d + dur], [0, 1], { ...clamp, easing: SUCK });

  const impMarca = useImpact(frame, fps, ESTADOS[3].a + 20, { shake: 0 });
  const bate = (f: number) => Math.max(0, Math.sin((f / fps) * Math.PI * 1.6));

  const cena = () => {
    switch (iEst) {
      case 0:
        return <Rota p={ent(0, 14)} borrao={interpolate(l, [0, 14], [7, 0], clamp)} />;
      case 1:
        return (
          <>
            <Rota p={1} dobra={ent(0, 10)} fantasma={ent(18, 8) * 0.22} seta={false} />
            <Ponto p={ent(12, 8)} pulso={bate(l - 12)} r={7} />
          </>
        );
      case 2:
        return (
          <>
            <Rota p={1} dobra={1} fantasma={0.22} seta={false} opacity={1 - ent(0, 20) * 0.38} />
            <Ponto p={1} pulso={bate(l)} r={7} />
          </>
        );
      case 3: {
        const p = ent(0, 12);
        return (
          <>
            <Eixo p={p} cresce="esq" marcaI={EIXO.marca.i} pMarca={ent(18, 6)}
              marcaH={26} pulso={impMarca.pulse} />
            <Ponto p={1 - ent(6, 6)} pulso={0} r={7} />
            {ent(34, 10) > 0.02 ? (
              <line x1={sulcoX(EIXO.marca.i)} y1={EIXO.y - 26}
                x2={sulcoX(EIXO.marca.i)} y2={EIXO.y - 26 - 46 * ent(34, 10)}
                stroke={KIN.cyan} strokeWidth={3} strokeLinecap="round" />
            ) : null}
            <text x={sulcoX(EIXO.marca.i)} y={EIXO.y + 46} fill={KIN.gold}
              fontFamily="Inter, sans-serif" fontWeight={800} fontSize={30} letterSpacing={3}
              textAnchor="middle" opacity={interpolate(ent(26, 6), [0, 1], [0.3, 1], clamp)}>
              2025
            </text>
          </>
        );
      }
      case 4:
        return (
          <Eixo p={ent(0, 10)} cresce="dir" x0={1670} x1={1890}
            esmaece={ent(20, 24)} esmaeceAte={interpolate(l, [20, 60], [0, 0.82], clamp)} />
        );
      case 5:
        return <Eixo p={ent(0, 10)} cresce="esq" x0={1520} x1={1900} y={470} n={0}
          marcaX={1700} pMarca={ent(12, 8)} marcaH={18} />;
      default:

        return (
          <>
            <rect x={1360} y={18} width={550} height={192} fill="#B3B3B3" />
            <rect x={1360} y={92} width={550} height={30} fill="#E8E8E8" />
            <Eixo p={1} cresce="esq" marcaI={EIXO.marca.i} pMarca={1} marcaH={26}
              casing={frame >= 465 ? 7 : 0} />
          </>
        );
    }
  };

  const zy = iEst === 5 ? 400 : 20;
  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}>
        {cena()}
        <g transform={`translate(220 600) scale(2.4) translate(-1380 ${-zy})`}>
          <rect x={1380} y={zy} width={530} height={190} fill="#11151D" stroke="#2A3340"
            strokeWidth={1} />
          {cena()}
        </g>
        <text x={220} y={556} fill={KIN.ink} fontFamily="Inter, sans-serif" fontWeight={800}
          fontSize={34}>
          {`${iEst + 1}/6  ${ESTADOS[iEst].t}`}
        </text>
        <text x={1500} y={556} fill="#4A5568" fontFamily="Inter, sans-serif" fontWeight={600}
          fontSize={28}>
          {`f ${frame} / ${durF}`}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
