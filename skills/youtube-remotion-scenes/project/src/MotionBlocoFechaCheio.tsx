import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Bloco, BLOCO, BlocoDefs, ORDEM, PAUTA, Peca } from "./blocoDeNotas";

export const blocoFechaCheioSchema = z.object({
  durF: z.number().default(102),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeOutF: z.number().default(15),

  zonaX: z.number().default(80),
  zonaY: z.number().default(400),
  zonaW: z.number().default(360),
  zonaH: z.number().default(620),

  poseX: z.number().default(95),
  poseY: z.number().default(500),
  poseEsc: z.number().default(1.15),

  nasceDy: z.number().default(130),
  nasceDur: z.number().default(12),

  fTrava: z.number().default(24),

  fAcende0: z.number().default(17),
  acendePasso: z.number().default(4),
  acendeRampa: z.number().default(4),

  fApagaElo: z.number().default(45),
  fApagaSupa: z.number().default(57),
  apagaDur: z.number().default(8),

  brilhoResidual: z.number().default(0.34),

  fPulso: z.number().default(42),
  pulsoDur: z.number().default(6),
  pulsoBanda: z.number().default(76),

  fCapaIni: z.number().default(56),
  fFecha: z.number().default(74),

  squashMin: z.number().default(0.94),
  squashVolta: z.number().default(3),

  canalX: z.number().default(246),
  canalW: z.number().default(50),
  denteW: z.number().default(38),
  denteH: z.number().default(30),

  fEncolhe: z.number().default(85),
  encolheDur: z.number().default(6),
  encolhe: z.number().default(0.94),

  fSai: z.number().default(87),
  saiDy: z.number().default(12),

  corBloco: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corElo: z.string().default(KIN.gold),
  corAnon: z.string().default(KIN.cyan),
  corService: z.string().default(KIN.gold),
  corFita: z.string().default(KIN.green),
});

export type BlocoFechaCheioProps = z.infer<typeof blocoFechaCheioSchema>;
export const blocoFechaCheioDefaults: BlocoFechaCheioProps = blocoFechaCheioSchema.parse({});

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

export const MotionBlocoFechaCheio: React.FC<BlocoFechaCheioProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "url(#bfc-glow)";
  const esc = p.poseEsc;
  const pose = { x: p.poseX, y: p.poseY, esc };
  const { w, h, r, topo } = BLOCO;

  const fade = Math.min(
    interpolate(frame, [p.impactFrame, p.impactFrame + 3], [0.2, 1], { ...clamp, easing: OUT }),
    interpolate(frame, [p.durF - p.fadeOutF, p.durF - 2], [1, 0], clamp),
  );
  const impTrava = useImpact(frame, fps, p.fTrava, { shake: 2.2, pulse: 0 });
  const impFecha = useImpact(frame, fps, p.fFecha, { shake: 2.8, pulse: 0 });
  if (frame < p.impactFrame || fade <= 0.004) return null;

  const dyN = (f: number) =>
    interpolate(f, [p.impactFrame, p.impactFrame + p.nasceDur], [p.nasceDy, 0], {
      ...clamp,
      easing: SNAP,
    });
  const dyNasce = dyN(frame);
  const velNasce = Math.abs(dyNasce - dyN(frame - 1));

  const pNasce = interpolate(frame, [p.impactFrame, p.impactFrame + p.nasceDur], [0.1, 1], {
    ...clamp,
    easing: OUT,
  });

  const pNasceC = Math.min(1.08, pNasce);
  const cxL = w / 2, cyL = h / 2;

  const blurV = Math.min(9, Math.max(0, (velNasce - 18) * 0.42));

  const cores = [p.corElo, p.corAnon, p.corService, p.corFita];
  const fAcende = (i: number) => p.fAcende0 + i * p.acendePasso;
  const acende = (i: number) =>
    interpolate(frame, [fAcende(i), fAcende(i) + p.acendeRampa], [0, 1], clamp);
  const apaga = (i: number) => {
    const at = i === 0 ? p.fApagaElo : p.fApagaSupa;
    return interpolate(frame, [at, at + p.apagaDur], [0, 1], clamp);
  };

  const brilho = (i: number) =>
    acende(i) * (1 - (1 - p.brilhoResidual) * apaga(i));
  const pulsoAcende = (i: number) => bump(frame, fAcende(i), 10);

  const uPulso = interpolate(frame, [p.fPulso, p.fPulso + p.pulsoDur], [0, 1], clamp);
  const yPulso = h + 46 + (topo - 66 - (h + 46)) * uPulso;
  const opPulso = interpolate(
    frame,
    [p.fPulso, p.fPulso + 1, p.fPulso + p.pulsoDur - 1, p.fPulso + p.pulsoDur + 2],
    [0, 0.92, 0.92, 0],
    clamp,
  );

  const kiss = (i: number) =>
    opPulso < 0.02 ? 0 : Math.max(0, 1 - Math.abs(yPulso - (PAUTA.y0 + i * PAUTA.passo)) / 52);

  const capa = interpolate(frame, [p.fCapaIni, p.fFecha], [0, 1], { ...clamp, easing: SUCK });
  const yAresta = topo + (h - topo) * capa;

  const uCorte = interpolate(capa, [0.72, 1], [0, 1], clamp);

  const flashAresta = frame === p.fFecha ? 1 : frame === p.fFecha + 1 ? 0.34 : 0;

  const squash = interpolate(
    frame,
    [p.fFecha - 2, p.fFecha, p.fFecha + p.squashVolta],
    [1, p.squashMin, 1],
    clamp,
  );

  const encolhe = interpolate(frame, [p.fEncolhe, p.fEncolhe + p.encolheDur], [1, p.encolhe], {
    ...clamp,
    easing: OUT,
  });
  const drift = interpolate(frame, [p.fSai, p.durF - 1], [0, p.saiDy], clamp);

  const escTotal = squash * encolhe;
  const cxQ = p.poseX + (w * esc) / 2;
  const cyQ = p.poseY + (h * esc) / 2;

  const folhaD =
    `M${r} ${topo} H${w - r} Q${w} ${topo} ${w} ${topo + r} V${h - r} ` +
    `Q${w} ${h} ${w - r} ${h} H${r} Q0 ${h} 0 ${h - r} V${topo + r} Q0 ${topo} ${r} ${topo} Z`;
  const flapD =
    `M0 ${topo + r} Q0 ${topo} ${r} ${topo} H${w - r} Q${w} ${topo} ${w} ${topo + r} ` +
    `V${yAresta} H0 Z`;

  const denteY = (i: number) => PAUTA.y0 + i * PAUTA.passo - p.denteH / 2;
  const denteX = p.canalX + (p.canalW - p.denteW) / 2;

  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <BlocoDefs id="bfc" std={4.0} />
        <defs>
          <clipPath id="bfc-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <clipPath id="bfc-folha">
            <path d={folhaD} />
          </clipPath>
          <linearGradient id="bfc-pulso" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.corPulso} stopOpacity={0} />
            <stop offset="50%" stopColor={p.corPulso} stopOpacity={0.6} />
            <stop offset="100%" stopColor={p.corPulso} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="bfc-capa" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.corBloco} stopOpacity={0.13} />
            <stop offset="100%" stopColor={p.corBloco} stopOpacity={0.04} />
          </linearGradient>
          <radialGradient id="bfc-flash">
            <stop offset="0%" stopColor={p.corBloco} stopOpacity={0.72} />
            <stop offset="45%" stopColor={p.corBloco} stopOpacity={0.2} />
            <stop offset="100%" stopColor={p.corBloco} stopOpacity={0} />
          </radialGradient>
          <filter id="bfc-mbv" x="-60%" y="-90%" width="220%" height="280%">
            <feGaussianBlur stdDeviation={`1.2 ${blurV.toFixed(2)}`} />
          </filter>
        </defs>

        <g clipPath="url(#bfc-zona)" opacity={fade}>
          <g
            transform={`translate(${(impTrava.shakeX + impFecha.shakeX).toFixed(2)} ${(
              dyNasce +
              drift +
              impTrava.shakeY +
              impFecha.shakeY
            ).toFixed(2)})`}
          >
            <g
              transform={`translate(${cxQ} ${cyQ}) scale(${escTotal.toFixed(4)}) translate(${-cxQ} ${-cyQ})`}
              filter={blurV > 0.2 ? "url(#bfc-mbv)" : undefined}
            >
              <Bloco pose={pose} p={pNasce} abre={1} pautas={[]} cor={p.corBloco} glow={G} />

              <g
                transform={
                  `translate(${p.poseX} ${p.poseY}) scale(${esc}) ` +
                  `scale(${pNasceC.toFixed(4)}) ` +
                  `translate(${(cxL * (1 / pNasceC - 1)).toFixed(3)} ${(cyL * (1 / pNasceC - 1)).toFixed(3)})`
                }
              >
                <g clipPath="url(#bfc-folha)">
                  {[0, 1, 2, 3].map((i) => {
                    const yy = PAUTA.y0 + i * PAUTA.passo;
                    const c = cores[i]!;
                    const b = brilho(i);
                    const pu = pulsoAcende(i);
                    const k = kiss(i);
                    return (
                      <g key={i} filter={b > 0.45 || k > 0.4 ? G : undefined}>
                        <rect
                          x={PAUTA.x}
                          y={yy - PAUTA.h / 2}
                          width={PAUTA.w}
                          height={PAUTA.h}
                          rx={PAUTA.r}
                          fill={c}
                          fillOpacity={0.05 + 0.15 * b + 0.12 * pu + 0.1 * k}
                          stroke={c}
                          strokeWidth={PAUTA.sw + 0.9 * b + 0.8 * pu}
                          strokeOpacity={0.55 + 0.42 * b}
                        />
                        <g
                          transform={`translate(${PAUTA.x + PAUTA.w / 2} ${yy}) scale(${(
                            1 +
                            0.1 * pu +
                            0.05 * k
                          ).toFixed(3)})`}
                          opacity={0.6 + 0.4 * b}
                        >
                          <Peca tipo={ORDEM[i]!} tam={BLOCO.peca} cor={c} glow={G} />
                        </g>
                      </g>
                    );
                  })}

                  <rect
                    x={PAUTA.x}
                    y={PAUTA.y0 + 4 * PAUTA.passo - PAUTA.h / 2}
                    width={PAUTA.w}
                    height={PAUTA.h}
                    rx={PAUTA.r}
                    fill={p.corBloco}
                    fillOpacity={0.02}
                    stroke={p.corBloco}
                    strokeWidth={PAUTA.sw}
                    strokeDasharray="8 6"
                    strokeOpacity={0.38}
                  />

                  {opPulso > 0.01 && (
                    <rect
                      x={0}
                      y={yPulso - p.pulsoBanda / 2}
                      width={w}
                      height={p.pulsoBanda}
                      fill="url(#bfc-pulso)"
                      opacity={opPulso}
                    />
                  )}

                  {capa > 0.004 && (
                    <g>
                      <path d={flapD} fill={KIN.bg} opacity={1} />
                      <path d={flapD} fill="url(#bfc-capa)" />
                      <path
                        d={flapD}
                        fill="none"
                        stroke={p.corBloco}
                        strokeWidth={BLOCO.sw}
                        strokeOpacity={0.92}
                        strokeLinejoin="round"
                      />
                      <line
                        x1={0}
                        y1={yAresta}
                        x2={w}
                        y2={yAresta}
                        stroke={p.corBloco}
                        strokeWidth={4.2}
                        strokeOpacity={0.95}
                        filter={G}
                      />
                    </g>
                  )}

                  {uCorte > 0.01 && (
                    <g opacity={uCorte}>
                      <rect
                        x={p.canalX}
                        y={topo + 12}
                        width={p.canalW}
                        height={h - topo - 24}
                        rx={6}
                        fill={KIN.bg}
                        opacity={0.96}
                      />
                      <rect
                        x={p.canalX}
                        y={topo + 12}
                        width={p.canalW}
                        height={h - topo - 24}
                        rx={6}
                        fill="none"
                        stroke={p.corBloco}
                        strokeWidth={2.2}
                        strokeOpacity={0.55}
                      />
                      {[0, 1, 2, 3].map((i) => (
                        <rect
                          key={i}
                          x={denteX}
                          y={denteY(i)}
                          width={p.denteW * Math.min(1, uCorte * 1.25)}
                          height={p.denteH}
                          rx={5}
                          fill={cores[i]!}
                          fillOpacity={0.34 + 0.3 * brilho(i)}
                          stroke={cores[i]!}
                          strokeWidth={2.8}
                          strokeOpacity={0.95}
                          filter={G}
                        />
                      ))}
                      <rect
                        x={denteX}
                        y={denteY(4)}
                        width={p.denteW}
                        height={p.denteH}
                        rx={5}
                        fill={KIN.bg}
                        fillOpacity={0.9}
                        stroke={p.corBloco}
                        strokeWidth={2}
                        strokeDasharray="6 5"
                        strokeOpacity={0.42}
                      />
                    </g>
                  )}

                  {flashAresta > 0.01 && (
                    <ellipse
                      cx={w / 2}
                      cy={yAresta}
                      rx={w * 0.62}
                      ry={72}
                      fill="url(#bfc-flash)"
                      opacity={flashAresta}
                    />
                  )}
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: p.zonaX,
          top: p.zonaY,
          width: p.zonaW,
          height: p.zonaH,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: cxQ - p.zonaX - 1,
            top: p.poseY + h * esc - p.zonaY - 1,
            width: 2,
            height: 2,
            opacity:
              fade * (1 - interpolate(frame, [p.fFecha + 4, p.fFecha + 11], [0, 1], clamp)),
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.fFecha}
            colors={[p.corBloco, p.corPulso]}
            count={8}
            spread={34}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
