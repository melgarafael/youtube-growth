import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Chassi, EstadoBaia, emZona, mover, swDaPose } from "./chassiSoVendas";
import { Avatar, Bolha, Estado, GEO, Lane, LaneGeo, leque, pontoNaLane } from "./avatarHumanoXIa";

export const nucleoGanhaBracosSchema = z.object({
  durF: z.number().default(212),

  impactFrame: z.number().default(32),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(180),
  zonaY: z.number().default(230),
  zonaW: z.number().default(850),
  zonaH: z.number().default(720),

  troncoX: z.number().default(520),
  troncoY: z.number().default(560),

  clienteX: z.number().default(304),
  clienteY: z.number().default(812),

  humanoX: z.number().default(790),
  humanoY: z.number().default(320),

  fase: z.string().default("chega"),

  nBaias: z.number().default(6),
  nLeque: z.number().default(14),
  nIniciais: z.number().default(4),
  raioLeque: z.number().default(238),

  iFaixa: z.number().default(0),
  iRamo: z.number().default(5),

  fCorpo: z.number().default(6),
  fLeque: z.number().default(11),
  fBraco1: z.number().default(59),
  fBolha: z.number().default(72),
  fEspera: z.number().default(96),
  fVoltaBolha: z.number().default(124),
  fRamo: z.number().default(116),
  fContato: z.number().default(124),
  fSoco: z.number().default(131),
  fVolta: z.number().default(179),
  scrimOp: z.number().default(0.88),
  fadeOutF: z.number().default(6),

  rotulo: z.string().default(""),
});

export type NucleoGanhaBracosProps = z.infer<typeof nucleoGanhaBracosSchema>;
export const nucleoGanhaBracosDefaults: NucleoGanhaBracosProps = nucleoGanhaBracosSchema.parse({});

const naZona = (
  cx: number,
  cy: number,
  ang: number,
  r: number,
  z: { x0: number; y0: number; x1: number; y1: number },
) => {
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  let t = r;
  if (dx > 1e-4) t = Math.min(t, (z.x1 - cx) / dx);
  if (dx < -1e-4) t = Math.min(t, (z.x0 - cx) / dx);
  if (dy > 1e-4) t = Math.min(t, (z.y1 - cy) / dy);
  if (dy < -1e-4) t = Math.min(t, (z.y0 - cy) / dy);
  return Math.max(0, t);
};

export const MotionNucleoGanhaBracos: React.FC<NucleoGanhaBracosProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: 3, pulse: 0.13 });

  const fade = interpolate(
    frame,
    [0, 3, p.durF - p.fadeOutF - 1, p.durF - 1],
    [0, 1, 1, 0],
    { ...clamp, easing: OUT },
  );
  if (fade <= 0.004) return null;

  const zx0 = p.zonaX;
  const zy0 = p.zonaY;
  const zx1 = p.zonaX + p.zonaW;
  const zy1 = p.zonaY + p.zonaH;
  const seguro = { x0: zx0 + 26, y0: zy0 + 26, x1: zx1 - 26, y1: zy1 - 26 };

  const pose = mover(
    emZona({ x: p.troncoX - 142, y: p.troncoY - 88, w: 284, h: 176 }, -90, 12),
    p.troncoX,
    p.troncoY,
  );
  const sw = swDaPose(pose) * pose.escala;
  const chega = interpolate(frame, [0, p.fCorpo], [0, 1], { ...clamp, easing: SNAP });
  const estados: EstadoBaia[] = Array.from({ length: p.nBaias }, () => "acesa");
  const acende = Array.from({ length: p.nBaias }, () => Math.min(1, chega * 1.15));
  const pulsoBus = [((frame + 6) % 52) / 52, ((frame + 32) % 52) / 52];

  const ARCO = (-203 * Math.PI) / 180;
  const OFF = (43 * Math.PI) / 180;

  const estica = interpolate(frame, [p.fBraco1 - 10, p.fBraco1], [0, 1], { ...clamp, easing: SNAP });
  const bracos = leque(p.nLeque, p.troncoX, p.troncoY, 1, ARCO, OFF).map((b, i) => {
    const inicial = i < p.nIniciais;

    const rBase =
      i === p.iFaixa
        ? 150 + 102 * estica
        : i === p.iRamo
          ? 214
          : inicial
            ? 150
            : p.raioLeque * (0.72 + (0.28 * ((i * 7) % 11)) / 10) + (i > 9 ? 34 : 0);
    const t0 = inicial ? 0 : p.fLeque + (i - p.nIniciais) * 2;
    const t = interpolate(frame - t0, [0, inicial ? p.fCorpo : 7], [0, 1], { ...clamp, easing: SUCK });
    const rMax = naZona(p.troncoX, p.troncoY, b.a, rBase, seguro);
    const r = rMax * t;

    const vel = interpolate(frame - t0, [0, 3, 6, 8], [0, 1, 0.55, 0], clamp) * (inicial ? 0 : 1);
    return {
      i,
      a: b.a,
      t,
      r,
      rMax,
      vel,
      inicial,
      x: p.troncoX + Math.cos(b.a) * r,
      y: p.troncoY + Math.sin(b.a) * r,
      r0: Math.min(r, 30),
    };
  });

  const opLeque = interpolate(frame, [p.impactFrame, p.impactFrame + 10], [1, 0.35], clamp);
  const vibra = 1 + 0.012 * Math.sin((frame / fps) * Math.PI * 2 * 1.7);

  const bFaixa = bracos[p.iFaixa] ?? bracos[0]!;
  const bRamo = bracos[p.iRamo] ?? bracos[bracos.length - 1]!;
  const pontaF = { x: p.troncoX + Math.cos(bFaixa.a) * bFaixa.rMax, y: p.troncoY + Math.sin(bFaixa.a) * bFaixa.rMax };
  const pontaR = { x: p.troncoX + Math.cos(bRamo.a) * bRamo.rMax, y: p.troncoY + Math.sin(bRamo.a) * bRamo.rMax };
  const lane: LaneGeo = { x1: p.clienteX + 58, y1: p.clienteY, x2: pontaF.x, y2: pontaF.y };
  const laneT = interpolate(frame, [p.fBraco1, p.fBraco1 + 12], [0, 1], { ...clamp, easing: SUCK });

  const braco1On = interpolate(frame, [p.fBraco1 - 8, p.fBraco1], [0, 1], { ...clamp, easing: SNAP });
  const ramoOn = interpolate(frame, [p.fRamo - 6, p.fRamo, p.fVolta + 12, p.fVolta + 22], [0, 1, 1, 0], clamp);

  const uIda = interpolate(frame, [p.fBolha, p.fEspera], [1, 0.06], { ...clamp, easing: SUCK });
  const uVolta = interpolate(frame, [p.fVoltaBolha, p.fVoltaBolha + 26], [0.06, 1], { ...clamp, easing: SUCK });
  const uA = frame < p.fVoltaBolha ? uIda : uVolta;
  const opA = interpolate(frame, [p.fBolha - 3, p.fBolha, p.fVoltaBolha + 26, p.fVoltaBolha + 31], [0, 1, 1, 0], clamp);
  const espera = interpolate(frame, [p.fEspera, p.fVoltaBolha], [0, 1], clamp);

  const bolha = (t0: number, dur: number) => ({
    u: interpolate(frame, [t0, t0 + dur], [1, 0.06], { ...clamp, easing: SUCK }),
    op: interpolate(frame, [t0 - 3, t0, t0 + dur + 4, t0 + dur + 9], [0, 1, 1, 0], clamp),
  });
  const bB = bolha(p.fSoco, 21);
  const bC = bolha(p.fSoco + 8, 21);

  const bD = bolha(p.fVolta + 3, 20);
  const guia = interpolate(frame, [p.fSoco - 6, p.fSoco, p.durF - 30, p.durF - 14], [0, 1, 1, 0], clamp);

  const ramoA = pontaR;
  const ramoB = { x: p.humanoX, y: p.humanoY + 54 };
  const ramoC = { x: p.humanoX + 22, y: ramoA.y - 46 };
  const ramoT = interpolate(frame, [p.fRamo, p.fRamo + 7], [0, 1], { ...clamp, easing: SUCK });
  const ramoOp = interpolate(frame, [p.fRamo, p.fRamo + 5, p.fVolta + 10, p.fVolta + 22], [0, 1, 1, 0], clamp);
  const naQuad = (u: number) => ({
    x: (1 - u) * (1 - u) * ramoA.x + 2 * (1 - u) * u * ramoC.x + u * u * ramoB.x,
    y: (1 - u) * (1 - u) * ramoA.y + 2 * (1 - u) * u * ramoC.y + u * u * ramoB.y,
  });

  const uSobe = interpolate(frame, [p.fRamo + 2, p.fContato], [0, 1], { ...clamp, easing: SUCK });
  const opSobe = interpolate(frame, [p.fRamo + 2, p.fRamo + 5, p.fContato, p.fContato + 2], [0, 1, 1, 0], clamp);
  const pSobe = naQuad(uSobe);

  const uDesce = interpolate(frame, [p.fVolta, p.fVolta + 12], [1, 0], { ...clamp, easing: SUCK });
  const opDesce = interpolate(frame, [p.fVolta - 2, p.fVolta, p.fVolta + 12, p.fVolta + 15], [0, 1, 1, 0], clamp);
  const pDesce = naQuad(uDesce);

  const contato = frame < p.fContato ? 0 : interpolate(frame - p.fContato, [0, 1, 4], [1, 0.5, 0], clamp);
  const ricoHum = frame < p.fContato ? 0 : interpolate(frame - p.fContato, [0, 3], [1, 0], clamp);

  const humanoEstado: Estado = frame >= p.fContato ? "acesa" : "chega";
  const humanoT = interpolate(frame, [p.fRamo - 6, p.fRamo + 4], [0, 1], { ...clamp, easing: SNAP });
  const clienteT = interpolate(frame, [p.fBraco1 - 4, p.fBraco1 + 8], [0, 1], { ...clamp, easing: SNAP });
  const bateu = (u: number, op: number) => (op > 0.05 && u < 0.12 ? 1 : 0);
  const cravo = Math.max(bateu(bB.u, bB.op), bateu(bC.u, bC.op), bateu(bD.u, bD.op));

  const posA = pontoNaLane(lane, uA);
  const posB = pontoNaLane(lane, bB.u);
  const posC = pontoNaLane(lane, bC.u);
  const posD = pontoNaLane(lane, bD.u);
  const paradaA = frame >= p.fEspera && frame < p.fVoltaBolha;

  const kFaixa = interpolate(frame, [p.fBraco1 - 10, p.fBraco1 + 2], [0, 1], { ...clamp, easing: SNAP });
  const kRamo = interpolate(frame, [p.fRamo - 12, p.fRamo], [0, 1], { ...clamp, easing: SNAP });
  const cx0 = Math.max(zx0, interpolate(kFaixa, [0, 1], [p.troncoX - 300, p.clienteX - 130], clamp));
  const cy0 = Math.max(zy0, interpolate(kRamo, [0, 1], [p.troncoY - 306, p.humanoY - 96], clamp));
  const cy1 = Math.min(zy1, interpolate(kFaixa, [0, 1], [p.troncoY + 216, p.clienteY + 88], clamp));
  const cx1 = Math.min(zx1, interpolate(kRamo, [0, 1], [p.troncoX + 336, p.humanoX + 168], clamp));
  const caixa = { x: cx0, y: cy0, w: cx1 - cx0, h: cy1 - cy0 };

  const flashOp = imp.flash * 0.55 * fade;

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={caixa.x}
        y={caixa.y}
        w={caixa.w}
        h={caixa.h}
        fadeL={94}
        fadeR={102}
        fadeT={84}
        fadeB={120}
        op={p.scrimOp * fade}
      />
      <div
        style={{
          position: "absolute",
          left: zx0,
          top: zy0,
          width: p.zonaW,
          height: p.zonaH,
          overflow: "hidden",
          pointerEvents: "none",
          transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)`,
        }}
      >
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", left: -zx0, top: -zy0 }}
        >
          <defs>
            <GlowDefs id="ngbGlow" std={3.2} />
          </defs>

          <g opacity={fade}>
            {bracos.map((b) => {
              if (b.t <= 0.01) return null;
              const aceso = b.i === p.iFaixa ? braco1On : b.i === p.iRamo ? ramoOn : 0;
              const op = (b.inicial ? 0.9 : 1) * (opLeque + aceso * (1 - opLeque));
              const x0 = p.troncoX + Math.cos(b.a) * b.r0;
              const y0 = p.troncoY + Math.sin(b.a) * b.r0;
              const xv = b.x * vibra + p.troncoX * (1 - vibra);
              const yv = b.y * vibra + p.troncoY * (1 - vibra);
              return (
                <g key={b.i} opacity={op}>
                  {b.vel > 0.02 ? (
                    <line
                      x1={xv}
                      y1={yv}
                      x2={xv - Math.cos(b.a) * 46 * b.vel}
                      y2={yv - Math.sin(b.a) * 46 * b.vel}
                      stroke={KIN.gold}
                      strokeWidth={sw * 2.4}
                      strokeLinecap="round"
                      opacity={0.22 * b.vel}
                    />
                  ) : null}
                  <line
                    x1={x0}
                    y1={y0}
                    x2={xv}
                    y2={yv}
                    stroke={KIN.gold}
                    strokeWidth={sw * (aceso > 0.2 ? 1.5 : 0.95)}
                    strokeLinecap="round"
                    filter={aceso > 0.2 ? "url(#ngbGlow)" : undefined}
                  />
                  {b.inicial ? (
                    <circle cx={xv} cy={yv} r={sw * 1.5} fill={KIN.gold} />
                  ) : (
                    <circle
                      cx={xv}
                      cy={yv}
                      r={sw * 1.15}
                      fill="none"
                      stroke={KIN.gold}
                      strokeWidth={sw * 0.7}
                    />
                  )}
                </g>
              );
            })}
          </g>

          <g opacity={fade}>
            <Chassi
              pose={pose}
              estados={estados}
              acende={acende}
              nasce={1}
              paredes={1}
              trilhoOn={1}
              busOn={1}
              pulsos={pulsoBus}
              pulse={imp.pulse}
              op={Math.min(1, chega * 1.3)}
            />
          </g>

          <g opacity={fade}>
            {guia > 0.02 ? (
              <line
                x1={lane.x1}
                y1={lane.y1 + 16}
                x2={lane.x2}
                y2={lane.y2 + 16}
                stroke={KIN.gold}
                strokeWidth={sw * 1.1}
                strokeLinecap="round"
                opacity={0.5 * guia}
              />
            ) : null}
            <Lane {...lane} estado="acesa" t={laneT} sw={GEO.lane.sw + 1} />
            {espera > 0.02 ? (
              <line
                x1={posA.x}
                y1={posA.y}
                x2={pontoNaLane(lane, 0.06 + 0.5 * espera).x}
                y2={pontoNaLane(lane, 0.06 + 0.5 * espera).y}
                stroke={KIN.cyan}
                strokeWidth={sw * 0.9}
                strokeDasharray="3 9"
                strokeLinecap="round"
                opacity={0.75 * espera}
              />
            ) : null}
            <Bolha x={posA.x} y={posA.y} r={10} op={opA} parada={paradaA} filtro="url(#ngbGlow)" />
            <Bolha x={posB.x} y={posB.y} r={10} op={bB.op} filtro="url(#ngbGlow)" />
            <Bolha x={posC.x} y={posC.y} r={10} op={bC.op} filtro="url(#ngbGlow)" />
            <Bolha x={posD.x} y={posD.y} r={12} op={bD.op} filtro="url(#ngbGlow)" />
            {cravo > 0 ? (
              <circle cx={lane.x1} cy={lane.y1} r={20} fill="none" stroke={KIN.cyan} strokeWidth={sw} opacity={0.6} />
            ) : null}
            <Avatar
              x={p.clienteX}
              y={p.clienteY}
              tam={104}
              estado="acesa"
              dono="humano"
              t={clienteT}
              respiro={frame / 50}
            />
          </g>

          <g opacity={fade}>
            {ramoOp > 0.02 ? (
              <>
                <path
                  d={`M ${ramoA.x} ${ramoA.y} Q ${ramoC.x} ${ramoC.y} ${naQuad(ramoT).x.toFixed(1)} ${naQuad(ramoT).y.toFixed(1)}`}
                  fill="none"
                  stroke={KIN.gold}
                  strokeWidth={sw * 2.6}
                  opacity={0.16 * ramoOp}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${ramoA.x} ${ramoA.y} Q ${ramoC.x} ${ramoC.y} ${naQuad(ramoT).x.toFixed(1)} ${naQuad(ramoT).y.toFixed(1)}`}
                  fill="none"
                  stroke={KIN.gold}
                  strokeWidth={sw * 1.2}
                  opacity={ramoOp}
                  strokeLinecap="round"
                />
              </>
            ) : null}
            {opSobe > 0.02 ? (
              <circle cx={pSobe.x} cy={pSobe.y} r={9} fill={KIN.gold} opacity={opSobe} filter="url(#ngbGlow)" />
            ) : null}
            {opDesce > 0.02 ? (
              <circle cx={pDesce.x} cy={pDesce.y} r={9} fill={KIN.green} opacity={opDesce} filter="url(#ngbGlow)" />
            ) : null}
            {contato > 0.02 ? (
              <circle
                cx={ramoB.x}
                cy={ramoB.y}
                r={interpolate(contato, [0, 1], [46, 12], clamp)}
                fill="none"
                stroke={KIN.gold}
                strokeWidth={sw * 1.4}
                opacity={contato * 0.9}
              />
            ) : null}
            <Avatar
              x={p.humanoX}
              y={p.humanoY - ricoHum * 5}
              tam={112}
              estado={humanoEstado}
              dono="humano"
              t={humanoT}
              respiro={frame / 50}
            />
          </g>
        </svg>

        {flashOp > 0.004 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(38% 42% at ${(((p.troncoX - zx0) / p.zonaW) * 100).toFixed(1)}% ${(((p.troncoY - zy0) / p.zonaH) * 100).toFixed(1)}%, ${KIN.gold}, transparent 62%)`,
              opacity: flashOp,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />
        ) : null}
        <div style={{ position: "absolute", left: p.troncoX - zx0, top: p.troncoY - zy0, width: 0, height: 0, opacity: fade }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.impactFrame}
            colors={[KIN.gold, KIN.cyan]}
            count={12}
            spread={150}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
