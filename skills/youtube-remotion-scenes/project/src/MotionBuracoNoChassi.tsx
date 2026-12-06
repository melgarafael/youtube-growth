import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Pulso } from "./kitEnxameLoja";
import {
  BAIA_MEIO,
  Baia,
  Buraco,
  Chassi,
  KitDefs,
  PLACA_CANTO,
  PecaNova,
  PlacaSO,
  POSE_CANTO,
  POSE_CENTRO,
  POSE_CENTRO_ENTRADA,
  ROTULO,
  baiaCentro,
  baiaRect,
  rotuloAncora,
  swDaPose,
  transf,
  usePoseSuccao,
} from "./chassiDoSistema";

export const buracoNoChassiSchema = z.object({
  durF: z.number().int().default(59),

  fase: z.number().int().default(1),

  transparent: z.boolean().default(false),

  poseX: z.number().default(POSE_CENTRO.x),
  poseY: z.number().default(POSE_CENTRO.y),
  poseEscala: z.number().default(POSE_CENTRO.escala),

  poseDeX: z.number().default(POSE_CENTRO_ENTRADA.x),
  poseDeY: z.number().default(POSE_CENTRO_ENTRADA.y),
  poseDeEscala: z.number().default(POSE_CENTRO_ENTRADA.escala),
  entradaF: z.number().int().default(4),

  sw: z.number().default(swDaPose(POSE_CENTRO, 7)),

  placaX: z.number().default(PLACA_CANTO.x),
  placaY: z.number().default(PLACA_CANTO.y),
  placaW: z.number().default(PLACA_CANTO.w),
  placaH: z.number().default(PLACA_CANTO.h),
  placaR: z.number().default(18),
  aberturaF: z.number().int().default(9),

  fechaF: z.number().int().default(8),

  impactFrame: z.number().int().default(12),
  rupturaF: z.number().int().default(14),
  fEscurece: z.number().int().default(40),
  escureceF: z.number().int().default(10),

  acesoFim: z.number().default(0.5),

  acesoBase: z.number().default(1),

  sinalPeriodo: z.number().int().default(90),

  fDesenho: z.number().int().default(12),
  desenhoF: z.number().int().default(28),
  fVizinhas: z.number().int().default(40),
  vizinhaF: z.number().int().default(14),
  vizinhaStagger: z.number().int().default(4),
  fioF: z.number().int().default(18),
  fCodigo: z.number().int().default(60),
  densidadeF: z.number().int().default(28),

  encaixeF: z.number().int().default(13),

  fPulsoVao: z.number().int().default(134),

  shake: z.number().default(5),
  pulse: z.number().default(0.1),
  flashDurF: z.number().int().default(9),
  flashOp: z.number().default(0.9),

  flashR: z.number().default(210),
  ricochetN: z.number().int().default(16),
  ricochetSpread: z.number().default(150),

  rotulo: z.string().default(""),
  rotuloCorpo: z.number().default(ROTULO.corpo),

  fadeEntradaF: z.number().int().default(0),
  opEntrada: z.number().default(1),
  fadeSaidaF: z.number().int().default(0),

  corCorpo: z.string().default(KIN.gold),
  corVao: z.string().default(KIN.red),
  corLeitura: z.string().default(KIN.cyan),
});

export const buracoNoChassiDefaults = buracoNoChassiSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

export const MotionBuracoNoChassi: React.FC<z.infer<typeof buracoNoChassiSchema>> = ({
  durF, fase, transparent,
  poseX, poseY, poseEscala, poseDeX, poseDeY, poseDeEscala, entradaF, sw,
  placaX, placaY, placaW, placaH, placaR, aberturaF, fechaF,
  impactFrame, rupturaF, fEscurece, escureceF, acesoFim, acesoBase, sinalPeriodo,
  fDesenho, desenhoF, fVizinhas, vizinhaF, vizinhaStagger, fioF, fCodigo, densidadeF,
  encaixeF, fPulsoVao,
  shake, pulse, flashDurF, flashOp, flashR, ricochetN, ricochetSpread,
  rotulo, rotuloCorpo,
  fadeEntradaF, opEntrada, fadeSaidaF, corCorpo, corVao, corLeitura,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cheia = fase === 1;

  const fadeIn = fadeEntradaF > 0 ? ip(frame, [0, fadeEntradaF], [opEntrada, 1]) : 1;
  const fadeOut = fadeSaidaF > 0 ? ip(frame, [durF - fadeSaidaF, durF - 1], [1, 0]) : 1;
  const fade = Math.min(fadeIn, fadeOut);

  const succ = usePoseSuccao({
    frame,
    inicioF: 0,
    frames: Math.max(1, entradaF),
    de: { x: poseDeX, y: poseDeY, escala: poseDeEscala },
    para: { x: poseX, y: poseY, escala: poseEscala },
  });
  const pose = cheia ? succ : { x: poseX, y: poseY, escala: poseEscala };
  const blur = cheia ? succ.blur : 0;
  const tx = (x: number) => x * pose.escala + pose.x;
  const ty = (y: number) => y * pose.escala + pose.y;

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });

  const rompeu = cheia ? frame >= impactFrame : true;

  const ruptura = cheia ? c01(ip(frame, [impactFrame - 1, impactFrame + rupturaF], [0, 1])) : 1;
  const aceso = cheia ? ip(frame, [fEscurece - escureceF, fEscurece], [acesoBase, acesoFim]) : acesoBase;

  const desenho = cheia ? 0 : c01(ip(frame, [fDesenho, fDesenho + desenhoF], [0, 1], OUT));
  const densidade = cheia ? 0 : c01(ip(frame, [fCodigo, fCodigo + densidadeF], [0, 1], OUT));
  const encaixe = cheia ? 0 : c01(ip(frame, [impactFrame - encaixeF, impactFrame], [0, 1]));
  const vizA = cheia ? 0 : c01(ip(frame, [fVizinhas, fVizinhas + vizinhaF], [0, 1], SUCK));
  const vizB = cheia
    ? 0
    : c01(ip(frame, [fVizinhas + vizinhaStagger, fVizinhas + vizinhaStagger + vizinhaF], [0, 1], SUCK));
  const fio = cheia ? 0 : c01(ip(frame, [fVizinhas, fVizinhas + fioF], [0, 1], OUT));
  const pulsoVao = cheia ? 0 : ip(frame, [fPulsoVao - 6, fPulsoVao, fPulsoVao + 12], [0, 1, 0]);
  const rotOp = cheia ? 0 : c01(ip(frame, [fCodigo - 6, fCodigo], [0, 1]));

  const abre = aberturaF > 0 ? c01(ip(frame, [0, aberturaF], [0, 1], SUCK)) : 1;
  const fecha = fechaF > 0 ? c01(ip(frame, [durF - fechaF, durF - 1], [1, 0], SUCK)) : 1;
  const abertura = Math.min(abre, fecha);

  const v1 = baiaCentro(1);
  const v3 = baiaCentro(3);
  const vao = baiaCentro(BAIA_MEIO);
  const bMeio = baiaRect(BAIA_MEIO);
  const rot = rotuloAncora(BAIA_MEIO, true);

  const conteudo = (
    <g transform={transf(pose)} style={blur > 0.05 ? { filter: `blur(${blur}px)` } : undefined}>
      <Chassi
        corpo={1}
        barramento={1}
        trilho={1}
        baias={[1, 1, 1, 1, 1]}
        miolo={1}
        sinal={cheia ? (frame % sinalPeriodo) / sinalPeriodo : null}
        rompida={rompeu ? BAIA_MEIO : null}
        aceso={aceso}
        cor={corCorpo}
        sw={sw}
      />

      {vizA > 0.01 ? <Baia i={1} nivel={1} aceso={1} cor={corCorpo} sw={sw} opacity={vizA} /> : null}
      {vizB > 0.01 ? <Baia i={3} nivel={1} aceso={1} cor={corCorpo} sw={sw} opacity={vizB} /> : null}

      {rompeu ? (
        <g opacity={1}>
          <Buraco i={BAIA_MEIO} ruptura={ruptura} vivo cor={corVao} sw={sw} />
          {pulsoVao > 0.01 ? (
            <path
              d={`M ${bMeio.x - 2} ${bMeio.y - 2} h ${bMeio.w + 4} v ${bMeio.h + 4} h ${-(bMeio.w + 4)} Z`}
              fill="none"
              stroke={corCorpo}
              strokeOpacity={0.75 * pulsoVao}
              strokeWidth={sw * 1.3}
              filter="url(#kel-glow)"
            />
          ) : null}
        </g>
      ) : null}

      {fio > 0.01 ? (
        <>
          <line
            x1={v1.x}
            y1={v1.y}
            x2={v1.x + (v3.x - v1.x) * fio}
            y2={v1.y}
            stroke={corLeitura}
            strokeOpacity={0.2}
            strokeWidth={sw * 2.4}
            strokeLinecap="round"
          />
          <line
            x1={v1.x}
            y1={v1.y}
            x2={v1.x + (v3.x - v1.x) * fio}
            y2={v1.y}
            stroke={corLeitura}
            strokeOpacity={0.95}
            strokeWidth={sw * 0.62}
            strokeLinecap="round"
          />
          <Pulso
            x={v1.x + (v3.x - v1.x) * fio}
            y={v1.y}
            de={{ x: v1.x + (v3.x - v1.x) * c01(ip(frame - 1, [fVizinhas, fVizinhas + fioF], [0, 1], OUT)), y: v1.y }}
            r={sw * 1.1}
            cor={corLeitura}
          />
        </>
      ) : null}

      {!cheia && desenho > 0.005 ? (
        <PecaNova
          i={BAIA_MEIO}
          desenho={desenho}
          densidade={densidade}
          encaixe={encaixe}
          cor={corCorpo}
          sw={sw * 0.85}
          id="b710-peca"
        />
      ) : null}
    </g>
  );

  const desenhoESvg = (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <KitDefs />
      <defs>
        <radialGradient id="b710-flash">
          <stop offset="0%" stopColor={corVao} stopOpacity={0.9} />
          <stop offset="55%" stopColor={corCorpo} stopOpacity={0.24} />
          <stop offset="100%" stopColor={corCorpo} stopOpacity={0} />
        </radialGradient>
        <clipPath id="b710-placa">
          <rect x={placaX} y={placaY} width={placaW * abertura} height={placaH} rx={placaR} />
        </clipPath>
      </defs>

      <g clipPath={cheia ? undefined : "url(#b710-placa)"} opacity={fade}>
        <g
          transform={`translate(${cheia ? 960 : placaX + placaW / 2} ${cheia ? 540 : placaY + placaH / 2}) scale(${1 + imp.pulse * (cheia ? 1 : 0.32)}) translate(${-(cheia ? 960 : placaX + placaW / 2)} ${-(cheia ? 540 : placaY + placaH / 2)})`}
        >
          {conteudo}

          {!cheia && rotulo && rotOp > 0.01 ? (
            <>
              <line
                x1={tx(rot.x)}
                y1={ty(rot.y) - 4}
                x2={tx(rot.x)}
                y2={ty(rot.y) - 4 - 36 * rotOp}
                stroke={corCorpo}
                strokeOpacity={0.7 * rotOp}
                strokeWidth={2}
                strokeLinecap="round"
              />
              <text
                x={tx(rot.x)}
                y={ty(rot.y) + rotuloCorpo}
                textAnchor="middle"
                fill={KIN.paper}
                fillOpacity={0.93 * rotOp}
                style={{ font: `800 ${rotuloCorpo}px Inter, system-ui, sans-serif`, letterSpacing: 1 }}
              >
                {rotulo}
              </text>
            </>
          ) : null}
        </g>

        {!cheia && imp.flash > 0.004 ? (
          <ellipse
            cx={tx(vao.x)}
            cy={ty(vao.y)}
            rx={flashR}
            ry={flashR * 0.8}
            fill="url(#b710-flash)"
            opacity={imp.flash * flashOp}
          />
        ) : null}
      </g>
    </svg>
  );

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {cheia ? (
        <AbsoluteFill
          style={{ background: `radial-gradient(56% 52% at 50% 50%, ${corCorpo}12, transparent 74%)` }}
        />
      ) : null}

      <AbsoluteFill style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
        {!cheia ? (
          <>
            <PlacaSO x={placaX} y={placaY} w={placaW} h={placaH} raio={placaR} op={fade} abertura={abertura} />
            <div
              style={{
                position: "absolute",
                left: placaX,
                top: placaY,
                width: placaW,
                height: placaH,
                borderRadius: placaR,
                overflow: "hidden",
                pointerEvents: "none",
                opacity: fade,
              }}
            >
              <div style={{ position: "absolute", left: tx(vao.x) - placaX, top: ty(vao.y) - placaY, width: 0, height: 0 }}>
                <Ricochet
                  frame={frame}
                  fps={fps}
                  impactFrame={impactFrame}
                  colors={[corCorpo, corLeitura]}
                  count={ricochetN}
                  spread={ricochetSpread}
                />
              </div>
            </div>
          </>
        ) : null}

        {desenhoESvg}

        {cheia ? (
          <div style={{ position: "absolute", left: tx(vao.x), top: ty(vao.y), width: 0, height: 0 }}>
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={impactFrame}
              colors={[corVao, corCorpo]}
              count={ricochetN}
              spread={ricochetSpread}
            />
          </div>
        ) : null}
      </AbsoluteFill>

      {cheia && imp.flash > 0.004 ? (
        <Flash opacity={imp.flash * flashOp} color={corVao} at="50% 78%" />
      ) : null}
    </AbsoluteFill>
  );
};
