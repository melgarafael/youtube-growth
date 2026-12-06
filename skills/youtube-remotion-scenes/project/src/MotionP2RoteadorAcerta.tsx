import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  ALTURAS, ancora, Aresta, Bolha, encaixar, glow, NoAgente, queda, Roteador, ROTEADOR,
  TRIO, TrioDefs, transf,
} from "./trioAgentesLoja";

const ID = "p2ra";

export const p2RoteadorAcertaSchema = z.object({
  durF: z.number().default(84),

  impactFrame: z.number().default(74),
  transparent: z.boolean().default(true),

  zona: z.array(z.number()).default([32, 32, 464, 488]),

  recorte: z.array(z.number()).default([515, 150, 685, 580]),

  scrimBox: z.array(z.number()).default([-40, 48, 560, 424]),
  scrimFades: z.array(z.number()).default([84, 68, 44, 52]),

  scrimOp: z.number().default(0.82),

  fadeF: z.array(z.number()).default([0, 5, 76, 84]),

  fRoteador: z.number().default(0),
  fNos: z.array(z.number()).default([4, 7, 10]),
  pesoNo: z.number().default(5),

  bolhaDe: z.array(z.number()).default([630, 168]),
  fDesce: z.array(z.number()).default([0, 12]),
  bolhaR: z.number().default(15),

  fLeituras: z.number().default(12),
  leituraStagger: z.number().default(3),
  leituraRampa: z.number().default(8),

  fPesagem: z.array(z.number()).default([22, 29]),
  fApagam: z.array(z.number()).default([29, 38]),
  leituraResto: z.number().default(0.14),

  escolha: z.number().default(1),

  fFlashPrisma: z.array(z.number()).default([29, 30, 33]),
  flashPrismaRaio: z.number().default(96),

  fAresta: z.array(z.number()).default([39, 46]),
  pesoAresta: z.number().default(5),

  fPercurso: z.array(z.number()).default([60, 74]),

  atenuaPerde: z.number().default(0.5),
  fAtenua: z.array(z.number()).default([70, 74]),

  shake: z.number().default(2),
  flashRaio: z.number().default(120),
  ricochetSpread: z.number().default(58),
  ricochetCount: z.number().default(9),
});
type Props = z.infer<typeof p2RoteadorAcertaSchema>;

export const MotionP2RoteadorAcerta: React.FC<Props> = ({
  durF, impactFrame, transparent, zona, recorte,
  scrimBox, scrimFades, scrimOp, fadeF,
  fRoteador, fNos, pesoNo,
  bolhaDe, fDesce, bolhaR,
  fLeituras, leituraStagger, leituraRampa,
  fPesagem, fApagam, leituraResto, escolha, fFlashPrisma, flashPrismaRaio,
  fAresta, pesoAresta, fPercurso, atenuaPerde, fAtenua,
  shake, flashRaio, ricochetSpread, ricochetCount,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const f4 = fadeF.length === 4 ? fadeF : [0, 5, durF - 8, durF];
  const fade = interpolate(frame, f4 as number[], [0, 1, 1, 0], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake, pulse: 0.12 });

  const zr = {
    x: zona[0] ?? 32, y: zona[1] ?? 32,
    w: (zona[2] ?? 464) - (zona[0] ?? 32), h: (zona[3] ?? 488) - (zona[1] ?? 32),
  };
  const rc = { x: recorte[0] ?? 515, y: recorte[1] ?? 150, w: recorte[2] ?? 685, h: recorte[3] ?? 580 };
  const pose = encaixar(rc, zr);
  const fx = (w: number) => pose.x + pose.escala * w;
  const fy = (w: number) => pose.y + pose.escala * w;

  const pRot = queda(frame, fps, fRoteador);
  const ordem = ["cima", "meio", "baixo"] as const;
  const pNo = ordem.map((_, i) => queda(frame, fps, fNos[i] ?? 0));

  const topoPrisma = { x: ROTEADOR.x, y: ROTEADOR.y - ROTEADOR.h / 2 };
  const tDesce = interpolate(frame, [fDesce[0] ?? 0, fDesce[1] ?? 12], [0, 1], { ...clamp, easing: OUT });

  const pesagem = interpolate(frame, [fPesagem[0] ?? 22, fPesagem[1] ?? 29], [0, 1], { ...clamp, easing: OUT });
  const apaga = interpolate(frame, [fApagam[0] ?? 29, fApagam[1] ?? 38], [1, leituraResto], clamp);
  const leituras = [0, 1, 2].map((i) => {
    const a0 = fLeituras + i * leituraStagger;
    const sobe = interpolate(frame, [a0, a0 + leituraRampa], [0, 1], { ...clamp, easing: OUT });
    return i === escolha ? sobe : sobe * apaga;
  }) as [number, number, number];

  const flashPrisma = interpolate(
    frame, [fFlashPrisma[0] ?? 29, fFlashPrisma[1] ?? 30, fFlashPrisma[2] ?? 33], [0, 0.9, 0], clamp,
  );

  const corEscolha = [TRIO.cima.cor, TRIO.meio.cor, TRIO.baixo.cor][escolha] ?? TRIO.meio.cor;
  const deAresta = { x: ROTEADOR.x + ROTEADOR.w / 2, y: ROTEADOR.y };
  const paraAresta = ancora(ordem[escolha] ?? "meio", "esq");
  const pAresta = interpolate(frame, [fAresta[0] ?? 39, fAresta[1] ?? 46], [0, 1], { ...clamp, easing: OUT });
  const tPercurso = interpolate(frame, [fPercurso[0] ?? 60, fPercurso[1] ?? 74], [0, 1], { ...clamp, easing: OUT });

  const acende = interpolate(frame, [impactFrame - 6, impactFrame, impactFrame + 18], [0, 1, 0.34], clamp);
  const atenua = interpolate(frame, [fAtenua[0] ?? 70, fAtenua[1] ?? 74], [1, atenuaPerde], clamp);

  const cxImp = fx(1000);
  const cyImp = fy(ALTURAS[ordem[escolha] ?? "meio"]);
  const raio = Math.min(
    flashRaio,
    Math.min(cxImp - zr.x, zr.x + zr.w - cxImp, cyImp - zr.y, zr.y + zr.h - cyImp) - 12,
  );

  const [sx, sy, sw, sh] = [scrimBox[0] ?? -40, scrimBox[1] ?? 48, scrimBox[2] ?? 560, scrimBox[3] ?? 424];
  const [fL, fR, fT, fB] = [scrimFades[0] ?? 84, scrimFades[1] ?? 68, scrimFades[2] ?? 44, scrimFades[3] ?? 52];

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <AbsoluteFill style={{ opacity: fade, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <ScrimBox x={sx} y={sy} w={sw} h={sh} fadeL={fL} fadeR={fR} fadeT={fT} fadeB={fB}
                  op={scrimOp * fade} />

        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <TrioDefs id={ID} />
          <defs>
            <filter id="p2ra-sombra" x="-14%" y="-14%" width="128%" height="128%">
              <feDropShadow dx={0} dy={0} stdDeviation={5.5} floodColor="#05070B" floodOpacity={0.95} />
            </filter>
            <radialGradient id="p2ra-nucleo">
              <stop offset="0%" stopColor={corEscolha} stopOpacity={0.9} />
              <stop offset="52%" stopColor={corEscolha} stopOpacity={0.22} />
              <stop offset="100%" stopColor={corEscolha} stopOpacity={0} />
            </radialGradient>
            <radialGradient id="p2ra-prisma">
              <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.85} />
              <stop offset="55%" stopColor={KIN.cyan} stopOpacity={0.2} />
              <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g filter="url(#p2ra-sombra)">
            <g transform={transf(pose)}>
              {pAresta > 0.005 && (
                <Aresta de={deAresta} para={paraAresta} p={pAresta} cor={corEscolha} peso={pesoAresta} />
              )}

              {ordem.map((a, i) => {
                const escolhido = i === escolha;
                return (
                  <g key={a} opacity={escolhido ? 1 : atenua}>
                    <g transform={
                      escolhido
                        ? `translate(1000 ${ALTURAS[a]}) scale(${1 + pulse}) translate(-1000 ${-ALTURAS[a]})`
                        : undefined
                    }>
                      <NoAgente altura={a} p={pNo[i] ?? 0} peso={pesoNo}
                                aceso={escolhido ? acende : 0} filtro={glow(ID)} />
                    </g>
                  </g>
                );
              })}

              <Roteador p={pRot} leituras={leituras} escolha={escolha} pesagem={pesagem}
                        filtro={glow(ID)} />

              <Bolha de={{ x: bolhaDe[0] ?? 630, y: bolhaDe[1] ?? 168 }} para={topoPrisma}
                     t={tDesce} cor={KIN.cyan} r={bolhaR} filtro={glow(ID)} />
              <Bolha de={deAresta} para={paraAresta} t={tPercurso} cor={corEscolha}
                     r={bolhaR} filtro={glow(ID)} />
            </g>
          </g>

          {flashPrisma > 0.005 && (
            <circle cx={fx(ROTEADOR.x)} cy={fy(ROTEADOR.y)} r={flashPrismaRaio}
                    fill="url(#p2ra-prisma)" opacity={flashPrisma} />
          )}
          {flash > 0.005 && raio > 20 && (
            <circle cx={cxImp} cy={cyImp} r={raio} fill="url(#p2ra-nucleo)" opacity={flash}
                    filter={glow(ID)} />
          )}
        </svg>

        <div style={{ position: "absolute", left: cxImp, top: cyImp, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[corEscolha, KIN.cyan]} count={ricochetCount} spread={ricochetSpread} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const p2RoteadorAcertaDefaults: Props = p2RoteadorAcertaSchema.parse({});
