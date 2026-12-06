import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { Balao, Campo, GEO_BC, Vaga, balaoVoo, bocaDoCampo } from "./balaoComentario";
import type { EstadoBaia } from "./chassiSoVendas";
import { Chassi, baiasEm, centroBaia, emZona, paraTela, swDaPose, transf } from "./chassiSoVendas";
import { Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

export const novoNoCanalSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  chassiX: z.number(),
  chassiY: z.number(),
  chassiW: z.number(),
  chassiH: z.number(),

  baiaVazia: z.number(),

  ctaX: z.number(),
  ctaY: z.number(),
  ctaS: z.number(),

  trilhoY: z.number(),
  trilhoX0: z.number(),
  trilhoX1: z.number(),

  balaoX0: z.number(),
  balaoPasso: z.number(),
  balaoY: z.number(),
  balaoEsc: z.number(),
  vagaX: z.number(),

  inscX: z.number(),
  inscY: z.number(),
  inscW: z.number(),
  inscH: z.number(),

  sinoX: z.number(),
  sinoY: z.number(),
  sinoTam: z.number(),

  likeX: z.number(),
  likeY: z.number(),
  likeW: z.number(),
  likeH: z.number(),

  fCampo: z.number(),

  fPainel: z.number(),

  fVagaPulso: z.number(),

  fCuspe: z.number(),

  vooDurF: z.number(),

  fBus: z.number(),

  fPolegar: z.number(),

  fInscreve: z.number(),

  fCursor: z.number(),

  scrimOp: z.number(),

  fadeOutF: z.number(),

  corCorpo: z.string(),
  corPulso: z.string(),
  corAcao: z.string(),
  corOk: z.string(),
});
type Props = z.infer<typeof novoNoCanalSchema>;

export const novoNoCanalDefaults: Props = {
  durF: 120,
  impactFrame: 45,
  transparent: false,

  chassiX: 980,
  chassiY: 380,
  chassiW: 740,
  chassiH: 380,
  baiaVazia: 3,

  ctaX: 150,
  ctaY: 620,
  ctaS: 2,
  trilhoY: 890,
  trilhoX0: 180,
  trilhoX1: 700,
  balaoX0: 220,
  balaoPasso: 110,
  balaoY: 858,
  balaoEsc: 0.62,
  vagaX: 565,

  inscX: 150,
  inscY: 470,
  inscW: 370,
  inscH: 110,
  sinoX: 585,
  sinoY: 525,
  sinoTam: 84,
  likeX: 650,
  likeY: 470,
  likeW: 110,
  likeH: 110,

  fCampo: 12,
  fPainel: 19,
  fVagaPulso: 25,
  fCuspe: 31,
  vooDurF: 14,
  fBus: 62,
  fPolegar: 75,
  fInscreve: 96,
  fCursor: 104,

  scrimOp: 1,
  fadeOutF: 0,

  corCorpo: KIN.gold,
  corPulso: KIN.cyan,
  corAcao: KIN.red,
  corOk: KIN.green,
};

const N_BAIAS = 6;

const Pastilha: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  cor: string;
  corOk: string;
  nascer: number;
  afunda: number;
  pressionado: number;
  sw: number;
}> = ({ x, y, w, h, cor, corOk, nascer, afunda, pressionado, sw }) => {
  const nas = Math.max(0, Math.min(1, nascer));
  if (nas <= 0.01) return null;
  const p = Math.max(0, Math.min(1, pressionado));
  const s = 0.72 + 0.28 * nas;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const px = x + w * 0.26;
  const bw = w * 0.34;
  return (
    <g
      transform={`translate(${cx},${cy + afunda}) scale(${s}) translate(${-cx},${-cy})`}
      opacity={nas}
    >
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={cor} fillOpacity={0.14 + 0.78 * (1 - p)} />
      <rect
        x={x} y={y} width={w} height={h} rx={h / 2}
        fill="none" stroke={cor} strokeOpacity={0.18} strokeWidth={sw * 4}
      />
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="none" stroke={cor} strokeWidth={sw} />
      {p < 0.5 ? (
        <path
          d={`M ${px} ${cy - 17} V ${cy + 17} M ${px - 17} ${cy} H ${px + 17}`}
          stroke={KIN.paper}
          strokeWidth={sw * 1.7}
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M ${px - 17} ${cy + 1} l 13 14 l 23 -28`}
          fill="none"
          stroke={corOk}
          strokeWidth={sw * 1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <rect
        x={cx - bw * 0.18} y={cy - 9} width={bw} height={18} rx={9}
        fill={p < 0.5 ? KIN.paper : cor}
        fillOpacity={p < 0.5 ? 0.92 : 0.8}
      />
    </g>
  );
};

export const MotionNovoNoCanal: React.FC<Props> = (props) => {
  const {
    durF, impactFrame, transparent,
    chassiX, chassiY, chassiW, chassiH, baiaVazia,
    ctaX, ctaY, ctaS, trilhoY, trilhoX0, trilhoX1,
    balaoX0, balaoPasso, balaoY, balaoEsc, vagaX,
    inscX, inscY, inscW, inscH, sinoX, sinoY, sinoTam, likeX, likeY, likeW, likeH,
    fCampo, fPainel, fVagaPulso, fCuspe, vooDurF, fBus, fPolegar, fInscreve, fCursor,
    scrimOp, fadeOutF, corCorpo, corPulso, corAcao, corOk,
  } = props;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 4, pulse: 0.14 });

  const fade = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF], [1, 0], clamp) : 1;

  const pose = emZona({ x: chassiX, y: chassiY, w: chassiW, h: chassiH }, -90);
  const swPose = swDaPose(pose);
  const alvo = paraTela(pose, centroBaia(baiaVazia, N_BAIAS));
  const bv = baiasEm(N_BAIAS)[Math.max(0, Math.min(N_BAIAS - 1, baiaVazia))]!;

  const encaixou = frame >= impactFrame;
  const acendeBaia = interpolate(frame, [impactFrame, impactFrame + 8], [0, 1], { ...clamp, easing: SUCK });
  const estados: EstadoBaia[] = Array.from({ length: N_BAIAS }, (_, i) =>
    i === baiaVazia ? (encaixou ? "acesa" : "vazia") : "acesa",
  );
  const acende = estados.map((_, i) => (i === baiaVazia ? acendeBaia : 1));

  const piscaVazia =
    encaixou ? 0 : 0.5 + 0.5 * Math.sin((2 * Math.PI * 0.9 * frame) / fps - Math.PI / 2);

  const pBus = interpolate(frame, [fBus, fBus + 20], [0, 1], { ...clamp, easing: SUCK });
  const pulsos = frame >= fBus && frame <= fBus + 22 ? [pBus] : [];

  const fIlha = Math.min(fCampo, -2);
  const fPain = Math.min(fPainel, -1);
  const drawCampo = interpolate(frame, [fIlha, fIlha + 6], [0, 1], { ...clamp, easing: OUT });

  const piscando = frame % 22 < 12 ? 1 : 0.12;
  const cursor = frame < fCuspe || frame >= fCursor ? piscando * drawCampo : 0;
  const pulsoVaga = Math.max(
    interpolate(frame, [fVagaPulso, fVagaPulso + 6, fVagaPulso + 14], [0, 1, 0], clamp),
    interpolate(frame, [fCursor, fCursor + 6, fCursor + 15], [0, 1, 0], clamp),
  );
  const trilhoDraw = interpolate(frame, [fIlha, fIlha + 7], [0, 1], { ...clamp, easing: OUT });

  const boca = bocaDoCampo();
  const de = { x: ctaX + boca.x * ctaS, y: ctaY + boca.y * ctaS };

  const voo = balaoVoo(frame, {
    de, para: alvo, inicioF: fCuspe, durF: Math.max(4, vooDurF - 2), arco: -80, blurMax: 10,
  });
  const morph = interpolate(frame, [fCuspe + 7, impactFrame - 1], [0, 1], clamp);

  const absorve = interpolate(frame, [impactFrame, impactFrame + 6], [0, 1], { ...clamp, easing: SUCK });
  const nasceBalao = interpolate(frame, [fCuspe, fCuspe + 4], [0, 1], clamp);
  const escBalao = voo.escala * 0.92 * (1 - absorve * 0.88);
  const opBalao = (1 - absorve) * (frame >= fCuspe ? 1 : 0);

  const nasceInsc = interpolate(frame, [fPain, fPain + 6], [0, 1], { ...clamp, easing: SNAP });
  const nasceSino = interpolate(frame, [fPain + 2, fPain + 8], [0, 1], { ...clamp, easing: SNAP });
  const nasceLike = interpolate(frame, [fPain + 3, fPain + 9], [0, 1], { ...clamp, easing: SNAP });

  const fPress = fPolegar + 13;
  const tPole = interpolate(frame, [fPolegar, fPress], [0, 1], { ...clamp, easing: SUCK });
  const poleX = de.x + (likeX + likeW / 2 - de.x) * tPole;
  const poleY = ctaY + (GEO_BC.campo.y + GEO_BC.campo.h + 24) * ctaS
    + (likeY + likeH / 2 - (ctaY + (GEO_BC.campo.y + GEO_BC.campo.h + 24) * ctaS)) * tPole;
  const afundaLike =
    interpolate(frame, [fPress, fPress + 4], [0, 6], clamp) -
    interpolate(frame, [fPress + 4, fPress + 12], [0, 6], { ...clamp, easing: SNAP });
  const ondaLike = interpolate(frame, [fPress, fPress + 16], [0, 1], { ...clamp, easing: SUCK });
  const corPole = tPole >= 1 && frame >= fPress ? corOk : corCorpo;

  const afundaInsc =
    interpolate(frame, [fInscreve, fInscreve + 4], [0, 6], clamp) -
    interpolate(frame, [fInscreve + 4, fInscreve + 12], [0, 6], { ...clamp, easing: SNAP });
  const pressionado = interpolate(frame, [fInscreve + 2, fInscreve + 6], [0, 1], clamp);
  const balanco =
    frame > fInscreve + 4
      ? 12 *
        Math.sin((2 * Math.PI * (frame - fInscreve - 4)) / 8) *
        interpolate(frame, [fInscreve + 4, fInscreve + 20], [1, 0], clamp)
      : 0;

  const swIlha = 3 / ctaS;
  const swTela = 3;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? undefined : KIN.bg, opacity: 1 }}>
      {transparent ? null : (
        <AbsoluteFill style={{ backgroundColor: KIN.bg, opacity: scrimOp }} />
      )}
      {transparent ? null : (
        <AbsoluteFill
          style={{
            background: `radial-gradient(58% 52% at 62% 50%, ${corCorpo}1A, transparent 72%)`,
            opacity: fade,
          }}
        />
      )}
      <AbsoluteFill style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <GlowDefs id="nncGlow" std={3.6} />
          </defs>

          <g opacity={fade}>
            <Chassi
              pose={pose}
              estados={estados}
              acende={acende}
              pulsos={pulsos}
              pulse={imp.pulse}
              glowId="nncGlow"
            />
            {piscaVazia > 0.02 ? (
              <g transform={transf(pose)} opacity={0.25 + 0.6 * piscaVazia}>
                <rect
                  x={bv.x} y={bv.y} width={bv.w} height={bv.h}
                  fill={corCorpo} fillOpacity={0.05 + 0.06 * piscaVazia}
                  stroke={corCorpo} strokeWidth={swPose * 1.2}
                  strokeDasharray={`${swPose * 3} ${swPose * 2.4}`}
                />
              </g>
            ) : null}
          </g>

          <g opacity={fade}>
            <g transform={`translate(${ctaX},${ctaY}) scale(${ctaS})`}>
              <Campo draw={drawCampo} cursor={cursor} cor={corCorpo} sw={swIlha} matte={0} />
            </g>

            {trilhoDraw > 0.01 ? (
              <>
                <line
                  x1={trilhoX0}
                  x2={trilhoX0 + (trilhoX1 - trilhoX0) * trilhoDraw}
                  y1={trilhoY}
                  y2={trilhoY}
                  stroke={corCorpo}
                  strokeOpacity={0.18}
                  strokeWidth={swTela * 5}
                  strokeLinecap="round"
                />
                <line
                  x1={trilhoX0}
                  x2={trilhoX0 + (trilhoX1 - trilhoX0) * trilhoDraw}
                  y1={trilhoY}
                  y2={trilhoY}
                  stroke={corCorpo}
                  strokeWidth={swTela * 1.3}
                  strokeLinecap="round"
                />
              </>
            ) : null}

            {[0, 1, 2].map((i) => (
              <Balao
                key={i}
                x={balaoX0 + i * balaoPasso}
                y={balaoY}
                escala={balaoEsc}
                sw={2.8 / balaoEsc}
                cor={corCorpo}
                matte={0}
                nascer={interpolate(frame, [fIlha + i, fIlha + 6 + i], [0, 1], { ...clamp, easing: OUT })}
                ponto
              />
            ))}
            <Vaga
              x={vagaX}
              y={balaoY}
              escala={balaoEsc}
              cor={corPulso}
              sw={2.8 / balaoEsc}
              op={interpolate(frame, [fIlha + 3, fIlha + 10], [0, 1], { ...clamp, easing: OUT })}
              pulso={pulsoVaga}
            />
          </g>

          <g opacity={fade}>
            <Pastilha
              x={inscX} y={inscY} w={inscW} h={inscH}
              cor={corAcao} corOk={corOk}
              nascer={nasceInsc} afunda={afundaInsc} pressionado={pressionado} sw={swTela}
            />
            {nasceSino > 0.01 ? (
              <g
                transform={`translate(${sinoX},${sinoY - sinoTam * 0.42}) rotate(${balanco}) translate(${-sinoX},${-(sinoY - sinoTam * 0.42)}) translate(${sinoX},${sinoY}) scale(${0.72 + 0.28 * nasceSino}) translate(${-sinoX},${-sinoY})`}
                opacity={nasceSino}
              >
                <circle cx={sinoX} cy={sinoY} r={sinoTam * 0.62} fill={corCorpo} fillOpacity={0.07} />
                <circle
                  cx={sinoX} cy={sinoY} r={sinoTam * 0.62}
                  fill="none" stroke={corCorpo} strokeOpacity={0.2} strokeWidth={swTela * 1.6}
                />
                <Glifo
                  nome="sino" cor={corCorpo} tam={sinoTam} x={sinoX} y={sinoY}
                  peso={2.1} filtro="url(#nncGlow)"
                />
              </g>
            ) : null}
            {nasceLike > 0.01 ? (
              <g
                transform={`translate(0,${afundaLike})`}
                opacity={nasceLike}
              >
                <rect
                  x={likeX} y={likeY} width={likeW} height={likeH} rx={26}
                  fill={frame >= fPress ? corOk : corCorpo}
                  fillOpacity={frame >= fPress ? 0.12 : 0.05}
                />
                <rect
                  x={likeX} y={likeY} width={likeW} height={likeH} rx={26}
                  fill="none" stroke={frame >= fPress ? corOk : corCorpo}
                  strokeOpacity={0.2} strokeWidth={swTela * 4}
                />
                <rect
                  x={likeX} y={likeY} width={likeW} height={likeH} rx={26}
                  fill="none" stroke={frame >= fPress ? corOk : corCorpo} strokeWidth={swTela}
                />
              </g>
            ) : null}
            {ondaLike > 0.01 && ondaLike < 1 ? (
              <circle
                cx={likeX + likeW / 2}
                cy={likeY + likeH / 2}
                r={72 + ondaLike * 110}
                fill="none"
                stroke={corOk}
                strokeWidth={swTela * (1 - ondaLike) * 2.4}
                opacity={(1 - ondaLike) * 0.9}
              />
            ) : null}
            {frame >= fPolegar ? (
              <g transform={`translate(0,${tPole >= 1 ? afundaLike : 0})`}>
                <Glifo
                  nome="polegar"
                  cor={corPole}
                  tam={76 * (0.7 + 0.3 * Math.min(1, tPole * 2.5))}
                  x={poleX}
                  y={poleY}
                  peso={2.1}
                  opacidade={interpolate(frame, [fPolegar, fPolegar + 4], [0, 1], clamp)}
                  filtro="url(#nncGlow)"
                />
              </g>
            ) : null}
          </g>

          {opBalao > 0.01 ? (
            <Balao
              x={voo.x}
              y={voo.y}
              morph={morph}
              escala={escBalao}
              sw={2.9 / Math.max(0.15, escBalao)}
              blur={voo.blur}
              nascer={nasceBalao}
              op={opBalao * fade}
            />
          ) : null}
        </svg>
      </AbsoluteFill>

      <AbsoluteFill
        style={{ transform: `translate(${alvo.x - 960}px, ${alvo.y - 540}px)`, opacity: fade }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={[corCorpo, corPulso] as [string, string]}
          count={12}
          spread={130}
        />
      </AbsoluteFill>
      <Flash
        opacity={imp.flash * 0.8 * fade}
        color={KIN.paper}
        at={`${(alvo.x / 1920) * 100}% ${(alvo.y / 1080) * 100}%`}
      />
    </AbsoluteFill>
  );
};
