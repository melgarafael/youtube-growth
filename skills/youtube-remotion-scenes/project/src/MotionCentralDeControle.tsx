import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { useFade } from "./kitAgenda";
import { Painel, tresAtalhosUmaTelinhaDefaults as TEL } from "./MotionTresAtalhosUmaTelinha";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

const CAIXA_PADRAO: Caixa = [180, 390, 1340, 960];
const MAQUINA_PADRAO: Caixa = [996, 396, 1336, 948];

const ESCALA = 1.5;
const PW = TEL.painelW;
const PH = TEL.painelH;
const N = 4;

const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r} ` +
  `A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
  `V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;

export const centralDeControleSchema = z.object({
  durF: z.number().default(225),

  impactFrame: z.number().default(207),
  transparent: z.boolean().default(true),

  anchor: z.string().default("180,390,1340,960"),

  maquina: z.string().default("996,396,1336,948"),

  painelCx: z.number().default(665),
  painelCy: z.number().default(670),

  scrim: z.number().nullable().default(null),

  organGlifos: z.array(z.string()).default(["cilindrobanco", "nucleo", "chip", "documento"]),
  organW: z.number().default(308),
  organH: z.number().default(118),
  organGap: z.number().default(14),

  fConduite: z.number().default(12),
  staggerConduite: z.number().default(4),
  framesConduite: z.number().default(8),

  fMaquina: z.number().default(82),
  framesMaquina: z.number().default(16),

  fPulsoUm: z.number().default(115),

  fPulsoTres: z.number().default(142),

  fTrafego: z.number().default(160),
  staggerTrafego: z.number().default(9),
  framesPulso: z.number().default(16),
  raioElbow: z.number().default(14),
  espalhaSaida: z.number().default(45),

  xVertical: z.number().default(916),
  passoVertical: z.number().default(16),
  corMaquina: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corPainel: z.string().default(KIN.bg),
  corArestaPainel: z.string().default(KIN.cyan),
  corCursor: z.string().default(KIN.paper),
  hzCursor: z.number().default(1.5),
  shake: z.number().default(2.4),
  ricochetN: z.number().default(12),
  ricochetSpread: z.number().default(130),
  fadeSaidaF: z.number().default(10),
});
type Props = z.infer<typeof centralDeControleSchema>;
export const centralDeControleDefaults: Props = centralDeControleSchema.parse({});

export const MotionCentralDeControle: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const maq = parseCaixa(p.maquina, MAQUINA_PADRAO);
  const fade = useFade(p.durF, p.fadeSaidaF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: p.shake });

  const lx = (x: number) => x - caixa[0];
  const ly = (y: number) => y - caixa[1];

  const cxp = lx(p.painelCx);
  const cyp = ly(p.painelCy);
  const PX = cxp - PW / 2;
  const PY = cyp - PH / 2;
  const painelDir = cxp + (PW / 2) * ESCALA;

  const entra = interpolate(frame, [0, 8], [0.94, 1], { ...clamp, easing: SNAP });
  const escalaPainel = ESCALA * entra * (1 + pulse);
  const semiciclo = Math.max(1, Math.round(fps / (2 * p.hzCursor)));
  const cursorOp = frame % (2 * semiciclo) < semiciclo ? 1 : 0.35;

  const mx = lx(maq[0]);
  const my = ly(maq[1]);
  const mw = maq[2] - maq[0];
  const mh = maq[3] - maq[1];
  const organX = mx + (mw - p.organW) / 2;
  const alturaPilha = N * p.organH + (N - 1) * p.organGap;
  const organY = (i: number) => my + (mh - alturaPilha) / 2 + i * (p.organH + p.organGap);
  const organCy = (i: number) => organY(i) + p.organH / 2;

  const fBrota = (i: number) => p.fConduite + i * p.staggerConduite;
  const fChega = (i: number) => fBrota(i) + p.framesConduite;
  const tConduite = (i: number) =>
    interpolate(frame, [fBrota(i), fChega(i)], [0, 1], { ...clamp, easing: OUT });
  const nasceOrgao = (i: number) =>
    interpolate(frame, [fBrota(i) + 4, fBrota(i) + 14], [0, 1], { ...clamp, easing: OUT });

  const saidaY = (i: number) => cyp + (i - (N - 1) / 2) * ((2 * p.espalhaSaida) / (N - 1));
  const xv = (i: number) => lx(p.xVertical) + i * p.passoVertical;
  const caminho = (i: number) => {
    const y0 = saidaY(i);
    const y1 = organCy(i);
    const v = xv(i);
    const r = p.raioElbow;
    const d = y1 >= y0 ? 1 : -1;
    return (
      `M ${painelDir} ${y0} H ${v - r} Q ${v} ${y0} ${v} ${y0 + r * d} ` +
      `V ${y1 - r * d} Q ${v} ${y1} ${v + r} ${y1} H ${organX}`
    );
  };

  const pulsos: { i: number; f0: number }[] = [
    { i: 0, f0: p.fPulsoUm },
    { i: 1, f0: p.fPulsoTres },
    { i: 2, f0: p.fPulsoTres },
    { i: 3, f0: p.fPulsoTres },
    ...[0, 1, 2, 3].map((i) => ({ i, f0: p.fTrafego + i * p.staggerTrafego })),
  ];

  const brilho = Math.max(
    interpolate(frame, [p.impactFrame - 2, p.impactFrame, p.impactFrame + 9], [0, 1, 0], clamp),
    ...pulsos.map((q) => interpolate(frame, [q.f0 - 2, q.f0, q.f0 + 8], [0, 0.5, 0], clamp)),
  );

  const aceso = (i: number) => {
    const chegadas = [fChega(i), ...pulsos.filter((q) => q.i === i).map((q) => q.f0 + p.framesPulso)];
    const estalo = Math.max(
      ...chegadas.map((f) => interpolate(frame, [f - 2, f, f + 16], [0, 1, 0], clamp)),
    );
    const rampa =
      interpolate(frame, [p.impactFrame - 10, p.impactFrame], [0, 1], { ...clamp, easing: OUT }) *
      interpolate(frame, [p.impactFrame + 8, p.impactFrame + 20], [1, 0.55], clamp);
    return Math.min(1, Math.max(0.16 * nasceOrgao(i), estalo, rampa));
  };

  const tMaquina = interpolate(frame, [p.fMaquina, p.fMaquina + p.framesMaquina], [0, 1], {
    ...clamp,
    easing: OUT,
  });

  const quenteFinal = interpolate(frame, [p.impactFrame - 10, p.impactFrame], [0, 1], {
    ...clamp,
    easing: OUT,
  });

  const foco: [number, number, number, number] = [
    lx(p.painelCx) - (PW / 2) * ESCALA,
    ly(maq[1]),
    maq[2] - (p.painelCx - (PW / 2) * ESCALA),
    mh,
  ];
  const centroAbs = { x: p.painelCx, y: p.painelCy };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco
        caixa={caixa}
        foco={foco}
        intensity={p.scrim ?? 0}
        margem={[0, 0]}
        shakeX={shakeX}
        shakeY={shakeY}
      >
        <defs>
          <GlowDefs id="b511glow" std={3} />
          <radialGradient id="b511bloom" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor={p.corArestaPainel} stopOpacity={0.34} />
            <stop offset="55%" stopColor={p.corArestaPainel} stopOpacity={0.12} />
            <stop offset="100%" stopColor={p.corArestaPainel} stopOpacity={0} />
          </radialGradient>
        </defs>

        {tMaquina > 0 && (
          <path
            d={rrect(mx, my, mw, mh, 18)}
            pathLength={1}
            fill="none"
            stroke={p.corMaquina}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={1}
            strokeDashoffset={1 - tMaquina}
            opacity={fade * 0.78}
          />
        )}

        {[0, 1, 2, 3].map((i) => {
          const t = tConduite(i);
          if (t <= 0) return null;
          return (
            <path
              key={`c${i}`}
              d={caminho(i)}
              pathLength={1}
              fill="none"
              stroke={p.corMaquina}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={1}
              strokeDashoffset={1 - t}
              opacity={fade * (0.5 + 0.34 * quenteFinal)}
            />
          );
        })}

        {[0, 1, 2, 3].map((i) => {
          const nv = nasceOrgao(i);
          if (nv <= 0) return null;
          const a = aceso(i);
          const ox = organX;
          const oy = organY(i);
          const ccx = ox + p.organW / 2;
          const ccy = organCy(i);
          const s = interpolate(nv, [0, 1], [0.62, 1], clamp);
          const via = (dy: number, k: number) => (
            <circle
              key={`v${k}`}
              cx={ox + 270}
              cy={ccy + dy}
              r={4.5}
              fill={p.corPulso}
              opacity={0.28 + 0.72 * a}
            />
          );
          return (
            <g
              key={`o${i}`}
              opacity={fade * nv}
              transform={`translate(${ccx} ${ccy}) scale(${s}) translate(${-ccx} ${-ccy})`}
            >
              {a > 0.02 && (
                <rect
                  x={ox + 3}
                  y={oy + 3}
                  width={p.organW - 6}
                  height={p.organH - 6}
                  rx={9}
                  fill={p.corPulso}
                  opacity={0.14 * a}
                />
              )}
              <rect
                x={ox}
                y={oy}
                width={p.organW}
                height={p.organH}
                rx={10}
                fill="none"
                stroke={p.corMaquina}
                strokeWidth={2.4}
                opacity={0.55 + 0.45 * a}
              />
              <path
                d={
                  `M ${ox} ${ccy} H ${ox + 34} M ${ox + 126} ${ccy} H ${ox + 206} ` +
                  `M ${ox + 206} ${ccy - 26} V ${ccy + 26} ` +
                  `M ${ox + 206} ${ccy - 26} H ${ox + 264} M ${ox + 206} ${ccy} H ${ox + 264} ` +
                  `M ${ox + 206} ${ccy + 26} H ${ox + 264}`
                }
                fill="none"
                stroke={p.corMaquina}
                strokeWidth={2.2}
                strokeLinecap="round"
                opacity={0.42 + 0.58 * a}
              />
              {[-26, 0, 26].map((dy, k) => via(dy, k))}
              <Glifo
                nome={p.organGlifos[i] ?? ""}
                cor={p.corMaquina}
                tam={84}
                x={ox + 80}
                y={ccy}
                peso={1.4}
                opacidade={0.66 + 0.34 * a}
              />
              {a > 0.15 && (
                <Glifo
                  nome={p.organGlifos[i] ?? ""}
                  cor={p.corPulso}
                  tam={84}
                  x={ox + 80}
                  y={ccy}
                  peso={1.4}
                  opacidade={(a - 0.15) / 0.85}
                />
              )}
            </g>
          );
        })}

        {pulsos.map((q, k) => {

          const bruto = interpolate(frame, [q.f0, q.f0 + p.framesPulso], [0, 1], clamp);
          const sugado = interpolate(frame, [q.f0, q.f0 + p.framesPulso], [0, 1], {
            ...clamp,
            easing: SUCK,
          });
          const t = 0.45 * bruto + 0.55 * sugado;
          if (frame < q.f0 || frame > q.f0 + p.framesPulso) return null;

          const cauda = 0.08 + 0.16 * interpolate(t, [0, 0.35, 0.85, 1], [0.1, 1, 1, 0.25], clamp);

          const dash = (len: number) => ({
            strokeDasharray: `${len} 2`,
            strokeDashoffset: len - t,
          });
          return (
            <g key={`p${k}`} opacity={fade}>
              <path
                d={caminho(q.i)}
                pathLength={1}
                fill="none"
                stroke={p.corPulso}
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.34}
                {...dash(cauda)}
              />
              <path
                d={caminho(q.i)}
                pathLength={1}
                fill="none"
                stroke={p.corPulso}
                strokeWidth={7}
                strokeLinecap="round"
                filter="url(#b511glow)"
                {...dash(0.045)}
              />
            </g>
          );
        })}

        <g
          opacity={fade}
          transform={`translate(${cxp} ${cyp}) scale(${escalaPainel}) translate(${-cxp} ${-cyp})`}
        >
          <Painel
            x={PX}
            y={PY}
            w={PW}
            h={PH}
            cor={p.corPainel}
            aresta={p.corArestaPainel}
            strokeW={2}
            brilho={brilho}
            cursorOp={cursorOp}
            corCursor={p.corCursor}
          />
          {brilho > 0.01 && (
            <rect x={PX} y={PY} width={PW} height={PH} rx={8} fill="url(#b511bloom)" opacity={brilho} />
          )}
        </g>
      </Palco>

      <div
        style={{
          position: "absolute",
          left: centroAbs.x,
          top: centroAbs.y,
          width: 0,
          height: 0,
          opacity: fade,
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={p.impactFrame}
          colors={[p.corPulso, p.corMaquina]}
          count={p.ricochetN}
          spread={p.ricochetSpread}
        />
      </div>
      <FlashLocal
        x={centroAbs.x}
        y={centroAbs.y}
        r={210}
        opacity={flash * fade}
        color={p.corArestaPainel}
      />
    </AbsoluteFill>
  );
};
