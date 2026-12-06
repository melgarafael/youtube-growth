import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Ficha, Gancho, PLACA, Placa, entalheXY, penduradaXY } from "./gabaritoEsperado";
import { ScrimBox } from "./scrimBox";

export const gabaritoEsperadoSchema = z.object({
  estado: z.enum(["marcas", "confere"]),
  durF: z.number(),
  transparent: z.boolean(),
  impactFrame: z.number(),

  placaCx: z.number(), placaCy: z.number(), placaEscala: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  scrimOp: z.number(),
  fadeOutF: z.number(),

  fichaPreco: z.string(),
  fichaRecorrente: z.string(),
  corPeca: z.string(),
});
export type GabaritoEsperadoProps = z.infer<typeof gabaritoEsperadoSchema>;
export const gabaritoEsperadoDefaults: GabaritoEsperadoProps = {
  estado: "marcas",
  durF: 117,
  transparent: true,
  impactFrame: 76,
  placaCx: 255, placaCy: 700, placaEscala: 1,
  zonaX: 90, zonaY: 580, zonaW: 330, zonaH: 300,
  scrimOp: 0.72,
  fadeOutF: 9,
  fichaPreco: "",
  fichaRecorrente: "",
  corPeca: KIN.gold,
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const p01 = (frame: number, f0: number, n: number, e = SUCK) =>
  interpolate(frame - f0, [0, n], [0, 1], { ...clamp, easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const MotionGabaritoEsperado: React.FC<GabaritoEsperadoProps> = ({
  estado, durF, transparent, impactFrame, placaCx, placaCy, placaEscala,
  zonaX, zonaY, zonaW, zonaH, scrimOp, fadeOutF, fichaPreco, fichaRecorrente, corPeca,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = c01((durF - 1 - frame) / Math.max(1, fadeOutF));
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.2, pulse: 0.1 });
  const marcas = estado === "marcas";

  const scrim = (
    <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH}
      fadeL={Math.round(zonaW * 0.18)} fadeR={Math.round(zonaW * 0.2)}
      fadeT={Math.round(zonaH * 0.2)} fadeB={Math.round(zonaH * 0.22)}
      op={scrimOp * fade} />
  );

  if (marcas) {
    const respira = 0.35 + 0.35 * Math.sin((frame / 30) * 1.2 * Math.PI * 2);
    const linhas: [number, number, number] = [
      p01(frame, 12, 4, OUT), p01(frame, 14, 4, OUT), p01(frame, 16, 4, SNAP),
    ];
    const entEsq = p01(frame, 68, 5, OUT);
    const glifoEsq = p01(frame, 70, 6, SUCK);
    const ricEsq = interpolate(frame - 76, [0, 3, 6], [0, -0.06, 0], clamp);
    const entDir = p01(frame, 97, 5, OUT);
    const glifoDir = p01(frame, 99, 6, SUCK);
    const ponto = frame >= 105 && frame < 129 ? Math.abs(Math.sin(((frame - 105) / 12) * Math.PI * 2)) : 0;
    return (
      <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
        {scrim}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} opacity={fade}
          transform={`translate(${imp.shakeX},${imp.shakeY})`}>
          <Placa
            id="gab-b901" cx={placaCx} cy={placaCy} estado="marcas" escala={placaEscala * (1 + ricEsq)}
            p={1} glow={Math.max(respira * 0.5, imp.pulse * 4)}
            linhas={linhas} entalhes={[entEsq, entDir]} glifos={[glifoEsq, glifoDir]}
            acesas={[0, 0, 0]} pontoPulso={ponto} op={1}
          />
        </svg>
      </AbsoluteFill>
    );
  }

  const pop = p01(frame, 0, 4, SNAP);
  const E = placaEscala;
  const alvoEsq = { x: placaCx + entalheXY("esq").x * E, y: placaCy + entalheXY("esq").y * E };
  const alvoDir = { x: placaCx + entalheXY("dir").x * E, y: placaCy + entalheXY("dir").y * E };
  const pend = { x: placaCx + penduradaXY().x * E, y: placaCy + penduradaXY().y * E };

  const nasce = { x: zonaX + 8, y: placaCy + (PLACA.h / 2) * E + 6 };

  const muda = (t: string) => (t.trim() ? t : " ");

  const v1 = p01(frame, 12, 8, SUCK);
  const ric1 = interpolate(frame - 20, [0, 3, 7], [0, -0.07, 0], clamp);

  const v2 = p01(frame, 43, 9, SUCK);
  const quique = frame >= 52 && frame < 66 ? Math.abs(Math.sin((frame - 52) * 0.55)) * 14 * (1 - (frame - 52) / 14) : 0;
  const gancho = p01(frame, 56, 8, OUT);
  const pulsoLento = 0.6 + 0.4 * Math.abs(Math.sin((frame / 20) * Math.PI));

  const v3 = p01(frame, 107, 8, SUCK);
  const ric3 = interpolate(frame - 115, [0, 3, 7], [0, -0.07, 0], clamp);

  const acesas: [number, number, number] = [
    p01(frame, 20, 5, OUT), p01(frame, 115, 5, OUT), p01(frame, 118, 5, OUT),
  ];
  const glowFinal = Math.max(imp.pulse * 4, interpolate(frame - 140, [0, 3, 6], [0, 0.9, 0], clamp));

  const rastro = (x: number, y: number, v: number, i: number) =>
    v > 0.04 && v < 0.9 ? (
      <Ficha key={`r${i}`} id={`gab-r${i}`} x={x - 26 * (1 - v) * (i + 1)} y={y} texto=""
        cor={corPeca} op={0.12 * (1 - v)} escala={E} blur={4} />
    ) : null;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      {scrim}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} opacity={fade}
        transform={`translate(${imp.shakeX},${imp.shakeY})`}>
        <Placa
          id="gab-b903" cx={placaCx} cy={placaCy} estado="confere" escala={E} p={pop}
          glow={glowFinal} linhas={[1, 1, 1]} entalhes={[1, 1]} glifos={[1, 1]} acesas={acesas}
          pontoPulso={0} op={1}
        />
        <Gancho cx={placaCx} cy={placaCy} p={gancho} escala={E} cor={corPeca} />

        {v1 > 0.01 ? (
          <>
            {rastro(lerp(nasce.x, alvoEsq.x, v1), lerp(nasce.y, alvoEsq.y, v1), v1, 0)}
            <Ficha id="gab-f1" x={lerp(nasce.x, alvoEsq.x, v1)} y={lerp(nasce.y, alvoEsq.y, v1)}
              texto={muda(fichaPreco)}
              cor={corPeca} blur={v1 < 0.92 ? 7 * (1 - v1) : 0} escala={E * (1 + ric1)} op={1} />
          </>
        ) : null}

        {v2 > 0.01 ? (
          <>
            {rastro(lerp(nasce.x, pend.x, v2), lerp(nasce.y, pend.y, v2), v2, 1)}
            <Ficha id="gab-f2" x={lerp(nasce.x, pend.x, v2)} y={lerp(nasce.y, pend.y, v2) + quique}
              texto={muda(fichaRecorrente)} cor={corPeca} blur={v2 < 0.92 ? 7 * (1 - v2) : 0}
              escala={E} op={v2 > 0.9 ? 0.7 * pulsoLento + 0.3 : 1} />
          </>
        ) : null}

        {v3 > 0.01 ? (
          <>
            {rastro(lerp(nasce.x, alvoDir.x, v3), lerp(nasce.y, alvoDir.y, v3), v3, 2)}
            <Ficha id="gab-f3" x={lerp(nasce.x, alvoDir.x, v3)} y={lerp(nasce.y, alvoDir.y, v3)} texto=""
              cor={corPeca} blur={v3 < 0.92 ? 7 * (1 - v3) : 0} escala={E * (1 + ric3)} op={1} />
          </>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
