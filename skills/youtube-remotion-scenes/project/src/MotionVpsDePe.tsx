import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, GlowDefs, KIN, OUT, PISO, Ricochet, SUCK, useImpact } from "./fx";
import { Traco } from "./kitAgenda";
import { Anel24h, Modulo, Rack, rackGeo } from "./rackVps";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const vpsDePeSchema = z.object({
  durF: z.number().default(201),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),

  zona: z.array(z.number()).default([1452, 40, 1900, 560]),

  base: z.array(z.number()).default([1676, 436]),

  escala: z.number().default(0.3),

  scrimElipse: z.array(z.number()).default([1676, 300, 224, 260]),

  scrimPlato: z.number().default(0.72),
  scrimOp: z.number().default(0.88),

  scrimEscala0: z.array(z.number()).default([0.55, 0.86]),
  scrimCresceF: z.array(z.number()).default([55, 75]),

  chaoF: z.array(z.number()).default([0, 5]),
  chaoLarguraFrac: z.number().default(1.55),
  chaoOp: z.array(z.number()).default([0.42, 0.16]),

  subidaPx: z.number().default(54),

  fEntra: z.array(z.number()).default([0, 6]),

  ledStagger: z.number().default(3),

  agentesF: z.number().default(166),
  agentesRamp: z.number().default(8),

  desencontroF: z.number().default(179),
  coresAgente: z.array(z.string()).default([KIN.cyan, KIN.green, KIN.gold]),
  hzAgente: z.array(z.number()).default([0.52, 0.83, 1.18]),

  anelF: z.array(z.number()).default([65, 75]),

  voltaF: z.array(z.number()).default([75, 109, 115]),
  voltaLenta: z.number().default(0.34),

  giroGrausPorFrame: z.number().default(0.18),
  anelStroke: z.number().default(3.4),

  dockF: z.array(z.number()).default([138, 151]),
  dockAlturaPx: z.number().default(196),

  fioOffsetPx: z.number().default(17),
  fioAlturaFrac: z.number().default(0.3),
  fioHz: z.number().default(0.55),

  rotulos: z.array(z.string()).default(["VPS"]),
  rotuloXY: z.array(z.number()).default([1676, 518]),
  rotuloCorpo: z.number().default(34),
  rotuloF: z.array(z.number()).default([6, 13]),

  corRack: z.string().default(KIN.gold),
  corLed: z.string().default(KIN.green),
  corDock: z.string().default(KIN.green),
  corTexto: z.string().default(KIN.gold),

  shake: z.number().default(2.2),
  ricochetSpread: z.number().default(110),
  fadeF: z.array(z.number()).default([0, 4, 192, 200]),
});
type Props = z.infer<typeof vpsDePeSchema>;

export const MotionVpsDePe: React.FC<Props> = ({
  durF, impactFrame, transparent, zona, base, escala,
  scrimElipse, scrimPlato, scrimOp, scrimEscala0, scrimCresceF,
  chaoF, chaoLarguraFrac, chaoOp, subidaPx, fEntra,
  ledStagger, agentesF, agentesRamp, desencontroF, coresAgente, hzAgente,
  anelF, voltaF, voltaLenta, giroGrausPorFrame, anelStroke,
  dockF, dockAlturaPx, fioOffsetPx, fioAlturaFrac, fioHz,
  rotulos, rotuloXY, rotuloCorpo, rotuloF,
  corRack, corLed, corDock, corTexto,
  shake, ricochetSpread, fadeF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const f4 = fadeF.length === 4 ? fadeF : [0, 4, durF - 8, durF];
  const fade = interpolate(frame, f4 as number[], [0, 1, 1, 0], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake, pulse: 0.1,
  });

  const g = rackGeo(base[0] ?? 1676, base[1] ?? 436, escala, "torre");
  const cx = g.centro.x;
  const cy = g.centro.y;

  const [fc0, fc1] = [chaoF[0] ?? 0, chaoF[1] ?? 5];
  const chaoP = interpolate(frame, [fc0, fc1], [0, 1], { ...clamp, easing: OUT });
  const [fe0, fe1] = [fEntra[0] ?? 0, fEntra[1] ?? 6];
  const entra = interpolate(frame, [fe0, fe1], [0, 1], clamp);
  const sobe = interpolate(frame, [fe0, impactFrame], [subidaPx, 0], { ...clamp, easing: SUCK });

  const vivos = Math.max(0, Math.floor((frame - impactFrame) / Math.max(1, ledStagger)) + 1);
  const trocaAgente = interpolate(
    frame, [agentesF - agentesRamp, agentesF], [0, 1], { ...clamp, easing: OUT },
  );

  const batida = (i: number) => {
    const hz = interpolate(
      frame, [desencontroF - 6, desencontroF], [0.8, hzAgente[i] ?? 0.8], clamp,
    );
    return 0.4 + 0.6 * (0.5 + 0.5 * Math.sin((frame / fps) * hz * Math.PI * 2 + i * 2.1));
  };

  const [fa0, fa1] = [anelF[0] ?? 65, anelF[1] ?? 75];
  const anelP = interpolate(frame, [fa0, fa1], [0, 1], { ...clamp, easing: OUT });
  const [fv0, fv1, fv2] = [voltaF[0] ?? 75, voltaF[1] ?? 109, voltaF[2] ?? 115];
  const volta = frame <= fv1
    ? interpolate(frame, [fv0, fv1], [0, voltaLenta], clamp)
    : interpolate(frame, [fv1, fv2], [voltaLenta, 1], { ...clamp, easing: SUCK });

  const fechou = interpolate(frame - fv2, [-1, 0, 9], [1, 2.05, 1], clamp);
  const giro = Math.max(0, frame - fv2) * giroGrausPorFrame;

  const [fd0, fd1] = [dockF[0] ?? 138, dockF[1] ?? 151];
  const dockT = interpolate(frame, [fd0, fd1], [0, 1], { ...clamp, easing: SUCK });
  const dockY = (t: number) => interpolate(t, [0, 1], [-dockAlturaPx, 0], clamp);
  const encaixe = spring({
    frame: frame - fd1, fps, config: { damping: 10, mass: 0.42, stiffness: 250 },
  });
  const squash = interpolate(encaixe, [0, 0.45, 1], [0, 0.13, 0], clamp);
  const dockW = g.w;
  const dockH = g.w * 0.62;
  const dockCy = g.topo.y - dockH / 2;

  const eco = (n: number) => interpolate(frame - n, [fd0, fd1], [0, 1], { ...clamp, easing: SUCK });

  const fioX = g.caixa.x - fioOffsetPx;
  const fioY0 = g.topo.y + 4;
  const fioY1 = g.topo.y + g.h * fioAlturaFrac;
  const fioP = interpolate(frame, [fd1 - 8, fd1], [0, 1], { ...clamp, easing: OUT });
  const fioBat = 0.5 + 0.5 * Math.sin(((frame - fd1) / fps) * fioHz * Math.PI * 2);
  const pulsoY = fioY0 + (fioY1 - fioY0) * (((frame - fd1) / fps) * fioHz % 1);

  const [fr0, fr1] = [rotuloF[0] ?? impactFrame, rotuloF[1] ?? impactFrame + 7];
  const rotP = interpolate(frame, [fr0, fr1], [0, 1], { ...clamp, easing: OUT });
  const corpoRot = Math.max(PISO, rotuloCorpo);
  const [rx, ry] = [rotuloXY[0] ?? cx, rotuloXY[1] ?? 518];
  const txt = rotulos[0] ?? "";

  const [sx, sy, srx, sry] = [
    scrimElipse[0] ?? 1676, scrimElipse[1] ?? 300, scrimElipse[2] ?? 224, scrimElipse[3] ?? 260,
  ];
  const plato = Math.max(0.05, Math.min(0.95, scrimPlato));
  const cresce = interpolate(
    frame, [scrimCresceF[0] ?? 55, scrimCresceF[1] ?? 75], [0, 1], { ...clamp, easing: OUT },
  );
  const srxA = srx * interpolate(cresce, [0, 1], [scrimEscala0[0] ?? 0.55, 1]);
  const sryA = sry * interpolate(cresce, [0, 1], [scrimEscala0[1] ?? 0.86, 1]);
  const [zx0, zy0, zx1, zy1] = [
    zona[0] ?? 1452, zona[1] ?? 40, zona[2] ?? 1900, zona[3] ?? 560,
  ];
  const raioNucleo = Math.min(140, Math.min(cx - zx0, zx1 - cx, cy - zy0, zy1 - cy) - 10);
  const escalaGrupo = 1 + pulse;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, fontFamily: SANS }}>
      <AbsoluteFill style={{ opacity: fade, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <GlowDefs id="vdp-glow" std={3.2} />
            <clipPath id="vdp-piso">
              <rect x={0} y={0} width={1920} height={g.base.y + g.stroke * 0.5} />
            </clipPath>
            <filter id="vdp-sombra" x="-14%" y="-14%" width="128%" height="128%">
              <feDropShadow dx={0} dy={0} stdDeviation={6} floodColor="#05070B"
                            floodOpacity={0.95} />
            </filter>
            <radialGradient id="vdp-nucleo">
              <stop offset="0%" stopColor={corRack} stopOpacity={0.9} />
              <stop offset="52%" stopColor={corRack} stopOpacity={0.22} />
              <stop offset="100%" stopColor={corRack} stopOpacity={0} />
            </radialGradient>
            <radialGradient id="vdp-scrim">
              <stop offset="0%" stopColor="#07090E" stopOpacity={scrimOp} />
              <stop offset={`${plato * 100}%`} stopColor="#07090E" stopOpacity={scrimOp} />
              <stop offset={`${(plato + (1 - plato) * 0.43) * 100}%`} stopColor="#07090E"
                    stopOpacity={scrimOp * 0.63} />
              <stop offset={`${(plato + (1 - plato) * 0.75) * 100}%`} stopColor="#07090E"
                    stopOpacity={scrimOp * 0.25} />
              <stop offset="100%" stopColor="#07090E" stopOpacity={0} />
            </radialGradient>
          </defs>

          <ellipse cx={sx} cy={sy} rx={srxA} ry={sryA} fill="url(#vdp-scrim)" />

          <g filter="url(#vdp-sombra)">
          <g transform={`translate(${cx} ${cy}) scale(${escalaGrupo}) translate(${-cx} ${-cy})`}>
            <g clipPath="url(#vdp-piso)">
            <g transform={`translate(0 ${sobe})`}>
              <Rack g={g} estado="ligado" cor={corRack} corLed={corLed} brilho={entra}
                    ledsVivos={vivos} frame={frame} fps={fps} />
              {trocaAgente > 0.005 && [0, 1, 2].map((i) => {
                const l = g.led(i);
                return (
                  <circle key={i} cx={l.x} cy={l.y} r={l.r}
                          fill={coresAgente[i] ?? KIN.green}
                          opacity={trocaAgente * batida(i)} />
                );
              })}
            </g>
            </g>

            <Traco
              x1={g.base.x - (g.w * chaoLarguraFrac) / 2} y1={g.base.y}
              x2={g.base.x + (g.w * chaoLarguraFrac) / 2} y2={g.base.y}
              p={chaoP} w={g.stroke * 1.1} cor={corRack} halo
              opacity={interpolate(frame, [fa0, fa1], [chaoOp[0] ?? 0.42, chaoOp[1] ?? 0.16], clamp)}
            />

            {anelP > 0.005 && (
              <g transform={`rotate(${giro} ${g.anel.cx} ${g.anel.cy})`}>
                <Anel24h cx={g.anel.cx} cy={g.anel.cy} r={g.anel.r} cor={corRack}
                         p={anelP} volta={volta} stroke={anelStroke * fechou} />
              </g>
            )}

            {fioP > 0.005 && (
              <g>
                <path
                  d={`M ${g.caixa.x + 8} ${g.topo.y + 2} L ${fioX} ${g.topo.y + 30}`
                     + ` L ${fioX} ${fioY1} L ${g.caixa.x + g.w * 0.06} ${fioY1}`}
                  fill="none" stroke={corDock} strokeWidth={g.stroke * 0.95}
                  strokeLinecap="round" strokeLinejoin="round"
                  pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fioP}
                  opacity={0.46 + 0.26 * fioBat}
                />
                {fioP > 0.98 && (
                  <circle cx={fioX} cy={pulsoY} r={g.stroke * 1.25} fill={corDock} opacity={0.8} />
                )}
              </g>
            )}

            {frame >= fd0 && (
              <g>
                {frame < fd1 && [2, 4].map((n) => {
                  const t = eco(n);
                  if (t <= 0.08) return null;
                  return (
                    <Modulo key={`e${n}`} x={g.topo.x} y={dockCy + dockY(t)} w={dockW} h={dockH}
                            cor={corDock} opacidade={0.22 / (n / 2)} stroke={g.stroke * 1.05} />
                  );
                })}
                <g transform={
                  `translate(${g.topo.x} ${dockCy + dockY(dockT)}) ` +
                  `scale(${1 + squash * 0.5} ${1 - squash}) ` +
                  `translate(${-g.topo.x} ${-(dockCy + dockY(dockT))})`
                }>
                  <rect x={g.topo.x - dockW / 2} y={dockCy + dockY(dockT) - dockH / 2}
                        width={dockW} height={dockH} rx={dockH * 0.16} fill={KIN.bg} />
                  <Modulo x={g.topo.x} y={dockCy + dockY(dockT)} w={dockW} h={dockH}
                          cor={corDock} glifo="whatsapp" stroke={g.stroke * 1.15} />
                </g>
              </g>
            )}
          </g>

          {txt !== "" && rotP > 0.005 && (
            <g opacity={rotP}>
              <Traco x1={rx} y1={g.anel.cy + g.anel.r + 8} x2={rx} y2={ry - corpoRot * 0.72}
                     w={2.4} cor={corTexto} opacity={0.55} />
              <text x={rx} y={ry} textAnchor="middle" dominantBaseline="central"
                    fill={corTexto} fontFamily={SANS} fontWeight={800} fontSize={corpoRot}
                    letterSpacing={2.4} stroke="#05070B" strokeWidth={8}
                    strokeLinejoin="round" paintOrder="stroke">
                {txt}
              </text>
            </g>
          )}
          </g>

          {flash > 0.005 && raioNucleo > 20 && (
            <circle cx={cx} cy={cy} r={raioNucleo} fill="url(#vdp-nucleo)" opacity={flash}
                    filter="url(#vdp-glow)" />
          )}
        </svg>

        <div style={{ position: "absolute", left: cx, top: g.base.y - 12, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[corRack, corLed]} count={9} spread={72} />
        </div>
        <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fv2}
                    colors={[corRack, KIN.cyan]} count={12} spread={ricochetSpread} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const vpsDePeDefaults: Props = {
  durF: 201,
  impactFrame: 12,
  transparent: true,
  zona: [1452, 40, 1900, 560],
  base: [1676, 436],
  escala: 0.3,
  scrimElipse: [1676, 300, 224, 260],
  scrimPlato: 0.72,
  scrimOp: 0.88,
  scrimEscala0: [0.55, 0.86],
  scrimCresceF: [55, 75],
  chaoF: [0, 5],
  chaoLarguraFrac: 1.55,
  chaoOp: [0.42, 0.16],
  subidaPx: 54,
  fEntra: [0, 6],
  ledStagger: 3,
  agentesF: 166,
  agentesRamp: 8,
  desencontroF: 179,
  coresAgente: [KIN.cyan, KIN.green, KIN.gold],
  hzAgente: [0.52, 0.83, 1.18],
  anelF: [65, 75],
  voltaF: [75, 109, 115],
  voltaLenta: 0.34,
  giroGrausPorFrame: 0.18,
  anelStroke: 3.4,
  dockF: [138, 151],
  dockAlturaPx: 196,
  fioOffsetPx: 17,
  fioAlturaFrac: 0.3,
  fioHz: 0.55,
  rotulos: ["VPS"],
  rotuloXY: [1676, 518],
  rotuloCorpo: 34,
  rotuloF: [6, 13],
  corRack: KIN.gold,
  corLed: KIN.green,
  corDock: KIN.green,
  corTexto: KIN.gold,
  shake: 2.2,
  ricochetSpread: 110,
  fadeF: [0, 4, 192, 200],
};
