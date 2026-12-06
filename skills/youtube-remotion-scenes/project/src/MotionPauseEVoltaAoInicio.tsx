import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Glifo } from "./glifosV2";
import { Tr } from "./kitEnxameLoja";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const pauseEVoltaAoInicioSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  impactFrame: z.number().int(),
  celX: z.number(), celY: z.number(), celW: z.number(), celH: z.number(),
  barraY: z.number(), barraX0: z.number(), barraX1: z.number(),
  chipFora: z.number(),
  corBase: z.string(), corPulso: z.string(), corPapel: z.string(), corNoite: z.string(), corTela: z.string(),
  sw: z.number(),
});
export const pauseEVoltaAoInicioDefaults: z.infer<typeof pauseEVoltaAoInicioSchema> = {
  durF: 191, transparent: false, impactFrame: 74,
  celX: 760, celY: 140, celW: 400, celH: 800,
  barraY: 362, barraX0: 800, barraX1: 1120,
  chipFora: 1280,
  corBase: KIN.gold, corPulso: KIN.cyan, corPapel: KIN.paper, corNoite: "#2A3340", corTela: "#141822",
  sw: 3,
};

export const MotionPauseEVoltaAoInicio: React.FC<z.infer<typeof pauseEVoltaAoInicioSchema>> = ({
  durF, transparent, impactFrame, celX, celY, celW, celH,
  barraY, barraX0, barraX1, chipFora,
  corBase, corPulso, corPapel, corNoite, corTela, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 4, pulse: 0.14 });
  const g = "url(#pv-glow)";

  const B = { desc: 12, link: 30, repo: 38, pulsa: 54, pause: 74, pega: 101, material: 121, volta: 130, inicio: 150, comeca: 157, terminal: 180 };

  const monta = c01(ip(frame, [0, 8], [0, 1], OUT));
  const video = { x: celX + 24, y: celY + 36, w: celW - 48, h: (celW - 48) * 9 / 16 };

  const avanca = ip(frame, [0, B.pause], [0, 1], (t) => t);
  const congela = frame >= B.pause;
  const volta = c01(ip(frame, [B.volta, B.volta + 12], [0, 1], SUCK));
  const ric = ip(frame, [B.volta + 12, B.volta + 15, B.volta + 21], [0, 9, 0]);
  const xNormal = barraX1 - 16 + 10 * avanca;
  const phX = barraX0 + (xNormal - barraX0) * (1 - volta) + ric * (volta > 0.5 ? 1 : 0);
  const blurH = volta > 0.05 && volta < 0.95 ? 6 : 0;

  const abre = c01(ip(frame, [B.desc, B.desc + 10], [0, 1], SUCK));

  const painel = { x: celX + 24, y: video.y + video.h + 68, w: celW - 48,
                   h: celY + celH - 40 - (video.y + video.h + 68) };
  const pulsaPainel = ip(frame, [B.pulsa, B.pulsa + 4, B.pulsa + 14], [0, 1, 0]);

  const chip1 = { x: painel.x + 46, y: painel.y + 300 };
  const chip2 = { x: painel.x + 130, y: painel.y + 300 };
  const nasceRepo = c01(ip(frame, [B.repo - 8, B.repo], [0, 1], SNAP));
  const sai1 = c01(ip(frame, [B.pega, B.pega + 12], [0, 1], SUCK));
  const sai2 = c01(ip(frame, [B.pega + 6, B.pega + 18], [0, 1], SUCK));
  const ric1 = ip(frame, [B.pega + 12, B.pega + 15, B.pega + 20], [0, -8, 0]);
  const ric2 = ip(frame, [B.pega + 18, B.pega + 21, B.pega + 26], [0, -8, 0]);

  const foraEsq = celX - (chipFora - (celX + celW));
  const c1 = { x: chip1.x + (foraEsq - chip1.x) * sai1, y: chip1.y + (520 - chip1.y) * sai1 + ric1 };
  const c2 = { x: chip2.x + (chipFora - chip2.x) * sai2, y: chip2.y + (600 - chip2.y) * sai2 + ric2 };

  const pausaP = c01(ip(frame, [B.pause, B.pause + 4], [0, 1], SNAP));
  const pausaOp = pausaP * (frame >= B.terminal ? ip(frame, [B.terminal, B.terminal + 8], [1, 0.4]) : 1);
  const pipT = c01(ip(frame, [B.terminal, B.terminal + 9], [0, 1], SNAP));
  const piscaTela = ip(frame, [B.inicio, B.inicio + 1, B.inicio + 3], [0, 1, 0]);

  const chip = (x: number, y: number, nome: string, p: number, aceso: number) =>
    p <= 0.01 ? null : (
      <g transform={`translate(${x} ${y}) scale(${Math.min(1.08, p)})`} opacity={c01(p * 1.5)}>
        <rect x={-28} y={-28} width={56} height={56} rx={10} fill={corBase} fillOpacity={0.14}
          stroke={corBase} strokeWidth={2.4} filter={aceso > 0.5 ? g : undefined} />
        <Glifo nome={nome} cor={corBase} tam={34} peso={1.9} />
      </g>
    );

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      <Vignette color="#05070A" />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="pv-glow" std={3.4} /></defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <Tr d={`M ${celX + 36} ${celY} H ${celX + celW - 36} A 36 36 0 0 1 ${celX + celW} ${celY + 36} V ${celY + celH - 36} A 36 36 0 0 1 ${celX + celW - 36} ${celY + celH} H ${celX + 36} A 36 36 0 0 1 ${celX} ${celY + celH - 36} V ${celY + 36} A 36 36 0 0 1 ${celX + 36} ${celY} Z`}
            cor={corBase} sw={sw} draw={monta} op={0.95} halo={3.2} />
          {monta > 0.4 ? (
            <rect x={celX + celW / 2 - 34} y={celY + 14} width={68} height={7} rx={3.5} fill={corBase} opacity={0.45} />
          ) : null}

          <rect x={video.x} y={video.y} width={video.w} height={video.h} rx={6}
            fill={corTela} opacity={0.92 * monta} />
          <rect x={video.x} y={video.y} width={video.w} height={video.h} rx={6}
            fill="none" stroke={corBase} strokeWidth={1.6} strokeOpacity={0.5 * monta} />
          {piscaTela > 0.05 ? (
            <rect x={video.x} y={video.y} width={video.w} height={video.h} rx={6}
              fill={corPapel} opacity={0.55 * piscaTela} />
          ) : null}

          {monta > 0.5 ? (
            <>
              <line x1={barraX0} y1={barraY} x2={barraX1} y2={barraY} stroke={corPapel}
                strokeOpacity={0.4} strokeWidth={2} strokeLinecap="round" />
              <line x1={barraX0} y1={barraY} x2={phX} y2={barraY} stroke={corBase}
                strokeOpacity={0.85} strokeWidth={3} strokeLinecap="round" />
              <g style={blurH > 0 ? { filter: `blur(${blurH}px)` } : undefined}>
                <circle cx={phX} cy={barraY} r={congela ? 5.6 : 5} fill={corBase} filter={g} />
              </g>
            </>
          ) : null}

          {monta > 0.6 ? (
            <>
              <rect x={video.x} y={video.y + video.h + 22} width={video.w * 0.86} height={13} rx={6} fill={corNoite} />
              <rect x={video.x} y={video.y + video.h + 46} width={video.w * 0.54} height={13} rx={6} fill={corNoite} opacity={0.75} />
            </>
          ) : null}

          {abre > 0.01 ? (
            <g opacity={c01(abre * 1.5)}
               transform={`translate(${painel.x + painel.w / 2} ${painel.y}) scale(${1 + 0.012 * pulsaPainel}) translate(${-(painel.x + painel.w / 2)} ${-painel.y})`}>
              <rect x={painel.x} y={painel.y} width={painel.w} height={painel.h * abre} rx={14}
                fill={corTela} fillOpacity={0.85} stroke={corBase} strokeWidth={2}
                strokeOpacity={0.55 + 0.4 * pulsaPainel} />
              {abre > 0.5
                ? [0, 1, 2].map((i) => (
                    <rect key={i} x={painel.x + 26} y={painel.y + 48 + i * 40}
                      width={painel.w * (0.82 - i * 0.16)} height={13} rx={6} fill={corNoite} />
                  ))
                : null}
            </g>
          ) : null}

          {abre > 0.5 ? chip(c1.x, c1.y, "documento", abre * (1 + 0.1 * pulsaPainel), 1) : null}
          {nasceRepo > 0.01 ? chip(c2.x, c2.y, "repo", nasceRepo, 1) : null}

          {pausaP > 0.01 ? (
            <g opacity={pausaOp}
               transform={`translate(${video.x + video.w / 2} ${video.y + video.h / 2}) scale(${(0.6 + 0.4 * pausaP) * (1 + imp.pulse)})`}>
              <rect x={-34} y={-60} width={26} height={120} rx={7} fill={corPapel} opacity={0.92} />
              <rect x={8} y={-60} width={26} height={120} rx={7} fill={corPapel} opacity={0.92} />
            </g>
          ) : null}

          {pipT > 0.01 ? (
            <g transform={`translate(${barraX0} ${barraY - 34}) scale(${Math.min(1.1, pipT)})`} opacity={c01(pipT * 1.5)}>
              <rect x={-22} y={-18} width={44} height={36} rx={5} fill={corTela} stroke={corPulso} strokeWidth={2} />
              <Glifo nome="terminal" cor={corPulso} tam={26} peso={2} filtro={g} />
            </g>
          ) : null}
        </g>
      </svg>

      <Flash opacity={imp.flash} color="rgba(244,242,236,0.5)" at="50% 30%" />
      <div style={{ position: "absolute", left: video.x + video.w / 2, top: video.y + video.h / 2, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corPapel, corBase]} count={14} spread={170} />
      </div>
    </AbsoluteFill>
  );
};
