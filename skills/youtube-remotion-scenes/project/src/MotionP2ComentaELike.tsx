import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

export const comentaELikeSchema = z.object({
  durF: z.number().int().default(120),

  transparent: z.boolean().default(true),

  zonaX: z.number().default(32),
  zonaY: z.number().default(32),
  zonaW: z.number().default(432),
  zonaH: z.number().default(456),

  abreF: z.number().int().default(11),

  fFecha: z.number().int().default(112),

  placaOp: z.number().default(0.94),

  fBalao: z.number().int().default(12),

  balaoF: z.number().int().default(7),

  tracoStagger: z.number().default(4),
  tracoF: z.number().int().default(6),

  fSeta: z.number().int().default(26),

  setaF: z.number().int().default(9),

  ricoSeta: z.number().default(16),

  fPilha: z.number().int().default(71),
  pilhaStagger: z.number().default(4),
  pilhaX: z.array(z.number()).default([208, 228, 246]),
  pilhaY: z.array(z.number()).default([192, 172, 154]),
  pilhaTam: z.array(z.number()).default([139, 114, 94]),
  pilhaOp: z.array(z.number()).default([0.8, 0.62, 0.46]),

  like: z.boolean().default(true),

  polegarF: z.number().int().default(10),

  afunda: z.number().default(3),

  anelRaio: z.number().default(74),
  anelF: z.number().int().default(13),

  impactFrame: z.number().int().default(88),
  shake: z.number().default(2.6),
  pulse: z.number().default(0.05),
  ricochetN: z.number().int().default(12),
  ricochetSpread: z.number().default(30),

  fPulsoFinal: z.number().int().default(108),

  fadeEntradaF: z.number().int().default(3),
  fadeSaidaF: z.number().int().default(0),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corPlaca: z.string().default("#0B0D12"),
  sw: z.number().default(3),
});

export const comentaELikeDefaults = comentaELikeSchema.parse({});

const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const BASE = { w: 432, h: 456 };
const PLACA = { r: 20, pad: 26 };
const BAL = { x: 184, y: 214, tam: 170 };

const TRACOS: Array<[number, number, number]> = [
  [178, 132, 236],
  [200, 132, 218],
  [222, 132, 186],
];
const SETA = { x: 184, y0: 292, yHit: 418 };
const SILL = { y: 424, x1: 48, x2: 384 };
const SOQ = { x: 340, y: 84, lado: 104 };
const ORIG_POLEGAR = { x: 240, y: 168 };
const ID = "p2ce";

export const MotionP2ComentaELike: React.FC<z.infer<typeof comentaELikeSchema>> = ({
  durF, transparent, zonaX, zonaY, zonaW, zonaH,
  abreF, fFecha, placaOp,
  fBalao, balaoF, tracoStagger, tracoF,
  fSeta, setaF, ricoSeta,
  fPilha, pilhaStagger, pilhaX, pilhaY, pilhaTam, pilhaOp,
  like, polegarF, afunda, anelRaio, anelF,
  impactFrame, shake, pulse, ricochetN, ricochetSpread,
  fPulsoFinal, fadeEntradaF, fadeSaidaF,
  corCorpo, corPulso, corPlaca, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const k = Math.min(zonaW / BASE.w, zonaH / BASE.h);
  const cx = BASE.w / 2;
  const cy = BASE.h / 2;

  const fadeIn = fadeEntradaF > 0 ? ip(frame, [0, fadeEntradaF], [0, 1], OUT) : 1;
  const fadeOut = fadeSaidaF > 0 ? ip(frame, [durF - fadeSaidaF, durF - 1], [1, 0], OUT) : 1;
  const fade = Math.min(fadeIn, fadeOut);

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: 9 });

  const abreSy = ip(frame, [0, abreF], [0.08, 1], SNAP);
  const abreSx = ip(frame, [0, abreF], [0.5, 1], SUCK);
  const fecha = fFecha >= 0 ? ip(frame, [fFecha, durF - 1], [0, 1], SUCK) : 0;
  const placaSx = abreSx * (1 - 0.94 * fecha);
  const placaSy = abreSy * (1 - 0.92 * fecha);
  const vivo = (1 - fecha) * fade;

  const balaoS = ip(frame, [fBalao, fBalao + balaoF], [0.55, 1], SNAP);
  const balaoDy = ip(frame, [fBalao, fBalao + balaoF], [-26, 0], SUCK);
  const balaoOp = c01(ip(frame, [fBalao, fBalao + 3], [0, 1]));

  const setaIni = fSeta - setaF;
  const setaY0 = ip(frame, [setaIni, fSeta], [SETA.y0, SETA.yHit], SUCK);
  const bounce =
    frame >= fSeta
      ? interpolate(frame - fSeta, [0, 3, 7, 11, 16], [0, -ricoSeta, 0, -ricoSeta * 0.36, 0], clamp)
      : 0;
  const setaY = setaY0 + bounce;
  const setaYAnt =
    ip(frame - 1, [setaIni, fSeta], [SETA.y0, SETA.yHit], SUCK) +
    (frame - 1 >= fSeta
      ? interpolate(frame - 1 - fSeta, [0, 3, 7, 11, 16], [0, -ricoSeta, 0, -ricoSeta * 0.36, 0], clamp)
      : 0);

  const setaBlur = Math.min(7, Math.abs(setaY - setaYAnt) / 3.2) * (frame < fSeta ? 1 : 0.12);
  const setaOp = c01(ip(frame, [setaIni, setaIni + 3], [0, 1])) * (frame > fSeta + 18 ? 0.78 : 1);

  const sill = interpolate(frame - fSeta, [-1, 0, 6], [0, 1, 0], clamp);

  const pilhaOn = fPilha >= 0;
  const pilha = [0, 1, 2].map((i) => {
    const ini = fPilha + pilhaStagger * i;
    const px = pilhaX[i] ?? 208;
    const py = pilhaY[i] ?? 192;
    const prog = (f: number) => ip(f, [ini, ini + 8], [0, 1], SNAP);
    const p = prog(frame);
    const pAnt = prog(frame - 1);
    const dx = (px - BAL.x) * (p - pAnt);
    const dy = (py - BAL.y) * (p - pAnt);
    return {
      x: BAL.x + (px - BAL.x) * p,
      y: BAL.y + (py - BAL.y) * p,
      s: ip(frame, [ini, ini + 8], [0.5, 1], SNAP),
      op: c01(ip(frame, [ini, ini + 4], [0, pilhaOp[i] ?? 0.6])),
      blur: Math.min(6, Math.hypot(dx, dy) / 2.2),
      tam: pilhaTam[i] ?? 120,
    };
  });

  const polIni = impactFrame - polegarF;
  const polP = ip(frame, [polIni, impactFrame], [0, 1], SUCK);
  const polPAnt = ip(frame - 1, [polIni, impactFrame], [0, 1], SUCK);
  const polX = ORIG_POLEGAR.x + (SOQ.x - ORIG_POLEGAR.x) * polP;
  const polY = ORIG_POLEGAR.y + (SOQ.y - ORIG_POLEGAR.y) * polP;
  const polBlur = Math.min(6, Math.hypot(SOQ.x - ORIG_POLEGAR.x, SOQ.y - ORIG_POLEGAR.y) * (polP - polPAnt) / 2.2);
  const polS = ip(frame, [polIni, impactFrame], [0.45, 1], SNAP);
  const polOp = c01(ip(frame, [polIni, polIni + 3], [0, 1]));
  const soqOp = c01(ip(frame, [polIni - 2, polIni + 4], [0, 1]));
  const inverte = c01(ip(frame, [impactFrame, impactFrame + 3], [0, 1], OUT));
  const sink = ip(frame, [impactFrame, impactFrame + 2, impactFrame + 10], [0, afunda, afunda * 0.5], OUT);
  const bloom = interpolate(frame - impactFrame, [0, 2, 15], [0, 0.9, 0], clamp);
  const aneis = [0, 1].map((i) => {
    const f0 = impactFrame + i * 4;
    return {
      r: ip(frame, [f0, f0 + anelF], [10, anelRaio], OUT),
      op: interpolate(frame - f0, [0, 1, anelF], [0, 0.72, 0], clamp),
    };
  });

  const pulsoFinal =
    fPulsoFinal >= 0
      ? interpolate(frame - fPulsoFinal, [0, 4, 10], [0, 0.06, 0], clamp)
      : 0;

  const respira = 1 + imp.pulse + pulsoFinal;
  const placaT =
    `translate(${cx},${cy}) scale(${placaSx * respira},${placaSy * respira}) translate(${-cx},${-cy})`;
  const conteudoOp = vivo;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: zonaX,
          top: zonaY,
          width: zonaW,
          height: zonaH,
          overflow: "hidden",
          borderRadius: PLACA.r * k,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: SILL.x1 * k,
            top: (SETA.yHit + 6) * k,
            width: 2,
            height: 2,
            opacity: conteudoOp * 0.9,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={fSeta}
            colors={[corCorpo, corPulso]}
            count={10}
            spread={22}
          />
        </div>
        {like ? (
          <div
            style={{
              position: "absolute",
              left: SOQ.x * k,
              top: SOQ.y * k,
              width: 2,
              height: 2,
              opacity: conteudoOp,
            }}
          >
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={impactFrame}
              colors={[corCorpo, corPulso]}
              count={ricochetN}
              spread={ricochetSpread}
            />
          </div>
        ) : null}
      </div>

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id={`${ID}-zona`}>
            <rect x={0} y={0} width={BASE.w} height={BASE.h} rx={PLACA.r} />
          </clipPath>
          <clipPath id={`${ID}-clip`}>
            <rect x={0} y={0} width={BASE.w} height={BASE.h} rx={PLACA.r} />
          </clipPath>
          <filter id={`${ID}-feather`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={11} />
          </filter>
          <filter id={`${ID}-bloom`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={9} />
          </filter>
        </defs>

        <g transform={`translate(${zonaX},${zonaY}) scale(${k})`}>
         <g clipPath={`url(#${ID}-zona)`}>
          <g transform={`translate(${imp.shakeX},${imp.shakeY})`}>
            <g transform={placaT}>
              <rect
                x={-8}
                y={-8}
                width={BASE.w + 16}
                height={BASE.h + 16}
                rx={PLACA.r + 8}
                fill={corPlaca}
                opacity={conteudoOp * placaOp * 0.55}
                filter={`url(#${ID}-feather)`}
              />
              <rect
                x={0}
                y={0}
                width={BASE.w}
                height={BASE.h}
                rx={PLACA.r}
                fill={corPlaca}
                opacity={conteudoOp * placaOp}
              />
              <rect
                x={1}
                y={1}
                width={BASE.w - 2}
                height={BASE.h - 2}
                rx={PLACA.r - 1}
                fill="none"
                stroke={corCorpo}
                strokeOpacity={conteudoOp * 0.3}
                strokeWidth={2}
              />

              <g clipPath={`url(#${ID}-clip)`} opacity={conteudoOp}>
                {sill > 0.02 ? (
                  <>
                    <line
                      x1={SILL.x1}
                      y1={SILL.y}
                      x2={SILL.x2}
                      y2={SILL.y}
                      stroke={corCorpo}
                      strokeOpacity={sill * 0.34}
                      strokeWidth={sw + 14}
                      strokeLinecap="round"
                    />
                    <ellipse
                      cx={SETA.x}
                      cy={SILL.y}
                      rx={54 + sill * 26}
                      ry={16 + sill * 10}
                      fill={corCorpo}
                      fillOpacity={sill * 0.3}
                    />
                  </>
                ) : null}
                <line
                  x1={SILL.x1}
                  y1={SILL.y}
                  x2={SILL.x2}
                  y2={SILL.y}
                  stroke={corCorpo}
                  strokeOpacity={0.22 + sill * 0.78}
                  strokeWidth={sw + sill * 3}
                  strokeLinecap="round"
                />

                {pilhaOn
                  ? pilha.map((b, i) =>
                      b.op <= 0.02 ? null : (
                        <g
                          key={`pl${i}`}
                          opacity={b.op}
                          style={b.blur > 0.06 ? { filter: `blur(${b.blur}px)` } : undefined}
                          transform={`translate(${b.x},${b.y}) scale(${b.s}) translate(${-b.x},${-b.y})`}
                        >
                          <Glifo nome="balao" cor={corCorpo} tam={b.tam} x={b.x} y={b.y} peso={1.5} />
                        </g>
                      ),
                    )
                  : null}

                {balaoOp > 0.02 ? (
                  <g
                    opacity={balaoOp}
                    transform={
                      `translate(${BAL.x},${BAL.y + balaoDy}) scale(${balaoS}) translate(${-BAL.x},${-BAL.y})`
                    }
                  >
                    <Glifo nome="balao" cor={corCorpo} tam={BAL.tam} x={BAL.x} y={BAL.y} peso={1.4} />
                    {TRACOS.map(([ty, x1, x2], i) => {
                      const L = x2 - x1;
                      const f0 = fBalao + 5 + tracoStagger * i;
                      const p = c01(ip(frame, [f0, f0 + tracoF], [0, 1], OUT));
                      return p <= 0.01 ? null : (
                        <line
                          key={`t${i}`}
                          x1={x1}
                          y1={ty}
                          x2={x2}
                          y2={ty}
                          stroke={corPulso}
                          strokeWidth={7}
                          strokeLinecap="round"
                          strokeDasharray={L}
                          strokeDashoffset={L * (1 - p)}
                        />
                      );
                    })}
                  </g>
                ) : null}

                {setaOp > 0.02 ? (
                  <g
                    opacity={setaOp}
                    style={setaBlur > 0.06 ? { filter: `blur(${setaBlur}px)` } : undefined}
                  >
                    <line
                      x1={SETA.x}
                      y1={setaY - 62}
                      x2={SETA.x}
                      y2={setaY}
                      stroke={corCorpo}
                      strokeWidth={8}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${SETA.x - 17} ${setaY - 19} L ${SETA.x} ${setaY} L ${SETA.x + 17} ${setaY - 19}`}
                      fill="none"
                      stroke={corCorpo}
                      strokeWidth={8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                ) : null}

                {like && soqOp > 0.02 ? (
                  <g opacity={soqOp}>
                    {aneis.map((a, i) =>
                      a.op <= 0.02 ? null : (
                        <circle
                          key={`an${i}`}
                          cx={SOQ.x}
                          cy={SOQ.y + sink}
                          r={a.r}
                          fill="none"
                          stroke={corPulso}
                          strokeOpacity={a.op}
                          strokeWidth={2.8}
                        />
                      ),
                    )}
                    {bloom > 0.02 ? (
                      <rect
                        x={SOQ.x - SOQ.lado / 2 - 9}
                        y={SOQ.y - SOQ.lado / 2 - 9 + sink}
                        width={SOQ.lado + 18}
                        height={SOQ.lado + 18}
                        rx={20}
                        fill="none"
                        stroke={corCorpo}
                        strokeOpacity={bloom}
                        strokeWidth={10}
                        filter={`url(#${ID}-bloom)`}
                      />
                    ) : null}
                    <rect
                      x={SOQ.x - SOQ.lado / 2}
                      y={SOQ.y - SOQ.lado / 2 + sink}
                      width={SOQ.lado}
                      height={SOQ.lado}
                      rx={14}
                      fill={corCorpo}
                      fillOpacity={inverte}
                      stroke={corCorpo}
                      strokeOpacity={0.85}
                      strokeWidth={sw}
                    />
                    <g
                      opacity={polOp}
                      style={polBlur > 0.06 ? { filter: `blur(${polBlur}px)` } : undefined}
                      transform={
                        `translate(${polX},${polY + sink * polP}) scale(${polS}) translate(${-polX},${-polY})`
                      }
                    >
                      <Glifo
                        nome="polegar"
                        cor={corCorpo}
                        tam={62}
                        x={polX}
                        y={polY}
                        peso={1.9}
                        opacidade={1 - inverte}
                      />
                      <Glifo
                        nome="polegar"
                        cor={corPlaca}
                        tam={62}
                        x={polX}
                        y={polY}
                        peso={2.1}
                        opacidade={inverte}
                      />
                    </g>
                  </g>
                ) : null}
              </g>
            </g>
          </g>
         </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
