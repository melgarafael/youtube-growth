import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  ANCORA_END_SCREEN,
  CtaDefs,
  FaseCta,
  Fileira,
  Ilha,
  MOLDURA,
  MolduraThumb,
  PLATAFORMA,
  Paraquedas,
  T0_FASE,
  TRAJETORIA,
  glowCta,
  posParaquedista,
} from "./ctaYoutube";

export const paraquedasNoCanalSchema = z.object({
  durF: z.number().default(78),

  fase: z.enum(["queda", "calota", "planeio", "pouso"]).default("queda"),

  atS: z.number().default(0),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeInF: z.number().default(3),

  fadeOutF: z.number().default(6),

  zonaX: z.number().default(170),
  zonaY: z.number().default(20),
  zonaW: z.number().default(370),
  zonaH: z.number().default(220),

  scrimOp: z.number().default(0.78),

  fPonto: z.number().default(25),

  fPico: z.number().default(40),

  staggerF: z.number().default(4),

  fTracos: z.number().default(38),

  fLuz: z.number().default(51),
  luzDurF: z.number().default(9),

  acendeStaggerF: z.number().default(3),

  poeiraDurF: z.number().default(28),
  poeiraRaio: z.number().default(660),

  zoomPos: z.number().default(1),

  molduraDy: z.number().default(0),

  puxaoPx: z.number().default(7),

  matteIlha: z.number().default(0.5),
  matteFileira: z.number().default(0.78),
  matteMoldura: z.number().default(0.5),

  fundoLuz: z.number().default(0.26),
  cor: z.string().default(KIN.gold),
  corPonto: z.string().default(KIN.cyan),
});

export type ParaquedasNoCanalProps = z.infer<typeof paraquedasNoCanalSchema>;
export const paraquedasNoCanalDefaults: ParaquedasNoCanalProps = paraquedasNoCanalSchema.parse({});

const GLOW = glowCta("pqc");

const SCRIM_BASE = { x: 336, y: 104, w: 200, h: 136 };

const SCRIM_ALTO = { x: 302, y: 9, w: 238, h: 231 };

const PIVO_ZOOM = { x: 415, y: -6 };

const pico = (f: number, at: number) =>
  f < at ? 0 : Math.max(0, Math.exp(-(f - at) / 3.2) * Math.cos((f - at) * 0.9));

export const MotionParaquedasNoCanal: React.FC<ParaquedasNoCanalProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fase = p.fase as FaseCta;
  const full = fase === "pouso";
  const t0 = p.atS > 0 ? p.atS : T0_FASE[fase];
  const tAbs = t0 + frame / fps;
  const pos = posParaquedista(tAbs);

  const fIn = p.fadeInF > 0 ? interpolate(frame, [0, p.fadeInF], [0, 1], clamp) : 1;
  const fOut =
    p.fadeOutF > 0
      ? interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp)
      : 1;
  const fade = full ? 1 : Math.min(fIn, fOut);
  if (!full && fade <= 0.004) return null;

  const P = (f0: number, f1: number, easing?: (n: number) => number) =>
    interpolate(frame, [f0, f1], [0, 1], easing ? { ...clamp, easing } : clamp);

  const fPico = fase === "queda" ? p.fPico : p.impactFrame;
  const imp = useImpact(frame, fps, fPico, { shake: full ? 2.2 : 1.5, pulse: 0.1 });

  const semIn = fase === "queda" ? P(4, p.impactFrame, OUT) : 0;
  const semOut = fase === "queda" ? P(p.impactFrame, p.impactFrame + 5, OUT) : 0;
  const semOp = semIn * (1 - semOut);
  const semRx = 140 - 100 * semIn + 62 * semOut;

  const ilhaP = fase === "queda" ? P(p.impactFrame - 9, p.impactFrame, SUCK) : 1;
  const tiques =
    fase === "queda" || full ? Math.abs(pico(frame, fPico)) : 0;

  const calota =
    fase === "queda"
      ? 0
      : fase === "calota"
        ? P(p.impactFrame - 3, p.impactFrame, SNAP)
        : full
          ? 1 - P(p.impactFrame, p.impactFrame + 14, OUT)
          : 1;
  const inflar = fase === "calota" ? 1 + 0.07 * Math.abs(pico(frame, p.impactFrame)) : 1;

  const molduraP = fase === "planeio" ? P(p.impactFrame - 8, p.impactFrame, SNAP) : full ? 1 : 0;
  const tracos = fase === "planeio" ? P(p.fTracos, p.fTracos + 12, OUT) : full ? 1 : 0;
  const luz = fase === "planeio" ? P(p.fLuz, p.fLuz + p.luzDurF, OUT) : 0;

  const s = p.staggerF;
  const nascer =
    fase === "queda"
      ? {
          botao: P(p.fPico, p.fPico + 12, SNAP),
          sino: P(p.fPico + s, p.fPico + s + 12, SNAP),
          polegar: P(p.fPico + 2 * s, p.fPico + 2 * s + 12, SNAP),
        }
      : { botao: 1, sino: 1, polegar: 1 };
  const a = p.acendeStaggerF;
  const acesos = full
    ? {

        botao: 0,
        sino: P(p.impactFrame + a, p.impactFrame + a + 8, OUT),
        polegar: P(p.impactFrame + 2 * a, p.impactFrame + 2 * a + 8, SNAP),
      }
    : { botao: 0, sino: 0, polegar: 0 };
  const apertado = full ? P(p.impactFrame, p.impactFrame + 8, OUT) : 0;
  const prensa = full
    ? {
        botao: Math.abs(pico(frame, p.impactFrame)),
        sino: 0,
        polegar: Math.abs(pico(frame, p.impactFrame + 2 * a)),
      }
    : { botao: 0, sino: 0, polegar: 0 };
  const balanco = full ? pico(frame, p.impactFrame + a) * 14 : 0;
  const poeira = full ? P(p.impactFrame, p.impactFrame + p.poeiraDurF, OUT) : 0;

  const presenca = fase === "queda" ? P(p.impactFrame - 2, p.impactFrame + 8, OUT) : 1;
  const cresce = fase === "planeio" ? P(p.impactFrame - 8, p.impactFrame, OUT) : 0;
  const lerp = (u: number, v: number) => u + (v - u) * cresce;
  const sb = {
    x: lerp(SCRIM_BASE.x, SCRIM_ALTO.x),
    y: lerp(SCRIM_BASE.y, SCRIM_ALTO.y),
    w: lerp(SCRIM_BASE.w, SCRIM_ALTO.w),
    h: lerp(SCRIM_BASE.h, SCRIM_ALTO.h),
  };
  const fadeEixo = (d: number) => Math.min(60, d * 0.45);

  const cxIlha = PLATAFORMA.cx;
  const cyFoco =
    fase === "planeio" ? MOLDURA.y + p.molduraDy + MOLDURA.h / 2 : PLATAFORMA.cy - 24;
  const flashR = full ? 470 : 165;

  const zoomK = full ? 1 + (p.zoomPos - 1) * P(p.impactFrame, p.impactFrame + 10, OUT) : 1;
  const zoomT =
    zoomK > 1.0005
      ? `translate(${PIVO_ZOOM.x} ${PIVO_ZOOM.y}) scale(${zoomK.toFixed(4)}) ` +
        `translate(${-PIVO_ZOOM.x} ${-PIVO_ZOOM.y})`
      : undefined;

  const luzCx = PIVO_ZOOM.x + (cxIlha - PIVO_ZOOM.x) * zoomK;
  const luzCy = PIVO_ZOOM.y + (PLATAFORMA.cy - 40 - PIVO_ZOOM.y) * zoomK;

  const puxao =
    fase === "planeio"
      ? P(p.fLuz, p.fLuz + 4, SUCK) * (1 - P(p.fLuz + 4, p.durF - 1, OUT)) * p.puxaoPx
      : 0;

  return (
    <AbsoluteFill style={full ? { backgroundColor: KIN.bg } : undefined}>
      {full ? (
        <AbsoluteFill
          style={{
            background:

              `radial-gradient(1750px 1250px at ${luzCx.toFixed(1)}px ${luzCy.toFixed(1)}px, ` +
              `rgba(255,194,75,${p.fundoLuz}), rgba(11,13,18,0) 72%)`,
          }}
        />
      ) : null}

      {!full && p.scrimOp > 0.005 ? (
        <ScrimBox
          x={sb.x}
          y={sb.y}
          w={sb.w}
          h={sb.h}
          fadeL={fadeEixo(sb.w)}
          fadeR={fadeEixo(sb.w)}
          fadeT={fadeEixo(sb.h)}
          fadeB={fadeEixo(sb.h)}
          op={p.scrimOp * fade * presenca}
        />
      ) : null}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <CtaDefs id="pqc" />
        <defs>
          <clipPath id="pqc-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <radialGradient id="pqc-flash">
            <stop offset="0%" stopColor="#FFF3DA" stopOpacity={0.9} />
            <stop offset="45%" stopColor={p.cor} stopOpacity={0.32} />
            <stop offset="100%" stopColor={p.cor} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="pqc-semente">
            <stop offset="0%" stopColor="#FFF3DA" stopOpacity={0.95} />
            <stop offset="100%" stopColor={p.cor} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g clipPath="url(#pqc-zona)" opacity={fade}>
          <g transform={zoomT}>
          <g transform={`translate(${imp.shakeX.toFixed(2)} ${imp.shakeY.toFixed(2)})`}>
            {poeira > 0.01 && poeira < 0.999 ? (
              <>
                <circle
                  cx={PLATAFORMA.cx}
                  cy={PLATAFORMA.cy}
                  r={40 + poeira * p.poeiraRaio}
                  fill="none"
                  stroke={p.cor}
                  strokeWidth={5 * (1 - poeira)}
                  strokeOpacity={0.5 * (1 - poeira)}
                />
                <ellipse
                  cx={PLATAFORMA.cx}
                  cy={PLATAFORMA.cy}
                  rx={60 + poeira * p.poeiraRaio * 0.62}
                  ry={(60 + poeira * p.poeiraRaio * 0.62) * 0.19}
                  fill="none"
                  stroke={p.cor}
                  strokeWidth={3 * (1 - poeira)}
                  strokeOpacity={0.34 * (1 - poeira)}
                />
              </>
            ) : null}

            {semOp > 0.01 ? (
              <ellipse
                cx={PLATAFORMA.cx}
                cy={PLATAFORMA.cy}
                rx={semRx}
                ry={semRx * 0.38}
                fill="url(#pqc-semente)"
                opacity={semOp}
              />
            ) : null}

            <Ilha
              p={ilhaP}
              tiques={tiques}
              cor={p.cor}
              matte={p.matteIlha}
              glow={GLOW}
            />

            {fase === "planeio" || full ? (
              <MolduraThumb
                p={molduraP}
                tracos={tracos}
                luz={luz}
                ancora={{
                  ...ANCORA_END_SCREEN,
                  y: ANCORA_END_SCREEN.y + p.molduraDy,
                }}
                cor={p.cor}
                matte={p.matteMoldura}
                glow={GLOW}
                defsId="pqc"
              />
            ) : null}

            {tAbs >= TRAJETORIA.nasce.t ? (
              <g
                transform={
                  `translate(${puxao.toFixed(2)} 0) ` +
                  `translate(${pos.x.toFixed(2)} ${pos.y.toFixed(2)}) scale(${inflar.toFixed(3)}) ` +
                  `translate(${(-pos.x).toFixed(2)} ${(-pos.y).toFixed(2)})`
                }
              >
                <Paraquedas
                  fase={fase}
                  tAbs={tAbs}
                  calota={calota}
                  cor={p.corPonto}
                  corCalota={p.cor}
                  op={fase === "queda" ? P(p.fPonto, p.fPonto + 3) : 1}
                  glow={GLOW}
                />
              </g>
            ) : null}

            <Fileira
              uid="pqc"
              nascer={nascer}
              acesos={acesos}
              apertado={apertado}
              prensa={prensa}
              balanco={balanco}
              matte={p.matteFileira}
              glow={GLOW}
            />
          </g>

          {imp.flash > 0.004 ? (
            <ellipse
              cx={cxIlha}
              cy={cyFoco}
              rx={flashR}
              ry={flashR * 0.74}
              fill="url(#pqc-flash)"
              opacity={imp.flash * (full ? 1 : 0.68)}
            />
          ) : null}
          </g>
        </g>
      </svg>

      {full ? (
        <div
          style={{
            position: "absolute",

            left: PIVO_ZOOM.x + (TRAJETORIA.pousa.x - PIVO_ZOOM.x) * zoomK - 1,
            top: PIVO_ZOOM.y + (TRAJETORIA.pousa.y - PIVO_ZOOM.y) * zoomK - 1,
            width: 2,
            height: 2,
            transform: `scale(${zoomK.toFixed(4)})`,
            opacity: 1 - interpolate(frame, [p.impactFrame + 16, p.impactFrame + 24], [0, 1], clamp),
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.impactFrame}
            colors={[p.cor, p.corPonto]}
            count={9}
            spread={40}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
