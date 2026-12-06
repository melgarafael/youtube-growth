import React from "react";
import { interpolateColors } from "remotion";
import { VIDRO } from "./vidro";

export type Pt = [number, number];
export const OUVIDO: Pt = [288, 372];
export const BOCA: Pt = [500, 422];
export const CEREBRO: Pt = [310, 210];

const PERFIL =
  "M 200 600 C 190 540, 130 500, 125 400 C 115 220, 230 90, 330 90 C 430 90, 480 170, 485 255 L 488 285 " +
  "L 548 362 Q 552 380, 520 385 L 505 388 Q 512 402, 506 412 L 494 422 Q 512 432, 504 448 Q 500 470, 492 490 " +
  "Q 478 512, 440 516 L 405 520 C 398 550, 395 575, 398 600";
const CEREBRO_D =
  "M 200 270 C 170 250, 175 200, 205 185 C 205 150, 245 130, 275 140 C 295 115, 345 115, 365 140 " +
  "C 400 130, 435 160, 425 195 C 455 215, 445 265, 410 270 C 400 295, 360 300, 340 285 " +
  "C 320 305, 280 305, 265 285 C 240 300, 205 295, 200 270 Z";
const GIROS = [
  "M 300 140 C 290 170, 320 185, 305 215",
  "M 245 190 C 265 200, 260 230, 285 240",
  "M 362 175 C 345 200, 375 220, 360 250",
  "M 228 256 C 250 246, 270 262, 292 255",
  "M 330 262 C 350 250, 372 262, 392 250",
];
const OUVIDO_D = ["M 268 330 C 300 318, 322 345, 316 372 C 312 392, 296 398, 292 412 C 290 425, 276 430, 266 420",
  "M 282 350 C 298 348, 304 365, 292 380"];
const LABIOS = "M 505 388 Q 512 402, 506 412 L 494 422 Q 512 432, 504 448";

export type Parte = { vis: number; aceso: number };
const cor = (aceso: number) => interpolateColors(aceso, [0, 1], [VIDRO.apagado, VIDRO.acento]);

const op = (p: Parte) => p.vis * (0.55 + 0.45 * p.aceso);
const brilho = (p: Parte) => (p.aceso > 0.02 ? `drop-shadow(0 0 ${14 * p.aceso}px ${VIDRO.acento})` : undefined);

export function ondaSaindo(f: number, o: { x0: number; x1: number; y: number; amp: number; robo?: number; fase?: number }): string {
  const { x0, x1, y, amp, robo = 0, fase = 0.32 } = o;
  const pts: string[] = [];
  const n = 70;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = x0 + (x1 - x0) * u;
    const env = Math.pow(Math.sin(Math.PI * u), 0.7) * (1 - 0.35 * u);
    const s = Math.sin(u * 30 - f * fase) * 0.75 + Math.sin(u * 13 - f * fase * 0.6) * 0.25;

    const uq = Math.floor(u * 18) / 18;
    const sq = Math.sin(uq * 30 - f * fase * 0.5);
    const envq = Math.pow(Math.sin(Math.PI * uq), 0.7) * (1 - 0.35 * uq);
    const degrau = Math.round(sq * 3) / 3;
    const yy = (1 - robo) * s * env + robo * degrau * envq;
    pts.push(`${x.toFixed(1)},${(y + yy * amp).toFixed(1)}`);
  }
  return pts.join(" ");
}

export const OndasEntrando: React.FC<{ f: number; forca: number; alcance?: number; centro?: Pt; traco: number; cor?: string }> = ({
  f, forca, alcance = 260, centro = OUVIDO, traco, cor: c = VIDRO.acento,
}) => {
  if (forca <= 0.01) return null;
  return (
    <g fill="none" strokeLinecap="round">
      {[0, 1, 2, 3].map((i) => {
        const t = (f * 0.013 + i / 4) % 1;
        const r = 40 + (alcance - 40) * (1 - t);
        const a0 = (148 * Math.PI) / 180, a1 = (212 * Math.PI) / 180;
        const [x0, y0] = [centro[0] + r * Math.cos(a0), centro[1] + r * Math.sin(a0)];
        const [x1, y1] = [centro[0] + r * Math.cos(a1), centro[1] + r * Math.sin(a1)];
        return <path key={i} d={`M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`} stroke={c} strokeWidth={traco * 1.2}
                     opacity={forca * Math.sin(Math.PI * t) * 0.95} />;
      })}
    </g>
  );
};

export const Agente: React.FC<{
  f: number;
  id: string;
  escala: number;
  contorno?: number;
  cerebro?: Parte;
  boca?: Parte;
  ouvido?: Parte;
  pensa?: number;
}> = ({ f, id, escala, contorno = 1, cerebro = { vis: 0, aceso: 0 }, boca = { vis: 0, aceso: 0 }, ouvido = { vis: 0, aceso: 0 }, pensa = 0 }) => {
  const tr = 3 / escala;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={`${id}-vidro`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.16} />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.04} />
          <stop offset="1" stopColor={VIDRO.acento} stopOpacity={0.08} />
        </linearGradient>
        <linearGradient id={`${id}-some`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.86" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#000000" />
        </linearGradient>
        <mask id={`${id}-pescoco`} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="610">
          <rect x="0" y="0" width="1000" height="610" fill={`url(#${id}-some)`} />
        </mask>
      </defs>
      <g opacity={contorno} mask={`url(#${id}-pescoco)`}>
        <path d={`${PERFIL} L 200 600 Z`} fill={`url(#${id}-vidro)`} />
        <path d={PERFIL} stroke={VIDRO.tinta} strokeWidth={tr} opacity={0.85} />
        <path d="M 190 200 C 220 130, 270 100, 330 98" stroke="#FFFFFF" strokeWidth={tr * 0.8} opacity={0.35} />
      </g>
      {cerebro.vis > 0 ? (
        <g opacity={op(cerebro)} style={{ filter: brilho(cerebro) }}>
          <path d={CEREBRO_D} stroke={cor(cerebro.aceso)} strokeWidth={tr} fill={VIDRO.acento} fillOpacity={0.1 * cerebro.aceso} />
          {GIROS.map((d, i) => (
            <path key={i} d={d} stroke={cor(cerebro.aceso)} strokeWidth={tr * 0.85}
                  opacity={0.7 + 0.3 * pensa * (0.5 + 0.5 * Math.sin(f / 5 - i * 1.3))} />
          ))}
        </g>
      ) : null}
      {ouvido.vis > 0 ? (
        <g opacity={op(ouvido)} style={{ filter: brilho(ouvido) }}>
          {OUVIDO_D.map((d, i) => <path key={i} d={d} stroke={cor(ouvido.aceso)} strokeWidth={tr * (i ? 0.85 : 1.15)} />)}
        </g>
      ) : null}
      {boca.vis > 0 ? (
        <g opacity={op(boca)} style={{ filter: brilho(boca) }}>
          <path d={LABIOS} stroke={cor(boca.aceso)} strokeWidth={tr * 1.4} />
          <path d="M 472 424 L 494 422" stroke={cor(boca.aceso)} strokeWidth={tr} />
        </g>
      ) : null}
    </g>
  );
};
