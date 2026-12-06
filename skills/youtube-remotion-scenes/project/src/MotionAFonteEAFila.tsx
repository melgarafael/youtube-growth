import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";

export const aFonteEAFilaSchema = z.object({
  durF: z.number().int().default(102),
  impactFrame: z.number().int().default(17),
  fase: z.enum(["agora", "fila"]).default("agora"),
  transparent: z.boolean().default(true),
  fadeOutF: z.number().int().default(8),
});
export type AFonteEAFilaProps = z.infer<typeof aFonteEAFilaSchema>;
export const aFonteEAFilaDefaults: AFonteEAFilaProps = aFonteEAFilaSchema.parse({});

const TURVA = "#5E6E7E";
const ARAME = KIN.ink;
const DECAI = 20;

type Geo = {
  sx: number; sy: number; bacW: number; bacH: number;
  canalY: number; cupTop: number; cupH: number; cupW: number; nodeY: number;
  cup0: number; passoX: number; n: number; cheios: number; r: number;
  k: number;
  bw: [number, number];
  zona: [number, number, number, number];
  flashR: number; respingo: number;
};

const GEO: Record<AFonteEAFilaProps["fase"], Geo> = {
  agora: {
    sx: 1478, sy: 152, bacW: 70, bacH: 44,
    canalY: 332, cupTop: 366, cupH: 72, cupW: 58, nodeY: 474,
    cup0: 1568, passoX: 122, n: 3, cheios: 0, r: 11, k: 1,
    bw: [34, 30], zona: [1380, 40, 520, 520], flashR: 92, respingo: 40,
  },
  fila: {
    sx: 300, sy: 300, bacW: 110, bacH: 64,
    canalY: 548, cupTop: 580, cupH: 96, cupW: 58, nodeY: 740,
    cup0: 404, passoX: 72, n: 20, cheios: 3, r: 12, k: 1.3,
    bw: [30, 7], zona: [0, 0, 1920, 1080], flashR: 165, respingo: 120,
  },
};

const mistura = (a: string, b: string, t: number) => {
  const cor = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [ar, ag, ab] = cor(a);
  const [br, bg, bb] = cor(b);
  const k = Math.max(0, Math.min(1, t));
  const m = (x: number, y: number) => Math.round(x + (y - x) * k);
  return `rgb(${m(ar, br)},${m(ag, bg)},${m(ab, bb)})`;
};

export const MotionAFonteEAFila: React.FC<AFonteEAFilaProps> = ({
  durF, impactFrame, fase, transparent, fadeOutF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = GEO[fase];

  const fadeIn = transparent ? interpolate(frame, [0, 6], [0, 1], { ...clamp, easing: SUCK }) : 1;
  const fadeOut = Math.pow(interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp), 2.2);
  const fade = fadeIn * fadeOut;
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.8, pulse: 0.055 });

  const a0 = fase === "agora" ? Math.max(2, impactFrame - 9) : 4;
  const janela = fase === "agora"
    ? Math.max(8, durF - a0 - 40)
    : Math.max(8, Math.round(durF * 0.55));
  const passoF = janela / Math.max(1, g.n - g.cheios - 1);
  const encheF = fase === "agora" ? 26 : 18;

  const cupX = (i: number) => g.cup0 + i * g.passoX;

  const pureza = (i: number) => Math.max(0.06, Math.min(1, 1 - Math.pow(i / DECAI, 1.3)));

  const abre = fase === "agora"
    ? interpolate(frame, [impactFrame - 9, impactFrame], [0, 1], { ...clamp, easing: SUCK })
    : 1;

  const aguaF = fase === "agora" ? impactFrame + 6 : -999;
  const afina = interpolate(frame, [0, durF * 0.78], [0, 1], clamp);
  const bw = (g.bw[0] + (g.bw[1] - g.bw[0]) * afina) * abre;
  const vel = fase === "agora" ? 1 : 1 - 0.58 * afina;

  const idx = g.cheios + (frame - a0) / passoF;
  const alvoX = cupX(Math.max(0, Math.min(idx, g.n - 1))) + g.cupW * 0.5;

  const alcance = fase === "agora"
    ? interpolate(frame, [impactFrame, aguaF], [0, 1], { ...clamp, easing: SUCK })
    : 1;
  const frenteX = g.sx + 14 + (alvoX - g.sx - 14) * alcance;
  const corFrente = mistura(TURVA, KIN.cyan, pureza(Math.max(0, Math.min(g.n - 1, idx))));

  const copos = Array.from({ length: g.n }, (_, i) => {
    const x = cupX(i);
    const p = pureza(i);
    const chega = i < g.cheios ? -40 : a0 + (i - g.cheios) * passoF;
    const ent = interpolate(frame, [chega, chega + 8], [0, 1], { ...clamp, easing: OUT });
    const desliza = interpolate(frame, [chega, chega + 11], [1, 0], { ...clamp, easing: SNAP });
    const de = Math.max(chega + 4, aguaF);
    const nivel = interpolate(frame, [de, de + encheF], [0, p], { ...clamp, easing: OUT });
    const acendeF = de + encheF;
    const aceso = p >= 0.9 && frame >= acendeF;
    const flare = aceso ? interpolate(frame, [acendeF, acendeF + 8], [1, 0], clamp) : 0;
    const enchendo = frame >= de - 1 && frame < acendeF + 2;
    const topo = g.cupTop + g.cupH - nivel * (g.cupH - 6);
    return { i, x, p, ent, dx: desliza * 46, nivel, topo, aceso, flare, enchendo };
  }).filter((c) => c.ent > 0.004);

  const ultimo = copos.length ? copos[copos.length - 1].x : cupX(0);

  const ix = fase === "agora" ? g.sx : cupX(0);
  const iy = fase === "agora" ? g.canalY : g.cupTop + g.cupH * 0.55;

  const ry = fase === "agora" ? g.canalY : g.cupTop - 10;

  const gotas = bw > 1.4
    ? Array.from({ length: 9 }, (_, i) => {
        const s = random(`fef-g${i}`);
        const t = (s + frame * (0.055 + 0.03 * random(`fef-v${i}`)) * (0.5 + vel)) % 1;
        return {
          i,
          x: g.sx + (random(`fef-x${i}`) - 0.5) * bw * 0.7,
          y: g.sy + 16 + t * (g.canalY - g.sy - 16),
          len: 14 + vel * 20,
          op: 0.45 + s * 0.5,
        };
      })
    : [];

  const pingos = abre <= 0.05 ? [] : copos.flatMap((c) =>
    !c.enchendo ? [] : [0, 1].map((j) => {
      const t = (random(`fef-f${c.i}${j}`) + frame * 0.1) % 1;
      return {
        k: `${c.i}-${j}`,
        x: c.x + c.dx,
        y: g.canalY + 4 + t * Math.max(8, c.topo - g.canalY),
        op: 0.4 + 0.6 * c.p,
      };
    }),
  );

  const esc = 1 + imp.pulse;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      {transparent ? null : <Vignette color={KIN.cyan} />}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <GlowDefs id="fef-glow" std={4} />
          <filter id="fef-halo" x="-8%" y="-14%" width="116%" height="128%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={7} result="hd" />
            <feGaussianBlur in="hd" stdDeviation={6} result="hb" />
            <feFlood floodColor={KIN.bg} floodOpacity={transparent ? 0.86 : 0.55} result="hf" />
            <feComposite in="hf" in2="hb" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter
            id="fef-gota-fio"
            filterUnits="userSpaceOnUse"
            x={g.sx - 60}
            y={g.sy}
            width={1980 - g.sx}
            height={g.cupTop + g.cupH + 40 - g.sy}
          >
            <feGaussianBlur stdDeviation={`0 ${(2.2 + vel * 2.4).toFixed(2)}`} />
          </filter>
          <linearGradient id="fef-jorro" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.95} />
            <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0.5} />
          </linearGradient>
          <linearGradient id="fef-calha" gradientUnits="userSpaceOnUse" x1={g.sx} x2={Math.max(g.sx + 2, frenteX)}>
            <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.95} />
            <stop offset="45%" stopColor={mistura(TURVA, KIN.cyan, 0.7)} stopOpacity={0.6} />
            <stop offset="100%" stopColor={corFrente} stopOpacity={0.2} />
          </linearGradient>
          <radialGradient id="fef-flash">
            <stop offset="0%" stopColor={fase === "agora" ? KIN.cyan : KIN.gold} stopOpacity={0.9} />
            <stop offset="100%" stopColor={fase === "agora" ? KIN.cyan : KIN.gold} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g
          transform={`translate(${imp.shakeX} ${imp.shakeY}) translate(${ix} ${iy}) scale(${esc}) translate(${-ix} ${-iy})`}
          opacity={fade}
        >
          <g filter="url(#fef-halo)">
            {copos.length ? (
              <line
                x1={cupX(0) - 8}
                y1={g.nodeY}
                x2={ultimo + 26}
                y2={g.nodeY}
                stroke={ARAME}
                strokeWidth={2 * g.k}
                strokeLinecap="round"
                opacity={0.28}
              />
            ) : null}

            <path
              d={`M ${g.sx - g.bacW} ${g.sy - g.bacH} L ${g.sx - g.bacW + 13} ${g.sy} L ${g.sx + g.bacW - 13} ${g.sy} L ${g.sx + g.bacW} ${g.sy - g.bacH}`}
              fill="none"
              stroke={ARAME}
              strokeWidth={6 * g.k}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={0.72}
            />
            <path
              d={`M ${g.sx - g.bacW + 9} ${g.sy - g.bacH * 0.42} L ${g.sx - g.bacW + 15} ${g.sy - 4} L ${g.sx + g.bacW - 15} ${g.sy - 4} L ${g.sx + g.bacW - 9} ${g.sy - g.bacH * 0.42} Z`}
              fill={KIN.cyan}
              opacity={0.34 + 0.12 * Math.sin(frame / 6)}
            />
            <path
              d={`M ${g.sx - 19} ${g.sy} L ${g.sx - 15} ${g.sy + 16} M ${g.sx + 19} ${g.sy} L ${g.sx + 15} ${g.sy + 16}`}
              stroke={ARAME}
              strokeWidth={5 * g.k}
              strokeLinecap="round"
              opacity={0.72}
            />

            {bw > 0.6 ? (
              <g filter="url(#fef-glow)">
                <path
                  d={`M ${g.sx - bw / 2} ${g.sy + 15} L ${g.sx + bw / 2} ${g.sy + 15} L ${g.sx + bw * 0.31} ${g.canalY} L ${g.sx - bw * 0.31} ${g.canalY} Z`}
                  fill="url(#fef-jorro)"
                />
              </g>
            ) : null}
            {gotas.length ? (
              <g filter="url(#fef-gota-fio)">
                {gotas.map((d) => (
                  <line
                    key={d.i}
                    x1={d.x}
                    y1={d.y - d.len}
                    x2={d.x}
                    y2={d.y}
                    stroke={KIN.cyan}
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    opacity={d.op * abre}
                  />
                ))}
              </g>
            ) : null}

            {abre > 0.02 && frenteX > g.sx + 6 ? (
              <path
                d={`M ${g.sx} ${g.canalY - 3.6} L ${frenteX} ${g.canalY - 1.4} L ${frenteX} ${g.canalY + 1.4} L ${g.sx} ${g.canalY + 3.6} Z`}
                fill="url(#fef-calha)"
                opacity={abre}
              />
            ) : null}

            {copos.map((c) => {
              const x = c.x + c.dx;
              const w = g.cupW / 2;
              const wb = w - 6;
              const base = g.cupTop + g.cupH;
              const h = c.nivel * (g.cupH - 6);
              const topo = base - h;

              const k = h / Math.max(1, g.cupH - 6);
              const wl = wb + (w - wb) * k;
              const cor = c.aceso ? KIN.gold : mistura(TURVA, KIN.cyan, c.p);
              const queda = c.enchendo && abre > 0.05;
              return (
                <g key={c.i} opacity={c.ent}>
                  <line
                    x1={x}
                    y1={base + 3}
                    x2={x}
                    y2={g.nodeY - g.r - 2}
                    stroke={ARAME}
                    strokeWidth={2 * g.k}
                    opacity={0.3}
                  />
                  {h > 1 ? (
                    <g filter={c.aceso ? "url(#fef-glow)" : undefined}>
                      <path
                        d={`M ${x - wl} ${topo} L ${x + wl} ${topo} L ${x + wb} ${base - 3} L ${x - wb} ${base - 3} Z`}
                        fill={cor}
                        opacity={c.aceso ? 1 : 0.55 + 0.4 * c.p}
                      />
                    </g>
                  ) : null}
                  <path
                    d={`M ${x - w} ${g.cupTop} L ${x - wb} ${base} L ${x + wb} ${base} L ${x + w} ${g.cupTop}`}
                    fill="none"
                    stroke={c.aceso ? KIN.gold : ARAME}
                    strokeWidth={(c.aceso ? 4.5 : 3.6) * g.k}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    opacity={c.aceso ? 1 : 0.62}
                  />
                  {c.flare > 0.01 ? (
                    <circle
                      cx={x}
                      cy={g.cupTop + g.cupH * 0.5}
                      r={g.cupW * (0.6 + 0.5 * (1 - c.flare))}
                      fill="url(#fef-flash)"
                      opacity={c.flare * 0.55}
                    />
                  ) : null}
                  {queda ? (
                    <g opacity={0.4 + 0.6 * c.p}>
                      <line
                        x1={x}
                        y1={g.canalY + 2}
                        x2={x}
                        y2={topo + 2}
                        stroke={mistura(TURVA, KIN.cyan, c.p)}
                        strokeWidth={(1.1 + 1.7 * c.p) * g.k}
                        strokeLinecap="round"
                      />
                    </g>
                  ) : null}
                  <circle
                    cx={x}
                    cy={g.nodeY}
                    r={g.r}
                    fill={KIN.bg}
                    stroke={c.aceso ? KIN.gold : ARAME}
                    strokeWidth={3 * g.k}
                    opacity={c.aceso ? 1 : 0.6}
                  />
                  <path
                    d={`M ${x - g.r - 4} ${g.nodeY + g.r + 13} Q ${x} ${g.nodeY + g.r + 1} ${x + g.r + 4} ${g.nodeY + g.r + 13}`}
                    fill="none"
                    stroke={c.aceso ? KIN.gold : ARAME}
                    strokeWidth={3 * g.k}
                    strokeLinecap="round"
                    opacity={c.aceso ? 0.95 : 0.6}
                  />
                </g>
              );
            })}
            {pingos.length ? (
              <g filter="url(#fef-gota-fio)">
                {pingos.map((q) => (
                  <line
                    key={q.k}
                    x1={q.x}
                    y1={q.y - 18}
                    x2={q.x}
                    y2={q.y}
                    stroke="#CFF6FA"
                    strokeWidth={4.6 * g.k}
                    strokeLinecap="round"
                    opacity={q.op}
                  />
                ))}
              </g>
            ) : null}
          </g>

          {imp.flash > 0.004 ? (
            <circle cx={ix} cy={iy} r={g.flashR} fill="url(#fef-flash)" opacity={imp.flash * 0.8 * fade} />
          ) : null}
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: g.zona[0],
          top: g.zona[1],
          width: g.zona[2],
          height: g.zona[3],
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div style={{ position: "absolute", left: ix - g.zona[0], top: ry - g.zona[1], width: 0, height: 0 }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[KIN.cyan, KIN.gold]}
            count={fase === "agora" ? 10 : 16}
            spread={g.respingo}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
