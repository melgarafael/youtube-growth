import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, SUCK, SNAP, OUT, useImpact, Flash, Ricochet, Vignette } from "./fx";
import { Glifo } from "./glifosV2";
import {
  Chassi,
  POSE_FULL,
  mover,
  paraTela,
  centroBaia,
  respiro,
  RESPIRO_HZ,
  CS,
  type EstadoBaia,
} from "./chassiSoVendas";

export const oChassiInterceptaSchema = z.object({
  durF: z.number().default(222),

  impactFrame: z.number().default(176),

  transparent: z.boolean().default(true),

  scrimOp: z.number().default(1),

  fadeOutF: z.number().default(0),

  cx: z.number().default(960),
  cy: z.number().default(540),

  baloes: z.number().default(7),
  baloesAbsorvidos: z.number().default(4),

  rotulo: z.string().default(""),
});

export const oChassiInterceptaDefaults = oChassiInterceptaSchema.parse({});

type P = z.infer<typeof oChassiInterceptaSchema>;

const F_CONTATO = 13;
const F_BAIAS = 24;
const F_PAREDE = 62;
const F_TOCO = 73;
const F_MEDE = 88;
const F_ABSORVE = 105;
const F_PARADA = 143;
const F_PARADA_FIM = 149;
const N_BAIAS = 6;
const BUS_DUR = 34;

const BAL = [
  { dx: -0.52, dy: -0.30, r: 0.44 },
  { dx: 0.34, dy: -0.48, r: 0.38 },
  { dx: 0.58, dy: 0.18, r: 0.42 },
  { dx: -0.18, dy: 0.52, r: 0.40 },
  { dx: -0.62, dy: 0.34, r: 0.34 },
  { dx: 0.12, dy: -0.02, r: 0.46 },
  { dx: 0.40, dy: 0.56, r: 0.32 },
];

const Balao: React.FC<{ x: number; y: number; r: number; op: number; blur?: number }> = ({
  x, y, r, op, blur = 0,
}) => (
  <g opacity={op} filter={blur > 0.4 ? "url(#ociBlur)" : undefined}>
    <ellipse cx={x} cy={y} rx={r * 1.06} ry={r * 0.94} fill={KIN.red} opacity={0.09} filter="url(#ociBlur)" />
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.88} fill={KIN.red} opacity={0.16} />
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.88} fill="none" stroke={KIN.red} strokeWidth={3.4} />
    <path
      d={`M${x - r * 0.34} ${y + r * 0.78}l${r * 0.2} ${r * 0.3}l${r * 0.24} -${r * 0.22}`}
      fill="none"
      stroke={KIN.red}
      strokeWidth={2.6}
      strokeLinejoin="round"
    />
  </g>
);

export const MotionOChassiIntercepta: React.FC<P> = ({
  durF,
  impactFrame,
  scrimOp,
  fadeOutF,
  cx,
  cy,
  baloes,
  baloesAbsorvidos,
  rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fOsc =
    frame < F_PARADA ? frame : frame < F_PARADA_FIM ? F_PARADA : frame - (F_PARADA_FIM - F_PARADA);

  const imp = useImpact(frame, fps, impactFrame, { shake: 3, pulse: 0.14 });
  const bat = useImpact(frame, fps, F_CONTATO, { shake: 4, pulse: 0.06, flashDur: 5 });

  const sobe = interpolate(frame, [5, F_CONTATO], [1, 0], { ...clamp, easing: OUT });
  const pose = mover(POSE_FULL, cx, cy + 900 * sobe);
  const nasce = interpolate(frame, [2, 12], [0, 1], { ...clamp, easing: SNAP });
  const paredes = interpolate(frame, [8, 18], [0, 1], { ...clamp, easing: SNAP });
  const trilhoOn = interpolate(frame, [2, 10], [0, 1], clamp);
  const busOn = interpolate(frame, [16, 26], [0, 1], clamp);
  const corpoOp = interpolate(frame, [0, 2], [0, 1], clamp);

  const acende = Array.from({ length: N_BAIAS }, (_, i) =>
    interpolate(frame, [F_BAIAS + i * 4, F_BAIAS + i * 4 + 12], [0, 1], { ...clamp, easing: SUCK }),
  );
  const estados: EstadoBaia[] = Array.from({ length: N_BAIAS }, () => "acesa" as EstadoBaia);

  const p = interpolate(frame, [impactFrame, impactFrame + BUS_DUR], [0, 1], clamp);
  const pulsoVivo = frame >= impactFrame && p < 1;
  const forcaEm = (t: number) => Math.max(0, 1 - t * 1.1);

  const fracBaia = Array.from({ length: N_BAIAS }, (_, i) => {
    const c = centroBaia(i, N_BAIAS);
    return (c.y - CS.bus.y0) / (CS.bus.y1 - CS.bus.y0);
  });

  const tRola = interpolate(frame, [0, F_CONTATO], [0, 1], { ...clamp, easing: OUT });
  const mx = 1855 + (1680 - 1855) * tRola;
  const my = 170 + (380 - 170) * tRola;
  const mr = 100 + 24 * tRola;
  const rolagem = tRola * 1.9 + Math.max(0, fOsc - F_CONTATO) * 0.004;
  const massaShake = frame >= F_CONTATO ? bat.shakeX : 0;

  const alvos = [5, 4, 3, 2].map((i) => paraTela(pose, centroBaia(i, N_BAIAS)));
  const saem = [3, 5, 1, 6].slice(0, Math.max(0, Math.min(baloes, baloesAbsorvidos)));

  const busIni = paraTela(pose, { x: CS.bus.x, y: CS.bus.y0 });
  const busFim = paraTela(pose, { x: CS.bus.x, y: CS.bus.y1 });
  const tF = interpolate(frame, [impactFrame - 18, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const fx0 = busIni.x - 70;
  const fy0 = -70;
  const faiscaX = fx0 + (busIni.x - fx0) * tF;
  const faiscaY = fy0 + (busIni.y - fy0) * tF;
  const faiscaVis = frame >= impactFrame - 18 && frame < impactFrame;
  const noVivo = frame >= impactFrame;
  const noResp = respiro(fOsc, fps, 0.22, true);

  const opParede = interpolate(frame, [F_PAREDE, F_PAREDE + 9], [0, 1], clamp);
  const tToco = interpolate(frame, [F_TOCO, F_TOCO + 9], [0, 1], { ...clamp, easing: SNAP });
  const medePulso = interpolate(frame, [F_MEDE, F_MEDE + 4, F_MEDE + 12], [0, 1, 0], clamp);

  const bordaEsq = paraTela(pose, { x: CS.carc.x + CS.carc.w / 2, y: CS.carc.y }).x + 8;

  const fadeDes = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF], [1, 0], clamp) : 1;
  const shakeX = imp.shakeX + bat.shakeX;
  const shakeY = imp.shakeY + bat.shakeY;

  return (
    <AbsoluteFill style={{ background: `rgba(11,13,18,${scrimOp})` }}>
      <Vignette color={KIN.gold} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: fadeDes }}>
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <defs>
            <GlowDefs id="ociGlow" std={3.4} />
            <filter id="ociBlur" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation={3.4} />
            </filter>
          </defs>

          {opParede > 0.01 ? (
            <g opacity={opParede}>
              {[390, 540, 690].map((sy) => (
                <Glifo key={sy} nome="silhueta" cor={KIN.gold} tam={112} x={66} y={sy} peso={2.4} opacidade={0.3} />
              ))}
              <line x1={150} x2={150} y1={296} y2={800} stroke={KIN.gold} strokeWidth={6} opacity={0.34} strokeLinecap="round" />
              {[445, 640].map((ty) => (
                <g key={ty} opacity={0.55 + 0.45 * medePulso}>
                  <line x1={162} x2={300} y1={ty} y2={ty} stroke={KIN.cyan} strokeWidth={2.6} />
                  <line x1={162} x2={162} y1={ty - 9 - 5 * medePulso} y2={ty + 9 + 5 * medePulso} stroke={KIN.cyan} strokeWidth={2.6} />
                  <line x1={300} x2={300} y1={ty - 9 - 5 * medePulso} y2={ty + 9 + 5 * medePulso} stroke={KIN.cyan} strokeWidth={2.6} />
                </g>
              ))}
            </g>
          ) : null}

          {tToco > 0.01 ? (
            <g>
              <line
                x1={bordaEsq}
                x2={bordaEsq - 62 * tToco}
                y1={cy}
                y2={cy}
                stroke={KIN.gold}
                strokeWidth={16}
                strokeLinecap="round"
                opacity={0.16}
              />
              <line
                x1={bordaEsq}
                x2={bordaEsq - 62 * tToco}
                y1={cy}
                y2={cy}
                stroke={KIN.gold}
                strokeWidth={5}
                strokeLinecap="round"
              />
              {frame >= F_TOCO + 8 && frame <= F_TOCO + 9 ? (
                <circle cx={bordaEsq - 62} cy={cy} r={7} fill={KIN.gold} filter="url(#ociGlow)" />
              ) : null}
            </g>
          ) : null}

          <Chassi
            pose={pose}
            estados={estados}
            acende={acende}
            glifos={["card", "whatsapp", "anel", "gradedias", "bloco", "peneira"]}
            nasce={nasce}
            paredes={paredes}
            trilhoOn={trilhoOn}
            busOn={busOn}
            pulsos={pulsoVivo ? [p] : []}
            pulse={imp.pulse}
            op={corpoOp}
          />

          {acende.map((a, i) => {
            if (a < 0.35) return null;
            const c = paraTela(pose, centroBaia(i, N_BAIAS));
            const fSync = impactFrame + BUS_DUR * fracBaia[i]!;
            const podeSincronizar = forcaEm(fracBaia[i]!) > 0.4;
            const s = podeSincronizar
              ? interpolate(frame, [fSync, fSync + 6], [0, 1], clamp)
              : 0;
            const own = Math.sin((2 * Math.PI * (0.42 + i * 0.13) * fOsc) / fps + i * 1.1);
            const com = Math.sin((2 * Math.PI * RESPIRO_HZ * fOsc) / fps);
            const v = own * (1 - s) + com * s;
            const r = 8 + 3.4 * v;
            return (
              <circle
                key={i}
                cx={c.x}
                cy={c.y}
                r={r}
                fill={s > 0.5 ? KIN.cyan : KIN.gold}
                opacity={(0.55 + 0.35 * v) * a}
                filter="url(#ociGlow)"
              />
            );
          })}

          <g transform={`translate(${massaShake} 0)`}>
            {BAL.slice(0, baloes).map((b, i) => {
              const ang = rolagem;
              const bx = b.dx * Math.cos(ang) - b.dy * Math.sin(ang);
              const by = b.dx * Math.sin(ang) + b.dy * Math.cos(ang);
              const k = saem.indexOf(i);
              if (k >= 0) {

                const f0 = F_ABSORVE + k * 3;
                const t = interpolate(frame, [f0, f0 + 16], [0, 1], { ...clamp, easing: SUCK });
                const alvo = alvos[k % alvos.length]!;
                const px = mx + bx * mr + (alvo.x - (mx + bx * mr)) * t;
                const py = my + by * mr + (alvo.y - (my + by * mr)) * t;
                const rr = mr * b.r * (1 - 0.88 * t);
                if (t >= 1) return null;
                return (
                  <g key={i}>
                    <Balao x={px} y={py} r={Math.max(3, rr)} op={1 - 0.15 * t} blur={t > 0.15 && t < 0.9 ? 1 : 0} />
                    {t > 0.55 ? (
                      <circle cx={px} cy={py} r={Math.max(3, 10 * t)} fill={KIN.gold} opacity={(t - 0.55) / 0.45} filter="url(#ociGlow)" />
                    ) : null}
                  </g>
                );
              }

              const tc = interpolate(frame, [F_ABSORVE + 6, F_ABSORVE + 26], [0, 1], { ...clamp, easing: SUCK });
              const chaoX = 1700 - 70 * tc - Math.max(0, fOsc - F_ABSORVE - 26) * 0.35;
              const chaoY = 985;
              const px = mx + bx * mr + (chaoX + (i - 2) * 74 - (mx + bx * mr)) * tc;
              const py = my + by * mr + (chaoY - (my + by * mr)) * tc;
              return <Balao key={i} x={px} y={py} r={mr * b.r * (1 - 0.42 * tc)} op={1} blur={tc > 0.1 && tc < 0.9 ? 1 : 0} />;
            })}
          </g>

          {faiscaVis ? (
            <g>
              <line
                x1={faiscaX - (busIni.x - fx0) * 0.09}
                y1={faiscaY - (busIni.y - fy0) * 0.09}
                x2={faiscaX}
                y2={faiscaY}
                stroke={KIN.cyan}
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.55}
                filter="url(#ociBlur)"
              />
              <circle cx={faiscaX} cy={faiscaY} r={9} fill={KIN.cyan} filter="url(#ociGlow)" />
            </g>
          ) : null}

          {noVivo ? (
            <circle
              cx={busIni.x + (busFim.x - busIni.x) * 0.06}
              cy={busIni.y}
              r={9 * noResp}
              fill={KIN.cyan}
              opacity={0.95}
              filter="url(#ociGlow)"
            />
          ) : null}

          {rotulo ? (
            <text
              x={cx}
              y={cy + 470}
              fill={KIN.gold}
              fontSize={34}
              fontFamily="Inter, system-ui, sans-serif"
              fontWeight={700}
              textAnchor="middle"
              style={{ paintOrder: "stroke", stroke: "rgba(7,9,14,0.85)", strokeWidth: 5 }}
            >
              {rotulo}
            </text>
          ) : null}
        </svg>

        <div style={{ position: "absolute", left: busIni.x - 960, top: busIni.y - 540, width: 1920, height: 1080 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.cyan, KIN.gold]} count={12} spread={120} />
        </div>
      </AbsoluteFill>
      <Flash opacity={Math.max(imp.flash, bat.flash * 0.7)} color="#FFFFFF" at={`${(busIni.x / 1920) * 100}% 50%`} />
    </AbsoluteFill>
  );
};
