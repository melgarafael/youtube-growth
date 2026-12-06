import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { Pulso } from "./kitEnxameLoja";
import {
  BAIA_MEIO,
  Baia,
  Buraco,
  Chassi,
  Feixe,
  KitDefs,
  PecaNova,
  PlacaSO,
  VARREDURA,
  baiaCentro,
  baiaRect,
  poseChassi,
  swDaPose,
  transf,
} from "./chassiDoSistema";

export const POSE_P2_PRODUTOS = poseChassi(1100, 660, 1.22);

export const PLACA_P2_PRODUTOS = { x: 884, y: 498, w: 432, h: 336 } as const;

export const p2PecaEncaixaSchema = z.object({
  durF: z.number().int().default(279),
  transparent: z.boolean().default(true),

  poseX: z.number().default(POSE_P2_PRODUTOS.x),
  poseY: z.number().default(POSE_P2_PRODUTOS.y),
  poseEscala: z.number().default(POSE_P2_PRODUTOS.escala),

  sw: z.number().default(swDaPose(POSE_P2_PRODUTOS)),

  placaX: z.number().default(PLACA_P2_PRODUTOS.x),
  placaY: z.number().default(PLACA_P2_PRODUTOS.y),
  placaW: z.number().default(PLACA_P2_PRODUTOS.w),
  placaH: z.number().default(PLACA_P2_PRODUTOS.h),
  placaR: z.number().default(18),
  aberturaF: z.number().int().default(9),
  fechaF: z.number().int().default(12),

  acesoBase: z.number().default(0.5),

  acesoFim: z.number().default(0.84),
  acesoF: z.number().int().default(10),

  fPulsoVao: z.number().int().default(12),

  fDesenho: z.number().int().default(59),
  desenhoF: z.number().int().default(28),
  fDensidade: z.number().int().default(74),
  densidadeF: z.number().int().default(28),

  fFeixe: z.number().int().default(132),
  feixeF: z.number().int().default(26),
  feixeHoldF: z.number().int().default(20),
  feixeSaiF: z.number().int().default(12),

  feixeParada: z.number().default(baiaRect(BAIA_MEIO).x - 5),

  fVizinhas: z.number().int().default(219),
  vizinhaF: z.number().int().default(14),
  vizinhaStagger: z.number().int().default(4),
  fioF: z.number().int().default(13),

  impactFrame: z.number().int().default(232),
  encaixeF: z.number().int().default(13),
  fechaVaoF: z.number().int().default(11),

  shake: z.number().default(4.2),
  pulse: z.number().default(0.1),
  flashDurF: z.number().int().default(5),
  flashOp: z.number().default(0.85),
  flashR: z.number().default(190),
  ricochetN: z.number().int().default(14),
  ricochetSpread: z.number().default(70),

  sinalPeriodo: z.number().int().default(90),

  fadeEntradaF: z.number().int().default(6),
  fadeSaidaF: z.number().int().default(12),

  corCorpo: z.string().default(KIN.gold),
  corVao: z.string().default(KIN.red),
  corLeitura: z.string().default(KIN.cyan),
});

export const p2PecaEncaixaDefaults = p2PecaEncaixaSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

export const MotionP2PecaEncaixa: React.FC<z.infer<typeof p2PecaEncaixaSchema>> = ({
  durF, transparent,
  poseX, poseY, poseEscala, sw,
  placaX, placaY, placaW, placaH, placaR, aberturaF, fechaF,
  acesoBase, acesoFim, acesoF, fPulsoVao,
  fDesenho, desenhoF, fDensidade, densidadeF,
  fFeixe, feixeF, feixeHoldF, feixeSaiF, feixeParada,
  fVizinhas, vizinhaF, vizinhaStagger, fioF,
  impactFrame, encaixeF, fechaVaoF,
  shake, pulse, flashDurF, flashOp, flashR, ricochetN, ricochetSpread,
  sinalPeriodo, fadeEntradaF, fadeSaidaF, corCorpo, corVao, corLeitura,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = fadeEntradaF > 0 ? ip(frame, [0, fadeEntradaF], [0, 1]) : 1;
  const fadeOut = fadeSaidaF > 0 ? ip(frame, [durF - fadeSaidaF, durF - 1], [1, 0]) : 1;
  const fade = Math.min(fadeIn, fadeOut);

  const pose = { x: poseX, y: poseY, escala: poseEscala };
  const tx = (x: number) => x * pose.escala + pose.x;
  const ty = (y: number) => y * pose.escala + pose.y;

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });

  const fechamento = c01(ip(frame, [impactFrame, impactFrame + fechaVaoF], [0, 1], OUT));
  const rompida = fechamento >= 0.999 ? null : BAIA_MEIO;
  const pulsoVao = ip(frame, [fPulsoVao - 6, fPulsoVao, fPulsoVao + 12], [0, 1, 0]);
  const aceso = ip(frame, [impactFrame - acesoF, impactFrame], [acesoBase, acesoFim]);

  const desenho = c01(ip(frame, [fDesenho, fDesenho + desenhoF], [0, 1], OUT));
  const densidade = c01(ip(frame, [fDensidade, fDensidade + densidadeF], [0, 1], OUT));
  const encaixe = c01(ip(frame, [impactFrame - encaixeF, impactFrame], [0, 1]));

  const feixeX = (f: number) =>
    VARREDURA.x0 + c01(ip(f, [fFeixe, fFeixe + feixeF], [0, 1], OUT)) * (feixeParada - VARREDURA.x0);
  const feixeOp =
    c01(ip(frame, [fFeixe, fFeixe + 3], [0, 1])) *
    c01(ip(frame, [fFeixe + feixeF + feixeHoldF, fFeixe + feixeF + feixeHoldF + feixeSaiF], [1, 0]));

  const vizA = c01(ip(frame, [fVizinhas, fVizinhas + vizinhaF], [0, 1], SUCK));
  const vizB = c01(
    ip(frame, [fVizinhas + vizinhaStagger, fVizinhas + vizinhaStagger + vizinhaF], [0, 1], SUCK),
  );
  const fioAt = (f: number) => c01(ip(f, [fVizinhas, fVizinhas + fioF], [0, 1], OUT));
  const fio = fioAt(frame);

  const abre = aberturaF > 0 ? c01(ip(frame, [0, aberturaF], [0, 1], SUCK)) : 1;
  const fecha = fechaF > 0 ? c01(ip(frame, [durF - fechaF, durF - 1], [1, 0], SUCK)) : 1;
  const abertura = Math.min(abre, fecha);

  const v1 = baiaCentro(1);
  const v3 = baiaCentro(3);
  const vao = baiaCentro(BAIA_MEIO);
  const bMeio = baiaRect(BAIA_MEIO);

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      <AbsoluteFill style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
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

        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <KitDefs />
          <defs>
            <radialGradient id="p2pe-flash">
              <stop offset="0%" stopColor={corCorpo} stopOpacity={0.92} />
              <stop offset="55%" stopColor={corCorpo} stopOpacity={0.24} />
              <stop offset="100%" stopColor={corCorpo} stopOpacity={0} />
            </radialGradient>
            <clipPath id="p2pe-placa">
              <rect x={placaX} y={placaY} width={placaW * abertura} height={placaH} rx={placaR} />
            </clipPath>
          </defs>

          <g clipPath="url(#p2pe-placa)" opacity={fade}>
            <g
              transform={`translate(${placaX + placaW / 2} ${placaY + placaH / 2}) scale(${1 + imp.pulse * 0.32}) translate(${-(placaX + placaW / 2)} ${-(placaY + placaH / 2)})`}
            >
              <g transform={transf(pose)}>
                <Chassi
                  corpo={1}
                  barramento={1}
                  trilho={1}
                  baias={[1, 1, 1, 1, 1]}
                  miolo={1}
                  sinal={frame >= impactFrame ? ((frame - impactFrame) % sinalPeriodo) / sinalPeriodo : null}
                  rompida={rompida}
                  aceso={aceso}
                  cor={corCorpo}
                  sw={sw}
                />

                {vizA > 0.01 ? <Baia i={1} nivel={1} aceso={1} cor={corCorpo} sw={sw} opacity={vizA} /> : null}
                {vizB > 0.01 ? <Baia i={3} nivel={1} aceso={1} cor={corCorpo} sw={sw} opacity={vizB} /> : null}

                {fechamento < 0.999 ? (
                  <g opacity={1 - fechamento}>
                    <Buraco i={BAIA_MEIO} ruptura={1} vivo cor={corVao} sw={sw} />
                    {pulsoVao > 0.01 ? (
                      <path
                        d={`M ${bMeio.x - 2} ${bMeio.y - 2} h ${bMeio.w + 4} v ${bMeio.h + 4} h ${-(bMeio.w + 4)} Z`}
                        fill="none"
                        stroke={corVao}
                        strokeOpacity={0.85 * pulsoVao}
                        strokeWidth={sw * 1.4}
                        filter="url(#kel-glow)"
                      />
                    ) : null}
                  </g>
                ) : null}

                {fechamento > 0.005 ? (
                  <Baia i={BAIA_MEIO} nivel={1} peca={0} aceso={1} cor={corCorpo} sw={sw} opacity={fechamento} />
                ) : null}

                {fio > 0.01 ? (
                  <>
                    <line
                      x1={v1.x} y1={v1.y} x2={v1.x + (v3.x - v1.x) * fio} y2={v1.y}
                      stroke={corLeitura} strokeOpacity={0.2} strokeWidth={sw * 2.4} strokeLinecap="round"
                    />
                    <line
                      x1={v1.x} y1={v1.y} x2={v1.x + (v3.x - v1.x) * fio} y2={v1.y}
                      stroke={corLeitura} strokeOpacity={0.95} strokeWidth={sw * 0.62} strokeLinecap="round"
                    />
                    <Pulso
                      x={v1.x + (v3.x - v1.x) * fio}
                      y={v1.y}
                      de={{ x: v1.x + (v3.x - v1.x) * fioAt(frame - 1), y: v1.y }}
                      r={sw * 1.1}
                      cor={corLeitura}
                    />
                  </>
                ) : null}

                {desenho > 0.005 ? (
                  <PecaNova
                    i={BAIA_MEIO}
                    desenho={desenho}
                    densidade={densidade}
                    encaixe={encaixe}
                    cor={corCorpo}
                    sw={sw * 0.85}
                    id="p2pe-peca"
                  />
                ) : null}

                {feixeOp > 0.01 ? (
                  <Feixe x={feixeX(frame)} de={feixeX(frame - 1)} cor={corLeitura} op={feixeOp} sw={sw * 0.9} />
                ) : null}
              </g>
            </g>

            {imp.flash > 0.004 ? (
              <ellipse
                cx={tx(vao.x)}
                cy={ty(vao.y)}
                rx={flashR}
                ry={flashR * 0.8}
                fill="url(#p2pe-flash)"
                opacity={imp.flash * flashOp}
              />
            ) : null}
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
