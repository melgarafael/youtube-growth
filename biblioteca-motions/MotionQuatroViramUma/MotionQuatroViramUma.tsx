import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK } from "./fx";
import { ScrimBox } from "./scrimBox";
import { CONVERGENCIA, convergir, useEncontro } from "./kitAgenda";
import { Ficha, type ConteudoFicha } from "./fichasSupabase";
import { MORTO } from "./lajeVps";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const VAO_XS = [1508, 1652];
const VAO_YS = [360, 470];
const vaoLocal = (i: number) => ({ x: VAO_XS[i % 2]!, y: VAO_YS[Math.floor(i / 2) % 2]! });

const CONTEUDOS: ConteudoFicha[] = ["pino", "chaveVazada", "chaveMestra", "fita"];

const Barra: React.FC<{ x: number; y: number; w: number; h: number; cor: string; op?: number; glow?: string; blur?: number }> =
  ({ x, y, w, h, cor, op = 1, glow, blur = 0 }) => {
    if (w <= 0.5 || op <= 0.005) return null;
    return (
      <g opacity={op} style={blur > 0.2 ? { filter: `blur(${blur}px)` } : undefined}>
        <rect x={x} y={y - h * 1.9} width={w} height={h * 3.8} rx={h * 1.9} fill={cor} opacity={0.16} />
        <rect x={x} y={y - h / 2} width={w} height={h} rx={h / 2} fill={cor} filter={glow} />
      </g>
    );
  };

const ZONA = { x: 1360, y: 240, w: 440, h: 380 } as const;

export const quatroViramUmaSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),

  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),

  impactFrame: z.number().int(),
  fPrateleira: z.number().int(),
  fPulsoPrateleira: z.number().int(),
  fichaFrames: z.array(z.number()),

  fArma: z.number().int(),
  fEncontro: z.number().int(),
  succaoF: z.number().int(),
  tamFicha: z.number(),
  tamUnica: z.number(),

  fPulsoDesce: z.number().int(),
  fantasmaFrames: z.array(z.number()),
  tamFantasma: z.number(),
  opFantasma: z.number(),
  corBase: z.string(), corPulso: z.string(), corMorta: z.string(),
});

export const quatroViramUmaDefaults: z.infer<typeof quatroViramUmaSchema> = {
  durF: 269, transparent: true,
  zx: 1378, zy: 288, zw: 404, zh: 300,
  scrimOp: 0.9,
  scrimFadeL: 14, scrimFadeR: 14, scrimFadeT: 14, scrimFadeB: 14,
  fadeOutF: 10,
  impactFrame: 12,
  fPrateleira: 0,
  fPulsoPrateleira: 42,
  fichaFrames: [71, 95, 109, 130],
  fArma: 152,
  fEncontro: 178,
  succaoF: CONVERGENCIA.frames.b6_06,
  tamFicha: 84,
  tamUnica: 124,
  fPulsoDesce: 205,
  fantasmaFrames: [221, 232, 238, 243],
  tamFantasma: 52,
  opFantasma: 0.42,
  corBase: KIN.gold, corPulso: KIN.cyan, corMorta: MORTO,
};

export const MotionQuatroViramUma: React.FC<z.infer<typeof quatroViramUmaSchema>> = ({
  durF, transparent, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  impactFrame, fPrateleira, fPulsoPrateleira, fichaFrames,
  fArma, fEncontro, succaoF, tamFicha, tamUnica,
  fPulsoDesce, fantasmaFrames, tamFantasma, opFantasma,
  corBase, corPulso, corMorta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glow = "url(#qvu-glow)";

  const entra = c01(ip(frame, [0, 8], [0.12, 1], SUCK));

  const ANC = zx + zw;
  const abre = c01(ip(frame, [0, 8], [0.18, 1], SUCK));
  const fade = c01(ip(frame, [durF - 2 - fadeOutF, durF - 2], [1, 0], OUT));
  const vivo = entra * fade;

  const PR = { x0: zx + 28, x1: zx + 376, y: 552 };
  const desenha = c01(ip(frame, [fPrateleira, fPrateleira + 8], [0, 1], OUT));
  const blurPrat = ip(frame, [fPrateleira, fPrateleira + 4, fPrateleira + 8], [3.2, 2.2, 0]);

  const shakePrat = ip(frame, [fArma, fArma + 2, fArma + 5, fArma + 9, fArma + 13], [0, 4, -3, 2, 0]);

  const pulsoT = ip(frame, [fPulsoPrateleira, fPulsoPrateleira + 6], [0, 1], OUT);
  const pulsoVivo = frame >= fPulsoPrateleira && frame <= fPulsoPrateleira + 8;

  const carimbo = c01(ip(frame, [impactFrame - 3, impactFrame], [0, 1], OUT));
  const carimboS = ip(frame, [impactFrame - 3, impactFrame], [1.34, 1], SNAP);

  const fSuccao = fEncontro - succaoF;
  const arma = c01(ip(frame, [fArma, fArma + 12], [0, 1], OUT));
  const conv = convergir(frame, fEncontro, succaoF);
  const enc = useEncontro(frame, fps, fEncontro);
  const centro = { x: (VAO_XS[0]! + VAO_XS[1]!) / 2, y: (VAO_YS[0]! + VAO_YS[1]!) / 2 };
  const fundida = frame >= fEncontro;

  const desceT = ip(frame, [fPulsoDesce, fPulsoDesce + 12], [0, 1], SUCK);
  const desceVivo = frame >= fPulsoDesce && frame <= fPulsoDesce + 14;
  const FANT_XS = [zx + 52, zx + 150, zx + 248, zx + 346];

  const recorte = `inset(${ZONA.y}px ${1920 - (ZONA.x + ZONA.w)}px ${1080 - (ZONA.y + ZONA.h)}px ${ZONA.x}px)`;

  return (
    <AbsoluteFill style={{ ...(transparent ? {} : { backgroundColor: KIN.bg }), clipPath: recorte }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={ANC - zw * abre} y={zy} w={zw * abre} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <GlowDefs id="qvu-glow" std={3} />
          <radialGradient id="qvu-flash">
            <stop offset="0%" stopColor={corPulso} stopOpacity={1} />
            <stop offset="55%" stopColor={corPulso} stopOpacity={0.35} />
            <stop offset="100%" stopColor={corPulso} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g opacity={vivo}
           transform={`translate(${enc.shakeX} ${enc.shakeY}) translate(${ANC} 0) scale(${abre} 1) translate(${-ANC} 0)`}>
          <rect x={zx + 10} y={zy + 10} width={zw - 20} height={zh - 20} rx={10}
            fill="none" stroke={corBase} strokeWidth={2.5} opacity={0.45 * c01(ip(frame, [2, 10], [0, 1], OUT))} />

          <g transform={`translate(${shakePrat} 0)`}>
            <Barra x={PR.x0} y={PR.y} w={(PR.x1 - PR.x0) * desenha} h={6}
              cor={corBase} glow={glow} blur={blurPrat} />
            {pulsoVivo ? (
              <g>
                <Barra x={PR.x0 + (PR.x1 - PR.x0) * Math.max(0, pulsoT - 0.22)} y={PR.y}
                  w={(PR.x1 - PR.x0) * Math.min(pulsoT, 0.22)} h={8}
                  cor={corPulso} op={0.9} glow={glow} />
                <circle cx={PR.x0 + (PR.x1 - PR.x0) * pulsoT} cy={PR.y} r={9}
                  fill={corPulso} opacity={0.95} filter={glow} />
              </g>
            ) : null}
          </g>

          {carimbo > 0.01 && !fundida
            ? [0, 1, 2, 3].map((i) => {
                const v = vaoLocal(i);
                const ocupado = frame >= fichaFrames[i]!;
                return (
                  <rect key={`v${i}`}
                    x={v.x - (tamFicha / 2) * carimboS} y={v.y - (tamFicha / 2) * carimboS}
                    width={tamFicha * carimboS} height={tamFicha * carimboS} rx={8}
                    fill="none" stroke={corMorta} strokeWidth={2.2} strokeDasharray="6 5"
                    opacity={carimbo * (ocupado ? 0.28 : 0.8)} />
                );
              })
            : null}
          {fundida
            ? [0, 1, 2, 3].map((i) => {
                const v = vaoLocal(i);
                const some = c01(ip(frame, [fEncontro + i * 2, fEncontro + i * 2 + 6], [1, 0], OUT));
                if (some <= 0.01) return null;
                return (
                  <rect key={`vf${i}`} x={v.x - tamFicha / 2} y={v.y - tamFicha / 2}
                    width={tamFicha} height={tamFicha} rx={8}
                    fill="none" stroke={corMorta} strokeWidth={2.2} strokeDasharray="6 5"
                    opacity={0.28 * some} />
                );
              })
            : null}

          {!fundida
            ? [0, 1, 2, 3].map((i) => {
                const f0 = fichaFrames[i]!;
                const cai = c01(ip(frame, [f0 - 14, f0], [0, 1], SUCK));
                if (cai <= 0.001) return null;
                const v = vaoLocal(i);
                const yTopo = zy + 32;

                const quique = ip(frame, [f0, f0 + 3, f0 + 7, f0 + 11], [0, -7, 3, 0]);
                const respira = frame > f0 + 11 && frame < fArma
                  ? 1 + 0.022 * Math.sin(frame / 7 + i * 1.7) : 1;

                const sinal = i === 0 || i === 3 ? 1 : -1;
                const ang = 4 * arma * sinal;

                const px = v.x + (centro.x - v.x) * conv;
                const py = v.y + (centro.y - v.y) * conv;
                const esc = (1 - 0.4 * conv) * respira * ip(frame, [f0 - 14, f0], [1.32, 1], SNAP);
                const blurQueda = ip(frame, [f0 - 12, f0 - 3, f0], [4.5, 3, 0]);
                const blurSuc = frame >= fSuccao ? ip(frame, [fSuccao, fEncontro], [0, 6]) : 0;
                const blur = Math.max(blurQueda, blurSuc);
                const yy = (frame < f0 ? yTopo + (v.y - yTopo) * cai : py) + (conv > 0 ? 0 : quique);
                const xx = frame < f0 ? v.x : px;
                return (
                  <g key={`f${i}`} opacity={c01(cai * 1.6)}
                     style={blur > 0.25 ? { filter: `blur(${blur}px)` } : undefined}>
                    <g transform={`rotate(${ang} ${xx} ${yy})`}>
                      <Ficha x={xx} y={yy} tam={tamFicha} conteudo={CONTEUDOS[i]!}
                        p={esc} aceso={0.18 * (1 - arma)} cor={corBase} glow={glow} />
                    </g>
                  </g>
                );
              })
            : null}

          {fundida ? (
            <Ficha x={centro.x} y={centro.y} tam={tamUnica} conteudo="pilula"
              p={1 + enc.pulse} aceso={0.75} cor={corBase} glow={glow} />
          ) : null}

          {desceVivo ? (
            <g opacity={c01(ip(frame, [fPulsoDesce + 10, fPulsoDesce + 14], [1, 0], OUT))}>
              <rect x={centro.x - 2} y={centro.y + tamUnica / 2} width={4}
                height={Math.max(0, (PR.y - centro.y - tamUnica / 2) * desceT)} rx={2}
                fill={corPulso} opacity={0.5} />
              <circle cx={centro.x} cy={centro.y + tamUnica / 2 + (PR.y - centro.y - tamUnica / 2) * desceT}
                r={9} fill={corPulso} filter={glow} />
            </g>
          ) : null}

          {[0, 1, 2, 3].map((i) => {
            const fg = fantasmaFrames[i]!;
            const nasce = c01(ip(frame, [fg, fg + 4], [0, 1], SNAP));
            if (nasce <= 0.01) return null;
            return (
              <Ficha key={`g${i}`} x={FANT_XS[i]!} y={PR.y - 30} tam={tamFantasma}
                conteudo={CONTEUDOS[i]!} p={0.55 + 0.45 * nasce} aceso={0}
                cor={corBase} op={opFantasma * nasce} />
            );
          })}

          {enc.flash > 0.005 ? (
            <circle cx={centro.x} cy={centro.y} r={110} fill="url(#qvu-flash)"
              opacity={(enc.flash / CONVERGENCIA.flashPico) * 0.42}
              style={{ mixBlendMode: "screen" }} />
          ) : null}
        </g>
      </svg>

      <div style={{ position: "absolute", left: centro.x, top: centro.y, width: 0, height: 0, opacity: vivo }}>
        <Ricochet frame={frame} fps={fps} impactFrame={fEncontro} colors={[corBase, corPulso]}
          count={CONVERGENCIA.ricochetN} spread={70} />
      </div>
    </AbsoluteFill>
  );
};
