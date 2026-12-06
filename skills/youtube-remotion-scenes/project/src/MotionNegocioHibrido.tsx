import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, Rotulo, SAIDA, VIDRO, Vidro, comAlfa } from "./vidro";

const TELAS: [number, number][] = [[310, 400], [610, 400], [910, 400], [310, 710], [610, 710], [910, 710]];
const TW = 250, TH = 160;
const DIV = 1180, PORTAL = { x: DIV, y: 560 };
const BANCA = 770, BX = 1575, HUM = [1430, 1720];
const PAINEL = { dir: 1850, y: 290, h: 620 };

export const negocioHibridoSchema = z.object({
  durF: z.number(),
  fHibridos: z.number(),
  fMaiorParte: z.number(),
  fDigital: z.number(),
  fBoaParte: z.number(),
  fFisico: z.number(),
  fEcommerce: z.number(),
  fHumano: z.number(),
  fEmbalar: z.number(),
  fEntregar: z.number(),
  rotuloDigital: z.string(),
  rotuloFisico: z.string(),
  rotuloEcommerce: z.string(),
});
export type NegocioHibridoProps = z.infer<typeof negocioHibridoSchema>;

export const negocioHibridoDefaults: NegocioHibridoProps = {
  durF: 345,
  fHibridos: 80,
  fMaiorParte: 123,
  fDigital: 137,
  fBoaParte: 156,
  fFisico: 190,
  fEcommerce: 227,
  fHumano: 266,
  fEmbalar: 309,
  fEntregar: 323,
  rotuloDigital: "digital",
  rotuloFisico: "físico",
  rotuloEcommerce: "e-commerce",
};

const TRACO = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const Pessoa: React.FC<{ x: number; f: number; i: number; maoX: number; maoY: number }> = ({ x, f, i, maoX, maoY }) => {
  const b = Math.sin(f * 0.16 + i * 2) * 3;
  return (
    <g>
      <path d={`M${x - 58} ${BANCA}V${590 + b}Q${x - 58} ${538 + b} ${x} ${538 + b}Q${x + 58} ${538 + b} ${x + 58} ${590 + b}V${BANCA}`}
            fill="rgba(243,247,249,0.06)" stroke={VIDRO.tinta} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={x} cy={482 + b} r={34} fill="rgba(243,247,249,0.06)" stroke={VIDRO.tinta} strokeWidth={3} />
      <path d={`M${x + (maoX > x ? 46 : -46)} ${604 + b}Q${(x + maoX) / 2} ${maoY + 46} ${maoX} ${maoY}`}
            stroke={VIDRO.tinta} strokeWidth={3} {...TRACO} />
    </g>
  );
};

const Caixa: React.FC<{ x: number; fe: number; s: number }> = ({ x, fe, s }) => {
  const a = ((-125 + 125 * fe) * Math.PI) / 180;
  return (
    <g transform={`translate(${x} ${BANCA}) scale(${s})`}>
      <rect x={-80} y={-120} width={160} height={120} rx={10} fill={comAlfa(VIDRO.bg2, 0.75)} stroke={VIDRO.tinta} strokeWidth={3} />
      <line x1={-80} y1={-120} x2={-80 + 78 * Math.cos(a)} y2={-120 + 78 * Math.sin(a)} stroke={VIDRO.tinta} strokeWidth={3} {...TRACO} />
      <line x1={80} y1={-120} x2={80 - 78 * Math.cos(a)} y2={-120 + 78 * Math.sin(a)} stroke={VIDRO.tinta} strokeWidth={3} {...TRACO} />
      <line x1={0} y1={-120} x2={0} y2={-120 + 62 * interpolate(fe, [0.7, 1], [0, 1], clamp)} stroke={VIDRO.acento}
            strokeWidth={10} opacity={fe > 0.7 ? 1 : 0} />
    </g>
  );
};

const Conteudo: React.FC<NegocioHibridoProps> = (p) => {
  const f = useCurrentFrame();
  const ent = (at: number, d = 16) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
  const pas = (a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: PASSEIO });
  const op = (a: number) => interpolate(a, [0, 0.35], [0, 1], clamp);

  const k1 = pas(p.fHibridos - 2, p.fHibridos + 24), k2 = pas(p.fMaiorParte - 2, p.fMaiorParte + 22);
  const divX = 960 + (DIV - 960) * k2;
  const dCx = 960 + (490 - 960) * k1 + (610 - 490) * k2;
  const dS = 1.3 + (0.78 - 1.3) * k1 + (1 - 0.78) * k2;
  const digitalOn = interpolate(f - p.fDigital, [0, 10, 40], [0, 1, 0], clamp);

  const luz = pas(p.fFisico, p.fFisico + 14);
  const opFisico = 0.4 + 0.25 * pas(p.fBoaParte, p.fBoaParte + 12) + 0.35 * luz;
  const dimDigital = 1 - 0.4 * luz;
  const fisicoOn = interpolate(f - p.fFisico, [0, 10, 44], [0, 1, 0], clamp);
  const pMov = deslize(f, { entra: p.fHibridos + 12, de: "dir", dist: 260 });
  const pLeft = divX + 90;

  const caixa = ent(p.fEcommerce + 4, 16);
  const fecha = pas(p.fEmbalar, p.fEmbalar + 10);
  const sai = interpolate(f, [p.fEntregar, p.fEntregar + 12], [0, 1], { ...clamp, easing: SAIDA });
  const cx = BX + sai * 560;
  const nova = ent(p.fEntregar + 10, 16);

  const pedidos: { t0: number; i: number }[] = [];
  TELAS.forEach((_, i) => {
    pedidos.push({ t0: p.fEcommerce + i * 7, i });
    if (i < 3) pedidos.push({ t0: p.fEcommerce + 42 + i * 7, i: 5 - i });
  });
  const DUR = 34;
  const portal = ent(p.fEcommerce - 4, 14);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="hibrido" />

      <AbsoluteFill style={{ transform: `translateX(${dCx - 610}px) scale(${dS})`, transformOrigin: "610px 550px" }}>
        {TELAS.map(([x, y], i) => {
          const dispara = pedidos.reduce((m, q) => (q.i === i ? Math.max(m, interpolate(f - q.t0, [0, 3, 16], [0, 1, 0], clamp)) : m), 0);
          const s = ent(-34 + i * 3, 18);
          return (
            <div key={i} style={{ position: "absolute", left: x - TW / 2, top: y - TH / 2, width: TW,
              transform: `translateY(${(1 - s) * 50}px)` }}>
              <Vidro raio={22} brilho={interpolate(f - p.fDigital - i * 3, [0, 24], [0, 1], { ...clamp, easing: DESLIZE })}
                     style={{ opacity: op(s) * dimDigital }}>
                <div style={{ position: "relative", height: TH, padding: "30px 28px", boxSizing: "border-box",
                  display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  {[0, 1, 2, 3].map((j) => {
                    const w = 70 + 120 * (0.5 + 0.5 * Math.sin(f * 0.1 + i * 1.9 + j * 2.3));
                    const viva = j === (Math.floor(f / 11) + i) % 4;
                    return <div key={j} style={{ width: w, height: 6, borderRadius: 3,
                      background: viva ? VIDRO.acento : VIDRO.apagado, opacity: viva ? 1 : 0.5 }} />;
                  })}
                  <div style={{ position: "absolute", inset: 0, borderRadius: 22, opacity: Math.max(digitalOn, dispara),
                    boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, inset 0 0 40px ${comAlfa(VIDRO.acento, 0.32)}` }} />
                </div>
              </Vidro>
            </div>
          );
        })}
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", overflow: "visible", opacity: dimDigital }}>
          {TELAS.map(([x, y], i) => (
            <g key={i} opacity={op(ent(-30 + i * 3, 18))}
               transform={`translate(${x + 104 + Math.sin(f * 0.08 + i) * 5} ${y - 90 + Math.cos(f * 0.1 + i * 2) * 5})`}>
              <circle r={36} fill={VIDRO.acento} opacity={0.08 + 0.12 * digitalOn} />
              <circle r={20} fill={VIDRO.bg} stroke={VIDRO.tinta} strokeWidth={2.5} />
              <circle r={8} fill={VIDRO.acento} />
              <circle r={29} fill="none" stroke={VIDRO.apagado} strokeWidth={2.5} strokeDasharray="10 14"
                      transform={`rotate(${f * 3 + i * 40})`} opacity={0.75} />
            </g>
          ))}
        </svg>
      </AbsoluteFill>

      <div style={{ position: "absolute", left: pLeft, top: PAINEL.y, width: PAINEL.dir - pLeft, transform: pMov.transform }}>
        <Vidro raio={34} brilho={interpolate(f - p.fFisico, [0, 28], [0, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: (pMov.opacity as number) * opFisico }}>
          <div style={{ position: "relative", height: PAINEL.h }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 34, opacity: fisicoOn,
              boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, inset 0 0 70px ${comAlfa(VIDRO.acento, 0.3)}` }} />
          </div>
        </Vidro>
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
        {k1 > 0.001 ? (
          <g opacity={op(k1)}>
            <line x1={divX} y1={540 - 340 * k1} x2={divX} y2={PORTAL.y - 76} stroke={VIDRO.apagado} strokeWidth={2.5}
                  strokeDasharray="22 14" strokeDashoffset={-f * 0.6} />
            <line x1={divX} y1={PORTAL.y + 76} x2={divX} y2={540 + 440 * k1} stroke={VIDRO.apagado} strokeWidth={2.5}
                  strokeDasharray="22 14" strokeDashoffset={f * 0.6} />
            {portal > 0.001 ? (
              <ellipse cx={divX} cy={PORTAL.y} rx={24 * portal} ry={58 * portal} fill={comAlfa(VIDRO.acento, 0.12)}
                       stroke={VIDRO.acento} strokeWidth={3} />
            ) : null}
          </g>
        ) : null}

        <g opacity={luz}>
          <line x1={1320} y1={BANCA + 2} x2={1800} y2={BANCA + 2} stroke={VIDRO.tinta} strokeWidth={3} {...TRACO} />
          <line x1={1350} y1={BANCA + 2} x2={1350} y2={870} stroke={VIDRO.apagado} strokeWidth={3} {...TRACO} />
          <line x1={1770} y1={BANCA + 2} x2={1770} y2={870} stroke={VIDRO.apagado} strokeWidth={3} {...TRACO} />
        </g>
        {HUM.map((hx, i) => {
          const g = ent(p.fHumano + i * 5, 18);
          return g <= 0.01 ? null : (
            <g key={i} opacity={op(g)} transform={`translate(0 ${(1 - g) * 60})`}>
              <Pessoa x={hx} f={f} i={i}
                      maoX={sai > 0.05 ? hx + (i === 0 ? 70 : -70) : BX + (i === 0 ? -84 : 84)}
                      maoY={BANCA - 96 + Math.sin(f * 0.4 + i * 3) * (fecha > 0 && sai < 0.05 ? 12 : 4)} />
            </g>
          );
        })}
        {caixa > 0.01 ? (
          <g opacity={op(caixa)} transform={`translate(0 ${(1 - caixa) * 40})`}>
            <Caixa x={cx} fe={fecha} s={1} />
          </g>
        ) : null}
        {sai > 0.02
          ? [0, 1, 2].map((i) => (
              <line key={i} x1={cx - 110 - i * 40} y1={BANCA - 96 + i * 34} x2={cx - 230 - i * 60} y2={BANCA - 96 + i * 34}
                    stroke={VIDRO.apagado} strokeWidth={2.5} {...TRACO} opacity={0.7 * (1 - sai * 0.5)} />
            ))
          : null}
        {nova > 0.01 ? (
          <g opacity={op(nova)} transform={`translate(${-(1 - nova) * 90} 0)`}><Caixa x={BX} fe={0} s={1} /></g>
        ) : null}

        {pedidos.map((q, n) => {
          const u = (f - q.t0) / DUR;
          if (u <= 0 || u >= 1) return null;
          const [sx, sy] = TELAS[q.i];
          const a = u < 0.55 ? u / 0.55 : (u - 0.55) / 0.45;
          const e = a * a * (3 - 2 * a);
          const x = u < 0.55 ? sx + (PORTAL.x - sx) * e : PORTAL.x + (BX - PORTAL.x) * e;
          const y = u < 0.55 ? sy + (PORTAL.y - sy) * e : PORTAL.y + (BANCA - 150 - PORTAL.y) * e - Math.sin(e * Math.PI) * 70;
          return (
            <g key={n} transform={`translate(${x} ${y})`} opacity={interpolate(u, [0, 0.1, 0.9, 1], [0, 1, 1, 0])}>
              <rect x={-26} y={-19} width={52} height={38} rx={9} fill={VIDRO.bg} stroke={VIDRO.acento} strokeWidth={2.5} />
              <line x1={-14} y1={-5} x2={14} y2={-5} stroke={VIDRO.tinta} strokeWidth={3} {...TRACO} />
              <line x1={-14} y1={7} x2={4} y2={7} stroke={VIDRO.apagado} strokeWidth={3} {...TRACO} />
            </g>
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: 185, top: 186, ...deslize(f, { entra: p.fDigital, de: "baixo", dist: 34 }) }}>
        <div style={{ opacity: dimDigital }}><Rotulo corpo={44}>{p.rotuloDigital}</Rotulo></div>
      </div>
      <div style={{ position: "absolute", left: DIV + 96, top: 206, ...deslize(f, { entra: p.fFisico, de: "baixo", dist: 34 }) }}>
        <Rotulo corpo={44}>{p.rotuloFisico}</Rotulo>
      </div>
      <div style={{ position: "absolute", left: DIV - 300, width: 600, top: 104, display: "flex", justifyContent: "center",
        ...deslize(f, { entra: p.fEcommerce, de: "baixo", dist: 40 }) }}>
        <Pilula corpo={38}>{p.rotuloEcommerce}</Pilula>
      </div>
    </AbsoluteFill>
  );
};

export const MotionNegocioHibrido: React.FC<NegocioHibridoProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);
