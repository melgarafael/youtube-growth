import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";
import { DONO, nasce, NoIa, pontoNaLane } from "./avatarHumanoXIa";

const Z = { x: 1380, y: 20, w: 520, h: 195 } as const;

const EIXO_Y = 150;

const BOLHAS = [
  { x: 1460, y: 118, w: 62, h: 36, dono: "fumaca" as const, acima: true },
  { x: 1548, y: 186, w: 62, h: 36, dono: "fumaca" as const, acima: false },
  { x: 1640, y: 118, w: 62, h: 36, dono: "humano" as const, acima: true },
];
const LINHA = { x1: BOLHAS[0].x, y1: EIXO_Y, x2: BOLHAS[2].x, y2: EIXO_Y };

const GARFO = {
  pe: { x: 1671, y: 118 },
  no: { x: 1706, y: 106 },
  cima: { x: 1748, y: 60 },
  baixo: { x: 1748, y: 140 },
};

const PLUG = 28;
const PLUG_CIMA = { x: 1762, y: 60 };
const PLUG_BAIXO = { x: 1762, y: 140 };

const NO = { x: 1840, y: 60, r: 17 };
const MAO = { x: 1840, y: 140, tam: 40 };

const MAO_ENTRA = { x: 1856, y: 200 };

const seg = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  `M ${a.x} ${a.y} L ${b.x} ${b.y}`;

const ROTA = [
  { x: NO.x - NO.r, y: NO.y },
  { x: PLUG_CIMA.x + PLUG / 2, y: PLUG_CIMA.y },
  { x: PLUG_CIMA.x - PLUG / 2, y: PLUG_CIMA.y },
  GARFO.cima,
  GARFO.no,
  GARFO.pe,
  { x: BOLHAS[2].x, y: BOLHAS[2].y },
];
const ROTA_LEN = ROTA.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - ROTA[i].x, p.y - ROTA[i].y), 0);

const naRota = (u: number) => {
  let d = Math.max(0, Math.min(1, u)) * ROTA_LEN;
  for (let i = 1; i < ROTA.length; i++) {
    const l = Math.hypot(ROTA[i].x - ROTA[i - 1].x, ROTA[i].y - ROTA[i - 1].y);
    if (d <= l || i === ROTA.length - 1) return pontoNaLane({ x1: ROTA[i - 1].x, y1: ROTA[i - 1].y, x2: ROTA[i].x, y2: ROTA[i].y }, l === 0 ? 0 : d / l);
    d -= l;
  }
  return ROTA[ROTA.length - 1];
};

export const aConversaTemDuasMaosSchema = z.object({
  durF: z.number().int().default(108),

  impactFrame: z.number().int().default(25),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(Z.x),
  zonaY: z.number().default(Z.y),

  linhaF: z.number().int().default(2),
  garfoF: z.number().int().default(9),
  maoF: z.number().int().default(12),
  viagemF: z.number().int().default(40),
  respiroF: z.number().int().default(54),
  fadeOutF: z.number().int().default(8),
  staggerF: z.number().int().default(3),
  scrimOp: z.number().default(0.8),
  sw: z.number().default(7),
  corHumano: z.string().default(DONO.humano),
  corIa: z.string().default(DONO.ia),
  corFumaca: z.string().default(KIN.paper),

  maoOpSolta: z.number().default(0.45),
  shakePx: z.number().default(4),
  respiroHz: z.number().default(0.6),
});
export type AConversaTemDuasMaosProps = z.infer<typeof aConversaTemDuasMaosSchema>;
export const aConversaTemDuasMaosDefaults: AConversaTemDuasMaosProps =
  aConversaTemDuasMaosSchema.parse({});

export const calculateMetadata = ({ props }: { props: AConversaTemDuasMaosProps }) => ({
  durationInFrames: Math.max(1, Math.round(props.durF ?? 108)),
});

const Bolhao: React.FC<{
  b: (typeof BOLHAS)[number];
  cor: string;
  sw: number;
  t: number;
  op: number;
  fill: number;
}> = ({ b, cor, sw, t, op, fill }) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const esc = interpolate(t, [0, 0.62, 1], [0.62, 1.06, 1], { ...clamp, easing: SNAP });
  const hw = b.w / 2;
  const hh = b.h / 2;
  const r = 10;
  const sinal = b.acima ? 1 : -1;

  const alc = Math.abs(EIXO_Y - b.y) - hh;
  const rab = `M ${-7} ${sinal * hh} L ${1} ${sinal * (hh + alc)} L ${9} ${sinal * hh}`;
  return (
    <g opacity={op * Math.min(1, t * 1.8)} transform={`translate(${b.x} ${b.y}) scale(${esc})`}>
      {fill > 0.004 && (
        <rect x={-hw} y={-hh} width={b.w} height={b.h} rx={r} fill={cor} fillOpacity={fill} />
      )}
      <g fill="none" stroke={cor} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round">
        <rect x={-hw} y={-hh} width={b.w} height={b.h} rx={r} />
        <path d={rab} />
      </g>
    </g>
  );
};

const MAO_DEDOS: [number, number][] = [
  [-8.5, -15],
  [0.5, -21],
  [9.5, -19],
  [18, -12],
];
const MAO_D = `M -14 -1 L -14 6 L -24 -3` + MAO_DEDOS.map(([x, y]) => ` M ${x} 0 L ${x} ${y}`).join("");
const Mao: React.FC<{ cor: string; sw: number; t: number; op: number }> = ({ cor, sw, t, op }) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const esc = interpolate(t, [0, 0.62, 1], [0.6, 1.06, 1], { ...clamp, easing: SNAP });
  return (
    <g opacity={op * Math.min(1, t * 1.8)} transform={`translate(-1 2) scale(${esc})`}>
      <rect x={-14} y={-2} width={34} height={22} rx={9} fill={cor} fillOpacity={0.36} />
      <g fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <rect x={-14} y={-2} width={34} height={22} rx={9} />
        <path d={MAO_D} />
      </g>
    </g>
  );
};

export const MotionAConversaTemDuasMaos: React.FC<AConversaTemDuasMaosProps> = ({
  durF,
  impactFrame,
  zonaX,
  zonaY,
  linhaF,
  garfoF,
  maoF,
  viagemF,
  respiroF,
  fadeOutF,
  staggerF,
  scrimOp,
  sw,
  corHumano,
  corIa,
  corFumaca,
  maoOpSolta,
  shakePx,
  respiroHz,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(f, fps, impactFrame, { shake: shakePx, pulse: 0.18 });

  const fade = interpolate(f, [durF - fadeOutF, durF - 1], [1, 0], clamp);

  const tLinha = nasce(f, linhaF, 10);
  const tB = [0, 1, 2].map((i) => nasce(f, linhaF + i * staggerF, 7));
  const tGarfo = nasce(f, garfoF, 5);
  const tPlug = [nasce(f, garfoF + 2, 4), nasce(f, garfoF + 3, 4)];
  const tMao = nasce(f, maoF, 8);
  const tNo = nasce(f, impactFrame - 7, 7);

  const uMao = interpolate(tMao, [0, 1], [0, 1], { ...clamp, easing: SUCK });
  const maoX = interpolate(uMao, [0, 1], [MAO_ENTRA.x, MAO.x], clamp);
  const maoY = interpolate(uMao, [0, 1], [MAO_ENTRA.y, MAO.y], clamp);

  const uNo = interpolate(tNo, [0, 1], [0, 1], { ...clamp, easing: SUCK });
  const noX0 = interpolate(uNo, [0, 1], [1862, NO.x], clamp);
  const noY0 = interpolate(uNo, [0, 1], [40, NO.y], clamp);

  const dr = f - impactFrame;
  const ric = dr >= 0 ? Math.sin((dr * Math.PI) / 4.5) * 11 * Math.exp(-dr / 7) : 0;
  const noX = noX0 + (tNo >= 1 ? ric : 0);
  const noY = noY0;

  const uViagem = interpolate(f, [viagemF, viagemF + 12], [0, 1], { ...clamp, easing: SUCK });
  const viajando = f >= viagemF && f <= viagemF + 13;
  const pViagem = naRota(uViagem);
  const pisca = interpolate(f, [viagemF + 11, viagemF + 13, viagemF + 20], [0, 1, 0], clamp);

  const solta = interpolate(f, [viagemF + 8, viagemF + 18], [1, maoOpSolta], clamp);
  const pontilha = interpolate(f, [viagemF + 8, viagemF + 18], [0, 1], clamp);

  const ph = f >= respiroF ? ((f - respiroF) / fps) * respiroHz : 0;
  const respNo = ph;
  const respMao = ph + 0.5;
  const escMao = 1 + (f >= respiroF ? 0.035 * Math.sin(respMao * Math.PI * 2) : 0);
  const opMao = Math.min(1, solta * (1 + (f >= respiroF ? 0.26 * Math.sin(respMao * Math.PI * 2) : 0)));

  const bracoT =
    tNo < 1 ? tNo * 0.45 : 0.55 + 0.4 * (0.5 + 0.5 * Math.sin(((f - impactFrame) / fps) * Math.PI * 2 * 1.2));

  if (f < linhaF) return <AbsoluteFill style={{ backgroundColor: "transparent" }} />;

  const dx = zonaX - Z.x;
  const dy = zonaY - Z.y;

  const fimLinha = pontoNaLane(LINHA, interpolate(tLinha, [0, 1], [0.02, 1], { ...clamp, easing: SUCK }));
  const dLinha = `M ${LINHA.x1} ${LINHA.y1} L ${fimLinha.x.toFixed(2)} ${fimLinha.y.toFixed(2)}`;
  const gPe = pontoNaLane(
    { x1: GARFO.pe.x, y1: GARFO.pe.y, x2: GARFO.no.x, y2: GARFO.no.y },
    Math.min(1, tGarfo * 2.4),
  );
  const dHaste = `M ${GARFO.pe.x} ${GARFO.pe.y} L ${gPe.x.toFixed(2)} ${gPe.y.toFixed(2)}`;
  const ramo = (p: { x: number; y: number }) => {
    const t = interpolate(tGarfo, [0.4, 1], [0, 1], { ...clamp, easing: SUCK });
    const e = pontoNaLane({ x1: GARFO.no.x, y1: GARFO.no.y, x2: p.x, y2: p.y }, t);
    return t <= 0.01 ? "" : `M ${GARFO.no.x} ${GARFO.no.y} L ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
  };
  const dRamoCima = ramo(GARFO.cima);
  const dRamoBaixo = ramo(GARFO.baixo);
  const dLeadCima = tNo > 0.02 ? seg({ x: PLUG_CIMA.x + PLUG / 2, y: PLUG_CIMA.y }, { x: noX - NO.r - 2, y: noY }) : "";
  const dLeadBaixo = tMao > 0.55 ? seg({ x: PLUG_BAIXO.x + PLUG / 2, y: PLUG_BAIXO.y }, { x: MAO.x - 20, y: MAO.y }) : "";

  const plugRect = (p: { x: number; y: number }, t: number) =>
    t <= 0.02 ? null : (
      <rect
        x={p.x - PLUG / 2}
        y={p.y - PLUG / 2}
        width={PLUG}
        height={PLUG}
        rx={5}
        transform={`rotate(${interpolate(t, [0, 1], [-22, 0], { ...clamp, easing: SNAP })} ${p.x} ${p.y}) scale(1)`}
      />
    );

  const cw = sw + 4;
  const swMao = Math.max(4, sw - 2);
  const nasceOp = (t: number) => Math.min(1, t * 1.8);
  const casing = (
    <g stroke="#05070B" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={cw}>
      {tLinha > 0.02 && <path d={dLinha} opacity={nasceOp(tLinha)} />}
      {BOLHAS.map((b, i) =>
        tB[i] <= 0.02 ? null : (
          <g
            key={i}
            opacity={nasceOp(tB[i])}
            transform={`translate(${b.x} ${b.y}) scale(${interpolate(tB[i], [0, 0.62, 1], [0.62, 1.06, 1], { ...clamp, easing: SNAP })})`}
          >
            <rect x={-b.w / 2} y={-b.h / 2} width={b.w} height={b.h} rx={10} />
            <path d={`M -7 ${(b.acima ? 1 : -1) * (b.h / 2)} L 1 ${(b.acima ? 1 : -1) * (Math.abs(EIXO_Y - b.y))} L 9 ${(b.acima ? 1 : -1) * (b.h / 2)}`} />
          </g>
        ),
      )}
      {tGarfo > 0.02 && (
        <g opacity={nasceOp(tGarfo)}>
          <path d={dHaste} />
          {dRamoCima && <path d={dRamoCima} />}
          {dRamoBaixo && <path d={dRamoBaixo} />}
        </g>
      )}
      <g opacity={nasceOp(tPlug[0])}>{plugRect(PLUG_CIMA, tPlug[0])}</g>
      <g opacity={nasceOp(tPlug[1])}>{plugRect(PLUG_BAIXO, tPlug[1])}</g>
      {dLeadCima && <path d={dLeadCima} opacity={nasceOp(tNo)} />}
      {dLeadBaixo && <path d={dLeadBaixo} opacity={nasceOp(tMao)} />}
      {tNo > 0.02 && (
        <circle cx={noX} cy={noY} r={NO.r * Math.min(1, tNo * 1.4)} opacity={nasceOp(tNo)} />
      )}
      {tMao > 0.02 && (
        <g opacity={nasceOp(tMao)} transform={`translate(${maoX} ${maoY}) scale(${escMao})`}>
          <g transform="translate(-1 2)">
            <rect x={-14} y={-2} width={34} height={22} rx={9} />
            <path d={MAO_D} />
          </g>
        </g>
      )}
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="dmCasingA" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation={2.2} />
          </filter>
          <filter id="dmGlow" x="-90%" y="-90%" width="280%" height="280%">
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="dmFlash">
            <stop offset="0%" stopColor={corIa} stopOpacity={0.95} />
            <stop offset="55%" stopColor={corIa} stopOpacity={0.25} />
            <stop offset="100%" stopColor={corIa} stopOpacity={0} />
          </radialGradient>
          <clipPath id="dmZona">
            <rect x={zonaX} y={zonaY} width={Z.w} height={Z.h} />
          </clipPath>
        </defs>

        <g clipPath="url(#dmZona)">
        <g transform={`translate(${dx + shakeX} ${dy + shakeY})`}>
          <g opacity={scrimOp * fade} filter="url(#dmCasingA)">{casing}</g>

          <g opacity={fade}>
            {tLinha > 0.02 && <path d={dLinha} fill="none" stroke={corFumaca} strokeWidth={sw} strokeLinecap="round" />}

            {BOLHAS.map((b, i) => (
              <Bolhao
                key={i}
                b={b}
                cor={b.dono === "humano" ? corHumano : corFumaca}
                sw={sw}
                t={tB[i]}
                op={1}
                fill={b.dono === "humano" ? 0.36 + pisca * 0.22 : 0.42}
              />
            ))}
            {pisca > 0.01 && (
              <rect
                x={BOLHAS[2].x - BOLHAS[2].w / 2 - 7 - pisca * 9}
                y={BOLHAS[2].y - BOLHAS[2].h / 2 - 7 - pisca * 9}
                width={BOLHAS[2].w + 14 + pisca * 18}
                height={BOLHAS[2].h + 14 + pisca * 18}
                rx={16}
                fill="none"
                stroke={corIa}
                strokeWidth={4}
                opacity={pisca * 0.95}
                filter="url(#dmGlow)"
              />
            )}

            <g fill="none" stroke={corFumaca} strokeWidth={sw} strokeLinecap="round" opacity={tGarfo > 0.02 ? 1 : 0}>
              <path d={dHaste} />
              {dRamoCima && <path d={dRamoCima} />}
              {dRamoBaixo && <path d={dRamoBaixo} />}
            </g>

            <g fill="none" strokeWidth={sw} strokeLinejoin="round">
              <g stroke={tNo > 0.85 ? corIa : corFumaca} fill={tNo > 0.85 ? corIa : "none"} fillOpacity={0.34}>
                {plugRect(PLUG_CIMA, tPlug[0])}
              </g>
              <g
                stroke={tMao > 0.9 ? corHumano : corFumaca}
                fill={tMao > 0.9 ? corHumano : "none"}
                fillOpacity={0.34}
              >
                {plugRect(PLUG_BAIXO, tPlug[1])}
              </g>
            </g>

            {dLeadCima && (
              <path d={dLeadCima} fill="none" stroke={corIa} strokeWidth={sw} strokeLinecap="round" />
            )}
            {dLeadBaixo && (
              <path
                d={dLeadBaixo}
                fill="none"
                stroke={corHumano}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeDasharray={pontilha > 0.05 ? "5 6" : undefined}
                opacity={interpolate(pontilha, [0, 1], [1, 0.7], clamp)}
              />
            )}

            {tMao > 0.02 && tMao < 1 && (
              <>
                {[0.16, 0.32].map((k, i) => (
                  <g
                    key={i}
                    transform={`translate(${interpolate(uMao - k, [0, 1], [MAO_ENTRA.x, MAO.x], clamp)} ${interpolate(uMao - k, [0, 1], [MAO_ENTRA.y, MAO.y], clamp)})`}
                  >
                    <Mao cor={corHumano} sw={swMao} t={Math.max(0.05, tMao - k)} op={0.3 - i * 0.12} />
                  </g>
                ))}
              </>
            )}
            <g transform={`translate(${maoX} ${maoY}) scale(${escMao})`}>
              <Mao cor={corHumano} sw={swMao} t={tMao} op={opMao} />
            </g>

            <NoIa
              x={noX}
              y={noY}
              r={NO.r}
              estado="acesa"
              t={tNo}
              bracos={3}
              bracoT={bracoT}
              pulso={pulse}
              respiro={respNo}
              arco={Math.PI * 1.1}
              off={-Math.PI * 0.55}
              filtro="url(#dmGlow)"
            />
            {tNo > 0.05 && (
              <circle cx={noX} cy={noY} r={NO.r * 0.86} fill={corIa} opacity={0.3 * Math.min(1, tNo * 1.6)} />
            )}
            {(flash > 0.01 || f === impactFrame) && (
              <circle
                cx={noX}
                cy={noY}
                r={f === impactFrame ? 46 : 40}
                fill="url(#dmFlash)"
                opacity={f === impactFrame ? 1 : flash * 1.7}
              />
            )}

            {viajando && (
              <g opacity={interpolate(f, [viagemF, viagemF + 2, viagemF + 11, viagemF + 13], [0, 1, 1, 0], clamp)}>
                <circle cx={pViagem.x} cy={pViagem.y} r={13} fill={corIa} opacity={0.22} />
                <circle cx={pViagem.x} cy={pViagem.y} r={5.5} fill={corIa} />
              </g>
            )}
          </g>
        </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export default MotionAConversaTemDuasMaos;
