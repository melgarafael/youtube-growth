import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { CONGELADO, corpo, POSES, Ramo, verificaArvoreDoRepo } from "./arvoreDoRepo";

const _viol = verificaArvoreDoRepo();
if (_viol.length) console.warn("[u8-04] arvoreDoRepo violado:", _viol.join(" · "));

export const G = {

  zona: { x: 1540, y: 40, w: 360, h: 200 },

  mask: { x: 1555, y: 55, w: 330, h: 170, std: 5 },

  ramo: { x: 1608, base: 206, topo: 72 },

  serra: { n: 4, amp: 4, meia: 12 },

  eixo: { x0: 1614, y0: 146, x1: 1758, y1: 139 },

  hub: { x: 1770, y: 138, r: 12 },

  man: { rx: 76, ry: 46, stub: 12, knob: 10 },
} as const;

export const aManivelaDoRamoSeparadoSchema = z.object({
  durF: z.number().default(70),

  impactFrame: z.number().default(57),
  transparent: z.boolean().default(true),
  fadeInF: z.number().default(5),

  fadeOutF: z.number().default(8),

  zonaX: z.number().default(1540),
  zonaY: z.number().default(40),
  zonaW: z.number().default(360),
  zonaH: z.number().default(200),

  corRamo: z.string().default(CONGELADO),
  corManivela: z.string().default(KIN.gold),
  corCasca: z.string().default(KIN.gold),

  haloLargoOp: z.number().default(0.36),
  haloCurtoOp: z.number().default(0.68),
  haloLargoStd: z.number().default(9),
  haloCurtoStd: z.number().default(4.5),
  haloLargoPx: z.number().default(26),
  haloCurtoPx: z.number().default(15),

  fRamo: z.number().default(0),
  durRamo: z.number().default(7),

  fEixo: z.number().default(2),
  durEixo: z.number().default(6),

  fEncaixe: z.number().default(8),
  durEncaixe: z.number().default(5),
  ricochetePx: z.number().default(3),

  fGira: z.number().default(18),

  acelF: z.number().default(3),

  framesPorVolta: z.number().default(10.7),

  durRecuo: z.number().default(4),
  fracRecuo: z.number().default(0.5),

  dentePx: z.number().default(12),
  denteW: z.number().default(30),
  swRamo: z.number().default(6),
  swManivela: z.number().default(6),

  swEixo: z.number().default(9.5),

  orbitaOp: z.number().default(0.2),
  swOrbita: z.number().default(2.2),

  rastroRad: z.number().default(0.95),
  rastroOp: z.number().default(0.34),
  swCasca: z.number().default(2.6),

  ghosts: z.number().default(2),
  ghostRad: z.number().default(0.34),
  shakePx: z.number().default(3),

  durFreada: z.number().default(5),

  recuoAngRad: z.number().default(0.1),

  angInicialRad: z.number().default(-0.75),
});

export type AManivelaDoRamoSeparadoProps = z.infer<typeof aManivelaDoRamoSeparadoSchema>;
export const aManivelaDoRamoSeparadoDefaults: AManivelaDoRamoSeparadoProps =
  aManivelaDoRamoSeparadoSchema.parse({});

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const naElipse = (a: number, rx: number, ry: number) => ({
  x: G.hub.x + rx * Math.cos(a),
  y: G.hub.y + ry * Math.sin(a),
});

const arcoD = (a0: number, a1: number, rx: number, ry: number, n = 26) => {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const q = naElipse(a, rx, ry);
    d += `${i === 0 ? "M" : "L"} ${q.x.toFixed(1)} ${q.y.toFixed(1)} `;
  }
  return d.trim();
};

const serraD = (x: number, y: number, n: number, amp: number, meia: number) => {
  const w = meia;
  let d = `M ${(x - w).toFixed(1)} ${y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    d += ` L ${(x - w + (i + 0.5) * ((2 * w) / n)).toFixed(1)} ${(y - amp).toFixed(1)}`;
    d += ` L ${(x - w + (i + 1) * ((2 * w) / n)).toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
};

const denteD = (x: number, yBase: number, h: number, w: number) => {
  const yt = yBase - h;
  const e = x - w * 0.5;
  const d0 = x + w * 0.4;
  const pt = x + w * 0.5;
  return (
    `M ${e.toFixed(1)} ${yBase.toFixed(1)} L ${e.toFixed(1)} ${yt.toFixed(1)} ` +
    `L ${d0.toFixed(1)} ${yt.toFixed(1)} L ${pt.toFixed(1)} ${((yBase + yt) / 2).toFixed(1)} ` +
    `L ${d0.toFixed(1)} ${yBase.toFixed(1)} Z`
  );
};

const Mecanismo: React.FC<{
  p: AManivelaDoRamoSeparadoProps;
  modo: "halo" | "tinta";
  engorda: number;

  pRamo: number; pEixo: number; pManivela: number; ang: number;
  dentes: number[]; escManivela: number; ricochete: number;
  velocidade: number; blurBoost: number;
}> = ({ p, modo, engorda, pRamo, pEixo, pManivela, ang, dentes, escManivela, ricochete, velocidade, blurBoost }) => {
  const halo = modo === "halo";
  const cRamo = halo ? KIN.bg : p.corRamo;
  const cMan = halo ? KIN.bg : p.corManivela;
  const cCasca = halo ? KIN.bg : p.corCasca;
  const sw = (base: number) => base + engorda;

  const c = corpo(POSES.ZONA);
  const rmL = G.ramo.base - G.ramo.topo;

  const ponta = naElipse(ang, G.man.rx, G.man.ry);

  const dx = -G.man.rx * Math.sin(ang);
  const dy = G.man.ry * Math.cos(ang);
  const nl = Math.hypot(dx, dy) || 1;
  const px = ponta.x + (dx / nl) * G.man.stub;
  const py = ponta.y + (dy / nl) * G.man.stub;

  return (
    <g>
      {pRamo > 0.004 && (
        <g transform={`translate(${G.ramo.x} ${G.ramo.base})`}>
          <Ramo
            c={c}
            de={{ x: 0, y: 0 }}
            para={{ x: 0, y: -rmL }}
            p={pRamo}
            arco={0}
            estado="congelado"
            cor={cRamo}
            sw={sw(p.swRamo)}
            op={halo ? 1 : 1}
          />
        </g>
      )}

      {pRamo > 0.92 && (
        <path
          d={serraD(G.ramo.x, G.ramo.topo, G.serra.n, G.serra.amp, G.serra.meia)}
          fill="none"
          stroke={cRamo}
          strokeWidth={sw(p.swRamo * 0.7)}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeOpacity={halo ? 1 : 0.78}
        />
      )}

      {dentes.map((frac, i) =>
        frac <= 0.02 ? null : (
          <path
            key={i}
            d={denteD(G.ramo.x, G.ramo.base - i * p.dentePx, p.dentePx * frac, p.denteW)}
            fill={halo ? KIN.bg : cCasca}
            fillOpacity={halo ? 1 : 0.3}
            stroke={cCasca}
            strokeWidth={sw(p.swCasca)}
            strokeLinejoin="round"
            strokeOpacity={halo ? 1 : 0.95}
          />
        ),
      )}

      {pEixo > 0.004 && (
        <g>
          <line
            x1={G.eixo.x0}
            y1={G.eixo.y0}
            x2={G.eixo.x0 + (G.eixo.x1 - G.eixo.x0) * pEixo}
            y2={G.eixo.y0 + (G.eixo.y1 - G.eixo.y0) * pEixo}
            stroke={cMan}
            strokeWidth={sw(p.swEixo)}
            strokeLinecap="round"
            strokeOpacity={halo ? 1 : 0.82}
          />
          <line
            x1={G.eixo.x0 + 6}
            y1={G.eixo.y0 - 13}
            x2={G.eixo.x0 + 6}
            y2={G.eixo.y0 + 13}
            stroke={cMan}
            strokeWidth={sw(p.swEixo * 0.55)}
            strokeLinecap="round"
            strokeOpacity={halo ? 1 : 0.9 * pEixo}
          />
        </g>
      )}

      {pManivela > 0.004 && (
        <g
          transform={
            `translate(${(G.hub.x + ricochete).toFixed(2)} ${(G.hub.y - ricochete * 0.6).toFixed(2)}) ` +
            `scale(${escManivela.toFixed(3)}) translate(${-G.hub.x} ${-G.hub.y})`
          }
          opacity={pManivela}
        >
          {!halo && (
            <path
              d={arcoD(0, Math.PI * 2, G.man.rx, G.man.ry)}
              fill="none"
              stroke={cMan}
              strokeWidth={p.swOrbita}
              strokeOpacity={p.orbitaOp}
              strokeDasharray="7 9"
            />
          )}

          {!halo && velocidade > 0.02 && (
            <path
              d={arcoD(ang - p.rastroRad * velocidade * blurBoost, ang, G.man.rx, G.man.ry, 14)}
              fill="none"
              stroke={cMan}
              strokeWidth={G.man.knob * 1.1}
              strokeLinecap="round"
              strokeOpacity={p.rastroOp * velocidade}
            />
          )}

          {!halo &&
            velocidade > 0.02 &&
            Array.from({ length: Math.max(0, Math.round(p.ghosts)) }, (_, k) => {
              const rec = ang - (k + 1) * p.ghostRad * velocidade * blurBoost;
              const g = naElipse(rec, G.man.rx, G.man.ry);
              return (
                <line
                  key={`gh${k}`}
                  x1={G.hub.x}
                  y1={G.hub.y}
                  x2={g.x}
                  y2={g.y}
                  stroke={cMan}
                  strokeWidth={p.swManivela * (0.85 - k * 0.18)}
                  strokeLinecap="round"
                  strokeOpacity={(0.2 - k * 0.07) * velocidade}
                />
              );
            })}

          <line
            x1={G.hub.x}
            y1={G.hub.y}
            x2={ponta.x}
            y2={ponta.y}
            stroke={cMan}
            strokeWidth={sw(p.swManivela)}
            strokeLinecap="round"
            strokeOpacity={halo ? 1 : 0.95}
          />
          <line
            x1={ponta.x}
            y1={ponta.y}
            x2={px}
            y2={py}
            stroke={cMan}
            strokeWidth={sw(p.swManivela * 0.85)}
            strokeLinecap="round"
            strokeOpacity={halo ? 1 : 0.95}
          />
          <circle
            cx={px}
            cy={py}
            r={G.man.knob + engorda * 0.5}
            fill={halo ? KIN.bg : "none"}
            stroke={cMan}
            strokeWidth={sw(p.swManivela * 0.8)}
            strokeOpacity={halo ? 1 : 0.95}
          />
          <circle
            cx={G.hub.x}
            cy={G.hub.y}
            r={G.hub.r + engorda * 0.5}
            fill={halo ? KIN.bg : "none"}
            stroke={cMan}
            strokeWidth={sw(p.swManivela * 0.8)}
            strokeOpacity={halo ? 1 : 0.95}
          />
          {!halo && <circle cx={G.hub.x} cy={G.hub.y} r={3.4} fill={cMan} fillOpacity={0.9} />}
        </g>
      )}
    </g>
  );
};

export const MotionAManivelaDoRamoSeparado: React.FC<AManivelaDoRamoSeparadoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const last = p.durF - 1;

  const fadeIn = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const fadeOut = interpolate(frame, [last - p.fadeOutF, last], [1, 0], clamp);
  const fade = fadeIn * fadeOut;

  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shakePx, pulse: 0.1, flashDur: 5 });
  const flashPara = bump(frame, p.impactFrame - 1, 2);
  const flashEncaixe = bump(frame, p.fEncaixe - 1, 2);

  const pRamo = interpolate(frame, [p.fRamo, p.fRamo + p.durRamo], [0, 1], { ...clamp, easing: SUCK });
  const suck = 1 - pRamo;
  const pEixo = interpolate(frame, [p.fEixo, p.fEixo + p.durEixo], [0, 1], { ...clamp, easing: SUCK });

  const enc = interpolate(frame, [p.fEncaixe - p.durEncaixe, p.fEncaixe], [0, 1], { ...clamp, easing: SNAP });
  const escManivela = 0.62 + 0.38 * enc;

  const ric =
    frame < p.fEncaixe || frame > p.fEncaixe + 8
      ? 0
      : Math.sin((frame - p.fEncaixe) * 1.5) *
        p.ricochetePx *
        interpolate(frame - p.fEncaixe, [0, 8], [1, 0], clamp);

  const fParada = p.impactFrame;
  const fase = (f: number) => {
    if (f <= p.fGira) return 0;
    const t = Math.min(f, fParada) - p.fGira;
    const a = Math.max(0.001, p.acelF);
    const eff = t <= a ? (t * t) / (2 * a) : t - a / 2;
    return eff / Math.max(0.001, p.framesPorVolta);
  };
  const faseAgora = fase(frame);

  const velocidade =
    frame <= p.fGira
      ? 0
      : frame <= fParada
        ? Math.min(1, (frame - p.fGira) / Math.max(0.001, p.acelF))
        : interpolate(frame, [fParada, fParada + p.durFreada], [1, 0], { ...clamp, easing: OUT });

  const voltaVira = Math.floor(faseAgora) !== Math.floor(fase(frame - 1));
  const blurBoost = 1 + (voltaVira ? 0.9 : 0);

  const recuoAng =
    frame < p.impactFrame || frame > p.impactFrame + 10
      ? 0
      : -Math.sin((frame - p.impactFrame) * 0.62) *
        p.recuoAngRad *
        interpolate(frame - p.impactFrame, [0, 10], [1, 0], clamp);
  const ang = p.angInicialRad + faseAgora * Math.PI * 2 + recuoAng;

  const recuo = interpolate(frame, [p.impactFrame, p.impactFrame + p.durRecuo], [1, p.fracRecuo], {
    ...clamp,
    easing: OUT,
  });
  const nDentes = Math.ceil(fase(fParada)) + 1;
  const dentes = Array.from({ length: nDentes }, (_, i) => {
    const cheio = Math.max(0, Math.min(1, faseAgora - i));

    return cheio >= 1 ? 1 : cheio * (frame >= p.impactFrame ? recuo : 1);
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter
            id="mv-fea"
            filterUnits="userSpaceOnUse"
            x={p.zonaX - 20}
            y={p.zonaY - 20}
            width={p.zonaW + 40}
            height={p.zonaH + 40}
          >
            <feGaussianBlur stdDeviation={G.mask.std} />
          </filter>
          <mask id="mv-zona" maskUnits="userSpaceOnUse" x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH}>
            <rect x={G.mask.x} y={G.mask.y} width={G.mask.w} height={G.mask.h} fill="#fff" filter="url(#mv-fea)" />
          </mask>

          <filter id="mv-halL" filterUnits="userSpaceOnUse" x={1500} y={0} width={440} height={300}>
            <feGaussianBlur stdDeviation={p.haloLargoStd} />
          </filter>
          <filter id="mv-halC" filterUnits="userSpaceOnUse" x={1500} y={0} width={440} height={300}>
            <feGaussianBlur stdDeviation={p.haloCurtoStd} />
          </filter>
          <filter id="mv-glow" filterUnits="userSpaceOnUse" x={1500} y={0} width={440} height={300}>
            <feGaussianBlur stdDeviation={2.6} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="mv-flash">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.55} />
            <stop offset="42%" stopColor="#FFE9BE" stopOpacity={0.26} />
            <stop offset="100%" stopColor="#FFE9BE" stopOpacity={0} />
          </radialGradient>
        </defs>

        <g mask="url(#mv-zona)">
          <g
            opacity={fade}
            transform={
              `translate(${(imp.shakeX + suck * 26).toFixed(2)} ${(imp.shakeY - suck * 14).toFixed(2)})`
            }
          >
            <g filter="url(#mv-halL)" opacity={p.haloLargoOp}>
              <Mecanismo
                p={p} modo="halo" engorda={p.haloLargoPx}
                pRamo={pRamo} pEixo={pEixo} pManivela={enc} ang={ang} dentes={dentes}
                escManivela={escManivela} ricochete={ric} velocidade={velocidade} blurBoost={blurBoost}
              />
            </g>
            <g filter="url(#mv-halC)" opacity={p.haloCurtoOp}>
              <Mecanismo
                p={p} modo="halo" engorda={p.haloCurtoPx}
                pRamo={pRamo} pEixo={pEixo} pManivela={enc} ang={ang} dentes={dentes}
                escManivela={escManivela} ricochete={ric} velocidade={velocidade} blurBoost={blurBoost}
              />
            </g>

            <g filter="url(#mv-glow)">
              <Mecanismo
                p={p} modo="tinta" engorda={0}
                pRamo={pRamo} pEixo={pEixo} pManivela={enc} ang={ang} dentes={dentes}
                escManivela={escManivela} ricochete={ric} velocidade={velocidade} blurBoost={blurBoost}
              />
            </g>

            {flashEncaixe > 0.01 && (
              <circle cx={G.hub.x} cy={G.hub.y} r={70} fill="url(#mv-flash)" opacity={flashEncaixe} />
            )}
            {flashPara > 0.01 && (
              <>
                <circle cx={G.hub.x} cy={G.hub.y} r={92} fill="url(#mv-flash)" opacity={flashPara} />
                <circle
                  cx={G.ramo.x}
                  cy={G.ramo.base - 2 * p.dentePx}
                  r={54}
                  fill="url(#mv-flash)"
                  opacity={flashPara * 0.8}
                />
              </>
            )}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
