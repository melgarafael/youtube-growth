import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, GlowDefs, KIN, Ricochet, Scrim, SUCK, useImpact } from "./fx";
import { arcoPath, CIRCUITO, comprimentoArco, ctrlDoArco, pontoNoArco, Traco, useFade } from "./kitAgenda";

const B = CIRCUITO.b6_05;
const kIda = ctrlDoArco(B.A, B.C, B.idaTopoY);
const kVolta = ctrlDoArco(B.A, B.C, B.voltaTopoY);

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const zNo = z.union([
  z.object({
    x: z.number(), y: z.number(),
    r: z.number().optional(), anel: z.number().optional(), rotulo: z.string().optional(),
  }),
  z.array(z.number()),
]);

const zRot = z.union([z.object({ x: z.number(), y: z.number() }), z.string()]);
const zScrim = z.union([
  z.object({ cx: z.number(), cy: z.number(), rx: z.number(), ry: z.number(), intensity: z.number() }),
  z.number(),
]);
type TNo = z.infer<typeof zNo>;
type TRot = z.infer<typeof zRot>;

const par = (n: TNo, rDefault: number) =>
  Array.isArray(n)
    ? { x: n[0], y: n[1], r: rDefault, anel: undefined as number | undefined, rotulo: "" }
    : { x: n.x, y: n.y, r: n.r ?? rDefault, anel: n.anel, rotulo: n.rotulo ?? "" };

export const circuitoIdaVoltaSchema = z.object({
  durF: z.number().default(111),
  impactFrame: z.number().default(61),
  transparent: z.boolean().optional(),
  anchor: z.string().default("320,560,1100,940"),
  fase: z.enum(["fecha", "quebra"]).default("fecha"),

  noA: zNo.default({ x: B.A[0], y: B.A[1], r: B.r, rotulo: "WhatsApp" }),

  noB: zNo.default({ x: kIda[0], y: B.idaTopoY, r: 46, anel: 60, rotulo: "VPS" }),
  noC: zNo.default({ x: B.C[0], y: B.C[1], r: B.r, rotulo: "OpenAI" }),
  noR: z.number().default(CIRCUITO.r),

  ctrlIda: z.object({ x: z.number(), y: z.number() }).default({ x: kIda[0], y: kIda[1] }),
  ctrlVolta: z.object({ x: z.number(), y: z.number() }).default({ x: kVolta[0], y: kVolta[1] }),
  arcoIdaTopoY: z.number().default(CIRCUITO.idaTopoY),
  arcoVoltaTopoY: z.number().default(CIRCUITO.voltaTopoY),

  rotuloA: zRot.default({ x: 410, y: 916 }),
  rotuloB: zRot.default({ x: 710, y: 600 }),
  rotuloC: zRot.default({ x: 1015, y: 916 }),
  corpoRotulo: z.number().default(44),
  rotuloPx: z.number().default(40),

  caixa: z.array(z.number()).default([320, 560, 1100, 940]),
  scrim: zScrim.default({ cx: 36.98, cy: 69.44, rx: 53.45, ry: 46.3, intensity: 0.88 }),

  fNoC: z.number().default(12),
  fDispara: z.number().default(24),
  fVertice: z.number().default(61),
  framesDrawVolta: z.number().default(14),
  fNadir: z.number().default(88),
  fOnline: z.number().default(98),
  fFecha: z.number().default(105),

  quebraEm: z.number().default(0.6),
  cacos: z.number().default(7),

  corIda: z.string().default(CIRCUITO.corIda),
  corVolta: z.string().default(CIRCUITO.corVolta),
  corAnel: z.string().default(KIN.green),
  corQuebra: z.string().default(CIRCUITO.corQuebra),
  corArco: z.string().default(KIN.grid),
  hzAnelAntes: z.number().default(1),
  hzAnelDepois: z.number().default(2),
  engrossaAnelPx: z.number().default(2),

  pacoteTemTexto: z.boolean().default(false),
  shake: z.number().default(2.2),
  ricochetN: z.number().default(8),
  ricochetSpread: z.number().default(70),
  flashRestritoAoNo: z.boolean().default(true),
  fadeSaidaF: z.number().default(11),
});
type Props = z.infer<typeof circuitoIdaVoltaSchema>;

const Losango: React.FC<{ d: number; cor: string; fill?: boolean; w?: number }> = ({ d, cor, fill, w = 3 }) => (
  <path d={`M 0 ${-d} L ${d} 0 L 0 ${d} L ${-d} 0 Z`}
        fill={fill ? cor : "none"} stroke={fill ? "none" : cor} strokeWidth={w} strokeLinejoin="round" />
);

const anelComFalha = (r: number, meioDeg: number, falhaDeg: number) => {
  const rad = (d: number) => (d * Math.PI) / 180;
  const a1 = meioDeg + falhaDeg / 2;
  const a2 = meioDeg + 360 - falhaDeg / 2;
  const varrido = a2 - a1;
  return `M ${r * Math.cos(rad(a1))} ${r * Math.sin(rad(a1))} A ${r} ${r} 0 ${varrido > 180 ? 1 : 0} 1 ${r * Math.cos(rad(a2))} ${r * Math.sin(rad(a2))}`;
};

export const MotionCircuitoIdaEVolta: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const quebra = p.fase === "quebra";

  const saidaF = quebra ? p.fadeSaidaF : Math.min(p.fadeSaidaF, p.durF - p.fFecha);
  const fade = useFade(p.durF, saidaF);

  const A = par(p.noA, quebra ? p.noR : B.r);
  const C = quebra ? par(p.noB, p.noR) : par(p.noC, B.r);
  const V = quebra ? null : par(p.noB, 46);
  const a: [number, number] = [A.x, A.y];
  const c: [number, number] = [C.x, C.y];

  const apice = (ctrl: { y: number }) => (A.y + 2 * ctrl.y + C.y) / 4;
  const idaTopoY = quebra ? p.arcoIdaTopoY : apice(p.ctrlIda);
  const voltaTopoY = quebra ? p.arcoVoltaTopoY : apice(p.ctrlVolta);
  const Lida = comprimentoArco(a, c, idaTopoY);
  const Lvolta = comprimentoArco(c, a, voltaTopoY);

  const textoDe = (r: TRot, no: { rotulo: string }) => (typeof r === "string" ? r : no.rotulo);
  const posDe = (r: TRot, no: { x: number; y: number; r: number }, dy: number) =>
    typeof r === "string" ? { x: no.x, y: no.y + no.r + dy } : r;
  const corpo = quebra ? p.rotuloPx : p.corpoRotulo;

  const [cx0, cy0, cx1, cy1] = p.caixa;
  const scrimNum = typeof p.scrim === "number";
  const sc = scrimNum
    ? (() => {
        const cx = (((cx0 + cx1) / 2) / 1920) * 100;
        const cy = (((cy0 + cy1) / 2) / 1080) * 100;
        return {
          cx, cy,
          rx: Math.min(cobre((cx1 - cx0) / 2, 1920), (78.6 - cx) / 0.78),
          ry: cobre((cy1 - cy0) / 2, 1080),
          intensity: p.scrim as number,
        };
      })()
    : (p.scrim as { cx: number; cy: number; rx: number; ry: number; intensity: number });

  const poco = (n: { x: number; y: number; r: number }) => ({
    cx: (n.x / 1920) * 100,
    cy: ((n.y + 40) / 1080) * 100,
    rx: cobre(n.r + 60, 1920),
    ry: cobre(n.r + 110, 1080),
    intensity: (p.scrim as number) * 0.72 * fade,
  });

  const shakeAmp = quebra ? 3 : p.shake;
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: shakeAmp, pulse: 0.14,
  });
  const corPico = quebra ? p.corQuebra : p.corVolta;

  const nasce = (f0: number) =>
    spring({ frame: frame - f0, fps, config: { damping: 14, mass: 0.5, stiffness: 200 } });
  const pA = nasce(0);
  const pV = nasce(2);
  const pC = quebra ? nasce(4) : nasce(p.fNoC);

  const pIda = quebra
    ? interpolate(frame, [8, 34], [0, 1], clamp)
    : frame < p.fNoC
      ? interpolate(frame, [0, 8], [0, 0.5], clamp)
      : interpolate(frame, [p.fNoC, p.fNoC + 8], [0.5, 1], clamp);

  const fSaiVolta = quebra ? 48 : p.fVertice;
  const tIdaEm = (f: number) => (quebra
    ? interpolate(f, [8, 34], [0, 1], { ...clamp, easing: SUCK })
    : interpolate(f, [p.fDispara, p.fVertice], [0.5, 1], { ...clamp, easing: SUCK }));

  const tVoltaEm = (f: number) => (quebra
    ? interpolate(f, [48, 53, p.impactFrame], [0, 0.09, p.quebraEm], clamp)
    : interpolate(f, [p.fVertice, p.fVertice + 6, p.fNadir, p.fFecha], [0, 0.14, 0.5, 1], clamp));
  const ondeEm = (f: number) => (f >= fSaiVolta
    ? pontoNoArco(c, a, voltaTopoY, tVoltaEm(f))
    : pontoNoArco(a, c, idaTopoY, tIdaEm(f)));
  const tVolta = tVoltaEm(frame);
  const pos = ondeEm(frame);

  const corPacote = (quebra ? frame < 41 : frame < p.fVertice) ? p.corIda : p.corVolta;

  const giroVirada = quebra ? interpolate(frame, [34, 48], [0, 180], clamp) : 0;

  const morte = quebra
    ? interpolate(frame, [p.impactFrame, p.impactFrame + 6], [1, 0], clamp)
    : interpolate(frame, [p.fFecha, p.fFecha + 7], [1, 0], clamp);
  const nascePacote = quebra ? interpolate(frame, [8, 14], [0, 1], clamp) : interpolate(frame, [2, 10], [0, 1], clamp);
  const pacoteOp = nascePacote * morte;
  const pacoteS = (quebra ? 1 : interpolate(frame, [p.fFecha, p.fFecha + 7], [1, 0.12], clamp))
    * (quebra ? interpolate(frame, [p.impactFrame, p.impactFrame + 6], [1, 0.2], clamp) : 1);

  const pVolta = quebra
    ? (frame < fSaiVolta ? 0 : Math.min(tVolta + 0.02, 1))
    : interpolate(frame, [p.fVertice, p.fVertice + p.framesDrawVolta], [0, 1], clamp);

  const faseAnel = frame < p.fNadir
    ? (frame / fps) * p.hzAnelAntes
    : (p.fNadir / fps) * p.hzAnelAntes + ((frame - p.fNadir) / fps) * p.hzAnelDepois;
  const bat = 0.5 + 0.5 * Math.sin(faseAnel * Math.PI * 2);

  const anelCheio = interpolate(frame, [p.fNadir, p.fOnline], [0, 1], clamp);

  const prog = interpolate(frame, [p.impactFrame, p.durF - p.fadeSaidaF], [0, 1], clamp);
  const cacos = Array.from({ length: p.cacos }, (_, i) => {
    const t0 = (i / p.cacos) * p.quebraEm;
    const t1 = ((i + 1) / p.cacos) * p.quebraEm;
    const q0 = pontoNoArco(c, a, voltaTopoY, t0);
    const q1 = pontoNoArco(c, a, voltaTopoY, t1);
    const meio = pontoNoArco(c, a, voltaTopoY, (t0 + t1) / 2);
    return {
      d: `M ${q0.x - meio.x} ${q0.y - meio.y} Q 0 0 ${q1.x - meio.x} ${q1.y - meio.y}`,
      cx: meio.x, cy: meio.y,
      dx: (i - (p.cacos - 1) / 2) * 26 * prog,
      dy: 520 * prog * prog,
      rot: (i % 2 ? 1 : -1) * prog * (170 + i * 14),
    };
  });

  const varre = interpolate(frame, [p.fFecha - 3, p.fFecha + 6], [0, 1], clamp);
  const snapA = interpolate(
    spring({ frame: frame - p.fFecha, fps, config: { damping: 9, mass: 0.4, stiffness: 240 } }),
    [0, 0.45, 1], [0, 1, 0], clamp);

  const flashCor = quebra ? p.corQuebra : p.corVolta;
  const flashEm = quebra ? pontoNoArco(c, a, voltaTopoY, p.quebraEm) : { x: C.x, y: C.y };

  const rotA = posDe(p.rotuloA, A, 96);
  const rotC = posDe(quebra ? p.rotuloB : p.rotuloC, C, 96);
  const rotV = V ? posDe(p.rotuloB, V, 96) : null;

  const Rotulo: React.FC<{ x: number; y: number; t: string; op: number; cor: string }> = ({ x, y, t, op, cor }) => (
    <text x={x} y={y} textAnchor="middle" opacity={op}
          style={{ fontFamily: SANS, fontWeight: 800, fontSize: corpo, letterSpacing: 0.5 }}
          fill={cor} stroke={KIN.bg} strokeWidth={7} paintOrder="stroke" strokeLinejoin="round">
      {t}
    </text>
  );

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Scrim cx={sc.cx} cy={sc.cy} rx={sc.rx} ry={sc.ry} intensity={sc.intensity * fade} />
      {scrimNum && <Scrim {...poco(A)} />}
      {scrimNum && <Scrim {...poco(C)} />}

      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <GlowDefs id="cg" std={4} />
          <linearGradient id="cvarre" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={p.corIda} />
            <stop offset="100%" stopColor={p.corVolta} />
          </linearGradient>
        </defs>

        <g transform={`translate(${shakeX}, ${shakeY})`} opacity={fade}>
          <path d={arcoPath(a, c, idaTopoY)} fill="none" stroke={p.corArco} strokeWidth={2} opacity={0.55} />
          <path d={arcoPath(c, a, voltaTopoY)} fill="none" stroke={p.corArco} strokeWidth={2} opacity={0.55} />

          <path d={arcoPath(a, c, idaTopoY)} fill="none" stroke={p.corIda} strokeWidth={4}
                strokeLinecap="round" filter="url(#cg)"
                strokeDasharray={Lida} strokeDashoffset={Lida * (1 - pIda)} />

          {!(quebra && frame >= p.impactFrame) && (
            <path d={arcoPath(c, a, voltaTopoY)} fill="none" stroke={p.corVolta} strokeWidth={4}
                  strokeLinecap="round" filter="url(#cg)"
                  strokeDasharray={Lvolta} strokeDashoffset={Lvolta * (1 - pVolta)} />
          )}

          {quebra && frame >= p.impactFrame && cacos.map((k, i) => (
            <g key={i} transform={`translate(${k.cx + k.dx}, ${k.cy + k.dy}) rotate(${k.rot})`}
               opacity={interpolate(prog, [0, 0.75, 1], [1, 0.9, 0.25], clamp)}>
              <path d={k.d} fill="none" stroke={p.corQuebra} strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}

          {!quebra && varre > 0 && varre < 1 && (
            <>
              <path d={arcoPath(a, c, idaTopoY)} fill="none" stroke="url(#cvarre)" strokeWidth={9}
                    strokeLinecap="round" opacity={0.95}
                    strokeDasharray={`${Lida * 0.22} ${Lida}`}
                    strokeDashoffset={interpolate(varre, [0, 0.55], [Lida * 0.22, -Lida], clamp)} />
              <path d={arcoPath(c, a, voltaTopoY)} fill="none" stroke="url(#cvarre)" strokeWidth={9}
                    strokeLinecap="round" opacity={0.95}
                    strokeDasharray={`${Lvolta * 0.22} ${Lvolta}`}
                    strokeDashoffset={interpolate(varre, [0.45, 1], [Lvolta * 0.22, -Lvolta], clamp)} />
            </>
          )}

          {!quebra && V && frame >= p.fNadir && frame < p.fNadir + 10 && (
            <Traco x1={V.x} y1={voltaTopoY - 6} x2={V.x} y2={V.y + (V.anel ?? 60) + 4}
                   p={interpolate(frame, [p.fNadir, p.fNadir + 5], [0, 1], clamp)}
                   w={4} cor={p.corAnel} halo />
          )}

          <g transform={`translate(${A.x}, ${A.y}) scale(${interpolate(pA, [0, 1], [0.6, 1], clamp)})`}
             opacity={interpolate(pA, [0, 1], [0, 1], clamp)}>
            <circle r={A.r - 2} fill={KIN.bg}
                    opacity={quebra && frame >= p.impactFrame ? 0.82 : 0.55} />
            {quebra && frame >= p.impactFrame ? (
              <path
                d={anelComFalha(A.r, pontoNoArco(c, a, voltaTopoY, 0.985).ang + 180,
                  interpolate(frame, [p.impactFrame, p.impactFrame + 8], [2, 74], clamp))}
                fill="none" stroke={p.corIda} strokeWidth={4} strokeLinecap="round"
                opacity={0.3 + 0.22 * (0.5 + 0.5 * Math.sin((frame / fps) * Math.PI * 2 * 1.1))} />
            ) : (
              <circle r={A.r} fill="none" stroke={p.corIda} strokeWidth={4} filter="url(#cg)" />
            )}
            {!quebra ? (

              <g stroke={p.corIda} strokeWidth={3} fill="none" strokeLinejoin="round">
                <rect x={-21} y={-17} width={42} height={30} rx={9} />
                <path d="M -10 13 L -14 24 L -1 13" />
              </g>
            ) : (
              <circle r={A.r - 20} fill="none" stroke={p.corIda} strokeWidth={2.5}
                      opacity={frame >= p.impactFrame ? 0.22 : 0.5} />
            )}
            {!quebra && snapA > 0 && (
              <circle r={A.r + 10 + snapA * 26} fill="none" stroke={p.corVolta}
                      strokeWidth={5} opacity={snapA * 0.9} />
            )}
          </g>

          {V && (
            <g transform={`translate(${V.x}, ${V.y}) scale(${interpolate(pV, [0, 1], [0.6, 1], clamp)})`}
               opacity={interpolate(pV, [0, 1], [0, 1], clamp)}>
              <circle r={(V.anel ?? 60) + bat * 5} fill="none" stroke={p.corAnel}
                      strokeWidth={3 + p.engrossaAnelPx * anelCheio}
                      opacity={(0.3 + 0.6 * bat) * (1 + 0.35 * anelCheio)} />
              <circle r={V.r} fill={KIN.bg} fillOpacity={0.45} stroke={p.corIda} strokeWidth={4} filter="url(#cg)" />
              {[-15, 0, 15].map((dy) => (
                <circle key={dy} cx={31} cy={dy} r={3.6} fill={p.corAnel} opacity={0.35 + 0.65 * bat} />
              ))}
            </g>
          )}

          <g transform={`translate(${C.x}, ${C.y}) scale(${interpolate(pC, [0, 1], [0.6, 1], clamp) * (1 + pulse)})`}
             opacity={interpolate(pC, [0, 1], [0, 1], clamp)}>
            <circle r={C.r + 8 + pulse * 40} fill={corPico}
                    opacity={frame < p.impactFrame ? 0 : 0.16 * interpolate(frame - p.impactFrame, [0, 10], [1, 0], clamp)} />
            <circle r={C.r - 2} fill={KIN.bg} opacity={0.55} />
            <circle r={C.r} fill="none" stroke={frame >= (quebra ? 34 : p.fVertice) ? p.corVolta : p.corIda}
                    strokeWidth={4} filter="url(#cg)" />
            {!quebra ? (
              <Losango d={C.r - 16} cor={frame >= p.fVertice ? p.corVolta : p.corIda} />
            ) : (
              <circle r={C.r - 20} fill="none" strokeWidth={2.5}
                      stroke={frame >= 34 ? p.corVolta : p.corIda} opacity={0.55} />
            )}
          </g>

          {pacoteOp > 0.01 && (
            <g opacity={pacoteOp}>
              {[1, 2, 3].map((k) => {
                const q = ondeEm(frame - k);
                if (Math.hypot(q.x - pos.x, q.y - pos.y) < 5) return null;
                return (
                  <g key={k} transform={`translate(${q.x}, ${q.y}) scale(${pacoteS * (0.9 - k * 0.16)})`}
                     opacity={0.34 - k * 0.08}>
                    <Losango d={15} cor={corPacote} fill />
                  </g>
                );
              })}
              <g transform={`translate(${pos.x}, ${pos.y}) rotate(${pos.ang * 0.25 + giroVirada}) scale(${pacoteS})`}>
                <circle r={26} fill={corPacote} opacity={0.16} />
                <Losango d={15} cor={corPacote} fill />
              </g>
            </g>
          )}

          <Rotulo x={rotA.x} y={rotA.y} t={textoDe(p.rotuloA, A)} cor={p.corIda}
                  op={interpolate(pA, [0.2, 1], [0, 1], clamp)} />
          {V && rotV && (
            <Rotulo x={rotV.x} y={rotV.y} t={textoDe(p.rotuloB, V)} cor={p.corAnel}
                    op={interpolate(pV, [0.2, 1], [0, 1], clamp)} />
          )}
          <Rotulo x={rotC.x} y={rotC.y} t={quebra ? textoDe(p.rotuloB, C) : textoDe(p.rotuloC, C)}
                  cor={frame >= (quebra ? 34 : p.fVertice) ? p.corVolta : p.corIda}
                  op={interpolate(pC, [0.2, 1], [0, 1], clamp)} />
        </g>
      </svg>

      {p.flashRestritoAoNo ? (
        <div style={{
          position: "absolute", left: flashEm.x - 310, top: flashEm.y - 310, width: 620, height: 620,
          borderRadius: "50%", pointerEvents: "none",
          background: `radial-gradient(50% 50% at 50% 50%, ${flashCor}, transparent 66%)`,

          opacity: Math.min(1, flash * 1.6) * fade,
        }} />
      ) : null}
      <div style={{ position: "absolute", left: flashEm.x, top: flashEm.y, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[flashCor, quebra ? p.corIda : "#FFFFFF"]}
                  count={p.ricochetN} spread={p.ricochetSpread} />
      </div>
    </AbsoluteFill>
  );
};

export const circuitoIdaVoltaDefaults: Props = circuitoIdaVoltaSchema.parse({});
