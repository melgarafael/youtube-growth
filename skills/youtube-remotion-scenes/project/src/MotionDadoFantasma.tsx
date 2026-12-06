import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

export const dadoFantasmaSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),

  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),

  glifos: z.array(z.string()),

  fFantasma: z.array(z.number()),

  fSolido: z.array(z.number()),

  fLamina: z.number(),
  corFantasma: z.string(),
  opFantasma: z.number(),
  corReal: z.string(),
  corMoldura: z.string(),
});
type Props = z.infer<typeof dadoFantasmaSchema>;

const ST = { w: 580, h: 340 };
const INS = 10;
const CARD = { x: INS, w: ST.w - INS * 2, h: 90, passo: 115 };
const cardY = (i: number) => INS + i * CARD.passo;
const GLI = { cx: CARD.x + 46, dy: 45, tam: 50 };
const SEP = 104;
const SLOT = { x: 120, w: 438, dyTop: 14, h: 62 };
const LINHA = [
  { dy: 33, esp: 11 },
  { dy: 58, esp: 9 },
];

const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

type Run = { c: number; r: number; x: number; w: number };
const RUNS: Run[] = (() => {
  const out: Run[] = [];
  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 2; r++) {
      const lim = r === 0 ? SLOT.w : SLOT.w * (0.5 + rnd(c * 7 + 91) * 0.18);
      let x = 0;
      let k = 0;
      while (x < lim - 26 && k < 12) {
        const w = 28 + Math.floor(rnd(c * 31 + r * 17 + k * 3 + 5) * 54);
        if (x + w > lim) break;
        out.push({ c, r, x, w });
        x += w + 13 + Math.floor(rnd(c * 13 + r * 29 + k * 7 + 2) * 9);
        k++;
      }
    }
  }
  return out;
})();

export const MotionDadoFantasma: React.FC<Props> = ({
  impactFrame,
  durF,
  transparent,
  padLeft,
  padTop,
  escala,
  scrim,
  glifos,
  fFantasma,
  fSolido,
  fLamina,
  corFantasma,
  opFantasma,
  corReal,
  corMoldura,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.4,
    pulse: 0.1,
  });

  const fade = interpolate(frame, [0, 5, durF - 6, durF - 1], [0, 1, 1, 0], clamp);

  const nasce = (i: number) =>
    spring({
      frame: frame - i * 3,
      fps,
      config: { damping: 16, mass: 0.4, stiffness: 260 },
    });

  const varre = (f: number) => {
    const t = interpolate(f, [fLamina, impactFrame], [0, 1], clamp);
    return t * 0.55 + t * t * 0.45;
  };
  const lam = varre(frame);
  const lamAnt = varre(frame - 1);

  const yLam = interpolate(lam, [0, 1], [-6, 320], clamp);
  const velLam = Math.abs(lam - lamAnt) * 326;
  const lamOp =
    interpolate(frame, [fLamina, fLamina + 5], [0, 1], clamp) *
    interpolate(frame, [impactFrame + 2, impactFrame + 13], [1, 0], clamp);

  const janela = interpolate(frame, [100, 118, 140, 154], [0, 1, 1, 0], clamp);
  const desfoque = 0.25 + janela * 0.6;

  const respiro = 1 + Math.sin(frame * 0.11) * (0.003 + janela * 0.006);

  const SUGA_PX = 62;
  const sucOf = (c: number, f: number) =>
    interpolate(f, [impactFrame + c * 3, impactFrame + c * 3 + 9], [0, 1], {
      ...clamp,
      easing: SUCK,
    });

  const borrao = [0, 1, 2].map((c) => {
    const vel = Math.abs(sucOf(c, frame) - sucOf(c, frame - 1)) * SUGA_PX;
    return `${desfoque} ${desfoque + Math.min(7, vel * 0.7)}`;
  });

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      <ScrimBox
        x={padLeft - 60}
        y={padTop - 60}
        w={ST.w * escala + 60 + 130}
        h={ST.h * escala + 60 + 100}
        fadeL={60}
        fadeR={130}
        fadeT={60}
        fadeB={100}
        op={scrim * fade}
      />

      <div
        style={{
          position: "absolute",
          left: padLeft,
          top: padTop,
          width: ST.w,
          height: ST.h,
          transform: `scale(${escala})`,
          transformOrigin: "0 0",
          opacity: fade,
        }}
      >
        <svg width={ST.w} height={ST.h} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <GlowDefs id="dfGlow" std={2.2} />
            {borrao.map((sd, c) => (
              <filter key={c} id={`dfB${c}`} x="-30%" y="-90%" width="160%" height="280%">
                <feGaussianBlur stdDeviation={sd} />
              </filter>
            ))}
            <linearGradient id="dfRastro" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={corMoldura} stopOpacity={0} />
              <stop offset="100%" stopColor={corMoldura} stopOpacity={0.55} />
            </linearGradient>
            <clipPath id="dfPalco">
              <rect x={INS - 2} y={INS - 2} width={ST.w - (INS - 2) * 2} height={ST.h - (INS - 2) * 2} />
            </clipPath>
            {[0, 1, 2].map((c) => (
              <clipPath id={`dfSlot${c}`} key={c}>
                <rect x={SLOT.x} y={cardY(c) + SLOT.dyTop} width={SLOT.w} height={SLOT.h} />
              </clipPath>
            ))}
          </defs>

          <g clipPath="url(#dfPalco)">
            {[0, 1, 2].map((c) => {
              const v = nasce(c);
              const y = cardY(c);
              const fG = fFantasma[c] ?? 0;
              const fS = fSolido[c] ?? impactFrame + 11;

              const escreve = interpolate(frame, [fG, fG + 13], [0, 1], clamp);
              const suga = sucOf(c, frame);

              const enche = interpolate(frame, [fS, fS + 8], [0, 1], { ...clamp, easing: SNAP });
              const ric = spring({
                frame: frame - fS,
                fps,
                config: { damping: 9, mass: 0.35, stiffness: 240 },
              });
              const kick = interpolate(ric, [0, 0.4, 1], [0, 0.22, 0], clamp);
              const aceso = interpolate(frame, [fS - 2, fS + 6], [0, 1], clamp);

              const passa = interpolate(
                Math.abs(yLam - (y + CARD.h / 2)),
                [0, CARD.h * 0.7],
                [1, 0],
                clamp,
              ) * lamOp;

              return (
                <g
                  key={c}
                  opacity={interpolate(v, [0, 1], [0, 1])}
                  transform={`translate(${ST.w / 2} ${y + CARD.h / 2}) scale(${interpolate(
                    v,
                    [0, 1],
                    [0.84, 1],
                  ) * respiro}) translate(${-ST.w / 2} ${-(y + CARD.h / 2)})`}
                >
                  <rect
                    x={CARD.x}
                    y={y}
                    width={CARD.w}
                    height={CARD.h}
                    rx={9}
                    fill={KIN.bg}
                    fillOpacity={0.55}
                    stroke={corMoldura}
                    strokeOpacity={0.1 + passa * 0.2}
                    strokeWidth={12}
                  />
                  <rect
                    x={CARD.x}
                    y={y}
                    width={CARD.w}
                    height={CARD.h}
                    rx={9}
                    fill="none"
                    stroke={corMoldura}

                    strokeOpacity={0.4 - lamOp * 0.15 + aceso * 0.18}
                    strokeWidth={2.6}
                  />
                  <line
                    x1={SEP}
                    y1={y + 16}
                    x2={SEP}
                    y2={y + CARD.h - 16}
                    stroke={corMoldura}
                    strokeOpacity={0.3 + aceso * 0.25}
                    strokeWidth={2}
                  />

                  <g
                    transform={`translate(${GLI.cx} ${y + GLI.dy}) scale(${
                      1 + aceso * pulse * 1.6
                    }) translate(${-GLI.cx} ${-(y + GLI.dy)})`}
                  >
                    <Glifo
                      nome={glifos[c] ?? ""}
                      cor={corMoldura}
                      tam={GLI.tam}
                      x={GLI.cx}
                      y={y + GLI.dy}
                      peso={2}
                      opacidade={0.6 + aceso * 0.4}
                      filtro={aceso > 0.15 ? "url(#dfGlow)" : undefined}
                    />
                  </g>

                  <g clipPath={`url(#dfSlot${c})`}>
                    {suga < 0.99 && (
                      <g
                        opacity={opFantasma * (1 - suga)}
                        filter={`url(#dfB${c})`}
                        transform={`translate(0 ${suga * SUGA_PX})`}
                      >
                        {RUNS.filter((r) => r.c === c).map((r, i) => {
                          const L = LINHA[r.r];
                          const trem = Math.sin(frame * 0.9 + i * 1.7) * 0.9;
                          const trem2 = Math.cos(frame * 1.13 + i * 2.3) * 0.7;
                          const wVis = Math.min(r.w, Math.max(0, SLOT.w * escreve - r.x));
                          if (wVis <= 0.5) return null;
                          return (
                            <line
                              key={i}
                              x1={SLOT.x + r.x + trem}
                              y1={y + L.dy + trem2}
                              x2={SLOT.x + r.x + wVis + trem}
                              y2={y + L.dy + trem2}
                              stroke={corFantasma}
                              strokeWidth={L.esp * (1 - suga * 0.9)}
                              strokeDasharray="5 4.5"
                              strokeLinecap="butt"
                            />
                          );
                        })}
                      </g>
                    )}

                    {enche > 0.001 && (
                      <g filter="url(#dfGlow)">
                        {RUNS.filter((r) => r.c === c).map((r, i) => {
                          const wVis = Math.min(r.w, Math.max(0, SLOT.w * enche - r.x));
                          if (wVis <= 0.5) return null;
                          const L = LINHA[r.r];
                          const e = L.esp * (1 + kick);
                          return (
                            <rect
                              key={i}
                              x={SLOT.x + r.x}
                              y={y + L.dy - e / 2}
                              width={wVis}
                              height={e}
                              rx={e / 2}
                              fill={corReal}
                              fillOpacity={0.95}
                            />
                          );
                        })}
                      </g>
                    )}
                  </g>
                </g>
              );
            })}

            {lamOp > 0.01 && (
              <g opacity={lamOp}>
                <rect
                  x={CARD.x - 2}
                  y={yLam - Math.min(34, 6 + velLam * 2.2)}
                  width={CARD.w + 4}
                  height={Math.min(34, 6 + velLam * 2.2)}
                  fill="url(#dfRastro)"
                  opacity={Math.min(0.5, 0.12 + velLam / 60)}
                />
                <line
                  x1={CARD.x - 2}
                  y1={yLam}
                  x2={CARD.x + CARD.w + 2}
                  y2={yLam}
                  stroke={corMoldura}
                  strokeOpacity={0.22}
                  strokeWidth={11 + Math.min(9, velLam / 2.2)}
                  strokeLinecap="round"
                />
                <line
                  x1={CARD.x - 2}
                  y1={yLam}
                  x2={CARD.x + CARD.w + 2}
                  y2={yLam}
                  stroke={corMoldura}
                  strokeOpacity={0.98}
                  strokeWidth={3.4}
                  strokeLinecap="round"
                  filter="url(#dfGlow)"
                />
                {[CARD.x - 2, CARD.x + CARD.w + 2].map((px) => (
                  <circle key={px} cx={px} cy={yLam} r={4.6} fill={corMoldura} fillOpacity={0.95} />
                ))}
              </g>
            )}
          </g>
        </svg>
      </div>

      <div style={{ position: "absolute", left: padLeft + 290, top: padTop + 190, opacity: fade }}>
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={[corReal, corMoldura]}
          count={10}
          spread={52}
        />
      </div>

      {flash * fade > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: padLeft - 40,
            top: padTop - 40,
            width: ST.w * escala + 80,
            height: ST.h * escala + 80,
            background: `radial-gradient(50% 50% at 50% 50%, ${corReal}, transparent 64%)`,
            opacity: flash * fade * 0.55,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const dadoFantasmaDefaults: Props = {
  impactFrame: 191,
  durF: 256,
  transparent: true,
  padLeft: 40,
  padTop: 60,
  escala: 1,
  scrim: 0.9,
  glifos: ["etiquetapreco", "caixa", "pinolocal"],
  fFantasma: [56, 66, 99],
  fSolido: [202, 215, 232],
  fLamina: 154,
  corFantasma: "#9FB3C8",
  opFantasma: 0.55,
  corReal: KIN.gold,
  corMoldura: KIN.cyan,
};
