import React from "react";
import {
  AbsoluteFill,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

export const acervoDoSeuNegocioSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),

  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),

  fFantasma: z.array(z.number()),

  fVibra: z.number(),

  fFolha: z.array(z.number()),

  fEmpurra: z.number(),

  fAcende: z.number(),

  fLamina: z.number(),

  fMoldura: z.number(),
  corFantasma: z.string(),
  corFantasmaIni: z.string(),
  opFantasma: z.number(),
  corReal: z.string(),
  corMoldura: z.string(),
});
type Props = z.infer<typeof acervoDoSeuNegocioSchema>;

const ST = { w: 432, h: 456 };
const INS = 26;

const FADE = { l: 26, t: 26, r: 76, b: 80 };
const FR = { x: 30, y: 30, w: 330, h: 350 };
const CARD = { x: 132, w: 220, h: 48, passo: 64 };
const cardY = (i: number) => 53 + i * CARD.passo;
const SPINE = { dx: 5, dy: 9, w: 5, h: 30 };
const SLOT = { dx: 18, w: 190, h: 40, dyTop: 4 };
const LINHA = [
  { dy: 17, esp: 6.5 },
  { dy: 32, esp: 5.5 },
];

const FOLHA = { w: 76, h: 52, right: CARD.x - 4 };
const folhaY = (i: number) => cardY(i) + CARD.h / 2;

const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

type Run = { c: number; r: number; x: number; w: number };
const RUNS: Run[] = (() => {
  const out: Run[] = [];
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 2; r++) {
      const lim = r === 0 ? SLOT.w : SLOT.w * (0.48 + rnd(c * 7 + 91) * 0.24);
      let x = 0;
      let k = 0;
      while (x < lim - 20 && k < 10) {
        const w = 20 + Math.floor(rnd(c * 31 + r * 17 + k * 3 + 5) * 40);
        if (x + w > lim) break;
        out.push({ c, r, x, w });
        x += w + 10 + Math.floor(rnd(c * 13 + r * 29 + k * 7 + 2) * 8);
        k++;
      }
    }
  }
  return out;
})();

export const MotionP2AcervoDoSeuNegocio: React.FC<Props> = ({
  impactFrame,
  durF,
  transparent,
  padLeft,
  padTop,
  escala,
  scrim,
  fFantasma,
  fVibra,
  fFolha,
  fEmpurra,
  fAcende,
  fLamina,
  fMoldura,
  corFantasma,
  corFantasmaIni,
  opFantasma,
  corReal,
  corMoldura,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.2,
    pulse: 0.11,
  });

  const fade = interpolate(frame, [0, 6, durF - 5, durF - 1], [0, 1, 1, 0], clamp);

  const nasce = (i: number) =>
    spring({ frame: frame - i * 3, fps, config: { damping: 16, mass: 0.4, stiffness: 250 } });

  const vibra = interpolate(frame, [fVibra, fVibra + 8, fVibra + 34, fVibra + 50], [0, 1, 1, 0.35], clamp);
  const corGhost = interpolateColors(
    interpolate(frame, [fVibra - 2, fVibra + 14], [0, 1], clamp),
    [0, 1],
    [corFantasmaIni, corFantasma],
  );

  const respiro = 1 + Math.sin(frame * 0.1) * (0.0025 + vibra * 0.0035);

  const varre = (f: number) => {
    const t = interpolate(f, [fLamina, impactFrame], [0, 1], clamp);
    return t * 0.55 + t * t * 0.45;
  };
  const lam = varre(frame);
  const velLam = Math.abs(lam - varre(frame - 1)) * 340;
  const yLam = interpolate(lam, [0, 1], [FR.y + 10, cardY(4) + CARD.h + 4], clamp);
  const lamOp =
    interpolate(frame, [fLamina, fLamina + 5], [0, 1], clamp) *
    interpolate(frame, [impactFrame + 2, impactFrame + 13], [1, 0], clamp);

  const aceso = interpolate(frame, [fAcende, fAcende + 10], [0, 1], clamp);
  const pulsoMaq = aceso * (0.5 + 0.5 * Math.sin((frame - fAcende) * 0.28));

  const SUGA_PX = 46;
  const sucOf = (c: number, f: number) =>
    interpolate(f, [impactFrame - 22 + c * 3, impactFrame - 12 + c * 3], [0, 1], {
      ...clamp,
      easing: SUCK,
    });
  const borrao = [0, 1, 2, 3, 4].map((c) => {
    const vel = Math.abs(sucOf(c, frame) - sucOf(c, frame - 1)) * SUGA_PX;
    const base = 0.22 + vibra * 0.5;
    return `${base} ${base + Math.min(6, vel * 0.8)}`;
  });

  const PERIM = (FR.w + FR.h) * 2;
  const fecha = interpolate(frame, [fMoldura, fMoldura + 14], [0, 1], { ...clamp, easing: OUT });

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,

        clipPath: `inset(${padTop}px ${1920 - (padLeft + ST.w * escala)}px ${
          1080 - (padTop + ST.h * escala)
        }px ${padLeft}px)`,
      }}
    >
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
      <ScrimBox
        x={padLeft}
        y={padTop}
        w={ST.w}
        h={ST.h}
        fadeL={FADE.l}
        fadeR={FADE.r}
        fadeT={FADE.t}
        fadeB={FADE.b}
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
            <GlowDefs id="acGlow" std={2.2} />
            {borrao.map((sd, c) => (
              <filter key={c} id={`acB${c}`} x="-40%" y="-120%" width="180%" height="340%">
                <feGaussianBlur stdDeviation={sd} />
              </filter>
            ))}
            <linearGradient id="acRastro" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={corMoldura} stopOpacity={0} />
              <stop offset="100%" stopColor={corMoldura} stopOpacity={0.55} />
            </linearGradient>
            <clipPath id="acPalco">
              <rect x={INS - 12} y={INS - 12} width={ST.w - (INS - 12) * 2} height={ST.h - (INS - 12) * 2} />
            </clipPath>
            {[0, 1, 2, 3, 4].map((c) => (
              <clipPath id={`acSlot${c}`} key={c}>
                <rect
                  x={CARD.x + SLOT.dx}
                  y={cardY(c) + SLOT.dyTop}
                  width={SLOT.w}
                  height={SLOT.h}
                />
              </clipPath>
            ))}
          </defs>

          <g clipPath="url(#acPalco)">
            {[0, 1, 2, 3].map((i) => {
              const fIn = fFolha[i] ?? 0;
              const chega = spring({
                frame: frame - fIn,
                fps,
                config: { damping: 18, mass: 0.5, stiffness: 150 },
              });

              const emp = interpolate(
                frame,
                [fEmpurra + i * 4, fEmpurra + i * 4 + 14],
                [0, 1],
                { ...clamp, easing: SUCK },
              );
              const x0 = -FOLHA.w - 30;
              const xPark = FOLHA.right - FOLHA.w;
              const x = interpolate(chega, [0, 1], [x0, xPark]) + emp * (CARD.x + CARD.w * 0.5 - xPark - FOLHA.w * 0.5);
              const y = folhaY(i) - FOLHA.h / 2;
              const s = interpolate(emp, [0, 1], [1, 0.14]);
              const op = interpolate(chega, [0, 0.25], [0, 1], clamp) * interpolate(emp, [0.55, 1], [1, 0], clamp);
              if (op <= 0.01) return null;
              const velIn = Math.abs(chega - spring({ frame: frame - fIn - 1, fps, config: { damping: 18, mass: 0.5, stiffness: 150 } })) * Math.abs(xPark - x0);
              const velEmp = Math.abs(emp - interpolate(frame - 1, [fEmpurra + i * 4, fEmpurra + i * 4 + 14], [0, 1], { ...clamp, easing: SUCK })) * 210;
              const blur = Math.min(7, (velIn + velEmp) * 0.16);
              return (
                <g
                  key={i}
                  opacity={op}
                  transform={`translate(${x + FOLHA.w / 2} ${y + FOLHA.h / 2}) scale(${s}) translate(${-(x + FOLHA.w / 2)} ${-(y + FOLHA.h / 2)})`}
                  filter={blur > 0.35 ? `url(#acB${i})` : undefined}
                >
                  <rect
                    x={x}
                    y={y}
                    width={FOLHA.w}
                    height={FOLHA.h}
                    rx={5}
                    fill={corReal}
                    fillOpacity={0.92}
                  />
                  <path
                    d={`M ${x + FOLHA.w - 20} ${y} L ${x + FOLHA.w} ${y + 20} L ${x + FOLHA.w - 20} ${y + 20} Z`}
                    fill={KIN.bg}
                    fillOpacity={0.55}
                  />
                  {[0, 1, 2].map((r) => (
                    <rect
                      key={r}
                      x={x + 12}
                      y={y + 22 + r * 11}
                      width={FOLHA.w - 24 - r * 16}
                      height={5}
                      rx={2.5}
                      fill={KIN.bg}
                      fillOpacity={0.5}
                    />
                  ))}
                </g>
              );
            })}

            {[0, 1, 2, 3, 4].map((c) => {
              const v = nasce(c);
              const y = cardY(c);
              const fG = fFantasma[c] ?? 0;
              const escreve = interpolate(frame, [fG, fG + 14], [0, 1], clamp);
              const suga = sucOf(c, frame);
              const fS = impactFrame - 20 + c * 3;
              const enche = interpolate(frame, [fS, fS + 8], [0, 1], { ...clamp, easing: SNAP });
              const ric = spring({
                frame: frame - fS,
                fps,
                config: { damping: 9, mass: 0.35, stiffness: 240 },
              });
              const kick = interpolate(ric, [0, 0.4, 1], [0, 0.24, 0], clamp);
              const cheio = interpolate(frame, [fS - 2, fS + 7], [0, 1], clamp);

              const passa =
                interpolate(Math.abs(yLam - (y + CARD.h / 2)), [0, CARD.h * 0.9], [1, 0], clamp) *
                lamOp;

              const bate =
                c < 4
                  ? interpolate(frame, [fEmpurra + c * 4 + 7, fEmpurra + c * 4 + 12, fEmpurra + c * 4 + 22], [0, 1, 0], clamp)
                  : 0;

              return (
                <g
                  key={c}
                  opacity={interpolate(v, [0, 1], [0, 1])}
                  transform={`translate(${ST.w / 2} ${y + CARD.h / 2}) scale(${
                    interpolate(v, [0, 1], [0.86, 1]) * respiro * (1 + cheio * pulse)
                  }) translate(${-ST.w / 2} ${-(y + CARD.h / 2)}) translate(0 ${interpolate(v, [0, 1], [26, 0])})`}
                >
                  <rect
                    x={CARD.x}
                    y={y}
                    width={CARD.w}
                    height={CARD.h}
                    rx={8}
                    fill={KIN.bg}
                    fillOpacity={0.62}
                    stroke={corMoldura}
                    strokeOpacity={0.1 + passa * 0.2 + bate * 0.25}
                    strokeWidth={10}
                  />
                  <rect
                    x={CARD.x}
                    y={y}
                    width={CARD.w}
                    height={CARD.h}
                    rx={8}
                    fill="none"
                    stroke={corMoldura}
                    strokeOpacity={0.4 - lamOp * 0.12 + pulsoMaq * 0.3 + cheio * 0.2 + bate * 0.3}
                    strokeWidth={2.6 + pulsoMaq * 0.7}
                    filter={aceso > 0.15 ? "url(#acGlow)" : undefined}
                  />
                  <rect
                    x={CARD.x + SPINE.dx}
                    y={y + SPINE.dy}
                    width={SPINE.w}
                    height={SPINE.h}
                    rx={3}
                    fill={cheio > 0.5 ? corReal : corMoldura}
                    fillOpacity={0.35 + cheio * 0.6 + pulsoMaq * 0.2}
                  />

                  <g clipPath={`url(#acSlot${c})`}>
                    {suga < 0.99 && (
                      <g
                        opacity={opFantasma * (1 - suga)}
                        filter={`url(#acB${c})`}
                        transform={`translate(${suga * -SUGA_PX} ${suga * -14})`}
                      >
                        {RUNS.filter((r) => r.c === c).map((r, i) => {
                          const L = LINHA[r.r];
                          const amp = 0.8 + vibra * 1.5;
                          const trem = Math.sin(frame * 0.9 + i * 1.7) * amp;
                          const trem2 = Math.cos(frame * 1.13 + i * 2.3) * amp * 0.8;
                          const wVis = Math.min(r.w, Math.max(0, SLOT.w * escreve - r.x));
                          if (wVis <= 0.5) return null;
                          return (
                            <line
                              key={i}
                              x1={CARD.x + SLOT.dx + r.x + trem}
                              y1={y + L.dy + trem2}
                              x2={CARD.x + SLOT.dx + r.x + wVis + trem}
                              y2={y + L.dy + trem2}
                              stroke={corGhost}
                              strokeWidth={L.esp * (1 - suga * 0.9)}
                              strokeDasharray="4.5 4"
                              strokeLinecap="butt"
                            />
                          );
                        })}
                      </g>
                    )}

                    {enche > 0.001 && (
                      <g filter="url(#acGlow)">
                        {RUNS.filter((r) => r.c === c).map((r, i) => {
                          const wVis = Math.min(r.w, Math.max(0, SLOT.w * enche - r.x));
                          if (wVis <= 0.5) return null;
                          const L = LINHA[r.r];
                          const e = L.esp * (1 + kick);
                          return (
                            <rect
                              key={i}
                              x={CARD.x + SLOT.dx + r.x}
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
                  x={CARD.x - 6}
                  y={yLam - Math.min(30, 6 + velLam * 2.2)}
                  width={CARD.w + 12}
                  height={Math.min(30, 6 + velLam * 2.2)}
                  fill="url(#acRastro)"
                  opacity={Math.min(0.5, 0.12 + velLam / 60)}
                />
                <line
                  x1={CARD.x - 6}
                  y1={yLam}
                  x2={CARD.x + CARD.w + 6}
                  y2={yLam}
                  stroke={corMoldura}
                  strokeOpacity={0.22}
                  strokeWidth={10 + Math.min(8, velLam / 2.4)}
                  strokeLinecap="round"
                />
                <line
                  x1={CARD.x - 6}
                  y1={yLam}
                  x2={CARD.x + CARD.w + 6}
                  y2={yLam}
                  stroke={corMoldura}
                  strokeOpacity={0.98}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  filter="url(#acGlow)"
                />
                {[CARD.x - 6, CARD.x + CARD.w + 6].map((px) => (
                  <circle key={px} cx={px} cy={yLam} r={4.4} fill={corMoldura} fillOpacity={0.95} />
                ))}
              </g>
            )}

            {fecha > 0.001 && (
              <g filter="url(#acGlow)">
                <rect
                  x={FR.x}
                  y={FR.y}
                  width={FR.w}
                  height={FR.h}
                  rx={14}
                  fill="none"
                  stroke={corReal}
                  strokeOpacity={0.92}
                  strokeWidth={3.4}
                  strokeDasharray={`${PERIM} ${PERIM}`}
                  strokeDashoffset={PERIM * (1 - fecha)}
                  strokeLinecap="round"
                />
                {fecha > 0.9 &&
                  [
                    [FR.x, FR.y],
                    [FR.x + FR.w, FR.y],
                    [FR.x, FR.y + FR.h],
                    [FR.x + FR.w, FR.y + FR.h],
                  ].map(([cx, cy], i) => (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r={5}
                      fill={corReal}
                      fillOpacity={interpolate(frame, [fMoldura + 12 + i * 2, fMoldura + 18 + i * 2], [0, 0.95], clamp)}
                    />
                  ))}
              </g>
            )}
          </g>
        </svg>
      </div>

      <div
        style={{
          position: "absolute",
          left: padLeft + (CARD.x + CARD.w / 2) * escala,
          top: padTop + (cardY(2) + CARD.h / 2) * escala,
          opacity: fade,
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={[corReal, corMoldura]}
          count={10}
          spread={54}
        />
      </div>

      {flash * fade > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: padLeft + FR.x * escala,
            top: padTop + FR.y * escala,
            width: FR.w * escala,
            height: FR.h * escala,
            background: `radial-gradient(52% 46% at 62% 50%, ${corReal}, transparent 66%)`,
            opacity: flash * fade * 0.5,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const acervoDoSeuNegocioDefaults: Props = {
  impactFrame: 265,
  durF: 312,
  transparent: true,
  padLeft: 32,
  padTop: 32,
  escala: 1,
  scrim: 0.9,
  fFantasma: [8, 12, 16, 20, 24],
  fVibra: 12,
  fFolha: [64, 83, 107, 125],
  fEmpurra: 157,
  fAcende: 184,
  fLamina: 232,
  fMoldura: 292,
  corFantasma: "#9FB3C8",
  corFantasmaIni: KIN.cyan,
  opFantasma: 0.55,
  corReal: KIN.gold,
  corMoldura: KIN.cyan,
};
