import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, SNAP, OUT, clamp, useImpact, GlowDefs } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Chassi, Etiqueta, emZona, type EstadoBaia } from "./chassiSoVendas";

export const motionUmaContaTresOrganizacoesSchema = z.object({
  durF: z.number().default(354),
  impactFrame: z.number().default(146),
  transparent: z.boolean().default(true),
  x: z.number().default(0),
  y: z.number().default(0),
  w: z.number().default(620),
  h: z.number().default(170),
  scrimOp: z.number().default(0.88),
  fadeOutF: z.number().default(6),
  rotuloA: z.string().default(""),
  rotuloB: z.string().default(""),
  rotuloC: z.string().default(""),
});

export const motionUmaContaTresOrganizacoesDefaults = {
  durF: 354,
  impactFrame: 146,
  transparent: true,
  x: 0,
  y: 0,
  w: 620,
  h: 170,
  scrimOp: 0.88,
  fadeOutF: 6,
  rotuloA: "",
  rotuloB: "",
  rotuloC: "",
};

const D = { w: 620, h: 170 };
const TRILHO = { y: 22, x0: 28, x1: 576 };
const NO = { x: 36, r: 7 };
const CHIP = { cy: 43, hw: 20, hh: 17, cx: [190, 346, 502] };
const COL = [
  { x: 122, y: 66, w: 136, h: 82 },
  { x: 278, y: 66, w: 136, h: 82 },
  { x: 434, y: 66, w: 136, h: 82 },
];
const PAREDE = [268, 424];
const PAR_Y_BASE = 148;
const PAR_Y_TOPO = 62;
const POSES = COL.map((r) => emZona(r, -90, 4));

const ESTADOS: EstadoBaia[] = ["acesa", "acesa", "acesa", "acesa", "acesa", "acesa"];

const F_CHIPS = 12;
const F_TRILHO = 44;
const F_SELETOR = 66;
const F_CORPOS = 112;
const F_PAREDES = 134;

const F_LETRA = [251, 287, 318];
const F_RESPIRO = 344;
const F_SAIDA = 348;

const SALTOS: [number, number][] = [
  [F_SELETOR, 0],
  [80, 1],
  [94, 2],
  [F_RESPIRO, 1],
];

type Bloco = { col: number; x0: number; x1: number; yLand: number; parede: number | null; dir: -1 | 1 };
const BLOCOS: Bloco[] = [
  { col: 0, x0: 190, x1: 160, yLand: 84, parede: null, dir: -1 },
  { col: 0, x0: 194, x1: 198, yLand: 106, parede: 268, dir: 1 },
  { col: 0, x0: 186, x1: 228, yLand: 128, parede: null, dir: 1 },
  { col: 1, x0: 346, x1: 316, yLand: 84, parede: null, dir: -1 },
  { col: 1, x0: 342, x1: 352, yLand: 106, parede: 268, dir: -1 },
  { col: 1, x0: 350, x1: 386, yLand: 128, parede: 424, dir: 1 },
  { col: 2, x0: 502, x1: 534, yLand: 84, parede: null, dir: 1 },
  { col: 2, x0: 498, x1: 496, yLand: 106, parede: 424, dir: -1 },
  { col: 2, x0: 508, x1: 464, yLand: 128, parede: null, dir: -1 },
];
const BL = { w: 12, h: 7 };
const F_BLOCO0 = 148;
const P_HIT = 0.48;
const QUEDA = 18;
const GRAV = Easing.bezier(0.42, 0, 0.9, 0.55);

const hexPath = (cx: number, cy: number, hw: number, hh: number) =>
  `M${cx - hw} ${cy}L${cx - hw * 0.5} ${cy - hh}H${cx + hw * 0.5}L${cx + hw} ${cy}` +
  `L${cx + hw * 0.5} ${cy + hh}H${cx - hw * 0.5}Z`;

export const MotionUmaContaTresOrganizacoes: React.FC<
  z.infer<typeof motionUmaContaTresOrganizacoesSchema>
> = ({ durF, impactFrame, x, y, w, h, scrimOp, fadeOutF, rotuloA, rotuloB, rotuloC }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.2, pulse: 0.1 });
  const s = Math.min(w / D.w, h / D.h);
  const fade = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1;

  const scrimT = interpolate(frame, [0, 6], [0, 1], { ...clamp, easing: OUT });

  const chips = CHIP.cx.map((cx, i) => {
    const pouso = F_CHIPS + i * 4;
    const t = interpolate(frame, [pouso - 11, pouso], [0, 1], { ...clamp, easing: SUCK });
    const tPrev = interpolate(frame - 1, [pouso - 11, pouso], [0, 1], { ...clamp, easing: SUCK });
    const px = interpolate(t, [0, 1], [D.w - 24, cx]);
    return { cx, px, op: interpolate(t, [0, 0.18], [0, 1], clamp), blur: Math.min(9, (t - tPrev) * (D.w - 24 - cx) * 0.34) };
  });

  const trilhoT = interpolate(frame, [F_TRILHO, F_TRILHO + 10], [0, 1], { ...clamp, easing: SUCK });
  const noT = interpolate(frame, [F_TRILHO + 8, F_TRILHO + 17], [0, 1], { ...clamp, easing: SNAP });
  const juntaT = CHIP.cx.map((cx) =>
    interpolate(TRILHO.x0 + (TRILHO.x1 - TRILHO.x0) * trilhoT, [cx - 4, cx + 8], [0, 1], clamp),
  );

  const alvoX = (i: number) => CHIP.cx[i]! - 30;
  let selDe = { f: F_SELETOR, i: 0 };
  let selPara = { f: F_SELETOR, i: 0 };
  for (let k = 0; k < SALTOS.length; k++) {
    if (frame >= SALTOS[k]![0]) {
      selPara = { f: SALTOS[k]![0], i: SALTOS[k]![1] };
      selDe = { f: SALTOS[k]![0], i: k === 0 ? SALTOS[k]![1] : SALTOS[k - 1]![1] };
    }
  }
  const selT = interpolate(frame, [selPara.f, selPara.f + 3], [0, 1], { ...clamp, easing: SNAP });
  const selX = selDe.i === selPara.i ? alvoX(selPara.i) : interpolate(selT, [0, 1], [alvoX(selDe.i), alvoX(selPara.i)]);

  const desce = interpolate(frame, [F_SELETOR, F_SELETOR + 6], [0, 1], { ...clamp, easing: SNAP });
  const selPos = {
    x: interpolate(desce, [0, 1], [NO.x, selX]),
    y: interpolate(desce, [0, 1], [TRILHO.y, CHIP.cy]),
    op: interpolate(frame, [F_SELETOR, F_SELETOR + 3], [0, 1], clamp) * interpolate(frame, [F_SAIDA - 6, F_SAIDA], [1, 0.5], clamp),
  };

  const dim = interpolate(frame, [F_SELETOR, F_SELETOR + 4, F_CORPOS + 2, F_CORPOS + 8], [0, 1, 1, 0], clamp);
  const ativo = selPara.i;

  const corpos = POSES.map((pose, i) => {
    const t0 = F_CORPOS + i * 3;
    const t = interpolate(frame, [t0, t0 + 14], [0, 1], { ...clamp, easing: SNAP });
    const tPrev = interpolate(frame - 1, [t0, t0 + 14], [0, 1], { ...clamp, easing: SNAP });
    return { pose, t, op: interpolate(t, [0, 0.15], [0, 1], clamp), blur: Math.min(7, (t - tPrev) * 52) };
  });

  const paredeT = interpolate(frame, [F_PAREDES, F_PAREDES + 5], [0, 1], { ...clamp, easing: SNAP });
  const carga = interpolate(frame, [F_PAREDES + 6, impactFrame], [0, 1], { ...clamp, easing: OUT });
  const flashParede = interpolate(frame - impactFrame, [-2, 0, 5], [0, 1, 0], clamp);

  const blocos = BLOCOS.map((b, j) => {
    const t0 = F_BLOCO0 + j * 2;
    const p = interpolate(frame, [t0, t0 + QUEDA], [0, 1], { ...clamp, easing: GRAV });
    if (p <= 0) return null;
    const yq = interpolate(p, [0, 1], [TRILHO.y + 4, b.yLand]);

    const pouso = interpolate(frame, [t0 + QUEDA, t0 + QUEDA + 3, t0 + QUEDA + 7], [0, -5, 0], clamp);
    let px: number;
    let bate = 0;
    if (b.parede === null) {
      px = interpolate(p, [0, 1], [b.x0, b.x1]);
    } else {
      const xw = b.parede - b.dir * (BL.w / 2 + 4);
      if (p < P_HIT) px = interpolate(p, [0, P_HIT], [b.x0, xw], clamp);
      else px = interpolate(p, [P_HIT, 1], [xw, b.x1], { ...clamp, easing: SNAP });
      bate = interpolate(frame, [t0 + QUEDA * P_HIT, t0 + QUEDA * P_HIT + 1, t0 + QUEDA * P_HIT + 5], [0, 1, 0], clamp);
      if (p >= 1) bate = 0;
    }
    return { x: px, y: yq + pouso, op: interpolate(p, [0, 0.1], [0, 1], clamp), bate, xw: b.parede, col: b.col };
  });

  const acendeCol = COL.map((_, c) => {
    const base = F_BLOCO0 + (c * 3 + 2) * 2 + QUEDA;
    return Array.from({ length: 6 }, (_, i) =>
      interpolate(frame, [base + i * 3, base + i * 3 + 12], [0, 1], { ...clamp, easing: SUCK }),
    );
  });
  const pulsos = [((frame - F_CORPOS) % 48) / 48];

  const resp = interpolate(frame, [F_RESPIRO, F_RESPIRO + 2, F_RESPIRO + 4], [1, 1.03, 1], clamp);
  const saiX = interpolate(frame, [F_SAIDA, durF - 1], [0, -78], { ...clamp, easing: SUCK });

  const gold = KIN.gold;
  const cyan = KIN.cyan;
  const letras = [rotuloA, rotuloB, rotuloC];

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <ScrimBox
        x={x}
        y={y}
        w={w}
        h={h}
        fadeL={0}
        fadeT={0}
        fadeR={46}
        fadeB={24}
        op={scrimOp * scrimT * fade}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="u3g" std={2.6} />
          <GlowDefs id="u3gf" std={5} />
          <clipPath id="u3zona">
            <rect x={x} y={y} width={w} height={h} />
          </clipPath>
        </defs>
        <g clipPath="url(#u3zona)">
        <g
          transform={`translate(${x + imp.shakeX + saiX * s} ${y + imp.shakeY}) scale(${s})`}
          opacity={fade}
        >
          <g transform={`translate(${D.w / 2} ${D.h / 2}) scale(${resp * (1 + imp.pulse * 0.35)}) translate(${-D.w / 2} ${-D.h / 2})`}>
            {corpos.map((c, i) => {
              const brilho = Math.min(1, acendeCol[i]![5]!) * c.op;
              return brilho <= 0.02 ? null : (
                <ellipse
                  key={`glow${i}`}
                  cx={COL[i]!.x + COL[i]!.w / 2}
                  cy={COL[i]!.y + COL[i]!.h / 2}
                  rx={COL[i]!.w * 0.56}
                  ry={COL[i]!.h * 0.62}
                  fill={gold}
                  opacity={0.1 * brilho}
                  filter="url(#u3gf)"
                />
              );
            })}
            {corpos.map((c, i) =>
              c.op <= 0.01 ? null : (
                <g key={`corpo${i}`} style={c.blur > 0.2 ? { filter: `blur(${c.blur}px)` } : undefined}>
                  <Chassi
                    pose={c.pose}
                    estados={ESTADOS}
                    acende={acendeCol[i]}
                    nasce={c.t}
                    paredes={c.t}
                    trilhoOn={c.t}
                    busOn={c.t}
                    pulsos={pulsos}
                    pulse={0}
                    op={c.op}
                    telaPx={2.6}
                    glowId="u3g"
                  />
                </g>
              ),
            )}

            {paredeT > 0.01
              ? PAREDE.map((px, i) => {
                  const topo = interpolate(paredeT, [0, 1], [PAR_Y_BASE, PAR_Y_TOPO - 8 * (1 - paredeT)]);
                  const bat = blocos.reduce((m, b) => (b && b.xw === px ? Math.max(m, b.bate) : m), 0);
                  return (
                    <g key={`p${i}`}>
                      <line
                        x1={px}
                        x2={px}
                        y1={PAR_Y_BASE}
                        y2={topo}
                        stroke={cyan}
                        strokeWidth={7}
                        opacity={0.18 + 0.16 * carga}
                        strokeLinecap="round"
                      />
                      <line
                        x1={px}
                        x2={px}
                        y1={PAR_Y_BASE}
                        y2={topo}
                        stroke={cyan}
                        strokeWidth={2.4}
                        strokeLinecap="round"
                      />
                      {flashParede > 0.01 || bat > 0.02 ? (
                        <>
                          <line
                            x1={px}
                            x2={px}
                            y1={PAR_Y_BASE}
                            y2={topo}
                            stroke="#FFFFFF"
                            strokeWidth={11}
                            strokeLinecap="round"
                            opacity={Math.max(flashParede, bat * 0.8) * 0.3}
                          />
                          <line
                            x1={px}
                            x2={px}
                            y1={PAR_Y_BASE}
                            y2={topo}
                            stroke="#FFFFFF"
                            strokeWidth={3.4}
                            strokeLinecap="round"
                            opacity={Math.max(flashParede, bat * 0.8)}
                          />
                        </>
                      ) : null}
                    </g>
                  );
                })
              : null}

            {trilhoT > 0.01 ? (
              <>
                <line
                  x1={TRILHO.x0}
                  x2={TRILHO.x0 + (TRILHO.x1 - TRILHO.x0) * trilhoT}
                  y1={TRILHO.y}
                  y2={TRILHO.y}
                  stroke={gold}
                  strokeWidth={8}
                  strokeLinecap="round"
                  opacity={0.2}
                />
                <line
                  x1={TRILHO.x0}
                  x2={TRILHO.x0 + (TRILHO.x1 - TRILHO.x0) * trilhoT}
                  y1={TRILHO.y}
                  y2={TRILHO.y}
                  stroke={gold}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                />
              </>
            ) : null}
            {CHIP.cx.map((cx, i) =>
              juntaT[i]! <= 0.02 ? null : (
                <line
                  key={`j${i}`}
                  x1={cx}
                  x2={cx}
                  y1={TRILHO.y}
                  y2={TRILHO.y + 4 * juntaT[i]!}
                  stroke={gold}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
              ),
            )}
            {noT > 0.01 ? (
              <circle
                cx={NO.x}
                cy={TRILHO.y}
                r={NO.r * interpolate(noT, [0, 1], [0.3, 1])}
                fill={gold}
                filter="url(#u3g)"
              />
            ) : null}

            {chips.map((c, i) => {
              const on = ativo === i ? 1 : 0;
              const op = c.op * interpolate(dim * (1 - on), [0, 1], [1, 0.45], clamp);
              const fl = F_LETRA[i]!;
              const pulsoChip = interpolate(frame, [fl - 3, fl, fl + 6], [1, 1.18, 1], clamp);
              const opLetra = interpolate(frame, [fl, fl + 4], [0, 1], clamp);
              return (
                <g
                  key={`c${i}`}
                  opacity={op}
                  style={c.blur > 0.2 ? { filter: `blur(${c.blur}px)` } : undefined}
                >
                  <g transform={`translate(${c.px} ${CHIP.cy}) scale(${pulsoChip}) translate(${-c.px} ${-CHIP.cy})`}>
                    {on * dim > 0.02 ? (
                      <path d={hexPath(c.px, CHIP.cy, CHIP.hw, CHIP.hh)} fill={cyan} opacity={0.35 * dim} />
                    ) : null}
                    <path
                      d={hexPath(c.px, CHIP.cy, CHIP.hw, CHIP.hh)}
                      fill={KIN.bg}
                      fillOpacity={0.55}
                      stroke={cyan}
                      strokeWidth={1.6}
                      strokeLinejoin="round"
                      filter="url(#u3g)"
                    />
                    {opLetra > 0.01 ? (
                      <Etiqueta
                        texto={letras[i] ?? ""}
                        x={c.px}
                        y={CHIP.cy}
                        cor={gold}
                        corpo={30 / Math.max(0.2, s)}
                        op={opLetra}
                      />
                    ) : null}
                  </g>
                </g>
              );
            })}

            {blocos.map((b, j) =>
              !b ? null : (
                <g key={`bl${j}`} opacity={b.op}>
                  <rect
                    x={b.x - BL.w / 2}
                    y={b.y - BL.h / 2}
                    width={BL.w}
                    height={BL.h}
                    rx={1.5}
                    fill={KIN.green}
                    filter="url(#u3g)"
                  />
                  {b.bate > 0.02 && b.xw !== null ? (
                    <circle cx={b.xw} cy={b.y} r={9 * b.bate} fill="none" stroke={KIN.green} strokeWidth={2} opacity={b.bate} />
                  ) : null}
                </g>
              ),
            )}

            {selPos.op > 0.01 ? (
              <g opacity={selPos.op}>
                <path
                  d={`M${selPos.x} ${selPos.y - 8}L${selPos.x + 12} ${selPos.y}L${selPos.x} ${selPos.y + 8}Z`}
                  fill={gold}
                  filter="url(#u3g)"
                />
                <line
                  x1={selPos.x - 6}
                  x2={selPos.x}
                  y1={selPos.y}
                  y2={selPos.y}
                  stroke={gold}
                  strokeWidth={2}
                  opacity={0.6}
                />
              </g>
            ) : null}
          </g>
        </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
