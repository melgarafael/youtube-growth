import React from "react";
import { Ricochet } from "./fx";
import { escalaParaAltura, GeoRack, rackGeo } from "./rackVps";

export const MAQUINA = {

  alturaPx: 220,
  escala: escalaParaAltura(220),
  baias: 2,

  cor: "#FFC24B",

  stroke: 4,

  BAIA_BANCO: 1,
  BAIA_IA: 0,
} as const;

export const maquinaGeo = (x: number, y: number): GeoRack => ({
  ...rackGeo(x, y, MAQUINA.escala, "rack", MAQUINA.baias),
  stroke: MAQUINA.stroke,
});

export const ChassiMaquina: React.FC<{
  g: GeoRack; cor: string; folga?: number; brilho?: number;
}> = ({ g, cor, folga = 16, brilho = 1 }) => {
  const c = g.caixa;
  const x = c.x - folga, y = c.y - folga;
  const w = c.w + folga * 2, h = c.h + folga * 2;
  const sw = MAQUINA.stroke;
  return (
    <g opacity={brilho}>
      <rect x={x} y={y} width={w} height={h} rx={folga * 0.9}
        fill="#0B0D12" fillOpacity={0.96} stroke={cor} strokeWidth={sw} />
      {Array.from({ length: 9 }, (_, i) => {
        const vx = x + w * 0.5 + (i - 4) * (w * 0.052);
        return (
          <line key={i} x1={vx} y1={y + folga * 0.42} x2={vx} y2={y + folga * 1.18}
            stroke={cor} strokeWidth={sw * 0.6} strokeOpacity={0.5} strokeLinecap="round" />
        );
      })}
      {[0, 1].map((i) => {
        const b = g.baia(i);
        const cy = b.y + b.h * 0.5;
        return [-1, 1].map((s) => (
          <line key={`${i}${s}`}
            x1={s < 0 ? x + sw : x + w - sw} y1={cy - b.h * 0.16}
            x2={s < 0 ? x + sw : x + w - sw} y2={cy + b.h * 0.16}
            stroke={cor} strokeWidth={sw * 1.4} strokeOpacity={0.55} strokeLinecap="round" />
        ));
      })}
      <rect x={x + w * 0.09} y={y + h} width={w * 0.82} height={folga * 0.72} rx={3}
        fill="#0B0D12" fillOpacity={0.96} stroke={cor} strokeWidth={sw * 0.8} strokeOpacity={0.8} />
    </g>
  );
};

export const ledsDaBaia = (g: GeoRack, i: number) => {
  const b = g.baia(i);
  return [0, 1, 2, 3, 4].map((k) => ({
    cx: b.x + b.w * 0.07 + k * b.w * 0.045,
    cy: b.y + b.h * 0.5,
    r: b.h * 0.09,
  }));
};

export const FlashNaZona: React.FC<{
  zw: number; zh: number; cx: number; cy: number; r: number; opacity: number; color: string;
}> = ({ zw, zh, cx, cy, r, opacity, color }) =>
  opacity <= 0.004 ? null : (
    <div
      style={{
        position: "absolute", left: 0, top: 0, width: zw, height: zh,
        overflow: "hidden", pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2,
          background: `radial-gradient(50% 50% at 50% 50%, ${color}, transparent 62%)`,
          opacity, mixBlendMode: "screen",
        }}
      />
    </div>
  );

export const RicocheteNaZona: React.FC<{
  zw: number; zh: number; cx: number; cy: number;
  frame: number; fps: number; impactFrame: number;
  colors: [string, string]; count?: number; spread?: number; opacity?: number;
}> = ({ zw, zh, cx, cy, frame, fps, impactFrame, colors, count = 12, spread = 50, opacity = 1 }) => (
  <div
    style={{
      position: "absolute", left: 0, top: 0, width: zw, height: zh,
      overflow: "hidden", pointerEvents: "none", opacity,
    }}
  >
    <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0 }}>
      <Ricochet
        frame={frame} fps={fps} impactFrame={impactFrame}
        colors={colors} count={count} spread={spread}
      />
    </div>
  </div>
);
