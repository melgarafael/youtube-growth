import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  CORES, Feixe, LAJE_DOMINIO, POSE_ATARRAXA, Placa, Pose, SEG, Slot,
  corpoSeg, faceXY, portaLateralXY, segGeo, swDaPose, transf,
} from "./dominioPlaca";
import { Laje, LajeDefs, ModuloSistema, flutua, lajeGeo } from "./lajeVps";
import { Porta } from "./portaDaVps";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const slotDaFrenteSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),

  impactFrame: z.number().int(),

  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeInF: z.number().int(),
  fadeOutF: z.number().int(),

  fCrava: z.number().int(),

  fColchete: z.number().int(),

  fRisco: z.number().int(),

  fRecua: z.number().int(),

  fRecuaFim: z.number().int(),

  deslizaPx: z.number(),

  rotulos: z.array(z.string()),
  sw: z.number(),
});

export const slotDaFrenteDefaults: z.infer<typeof slotDaFrenteSchema> = {
  durF: 192,
  transparent: true,
  impactFrame: 178,
  zx: 20, zy: 40, zw: 540, zh: 410,
  scrimOp: 0.8,
  scrimFadeL: 45, scrimFadeR: 35, scrimFadeT: 70, scrimFadeB: 60,
  fadeInF: 6,
  fadeOutF: 6,
  fCrava: 12,
  fColchete: 47,
  fRisco: 62,
  fRecua: 84,
  fRecuaFim: 149,
  deslizaPx: 24,
  rotulos: ["", "", ""],
  sw: 2.5,
};

export const MotionSlotDaFrente: React.FC<z.infer<typeof slotDaFrenteSchema>> = ({
  durF, transparent, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB,
  fadeInF, fadeOutF, fCrava, fColchete, fRisco, fRecua, fRecuaFim, deslizaPx, rotulos, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.4, pulse: 0.06, flashDur: 9 });
  const glow = "url(#sdf-glow)";

  const entra = c01(ip(frame, [0, fadeInF], [0, 1], OUT));
  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const vivo = entra * fade;
  const pos = frame >= impactFrame;

  const fVira = impactFrame - 8;
  const vira = frame >= fVira;

  const bob = flutua(frame);
  const lj = lajeGeo(LAJE_DOMINIO.cx, LAJE_DOMINIO.y + bob, LAJE_DOMINIO.w);
  const porta = portaLateralXY(lj);
  const face = faceXY(lj);

  const desliza = ip(frame, [fRecua, fRecuaFim - 9], [0, -deslizaPx], OUT);
  const pose: Pose = { ...POSE_ATARRAXA, cx: POSE_ATARRAXA.cx + desliza, cy: lj.yf + 8 };
  const traco = swDaPose(pose, sw);

  const s0 = segGeo(0);
  const bocaX = (s0.x - 226) * POSE_ATARRAXA.escala + pose.cx;
  const bocaY = (s0.y - SEG.h / 2 - SEG.y) * POSE_ATARRAXA.escala + pose.cy;
  const boca = { x: bocaX, y: bocaY };

  const crava = spring({ frame: frame - fCrava, fps, config: { damping: 11, mass: 0.5, stiffness: 200 } });

  const feixeFino = c01(ip(frame, [fCrava + 4, fCrava + 20], [0, 1], OUT)) * c01(ip(frame, [fRecua, fRecua + 22], [1, 0], SUCK));

  const portaP = c01(ip(frame, [fCrava + 2, fCrava + 14], [0, 1], OUT)) * c01(ip(frame, [fRecua + 6, fRecua + 28], [1, 0], OUT));
  const abre = c01(ip(frame, [fCrava + 6, fCrava + 18], [0, 1], OUT)) * c01(ip(frame, [fRecua, fRecua + 20], [1, 0]));

  const baia = c01(ip(frame, [fCrava + 10, fCrava + 22], [0, 1], OUT)) * c01(ip(frame, [fRecua + 4, fRecua + 26], [1, 0]));
  const leds = [baia, 0, 0];

  const some = c01(ip(frame, [fRecua, fRecua + 14], [1, 0], OUT));
  const colchete = c01(ip(frame, [fColchete, fColchete + 10], [0, 1], SUCK)) * some;
  const risco = c01(ip(frame, [fRisco, fRisco + 8], [0, 1], OUT)) * some;

  const piscar = 0.5 + 0.5 * Math.sin(frame / 7);

  const arroba = c01(ip(frame, [fVira, impactFrame], [0, 1], SNAP));
  const arrancaY = -ip(frame, [fVira, impactFrame + 2], [0, 230], OUT);
  const arrancaOp = c01(ip(frame, [fVira + 1, impactFrame], [1, 0]));
  const corpoPalavra = rotulos[0] ? corpoSeg(rotulos[0], 0) * POSE_ATARRAXA.escala : 0;

  const feixeFace = c01(ip(frame, [fVira + 3, impactFrame], [0, 1], SUCK));

  const acende = ip(frame, [impactFrame - 1, impactFrame, impactFrame + 9], [0, 1, 0]);
  const snap = spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 190 } });
  const escLaje = 1 + 0.045 * ip(snap, [0, 0.5, 1], [0, 1, 0]);

  const faiscas = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + 0.5;
    const p = spring({ frame: frame - impactFrame - (i % 3), fps, config: { damping: 16, mass: 0.4, stiffness: 135 } });
    return {
      x: face.x + Math.cos(a) * ip(p, [0, 1], [0, 52 + (i % 3) * 12]),
      y: face.y + Math.sin(a) * ip(p, [0, 1], [0, 30 + (i % 3) * 8]) - ip(p, [0, 1], [0, 12]),
      op: ip(p, [0, 0.2, 1], [0, 0.9, 0]),
      r: ip(p, [0, 1], [4.4, 1.4]),
      c: i % 2 ? KIN.green : KIN.gold,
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
          <GlowDefs id="sdf-glow" std={3} />
          <radialGradient id="sdf-flash" cx="0.54" cy="0.68" r="0.62">
            <stop offset="0" stopColor={KIN.green} stopOpacity="1" />
            <stop offset="0.55" stopColor={KIN.green} stopOpacity="0.45" />
            <stop offset="1" stopColor={KIN.green} stopOpacity="0" />
          </radialGradient>
          <clipPath id="sdf-zona">
            <rect x={zx} y={zy} width={zw} height={zh} />
          </clipPath>
        </defs>
        <LajeDefs id="sdf" />

        <g opacity={vivo} clipPath="url(#sdf-zona)">
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <g transform={`translate(${lj.cx} ${lj.yf}) scale(${escLaje}) translate(${-lj.cx} ${-lj.yf})`}>
              <Laje
                g={lj} estado="solida"
                costura={0.6 + 0.4 * Math.sin(frame / 9)}
                corCostura={pos ? KIN.green : KIN.cyan}
                grade={0.45} sombra={0.3}
              />
              {acende > 0.01 ? (
                <path d={lj.d} fill={KIN.green} fillOpacity={0.72 * acende} stroke={KIN.green} strokeWidth={traco * 1.6} strokeOpacity={acende} strokeLinejoin="round" />
              ) : null}
              <ModuloSistema
                x={lj.cx} y={lj.y} estado="solido"
                leds={leds} whats={0.2 + 0.8 * acende} pulso={1 + 0.05 * acende} glow={glow}
              />
            </g>

            <Porta
              x={porta.x} y={porta.y} p={portaP} abertura={abre}
              pontosAcesos={3 * baia} cor={CORES.feixeLateral} sw={traco} op={portaP} glow={glow}
            />

            {feixeFino > 0.01 ? (
              <Feixe de={boca} laje={lj} destino="portaLateral" p={feixeFino}
                     pulsos={[(frame % 26) / 26]} op={feixeFino} glow={glow} />
            ) : null}
            {feixeFace > 0.01 ? (
              <Feixe de={boca} laje={lj} destino="face" p={feixeFace}
                     pulsos={[((frame - impactFrame) % 10) / 10]} op={feixeFace} glow={glow} />
            ) : null}

            <Placa
              pose={pose} estado="atarraxa" seg={[1, 1, 1]}
              textos={["", rotulos[1] ?? "", rotulos[2] ?? ""]}
              pulse={imp.pulse} sw={traco} glow={glow}
            />

            <Slot
              pose={pose}
              conteudo={frame >= fCrava ? "palavra" : null}
              texto={vira ? "" : (rotulos[0] ?? "")}
              piscar={frame < fCrava ? piscar : (frame >= fRecuaFim && !vira ? piscar : 0)}
              colchete={colchete} risco={risco}
              cravada={frame >= fCrava ? crava : 1}
              vaoOp={1 - 0.85 * arroba}
              sw={traco} glow={glow}
            />

            {vira && arrancaOp > 0.01 && corpoPalavra > 0 ? (
              <g transform={`translate(0 ${arrancaY})`} opacity={arrancaOp}>
                <text
                  x={boca.x + (SEG.w[0] / 2) * POSE_ATARRAXA.escala}
                  y={pose.cy}
                  fill={CORES.corpo} fontSize={corpoPalavra}
                  fontFamily="Inter, system-ui, sans-serif" fontWeight={700}
                  textAnchor="middle" dominantBaseline="central"
                  style={{ paintOrder: "stroke", stroke: "rgba(7,9,14,0.9)", strokeWidth: 6 }}
                >
                  {rotulos[0]}
                </text>
              </g>
            ) : null}

            {vira ? (
              <g transform={`translate(0 ${ip(arroba, [0, 1], [-56, 0])})`}>
                <Slot
                  pose={pose} conteudo="arroba"
                  giro={1.5 * arroba} cravada={arroba} vaoOp={0}
                  sw={traco} glow={glow}
                />
              </g>
            ) : null}

            {pos && frame < impactFrame + 26
              ? faiscas.map((f, i) =>
                  f.op <= 0.01 ? null : (
                    <circle key={i} cx={f.x} cy={f.y} r={f.r} fill={f.c} opacity={f.op} filter={glow} />
                  ),
                )
              : null}
          </g>

          {imp.flash > 0.005 ? (
            <rect x={zx} y={zy} width={zw} height={zh} fill="url(#sdf-flash)"
                  opacity={imp.flash * 0.5 * vivo} style={{ mixBlendMode: "screen" }} />
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const verificaSlotDaFrente = (): string[] => {
  const e: string[] = [];
  const meia = (452 * POSE_ATARRAXA.escala) / 2;
  const cxMin = POSE_ATARRAXA.cx - slotDaFrenteDefaults.deslizaPx;
  if (cxMin - meia < 20) e.push("a placa deslizada sai da ilha pela esquerda");
  if (POSE_ATARRAXA.cx + meia > 555) e.push("a placa invade a envoltória do rosto (x>=555)");
  if (LAJE_DOMINIO.xf1 > 555) e.push("a laje invade a envoltória do rosto (x>=555)");
  if (slotDaFrenteDefaults.impactFrame + 14 !== slotDaFrenteDefaults.durF)
    e.push("o pico não tem os 14 frames até o corte de bloco");
  return e;
};
