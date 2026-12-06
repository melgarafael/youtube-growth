import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, cobre, KIN, OUT, Scrim, SNAP, SUCK, useImpact } from "./fx";
import {
  CARD, CARDS, CardWire, COLS, DUST, LACRE, Lacre, PainelChassi, PANEL, Poeira,
} from "./painelCrm";

export const painelQueNinguemAbreSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  x: z.number(),
  y: z.number(),
  scale: z.number(),
  scrim: z.boolean(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof painelQueNinguemAbreSchema>;

const DW = 840, DH = 520, PX = 30, PY = 30;

const SEAL_X = PX + LACRE.x, SEAL_Y = PY + LACRE.y;
const CUR_OUT = { x: 1010, y: 604 };
const CUR_IN = { x: PX + PANEL.w + 26, y: PY + 264 };

const ARROW = "M 0 0 L 0 34 L 8.4 26.4 L 14 38.6 L 20 35.8 L 14.3 23.8 L 25 23.4 Z";

export const MotionPainelQueNinguemAbre: React.FC<Props> = ({
  impactFrame, durF, color, x, y, scale, scrim, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const K = impactFrame;

  const { shakeX, shakeY } = useImpact(frame, fps, K, { shake: 3.0, pulse: 0 });

  const draw = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const op = interpolate(frame, [0, 4, durF - 8, durF - 1], [0, 1, 1, 0], clamp);

  const F_SEAL = 12;
  const sealS = spring({ frame: frame - F_SEAL, fps, config: { damping: 11, mass: 0.5, stiffness: 240 } });
  const sealScale = frame < F_SEAL
    ? 1.9
    : interpolate(sealS, [0, 1], [1.9, 1], { ...clamp, easing: SNAP });

  const sealOp = interpolate(frame, [F_SEAL - 3, F_SEAL + 1], [0, 1], clamp);
  const sealRing = interpolate(frame, [F_SEAL, F_SEAL + 12], [0, 1], { ...clamp, easing: OUT });

  const lit = interpolate(frame, [F_SEAL, F_SEAL + 8, K, K + 12], [0, 1, 1, 0], clamp);

  const colLit = COLS.map((c) =>
    lit * interpolate(frame, [K + (3 - c.i) * 4, K + (3 - c.i) * 4 + 8], [1, 0], clamp),
  );

  const F_CARDS = 30, STAG = 3, FLY = 14;
  const cards = CARDS.map((c, i) => {
    const t0 = F_CARDS + i * STAG;
    const p = spring({ frame: frame - t0, fps, config: { damping: 13, mass: 0.42, stiffness: 210 } });
    const e = interpolate(p, [0, 1], [0, 1], clamp);

    const fromX = DW + 150 + (i % 3) * 90;
    const cx = interpolate(e, [0, 1], [fromX, PX + c.x]);
    const cy = interpolate(e, [0, 1], [c.y + PY + 46 + (i % 4) * 18, PY + c.y]);
    const land = t0 + FLY;

    const tick = interpolate(frame, [land, land + 2, land + 8], [0, 1, 0], clamp);

    const sag = interpolate(frame, [K, K + 14], [0, 4], { ...clamp, easing: OUT });
    return { ...c, cx, cy: cy + (e > 0.985 ? sag : 0), op: e > 0.02 ? 1 : 0, tick, e };
  });

  const dustA = DUST.map((p) =>
    interpolate(frame, [K + 4 + p.d * 14, K + 22 + p.d * 14], [0, 1], clamp),
  );
  const dustDy = DUST.map((p) =>
    interpolate(frame, [K + 4 + p.d * 14, K + 26 + p.d * 14], [-22, 0], { ...clamp, easing: SUCK }),
  );

  const queda = interpolate(frame, [K - 1, K + 3, K + 16], [0, 0.52, 0], clamp);

  const F_CUR = 96;
  const inT = interpolate(frame, [F_CUR, F_CUR + 14], [0, 1], { ...clamp, easing: OUT });
  const outT = interpolate(frame, [F_CUR + 20, F_CUR + 28], [0, 1], { ...clamp, easing: SUCK });
  const ct = inT - outT * inT;
  const jit = frame >= F_CUR + 14 && frame < F_CUR + 20 ? Math.sin(frame * 2.6) * 3.2 : 0;
  const curX = interpolate(ct, [0, 1], [CUR_OUT.x, CUR_IN.x]) + jit;
  const curY = interpolate(ct, [0, 1], [CUR_OUT.y, CUR_IN.y]);
  const curOp = interpolate(frame, [F_CUR - 2, F_CUR + 4], [0, 1], clamp) * (1 - outT * 0.9);

  const cxPct = ((x + (PX + PANEL.w / 2) * scale) / 1920) * 100;
  const cyPct = ((y + (PY + PANEL.h / 2) * scale) / 1080) * 100;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {scrim ? (
        <Scrim
          cx={cxPct}
          cy={cyPct}
          rx={cobre((PANEL.w * scale) / 2 + 24, 1920)}
          ry={cobre((PANEL.h * scale) / 2 + 24, 1080)}
          intensity={0.8}
        />
      ) : null}

      <div style={{
        position: "absolute", left: x, top: y, width: DW, height: DH,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale})`,
        transformOrigin: "top left", opacity: op,
      }}>
        <svg width={DW} height={DH} style={{ position: "absolute", inset: 0, overflow: "visible",

          filter: "drop-shadow(0 0 4px rgba(0,0,0,0.92)) drop-shadow(0 4px 14px rgba(0,0,0,0.8))" }}>
          <g transform={`translate(${PX},${PY})`}>
            <PainelChassi color={color} lit={lit} colLit={colLit} draw={draw} frame={frame} />
            <Poeira alpha={dustA} dy={dustDy} />
          </g>

          {cards.map((c, i) => (
            <g key={i}>
              <CardWire x={c.cx} y={c.cy} color={color} lit={lit} op={c.op}
                held={c.tick * 0.9} />
              {c.tick > 0.02 ? (
                <rect x={c.cx - 4} y={c.cy - 4} width={CARD.w + 8} height={CARD.h + 8} rx={12}
                  fill="none" stroke="#FFFFFF" strokeOpacity={0.85 * c.tick}
                  strokeWidth={2 + 4 * c.tick} />
              ) : null}
            </g>
          ))}

          {queda > 0.01 ? (
            <rect x={PX} y={PY} width={PANEL.w} height={PANEL.h} rx={PANEL.r}
              fill="#04060A" opacity={queda} />
          ) : null}

          <g transform={`translate(${PX},${PY})`}>
            <Lacre color={color} lit={lit} scale={sealScale} op={sealOp} />
          </g>
          {sealRing > 0.01 && sealRing < 0.99 ? (
            <circle cx={SEAL_X} cy={SEAL_Y} r={36 + sealRing * 92} fill="none" stroke={color}
              strokeOpacity={0.6 * (1 - sealRing)} strokeWidth={7 * (1 - sealRing) + 1} />
          ) : null}

          {curOp > 0.01 ? (
            <g transform={`translate(${curX},${curY}) scale(2.6)`} opacity={curOp}>
              <path d={ARROW} fill="#000000" fillOpacity={0.75} transform="translate(2,3)" />
              <path d={ARROW} fill={KIN.paper} stroke="#0A0C10" strokeWidth={2.4}
                strokeLinejoin="round" />
            </g>
          ) : null}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const painelQueNinguemAbreDefaults: Props = {
  impactFrame: 71,
  durF: 126,
  color: KIN.gold,
  x: 1130,
  y: 308,
  scale: 0.893,
  scrim: true,
  transparent: true,
};
