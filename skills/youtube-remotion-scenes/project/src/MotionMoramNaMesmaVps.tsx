import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, GlowDefs, KIN, OUT, PISO, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { escalaParaAltura, Modulo, Rack, rackGeo } from "./rackVps";
import type { EstadoBaia } from "./rackVps";
import { ScrimBox } from "./scrimBox";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const moramNaMesmaVpsSchema = z.object({
  durF: z.number().default(111),

  impactFrame: z.number().default(94),
  transparent: z.boolean().default(true),

  zona: z.array(z.number()).default([105, 250, 440, 870]),

  rackBase: z.array(z.number()).default([272.5, 790]),

  rackAlturaPx: z.number().default(248),
  baias: z.number().default(4),

  scrimRect: z.array(z.number()).default([105, 505, 335, 322]),

  scrimFade: z.array(z.number()).default([26, 26, 26, 26]),
  scrimOp: z.number().default(0.9),

  fEntra: z.array(z.number()).default([0, 6]),
  escalaEntra: z.number().default(0.9),

  rotulos: z.array(z.string()).default(["n8n", "Supabase"]),

  moduloBaia: z.array(z.number()).default([1, 2]),

  moduloF: z.array(z.number()).default([12, 29]),

  moduloVoo: z.number().default(10),

  moduloY0: z.number().default(470),
  moduloX0Frac: z.number().default(0.3),
  moduloLarguraFrac: z.number().default(0.67),
  moduloAlturaFrac: z.number().default(0.82),

  corpoMax: z.number().default(32),

  meiasBaia: z.number().default(3),

  meiasF: z.array(z.number()).default([55, 58]),
  meiasOp: z.number().default(0.35),

  contornoF: z.array(z.number()).default([62, 94]),
  contornoOut: z.number().default(11),

  corRack: z.string().default(KIN.gold),

  corLed: z.string().default(KIN.cyan),
  corModulo: z.string().default(KIN.gold),
  corTexto: z.string().default(KIN.gold),

  fadeF: z.array(z.number()).default([0, 5, 103, 111]),
});
type Props = z.infer<typeof moramNaMesmaVpsSchema>;

export const MotionMoramNaMesmaVps: React.FC<Props> = ({
  durF, impactFrame, transparent, zona,
  rackBase, rackAlturaPx, baias,
  scrimRect, scrimFade, scrimOp,
  fEntra, escalaEntra,
  rotulos, moduloBaia, moduloF, moduloVoo, moduloY0,
  moduloX0Frac, moduloLarguraFrac, moduloAlturaFrac, corpoMax,
  meiasBaia, meiasF, meiasOp,
  contornoF, contornoOut,
  corRack, corLed, corModulo, corTexto, fadeF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const f4 = fadeF.length === 4 ? fadeF : [0, 5, durF - 8, durF];
  const fade = interpolate(frame, f4 as number[], [0, 1, 1, 0], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 2.6, pulse: 0.11,
  });

  const g = rackGeo(
    rackBase[0] ?? 272.5, rackBase[1] ?? 790,
    escalaParaAltura(rackAlturaPx), "rack", Math.max(2, baias),
  );
  const cxR = g.centro.x;
  const cyR = g.centro.y;

  const [fe0, fe1] = [fEntra[0] ?? 0, fEntra[1] ?? 6];
  const entra = interpolate(frame, [fe0, fe1], [0, 1], { ...clamp, easing: SUCK });
  const escalaEntrada = interpolate(entra, [0, 1], [escalaEntra, 1]);

  const respira = frame > impactFrame
    ? 1 + 0.011 * Math.sin(((frame - impactFrame) / fps) * Math.PI * 2 * 0.75)
    : 1;
  const escalaGrupo = escalaEntrada * (1 + pulse) * respira;

  const estados: EstadoBaia[] = Array.from(
    { length: g.n }, (_, i) => (i === 0 ? "ocupada" : "vazia"),
  );
  moduloBaia.forEach((b, k) => {
    const fL = moduloF[k];
    if (fL !== undefined && frame >= fL && b >= 0 && b < g.n) estados[b] = "ocupada";
  });
  const fMeiaFim = meiasF[meiasF.length - 1];
  if (fMeiaFim !== undefined && frame >= fMeiaFim && meiasBaia >= 0 && meiasBaia < g.n) {
    estados[meiasBaia] = "ocupada";
  }

  const bloco = (bi: number) => {
    const b = g.baia(Math.max(0, Math.min(g.n - 1, bi)));
    const w = b.w * moduloLarguraFrac;
    return {
      x: b.x + b.w * moduloX0Frac + w / 2,
      y: b.y + b.h / 2,
      w,
      h: b.h * moduloAlturaFrac,
    };
  };

  const larguraBloco = g.baia(0).w * moduloLarguraFrac;
  const maisLongo = rotulos.reduce((m, r) => Math.max(m, r.length), 1);
  const corpo = fit(maisLongo, larguraBloco - 28, PISO, corpoMax, 0.62);

  const voo = (fL: number, yAlvo: number) => {
    const fS = fL - moduloVoo;
    const t = interpolate(frame, [fS, fL], [0, 1], { ...clamp, easing: SUCK });
    const enc = spring({
      frame: frame - fL, fps, config: { damping: 9, mass: 0.4, stiffness: 260 },
    });
    const squash = interpolate(enc, [0, 0.45, 1], [0, 0.12, 0], clamp);
    return {
      vivo: frame >= fS,
      y: interpolate(t, [0, 1], [moduloY0, yAlvo]),
      s: interpolate(t, [0, 1], [0.78, 1]),
      sx: 1 + squash * 0.5,
      sy: 1 - squash,
      t,
    };
  };

  const ecoY = (fL: number, yAlvo: number, n: number) => {
    const fS = fL - moduloVoo;
    const t = interpolate(frame - n, [fS, fL], [0, 1], { ...clamp, easing: SUCK });
    return { y: interpolate(t, [0, 1], [moduloY0, yAlvo]), t };
  };

  const yEscuro = (scrimRect[1] ?? 505) + (scrimFade[2] ?? 26);

  const co = contornoOut;
  const cX = g.caixa.x - co, cY = g.caixa.y - co;
  const cW = g.caixa.w + co * 2, cH = g.caixa.h + co * 2;
  const perim = 2 * (cW + cH);
  const pC = interpolate(frame, [contornoF[0] ?? 62, contornoF[1] ?? impactFrame], [0, 1], {
    ...clamp, easing: OUT,
  });
  const contornoOp = interpolate(frame - impactFrame, [-2, 0, 14], [0.6, 1, 0.78], clamp) * pC;
  const contornoSW = g.stroke * interpolate(frame - impactFrame, [-1, 0, 10], [1.15, 2.1, 1.15], clamp);

  const [sx, sy, sw, sh] = [
    scrimRect[0] ?? 105, scrimRect[1] ?? 505, scrimRect[2] ?? 335, scrimRect[3] ?? 322,
  ];
  const [zx0, zy0, zx1, zy1] = [
    zona[0] ?? 105, zona[1] ?? 250, zona[2] ?? 440, zona[3] ?? 870,
  ];
  const raioNucleo = Math.min(150, Math.min(cxR - zx0, zx1 - cxR, cyR - zy0, zy1 - cyR) - 10);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, fontFamily: SANS }}>
      <ScrimBox
        x={sx} y={sy} w={sw} h={sh}
        fadeL={scrimFade[0] ?? 26} fadeR={scrimFade[1] ?? 26}
        fadeT={scrimFade[2] ?? 26} fadeB={scrimFade[3] ?? 26}
        op={scrimOp * fade}
      />

      <AbsoluteFill style={{ opacity: fade, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <GlowDefs id="mnmv-glow" std={3.2} />
            <radialGradient id="mnmv-nucleo">
              <stop offset="0%" stopColor={corRack} stopOpacity={0.9} />
              <stop offset="52%" stopColor={corRack} stopOpacity={0.24} />
              <stop offset="100%" stopColor={corRack} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g transform={`translate(${cxR} ${cyR}) scale(${escalaGrupo}) translate(${-cxR} ${-cyR})`}>
            <Rack g={g} estado="rack" cor={corRack} corLed={corLed} baias={estados}
                  brilho={entra} frame={frame} fps={fps} />

            {rotulos.map((_, k) => {
              const fL = moduloF[k];
              const bi = moduloBaia[k];
              if (fL === undefined || bi === undefined) return null;
              const alvo = bloco(bi);
              if (frame < fL - moduloVoo || frame >= fL) return null;
              return [2, 4].map((n) => {
                const e = ecoY(fL, alvo.y, n);
                if (e.t <= 0.02 || e.y < yEscuro) return null;
                return (
                  <Modulo key={`e${k}-${n}`} x={alvo.x} y={e.y} w={alvo.w} h={alvo.h}
                          cor={corModulo} opacidade={0.2 / (n / 2)} stroke={g.stroke * 1.2} />
                );
              });
            })}

            {rotulos.map((txt, k) => {
              const fL = moduloF[k];
              const bi = moduloBaia[k];
              if (fL === undefined || bi === undefined) return null;
              const alvo = bloco(bi);
              const v = voo(fL, alvo.y);
              if (!v.vivo) return null;
              const s = v.s;
              return (
                <g key={`m${k}`}
                   transform={`translate(${alvo.x} ${v.y}) scale(${s * v.sx} ${s * v.sy}) translate(${-alvo.x} ${-v.y})`}>
                  <rect x={alvo.x - alvo.w / 2} y={v.y - alvo.h / 2} width={alvo.w} height={alvo.h}
                        rx={alvo.h * 0.16} fill={KIN.bg} />
                  <Modulo x={alvo.x} y={v.y} w={alvo.w} h={alvo.h} cor={corModulo}
                          stroke={g.stroke * 1.35} />
                  {txt !== "" && (
                    <text x={alvo.x} y={v.y} textAnchor="middle" dominantBaseline="central"
                          fill={corTexto} fontFamily={SANS} fontWeight={800} fontSize={corpo}
                          letterSpacing={0.3}>
                      {txt}
                    </text>
                  )}
                </g>
              );
            })}

            {meiasF.map((fL, k) => {
              const alvo = bloco(meiasBaia);
              const meiaW = (alvo.w - 18) / 2;
              const mx = alvo.x - alvo.w / 2 + meiaW / 2 + k * (meiaW + 18);
              if (frame < fL - 6) return null;
              const t = interpolate(frame, [fL - 6, fL], [0, 1], { ...clamp, easing: SNAP });
              const s = interpolate(t, [0, 1], [0.35, 1]);
              const op = interpolate(frame, [fL - 6, fL - 3], [0, 1], clamp);
              return (
                <g key={`s${k}`}
                   transform={`translate(${mx} ${alvo.y}) scale(${s}) translate(${-mx} ${-alvo.y})`}>
                  <Modulo x={mx} y={alvo.y} w={meiaW} h={alvo.h} meia cor={corModulo}
                          opacidade={meiasOp * op} stroke={g.stroke * 1.2} />
                </g>
              );
            })}

            {pC > 0.001 && (
              <rect x={cX} y={cY} width={cW} height={cH} rx={16} fill="none"
                    stroke={corRack} strokeWidth={contornoSW} strokeOpacity={contornoOp}
                    strokeDasharray={perim} strokeDashoffset={perim * (1 - pC)}
                    strokeLinejoin="round" filter="url(#mnmv-glow)" />
            )}
          </g>

          {flash > 0.005 && raioNucleo > 20 && (
            <circle cx={cxR} cy={cyR} r={raioNucleo} fill="url(#mnmv-nucleo)" opacity={flash} />
          )}
        </svg>

        <div style={{ position: "absolute", left: cxR, top: cyR, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[corRack, corLed]} count={12} spread={66} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const moramNaMesmaVpsDefaults: Props = {
  durF: 111,
  impactFrame: 94,
  transparent: true,
  zona: [105, 250, 440, 870],
  rackBase: [272.5, 790],
  rackAlturaPx: 248,
  baias: 4,
  scrimRect: [105, 505, 335, 322],
  scrimFade: [26, 26, 26, 26],
  scrimOp: 0.9,
  fEntra: [0, 6],
  escalaEntra: 0.9,
  rotulos: ["n8n", "Supabase"],
  moduloBaia: [1, 2],
  moduloF: [12, 29],
  moduloVoo: 10,
  moduloY0: 470,
  moduloX0Frac: 0.3,
  moduloLarguraFrac: 0.67,
  moduloAlturaFrac: 0.82,
  corpoMax: 32,
  meiasBaia: 3,
  meiasF: [55, 58],
  meiasOp: 0.35,
  contornoF: [62, 94],
  contornoOut: 11,
  corRack: KIN.gold,
  corLed: KIN.cyan,
  corModulo: KIN.gold,
  corTexto: KIN.gold,
  fadeF: [0, 5, 103, 111],
};
