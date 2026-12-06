import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Tr } from "./kitEnxameLoja";

export const SITE = {
  pagina: { w: 380, h: 300, sw: 2.4, cor: KIN.gold },
  campo: { w: 300, h: 44, r: 22, cor: KIN.cyan },
  encolhe: 0.92,
  pacote: { w: 120, h: 84 },
  parede: { sw: 3 },
  anzol: { r: 9, abreF: 3 },
  gatilho: { vao: 24, contatoW: 26 },
} as const;

export const oFormularioFisgaSchema = z.object({
  durF: z.number().int().default(126),
  transparent: z.boolean().default(true),
  impactFrame: z.number().int().default(116),

  zonaX: z.number().default(540),
  zonaY: z.number().default(580),
  zonaW: z.number().default(930),
  zonaH: z.number().default(420),

  pagX: z.number().default(640),
  pagY: z.number().default(640),
  scrimOp: z.number().default(0.84),
  fadeL: z.number().default(60),
  fadeR: z.number().default(60),
  fadeT: z.number().default(60),
  fadeB: z.number().default(60),
  fadeOutF: z.number().int().default(7),

  bPagina: z.number().int().default(12),
  bEncolhe: z.number().int().default(30),
  bCampos: z.number().int().default(30),
  staggerF: z.number().int().default(5),
  bCampo1: z.number().int().default(68),
  bCampo2: z.number().int().default(77),
  bCampo3: z.number().int().default(79),
  preencheF: z.number().int().default(8),
  bPacote: z.number().int().default(96),
  colapsoF: z.number().int().default(8),
  vooF: z.number().int().default(10),

  pacoteX: z.number().default(1330),
  pacoteY: z.number().default(790),
  pacoteEscala: z.number().default(1),

  corPagina: z.string().default(KIN.gold),
  corCampo: z.string().default(KIN.cyan),
  corPacote: z.string().default(KIN.gold),
  corpoOp: z.number().default(0.5),
  shake: z.number().default(3),
  pulse: z.number().default(0.15),
});
export const oFormularioFisgaDefaults: z.infer<typeof oFormularioFisgaSchema> =
  oFormularioFisgaSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const SALTO = Easing.bezier(0.45, 0, 0.18, 1);

const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
  `L ${x + w} ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
  `L ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
  `L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;

export const MotionOFormularioFisga: React.FC<z.infer<typeof oFormularioFisgaSchema>> = ({
  durF, transparent, impactFrame,

  zonaX: _zx, zonaY: _zy, zonaW: _zw, zonaH: _zh,
  pagX, pagY, scrimOp, fadeL, fadeR, fadeT, fadeB, fadeOutF,
  bPagina, bEncolhe, bCampos, staggerF, bCampo1, bCampo2, bCampo3, preencheF,
  bPacote, colapsoF, vooF, pacoteX, pacoteY, pacoteEscala,
  corPagina, corCampo, corPacote, corpoOp, shake, pulse,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: 6 });

  const P = SITE.pagina;
  const C = SITE.campo;
  const cx = pagX + P.w / 2;
  const cy = pagY + P.h / 2;

  const fade = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const entra = ip(frame, [bPagina - 9, bPagina - 3], [0, 1]);
  const alfa = fade * entra;

  const pEnt = ip(frame, [bPagina - 9, bPagina], [0, 1], SUCK);
  const dxEnt = (1 - pEnt) * -60;

  const escEnt = 0.82 + 0.18 * pEnt;
  const sh = 1 - (1 - SITE.encolhe) * ip(frame, [bEncolhe, bEncolhe + 12], [0, 1], OUT);

  const opPag = 1 - 0.58 * ip(frame, [impactFrame - 6, impactFrame], [0, 1]);
  const escPag = escEnt * sh;

  const campoX = pagX + (P.w - C.w) / 2;
  const campoY = (i: number) => pagY + 100 + i * 68;
  const bCampo = [bCampo1, bCampo2, bCampo3];

  const kColapso = (i: number) =>
    ip(frame, [bPacote + i * 2, bPacote + colapsoF + i * 2], [0, 1], SUCK);

  const voo = (f: number) => ip(f, [impactFrame - vooF, impactFrame], [0, 1], SALTO);
  const pVoo = voo(frame);
  const pacX = cx + (pacoteX - cx) * pVoo;
  const pacY = cy + (pacoteY - cy) * pVoo;
  const pacXPrev = cx + (pacoteX - cx) * voo(frame - 1);
  const blurVoo = Math.min(9, Math.abs(pacX - pacXPrev) * 0.2);
  const pacOp = ip(frame, [bPacote + colapsoF - 4, bPacote + colapsoF], [0, 1]);
  const pacEsc = pacoteEscala * (0.62 + 0.38 * ip(frame, [bPacote + colapsoF - 4, bPacote + colapsoF + 2], [0, 1], SNAP)) * (1 + imp.pulse);

  const pop = ip(frame, [impactFrame - 1, impactFrame, impactFrame + 2], [0, 1, 0]);

  const pAnel = ip(frame, [impactFrame, impactFrame + 9], [0, 1], OUT);
  const opAnel = ip(frame, [impactFrame, impactFrame + 3, impactFrame + 10], [0, 0.9, 0]);

  const G = "url(#ff-glow)";
  const shakeT = `translate(${imp.shakeX} ${imp.shakeY})`;
  const W = SITE.pacote.w;
  const H = SITE.pacote.h;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={pagX - fadeL} y={pagY - fadeT}
        w={P.w + fadeL + fadeR} h={P.h + fadeT + fadeB}
        fadeL={fadeL} fadeR={fadeR} fadeT={fadeT} fadeB={fadeB}
        op={scrimOp * alfa}
      />
      <AbsoluteFill style={{ opacity: alfa }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs>
            <GlowDefs id="ff-glow" std={3.4} />
            <GlowDefs id="ff-forte" std={7} />
            <filter id="ff-mb" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation={`${blurVoo} 0`} />
            </filter>
            {[0, 1, 2].map((i) => (
              <clipPath key={i} id={`ff-clip${i}`}>
                <rect x={campoX} y={campoY(i)} width={C.w} height={C.h} rx={C.r} ry={C.r} />
              </clipPath>
            ))}
          </defs>

          <g
            opacity={opPag}
            transform={`${shakeT} translate(${cx + dxEnt} ${cy}) scale(${escPag}) translate(${-cx} ${-cy})`}
          >
            <path d={rr(pagX, pagY, P.w, P.h, 14)} fill={KIN.bg} fillOpacity={corpoOp} />
            <Tr d={rr(pagX, pagY, P.w, P.h, 14)} cor={corPagina} sw={P.sw} op={0.95} halo={3.2} />
            <Tr d={`M ${pagX} ${pagY + 38} L ${pagX + P.w} ${pagY + 38}`} cor={corPagina} sw={1.8} op={0.7} halo={2.6} />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={pagX + 22 + i * 20} cy={pagY + 19} r={5}
                      fill={corPagina} fillOpacity={0.75} />
            ))}
            {[0, 1, 2].map((i) => (
              <Tr key={i}
                  d={`M ${campoX} ${campoY(i) - 16} L ${campoX + 118} ${campoY(i) - 16}`}
                  cor={corPagina} sw={2} op={0.55} halo={2.4} />
            ))}

            {[0, 1, 2].map((i) => {
              const pDesce = ip(frame, [bCampos + i * staggerF, bCampos + i * staggerF + 11], [0, 1], SNAP);
              if (pDesce <= 0.001) return null;
              const k = kColapso(i);
              if (k > 0.995) return null;
              const dyDesce = (1 - pDesce) * -74;
              const x0 = campoX;
              const y0 = campoY(i);

              const kx = (cx - C.w / 2 - x0) * k;
              const ky = (cy - C.h / 2 - y0) * k;
              const esc = 1 - 0.55 * k;
              const b = bCampo[i]!;
              const pFill = ip(frame, [b, b + preencheF], [0, 1]);
              const tique = ip(frame, [b + preencheF, b + preencheF + 1, b + preencheF + 5], [0, 1, 0]);
              const kPrev = ip(frame - 1, [bPacote + i * 2, bPacote + colapsoF + i * 2], [0, 1], SUCK);
              const mb = Math.min(16, Math.abs((cx - C.w / 2 - x0) * (k - kPrev)) * 0.34);
              return (
                <g key={i}
                   opacity={(1 - k * 0.15) * (pDesce * 0.3 + 0.7)}
                   filter={mb > 0.6 ? "url(#ff-mb)" : undefined}
                   transform={`translate(${kx} ${ky + dyDesce}) translate(${x0 + C.w / 2} ${y0 + C.h / 2}) scale(${esc}) translate(${-x0 - C.w / 2} ${-y0 - C.h / 2})`}>
                  <path d={rr(x0, y0, C.w, C.h, C.r)} fill={KIN.bg} fillOpacity={0.55} />
                  <Tr d={rr(x0, y0, C.w, C.h, C.r)} cor={corCampo} sw={2.4}
                      op={0.55 + 0.45 * Math.max(pFill > 0 ? 1 : 0, tique)} halo={3} />
                  {pFill > 0.002 && (
                    <g clipPath={`url(#ff-clip${i})`}>
                      <rect x={x0} y={y0} width={C.w * pFill} height={C.h}
                            fill={corCampo} fillOpacity={0.82} />
                      <rect x={x0 + C.w * pFill - 5} y={y0} width={5} height={C.h}
                            fill="#EAFBFF" fillOpacity={pFill < 0.999 ? 0.9 : 0} />
                    </g>
                  )}
                  {tique > 0.02 && (
                    <path d={rr(x0 - 3, y0 - 3, C.w + 6, C.h + 6, C.r + 3)} fill="none"
                          stroke="#EAFBFF" strokeWidth={3} strokeOpacity={tique} filter={G} />
                  )}
                </g>
              );
            })}
          </g>

          {pacOp > 0.003 && (
            <g opacity={pacOp} filter={blurVoo > 0.6 ? "url(#ff-mb)" : undefined}
               transform={`${shakeT} translate(${pacX} ${pacY}) scale(${pacEsc})`}>
              <path d={rr(-W / 2, -H / 2, W, H, 10)} fill={KIN.bg} fillOpacity={0.92} />
              <Tr d={rr(-W / 2, -H / 2, W, H, 10)} cor={corPacote} sw={3} op={1} halo={4} />
              <Tr d={rr(-W / 2 + 9, -H / 2 + 9, W - 18, H - 18, 6)} cor={corPacote} sw={1.8} op={0.7} halo={3} />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={-W / 2 + 20} y={-H / 2 + 22 + i * 14} width={W - 40} height={5}
                      rx={2.5} fill={corCampo} fillOpacity={0.85} />
              ))}
              {pop > 0.02 && (
                <path d={rr(-W / 2 - 3, -H / 2 - 3, W + 6, H + 6, 12)} fill="none"
                      stroke="#FFF3D6" strokeWidth={4} strokeOpacity={pop} filter="url(#ff-forte)" />
              )}
            </g>
          )}

          {opAnel > 0.01 && (
            <g transform={`translate(${pacoteX} ${pacoteY})`}>
              <ellipse cx={0} cy={0} rx={(W / 2 + 6) + pAnel * 44} ry={(H / 2 + 6) + pAnel * 34}
                       fill="none" stroke={corPacote} strokeWidth={3} strokeOpacity={opAnel} filter={G} />
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const a = (i / 6) * Math.PI * 2 + 0.4;
                const d = 42 + pAnel * 66;
                return (
                  <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.7} r={5 - pAnel * 3}
                          fill={i % 2 ? corPacote : corCampo} fillOpacity={opAnel} filter={G} />
                );
              })}
            </g>
          )}
        </svg>
      </AbsoluteFill>
      {imp.flash > 0.004 && (
        <Flash opacity={imp.flash * alfa * 0.8} color="rgba(255,194,75,0.55)"
               at={`${(pacoteX / 1920) * 100}% ${(pacoteY / 1080) * 100}%`} />
      )}
    </AbsoluteFill>
  );
};
