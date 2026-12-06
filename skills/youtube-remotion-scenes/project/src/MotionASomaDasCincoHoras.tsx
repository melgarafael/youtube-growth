import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const aSomaDasCincoHorasSchema = z.object({
  durF: z.number().default(372),

  impactFrame: z.number().default(12),
  transparent: z.boolean().optional(),

  zona: z.array(z.number()).length(4).default([460, 300, 760, 840]),

  reguaX: z.array(z.number()).length(2).default([696, 744]),
  reguaY: z.array(z.number()).length(2).default([348, 800]),

  alturas: z.array(z.number()).default([24, 34, 28, 40, 20, 30, 36, 26, 32, 22, 38, 30, 34, 34]),

  frameBarras: z.array(z.number()).default([12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 82, 103]),

  barrasFortes: z.array(z.number()).default([12, 13]),
  quedaF: z.number().default(10),
  frameRotuloHoras: z.number().default(28),
  frameSaiHoras: z.number().default(186),
  frameFolha: z.number().default(199),
  framePecas: z.array(z.number()).default([262, 274, 291]),

  frameSugaPecas: z.number().default(318),
  sugaF: z.number().default(12),
  frameFatias: z.number().default(331),
  framePico: z.number().default(337),
  fatias: z.number().default(6),

  fatiaAcesa: z.number().default(4),
  contornoDurF: z.number().default(12),

  rotuloHoras: z.string().default(""),
  rotuloModulo: z.string().default(""),
  rotuloPx: z.number().default(32),
  corRegua: z.string().default(KIN.gold),
  corBarra: z.string().default(KIN.cyan),
  corPeca: z.string().default(KIN.gold),
  fadeInF: z.number().default(8),
  fadeOutF: z.number().default(10),
});
export type ASomaDasCincoHorasProps = z.infer<typeof aSomaDasCincoHorasSchema>;

const queda = (frame: number, start: number, dur: number, de: number, para: number) => {
  const f = (k: number) =>
    interpolate(k, [start, start + dur], [de, para], { ...clamp, easing: SUCK });
  return { y: f(frame), vel: Math.abs(f(frame) - f(frame - 1)) };
};

const quique = (frame: number, land: number, amp: number, dur = 16) => {
  const u = (frame - land) / dur;
  if (u < 0 || u > 1.9) return 0;
  return amp * Math.exp(-2.7 * u) * Math.cos(8.6 * u);
};

const traco = (t: number) => ({
  pathLength: 1,
  strokeDasharray: 1,
  strokeDashoffset: Math.max(0, 1 - t),
});

const CARC = "M16 8 L174 8 L184 18 L184 294 L174 304 L16 304 L6 294 L6 18 Z";
const BAIAS = Array.from({ length: 6 }, (_, i) => ({
  x: 18,
  y: 24 + i * 46.33,
  w: 154,
  h: 40.33,
}));

export const MotionASomaDasCincoHoras: React.FC<ASomaDasCincoHorasProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fIn = Math.max(2, Math.min(p.fadeInF, p.durF - 6));
  const fOut = Math.max(fIn + 1, p.durF - Math.max(6, p.fadeOutF));
  const fade = interpolate(frame, [0, fIn, fOut, p.durF - 1], [0, 1, 1, 0], clamp);

  const [zx0, zy0, zx1, zy1] = p.zona as [number, number, number, number];
  const [rx0, rx1] = p.reguaX as [number, number];
  const [ry0, ry1] = p.reguaY as [number, number];
  const rw = rx1 - rx0;
  const rcx = (rx0 + rx1) / 2;

  const LX1 = rx0 - 4;
  const LX0 = zx0 + 22;
  const LW = LX1 - LX0;
  const FOLHA = { x: LX0 + 18, y: zy0 + 20, w: LW - 18, h: 120 };
  const FCX = FOLHA.x + FOLHA.w / 2;
  const FCY = FOLHA.y + FOLHA.h / 2;
  const PECA_H = 100;
  const pecaTop = (i: number) => zy0 + 164 + i * 124;
  const CONT = { x: LX0 + 44, y: zy0 + 300, w: 120, h: 208 };

  const tRegua = interpolate(frame, [0, p.impactFrame], [0, 1], { ...clamp, easing: OUT });

  const barras = p.alturas.map((h, i) => {
    const start = p.frameBarras[i] ?? 0;
    const forte = p.barrasFortes.includes(i);
    const acima = p.alturas.slice(0, i).reduce((a, b) => a + b, 0);
    const alvo = ry1 - acima - h;
    const nasce = Math.max(zy0 + 8, ry0 - 40);
    const { y, vel } = queda(frame, start, p.quedaF, nasce, alvo);
    const land = start + p.quedaF;
    const q = quique(frame, land, forte ? 9 : 5);
    const nasceu = frame >= start;
    const ap = interpolate(frame - start, [0, 3], [0, 1], clamp);
    return { h, y: y + q, vel, nasceu, ap, forte, alvo, land, i };
  });
  const preenchido = barras.reduce((a, b) => (frame >= b.land ? a + b.h : a), 0);
  const topoColuna = ry1 - preenchido;

  const apHoras =
    interpolate(frame - p.frameRotuloHoras, [0, 4], [0, 1], clamp) *
    interpolate(frame - p.frameSaiHoras, [0, 12], [1, 0], clamp);
  const yHoras = Math.max(zy0 + 24, topoColuna - 24);

  const tFolha = interpolate(frame - p.frameFolha, [0, 14], [0, 1], { ...clamp, easing: SUCK });
  const dxFolha = (1 - tFolha) * -40;
  const tSuga = interpolate(frame - p.frameSugaPecas, [0, p.sugaF], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const apFolha = interpolate(frame - p.frameFolha, [0, 8], [0, 1], clamp) * (1 - tSuga);
  const escFolha = interpolate(tFolha, [0, 1], [0.72, 1]) * interpolate(tSuga, [0, 1], [1, 0.12]);

  const pecas = p.framePecas.slice(0, 3).map((start, i) => {
    const t = interpolate(frame - start, [0, 9], [0, 1], { ...clamp, easing: SNAP });
    const cx0 = FCX;
    const cy0 = FCY;
    const cx1 = LX0 + LW / 2;
    const cy1 = pecaTop(i) + PECA_H / 2;
    const q = quique(frame, start + 9, 7);
    return {
      i,
      cx: cx0 + (cx1 - cx0) * t,
      cy: cy0 + (cy1 - cy0) * t + q,
      esc: interpolate(t, [0, 1], [0.4, 1]) * interpolate(tSuga, [0, 1], [1, 0.12]),
      ap: interpolate(frame - start, [0, 5], [0, 1], clamp) * (1 - tSuga),
    };
  });

  const tFatias = interpolate(frame - p.frameFatias, [0, 8], [0, 1], { ...clamp, easing: OUT });
  const sliceH = (ry1 - ry0) / p.fatias;
  const acesaTop = ry1 - p.fatiaAcesa * sliceH;
  const acesaCy = acesaTop + sliceH / 2;
  const tAcesa = interpolate(frame, [p.framePico - 4, p.framePico], [0, 1], { ...clamp, easing: OUT });
  const apagam = interpolate(frame, [p.framePico - 4, p.framePico + 6], [1, 0.3], clamp);
  const dimBarras = interpolate(frame - p.frameFatias, [0, 10], [1, 0.16], clamp);

  const apModulo = interpolate(frame, [p.framePico - 5, p.framePico], [0, 1], clamp);
  const tContorno = interpolate(
    frame - p.framePico,
    [0, p.contornoDurF],
    [0, 1],
    { ...clamp, easing: OUT },
  );
  const escCont = CONT.h / 330;

  const pico = useImpact(frame, fps, p.framePico - 2, { shake: 3, pulse: 0.1, flashDur: 9 });
  const inicio = useImpact(frame, fps, p.impactFrame, { shake: 1.4, pulse: 0, flashDur: 6 });
  const shakeX = pico.shakeX + inicio.shakeX;
  const shakeY = pico.shakeY + inicio.shakeY;

  const fagulhas = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + 0.4;
    const u = (frame - p.framePico - (i % 3)) / 22;
    if (u < 0 || u > 1) return null;
    const e = 1 - Math.pow(1 - u, 3);
    return {

      x: rcx + (Math.cos(a) * 0.5 - 0.35) * (40 + (i % 3) * 26) * e,
      y: acesaCy + Math.sin(a) * (34 + (i % 4) * 20) * e - 14 * e,
      r: 4.5 * (1 - 0.7 * u),
      op: interpolate(u, [0, 0.18, 1], [0, 1, 0], clamp),
    };
  });

  const G = p.corRegua;
  const C = p.corBarra;
  const linhasFolha = [150, 168, 120, 160, 96];
  const folhaTx = dxFolha + (rcx - FCX) * tSuga;

  return (
    <AbsoluteFill style={{ opacity: fade, fontFamily: SANS }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <defs>
          <GlowDefs id="somaGlow" std={4} />
          <GlowDefs id="somaGlowF" std={9} />
          <clipPath id="somaZona">
            <rect x={zx0} y={zy0} width={zx1 - zx0} height={zy1 - zy0} />
          </clipPath>
          <linearGradient id="somaRastro" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={p.corBarra} stopOpacity={0.34} />
            <stop offset="100%" stopColor={p.corBarra} stopOpacity={0} />
          </linearGradient>
          <radialGradient id="somaFlash">
            <stop offset="0%" stopColor={G} stopOpacity={0.9} />
            <stop offset="60%" stopColor={G} stopOpacity={0.12} />
            <stop offset="100%" stopColor={G} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g clipPath="url(#somaZona)">
         <g transform={`translate(${shakeX} ${shakeY})`}>
          <g opacity={apagam}>
            <path
              d={`M${rx0} ${ry0} H${rx1} V${ry1} H${rx0} Z`}
              fill="none"
              stroke={G}
              strokeWidth={3}
              strokeLinejoin="round"
              {...traco(tRegua)}
            />
            {Array.from({ length: p.fatias - 1 }, (_, k) => {
              const y = ry1 - (k + 1) * sliceH;
              return (
                <line
                  key={`t${k}`}
                  x1={rx1}
                  y1={y}
                  x2={rx1 + 10}
                  y2={y}
                  stroke={G}
                  strokeWidth={2}
                  opacity={0.4 * tRegua}
                />
              );
            })}
          </g>

          <g opacity={dimBarras}>
            {barras.map((b) =>
              !b.nasceu ? null : (
                <g key={`b${b.i}`} opacity={b.ap}>
                  {b.vel > 0.8 ? (
                    <rect
                      x={rx0 + 5}
                      y={Math.max(zy0 + 8, b.y - b.vel * 2.4)}
                      width={rw - 10}
                      height={Math.max(0, b.y - Math.max(zy0 + 8, b.y - b.vel * 2.4))}
                      fill="url(#somaRastro)"
                    />
                  ) : null}
                  <rect
                    x={rx0 + 5}
                    y={b.y}
                    width={rw - 10}
                    height={b.h}
                    fill={C}
                    fillOpacity={b.forte ? 0.5 : 0.36}
                    stroke={C}
                    strokeWidth={1.6}
                    strokeOpacity={0.85}
                  />
                  <rect x={rx0 + 5} y={b.y} width={rw - 10} height={2.6} fill={C} />
                </g>
              ),
            )}
          </g>

          {preenchido > 0 && frame < p.frameFatias ? (
            <line
              x1={rx0 - 7}
              y1={topoColuna}
              x2={rx1 + 7}
              y2={topoColuna}
              stroke={C}
              strokeWidth={3.5}
              filter="url(#somaGlow)"
              opacity={0.95}
            />
          ) : null}

          {apHoras > 0.01 && p.rotuloHoras ? (
            <g opacity={apHoras}>
              <line
                x1={LX1 - 4}
                y1={yHoras}
                x2={rx0 - 6}
                y2={yHoras}
                stroke={G}
                strokeWidth={2}
                opacity={0.55}
              />
              <text
                x={LX1 - 14}
                y={yHoras}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize={p.rotuloPx}
                fontWeight={800}
                fill={G}
                letterSpacing={0.5}
              >
                {p.rotuloHoras}
              </text>
            </g>
          ) : null}

          {apFolha > 0.01 ? (
            <g
              opacity={apFolha}
              transform={`translate(${folhaTx} 0) translate(${FCX} ${FCY}) scale(${escFolha}) translate(${-FCX} ${-FCY})`}
            >
              <rect
                x={FOLHA.x}
                y={FOLHA.y}
                width={FOLHA.w}
                height={FOLHA.h}
                rx={6}
                fill="none"
                stroke={G}
                strokeWidth={2.5}
              />
              {linhasFolha.map((w, k) => (
                <line
                  key={`l${k}`}
                  x1={FOLHA.x + 16}
                  y1={FOLHA.y + 26 + k * 20}
                  x2={FOLHA.x + 16 + w}
                  y2={FOLHA.y + 26 + k * 20}
                  stroke={G}
                  strokeWidth={3}
                  opacity={0.5}
                />
              ))}
            </g>
          ) : null}

          {pecas.map((pc) =>
            pc.ap <= 0.01 ? null : (
              <g
                key={`p${pc.i}`}
                opacity={pc.ap}
                transform={`translate(${pc.cx + (rcx - pc.cx) * tSuga} ${pc.cy}) scale(${pc.esc})`}
              >
                <rect
                  x={-105}
                  y={-50}
                  width={210}
                  height={100}
                  rx={7}
                  fill="none"
                  stroke={G}
                  strokeWidth={2.5}
                />
                {pc.i === 0 ? (
                  <>
                    <rect x={-92} y={-36} width={100} height={24} rx={11} fill="none" stroke={C} strokeWidth={2.4} />
                    <rect x={-6} y={-6} width={96} height={24} rx={11} fill={C} fillOpacity={0.22} stroke={C} strokeWidth={2.4} />
                    <rect x={-92} y={24} width={78} height={24} rx={11} fill="none" stroke={C} strokeWidth={2.4} />
                  </>
                ) : null}
                {pc.i === 1 ? (
                  <>
                    {[[-76, -30], [76, -30], [-76, 30], [76, 30]].map(([hx, hy], k) => (
                      <g key={`h${k}`}>
                        <line x1={0} y1={0} x2={hx} y2={hy} stroke={C} strokeWidth={2.4} opacity={0.8} />
                        <circle cx={hx} cy={hy} r={10} fill="none" stroke={C} strokeWidth={2.4} />
                      </g>
                    ))}
                    <circle cx={0} cy={0} r={19} fill="none" stroke={G} strokeWidth={3} />
                    <circle cx={0} cy={0} r={6} fill={C} />
                  </>
                ) : null}
                {pc.i === 2 ? (
                  <>
                    <line x1={-94} y1={40} x2={94} y2={40} stroke={G} strokeWidth={2.8} />
                    {[30, 48, 64, 80].map((h, k) => (
                      <rect
                        key={`c${k}`}
                        x={-92 + k * 52}
                        y={40 - h}
                        width={34}
                        height={h}
                        fill={C}
                        fillOpacity={0.3}
                        stroke={C}
                        strokeWidth={2.2}
                      />
                    ))}
                  </>
                ) : null}
              </g>
            ),
          )}

          {tFatias > 0.01
            ? Array.from({ length: p.fatias - 1 }, (_, k) => {
                const y = ry1 - (k + 1) * sliceH;
                const t = interpolate(tFatias, [k * 0.09, k * 0.09 + 0.5], [0, 1], clamp);
                return (
                  <path
                    key={`f${k}`}
                    d={`M${rx0} ${y} H${rx1}`}
                    stroke={G}
                    strokeWidth={2}
                    opacity={apagam}
                    {...traco(t)}
                  />
                );
              })
            : null}

          {tAcesa > 0.01 ? (
            <g
              transform={`translate(${rcx} ${acesaCy}) scale(${1 + pico.pulse}) translate(${-rcx} ${-acesaCy})`}
            >
              <rect
                x={rx0 + 2}
                y={acesaTop + 2}
                width={rw - 4}
                height={sliceH - 4}
                fill={G}
                fillOpacity={0.82 * tAcesa}
                stroke={G}
                strokeWidth={3}
                filter="url(#somaGlow)"
              />
            </g>
          ) : null}

          {fagulhas.map((fg, k) =>
            !fg || fg.op <= 0.02 ? null : (
              <circle key={`fg${k}`} cx={fg.x} cy={fg.y} r={fg.r} fill={G} opacity={fg.op} />
            ),
          )}

          {apModulo > 0.01 && p.rotuloModulo ? (
            <g opacity={apModulo}>
              <line
                x1={LX1 - 6}
                y1={acesaCy}
                x2={rx0 - 2}
                y2={acesaCy}
                stroke={G}
                strokeWidth={2.4}
              />
              <text
                x={LX1 - 16}
                y={acesaCy}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize={p.rotuloPx}
                fontWeight={800}
                fill={G}
                letterSpacing={0.5}
              >
                {p.rotuloModulo}
              </text>
            </g>
          ) : null}

          {tContorno > 0.01 ? (
            <>
              <path
                d={`M${rx0 - 2} ${acesaCy} V${CONT.y - 22} H${CONT.x + CONT.w / 2} V${CONT.y}`}
                fill="none"
                stroke={G}
                strokeWidth={2.4}
                {...traco(Math.min(1, tContorno * 2.6))}
              />
              <g
                transform={`translate(${CONT.x} ${CONT.y}) scale(${escCont})`}
                filter="url(#somaGlow)"
              >
                <path
                  d={CARC}
                  fill="none"
                  stroke={G}
                  strokeWidth={5}
                  strokeLinejoin="round"
                  {...traco(interpolate(tContorno, [0.1, 0.55], [0, 1], clamp))}
                />
                <path
                  d={`M6 316 H184 M95 16 V306`}
                  fill="none"
                  stroke={C}
                  strokeWidth={4}
                  opacity={0.8}
                  {...traco(interpolate(tContorno, [0.35, 0.75], [0, 1], clamp))}
                />
                {BAIAS.map((b, k) => (
                  <rect
                    key={`ba${k}`}
                    x={b.x}
                    y={b.y}
                    width={b.w}
                    height={b.h}
                    fill="none"
                    stroke={G}
                    strokeWidth={3.5}
                    opacity={0.7}
                    {...traco(
                      interpolate(tContorno, [0.5 + k * 0.05, 0.78 + k * 0.05], [0, 1], clamp),
                    )}
                  />
                ))}
              </g>
            </>
          ) : null}

          {inicio.flash > 0.01 ? (
            <ellipse
              cx={rcx}
              cy={ry1 - 60}
              rx={36}
              ry={100}
              fill="url(#somaFlash)"
              opacity={inicio.flash * 0.6}
              style={{ mixBlendMode: "screen" }}
            />
          ) : null}
          {pico.flash > 0.01 ? (
            <>
              <ellipse
                cx={(zx0 + zx1) / 2}
                cy={acesaCy}
                rx={(zx1 - zx0 - 4) / 2}
                ry={150}
                fill="url(#somaFlash)"
                opacity={pico.flash * 0.85}
                style={{ mixBlendMode: "screen" }}
              />
              <ellipse
                cx={rcx}
                cy={acesaCy}
                rx={36}
                ry={190}
                fill="url(#somaFlash)"
                opacity={pico.flash}
                style={{ mixBlendMode: "screen" }}
              />
            </>
          ) : null}
         </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const aSomaDasCincoHorasDefaults: ASomaDasCincoHorasProps = {
  durF: 372,
  impactFrame: 12,
  transparent: true,
  zona: [460, 300, 760, 840],
  reguaX: [696, 744],
  reguaY: [348, 800],
  alturas: [24, 34, 28, 40, 20, 30, 36, 26, 32, 22, 38, 30, 34, 34],
  frameBarras: [12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 82, 103],
  barrasFortes: [12, 13],
  quedaF: 10,
  frameRotuloHoras: 28,
  frameSaiHoras: 186,
  frameFolha: 199,
  framePecas: [262, 274, 291],
  frameSugaPecas: 318,
  sugaF: 12,
  frameFatias: 331,
  framePico: 337,
  fatias: 6,
  fatiaAcesa: 4,
  contornoDurF: 12,
  rotuloHoras: "",
  rotuloModulo: "",
  rotuloPx: 32,
  corRegua: KIN.gold,
  corBarra: KIN.cyan,
  corPeca: KIN.gold,
  fadeInF: 8,
  fadeOutF: 10,
};
