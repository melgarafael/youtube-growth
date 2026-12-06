import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  LAJE_DOMINIO, POSE_ATARRAXA, POSE_TRILHO, PLACA_BOX, Placa, Pose, SEG, Trilho,
  segGeo, swDaPose, tarjaXY, transf,
} from "./dominioPlaca";
import { Celulas, Laje, LajeDefs, MORTO, ModuloSistema, flutua, lajeGeo } from "./lajeVps";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const nomeNaMaquinaSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),

  impactFrame: z.number().int(),

  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeInF: z.number().int(),
  fadeOutF: z.number().int(),

  fSeg0: z.number().int(), fSeg1: z.number().int(), fSeg2: z.number().int(),

  fSolda: z.number().int(),

  fParte: z.number().int(),

  rotulos: z.array(z.string()),
  sw: z.number(),
});

export const nomeNaMaquinaDefaults: z.infer<typeof nomeNaMaquinaSchema> = {
  durF: 198,
  transparent: true,
  impactFrame: 156,
  zx: 20, zy: 40, zw: 540, zh: 410,
  scrimOp: 0.82,
  scrimFadeL: 45, scrimFadeR: 35, scrimFadeT: 70, scrimFadeB: 60,
  fadeInF: 6,
  fadeOutF: 8,
  fSeg0: 12, fSeg1: 35, fSeg2: 68,
  fSolda: 83,
  fParte: 109,
  rotulos: ["", "", ""],
  sw: 2.5,
};

export const MotionNomeNaMaquina: React.FC<z.infer<typeof nomeNaMaquinaSchema>> = ({
  durF, transparent, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB,
  fadeInF, fadeOutF, fSeg0, fSeg1, fSeg2, fSolda, fParte, rotulos, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.05, flashDur: 9 });
  const glow = "url(#nnm-glow)";

  const entra = c01(ip(frame, [0, fadeInF], [0, 1], OUT));
  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const vivo = entra * fade;

  const bob = flutua(frame);
  const lj = lajeGeo(LAJE_DOMINIO.cx, LAJE_DOMINIO.y + bob, LAJE_DOMINIO.w);
  const lajeP = c01(ip(frame, [0, 14], [0, 1], OUT));
  const tarja = tarjaXY(lj);

  const snapLaje = spring({
    frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 190 },
  });
  const escLaje = 1 + 0.05 * ip(snapLaje, [0, 0.5, 1], [0, 1, 0]);

  const trilhoP = c01(ip(frame, [2, 12], [0, 1], OUT));
  const trilhoOp = c01(ip(frame, [fParte, fParte + 18], [1, 0], OUT));

  const fSeg = [fSeg0, fSeg1, fSeg2];
  const seg = fSeg.map((f0) =>
    spring({ frame: frame - f0, fps, config: { damping: 12, mass: 0.5, stiffness: 180 } }),
  );

  const juntas = [
    ip(frame, [fSeg1 + 4, fSeg1 + 5, fSeg1 + 12], [0, 1, 0]),
    ip(frame, [fSeg2 + 3, fSeg2 + 4, fSeg2 + 11], [0, 1, 0]),
  ];

  const solda = ip(frame, [fSolda, fSolda + 4, fSolda + 14], [0, 1, 0]);

  const viaja = c01(ip(frame, [fParte, impactFrame], [0, 1], SUCK));
  const borrao = ip(frame, [fParte, fParte + 16, impactFrame - 8, impactFrame], [0, 0.55, 0.9, 0]);
  const pose: Pose = {
    cx: ip(viaja, [0, 1], [POSE_TRILHO.cx, POSE_ATARRAXA.cx]),
    cy: ip(viaja, [0, 1], [POSE_TRILHO.cy, lj.yf + 8]),
    escala: ip(viaja, [0, 1], [POSE_TRILHO.escala, POSE_ATARRAXA.escala]),
    rot: 0,
  };

  const costas = c01(ip(frame, [fSolda + 6, fParte], [0, 1], OUT)) * 0.94;

  const leds = [0, 1, 2].map((i) =>
    c01(ip(frame, [impactFrame + i * 2, impactFrame + i * 2 + 6], [0, 1], OUT)),
  );
  const modPisca = ip(frame, [impactFrame, impactFrame + 4, impactFrame + 18], [0, 1, 0.25]);

  const fx0 = lj.cx, fy0 = lj.yf + 8;
  const faiscas = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + 0.4;
    const p = spring({
      frame: frame - impactFrame - (i % 3), fps,
      config: { damping: 16, mass: 0.4, stiffness: 130 },
    });
    return {
      x: fx0 + Math.cos(a) * ip(p, [0, 1], [0, 46 + (i % 3) * 13]),
      y: fy0 + Math.sin(a) * ip(p, [0, 1], [0, 32 + (i % 3) * 9]) - ip(p, [0, 1], [0, 14]),
      op: ip(p, [0, 0.2, 1], [0, 0.95, 0]),
      r: ip(p, [0, 1], [4.2, 1.4]),
      c: i % 2 ? KIN.gold : KIN.cyan,
    };
  });

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox
          x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo}
        />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <GlowDefs id="nnm-glow" std={3} />
          <clipPath id="nnm-zona">
            <rect x={zx} y={zy} width={zw} height={zh} />
          </clipPath>
        </defs>
        <LajeDefs id="nnm" />

        <g opacity={vivo} clipPath="url(#nnm-zona)">
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <g transform={`translate(${lj.cx} ${lj.yf}) scale(${escLaje}) translate(${-lj.cx} ${-lj.yf})`}>
              <Laje
                g={lj} p={lajeP} estado="solida"
                costura={0.6 + 0.4 * Math.sin(frame / 9)}
                corCostura={frame >= impactFrame ? KIN.green : KIN.cyan}
                grade={0.45} sombra={0.3}
              />
              <ModuloSistema
                x={lj.cx} y={lj.y} estado="solido" op={lajeP}
                leds={leds} whats={modPisca} pulso={1 + 0.06 * modPisca} glow={glow}
              />
              <Celulas x={tarja.x} y={tarja.y} n={4} acesas={0} cor={MORTO} op={lajeP} />
            </g>

            <Trilho pose={POSE_TRILHO} p={trilhoP} op={trilhoOp * 0.9} sw={swDaPose(POSE_TRILHO, sw)} />

            {costas > 0.01 ? (
              <g transform={transf(pose)} opacity={costas}>
                {[0, 1, 2].map((i) => {
                  const g = segGeo(i);
                  return (
                    <rect
                      key={i} x={g.x - 1} y={g.y - 1} width={g.w + 2} height={g.h + 2}
                      rx={SEG.r} fill={KIN.bg}
                    />
                  );
                })}
              </g>
            ) : null}

            <Placa
              pose={pose}
              estado={viaja > 0.98 ? "atarraxa" : "monta"}
              seg={seg}
              juntas={juntas}
              textos={rotulos}
              borrao={borrao}
              pulse={imp.pulse + 0.03 * solda}
              sw={swDaPose(pose, sw)}
              glow={glow}
            />

            {frame >= impactFrame && frame < impactFrame + 30
              ? faiscas.map((f, i) =>
                  f.op <= 0.01 ? null : (
                    <circle key={i} cx={f.x} cy={f.y} r={f.r} fill={f.c} opacity={f.op} filter={glow} />
                  ),
                )
              : null}
          </g>

          {imp.flash > 0.005 ? (
            <rect
              x={zx} y={zy} width={zw} height={zh} fill={KIN.gold}
              opacity={imp.flash * 0.5 * vivo} style={{ mixBlendMode: "screen" }}
            />
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const verificaNomeNaMaquina = (): string[] => {
  const e: string[] = [];
  const meiaT = PLACA_BOX.w / 2;
  if (POSE_TRILHO.cx - meiaT < 20 || POSE_TRILHO.cx + meiaT > 560) e.push("trilho fora da ilha");
  if (LAJE_DOMINIO.xf1 > 555) e.push("laje invade a envoltória do rosto (x>=555)");
  return e;
};
