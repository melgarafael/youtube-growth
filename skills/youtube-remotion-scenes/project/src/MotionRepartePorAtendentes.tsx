import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { FlashLocal, parseCaixa, type Caixa } from "./zonaAgenda";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";

export const repartePorAtendentesSchema = z.object({
  durF: z.number().default(99),
  transparent: z.boolean().default(true),

  anchor: z.string().default("440,520,1450,950"),
  impactFrame: z.number().default(78),
  fadeOutF: z.number().default(9),

  fEntrada: z.number().default(6),

  fCapsula: z.number().default(12),
  staggerCapsula: z.number().default(3),

  fNo: z.number().default(36),
  fNoPleno: z.number().default(44),

  fDisparo: z.number().default(55),

  chegadas: z.array(z.number()).default([78, 70, 62, 66, 74]),

  panelOpacity: z.number().default(1),
  featherX: z.number().default(55),
  featherY: z.number().default(45),

  passo: z.number().default(172),
  capsulaW: z.number().default(116),
  capsulaH: z.number().default(112),
  silhuetaTam: z.number().default(64),

  curva: z.number().default(24),
  baseY: z.number().default(262),
  noX: z.number().default(505),
  noY: z.number().default(92),
  noTam: z.number().default(58),

  faixaY: z.number().default(164),
  corIa: z.string().default(KIN.cyan),
  corAtendente: z.string().default(KIN.gold),
  corConversa: z.string().default(KIN.green),
  corDormente: z.string().default("#94A1B0"),
  corGrade: z.string().default(KIN.grid),
  opacoGrade: z.number().default(0.5),
});
type Props = z.infer<typeof repartePorAtendentesSchema>;

export const repartePorAtendentesDefaults: Props = repartePorAtendentesSchema.parse({});

const CAIXA_PADRAO: Caixa = [440, 520, 1450, 950];
type P = [number, number];

const hex = (c: string): [number, number, number] => [
  parseInt(c.slice(1, 3), 16),
  parseInt(c.slice(3, 5), 16),
  parseInt(c.slice(5, 7), 16),
];
const mistura = (a: string, b: string, t: number) => {

  if (a.length !== 7 || b.length !== 7 || a[0] !== "#" || b[0] !== "#") return t > 0.5 ? b : a;
  const [r1, g1, b1] = hex(a);
  const [r2, g2, b2] = hex(b);
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${Math.round(r1 + (r2 - r1) * k)},${Math.round(g1 + (g2 - g1) * k)},${Math.round(b1 + (b2 - b1) * k)})`;
};

const cub = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
};
const quad = (a: P, b: P, c: P, t: number): P => {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
};

function fio(no: P, cx: number, faixaY: number, sx: number, sy: number) {
  const c1: P = [no[0] + (cx - no[0]) * 0.42, no[1] + 7];
  const c2: P = [cx, no[1] + 21];
  const fim: P = [cx, faixaY];
  const yTurno = sy - 24;
  const xTurno = cx + 22;
  const d =
    `M ${no[0]} ${no[1]} C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${fim[0]} ${fim[1]}` +
    ` L ${cx} ${yTurno} Q ${cx} ${sy} ${xTurno} ${sy} L ${sx} ${sy}`;
  const pts: P[] = [];
  for (let k = 0; k <= 26; k++) pts.push(cub(no, c1, c2, fim, k / 26));
  pts.push([cx, yTurno]);
  for (let k = 1; k <= 8; k++) pts.push(quad([cx, yTurno], [cx, sy], [xTurno, sy], k / 8));
  pts.push([sx, sy]);
  const acc: number[] = [0];
  for (let k = 1; k < pts.length; k++) {
    acc.push(acc[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  }
  const total = acc[acc.length - 1];

  const em = (u: number) => {
    const alvo = Math.max(0, Math.min(1, u)) * total;
    let k = 1;
    while (k < acc.length - 1 && acc[k] < alvo) k++;
    const seg = acc[k] - acc[k - 1] || 1;
    const f = (alvo - acc[k - 1]) / seg;
    const a = pts[k - 1];
    const b = pts[k];
    return {
      x: a[0] + (b[0] - a[0]) * f,
      y: a[1] + (b[1] - a[1]) * f,
      ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
    };
  };
  return { d, total, em };
}

export const MotionRepartePorAtendentes: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [x0, y0, x1, y1] = parseCaixa(p.anchor, CAIXA_PADRAO);
  const W = x1 - x0;
  const H = y1 - y0;

  const entrada = interpolate(frame, [0, Math.max(2, p.fEntrada - 2)], [0, 1], { ...clamp, easing: OUT });
  const saida = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 2], [1, 0], clamp);
  const fade = entrada * saida;
  const abrePlano = interpolate(frame, [0, p.fEntrada], [0.14, 1], { ...clamp, easing: SUCK });

  const sucGrade = `translate(0 ${y0 + H / 2}) scale(1 ${abrePlano}) translate(0 ${-(y0 + H / 2)})`;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 2.6,
    pulse: 0.13,
  });

  const centro = p.noX;
  const caps = [0, 1, 2, 3, 4].map((i) => {
    const k = (i - 2) / 2;
    const x = centro + (i - 2) * p.passo;
    const cy = p.baseY - p.curva * (1 - k * k);
    return {
      i,
      x,
      cy,
      sx: x,
      sy: cy + p.capsulaH / 2 + 15,
      cx: x - p.passo / 2 - 0,
      cheg: p.chegadas[i] ?? p.fDisparo + 12 + i * 4,
      nasce: p.fCapsula + i * p.staggerCapsula,
    };
  });
  const noBase: P = [p.noX, p.noY + p.noTam / 2];
  const fios = caps.map((c) => fio(noBase, c.cx, p.faixaY, c.sx, c.sy));
  const ultimo = caps.reduce((a, b) => (b.cheg > a.cheg ? b : a), caps[0]);

  const acendeNo = interpolate(frame, [p.fNo - 4, p.fNoPleno], [0, 1], { ...clamp, easing: SNAP });
  const respira = 0.84 + 0.16 * Math.sin((frame - p.fNo) * 0.22);
  const brilhoNo = acendeNo * (frame >= p.fNo ? respira : 1);

  const anelRMax = Math.min(p.noTam * 1.5, p.noY - p.featherY - 6);
  const rAnel = interpolate(frame, [p.fDisparo, p.fDisparo + 11], [p.noTam * 0.3, anelRMax], {
    ...clamp,
    easing: OUT,
  });
  const opAnel = interpolate(frame, [p.fDisparo, p.fDisparo + 11], [0.8, 0], clamp);
  const popNo = interpolate(frame, [p.fDisparo - 3, p.fDisparo, p.fDisparo + 7], [0, 0.22, 0], clamp);

  const clip = `clip-${Math.round(x0)}-${Math.round(y0)}`;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: `${x0 + W / 2}px ${y0 + H / 2}px`,
          transform: `scaleY(${abrePlano})`,
        }}
      >
        <ScrimBox
          x={x0}
          y={y0}
          w={W}
          h={H}
          fadeL={p.featherX}
          fadeR={p.featherX}
          fadeT={p.featherY}
          fadeB={p.featherY}
          op={p.panelOpacity * fade}
        />
      </div>

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <defs>
          <clipPath id={clip}>
            <rect x={x0 + p.featherX} y={y0 + p.featherY} width={W - 2 * p.featherX} height={H - 2 * p.featherY} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clip})`} opacity={fade * p.opacoGrade} transform={sucGrade}>
          {Array.from({ length: 11 }, (_, k) => x0 + p.featherX + k * 92).map((gx) => (
            <line key={`v${gx}`} x1={gx} y1={y0 + p.featherY} x2={gx} y2={y1 - p.featherY} stroke={p.corGrade} strokeWidth={1} />
          ))}
          {Array.from({ length: 5 }, (_, k) => y0 + p.featherY + k * 78).map((gy) => (
            <line key={`h${gy}`} x1={x0 + p.featherX} y1={gy} x2={x1 - p.featherX} y2={gy} stroke={p.corGrade} strokeWidth={1} />
          ))}
        </g>

        <g transform={`translate(${x0 + shakeX} ${y0 + shakeY})`} opacity={fade}>
          {caps.map((c, i) => {
            const f = fios[i];
            const u = interpolate(frame, [p.fDisparo, c.cheg], [0, 1], clamp);
            const desenhoVia = interpolate(frame, [p.fDisparo, p.fDisparo + 7], [0, 1], { ...clamp, easing: OUT });
            if (desenhoVia <= 0.001) return null;
            const brilhoTrilha = interpolate(frame, [c.cheg, c.cheg + 9], [0.6, 0.2], { ...clamp, easing: OUT });
            return (
              <g key={`fio${i}`}>
                <path
                  d={f.d}
                  fill="none"
                  stroke={p.corIa}
                  strokeWidth={3}
                  strokeLinecap="round"
                  opacity={0.26}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - desenhoVia}
                />
                <path
                  d={f.d}
                  fill="none"
                  stroke={p.corConversa}
                  strokeWidth={3}
                  strokeLinecap="round"
                  opacity={brilhoTrilha}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - u}
                />
                {u > 0.001 && frame < c.cheg + 5 &&
                  [0, 1, 2, 3].map((g) => {
                    if (u >= 0.999 && g > 0) return null;
                    const borrao = interpolate(u, [0, 0.45, 1], [0.35, 0.85, 1], clamp);
                    const passoU = (26 / f.total) * borrao;
                    const q = f.em(u - g * passoU);

                    const engole = interpolate(frame, [c.cheg, c.cheg + 4], [1, 0.18], clamp);
                    const opEngole = interpolate(frame, [c.cheg + 1, c.cheg + 4], [1, 0], clamp);
                    const op = [1, 0.34, 0.19, 0.09][g] * opEngole;
                    const esc = (g === 0 ? 1 : 1 - g * 0.12) * engole;
                    return (
                      <g key={g} transform={`translate(${q.x} ${q.y}) rotate(${q.ang})`} opacity={op}>
                        {g === 0 && (
                          <rect x={-19} y={-13} width={38} height={26} rx={9} fill={p.corConversa} opacity={0.2} />
                        )}
                        <rect
                          x={-17 * esc}
                          y={-11 * esc}
                          width={34 * esc}
                          height={22 * esc}
                          rx={6}
                          fill={p.corConversa}
                        />
                        {g === 0 && (
                          <>
                            <rect x={-10} y={-5} width={20} height={2.6} rx={1.3} fill="#0B0D12" opacity={0.55} />
                            <rect x={-10} y={0.6} width={13} height={2.6} rx={1.3} fill="#0B0D12" opacity={0.55} />
                          </>
                        )}
                      </g>
                    );
                  })}
              </g>
            );
          })}

          {caps.map((c) => {
            const nasce = interpolate(frame, [c.nasce, c.nasce + 9], [0, 1], { ...clamp, easing: SNAP });
            if (nasce <= 0.001) return null;
            const esc = 0.6 + 0.4 * nasce;

            const acende = interpolate(frame, [c.cheg - 4, c.cheg], [0, 1], clamp);
            const bump = interpolate(frame, [c.cheg - 4, c.cheg, c.cheg + 8], [0, 0.11, 0], { ...clamp, easing: SNAP });
            const aceso = Math.max(0, Math.min(1, acende));
            const cor = mistura(p.corDormente, p.corAtendente, aceso);
            const quica = c.i === ultimo.i ? pulse : 0;
            const k = esc * (1 + quica + bump);
            return (
              <g
                key={`cap${c.i}`}
                opacity={nasce}
                transform={`translate(${c.x} ${c.cy}) scale(${k}) translate(${-c.x} ${-c.cy})`}
              >
                {aceso > 0.02 && (
                  <rect
                    x={c.x - p.capsulaW / 2}
                    y={c.cy - p.capsulaH / 2}
                    width={p.capsulaW}
                    height={p.capsulaH}
                    rx={14}
                    fill={p.corAtendente}
                    opacity={0.1 * aceso}
                  />
                )}
                <rect
                  x={c.x - p.capsulaW / 2}
                  y={c.cy - p.capsulaH / 2}
                  width={p.capsulaW}
                  height={p.capsulaH}
                  rx={14}
                  fill="none"
                  stroke={cor}
                  strokeWidth={2.2 + 1.4 * aceso}
                  opacity={0.6 + 0.35 * aceso}
                />
                <Glifo
                  nome="silhueta"
                  cor={cor}
                  tam={p.silhuetaTam}
                  x={c.x}
                  y={c.cy - 6}
                  peso={2.0 + 1.4 * aceso}
                  opacidade={0.62 + 0.38 * aceso}
                />
                <line
                  x1={c.sx}
                  y1={c.cy + p.capsulaH / 2}
                  x2={c.sx}
                  y2={c.sy - 6}
                  stroke={cor}
                  strokeWidth={2}
                  opacity={0.5 + 0.4 * aceso}
                />
                <rect
                  x={c.sx - 21}
                  y={c.sy - 6}
                  width={42}
                  height={12}
                  rx={6}
                  fill={aceso > 0.5 ? p.corAtendente : "none"}
                  fillOpacity={aceso}
                  stroke={cor}
                  strokeWidth={2}
                  opacity={0.6 + 0.4 * aceso}
                />
              </g>
            );
          })}

          {acendeNo > 0.005 && (
            <g opacity={Math.min(1, acendeNo)}>
              <circle cx={p.noX} cy={p.noY} r={p.noTam * 0.62} fill={p.corIa} opacity={0.15 * brilhoNo} />
              {opAnel > 0.01 && (
                <circle cx={p.noX} cy={p.noY} r={rAnel} fill="none" stroke={p.corIa} strokeWidth={3} opacity={opAnel} />
              )}
              <g
                transform={`translate(${p.noX} ${p.noY}) scale(${0.72 + 0.28 * acendeNo + popNo}) translate(${-p.noX} ${-p.noY})`}
              >
                <Glifo
                  nome="nucleo"
                  cor={p.corIa}
                  tam={p.noTam}
                  x={p.noX}
                  y={p.noY}
                  peso={2.4}
                  opacidade={0.68 + 0.32 * brilhoNo}
                />
              </g>
            </g>
          )}
        </g>
      </svg>

      {caps.map((c) => (
        <div
          key={`ric${c.i}`}
          style={{ position: "absolute", left: x0 + c.sx, top: y0 + c.sy, width: 0, height: 0, opacity: fade }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={c.cheg}
            colors={[p.corConversa, p.corAtendente]}
            count={7}
            spread={34}
          />
        </div>
      ))}

      <FlashLocal
        x={x0 + ultimo.x}
        y={y0 + ultimo.cy}
        r={132}
        opacity={flash * 0.66 * fade}
        color={p.corAtendente}
      />
    </AbsoluteFill>
  );
};
