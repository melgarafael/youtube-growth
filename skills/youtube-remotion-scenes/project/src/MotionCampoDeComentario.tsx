import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { Tile } from "./timeAgencia";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const AVATAR = { x: 1500, y: 120, r: 22 };
const LINHA = { x0: 1550, x1: 1880, y: 146 };
const GRADE = { x: 1846, y: 96, w: 28, h: 22, cols: 4, linhas: 3 };
const TILE = { x: 1790, y: 262, tam: 64 };
const CHIP = 40;
const CHIPS = [
  { f: 153, glifo: "desconhecido", x: 1592 },
  { f: 182, glifo: "balao-fala", x: 1644 },
  { f: 211, glifo: "lampada", x: 1696 },
];

export const campoDeComentarioSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  impactFrame: z.number().int(),
  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),
  corBase: z.string(), corPulso: z.string(), corPapel: z.string(), corTinta: z.string(),
});
export const campoDeComentarioDefaults: z.infer<typeof campoDeComentarioSchema> = {
  durF: 301, transparent: true, impactFrame: 250,
  zx: 1460, zy: 40, zw: 440, zh: 300,
  scrimOp: 0.6, scrimFadeL: 40, scrimFadeR: 0, scrimFadeT: 30, scrimFadeB: 40,
  fadeOutF: 9,
  corBase: KIN.gold, corPulso: KIN.cyan, corPapel: KIN.paper, corTinta: KIN.ink,
};

const Lampada: React.FC<{ tam: number; cor: string; filtro?: string }> = ({ tam, cor, filtro }) => {
  const r = tam * 0.28;
  return (
    <g fill="none" stroke={cor} strokeWidth={tam * 0.075} strokeLinecap="round" filter={filtro}>
      <circle cx={0} cy={-tam * 0.08} r={r} />
      <path d={`M${-r * 0.5} ${-tam * 0.08 + r * 0.86} V${tam * 0.24}`} />
      <path d={`M${r * 0.5} ${-tam * 0.08 + r * 0.86} V${tam * 0.24}`} />
      <path d={`M${-r * 0.55} ${tam * 0.26} H${r * 0.55}`} />
      <path d={`M${-r * 0.4} ${tam * 0.38} H${r * 0.4}`} />
    </g>
  );
};

export const MotionCampoDeComentario: React.FC<z.infer<typeof campoDeComentarioSchema>> = ({
  durF, transparent, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  corBase, corPulso, corPapel, corTinta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.1, flashDur: 8 });

  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = c01(ip(frame, [0, 6], [0, 1], OUT));
  const vivo = fade * entra;
  const glow = "url(#cc-glow)";

  const F = { campo: 12, hoje: 37, hoje2: 47, digita: 122, evolui: 250, junto: 265, sistema: 285 };

  const campoP = c01(ip(frame, [F.campo, F.campo + 8], [0, 1], OUT));
  const caretPisca = frame % 30 < 15 ? 1 : 0.15;
  const gradeP = c01(ip(frame, [F.hoje, F.hoje + 8], [0, 1], OUT));
  const hojeAceso = c01(ip(frame, [F.hoje2, F.hoje2 + 6], [0, 1], OUT));

  const barra1 = c01(ip(frame, [F.digita, F.digita + 8], [0, 1], OUT));
  const barra2 = c01(ip(frame, [F.digita + 8, F.digita + 16], [0, 1], OUT));
  const caretX = LINHA.x0 + 10 + 116 * barra1 + 84 * barra2;

  const escoa = c01(ip(frame, [impactFrame, impactFrame + 16], [0, 1], SUCK));
  const inchaSpring = spring({ frame: frame - impactFrame - 10, fps, config: { damping: 9, mass: 0.5, stiffness: 200 } });
  const incha = ip(inchaSpring, [0, 1], [0, 0.1]) * c01(ip(frame, [impactFrame + 10, impactFrame + 40], [1, 0.35]));
  const anel = c01(ip(frame, [impactFrame + 12, impactFrame + 26], [0, 1], OUT));
  const pulsoJunto = ip(frame, [F.junto - 3, F.junto + 2, F.junto + 14], [0, 1, 0]);
  const pulsoAnel = ip(frame, [F.sistema - 3, F.sistema + 2, F.sistema + 14], [0, 1, 0]);
  const tileP = c01(ip(frame, [impactFrame - 6, impactFrame + 4], [0, 1], OUT));

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="cc-glow" std={3} /></defs>

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g opacity={campoP}>
            <circle cx={AVATAR.x} cy={AVATAR.y} r={AVATAR.r * (1 + 0.12 * pulsoJunto)}
              fill="none" stroke={corTinta} strokeWidth={2.6} />
            <Glifo nome="avatar" cor={corTinta} tam={AVATAR.r * 1.5} x={AVATAR.x} y={AVATAR.y} peso={1.8} />
            <line x1={LINHA.x0} y1={LINHA.y} x2={LINHA.x0 + (LINHA.x1 - LINHA.x0) * campoP} y2={LINHA.y}
              stroke={corPapel} strokeOpacity={0.6} strokeWidth={2.4} strokeLinecap="round" />
            {barra1 > 0.01 ? (
              <rect x={LINHA.x0 + 10} y={LINHA.y - 22} width={116 * barra1} height={9} rx={4}
                fill={corPapel} fillOpacity={0.5} />
            ) : null}
            {barra2 > 0.01 ? (
              <rect x={LINHA.x0 + 10} y={LINHA.y - 9} width={84 * barra2} height={9} rx={4}
                fill={corPapel} fillOpacity={0.35} />
            ) : null}
            <rect x={caretX} y={LINHA.y - 26} width={3.5} height={24} rx={1.5}
              fill={corBase} opacity={caretPisca} filter={glow} />
          </g>

          {gradeP > 0.01 ? (
            <g opacity={gradeP}>
              {Array.from({ length: GRADE.linhas * GRADE.cols }, (_, i) => {
                const c = i % GRADE.cols, L = Math.floor(i / GRADE.cols);
                const hoje = i === GRADE.linhas * GRADE.cols - 2;
                const w = GRADE.w / GRADE.cols - 1.5, h = GRADE.h / GRADE.linhas - 1.5;
                return (
                  <rect key={`g${i}`} x={GRADE.x + c * (GRADE.w / GRADE.cols)}
                    y={GRADE.y + L * (GRADE.h / GRADE.linhas)} width={w} height={h} rx={1}
                    fill={hoje ? corBase : corTinta}
                    fillOpacity={hoje ? 0.25 + 0.75 * hojeAceso : 0.22}
                    stroke={hoje ? corBase : "none"} strokeWidth={1}
                    strokeOpacity={hojeAceso} />
                );
              })}
            </g>
          ) : null}

          {tileP > 0.01 ? (
            <g opacity={tileP}>
              {anel > 0.01 ? (
                <rect x={TILE.x - TILE.tam / 2 - 12} y={TILE.y - TILE.tam / 2 - 12}
                  width={TILE.tam + 24} height={TILE.tam + 24} rx={20}
                  fill="none" stroke={corPulso}
                  strokeOpacity={(0.5 + 0.5 * pulsoAnel) * anel}
                  strokeWidth={2.4 + 1.6 * pulsoAnel} filter={glow} />
              ) : null}
              <Tile agente="suporte" estado="vivo" p={1} x={TILE.x} y={TILE.y}
                escala={(TILE.tam / 96) * (1 + incha + 0.06 * pulsoJunto)} filtro={glow} />
            </g>
          ) : null}

          {CHIPS.map((ch, i) => {
            const nasceSpring = spring({ frame: frame - ch.f, fps, config: { damping: 10, mass: 0.5, stiffness: 210 } });
            const op = c01(ip(frame, [ch.f, ch.f + 2], [0, 1]));
            if (op <= 0.01) return null;
            const t = c01(ip(frame, [impactFrame + i * 3, impactFrame + i * 3 + 14], [0, 1], SUCK));
            const x = ch.x + (TILE.x - ch.x) * t;
            const y = (LINHA.y - 26 - CHIP / 2) + (TILE.y - (LINHA.y - 26 - CHIP / 2)) * t;
            const esc = ip(nasceSpring, [0, 1], [0.55, 1]) * (1 - 0.75 * t);
            const bl = ip(t, [0, 0.5, 1], [0, 4, 0]);
            const cor = t > 0.02 ? corPulso : corBase;
            return (
              <g key={`ch${i}`} opacity={op * (1 - t * 0.7)}
                transform={`translate(${x} ${y}) scale(${esc})`}
                style={bl > 0.2 ? { filter: `blur(${bl}px)` } : undefined}>
                <rect x={-CHIP / 2} y={-CHIP / 2} width={CHIP} height={CHIP} rx={9}
                  fill={cor} fillOpacity={0.08} stroke={cor} strokeWidth={2.6} />
                {ch.glifo === "lampada" ? (
                  <Lampada tam={CHIP * 0.66} cor={cor} filtro={glow} />
                ) : (
                  <Glifo nome={ch.glifo} cor={cor} tam={CHIP * 0.62} peso={1.9} filtro={glow} />
                )}
              </g>
            );
          })}
        </g>

        {imp.flash > 0.005 ? (
          <rect x={zx} y={zy} width={zw} height={zh} fill={corPulso}
            opacity={imp.flash * 0.4 * vivo} style={{ mixBlendMode: "screen" }} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
