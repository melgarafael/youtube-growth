import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  Anel, Bloco, BLOCO, BlocoDefs, Cartao, EstadoPauta, PAUTA, PlacaZona, pautaXY,
} from "./blocoDeNotas";

export const oBlocoDeNotasNasceSchema = z.object({
  durF: z.number().default(192),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeOutF: z.number().default(9),

  zonaX: z.number().default(180),
  zonaY: z.number().default(400),
  zonaW: z.number().default(520),
  zonaH: z.number().default(630),

  scrimOp: z.number().default(0.6),
  scrimFade: z.number().default(64),

  poseX: z.number().default(220),
  poseY: z.number().default(460),
  poseEsc: z.number().default(1.4),

  fAbre: z.number().default(12),
  fAbreDur: z.number().default(8),
  fNasce0: z.number().default(14),
  fTrava: z.number().default(20),
  fBatida: z.number().default(60),
  fPulso0: z.number().default(68),

  staggerPulso: z.number().default(3),
  vooPulso: z.number().default(6),
  fCrava: z.number().default(83),
  fSalvar: z.number().default(126),
  fVagas: z.number().default(143),
  fAnel: z.number().default(182),
  fSai: z.number().default(183),

  nPulsos: z.number().default(4),

  corBloco: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
});

export type OBlocoDeNotasNasceProps = z.infer<typeof oBlocoDeNotasNasceSchema>;
export const oBlocoDeNotasNasceDefaults: OBlocoDeNotasNasceProps =
  oBlocoDeNotasNasceSchema.parse({});

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

export const MotionOBlocoDeNotasNasce: React.FC<OBlocoDeNotasNasceProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "url(#obn-glow)";

  const fade = interpolate(
    frame,
    [0, 3, p.durF - p.fadeOutF - 1, p.durF - 1],
    [0, 1, 1, 0],
    { ...clamp, easing: OUT },
  );
  if (fade <= 0.004) return null;

  const esc = p.poseEsc;
  const pose = { x: p.poseX, y: p.poseY, esc };
  const cxB = p.poseX + (BLOCO.w * esc) / 2;
  const cyB = p.poseY + (BLOCO.h * esc) / 2;
  const folha = {
    x: p.poseX,
    y: p.poseY + BLOCO.topo * esc,
    w: BLOCO.w * esc,
    h: (BLOCO.h - BLOCO.topo) * esc,
  };
  const pautaW = PAUTA.w * esc;
  const pautaH = PAUTA.h * esc;
  const pautaR = PAUTA.r * esc;
  const pautaX = p.poseX + PAUTA.x * esc;

  const pEnt = interpolate(frame, [0, p.impactFrame], [0, 1], { ...clamp, easing: OUT });

  const dyEnt = interpolate(frame, [0, p.impactFrame], [-46, 0], { ...clamp, easing: SUCK });

  const abre = interpolate(frame, [p.fAbre, p.fAbre + p.fAbreDur], [0, 1], { ...clamp, easing: SNAP });
  const nasces = Array.from({ length: BLOCO.max }, (_, i) =>
    interpolate(frame, [p.fNasce0 + i * 3, p.fNasce0 + i * 3 + 8], [0, 1], { ...clamp, easing: OUT }),
  );

  const rico = bump(frame, p.fTrava, 8) * 3;
  const glowFolha = interpolate(frame, [p.fTrava, p.fTrava + 7], [0, 1], clamp);

  const batida = 1 + 0.03 * bump(frame, p.fBatida, 7);

  const pousa = interpolate(frame, [p.fCrava - 12, p.fCrava], [0, 1], { ...clamp, easing: OUT });
  const dyFlut = (1 - pousa) * 4 * Math.sin((frame / fps) * Math.PI * 2 * 0.55);
  const dyBloco = dyEnt + dyFlut;

  const alvo = pautaXY(0, pose);
  const alvoY = alvo.y + dyBloco;
  const origemX = p.zonaX + p.zonaW - 16;
  const pulsos = Array.from({ length: p.nPulsos }, (_, i) => {
    const dep = p.fPulso0 + i * p.staggerPulso;
    const che = dep + p.vooPulso;
    const oy = alvoY + (i - (p.nPulsos - 1) / 2) * 46;
    const u = (f: number) => interpolate(f, [dep, che], [0, 1], { ...clamp, easing: SUCK });
    const uu = u(frame);
    const vel = Math.max(0, uu - u(frame - 1));
    const dist = Math.hypot(alvo.x - origemX, alvoY - oy);
    return {
      x: origemX + (alvo.x - origemX) * uu,
      y: oy + (alvoY - oy) * uu,
      ang: (Math.atan2(alvoY - oy, alvo.x - origemX) * 180) / Math.PI,
      L: Math.min(112, 22 + vel * dist * 1.05),
      vivo: frame >= dep && frame < p.fCrava,

      ent: interpolate(frame, [dep, dep + 2], [0.25, 1], clamp),
      rapido: vel * dist > 22,
      che,
    };
  });
  const chegaram = pulsos.filter((q) => frame >= q.che).length;

  const pCartao = frame < p.fPulso0 + p.vooPulso || frame >= p.fCrava ? 0 : 0.2 + 0.2 * chegaram;
  const flashPauta = frame === p.fCrava ? 1 : frame === p.fCrava + 1 ? 0.4 : 0;

  const descidaY = interpolate(frame, [p.fCrava, p.fCrava + 13], [alvo.y, folha.y + folha.h], clamp);
  const descidaOp = interpolate(frame, [p.fCrava, p.fCrava + 4, p.fCrava + 13], [0.9, 0.75, 0], clamp);

  const base = interpolate(frame, [p.fCrava, p.fCrava + 7], [0, 1], { ...clamp, easing: OUT });

  const puSalvar = bump(frame, p.fSalvar, 4);

  const vagas = Array.from({ length: BLOCO.max - 1 }, (_, i) =>
    interpolate(
      frame,
      [p.fVagas + i * 3, p.fVagas + i * 3 + 3, p.fVagas + i * 3 + 9],
      [0, 0.92, 0.5],
      clamp,
    ),
  );

  const margemX = Math.min(p.zonaX + p.zonaW - cxB, cxB - p.zonaX);
  const margemY = Math.min(p.zonaY + p.zonaH - cyB, cyB - p.zonaY);
  const anel = interpolate(frame, [p.fAnel - 14, p.fAnel], [0, 1], { ...clamp, easing: SNAP });
  const kAnel = 1 + 0.25 * (1 - Math.min(1, anel));
  const anelRx = Math.min(folha.w / 2 + BLOCO.anel.folga, (margemX - 10) / kAnel);
  const anelRy = Math.min((BLOCO.h * esc) / 2 + BLOCO.anel.folga, (margemY - 10) / kAnel);
  const anelPulso = bump(frame, p.fAnel, 10);
  const imp = useImpact(frame, fps, p.fAnel, { shake: 2, pulse: 0.05 });
  const flash = frame === p.fAnel ? 1 : frame === p.fAnel + 1 ? 0.42 : 0;

  const sai = interpolate(frame, [p.fSai, p.durF - 1], [0, 1], { ...clamp, easing: SUCK });
  const dxSai = -96 * sai;
  const escSai = 1 - 0.58 * sai;

  const estados: EstadoPauta[] =
    frame >= p.fCrava
      ? ["cheia", "vaga", "vaga", "vaga", "vaga"]
      : ["vaga", "vaga", "vaga", "vaga", "vaga"];

  return (
    <AbsoluteFill>
      <PlacaZona
        zona={{ x: p.zonaX, y: p.zonaY, w: p.zonaW, h: p.zonaH }}
        op={p.scrimOp * fade}
        fade={p.scrimFade}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: fade,
          filter: sai > 0.01 ? `blur(${(6 * sai).toFixed(2)}px)` : undefined,
        }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <BlocoDefs id="obn" std={4.2} />
          <defs>
            <clipPath id="obn-zona">
              <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
            </clipPath>
            <clipPath id="obn-folha">
              <rect x={folha.x} y={folha.y + dyBloco} width={folha.w} height={folha.h} rx={BLOCO.r * esc} />
            </clipPath>
            <filter id="obn-mb" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="7 1.3" />
            </filter>
            <radialGradient id="obn-flash">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.4} />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.1} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </radialGradient>
          </defs>

          <g clipPath="url(#obn-zona)">
            <g transform={`translate(${imp.shakeX + dxSai + rico * -0.6} ${imp.shakeY})`}>
              <g
                transform={
                  `translate(${cxB} ${cyB}) scale(${(escSai * (1 + imp.pulse * 0.4)).toFixed(4)}) ` +
                  `translate(${-cxB} ${-cyB})`
                }
              >
                {base > 0.01 && (
                  <rect
                    x={cxB - (folha.w / 2 + 18) * base}
                    y={p.poseY + BLOCO.h * esc + 8}
                    width={(folha.w + 36) * base}
                    height={5}
                    rx={2.5}
                    fill={p.corBloco}
                    opacity={0.85}
                    filter={G}
                  />
                )}

                <g transform={`translate(${cxB} ${cyB}) scale(${batida.toFixed(4)}) translate(${-cxB} ${-cyB})`}>
                  <g transform={`translate(0 ${dyBloco.toFixed(2)})`}>
                    {glowFolha > 0.01 && (
                      <rect
                        x={folha.x - 5}
                        y={folha.y - 5}
                        width={folha.w + 10}
                        height={folha.h + 10}
                        rx={BLOCO.r * esc + 4}
                        fill="none"
                        stroke={p.corBloco}
                        strokeWidth={3}
                        strokeOpacity={0.45 * glowFolha}
                        filter={G}
                      />
                    )}

                    <Bloco
                      pose={pose}
                      p={pEnt}
                      abre={abre}
                      pautas={estados}
                      nasces={nasces}
                      pulsos={[puSalvar, 0, 0, 0, 0]}
                      cor={p.corBloco}
                      glow={G}
                    />

                    {vagas.map((v, i) =>
                      v <= 0.01 ? null : (
                        <rect
                          key={`vaga${i}`}
                          x={pautaX}
                          y={pautaXY(i + 1, pose).y - pautaH / 2}
                          width={pautaW}
                          height={pautaH}
                          rx={pautaR}
                          fill={p.corPulso}
                          fillOpacity={0.12 * v}
                          stroke={p.corPulso}
                          strokeWidth={PAUTA.sw * esc}
                          strokeDasharray={`${(8 * esc).toFixed(1)} ${(6 * esc).toFixed(1)}`}
                          strokeOpacity={v}
                          filter={v > 0.5 ? G : undefined}
                        />
                      ),
                    )}

                    {descidaOp > 0.01 && frame >= p.fCrava && (
                      <g clipPath="url(#obn-folha)" transform={`translate(0 ${-dyBloco.toFixed(2)})`}>
                        <rect
                          x={folha.x}
                          y={descidaY + dyBloco - 4}
                          width={folha.w}
                          height={8}
                          fill={p.corPulso}
                          opacity={descidaOp}
                          filter={G}
                        />
                      </g>
                    )}

                    {(flashPauta > 0.01 || puSalvar > 0.01) && (
                      <rect
                        x={pautaX}
                        y={alvo.y - pautaH / 2}
                        width={pautaW}
                        height={pautaH}
                        rx={pautaR}
                        fill="#FFFFFF"
                        opacity={Math.min(0.7, flashPauta * 0.7 + puSalvar * 0.5)}
                      />
                    )}

                    {pCartao > 0.01 && (
                      <Cartao
                        x={alvo.x}
                        y={alvo.y}
                        tipo="elo"
                        tam={56}
                        p={pCartao}
                        cor={p.corPulso}
                        op={Math.min(1, pCartao * 1.4)}
                        glow={G}
                      />
                    )}

                    {anel > 0.01 && (
                      <Anel
                        cx={cxB}
                        cy={cyB}
                        rx={anelRx}
                        ry={anelRy}
                        p={anel}
                        forca={anelPulso}
                        cor={p.corBloco}
                        op={anel}
                        glow={G}
                      />
                    )}
                  </g>
                </g>

                {pulsos.map((q, i) =>
                  !q.vivo || q.ent <= 0.01 ? null : (
                    <g key={`pu${i}`} transform={`translate(${q.x.toFixed(2)} ${q.y.toFixed(2)}) rotate(${q.ang.toFixed(2)})`}>
                      {[0.36, 0.6].map((k, j) => (
                        <rect
                          key={j}
                          x={-q.L / 2 - q.L * (j + 1) * 0.5}
                          y={-4.5}
                          width={q.L * 0.7}
                          height={9}
                          rx={4.5}
                          fill={p.corPulso}
                          opacity={q.ent * (0.34 - j * 0.14) * k}
                        />
                      ))}
                      <rect
                        x={-q.L / 2}
                        y={-7}
                        width={q.L}
                        height={14}
                        rx={7}
                        fill={p.corPulso}
                        opacity={q.ent * 0.96}
                        filter={q.rapido ? "url(#obn-mb)" : G}
                      />
                    </g>
                  ),
                )}

                {flash > 0.01 && (
                  <circle cx={cxB} cy={cyB} r={286} fill="url(#obn-flash)" opacity={flash} />
                )}
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div
        style={{
          position: "absolute",
          left: cxB - 1,
          top: cyB - 1,
          width: 2,
          height: 2,
          opacity: fade * (1 - interpolate(frame, [p.fAnel + 4, p.fAnel + 10], [0, 1], clamp)),
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={p.fAnel}
          colors={[p.corBloco, p.corPulso]}
          count={10}
          spread={116}
        />
      </div>
    </AbsoluteFill>
  );
};
