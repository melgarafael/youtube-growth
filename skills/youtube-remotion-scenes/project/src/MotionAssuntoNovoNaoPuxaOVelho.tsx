import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FIO, Fio, NoBalao, ParedeDoTempo, nosDaIlha, nosDoPassado, pathDoFio, type Pt } from "./fioDoAssunto";
import { KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

export const assuntoNovoNaoPuxaOVelhoSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  scrimOp: z.number(),

  fadeInF: z.number(),
  fadeOutF: z.number(),

  fRecua: z.number(),
  fInicia: z.number(),
  fRetoma: z.number(),
  fRetomar: z.number(),
});

type Props = z.infer<typeof assuntoNovoNaoPuxaOVelhoSchema>;

export const assuntoNovoNaoPuxaOVelhoDefaults: Props = {
  durF: 150,
  impactFrame: 116,
  transparent: true,
  zonaX: 0,
  zonaY: 0,
  zonaW: 620,
  zonaH: 170,
  scrimOp: 0.92,
  fadeInF: 5,
  fadeOutF: 6,
  fRecua: 5,
  fInicia: 12,
  fRetoma: 52,
  fRetomar: 127,
};

const ILHA = nosDaIlha();
const PASSADO = nosDoPassado();
const NOVA = FIO.nova;
const PAREDE = FIO.parede;

const C0: Pt = { x: NOVA.x1, y: NOVA.y };
const C1: Pt = { x: 398, y: 60 };
const C2: Pt = { x: 340, y: 74 };
const C3: Pt = { x: PAREDE.x, y: 104 };
const D_RETORNO = `M ${C0.x} ${C0.y} C ${C1.x} ${C1.y}, ${C2.x} ${C2.y}, ${C3.x} ${C3.y}`;

const bez = (t: number, a: number, b: number, c: number, d: number): number => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};
const dBez = (t: number, a: number, b: number, c: number, d: number): number => {
  const u = 1 - t;
  return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c);
};

export const MotionAssuntoNovoNaoPuxaOVelho: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: 2.6, pulse: 0.1 });

  const fadeIn = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const fadeOut = interpolate(frame, [p.durF - p.fadeOutF, p.durF], [1, 0], clamp);
  const fade = Math.min(fadeIn, fadeOut);

  const recua = interpolate(frame - p.fRecua, [0, 9], [0, 1], { ...clamp, easing: SUCK });
  const nosAgora: Pt[] = ILHA.map((n, i) => ({
    x: interpolate(recua, [0, 1], [n.x, (PASSADO[i] as Pt).x]),
    y: interpolate(recua, [0, 1], [n.y, (PASSADO[i] as Pt).y]),
  }));

  const escurece = interpolate(frame - p.fRetomar, [0, 8], [0, 1], { ...clamp, easing: OUT });
  const opPassado = interpolate(recua, [0, 1], [1, FIO.passado.op]) -
    (FIO.passado.op - FIO.passado.opApagado) * escurece;

  const ponto = interpolate(frame - p.fInicia, [0, 5], [0, 1], { ...clamp, easing: SNAP });
  const traco = interpolate(frame - p.fInicia, [0, 12], [0, 1], { ...clamp, easing: OUT });
  const bolha1 = interpolate(frame - p.fInicia - 10, [0, 7], [0, 1], { ...clamp, easing: SNAP });

  const progAt = (f: number): number => {
    const perna1 = interpolate(f, [p.fRetoma, p.fRetoma + 20], [0, 0.45], { ...clamp, easing: OUT });
    const perna2 = interpolate(f, [p.fRetoma + 20, p.impactFrame], [0.45, 1], { ...clamp, easing: SUCK });
    const d = f <= p.fRetoma + 20 ? perna1 : perna2;

    const v = interpolate(f - p.impactFrame, [2, 6, 14], [0, 0.58, 0.72], { ...clamp, easing: SNAP });
    return Math.max(0, d - v);
  };
  const prog = progAt(frame);
  const amassa = interpolate(frame - p.impactFrame, [0, 2, 5], [0, 1, 0], clamp);

  const opRetorno = frame <= p.fRetoma ? 0 : interpolate(frame - p.impactFrame, [10, 24], [1, 0], clamp);

  const tipX = bez(prog, C0.x, C1.x, C2.x, C3.x);
  const tipY = bez(prog, C0.y, C1.y, C2.y, C3.y);
  const ang = (Math.atan2(dBez(prog, C0.y, C1.y, C2.y, C3.y), dBez(prog, C0.x, C1.x, C2.x, C3.x)) * 180) / Math.PI;

  const vel = Math.min(1, Math.abs(prog - progAt(frame - 1)) * 26);

  const parede = interpolate(frame - p.impactFrame, [-4, 0], [0, 1], clamp);
  const respiro = interpolate(
    Math.sin(((frame - p.impactFrame) / 30) * Math.PI * 2),
    [-1, 1],
    [0, 1],
  );
  const flash = interpolate(frame - p.impactFrame, [0, 1, 3], [0.9, 0.55, 0], clamp);

  const traco2 = interpolate(frame - p.fRetomar, [0, 12], [0, 1], { ...clamp, easing: OUT });
  const bolha2 = interpolate(frame - p.fRetomar - 9, [0, 8], [0, 1], { ...clamp, easing: SNAP });
  const acesa = 0.72 + 0.28 * traco2 + 0.1 * imp.pulse;

  const xNovaFim = NOVA.x0 + (NOVA.x1 - NOVA.x0) * traco;
  const xNovaFim2 = NOVA.x1 + (NOVA.x2 - NOVA.x1) * traco2;

  if (fade <= 0.004) return <AbsoluteFill />;

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: p.zonaX, top: p.zonaY, width: p.zonaW, height: p.zonaH }}>
        <ScrimBox
          x={0}
          y={0}
          w={p.zonaW}
          h={p.zonaH}
          fadeL={0}
          fadeT={0}
          fadeR={90}
          fadeB={34}
          op={p.scrimOp * fade}
        />
        <svg
          width={p.zonaW}
          height={p.zonaH}
          viewBox={`0 0 ${p.zonaW} ${p.zonaH}`}
          style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
        >
          <g opacity={fade} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <path
              d={pathDoFio(nosAgora)}
              fill="none"
              stroke={KIN.bg}
              strokeWidth={FIO.stroke * 4.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.82 * fade}
            />
            <Fio nos={nosAgora} p={1} cor={KIN.gold} opacity={opPassado} />
            {nosAgora.map((n, i) => (
              <NoBalao
                key={i}
                x={n.x}
                y={n.y}
                estado="apagado"
                r={interpolate(recua, [0, 1], [FIO.noR, FIO.noR * 0.6])}
                t={1}
                opacity={opPassado}
              />
            ))}

            {opRetorno > 0.01 && prog > 0.01 && (
              <g opacity={opRetorno}>
                <path
                  d={D_RETORNO}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={FIO.stroke * 5}
                  strokeOpacity={0.14}
                  strokeLinecap="round"
                  pathLength={1000}
                  strokeDasharray="260 1000"
                  strokeDashoffset={260 - 1000 * prog}
                />
                <path
                  d={D_RETORNO}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={FIO.stroke}
                  strokeLinecap="round"
                  pathLength={1000}
                  strokeDasharray="200 1000"
                  strokeDashoffset={200 - 1000 * prog}
                />
                <g transform={`translate(${tipX} ${tipY}) rotate(${ang})`}>
                  {vel > 0.02 && (
                    <ellipse rx={7 + 16 * vel} ry={4} fill={KIN.cyan} opacity={0.22 * vel} />
                  )}
                  <ellipse
                    rx={5.5 * (1 - 0.45 * amassa)}
                    ry={5.5 * (1 + 0.4 * amassa)}
                    fill={KIN.cyan}
                    opacity={0.95}
                  />
                </g>
              </g>
            )}

            <ParedeDoTempo p={parede} respiro={respiro} />

            {ponto > 0.01 && (
              <>
                {traco > 0.004 && (
                  <>
                    <line
                      x1={NOVA.x0}
                      y1={NOVA.y}
                      x2={xNovaFim}
                      y2={NOVA.y}
                      stroke={KIN.cyan}
                      strokeWidth={FIO.stroke * 3.4}
                      strokeOpacity={0.18}
                      strokeLinecap="round"
                    />
                    <line
                      x1={NOVA.x0}
                      y1={NOVA.y}
                      x2={xNovaFim}
                      y2={NOVA.y}
                      stroke={KIN.cyan}
                      strokeWidth={FIO.stroke}
                      strokeOpacity={acesa}
                      strokeLinecap="round"
                    />
                  </>
                )}
                {traco2 > 0.004 && (
                  <>
                    <line
                      x1={NOVA.x1}
                      y1={NOVA.y}
                      x2={xNovaFim2}
                      y2={NOVA.y}
                      stroke={KIN.cyan}
                      strokeWidth={FIO.stroke * 3.4}
                      strokeOpacity={0.18}
                      strokeLinecap="round"
                    />
                    <line
                      x1={NOVA.x1}
                      y1={NOVA.y}
                      x2={xNovaFim2}
                      y2={NOVA.y}
                      stroke={KIN.cyan}
                      strokeWidth={FIO.stroke}
                      strokeOpacity={acesa}
                      strokeLinecap="round"
                    />
                  </>
                )}
                <circle
                  cx={NOVA.x0}
                  cy={NOVA.y}
                  r={3.4 * interpolate(ponto, [0, 0.6, 1], [0.4, 1.3, 1], { ...clamp, easing: SNAP })}
                  fill={KIN.cyan}
                  opacity={0.95}
                />
                {bolha1 > 0.01 && (
                  <NoBalao
                    x={NOVA.x1}
                    y={NOVA.y}
                    estado="aceso"
                    r={NOVA.r1}
                    t={bolha1}
                    cor={KIN.cyan}
                    brilho={acesa - 0.72}
                  />
                )}
                {bolha2 > 0.01 && (
                  <NoBalao
                    x={NOVA.x2}
                    y={NOVA.y}
                    estado="aceso"
                    r={NOVA.r2}
                    t={bolha2}
                    cor={KIN.cyan}
                    brilho={bolha2}
                  />
                )}
              </>
            )}

            {flash > 0.01 && (
              <g opacity={flash * fade} style={{ mixBlendMode: "screen" }}>
                <circle cx={PAREDE.x} cy={104} r={46} fill="url(#anv-flash)" />
              </g>
            )}
            <defs>
              <radialGradient id="anv-flash">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
              </radialGradient>
            </defs>
          </g>
        </svg>

        <div style={{ position: "absolute", left: PAREDE.x, top: 104, width: 0, height: 0, opacity: fade }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.impactFrame}
            colors={[KIN.cyan, KIN.gold]}
            count={9}
            spread={38}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
