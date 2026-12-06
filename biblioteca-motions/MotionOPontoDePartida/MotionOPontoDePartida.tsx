import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { SUCK, SNAP, clamp, useImpact, Ricochet, KIN, PISO } from "./fx";

export const oPontoDePartidaSchema = z.object({
  durF: z.number().default(216),

  impactFrame: z.number().default(12),

  rotuloF: z.number().default(24),

  madrugadaF: z.number().default(93),

  deslizaF: z.number().default(150),

  chegaF: z.number().default(170),

  picoF: z.number().default(177),
  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(10),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(60),
  zonaY: z.number().default(0),
  zonaW: z.number().default(480),
  zonaH: z.number().default(330),

  chaoY: z.number().default(255),

  pecaW: z.number().default(130),
  colX: z.number().default(116),
  lajotas: z.number().default(18),
  lajotaH: z.number().default(8),
  lajotaGap: z.number().default(2),
  tijoloX: z.number().default(268),
  tijoloH: z.number().default(34),

  staggerF: z.number().default(0.67),

  nasceDurF: z.number().default(7),

  nasceDeltaY: z.number().default(26),

  blurVMax: z.number().default(4.5),

  cascataPassoF: z.number().default(2),

  acendeF: z.number().default(2),

  tremorPx: z.number().default(1),

  tijoloCaiF: z.number().default(12),

  subeF: z.number().default(6),

  blurHMax: z.number().default(9),

  quiquePx: z.number().default(7),
  quiqueDurF: z.number().default(15),
  shakePx: z.number().default(3),

  rotulo: z.string().default(""),
  rotuloTam: z.number().default(28),
  rotuloDy: z.number().default(28),

  scrimOp: z.number().default(0.86),
  scrimPad: z.number().default(18),
  scrimFeather: z.number().default(16),
  corLajota: z.string().default(KIN.cyan),
  lajotaFillOp: z.number().default(0.45),
  lajotaSw: z.number().default(2),
  corTijolo: z.string().default(KIN.gold),
  corRotulo: z.string().default(KIN.cyan),

  rotuloW: z.number().default(222),
  corEscuro: z.string().default("#070910"),
});

export type OPontoDePartidaProps = z.infer<typeof oPontoDePartidaSchema>;
export const oPontoDePartidaDefaults: OPontoDePartidaProps = oPontoDePartidaSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const grao = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export const MotionOPontoDePartida: React.FC<OPontoDePartidaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const fadeOut = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 2], [1, 0], clamp);
  const fade = fadeIn * fadeOut;

  const imp = useImpact(frame, fps, p.picoF, { shake: p.shakePx, pulse: 0.08 });

  const colH = p.lajotas * p.lajotaH + (p.lajotas - 1) * p.lajotaGap;
  const colTopo = p.chaoY - colH;
  const tijoloChaoY = p.chaoY - p.tijoloH;
  const desliza = p.tijoloX - p.colX;

  const dx = interpolate(frame, [p.deslizaF, p.chegaF], [0, desliza], {
    ...clamp,
    easing: SUCK,
  });
  const dxAnt = interpolate(frame - 1, [p.deslizaF, p.chegaF], [0, desliza], {
    ...clamp,
    easing: SUCK,
  });

  const freia = interpolate(frame, [p.chegaF - 3, p.chegaF], [1, 0], clamp);
  const blurH = Math.min(p.blurHMax, Math.abs(dx - dxAnt) * 0.5) * freia;

  const caiY = interpolate(frame, [p.impactFrame - p.tijoloCaiF, p.impactFrame], [-34, 0], {
    ...clamp,
    easing: SNAP,
  });
  const sobe = interpolate(frame, [p.picoF - p.subeF, p.picoF], [0, 1], {
    ...clamp,
    easing: SUCK,
  });

  const qt = c01((frame - p.picoF) / p.quiqueDurF);
  const quique =
    frame < p.picoF ? 0 : -Math.abs(Math.sin(qt * Math.PI * 3)) * p.quiquePx * (1 - qt);
  const tijoloY = tijoloChaoY + caiY - sobe * colH + quique;

  const cascataFim = p.madrugadaF + p.lajotas * p.cascataPassoF + p.acendeF;
  const naCascata = frame >= p.madrugadaF && frame <= cascataFim;
  const tremor = naCascata ? Math.sin(frame * 2.3) * p.tremorPx : 0;

  const lajotas = Array.from({ length: p.lajotas }, (_, i) => {
    const nasce = p.impactFrame + i * p.staggerF;
    const t = interpolate(frame, [nasce, nasce + p.nasceDurF], [0, 1], {
      ...clamp,
      easing: SUCK,
    });
    const y = p.chaoY - (i + 1) * p.lajotaH - i * p.lajotaGap + (1 - t) * p.nasceDeltaY;
    const tAnt = interpolate(frame - 1, [nasce, nasce + p.nasceDurF], [0, 1], {
      ...clamp,
      easing: SUCK,
    });
    const vel = Math.abs(t - tAnt) * p.nasceDeltaY;
    const blurV = Math.min(p.blurVMax, vel * 0.55);
    const acendeEm = p.madrugadaF + i * p.cascataPassoF;
    const acesa = interpolate(
      frame,
      [acendeEm - 1, acendeEm, acendeEm + p.acendeF, acendeEm + p.acendeF + 3],
      [0, 1, 1, 0],
      clamp,
    );
    return {
      i,
      y,
      op: t <= 0 ? 0 : Math.min(1, t * 1.8),
      blurV,
      acesa,
      temGrao: frame >= acendeEm + p.acendeF,
    };
  });

  const scrimX = p.colX + dx - p.scrimPad;
  const scrimW = p.pecaW + p.scrimPad * 2;
  const rotuloY = p.chaoY + p.rotuloDy;
  const topoVivo = lajotas.reduce(
    (acc, l) => (l.op > 0.02 ? Math.min(acc, l.y) : acc),
    p.chaoY,
  );
  const scrimTopo = Math.max(colTopo, topoVivo) - p.scrimPad;
  const scrimVivo = interpolate(
    frame,
    [p.impactFrame - 2, p.impactFrame + 6],
    [0, 1],
    clamp,
  );
  const scrimBaixo = p.chaoY + 6;

  const rotX = p.colX + dx;
  const faixaX = rotX - 14;
  const faixaW = p.rotuloW + 28;
  const faixaY = rotuloY - p.rotuloTam - 6;
  const faixaH = p.rotuloTam + 14;
  const op = p.scrimOp * fade * scrimVivo;

  const nivelBlur = (v: number) => Math.min(4, Math.max(0, Math.round(v)));

  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter id="pp-scrim" x="-80%" y="-60%" width="260%" height="220%">
            <feGaussianBlur stdDeviation={p.scrimFeather} />
          </filter>
          <filter id="pp-halo" x="-80%" y="-300%" width="260%" height="700%">
            <feGaussianBlur stdDeviation={16} />
          </filter>
          <filter id="pp-glow" x="-60%" y="-200%" width="220%" height="500%">
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="pp-hb" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={`${blurH} 0`} />
          </filter>
          {[1, 2, 3, 4].map((n) => (
            <filter key={n} id={`pp-vb-${n}`} x="-60%" y="-200%" width="220%" height="500%">
              <feGaussianBlur stdDeviation={`0 ${n}`} />
            </filter>
          ))}
        </defs>

        <g opacity={op} filter="url(#pp-scrim)">
          <rect
            x={scrimX}
            y={scrimTopo}
            width={scrimW}
            height={scrimBaixo - scrimTopo}
            fill={KIN.bg}
          />
          {p.rotulo ? (
            <rect x={faixaX} y={faixaY} width={faixaW} height={faixaH} fill={KIN.bg} />
          ) : null}
        </g>

        <g
          opacity={fade}
          transform={`translate(${imp.shakeX + tremor} ${imp.shakeY})`}
        >
          <g transform={`translate(${dx} 0)`} filter={blurH > 0.4 ? "url(#pp-hb)" : undefined}>
            {lajotas.map((l) => {
              const n = nivelBlur(l.blurV);
              const g1 = grao(l.i, 1);
              const g2 = grao(l.i, 2);
              return (
                <g
                  key={l.i}
                  opacity={l.op}
                  filter={n > 0 ? `url(#pp-vb-${n})` : undefined}
                >
                  <rect
                    x={p.colX}
                    y={l.y}
                    width={p.pecaW}
                    height={p.lajotaH}
                    fill={p.corLajota}
                    fillOpacity={p.lajotaFillOp + l.acesa * 0.5}
                    stroke={p.corLajota}
                    strokeOpacity={0.55 + l.acesa * 0.45}
                    strokeWidth={p.lajotaSw}
                  />
                  {l.temGrao ? (
                    <>
                      <rect
                        x={p.colX + 18 + g1 * (p.pecaW - 70)}
                        y={l.y + 3}
                        width={13}
                        height={p.lajotaH - 6}
                        fill={p.corEscuro}
                        fillOpacity={0.55}
                      />
                      <rect
                        x={p.colX + 18 + g2 * (p.pecaW - 70)}
                        y={l.y + 3}
                        width={8}
                        height={p.lajotaH - 6}
                        fill={p.corEscuro}
                        fillOpacity={0.45}
                      />
                    </>
                  ) : null}
                </g>
              );
            })}
          </g>

          {p.rotulo ? (
            <text
              x={rotX}
              y={rotuloY}
              textAnchor="start"
              fontFamily="Inter, system-ui, sans-serif"
              fontWeight={800}
              fontSize={Math.max(PISO, p.rotuloTam)}
              letterSpacing={1}
              fill={p.corRotulo}
              opacity={interpolate(frame, [p.rotuloF, p.rotuloF + 6], [0, 1], clamp)}
            >
              {p.rotulo}
            </text>
          ) : null}

          <g opacity={interpolate(frame, [0, 3], [0, 1], clamp)}>
            <g filter="url(#pp-halo)" opacity={0.95}>
              <rect
                x={p.tijoloX - 8}
                y={tijoloY - 8}
                width={p.pecaW + 16}
                height={p.tijoloH + 16}
                fill={p.corEscuro}
              />
            </g>
            <rect
              x={p.tijoloX}
              y={tijoloY}
              width={p.pecaW}
              height={p.tijoloH}
              fill={p.corTijolo}
              stroke={p.corEscuro}
              strokeWidth={3.5}
              rx={2}
            />
            <rect
              x={p.tijoloX + 10}
              y={tijoloY + p.tijoloH / 2 - 1.5}
              width={p.pecaW - 20}
              height={3}
              fill={p.corEscuro}
              fillOpacity={0.35}
            />
          </g>

          {imp.flash > 0.01 ? (
            <g filter="url(#pp-glow)" opacity={imp.flash * 2.2} style={{ mixBlendMode: "screen" }}>
              <rect
                x={p.tijoloX - 10}
                y={colTopo - 5}
                width={p.pecaW + 20}
                height={10}
                fill="#FFF3D6"
              />
            </g>
          ) : null}
        </g>

      </svg>

      {frame >= p.picoF && frame < p.picoF + 26 ? (
        <div
          style={{
            position: "absolute",
            left: p.zonaX,
            top: p.zonaY,
            width: p.zonaW,
            height: p.zonaH,
            overflow: "hidden",
            opacity: fade,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: p.tijoloX + p.pecaW / 2 - p.zonaX - 960,
              top: colTopo - p.zonaY - 540,
              width: 1920,
              height: 1080,
            }}
          >
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={p.picoF}
              colors={[p.corTijolo, p.corLajota]}
              count={6}
              spread={26}
            />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
