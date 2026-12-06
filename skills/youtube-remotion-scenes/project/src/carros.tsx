import React from "react";
import { interpolate } from "remotion";
import { clamp } from "./fx";

export const GROUND = 152;

export type CarSpec = {
  w: number;
  roof: number;
  body: string;
  glass: string;
  pillar?: string;
  wheels: { x: number; y: number; r: number }[];
  bay: { x: number; y: number; w: number; h: number };
};

export const GOLZINHO: CarSpec = {
  w: 340,
  roof: 20,

  body:
    "M 26 118 L 12 96 L 44 82 L 104 22 L 212 20 L 252 72 L 314 78 L 330 92 L 332 118 " +
    "L 296 118 A 38 38 0 0 0 220 118 L 118 118 A 38 38 0 0 0 42 118 Z",
  glass: "M 116 34 L 206 32 L 240 68 L 118 68 Z",
  pillar: "M 166 33 L 166 68",
  wheels: [
    { x: 80, y: 118, r: 32 },
    { x: 258, y: 118, r: 32 },
  ],
  bay: { x: 290, y: 36, w: 96, h: 64 },
};

export const MUSTANG: CarSpec = {
  w: 520,
  roof: 36,

  body:
    "M 14 116 L 12 90 L 58 78 L 152 66 L 240 38 L 322 36 L 372 72 L 470 76 L 506 84 L 508 116 " +
    "L 452 116 A 40 40 0 0 0 372 116 L 152 116 A 40 40 0 0 0 72 116 Z",
  glass: "M 252 48 L 316 45 L 352 68 L 254 68 Z",
  wheels: [
    { x: 112, y: 116, r: 34 },
    { x: 412, y: 116, r: 34 },
  ],
  bay: { x: 440, y: 62, w: 96, h: 64 },
};

export const bayAt = (spec: CarSpec, x: number, y: number, sc: number) => ({
  x: x + spec.bay.x * sc,
  y: y + (spec.bay.y - GROUND) * sc,
  w: spec.bay.w * sc,
  h: spec.bay.h * sc,
});

export const carTop = (spec: CarSpec, y: number, sc: number) => y - (GROUND - spec.roof) * sc;

export const CarWire: React.FC<{
  spec: CarSpec;
  x: number;
  y: number;
  sc: number;
  color: string;
  frame: number;
  sw?: number;
  draw?: number;
  lit?: number;
  dim?: number;
  spin?: number;
  flip?: boolean;
  showBay?: number;
  bayColor?: string;
}> = ({
  spec, x, y, sc, color, frame, sw = 5, draw = 1, lit = 0, dim = 0, spin = 0,
  flip = false, showBay = 0, bayColor,
}) => {
  const W = sw / sc;
  const op = (1 - dim) * interpolate(draw, [0, 0.25], [0, 1], clamp);
  const t = `translate(${x},${y}) scale(${flip ? -sc : sc},${sc}) translate(${flip ? -spec.w : 0},${-GROUND})`;
  const bay = spec.bay;
  return (
    <g transform={t} opacity={op}>
      <path
        d={spec.body} pathLength={1000} fill="none" stroke={color}
        strokeOpacity={0.14 + lit * 0.3} strokeWidth={W * (4.2 + lit * 3)}
        strokeLinejoin="round" strokeLinecap="round"
        strokeDasharray={1000} strokeDashoffset={1000 * (1 - draw)}
      />
      <path d={spec.body} fill={color} fillOpacity={0.07 + lit * 0.1} stroke="none"
            opacity={interpolate(draw, [0.7, 1], [0, 1], clamp)} />
      <path
        d={spec.body} pathLength={1000} fill="none" stroke={color}
        strokeOpacity={0.85 + lit * 0.15} strokeWidth={W * (1 + lit * 0.5)}
        strokeLinejoin="round" strokeLinecap="round"
        strokeDasharray={1000} strokeDashoffset={1000 * (1 - draw)}
      />
      {lit > 0.02 ? (
        <path
          d={spec.body} pathLength={1000} fill="none" stroke="#FFFFFF"
          strokeOpacity={0.72 * lit} strokeWidth={W * 1.4}
          strokeDasharray="62 1000" strokeDashoffset={-((frame * 26) % 1062)}
          strokeLinecap="round"
        />
      ) : null}

      <path d={spec.glass} fill={color} fillOpacity={0.18 + lit * 0.22} stroke={color}
            strokeOpacity={0.7} strokeWidth={W * 0.8}
            opacity={interpolate(draw, [0.55, 0.95], [0, 1], clamp)} />
      {spec.pillar ? (
        <path d={spec.pillar} fill="none" stroke={color} strokeOpacity={0.6} strokeWidth={W * 0.8}
              opacity={interpolate(draw, [0.55, 0.95], [0, 1], clamp)} />
      ) : null}

      {spec.wheels.map((wh, i) => (
        <g key={i} transform={`rotate(${spin} ${wh.x} ${wh.y})`}
           opacity={interpolate(draw, [0.35 + i * 0.12, 0.75 + i * 0.12], [0, 1], clamp)}>
          <circle cx={wh.x} cy={wh.y} r={wh.r} fill="none" stroke={color}
                  strokeOpacity={0.16 + lit * 0.24} strokeWidth={W * 3.4} />
          <circle cx={wh.x} cy={wh.y} r={wh.r} fill="none" stroke={color}
                  strokeOpacity={0.9} strokeWidth={W} />
          <circle cx={wh.x} cy={wh.y} r={wh.r * 0.42} fill="none" stroke={color}
                  strokeOpacity={0.75} strokeWidth={W * 0.8} />
          {[0, 60, 120].map((a) => (
            <line key={a}
              x1={wh.x + Math.cos((a * Math.PI) / 180) * wh.r * 0.42}
              y1={wh.y + Math.sin((a * Math.PI) / 180) * wh.r * 0.42}
              x2={wh.x - Math.cos((a * Math.PI) / 180) * wh.r * 0.42}
              y2={wh.y - Math.sin((a * Math.PI) / 180) * wh.r * 0.42}
              stroke={color} strokeOpacity={0.55} strokeWidth={W * 0.7} />
          ))}
        </g>
      ))}

      {showBay > 0.01 ? (
        <rect
          x={bay.x - bay.w / 2} y={bay.y - bay.h / 2} width={bay.w} height={bay.h} rx={8}
          fill="none" stroke={bayColor ?? color} strokeOpacity={0.75 * showBay}
          strokeWidth={W * 1.1} strokeDasharray="16 12"
          strokeDashoffset={-((frame * 1.4) % 28)}
        />
      ) : null}
    </g>
  );
};
