import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Bloco, BLOCO, BlocoDefs, ORDEM, PAUTA, Peca } from "./blocoDeNotas";

export const blocoVaiSerGastoSchema = z.object({
  durF: z.number().default(108),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeOutF: z.number().default(8),

  zonaX: z.number().default(80),
  zonaY: z.number().default(400),
  zonaW: z.number().default(368),
  zonaH: z.number().default(620),

  poseX: z.number().default(95),
  poseY: z.number().default(500),
  poseEsc: z.number().default(1.15),

  entraDx: z.number().default(-13),

  fLuz0: z.number().default(14),
  fLuzPasso: z.number().default(2),
  fRoca: z.number().default(22),
  fDivide: z.number().default(23),
  fDivideRampa: z.number().default(6),
  fEscurece: z.number().default(22),
  fEscureceDur: z.number().default(8),
  fDestaca: z.number().default(68),
  fDestacaRampa: z.number().default(8),
  fColuna: z.number().default(77),
  fColunaRampa: z.number().default(9),
  fSai: z.number().default(93),
  fSaiDur: z.number().default(8),

  altoPauta: z.number().default(10),
  altoElo: z.number().default(14),

  opFria: z.number().default(0.25),

  senhaHz: z.number().default(1),

  pausaHz: z.number().default(0.45),

  pausaAmp: z.number().default(0.1),

  eloTamIp: z.number().default(92),
  eloTamPorta: z.number().default(66),
  eloTamUsuario: z.number().default(84),
  eloTamSenha: z.number().default(78),

  eloEncaixe: z.number().default(0.7),

  correnteEscIni: z.number().default(0.34),
  correnteEscFim: z.number().default(1),

  colunaX: z.number().default(78),
  colunaY: z.number().default(180),
  colunaEsc: z.number().default(0.75),
  colunaGap: z.number().default(8),

  saiDx: z.number().default(-70),

  corBloco: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
});

export type BlocoVaiSerGastoProps = z.infer<typeof blocoVaiSerGastoSchema>;
export const blocoVaiSerGastoDefaults: BlocoVaiSerGastoProps = blocoVaiSerGastoSchema.parse({});

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const Elo: React.FC<{
  cx: number; cy: number; tam: number; cor: string; op?: number; glow?: string; sombra?: number;
}> = ({ cx, cy, tam, cor, op = 1, glow, sombra = 0 }) => {
  if (op <= 0.005 || tam <= 0.5) return null;
  const rx = tam * 0.3;
  const ry = tam * 0.2;
  const sw = Math.max(2, tam * 0.09);
  return (
    <g opacity={op}>
      {sombra > 0.01 && (
        <ellipse cx={cx + 3} cy={cy + 4.5} rx={rx} ry={ry} fill="none" stroke={KIN.bg}
                 strokeWidth={sw} strokeOpacity={0.55 * sombra} />
      )}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={cor} fillOpacity={0.16}
               stroke={cor} strokeWidth={sw} filter={glow} />
    </g>
  );
};

export const MotionBlocoVaiSerGasto: React.FC<BlocoVaiSerGastoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "url(#bvg-glow)";

  const fade = Math.min(
    interpolate(frame, [0, 3], [0.25, 1], { ...clamp, easing: OUT }),
    interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp),
  );
  if (fade <= 0.004) return null;

  const esc = p.poseEsc;
  const pose = { x: p.poseX, y: p.poseY, esc };

  const L = (px: number) => px / esc;

  const dxEntra = interpolate(frame, [0, p.impactFrame], [p.entraDx, 0], { ...clamp, easing: SUCK });
  const impTrava = useImpact(frame, fps, p.impactFrame, { shake: 3, pulse: 0.04 });
  const impColuna = useImpact(frame, fps, p.fColuna, { shake: 2, pulse: 0.06 });
  const shakeX = impTrava.shakeX + impColuna.shakeX;
  const shakeY = impTrava.shakeY + impColuna.shakeY;

  const passoY = (PAUTA.passo / p.fLuzPasso) * 1;
  const yBanda = PAUTA.y0 + passoY * (frame - p.fLuz0);
  const bandaViva = frame >= p.impactFrame && yBanda < BLOCO.h + 90;
  const opBanda = bandaViva
    ? interpolate(frame, [p.impactFrame, p.impactFrame + 2, p.fRoca, p.fRoca + 4], [0, 0.85, 0.85, 0], clamp)
    : 0;

  const fLuz = (i: number) => p.fLuz0 + i * p.fLuzPasso;
  const aceso = (i: number) => interpolate(frame, [fLuz(i), fLuz(i) + 3], [0, 1], clamp);
  const pulso = (i: number) => bump(frame, fLuz(i), 9);
  const frio = interpolate(frame, [p.fEscurece, p.fEscurece + p.fEscureceDur], [1, p.opFria], clamp);

  const roca = bump(frame, p.fRoca, 7);

  const tPausa = (frame - p.fDivide) / fps;
  const envPausa = Math.min(
    interpolate(frame, [p.fDivide, p.fDivide + 4], [0, 1], clamp),
    interpolate(frame, [p.fDestaca - 4, p.fDestaca], [1, 0], clamp),
  );
  const ondaPausa =
    (0.62 * Math.sin(2 * Math.PI * p.pausaHz * tPausa) +
      0.38 * Math.sin(2 * Math.PI * p.pausaHz * 1.73 * tPausa)) *
    envPausa;

  const pausa = 1 + p.pausaAmp * ondaPausa;

  const pausaOp = 1 - p.pausaAmp * (0.5 - 0.5 * ondaPausa);

  const uDivide = interpolate(
    frame,
    [p.fDivide - p.fDivideRampa, p.fDivide],
    [0, 1],
    { ...clamp, easing: SNAP },
  );

  const dyPauta0 = -L(p.altoPauta) * uDivide + 0.6 * ondaPausa;
  const escCorrente = interpolate(
    frame,
    [p.fDivide - p.fDivideRampa, p.fDivide],
    [p.correnteEscIni, p.correnteEscFim],
    { ...clamp, easing: SNAP },
  );

  const tams = [p.eloTamIp, p.eloTamPorta, p.eloTamUsuario, p.eloTamSenha];
  const rxs = tams.map((t) => t * 0.3);
  const xs: number[] = [0];
  for (let i = 1; i < 4; i++) xs.push(xs[i - 1]! + (rxs[i - 1]! + rxs[i]!) * p.eloEncaixe);
  const meio = (xs[0]! - rxs[0]! + xs[3]! + rxs[3]!) / 2;
  const cxCorrente = PAUTA.x + PAUTA.w / 2;
  const cxElo = (i: number) => cxCorrente + (xs[i]! - meio) * escCorrente;
  const yPauta0 = PAUTA.y0 + dyPauta0;

  const uDestaca = (i: number) =>
    interpolate(
      frame,
      [p.fDestaca - p.fDestacaRampa + i * 2, p.fDestaca + i * 2],
      [0, 1],
      { ...clamp, easing: SNAP },
    );
  const uColuna = (i: number) =>
    interpolate(
      frame,
      [p.fColuna - p.fColunaRampa + i * 2, p.fColuna],
      [0, 1],
      { ...clamp, easing: SUCK },
    );

  const tamCol = (i: number) => tams[i]! * escCorrente * p.colunaEsc;
  const alturas = [0, 1, 2].map((i) => tamCol(i) * 0.4);
  const totalCol = alturas.reduce((a, b) => a + b, 0) + 2 * p.colunaGap;
  const cyCol = (i: number) => {
    let y = p.colunaY - totalCol / 2;
    for (let k = 0; k < i; k++) y += alturas[k]! + p.colunaGap;
    return y + alturas[i]! / 2;
  };

  const uSai = interpolate(frame, [p.fSai, p.fSai + p.fSaiDur], [0, 1], { ...clamp, easing: SUCK });
  const uSaiAnt = interpolate(
    frame - 1,
    [p.fSai, p.fSai + p.fSaiDur],
    [0, 1],
    { ...clamp, easing: SUCK },
  );
  const dxSai = p.saiDx * uSai;
  const velSai = Math.abs(p.saiDx) * (uSai - uSaiAnt);
  const opSai = 1 - interpolate(frame, [p.fSai + 2, p.fSai + 7], [0, 1], clamp);
  const escSai = 1 - 0.65 * uSai;

  const respira = frame < p.fDestaca
    ? 0
    : 0.5 + 0.5 * Math.sin(((frame - p.fDestaca) / fps) * p.senhaHz * Math.PI * 2);
  const escSenha = frame < p.fDestaca ? 1 : 1 + 0.07 * respira;
  const opSenha = frame < p.fDestaca ? 1 : 0.74 + 0.26 * respira;

  const flash = frame === p.fColuna ? 1 : frame === p.fColuna + 1 ? 0.34 : 0;

  const pautaGeo = (i: number, dy = 0) => ({
    x: PAUTA.x,
    y: PAUTA.y0 + i * PAUTA.passo - PAUTA.h / 2 + dy,
    w: PAUTA.w,
    h: PAUTA.h,
  });

  const posElo = (i: number) => {
    const uD = uDestaca(i);
    const uC = uColuna(i);
    const xRest = cxElo(i);
    const yRest = yPauta0 - L(p.altoElo) * uD;
    return {
      x: xRest + (p.colunaX - xRest) * uC + dxSai,
      y: yRest + (cyCol(i) - yRest) * uC,
      tam: tams[i]! * escCorrente * (1 + (p.colunaEsc - 1) * uC) * (1 - (1 - escSai) * uC),
      alto: Math.max(uD, uC),
    };
  };

  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <BlocoDefs id="bvg" std={4.0} />
        <defs>
          <clipPath id="bvg-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <clipPath id="bvg-folha">
            <rect x={0} y={BLOCO.topo} width={BLOCO.w} height={BLOCO.h - BLOCO.topo} rx={BLOCO.r} />
          </clipPath>
          <linearGradient id="bvg-banda" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.corPulso} stopOpacity={0} />
            <stop offset="50%" stopColor={p.corPulso} stopOpacity={0.55} />
            <stop offset="100%" stopColor={p.corPulso} stopOpacity={0} />
          </linearGradient>
          <radialGradient id="bvg-flash">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.5} />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </radialGradient>
          <filter id="bvg-mbh" x="-90%" y="-60%" width="280%" height="220%">
            <feGaussianBlur stdDeviation="8 1.2" />
          </filter>
        </defs>

        <g clipPath="url(#bvg-zona)" opacity={fade}>
          <g transform={`translate(${(dxEntra + shakeX).toFixed(2)} ${shakeY.toFixed(2)})`}>
            <Bloco pose={pose} p={1} abre={1} pautas={[]} cor={p.corBloco} glow={G} />

            <g transform={`translate(${p.poseX} ${p.poseY}) scale(${esc})`}>
              {[1, 2, 3].map((i) => {
                const g = pautaGeo(i);
                const ac = aceso(i);
                const pu = pulso(i);
                const op = frio;
                return (
                  <g key={i} opacity={op} filter={ac > 0.5 && frio > 0.8 ? G : undefined}>
                    <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={PAUTA.r}
                          fill={p.corBloco} fillOpacity={0.06 + 0.14 * ac + 0.12 * pu}
                          stroke={p.corBloco} strokeWidth={PAUTA.sw + 0.8 * pu} strokeOpacity={0.95} />
                    <g transform={`translate(${PAUTA.x + PAUTA.w / 2} ${PAUTA.y0 + i * PAUTA.passo}) scale(${(1 + 0.1 * pu).toFixed(3)})`}>
                      <Peca tipo={ORDEM[i]!} tam={BLOCO.peca} cor={p.corBloco} glow={G} />
                    </g>
                  </g>
                );
              })}

              {(() => {
                const g = pautaGeo(4);
                return (
                  <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={PAUTA.r}
                        fill={p.corBloco} fillOpacity={0.02}
                        stroke={roca > 0.02 ? p.corPulso : p.corBloco} strokeWidth={PAUTA.sw}
                        strokeDasharray="8 6" strokeOpacity={0.4 + 0.45 * roca} />
                );
              })()}

              {uDivide > 0.01 && (
                <rect x={PAUTA.x + 3} y={pautaGeo(0, dyPauta0).y + 4.5} width={PAUTA.w} height={PAUTA.h}
                      rx={PAUTA.r} fill={KIN.bg} opacity={0.5 * uDivide} />
              )}
              <g filter={uDivide > 0.35 ? G : undefined}>
                <rect x={PAUTA.x} y={pautaGeo(0, dyPauta0).y} width={PAUTA.w} height={PAUTA.h}
                      rx={PAUTA.r}
                      fill={p.corBloco}
                      fillOpacity={(0.06 + 0.14 * aceso(0) + 0.12 * pulso(0) + 0.06 * uDivide) * pausa}
                      stroke={p.corBloco}
                      strokeWidth={(PAUTA.sw + 0.8 * pulso(0) + 0.8 * uDivide) * pausa}
                      strokeOpacity={0.95} />
              </g>

              <g transform={`translate(${cxElo(3)} ${yPauta0}) scale(${escSenha.toFixed(4)}) translate(${-cxElo(3)} ${-yPauta0})`}>
                <Elo cx={cxElo(3)} cy={yPauta0} tam={tams[3]! * escCorrente} cor={p.corBloco}
                     op={opSenha * pausaOp} glow={frame < p.fDestaca ? G : undefined} />
              </g>

              <g opacity={opSai} filter={velSai > 5 ? "url(#bvg-mbh)" : undefined}>
                {[0, 1, 2].map((i) => {
                  const q = posElo(i);
                  return (
                    <Elo key={i} cx={q.x} cy={q.y} tam={q.tam} cor={p.corBloco}
                         op={pausaOp} glow={G} sombra={q.alto} />
                  );
                })}
              </g>

              {opBanda > 0.01 && (
                <g clipPath="url(#bvg-folha)">
                  <rect x={0} y={yBanda - 34} width={BLOCO.w} height={68}
                        fill="url(#bvg-banda)" opacity={opBanda} />
                </g>
              )}

              {flash > 0.01 && (
                <g clipPath="url(#bvg-folha)">
                  <circle cx={p.colunaX} cy={p.colunaY} r={110} fill="url(#bvg-flash)" opacity={flash} />
                </g>
              )}
            </g>
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: p.poseX,
          top: p.poseY + BLOCO.topo * esc,
          width: BLOCO.w * esc,
          height: (BLOCO.h - BLOCO.topo) * esc,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: p.colunaX * esc - 1,
            top: (p.colunaY - BLOCO.topo) * esc - 1,
            width: 2,
            height: 2,
            opacity: fade * (1 - interpolate(frame, [p.fColuna + 4, p.fColuna + 10], [0, 1], clamp)),
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.fColuna}
            colors={[p.corBloco, p.corPulso]}
            count={9}
            spread={30}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
