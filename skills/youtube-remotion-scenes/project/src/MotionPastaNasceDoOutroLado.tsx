import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { type Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";
import { Notebook, notebookGeo, Pasta, Rack, rackGeo, Tunel, tunelEixo } from "./rackVps";

export const pastaNasceDoOutroLadoSchema = z.object({
  durF: z.number().default(78),

  impactFrame: z.number().default(31),
  transparent: z.boolean().default(true),

  anchor: z.string().default("60,120,620,660"),

  scrim: z.number().default(0.7),
  fadeInF: z.number().default(6),

  fadeOutF: z.number().default(11),
  staggerF: z.number().default(2),

  quedaPx: z.number().default(7),

  nbX: z.number().default(145),
  nbY: z.number().default(482),
  nbEscala: z.number().default(0.42),

  nbTraco: z.number().default(3.2),

  teclaIdx: z.number().default(1),
  nbBrilhoApagado: z.number().default(0.42),

  rackX: z.number().default(400),
  rackY: z.number().default(312),
  rackEscala: z.number().default(0.2),
  rackBaias: z.number().default(3),

  baiaPasta: z.number().default(1),

  pastaFracX: z.number().default(0.6),
  pastaTam: z.number().default(50),

  tunelR0: z.number().default(15),
  tunelR1: z.number().default(52),
  tunelAneis: z.number().default(6),
  tunelTraco: z.number().default(2.6),
  viaRepouso: z.number().default(0.9),
  viaPico: z.number().default(1),

  fTecla: z.number().default(12),

  fPacote: z.number().default(14),

  fChega: z.number().default(26),

  fPulsoRack: z.number().default(41),
  fEscureceNb: z.number().default(41),

  framesPulso: z.number().default(16),
  pacoteTam: z.number().default(30),

  corNotebook: z.string().default(KIN.gold),
  corRack: z.string().default(KIN.cyan),
  corTunel: z.string().default(KIN.cyan),
  corPacote: z.string().default(KIN.gold),
  corPasta: z.string().default(KIN.gold),
  shake: z.number().default(2.2),
  ricochetN: z.number().default(12),

  ricochetSpread: z.number().default(52),
  flashRaio: z.number().default(130),
});
export const pastaNasceDoOutroLadoDefaults: z.infer<typeof pastaNasceDoOutroLadoSchema> =
  pastaNasceDoOutroLadoSchema.parse({});
type Props = z.infer<typeof pastaNasceDoOutroLadoSchema>;

const CAIXA_PADRAO: Caixa = [60, 120, 620, 660];

const SOMBRA = "#070A0E";

export const MotionPastaNasceDoOutroLado: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const W = caixa[2] - caixa[0];
  const H = caixa[3] - caixa[1];

  const entra = (f0: number) => interpolate(frame, [f0, f0 + p.fadeInF], [0, 1], clamp);
  const pousa = (f0: number) =>
    interpolate(frame, [f0, f0 + p.fadeInF], [-p.quedaPx, 0], { ...clamp, easing: OUT });

  const saida = interpolate(frame, [p.durF - p.fadeOutF, p.durF], [1, 0], clamp);

  const opVia = entra(0) * saida;
  const opRack = entra(p.staggerF) * saida;
  const opNb = entra(p.staggerF * 2) * saida;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: p.shake, pulse: 0.16, flashDur: 7,
  });

  const nb = notebookGeo(p.nbX, p.nbY, p.nbEscala);
  const g = rackGeo(p.rackX, p.rackY, p.rackEscala, "rack", p.rackBaias);
  const eixo = tunelEixo(nb.boca, g.faceEsq, p.tunelR0, p.tunelR1);
  const b = g.baia(p.baiaPasta);
  const pastaX = b.x + b.w * p.pastaFracX;
  const pastaY = b.y + b.h * 0.5;

  const tecla = interpolate(frame - p.fTecla, [0, 3, 11], [0, 1, 0], clamp);
  const teclas = [0, 1, 2].map((k) => (k === p.teclaIdx ? tecla : 0));
  const q = nb.tecla(p.teclaIdx);
  const anelR = interpolate(frame - p.fTecla, [0, 11], [q.w * 0.45, q.w * 1.7], { ...clamp, easing: OUT });
  const anelOp = interpolate(frame - p.fTecla, [0, 2, 13], [0, 0.8, 0], clamp);

  const tPac = interpolate(frame, [p.fPacote, p.fChega], [0, 1], { ...clamp, easing: SUCK });
  const tAnt = interpolate(frame - 1, [p.fPacote, p.fChega], [0, 1], { ...clamp, easing: SUCK });
  const pac = eixo.ponto(tPac);
  const voando = frame >= p.fPacote && frame < p.fChega;

  const borrao = Math.min(1, ((tPac - tAnt) * eixo.comprimento) / 14);
  const ux = (g.faceEsq.x - nb.boca.x) / eixo.comprimento;
  const uy = (g.faceEsq.y - nb.boca.y) / eixo.comprimento;
  const engole = interpolate(frame - p.fChega, [0, 5], [1, 0.12], clamp);
  const opPac = interpolate(frame - p.fChega, [0, 6], [1, 0], clamp);

  const via = interpolate(
    frame,
    [p.fPacote - 2, p.fPacote + 5, p.fChega, p.fChega + 12],
    [p.viaRepouso, p.viaPico, p.viaPico, p.viaRepouso],
    clamp,
  );

  const pPasta = frame < p.fChega
    ? 0
    : Math.min(1.15, interpolate(frame, [p.fChega, p.impactFrame], [0, 1], { ...clamp, easing: SNAP }));

  const pulsoRack = interpolate(frame - p.fPulsoRack, [0, 5, p.framesPulso], [0, 1, 0], clamp);

  const escurece = interpolate(frame, [p.fEscureceNb, p.fEscureceNb + 8], [1, p.nbBrilhoApagado], clamp);

  const pastaAbs = { x: caixa[0] + pastaX, y: caixa[1] + pastaY };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco
        caixa={caixa}
        foco={[0, 0, W, H]}
        margem={[0, 0]}
        intensity={p.scrim}
        scrimOp={entra(0) * saida}
        contido
        shakeX={shakeX}
        shakeY={shakeY}
      >
        <g opacity={opVia} transform={`translate(0 ${pousa(0)})`}>
          <g opacity={0.85}>
            <Tunel de={nb.boca} para={g.faceEsq} p={1} cor={SOMBRA}
                   aneis={p.tunelAneis} r0={p.tunelR0} r1={p.tunelR1} stroke={p.tunelTraco * 2.6} />
          </g>
          <g opacity={via}>
            <Tunel de={nb.boca} para={g.faceEsq} p={1} cor={p.corTunel}
                   aneis={p.tunelAneis} r0={p.tunelR0} r1={p.tunelR1} stroke={p.tunelTraco} />
          </g>
        </g>

        <g opacity={opRack} transform={`translate(0 ${pousa(p.staggerF)})`}>
          <Rack g={g} estado="rack" cor={p.corRack} brilho={1} frame={frame} fps={fps} />

          {pulsoRack > 0.01 && (
            <rect
              x={g.caixa.x - 7 - 7 * pulsoRack} y={g.caixa.y - 7 - 7 * pulsoRack}
              width={g.caixa.w + 14 + 14 * pulsoRack} height={g.caixa.h + 14 + 14 * pulsoRack}
              rx={12} fill="none" stroke={p.corRack} strokeWidth={2.6}
              opacity={0.75 * pulsoRack}
            />
          )}

          {pPasta > 0.001 && (
            <g transform={`translate(${pastaX} ${pastaY}) scale(${1 + pulse}) translate(${-pastaX} ${-pastaY})`}>
              <Pasta x={pastaX} y={pastaY} tam={p.pastaTam} cor={p.corPasta} p={pPasta} stroke={3} />
            </g>
          )}
        </g>

        <g transform={`translate(0 ${pousa(p.staggerF * 2)})`}>
          <g opacity={opNb * 0.92}>
            <Notebook x={nb.x} y={nb.y} escala={p.nbEscala} cor={SOMBRA}
                      teclas={teclas} brilho={1} stroke={(p.nbTraco + 4.4) / p.nbEscala} />
          </g>
          <Notebook x={nb.x} y={nb.y} escala={p.nbEscala} cor={p.corNotebook}
                    teclas={teclas} brilho={opNb * escurece} stroke={p.nbTraco / p.nbEscala} />
          {anelOp > 0.01 && (
            <circle cx={q.x + q.w / 2} cy={q.y + q.h / 2} r={anelR} fill="none"
                    stroke={p.corNotebook} strokeWidth={2.6} opacity={anelOp * opNb} />
          )}
        </g>

        {frame >= p.fPacote && (
          <g opacity={frame < p.fChega ? opVia : opPac * opVia}>
            {voando && borrao > 0.12 && [1, 2, 3].map((k) => (
              <rect key={k}
                    x={pac.x - p.pacoteTam / 2 - ux * k * 9 * borrao}
                    y={pac.y - p.pacoteTam / 2 - uy * k * 9 * borrao}
                    width={p.pacoteTam} height={p.pacoteTam} rx={p.pacoteTam * 0.16}
                    fill="none" stroke={p.corPacote} strokeWidth={2} opacity={0.22 * borrao} />
            ))}
            <g transform={`translate(${pac.x} ${pac.y}) scale(${frame < p.fChega ? 1 : engole})`}>
              <rect x={-p.pacoteTam / 2} y={-p.pacoteTam / 2} width={p.pacoteTam} height={p.pacoteTam}
                    rx={p.pacoteTam * 0.16} fill={p.corPacote} />
              <rect x={-p.pacoteTam * 0.25} y={-p.pacoteTam * 0.25}
                    width={p.pacoteTam * 0.5} height={p.pacoteTam * 0.5} rx={p.pacoteTam * 0.08}
                    fill={KIN.bg} opacity={0.55} />
            </g>
          </g>
        )}
      </Palco>

      <FlashLocal x={pastaAbs.x} y={pastaAbs.y} r={p.flashRaio}
                  opacity={flash * saida} color={p.corPasta} />
      <div style={{ position: "absolute", left: caixa[0], top: caixa[1], width: W, height: H,
                    overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: pastaAbs.x - caixa[0], top: pastaAbs.y - caixa[1],
                      width: 0, height: 0, opacity: saida }}>
          <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                    colors={[p.corPasta, p.corRack]} count={p.ricochetN} spread={p.ricochetSpread} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
