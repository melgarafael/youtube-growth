import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import {
  Camara, Chao, Laje, LajeDefs, ModuloSistema, Onda, PontoStatus, lajeGeo,
} from "./lajeVps";
import { Placa } from "./dominioPlaca";
import { Tr } from "./kitEnxameLoja";

export const eleInstalaSozinhoSchema = z.object({
  durF: z.number().default(168),

  impactFrame: z.number().default(12),

  picoFrame: z.number().default(80),

  respiraFrame: z.number().default(43),

  statusFrame: z.number().default(46),

  staggerF: z.number().default(7),

  antenaF: z.number().default(71),
  fadeInF: z.number().default(8),
  fadeOutF: z.number().default(10),

  cx: z.number().default(1600),
  yLaje: z.number().default(470),
  lajeW: z.number().default(300),

  scrimOp: z.number().default(0.9),
  scrimPadX: z.number().default(26),
  scrimPadY: z.number().default(14),
  scrimFeather: z.number().default(24),
  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corStatus: z.string().default(KIN.green),
  transparent: z.boolean().default(true),
});
export type EleInstalaSozinhoProps = z.infer<typeof eleInstalaSozinhoSchema>;
export const eleInstalaSozinhoDefaults: EleInstalaSozinhoProps = eleInstalaSozinhoSchema.parse({});

const rectD = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${
    x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

const nasce = (frame: number, at: number, dur = 9) =>
  interpolate(frame, [at, at + dur], [0, 1], { ...clamp, easing: SNAP });

const travou = (frame: number, at: number, dur = 9, amp = 0.10) => {
  const d = frame - (at + dur);
  if (d < 0) return 1;
  return 1 + amp * Math.exp(-d / 4.2) * Math.cos(d / 2.1);
};

export const MotionEleInstalaSozinho: React.FC<EleInstalaSozinhoProps> = ({
  durF, impactFrame, picoFrame, respiraFrame, statusFrame, staggerF, fadeInF, fadeOutF,
  cx, yLaje, lajeW, antenaF, scrimOp, scrimPadX, scrimPadY, scrimFeather, corCorpo, corPulso, corStatus,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entra = interpolate(frame, [0, fadeInF], [0, 1], { ...clamp, easing: OUT });

  const tSai = interpolate(frame, [durF - 1 - fadeOutF, durF - 1], [0, 1], clamp);
  const sai = (1 - tSai) * (1 - tSai);
  const fade = entra * sai;

  const { shakeX, shakeY } = useImpact(frame, fps, picoFrame, { shake: 3, pulse: 0.10 });

  const g = lajeGeo(cx, yLaje, lajeW);
  const yPes = g.pes[0]!.y1;
  const yChao = yPes + 6;
  const camW = lajeW * 0.9;
  const camH = 122;
  const base = yLaje - 2;
  const teto = yLaje - camH;
  const xChao0 = g.x0 - 10, xChao1 = g.xf1 + 8;
  const scrimBox = {
    x: xChao0 - scrimPadX, y: teto - scrimPadY,
    w: (xChao1 + scrimPadX) - (xChao0 - scrimPadX),
    h: (yChao + scrimPadY + 6) - (teto - scrimPadY),
  };

  const at = (i: number) => (i === 5 ? antenaF : impactFrame + i * staggerF);
  const p = [0, 1, 2, 3, 4, 5].map((i) => nasce(frame, at(i)));
  const s = [0, 1, 2, 3, 4, 5].map((i) => travou(frame, at(i)));

  const respira = 1 + 0.03 * Math.max(0, Math.sin(interpolate(
    frame, [respiraFrame - 6, respiraFrame + 8], [0, Math.PI], clamp)));
  const pulsoPico = interpolate(
    spring({ frame: frame - picoFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 210 } }),
    [0, 0.45, 1], [0, 0.10, 0], clamp);
  const escalaLaje = respira * (1 + pulsoPico);

  const tPonto = (i: number) =>
    interpolate(frame, [statusFrame + i * 2, statusFrame + i * 2 + 7], [0, 1], { ...clamp, easing: OUT });

  const flash = interpolate(frame - picoFrame, [-2, 0, 3], [0, 0.6, 0], clamp);
  const fagulha = spring({ frame: frame - picoFrame, fps, config: { damping: 14, mass: 0.4, stiffness: 130 } });
  const opFagulha = interpolate(fagulha, [0, 0.18, 1], [0, 1, 0], clamp);

  const tPlaca = interpolate(frame, [picoFrame, picoFrame + 26], [0, 1], { ...clamp, easing: SUCK });
  const opPlaca = interpolate(frame - picoFrame, [0, 3, 18, 26], [0, 1, 0.9, 0], clamp);
  const placaPose = {
    cx: interpolate(tPlaca, [0, 1], [g.centro.x, g.centro.x - 57]),
    cy: interpolate(tPlaca, [0, 1], [g.yf + 4, g.yf + 30]),
    escala: interpolate(tPlaca, [0, 1], [0.26, 0.62]),
    rot: interpolate(tPlaca, [0, 1], [0, -3]),
  };

  const opMaquina = interpolate(
    frame, [picoFrame + 2, picoFrame + 9, picoFrame + 21, picoFrame + 30], [1, 0.55, 0.55, 1], clamp);

  const pCamara = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: OUT });
  const glow = "u710-glow";
  const sw = 3;

  if (fade <= 0.002) return null;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <GlowDefs id={glow} std={3.4} />
          <GlowDefs id={`${glow}-forte`} std={7} />
          <filter id="u710-feather" x="-40%" y="-60%" width="180%" height="220%">
            <feGaussianBlur stdDeviation={scrimFeather} />
          </filter>
          <mask id="u710-mask">
            <rect x={scrimBox.x} y={scrimBox.y} width={scrimBox.w} height={scrimBox.h} rx={30}
                  fill="#ffffff" filter="url(#u710-feather)" />
          </mask>
        </defs>
        <LajeDefs id="laje" />

        <g transform={`translate(${(1 - entra) * 18} 0)`}>
        <g opacity={scrimOp * fade}>
          <rect x={scrimBox.x - 120} y={scrimBox.y - 120} width={scrimBox.w + 240} height={scrimBox.h + 240}
                fill="#0B0D12" mask="url(#u710-mask)" />
        </g>

        <g
          opacity={fade}
          transform={`translate(${shakeX} ${shakeY})`}
        >
          <g opacity={opMaquina}
             transform={`translate(${g.centro.x} ${g.centro.y}) scale(${escalaLaje}) translate(${-g.centro.x} ${-g.centro.y})`}>
            <Chao x0={xChao0} x1={xChao1} y={yChao} p={interpolate(frame, [0, 10], [0, 1], clamp)} op={0.85} />

            <Camara
              x={g.centro.x} y={yLaje} w={camW} h={camH}
              p={pCamara}
              op={0.85} cor={corPulso} sw={2}
              tinta={{ cor: "#101724", op: 0.9 * pCamara }}
            />

            <Mobilia
              base={base} teto={teto} cx={g.centro.x}
              p={p} s={s} cor={corCorpo} corPulso={corPulso} sw={sw} glow={`url(#${glow})`}
              fluxo={frame}
            />

            <Laje
              g={g}
              p={interpolate(frame, [0, impactFrame], [0.12, 1], { ...clamp, easing: OUT })}
              estado="solida"
              costura={interpolate(frame, [statusFrame, statusFrame + 10], [0.25, 1], clamp)}
              corCostura={frame >= statusFrame ? corStatus : corPulso}
              grade={0.5} cor={corCorpo} sw={sw}
              sombra={interpolate(frame, [4, 14], [0, 1], clamp)} yChao={yChao}
            />

            {[0, 1, 2].map((i) => frame < statusFrame + i * 2 ? null : (
              <PontoStatus
                key={i}
                x={g.xf0 + g.w * (0.13 + i * 0.13)} y={g.yf - g.h * 0.45} r={5.5}
                estado={frame >= picoFrame ? "travado" : "pisca"}
                t={tPonto(i)} op={1} glow={`url(#${glow})`}
              />
            ))}
          </g>

          {flash > 0.01 && (
            <g style={{ mixBlendMode: "screen" }}>
              <circle cx={g.centro.x} cy={g.centro.y} r={90} fill={corPulso} opacity={flash * 0.5} />
              <circle cx={g.centro.x} cy={g.centro.y} r={46} fill="#EAFBFF" opacity={flash * 0.55} />
            </g>
          )}
          <Onda x={g.centro.x} y={g.centro.y - 18} r0={40} r1={90}
                t={interpolate(frame - picoFrame, [0, 16], [0, 1], clamp)} cor={corPulso} sw={2.2} opMax={0.4} />

          {opFagulha > 0.01 && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2 + 0.4;
            const d = interpolate(fagulha, [0, 1], [0, 64 + (i % 3) * 16]);
            return (
              <circle key={i}
                cx={g.centro.x + Math.cos(a) * d} cy={g.centro.y + Math.sin(a) * d * 0.7 - fagulha * 14}
                r={interpolate(fagulha, [0, 1], [4.5, 1.6])}
                fill={i % 2 ? corCorpo : corPulso} opacity={opFagulha * 0.9} filter={`url(#${glow})`} />
            );
          })}

          {opPlaca > 0.01 && (
            <g opacity={opPlaca}>
              <Placa
                pose={placaPose} estado="atarraxa"
                seg={[1, 1, 1]} textos={["", "", ""]}
                borrao={interpolate(tPlaca, [0, 0.3, 0.75, 1], [0, 0.3, 0.15, 0.5], clamp)}
                sw={2.2} glow={`url(#${glow})`}
              />
            </g>
          )}
        </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Mobilia: React.FC<{
  cx: number; base: number; teto: number;
  p: number[]; s: number[];
  cor: string; corPulso: string; sw: number; glow: string; fluxo: number;
}> = ({ cx, base, teto, p, s, cor, corPulso, sw, glow, fluxo }) => {

  const xSilo = cx - 102;
  const xServ = cx;
  const xTela = cx + 92;

  const cresce = (i: number, y0: number, y1: number) => y0 + (y1 - y0) * p[i]!;

  return (
    <>
      {p[0]! > 0.01 && (
        <g transform={`translate(${xSilo} ${base}) scale(${s[0]!}) translate(${-xSilo} ${-base})`} opacity={Math.min(1, p[0]! * 2)}>
          {(() => {
            const w = 56, yTopo = cresce(0, base - 4, base - 80), ry = 9;
            const x0 = xSilo - w / 2, x1 = xSilo + w / 2;
            const d = `M${x0} ${yTopo} V${base} A${w / 2} ${ry} 0 0 0 ${x1} ${base} V${yTopo} A${w / 2} ${ry} 0 0 0 ${x0} ${yTopo} Z`;
            return (
              <>
                <Tr d={d} cor={cor} sw={sw} draw={1} fill={0.2} halo={3.4} />
                {[0.32, 0.62].map((f) => (
                  <ellipse key={f} cx={xSilo} cy={base - (base - yTopo) * f} rx={w / 2} ry={ry}
                           fill="none" stroke={cor} strokeWidth={1.8} strokeOpacity={0.6} />
                ))}
                <ellipse cx={xSilo} cy={yTopo} rx={w / 2} ry={ry} fill={cor} fillOpacity={0.3}
                         stroke={cor} strokeWidth={sw} filter={glow} />
              </>
            );
          })()}
        </g>
      )}

      {p[1]! > 0.01 && (
        <g opacity={Math.min(1, p[1]! * 2)}>
          <path
            d={`M${xSilo} ${base - 84} V${teto + 16} H${xServ - 44}`}
            fill="none" stroke={cor} strokeWidth={11} strokeOpacity={0.22 * p[1]!}
            strokeLinecap="round" strokeLinejoin="round" pathLength={1000}
            strokeDasharray={p[1]! < 0.999 ? 1000 : undefined}
            strokeDashoffset={p[1]! < 0.999 ? 1000 * (1 - p[1]!) : undefined}
          />
          <path
            d={`M${xSilo} ${base - 84} V${teto + 16} H${xServ - 44}`}
            fill="none" stroke={cor} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1000}
            strokeDasharray={p[1]! < 0.999 ? 1000 : undefined}
            strokeDashoffset={p[1]! < 0.999 ? 1000 * (1 - p[1]!) : undefined}
          />
          {p[1]! > 0.99 && (
            <path d={`M${xSilo} ${base - 84} V${teto + 16} H${xServ - 44}`}
                  fill="none" stroke={corPulso} strokeWidth={2.4} strokeLinecap="round"
                  strokeDasharray="10 26" strokeDashoffset={-fluxo * 2.2} opacity={0.85} />
          )}
        </g>
      )}

      <ModuloSistema
        x={xServ} y={base} w={86} h={46} estado="solido"
        p={p[2]!} pulso={s[2]!} op={Math.min(1, p[2]! * 2)}
        cor={cor} sw={2.4} glifo="painel" glow={glow} whats={0}
      />

      <ModuloSistema
        x={xServ} y={base - 54} w={86} h={46} estado="solido"
        p={p[3]!} pulso={s[3]!} op={Math.min(1, p[3]! * 2)}
        cor={cor} sw={2.4} glifo="chip" glow={glow} whats={0}
      />

      {p[4]! > 0.01 && (
        <g transform={`translate(${xTela} ${base}) scale(${s[4]!}) translate(${-xTela} ${-base})`} opacity={Math.min(1, p[4]! * 2)}>
          <Tr d={rectD(xTela - 34, base - 48, 68, 48, 5)} cor={cor} sw={sw} draw={p[4]!} fill={0.18} halo={3.4} />
          {p[4]! > 0.6 && [0, 1, 2].map((i) => (
            <line key={i} x1={xTela - 22} y1={base - 36 + i * 10}
                  x2={xTela - 22 + [38, 26, 32][i]! * interpolate(p[4]!, [0.6, 1], [0, 1], clamp)}
                  y2={base - 36 + i * 10}
                  stroke={i === 1 ? corPulso : cor} strokeWidth={3} strokeLinecap="round" opacity={0.9} />
          ))}
        </g>
      )}

      {p[5]! > 0.01 && (
        <g opacity={Math.min(1, p[5]! * 2)}>
          <line x1={xTela} y1={base - 50} x2={xTela} y2={cresce(5, base - 50, base - 100)}
                stroke={cor} strokeWidth={sw * 3.2} strokeOpacity={0.18} strokeLinecap="round" />
          <line x1={xTela} y1={base - 50} x2={xTela} y2={cresce(5, base - 50, base - 100)}
                stroke={cor} strokeWidth={sw} strokeLinecap="round" />
          <circle cx={xTela} cy={cresce(5, base - 50, base - 100)} r={5.5 * s[5]!} fill={cor} filter={glow} />
          {p[5]! > 0.75 && [0, 1].map((i) => (
            <path key={i}
              d={`M${xTela + 8 + i * 8} ${base - 96 + i * 5} A${13 + i * 9} ${13 + i * 9} 0 0 1 ${xTela + 8 + i * 8} ${base - 72 - i * 5}`}
              fill="none" stroke={corPulso} strokeWidth={2.6} strokeLinecap="round"
              opacity={0.35 + 0.55 * Math.abs(Math.sin((fluxo - i * 4) / 7))} />
          ))}
        </g>
      )}
    </>
  );
};
