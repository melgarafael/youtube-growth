import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { Flash, KIN, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Tr } from "./kitEnxameLoja";
import { Aba, Keycap, Moldura, Nucleo, TC, TerminalDefs, glowUrl } from "./terminalCodex";

export const telinhaComOGpt6DentroSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  scrimOp: z.number(),

  fadeOutF: z.number(),

  pX: z.number(),
  pY: z.number(),

  trioY: z.number(),
  trioGap: z.number(),
  keycapTam: z.number(),

  irisX: z.number(),
  irisY: z.number(),
  irisW: z.number(),
  irisH: z.number(),

  nucD: z.number(),
  nucEsc: z.number(),

  rotulo: z.string(),
  abaCx: z.number(),
  abaY: z.number(),
  abaCorpo: z.number(),

  fKeycaps: z.number(),
  fStagger: z.number(),

  fPressao: z.number(),

  fSuccao: z.number(),

  fIris: z.number(),

  fNucleo: z.number(),

  glifoA: z.string(),
  glifoB: z.string(),
  glifoC: z.string(),

  corCorpo: z.string(),
  corPulso: z.string(),
});
type Props = z.infer<typeof telinhaComOGpt6DentroSchema>;

export const telinhaComOGpt6DentroDefaults: Props = {
  durF: 110,
  impactFrame: 46,
  transparent: false,
  scrimOp: 0.92,
  fadeOutF: 0,

  pX: 820,
  pY: 560,
  trioY: 450,
  trioGap: 152,
  keycapTam: 104,

  irisX: 960,
  irisY: 540,
  irisW: 1240,
  irisH: 828,

  nucD: TC.nucleo.d,
  nucEsc: 3.4,

  rotulo: "",
  abaCx: 820,
  abaY: 336,
  abaCorpo: 44,

  fKeycaps: 12,
  fStagger: 2,
  fPressao: 19,
  fSuccao: 23,
  fIris: 43,
  fNucleo: 55,

  glifoA: "painel",
  glifoB: "laptop",
  glifoC: "terminal",

  corCorpo: KIN.gold,
  corPulso: KIN.cyan,
};

const bez = (p0: [number, number], c: [number, number], p1: [number, number], t: number) => {
  const u = 1 - t;
  return {
    x: u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
    y: u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1],
  };
};

export const MotionTelinhaComOGpt6Dentro: React.FC<Props> = ({
  durF, impactFrame, transparent, scrimOp, fadeOutF,
  pX, pY, trioY, trioGap, keycapTam,
  irisX, irisY, irisW, irisH,
  nucD, nucEsc,
  rotulo, abaCx, abaY, abaCorpo,
  fKeycaps, fStagger, fPressao, fSuccao, fIris, fNucleo,
  glifoA, glifoB, glifoC, corCorpo, corPulso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.1 });

  const fade = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF], [1, 0], clamp) : 1;

  const slot = (i: number) => ({ x: pX + (i - 1) * trioGap, y: trioY });
  const rotas: { p0: [number, number]; c: [number, number]; glifo: string }[] = [
    { p0: [-70, 220], c: [280, 320], glifo: glifoA },
    { p0: [1330, -70], c: [1080, 140], glifo: glifoB },
    { p0: [120, 1150], c: [560, 830], glifo: glifoC },
  ];

  const sug = interpolate(frame, [fSuccao, fIris], [1, 0.08], { ...clamp, easing: SUCK });
  const opSug = interpolate(frame, [fIris - 8, fIris], [1, 0], clamp);

  const abre = interpolate(frame, [fIris, impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const iw = 60 + (irisW - 60) * abre;
  const ih = 40 + (irisH - 40) * abre;
  const ix = pX + (irisX - pX) * abre;
  const iy = pY + (irisY - pY) * abre;
  const desenhaAro = interpolate(frame, [fIris, impactFrame], [0.18, 1], clamp);

  const opNucleo = interpolate(frame, [fNucleo, fNucleo + 4], [0, 1], clamp);
  const linhas = interpolate(frame, [fNucleo, fNucleo + 8], [0, 1], clamp);
  const giro = (frame / fps) * 0.55;

  const opAba =
    interpolate(frame, [fKeycaps, fKeycaps + 4], [0, 1], clamp) *
    interpolate(frame, [fNucleo - 1, fNucleo + 3], [1, 0], clamp);

  const abaW = rotulo.length * abaCorpo * 0.58 + 22;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        opacity: transparent ? scrimOp : 1,
      }}
    >
      <AbsoluteFill style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <TerminalDefs std={4.2} />

          {opSug > 0.01 && (
            <g
              opacity={opSug * fade}
              transform={`translate(${pX} ${pY}) scale(${sug}) translate(${-pX} ${-pY})`}
            >
              {rotas.map((r, i) => {
                const s = slot(i);
                const d = `M${r.p0[0]} ${r.p0[1]} Q${r.c[0]} ${r.c[1]} ${s.x} ${s.y}`;
                return (
                  <g key={i}>
                    <Tr d={d} cor={corCorpo} sw={7} halo={3.2} op={0.72} />
                    <Tr d={d} cor={corPulso} sw={2.2} halo={2.4} op={0.5} />
                  </g>
                );
              })}
              {rotas.map((r, i) => {
                const s = slot(i);
                const chega = interpolate(frame, [0, fKeycaps + i * fStagger], [0.35, 1], {
                  ...clamp,
                  easing: SUCK,
                });
                const pos = bez(r.p0, r.c, [s.x, s.y], chega);

                const blur = interpolate(chega, [0, 0.45, 0.88, 1], [0, 2.4, 5.2, 0], clamp);
                const pressao = interpolate(frame, [fPressao, fPressao + 3], [0, 1], {
                  ...clamp,
                  easing: SNAP,
                });
                return (
                  <g key={`k${i}`} style={blur > 0.05 ? { filter: `blur(${blur}px)` } : undefined}>
                    <circle cx={pos.x} cy={pos.y} r={16} fill={corPulso} opacity={0.16 * (1 - chega * 0.7)} filter={glowUrl} />
                    <Keycap
                      x={pos.x}
                      y={pos.y}
                      tam={keycapTam}
                      glifo={r.glifo}
                      pressao={chega > 0.995 ? pressao : 0}
                      p={interpolate(chega, [0.35, 0.7], [0.62, 1], clamp)}
                      cor={corCorpo}
                    />
                  </g>
                );
              })}
            </g>
          )}

          {frame >= fIris && (
            <g opacity={fade}>
              <Moldura
                x={ix}
                y={iy}
                w={iw}
                h={ih}
                estado="parada"
                p={desenhaAro}
                linhas={linhas}
                cor={corCorpo}
              >
                {opNucleo > 0.01 && (
                  <Nucleo
                    x={ix}
                    y={iy}
                    d={nucD}
                    estado="trabalha"
                    escala={nucEsc * (1 + imp.pulse * 0.4)}
                    giro={giro}
                    cor={corPulso}
                    op={opNucleo}
                  />
                )}
              </Moldura>
            </g>
          )}

          {rotulo && opAba > 0.01 && (
            <Aba
              x={abaCx - abaW / 2}
              y={abaY}
              texto={rotulo}
              corpo={Math.max(TC.piso, abaCorpo)}
              cor={corCorpo}
              op={opAba * fade}
            />
          )}
        </svg>
      </AbsoluteFill>

      <AbsoluteFill
        style={{ transform: `translate(${irisX - 960}px, ${irisY - 540}px)`, opacity: fade }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={[corCorpo, corPulso] as [string, string]}
          count={12}
          spread={210}
        />
      </AbsoluteFill>
      <Flash
        opacity={imp.flash * 0.85 * fade}
        color={KIN.paper}
        at={`${(irisX / 1920) * 100}% ${(irisY / 1080) * 100}%`}
      />
    </AbsoluteFill>
  );
};
