import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

const VB = { x: 76, y: 150, w: 410, h: 380 } as const;

export const BANCADA = {

  mesaY: 470,
  mesaX0: 90,
  mesaX1: 478,
  mesaSw: 4,
  peY: 512,
  cor: KIN.gold,

  peca: { w: 120, h: 80, sw: 3, r: 5, cor: KIN.cyan },

  tortas: [6, -9] as const,

  vao: { cor: KIN.red, picoF: 3, resto: 0.3 },
  pilhaIncl: 7,
  giroY: 18,
  respiroHz: 0.6,
  respiroAmp: 0.012,

  corpoOp: 0.85,
} as const;

type Pose = { x: number; y: number; rot: number; px: number; py: number };

const POSES: readonly Pose[] = [
  { x: 221, y: 390, rot: 0, px: 281, py: 470 },
  { x: 100, y: 390, rot: BANCADA.tortas[0], px: 220, py: 470 },
  { x: 350, y: 390, rot: BANCADA.tortas[1], px: 350, py: 470 },
  { x: 158, y: 306, rot: -4, px: 218, py: 386 },
  { x: 284, y: 306, rot: 5, px: 344, py: 386 },
  { x: 158, y: 222, rot: -6, px: 218, py: 302 },
  { x: 284, y: 222, rot: 8, px: 344, py: 302 },
];

export const pecaXY = (i: number): Pose => POSES[Math.max(0, Math.min(POSES.length - 1, i))];

const N_FASE = { nasce: 3, ou: 3, empilha: 7, mostra: 7 } as const;

const Peca: React.FC<{
  pose: Pose;

  t: number;

  posse: number;

  aresta: number;

  oco: boolean;
  glow: string;
  op: number;
}> = ({ pose, t, posse, aresta, oco, glow, op }) => {
  const { w, h, sw, r } = BANCADA.peca;

  const dy = interpolate(t, [0, 1], [-(pose.y - (VB.y + 20)), 0], { ...clamp, easing: SUCK });
  const blur = interpolate(t, [0, 0.55, 0.88, 1], [0, 2.4, 3.4, 0], clamp);
  const over = interpolate(t, [0.86, 1], [0.14, 0], clamp);
  return (
    <g
      opacity={op * interpolate(t, [0, 0.12], [0, 1], clamp)}
      transform={`rotate(${pose.rot} ${pose.px} ${pose.py}) translate(0 ${dy}) translate(${pose.x + w / 2} ${pose.y + h}) scale(${1 + over}) translate(${-(pose.x + w / 2)} ${-(pose.y + h)})`}
      style={blur > 0.05 ? { filter: `blur(${blur}px)` } : undefined}
    >
      {!oco && (
        <rect x={pose.x} y={pose.y} width={w} height={h} rx={r}
          fill={KIN.bg} opacity={BANCADA.corpoOp} />
      )}
      <rect x={pose.x} y={pose.y} width={w} height={h} rx={r} fill="none"
        stroke={BANCADA.peca.cor} strokeWidth={sw} vectorEffect="non-scaling-stroke"
        filter={`url(#${glow})`} />
      {posse > 0.01 && (
        <rect x={pose.x} y={pose.y} width={w} height={h} rx={r} fill="none"
          stroke={BANCADA.cor} strokeWidth={sw} vectorEffect="non-scaling-stroke"
          filter={`url(#${glow})`}
          style={{ clipPath: `inset(0 ${(1 - Math.min(1, posse)) * 100}% 0 0)` }} />
      )}
      {aresta > 0.01 && (
        <rect x={pose.x + 7} y={pose.y + 7} width={w - 14} height={h - 14} rx={r}
          fill="none" stroke={BANCADA.peca.cor} strokeWidth={2}
          vectorEffect="non-scaling-stroke" opacity={aresta * 0.8} />
      )}
    </g>
  );
};

export const Bancada: React.FC<{
  estado: number[];

  mesa?: number;
  posse?: number[];
  aresta?: number[];

  incl?: number;

  dupla?: boolean;

  vao?: number;

  escora?: number;

  juntas?: number;
  op?: number;
  uid: string;
}> = ({ estado, mesa = 1, posse, aresta, incl = 0, dupla = false, vao = 0, escora = 0, juntas = 0, op = 1, uid }) => {
  const { mesaX0, mesaX1, mesaY, mesaSw, peY } = BANCADA;
  const mx = interpolate(mesa, [0, 1], [mesaX0, mesaX1], clamp);
  const pivX = 281, pivY = mesaY;
  return (
    <g opacity={op}>
      <defs>
        <filter id={`${uid}-g`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation={2.6} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g transform={`rotate(${incl} ${pivX} ${pivY})`}>
        {estado.map((t, i) => (
          <Peca key={i} pose={pecaXY(i)} t={t} posse={dupla ? 1 : (posse?.[i] ?? 0)}
            aresta={dupla ? 0 : (aresta?.[i] ?? 0)} oco={false} glow={`${uid}-g`} op={1} />
        ))}

        {vao > 0.01 && !dupla && (
          <g opacity={vao}>
            <path d="M 341 470 L 341 391 L 347 392 L 352 470 Z" fill={BANCADA.vao.cor} opacity={0.55} />
            <path d="M 341 470 L 341 391 L 347 392 L 352 470 Z" fill="none"
              stroke={BANCADA.vao.cor} strokeWidth={3} vectorEffect="non-scaling-stroke"
              filter={`url(#${uid}-g)`} />
          </g>
        )}

        {juntas > 0.01 && !dupla && (
          <g opacity={juntas}>
            {[[218, 386], [344, 386], [281, 302]].map(([jx, jy], k) => (
              <circle key={k} cx={jx} cy={jy} r={7} fill="none" stroke={BANCADA.vao.cor}
                strokeWidth={3} vectorEffect="non-scaling-stroke" filter={`url(#${uid}-g)`} />
            ))}
          </g>
        )}
      </g>

      {!dupla && (
        <g>
          <rect x={mesaX0 - 8} y={mesaY - 9} width={Math.max(0, mx - mesaX0 + 16)} height={18}
            rx={9} fill={KIN.bg} opacity={BANCADA.corpoOp} />
          <line x1={mesaX0} y1={mesaY} x2={mx} y2={mesaY}
            stroke={BANCADA.cor} strokeWidth={14} strokeLinecap="round"
            vectorEffect="non-scaling-stroke" opacity={0.16} />
          <line x1={mesaX0} y1={mesaY} x2={mx} y2={mesaY}
            stroke={BANCADA.cor} strokeWidth={mesaSw + 1} strokeLinecap="round"
            vectorEffect="non-scaling-stroke" />
          {estado.length === 0 && (
            <>
              <rect x={mesaX0} y={mesaY} width={Math.max(0, mx - mesaX0)} height={34}
                fill={KIN.bg} opacity={BANCADA.corpoOp} />
              <line x1={mesaX0} y1={mesaY + 34} x2={mx} y2={mesaY + 34}
                stroke={BANCADA.cor} strokeWidth={2} strokeLinecap="round"
                vectorEffect="non-scaling-stroke" opacity={0.3} />
            </>
          )}
          {mesa > 0.55 && (
            <>
              <line x1={mesaX0 + 48} y1={mesaY} x2={mesaX0 + 48} y2={peY}
                stroke={BANCADA.cor} strokeWidth={mesaSw} strokeLinecap="round"
                vectorEffect="non-scaling-stroke" opacity={interpolate(mesa, [0.55, 0.8], [0, 1], clamp)} />
              <line x1={mesaX1 - 48} y1={mesaY} x2={mesaX1 - 48} y2={peY}
                stroke={BANCADA.cor} strokeWidth={mesaSw} strokeLinecap="round"
                vectorEffect="non-scaling-stroke" opacity={interpolate(mesa, [0.82, 1], [0, 1], clamp)} />
            </>
          )}
        </g>
      )}

      {escora > 0.01 && !dupla && (
        <line x1={mesaX1 - 6} y1={mesaY} x2={430 + (1 - escora) * 26} y2={306 + (1 - escora) * 60}
          stroke={BANCADA.cor} strokeWidth={3} strokeLinecap="round"
          vectorEffect="non-scaling-stroke" opacity={escora * 0.9} strokeDasharray="14 9" />
      )}
    </g>
  );
};

export const crmNaBancadaSchema = z.object({
  durF: z.number().default(54),
  impactFrame: z.number().default(12),
  fase: z.enum(["nasce", "ou", "empilha", "mostra"]).default("nasce"),

  zona: z.array(z.number()).length(4).default([120, 40, 480, 380]),
  scrimOp: z.number().default(0.8),
  fadeInF: z.number().default(8),
  fadeOutF: z.number().default(8),
  transparent: z.boolean().default(true),
});
type Props = z.infer<typeof crmNaBancadaSchema>;

export const crmNaBancadaDefaults: Props = {
  durF: 54,
  impactFrame: 12,
  fase: "nasce",
  zona: [120, 40, 480, 380],
  scrimOp: 0.8,
  fadeInF: 8,
  fadeOutF: 8,
  transparent: true,
};

const at = (f: number, a: number, b: number, easing?: (n: number) => number) =>
  interpolate(f, [a, b], [0, 1], easing ? { ...clamp, easing } : clamp);

export const MotionCrmNaBancada: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [zx, zy, zx2, zy2] = p.zona;
  const zw = zx2 - zx;
  const zh = zy2 - zy;
  const S = Math.min(zw / VB.w, zh / VB.h);
  const ox = zx + (zw - VB.w * S) / 2;
  const oy = zy + (zh - VB.h * S) / 2;
  const fx_ = (lx: number) => ox + (lx - VB.x) * S;
  const fy_ = (ly: number) => oy + (ly - VB.y) * S;

  const fade =
    Math.min(
      at(frame, 0, Math.max(1, p.fadeInF)),
      1 - at(frame, p.durF - 1 - Math.max(6, p.fadeOutF), p.durF - 1),
    );

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 3, pulse: 0.05 });
  const respiro =
    1 + BANCADA.respiroAmp * Math.sin((frame / fps) * BANCADA.respiroHz * 2 * Math.PI);

  const n = N_FASE[p.fase];
  const estado: number[] = new Array(n).fill(1);
  const posse: number[] = new Array(n).fill(0);
  const aresta: number[] = new Array(n).fill(0);
  let mesa = 1;
  let incl = 0;
  let vao = 0;
  let escora = 0;
  let juntas = 0;
  let grupo = 1;
  let giro = 0;
  let nuaOp = 0;
  let nuaDx = 0;
  let nuaDy = 0;
  let copia = 0;
  let flashLocal = 0;
  let impCx = 281;
  let impCy = 430;
  const I = p.impactFrame;

  if (p.fase === "nasce") {
    mesa = at(frame, 0, 11, SNAP);
    estado[0] = at(frame, I - 10, I);
    posse[0] = at(frame, 26, 30);

    estado[1] = at(frame, 30 - 10, 30);
    estado[2] = at(frame, 34 - 10, 34);
    posse[1] = at(frame, 34, 38);
    posse[2] = at(frame, 37, 41);
    vao = interpolate(frame, [35, 38, 46], [0, 1, BANCADA.vao.resto], clamp);
    flashLocal = interpolate(frame - I, [0, 2, 9], [0, 0.55, 0], clamp);
  } else if (p.fase === "ou") {

    posse.fill(1);
    vao = BANCADA.vao.resto;

    nuaOp = at(frame, I, I + 8, SUCK) * 0.95;
    nuaDx = interpolate(frame, [I, I + 8], [-26, 0], { ...clamp, easing: SUCK });
    nuaDy = interpolate(frame, [I, I + 9], [86, 0], { ...clamp, easing: SUCK });

    const resolve = at(frame, 22, 28);
    nuaOp *= 1 - resolve * 0.78;
    nuaDy -= resolve * 16;
    flashLocal = interpolate(frame - I, [0, 2, 8], [0, 0.4, 0], clamp);
  } else if (p.fase === "empilha") {
    posse.fill(1);
    vao = BANCADA.vao.resto;
    [3, 4, 5, 6].forEach((i, k) => {
      estado[i] = at(frame, I + k * 3, I + k * 3 + 12);
      posse[i] = at(frame, I + k * 3 + 12, I + k * 3 + 16);
    });
    incl = interpolate(frame, [I, I + 18], [0, BANCADA.pilhaIncl], { ...clamp, easing: SNAP });
    escora = at(frame, 31, 37, SNAP);

    const jb = frame - 24;
    juntas = jb >= 0 && jb < 16 && jb % 4 === 0 ? 1 : 0;

    incl += Math.sin((frame - 33) * 0.55) * 1.6 * Math.max(0, 1 - Math.max(0, frame - 33) / 18);
    flashLocal = interpolate(frame - 31, [0, 2, 9], [0, 0.5, 0], clamp);
    impCx = 281;
    impCy = 300;
  } else {
    posse.fill(1);
    vao = BANCADA.vao.resto;
    incl = BANCADA.pilhaIncl;
    escora = 1;
    giro = interpolate(frame, [I, I + 5], [0, BANCADA.giroY], { ...clamp, easing: SNAP });

    [0, 1, 2, 3, 4, 5, 6].forEach((i) => {
      aresta[i] = at(frame, 28 + i * 2, 28 + i * 2 + 6);
    });
    copia = at(frame, 38, 48, SUCK);
    for (let i = 0; i < aresta.length; i++) aresta[i] *= 1 - at(frame, 38, 46);
    flashLocal = interpolate(frame - 48, [0, 2, 9], [0, 0.55, 0], clamp);
    impCx = 281;
    impCy = 330;
  }

  const shake = frame >= I && frame < I + 8 ? 1 : 0;

  const topoLocal = p.fase === "empilha" || p.fase === "mostra" ? 206 : p.fase === "ou" ? 250 : 368;
  const sx = Math.max(zx, fx_(BANCADA.mesaX0) - 20);
  const sx2 = Math.min(zx2, fx_(BANCADA.mesaX1) + 20);
  const sy = Math.max(zy, fy_(topoLocal) - 18);
  const sy2 = Math.min(zy2, fy_(BANCADA.peY) + 18);

  const uid = `bc-${p.fase}`;
  const corpo = (dupla: boolean, op: number) => (
    <Bancada uid={dupla ? `${uid}-c` : uid} estado={estado} mesa={mesa} posse={posse}
      aresta={aresta} incl={incl} dupla={dupla} vao={dupla ? 0 : vao}
      escora={dupla ? 0 : escora} juntas={dupla ? 0 : juntas} op={op} />
  );

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={sx} y={sy} w={sx2 - sx} h={sy2 - sy}
        fadeL={60} fadeR={60} fadeT={60} fadeB={60} op={p.scrimOp * fade} />

      <div style={{
        position: "absolute", left: zx, top: zy, width: zw, height: zh,
        overflow: "hidden", opacity: fade,
        transform: `translate(${imp.shakeX * shake}px, ${imp.shakeY * shake}px)`,
      }}>
        <div style={{
          width: "100%", height: "100%", transformOrigin: "50% 72%",
          transform: `perspective(1400px) rotateY(${giro}deg) scale(${grupo * respiro * (1 + imp.pulse)})`,
        }}>
          <svg width="100%" height="100%" viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
            preserveAspectRatio="xMidYMid meet">
            <defs>
              <radialGradient id={`${uid}-fl`}>
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
              </radialGradient>
            </defs>

            {nuaOp > 0.01 && (
              <g transform={`translate(${30 + nuaDx} ${-196 + nuaDy}) translate(281 470) scale(0.84) translate(-281 -470)`} opacity={nuaOp}>
                <Bancada uid={`${uid}-n`} estado={[]} mesa={1} incl={0} op={1} />
              </g>
            )}

            <g transform={copia > 0.01
              ? `translate(${-46 * copia} ${-30 * copia}) translate(281 430) scale(${1 - 0.22 * copia}) translate(-281 -430)`
              : undefined}
              style={copia > 0.2 ? { filter: `blur(${interpolate(copia, [0.2, 1], [0, 3.4], clamp)}px)` } : undefined}>
              {corpo(false, p.fase === "mostra" ? interpolate(copia, [0, 1], [1, 0.14], clamp) : 1)}
            </g>

            {copia > 0.01 && (
              <g transform={`translate(${30 * copia} ${30 * copia}) translate(281 430) scale(${interpolate(copia, [0, 0.85, 1], [1, 1.06, 1.03], clamp)}) translate(-281 -430)`}
                opacity={copia}
                style={copia < 0.9 ? { filter: `blur(${interpolate(copia, [0, 0.5, 0.9], [0, 2.2, 0], clamp)}px)` } : undefined}>
                {corpo(true, 1)}
              </g>
            )}

            {flashLocal > 0.01 && (
              <circle cx={impCx} cy={impCy} r={150} fill={`url(#${uid}-fl)`}
                opacity={flashLocal} style={{ mixBlendMode: "screen" }} />
            )}
          </svg>
        </div>
      </div>

      <div style={{ position: "absolute", left: fx_(impCx), top: fy_(impCy), width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps}
          impactFrame={p.fase === "nasce" || p.fase === "ou" ? I : p.fase === "empilha" ? 31 : 48}
          colors={p.fase === "mostra" ? [KIN.gold, KIN.gold] : [KIN.cyan, KIN.gold]}
          count={6} spread={46} />
      </div>
    </AbsoluteFill>
  );
};

export const provaCaixaCRMSchema = z.object({ durF: z.number().default(207) });
export const provaCaixaCRMDefaults: z.infer<typeof provaCaixaCRMSchema> = { durF: 207 };

const PROVA: { fase: Props["fase"]; durF: number; fadeInF: number; fadeOutF: number }[] = [
  { fase: "nasce", durF: 54, fadeInF: 8, fadeOutF: 8 },
  { fase: "ou", durF: 36, fadeInF: 5, fadeOutF: 6 },
  { fase: "empilha", durF: 57, fadeInF: 6, fadeOutF: 8 },
  { fase: "mostra", durF: 60, fadeInF: 6, fadeOutF: 6 },
];

export const ProvaCaixaCRM: React.FC<z.infer<typeof provaCaixaCRMSchema>> = () => {
  let acc = 0;
  return (
    <AbsoluteFill style={{ background: "#1B1F27" }}>
      <AbsoluteFill>
        <svg width="1920" height="1080">
          <rect x={120} y={40} width={360} height={340} fill="none" stroke="#3A4250" strokeWidth={2} />
          <line x1={110} y1={363.9} x2={490} y2={363.9} stroke="#3A4250" strokeWidth={1} strokeDasharray="6 6" />
        </svg>
      </AbsoluteFill>
      {PROVA.map((s) => {
        const from = acc;
        acc += s.durF;
        return (
          <Sequence key={s.fase} from={from} durationInFrames={s.durF}>
            <MotionCrmNaBancada {...crmNaBancadaDefaults} fase={s.fase} durF={s.durF}
              fadeInF={s.fadeInF} fadeOutF={s.fadeOutF} transparent />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
