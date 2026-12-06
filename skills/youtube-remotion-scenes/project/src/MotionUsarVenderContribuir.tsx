import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, SNAP, OUT, clamp, useImpact, GlowDefs } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Chassi, CS, type EstadoBaia, type Pose } from "./chassiSoVendas";
import { MaquinaVps, PontoStatus, lajeGeo, flutua, LajeDefs } from "./lajeVps";
import { Avatar } from "./avatarHumanoXIa";
import { Glifo } from "./glifosV2";

export const motionUsarVenderContribuirSchema = z.object({
  durF: z.number().default(324),
  impactFrame: z.number().default(305),
  transparent: z.boolean().default(true),

  x: z.number().default(0),
  y: z.number().default(0),
  w: z.number().default(540),
  h: z.number().default(450),
  scrimOp: z.number().default(0.92),
  fadeOutF: z.number().default(12),
  entradaF: z.number().default(0),

  fCopia1: z.number().default(12),
  fCopia2: z.number().default(43),
  fToque: z.number().default(57),
  fMoeda: z.number().default(60),
  fCostela: z.number().default(72),
  fPulso1: z.number().default(133),
  fPulso2: z.number().default(159),
  fPulso3: z.number().default(187),
  fPuxa: z.number().default(206),
  fEncosta: z.number().default(254),
  fCresce: z.number().default(290),
  fRespiroFim: z.number().default(308),

  lajeCx: z.number().default(250),
  lajeY: z.number().default(248),
  lajeW: z.number().default(300),
  lajeWCresce: z.number().default(340),
  chassiCx: z.number().default(242),
  chassiCy: z.number().default(172),
  chassiEscala: z.number().default(0.8),
  operadorX: z.number().default(78),
  operadorY: z.number().default(380),
  copia1X: z.number().default(186),
  copia1Y: z.number().default(380),
  copia2X: z.number().default(392),
  copia2Y: z.number().default(378),
  tileX: z.number().default(476),
  tileY: z.number().default(378),
  costelaX: z.number().default(452),
  costelaY: z.number().default(84),
});

export type MotionUsarVenderContribuirProps = z.infer<typeof motionUsarVenderContribuirSchema>;

export const motionUsarVenderContribuirDefaults: MotionUsarVenderContribuirProps = {
  durF: 324,
  impactFrame: 305,
  transparent: true,
  x: 0,
  y: 0,
  w: 540,
  h: 450,
  scrimOp: 0.92,
  fadeOutF: 12,
  entradaF: 0,
  fCopia1: 12,
  fCopia2: 43,
  fToque: 57,
  fMoeda: 60,
  fCostela: 72,
  fPulso1: 133,
  fPulso2: 159,
  fPulso3: 187,
  fPuxa: 206,
  fEncosta: 254,
  fCresce: 290,
  fRespiroFim: 308,
  lajeCx: 250,
  lajeY: 248,
  lajeW: 300,
  lajeWCresce: 340,
  chassiCx: 242,
  chassiCy: 172,
  chassiEscala: 0.8,
  operadorX: 78,
  operadorY: 380,
  copia1X: 186,
  copia1Y: 380,
  copia2X: 392,
  copia2Y: 378,
  tileX: 476,
  tileY: 378,
  costelaX: 452,
  costelaY: 84,
};

const GLIFOS = ["kanban", "chavedefenda", "agente", "medidor", "anel", "balao", "repo"];
const N = 7;
const N_COPIA = 6;

const corteAntes = () => {
  const { y0, y1, gap } = CS.faixa;
  const hb = (y1 - y0 - gap * (N - 1)) / N;
  return y0 + (N - 1) * (hb + gap) - gap / 2;
};
const CORTE_ANTES = corteAntes();
const CORTE_DEPOIS = CS.carc.y + CS.carc.h;

const p01 = (frame: number, f0: number, dur: number, easing?: (t: number) => number) =>
  interpolate(frame, [f0, f0 + dur], [0, 1], easing ? { ...clamp, easing } : clamp);

type P = { x: number; y: number };
const bez2 = (a: P, c: P, b: P, t: number): P => {
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
};
const bez3 = (a: P, c1: P, c2: P, b: P, t: number): P => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
    y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
  };
};
const lerpP = (a: P, b: P, t: number): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

const Fantasma: React.FC<{ c: P; larg: number; alt: number; op: number }> = ({ c, larg, alt, op }) =>
  op <= 0.01 ? null : (
    <rect
      x={c.x - larg / 2}
      y={c.y - alt / 2}
      width={larg}
      height={alt}
      rx={6}
      fill="none"
      stroke={KIN.gold}
      strokeWidth={2}
      opacity={op}
    />
  );

const Costela: React.FC<{
  c: P; alt: number; larg: number; esc: number; rot: number; traços: number; op: number; glow: string;
}> = ({ c, alt, larg, esc, rot, traços, op, glow }) => {
  if (op <= 0.01) return null;
  const hh = alt / 2;
  const hw = larg / 2;
  const trav = [-0.62, -0.2, 0.22, 0.64];
  return (
    <g
      opacity={op}
      transform={`translate(${c.x} ${c.y}) rotate(${rot}) scale(${esc})`}
      filter={glow}
    >
      <line x1={-hw} y1={-hh} x2={-hw} y2={hh} stroke={KIN.gold} strokeWidth={3.4} strokeLinecap="round" />
      <line x1={hw} y1={-hh} x2={hw} y2={hh} stroke={KIN.gold} strokeWidth={3.4} strokeLinecap="round" />
      {trav.map((f, i) => {
        const on = i + 1 <= traços - 2;
        return on ? (
          <line
            key={i}
            x1={-hw}
            y1={hh * f}
            x2={hw}
            y2={hh * f}
            stroke={KIN.gold}
            strokeWidth={2.6}
            strokeLinecap="round"
            opacity={0.95}
          />
        ) : null;
      })}
    </g>
  );
};

export const MotionUsarVenderContribuir: React.FC<MotionUsarVenderContribuirProps> = ({
  durF,
  impactFrame,
  x,
  y,
  w,
  h,
  scrimOp,
  fadeOutF,
  entradaF,
  fCopia1,
  fCopia2,
  fToque,
  fMoeda,
  fCostela,
  fPulso1,
  fPulso2,
  fPulso3,
  fPuxa,
  fEncosta,
  fCresce,
  fRespiroFim,
  lajeCx,
  lajeY,
  lajeW,
  lajeWCresce,
  chassiCx,
  chassiCy,
  chassiEscala,
  operadorX,
  operadorY,
  copia1X,
  copia1Y,
  copia2X,
  copia2Y,
  tileX,
  tileY,
  costelaX,
  costelaY,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = entradaF > 0 ? p01(frame, 0, entradaF, OUT) : 1;
  const fade = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1;
  const viva = entrada * fade;

  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.06 });
  const toque = useImpact(frame, fps, fToque, { shake: 2, pulse: 0.04 });
  const shakeX = imp.shakeX + toque.shakeX;
  const shakeY = imp.shakeY + toque.shakeY;

  const g = interpolate(frame, [fCresce, impactFrame], [0, 1], { ...clamp, easing: SNAP });

  const resp1 = frame < 30 ? 1 + 0.022 * Math.sin((Math.PI * frame) / 30) : 1;
  const resp2 =
    frame >= fRespiroFim ? 1 + 0.022 * Math.sin((Math.PI * (frame - fRespiroFim)) / 16) : 1;
  const respiro = resp1 * resp2 * (1 + imp.pulse);

  const dy = flutua(frame);
  const lw = lajeW + (lajeWCresce - lajeW) * g;
  const gl = lajeGeo(lajeCx, lajeY, lw);

  const absorve = p01(frame, fMoeda + 18, 10);
  const pulsoLaje = 1 + 0.05 * Math.sin(Math.PI * absorve) * (frame > fMoeda + 18 ? 1 : 0);

  const pose: Pose = { cx: chassiCx, cy: chassiCy, escala: chassiEscala, rot: -90 };
  const bodyLeft = chassiCx - (CS.h / 2) * chassiEscala;
  const yTopo = chassiCy - (CS.w / 2 - CS.carc.y) * chassiEscala;
  const yBase = chassiCy + (CS.w / 2 - CS.carc.y) * chassiEscala;
  const localCorte = CORTE_ANTES + (CORTE_DEPOIS - CORTE_ANTES) * g;
  const xCorte = chassiCx + (localCorte - CS.h / 2) * chassiEscala;
  const desliza = -16 * g;
  const xParede = xCorte + desliza;

  const estados: EstadoBaia[] = Array.from({ length: N }, () => "acesa");
  const acende = Array.from({ length: N }, (_, i) => (i === N - 1 ? g : 1));

  const t1 = p01(frame, fCopia1, 14, SUCK);
  const c1 = bez2({ x: chassiCx, y: chassiCy }, { x: 120, y: 300 }, { x: copia1X, y: copia1Y }, t1);
  const e1 = chassiEscala * (1 - 0.62 * t1);
  const viu1 = frame >= fCopia1;

  const t2 = p01(frame, fCopia2, 14, SUCK);
  const c2 = bez2({ x: chassiCx, y: chassiCy }, { x: 430, y: 300 }, { x: copia2X, y: copia2Y }, t2);
  const e2 = chassiEscala * (1 - 0.62 * t2);
  const viu2 = frame >= fCopia2;
  const tileAceso = p01(frame, fToque, 4);

  const tm = p01(frame, fMoeda, 18, OUT);
  const moeda = bez2({ x: tileX, y: tileY }, { x: 420, y: 330 }, { x: lajeCx + 5, y: gl.y + gl.h * 0.6 }, tm);
  const moedaOp = frame < fMoeda ? 0 : interpolate(tm, [0, 0.08, 0.86, 1], [0, 1, 1, 0], clamp);

  const tSobe = p01(frame, fCostela, 18, OUT);
  const suspensa: P = { x: costelaX, y: costelaY };
  const parede: P = { x: xParede, y: chassiCy };
  const subida = bez2({ x: copia1X, y: copia1Y - 20 }, { x: 480, y: 300 }, suspensa, tSobe);
  const tPuxa = p01(frame, fPuxa, fEncosta - fPuxa, SUCK);
  const posC = tPuxa > 0 ? lerpP(suspensa, parede, tPuxa) : subida;
  const chegou: number[] = [fPulso1, fPulso2, fPulso3].map((f) => (frame >= f + 18 ? 1 : 0));
  const traços = 3 + chegou.reduce((a, b) => a + b, 0);
  const fFecha = fPulso3 + 18;
  const ang = 1.6 * (Math.min(frame, fFecha) - fCostela) + 3.4 * Math.max(0, frame - fFecha);
  const rotC = ang * (1 - tPuxa);
  const escC = 0.6 + 0.4 * tPuxa;
  const opC = frame < fCostela ? 0 : frame >= fEncosta ? interpolate(frame, [fEncosta, fEncosta + 6], [1, 0], clamp) : 1;
  const altParede = yBase - yTopo;

  const tFio = p01(frame, fPulso1, 6, OUT);
  const fioOp = frame < fPulso1 ? 0 : interpolate(frame, [fEncosta, fEncosta + 12], [1, 0], clamp);
  const tenso = p01(frame, fPuxa, 12, OUT) * 0.4;
  const A0: P = { x: operadorX + 2, y: operadorY - 43 };
  const A1: P = { x: 20, y: 250 };
  const A2: P = { x: 48, y: 60 };
  const A3: P = { x: 190, y: 36 };
  const B1 = lerpP({ x: 330, y: 20 }, lerpP(A3, posC, 0.33), tenso);
  const B2 = lerpP({ x: 430, y: 30 }, lerpP(A3, posC, 0.66), tenso);
  const fioD =
    `M${A0.x} ${A0.y} C${A1.x} ${A1.y}, ${A2.x} ${A2.y}, ${A3.x} ${A3.y} ` +
    `C${B1.x} ${B1.y}, ${B2.x} ${B2.y}, ${posC.x} ${posC.y}`;
  const noFio = (u: number): P =>
    u < 0.5 ? bez3(A0, A1, A2, A3, u * 2) : bez3(A3, B1, B2, posC, (u - 0.5) * 2);
  const pulsos = [fPulso1, fPulso2, fPulso3].map((f) => p01(frame, f, 18, OUT));

  const acendeContorno = frame >= fEncosta && frame < fEncosta + 3 ? 1 : 0;

  const rico = p01(frame, impactFrame, 12, OUT);
  const flashPico = interpolate(frame - impactFrame, [0, 3, 10], [0, 0.55, 0], clamp);
  const flashToque = interpolate(frame - fToque, [0, 2, 8], [0, 0.5, 0], clamp);

  const scr0 = { x: gl.x0 - 42, y: yTopo - 36, w: gl.xf1 + 40 - (gl.x0 - 42), h: gl.pes[0]!.y1 + 34 - (yTopo - 36) };
  const tScrim = p01(frame, fCopia1, 51, OUT);
  const sc = {
    x: scr0.x + (x - scr0.x) * tScrim,
    y: scr0.y + (y - scr0.y) * tScrim,
    w: scr0.w + (w - scr0.w) * tScrim,
    h: scr0.h + (h - scr0.h) * tScrim,
  };

  const larg1 = CS.h * e1;
  const alt1 = CS.w * e1;
  const larg2 = CS.h * e2;
  const alt2 = CS.w * e2;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <ScrimBox
        x={sc.x}
        y={sc.y}
        w={sc.w}
        h={sc.h}
        fadeL={34}
        fadeR={28}
        fadeT={30}
        fadeB={28}
        op={scrimOp * viva}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="uvcG" std={2.6} />
          <GlowDefs id="uvcGF" std={5.5} />
          <LajeDefs id="uvcLaje" />
          <clipPath id="uvcZona">
            <rect x={x} y={y} width={w} height={h} />
          </clipPath>
          <clipPath id="uvcCorte">
            <rect x={x - 200} y={y - 200} width={xCorte + 200 - x} height={h + 400} />
          </clipPath>
          <radialGradient id="uvcFlash">
            <stop offset="0" stopColor="#FFF3D6" stopOpacity="0.9" />
            <stop offset="1" stopColor="#FFF3D6" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g clipPath="url(#uvcZona)" opacity={viva}>
          <g transform={`translate(${shakeX} ${shakeY})`}>
            <MaquinaVps
              g={gl}
              fase={frame >= impactFrame ? "cheia" : "acesa"}
              p={1}
              pulso={pulsoLaje}
              dy={dy}
              camara={0}
              modulo={false}
              chao={0}
              tPonto={0.5 + 0.5 * Math.sin((frame / fps) * 1.2 * Math.PI)}
              glow="url(#uvcLaje-glow)"
            />
            <g transform={`translate(0 ${dy})`}>
              {[0.3, 0.55, 0.8].map((f) => (
                <PontoStatus
                  key={f}
                  x={gl.xf0 + (gl.xf1 - gl.xf0) * f}
                  y={gl.yf - gl.h * 0.42}
                  r={4}
                  estado="travado"
                  t={0.5 + 0.5 * Math.sin((frame / fps) * 1.2 * Math.PI)}
                />
              ))}
              {g > 0.45 ? (
                <PontoStatus
                  x={gl.xf0 + (gl.xf1 - gl.xf0) * 0.94}
                  y={gl.yf - gl.h * 0.42}
                  r={4}
                  estado="travado"
                  t={1}
                  op={interpolate(g, [0.45, 0.8], [0, 1], clamp)}
                />
              ) : null}
            </g>

            <g
              transform={
                `translate(0 ${dy}) translate(${chassiCx} ${chassiCy}) ` +
                `scale(${respiro}) translate(${-chassiCx} ${-chassiCy})`
              }
            >
              <g transform={`translate(${desliza} 0)`}>
                <g clipPath="url(#uvcCorte)">
                  <Chassi
                    pose={pose}
                    estados={estados}
                    acende={acende}
                    glifos={GLIFOS}
                    nasce={1}
                    paredes={1}
                    trilhoOn={1}
                    busOn={1}
                    pulsos={[((frame % 90) / 90)]}
                    respiroOn={false}
                    glowId="uvcG"
                  />
                </g>
                <line
                  x1={xCorte}
                  y1={yTopo}
                  x2={xCorte}
                  y2={yBase}
                  stroke={KIN.gold}
                  strokeWidth={3.4}
                  strokeLinecap="round"
                  filter="url(#uvcG)"
                />
              </g>
              {acendeContorno > 0 ? (
                <rect
                  x={bodyLeft + desliza}
                  y={yTopo}
                  width={xParede - bodyLeft - desliza}
                  height={altParede}
                  rx={8}
                  fill="none"
                  stroke={KIN.gold}
                  strokeWidth={4}
                  opacity={0.9}
                  filter="url(#uvcGF)"
                />
              ) : null}
            </g>

            <g opacity={viu1 ? 1 : 0}>
              <Avatar
                x={operadorX}
                y={operadorY}
                tam={92}
                estado={t1 >= 0.98 ? "acesa" : "chega"}
                dono="humano"
                t={p01(frame, fCopia1, 8, SNAP)}
                respiro={frame / 50}
              />
              {t1 > 0.2 ? (
                <g
                  stroke={KIN.gold}
                  strokeWidth={3}
                  strokeLinecap="round"
                  fill="none"
                  opacity={0.85 * Math.min(1, t1 * 1.4)}
                >
                  <path d={`M${operadorX - 26} ${operadorY + 14} L${operadorX + 4} ${operadorY + 26}`} />
                  <path d={`M${operadorX + 26} ${operadorY + 14} L${operadorX + 6} ${operadorY + 26}`} />
                </g>
              ) : null}
            </g>

            {viu1 ? (
              <>
                {t1 < 1
                  ? [1, 2, 3, 4].map((k) => {
                      const tg = Math.max(0, t1 - k * 0.06);
                      const cg = bez2(
                        { x: chassiCx, y: chassiCy },
                        { x: 120, y: 300 },
                        { x: copia1X, y: copia1Y },
                        tg,
                      );
                      const eg = chassiEscala * (1 - 0.62 * tg);
                      return (
                        <Fantasma key={k} c={cg} larg={CS.h * eg} alt={CS.w * eg} op={0.22 - k * 0.045} />
                      );
                    })
                  : null}
                <Chassi
                  pose={{ cx: c1.x, cy: c1.y, escala: e1, rot: -90 }}
                  estados={Array.from({ length: N_COPIA }, () => "acesa")}
                  glifos={GLIFOS.slice(0, N_COPIA)}
                  nasce={1}
                  paredes={1}
                  trilhoOn={1}
                  busOn={1}
                  glowId="uvcG"
                  op={interpolate(t1, [0, 0.12], [0.35, 1], clamp)}
                />
              </>
            ) : null}
            {viu2 ? (
              <>
                {t2 < 1
                  ? [1, 2, 3, 4].map((k) => {
                      const tg = Math.max(0, t2 - k * 0.06);
                      const cg = bez2(
                        { x: chassiCx, y: chassiCy },
                        { x: 430, y: 300 },
                        { x: copia2X, y: copia2Y },
                        tg,
                      );
                      const eg = chassiEscala * (1 - 0.62 * tg);
                      return (
                        <Fantasma key={k} c={cg} larg={CS.h * eg} alt={CS.w * eg} op={0.22 - k * 0.045} />
                      );
                    })
                  : null}
                <Chassi
                  pose={{ cx: c2.x, cy: c2.y, escala: e2, rot: -90 }}
                  estados={Array.from({ length: N_COPIA }, () => "acesa")}
                  glifos={GLIFOS.slice(0, N_COPIA)}
                  nasce={1}
                  paredes={1}
                  trilhoOn={1}
                  busOn={1}
                  glowId="uvcG"
                  op={interpolate(t2, [0, 0.12], [0.35, 1], clamp)}
                />
              </>
            ) : null}

            {viu2 ? (
              <g opacity={Math.min(1, t2 * 2)}>
                <rect
                  x={tileX - 30}
                  y={tileY - 30}
                  width={60}
                  height={60}
                  rx={11}
                  fill={KIN.gold}
                  fillOpacity={0.13 * tileAceso}
                  stroke={tileAceso > 0.35 ? KIN.gold : "#5A6470"}
                  strokeWidth={2.8}
                  filter={tileAceso > 0.35 ? "url(#uvcG)" : undefined}
                />
                <Glifo
                  nome="avatar"
                  cor={tileAceso > 0.35 ? KIN.gold : "#5A6470"}
                  tam={36}
                  x={tileX}
                  y={tileY}
                  peso={1.9}
                />
              </g>
            ) : null}

            {moedaOp > 0.01 ? (
              <g opacity={moedaOp}>
                <circle cx={moeda.x} cy={moeda.y} r={17} fill={KIN.green} opacity={0.18} />
                <Glifo nome="moeda" cor={KIN.green} tam={30} x={moeda.x} y={moeda.y} peso={2.2} filtro="url(#uvcG)" />
              </g>
            ) : null}

            {fioOp > 0.01 ? (
              <g opacity={fioOp}>
                <path
                  d={fioD}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={2}
                  strokeOpacity={0.75}
                  pathLength={1000}
                  strokeDasharray={tFio < 1 ? 1000 : undefined}
                  strokeDashoffset={tFio < 1 ? 1000 * (1 - tFio) : undefined}
                  strokeLinecap="round"
                />
                {pulsos.map((u, i) =>
                  u <= 0 || u >= 1 ? null : (
                    <g key={i}>
                      <circle
                        cx={noFio(u).x}
                        cy={noFio(u).y}
                        r={14}
                        fill={KIN.cyan}
                        opacity={0.22 * Math.min(1, (1 - u) * 6)}
                      />
                      {[0, 1, 2, 3].map((k) => {
                        const uu = Math.max(0, u - k * 0.035);
                        const q = noFio(uu);
                        return (
                          <circle
                            key={k}
                            cx={q.x}
                            cy={q.y}
                            r={7 - k * 1.3}
                            fill={k === 0 ? "#DFF9FC" : KIN.cyan}
                            opacity={(1 - k * 0.22) * Math.min(1, (1 - u) * 6)}
                            filter={k === 0 ? "url(#uvcG)" : undefined}
                          />
                        );
                      })}
                    </g>
                  ),
                )}
              </g>
            ) : null}

            {opC > 0.01 ? (
              <>
                {tPuxa > 0.02 && tPuxa < 0.98
                  ? [1, 2].map((k) => {
                      const q = lerpP(suspensa, parede, Math.max(0, tPuxa - k * 0.05));
                      return (
                        <Costela
                          key={k}
                          c={q}
                          alt={altParede}
                          larg={32}
                          esc={(0.6 + 0.4 * tPuxa) * 0.98}
                          rot={rotC}
                          traços={traços}
                          op={opC * (0.2 - k * 0.07)}
                          glow="url(#uvcG)"
                        />
                      );
                    })
                  : null}
                <Costela
                  c={posC}
                  alt={altParede}
                  larg={32}
                  esc={escC}
                  rot={rotC}
                  traços={traços}
                  op={opC}
                  glow="url(#uvcG)"
                />
              </>
            ) : null}

            {flashToque > 0.01 ? (
              <circle cx={tileX} cy={tileY} r={90} fill="url(#uvcFlash)" opacity={flashToque} />
            ) : null}
            {flashPico > 0.01 ? (
              <circle cx={chassiCx + 20} cy={chassiCy} r={210} fill="url(#uvcFlash)" opacity={flashPico} />
            ) : null}
            {rico > 0.01 && rico < 1
              ? Array.from({ length: 10 }, (_, i) => {
                  const a = (i / 10) * Math.PI * 2 + 0.4;
                  const d = 20 + rico * 96;
                  return (
                    <circle
                      key={i}
                      cx={xParede - 6 + Math.cos(a) * d}
                      cy={chassiCy + Math.sin(a) * d * 0.7}
                      r={4.5 * (1 - rico)}
                      fill={i % 2 ? KIN.gold : KIN.green}
                      opacity={(1 - rico) * 0.9}
                    />
                  );
                })
              : null}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
