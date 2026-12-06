import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { z } from "zod";
import { clamp, fit, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const quemCarregaOSistemaSchema = z.object({
  durF: z.number().default(408),

  impactFrame: z.number().default(251),
  transparent: z.boolean().default(true),
  fadeOutF: z.number().default(6),

  zonaX: z.number().default(384),
  zonaY: z.number().default(600),
  zonaW: z.number().default(1096),
  zonaH: z.number().default(435),

  vigaX: z.number().default(448),
  vigaW: z.number().default(968),
  vigaTop: z.number().default(781),
  vigaAlt: z.number().default(104),

  chaoY: z.number().default(951),

  nApoios: z.number().default(7),
  apoioW: z.number().default(46),

  apoioNomeado: z.number().default(2),

  apoioWCheio: z.number().default(104),

  massaAlt: z.number().default(74),

  sagR: z.number().default(52),
  sagL: z.number().default(30),

  fApoios: z.number().default(12),
  fHalo: z.number().default(55),
  fPlaca: z.number().default(112),
  fLonge: z.number().default(158),
  fBomba: z.number().default(203),
  fMassa: z.number().default(305),
  fApagam: z.number().default(337),
  fVerga1: z.number().default(367),
  fVerga2: z.number().default(383),
  fVerga3: z.number().default(392),

  corViga: z.string().default(KIN.gold),
  corApoio: z.string().default(KIN.cyan),
  corMassa: z.string().default(KIN.grid),

  rotulo: z.string().default(""),
});

export type QuemCarregaOSistemaProps = z.infer<typeof quemCarregaOSistemaSchema>;
export const quemCarregaOSistemaDefaults: QuemCarregaOSistemaProps =
  quemCarregaOSistemaSchema.parse({});

const sino = (d: number, s: number) => Math.exp(-((d / s) * (d / s)));

export const MotionQuemCarregaOSistema: React.FC<QuemCarregaOSistemaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: 3, pulse: 0.12 });

  const fade = interpolate(
    frame,
    [0, 3, p.durF - p.fadeOutF - 1, p.durF - 1],
    [0, 1, 1, 0],
    { ...clamp, easing: OUT },
  );
  if (fade <= 0.004) return null;

  const zx = p.zonaX;
  const zy = p.zonaY;
  const vx0 = p.vigaX;
  const vx1 = p.vigaX + p.vigaW;
  const iN = p.apoioNomeado;
  const xN = vx0 + (p.vigaW * (iN + 0.5)) / p.nApoios;

  const ent = (d: number) => interpolate(frame, [d, d + 4], [0, 1], { ...clamp, easing: OUT });
  const entCorpo = ent(0);
  const entTopo = ent(2);
  const entBase = ent(3);
  const entMiolo = ent(4);
  const pousa = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: SUCK });
  const quedaViga = (1 - pousa) * -78;
  const respiro = 0.13 + 0.06 * Math.sin((frame / fps) * Math.PI * 2 * 0.62);

  const seisDim = interpolate(
    frame,
    [p.fHalo - 6, p.fHalo, p.fMassa - 10, p.fMassa],
    [1, 0.62, 0.62, 0.95],
    clamp,
  );

  const folga = interpolate(
    frame,
    [p.fBomba + 8, p.impactFrame, p.fMassa - 10, p.fMassa],
    [0, 4, 4, 0],
    clamp,
  );
  const halo = interpolate(frame, [p.fHalo - 8, p.fHalo], [0, 1], { ...clamp, easing: SNAP });

  const bomba = interpolate(frame, [p.fBomba, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const bendRaw = interpolate(
    frame,
    [p.fVerga1 - 8, p.fVerga1, p.fVerga2, p.fVerga3],
    [0, 0.4, 0.72, 1],
    { ...clamp, easing: OUT },
  );

  const bend =
    frame < p.fVerga3 ? bendRaw : bendRaw * (1 + 0.035 * Math.sin((frame - p.fVerga3) * 1.9));

  const apoios = Array.from({ length: p.nApoios }, (_, i) => {
    const x = vx0 + (p.vigaW * (i + 0.5)) / p.nApoios;
    const t0 = p.fApoios + i * 2;
    const nasce = interpolate(frame, [t0, t0 + 8], [0, 1], { ...clamp, easing: SNAP });
    const nomeado = i === iN;
    const apaga = nomeado
      ? 1
      : interpolate(frame, [p.fApagam + i * 2, p.fApagam + i * 2 + 7], [1, 0], clamp);
    const viva = nasce * apaga;

    const empurra = viva * (2 + 3 * interpolate(frame - t0, [0, 4, 16], [0, 1, 0], clamp));
    const w = nomeado ? p.apoioW + (p.apoioWCheio - p.apoioW) * bomba : p.apoioW;
    const brilho = nomeado ? 1 : seisDim;
    return { i, x, nasce, viva, empurra, w, nomeado, brilho, folga: nomeado ? 0 : folga * viva };
  });

  const degrau = interpolate(frame, [p.fBomba, p.impactFrame], [0, 9], { ...clamp, easing: SUCK });
  const dy = (x: number) => {
    let d = quedaViga;
    for (const a of apoios) {
      if (a.viva > 0.01) d -= a.empurra * sino(x - a.x, 74);
    }
    d -= degrau * sino(x - xN, 200);
    if (bend > 0.001) {
      const dx = x - xN;
      const span = dx >= 0 ? vx1 - xN : xN - vx0;
      const u = Math.min(1, Math.abs(dx) / Math.max(1, span));
      d += bend * (dx >= 0 ? p.sagR : p.sagL) * u * u;
    }
    return d;
  };
  const topY = (x: number) => p.vigaTop + dy(x);
  const botY = (x: number) => p.vigaTop + p.vigaAlt + dy(x);

  const N = 48;
  const xs = Array.from({ length: N + 1 }, (_, k) => vx0 + (p.vigaW * k) / N);
  const pathViga =
    `M ${xs.map((x) => `${x.toFixed(1)} ${topY(x).toFixed(1)}`).join(" L ")}` +
    ` L ${[...xs].reverse().map((x) => `${x.toFixed(1)} ${botY(x).toFixed(1)}`).join(" L ")} Z`;

  const massaT = interpolate(frame, [p.fMassa, p.fMassa + 14], [0, 1], { ...clamp, easing: SUCK });
  const massaDy = (1 - massaT) * -170;
  const mx0 = vx0 + 52;
  const mx1 = vx1 - 52;
  const mxs = Array.from({ length: 33 }, (_, k) => mx0 + ((mx1 - mx0) * k) / 32);
  const pathMassa =
    `M ${mxs.map((x) => `${x.toFixed(1)} ${(topY(x) + massaDy).toFixed(1)}`).join(" L ")}` +
    ` L ${[...mxs]
      .reverse()
      .map((x) => `${x.toFixed(1)} ${(topY(x) + massaDy - p.massaAlt).toFixed(1)}`)
      .join(" L ")} Z`;

  const longeT = interpolate(frame, [p.fLonge, p.fLonge + 20], [0, 1], { ...clamp, easing: SUCK });
  const lx0 = zx;
  const ly0 = zy + p.zonaH - 11;
  const lx1 = xN;
  const ly1 = p.chaoY - 2;
  const lxN = lx0 + (lx1 - lx0) * longeT;
  const lyN = ly0 + (ly1 - ly0) * longeT;
  const vel = interpolate(frame - p.fLonge, [0, 6, 14, 20], [0.2, 0.7, 1, 0], clamp);
  const longeOp = interpolate(
    frame,
    [p.fLonge, p.fLonge + 4, p.fApagam + 40, p.fApagam + 58],
    [0, 1, 1, 0.35],
    clamp,
  );
  const chegou = interpolate(frame, [p.fLonge + 18, p.fLonge + 22, p.fLonge + 34], [0, 1, 0], clamp);

  const apN = apoios[iN]!;
  const placaX = xN + apN.w / 2 + 8;
  const placaY = p.chaoY + 9;
  const placaW = 324;
  const placaH = p.chaoY - (p.vigaTop + p.vigaAlt);
  const placaT = interpolate(frame, [p.fPlaca, p.fPlaca + 9], [0, 1], { ...clamp, easing: SNAP });
  const fs = fit(Math.max(1, p.rotulo.length), placaW - 40, 28, 38, 0.56);

  const chaoT = interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: OUT });
  const treme = bend > 0.02 ? Math.sin(frame * 2.6) * 2.4 * bend : 0;

  const anelImp = frame < p.impactFrame ? 0 : interpolate(frame - p.impactFrame, [0, 12], [1, 0], clamp);
  const pulsoOuro = imp.pulse;

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: zx,
          top: zy,
          width: p.zonaW,
          height: p.zonaH,
          overflow: "hidden",
          pointerEvents: "none",
          opacity: fade,
        }}
      >
        <div style={{ position: "absolute", inset: 0, transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", left: -zx, top: -zy }}
        >
          <defs>
            <GlowDefs id="qcsGlow" std={3.4} />
            <GlowDefs id="qcsGlowF" std={7} />
            <linearGradient id="qcsMiolo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={p.corViga} stopOpacity="0.02" />
              <stop offset="52%" stopColor={p.corViga} stopOpacity="0.30" />
              <stop offset="100%" stopColor={p.corViga} stopOpacity="0.04" />
            </linearGradient>
          </defs>

          <line
            x1={vx0 - 46}
            y1={p.chaoY + treme}
            x2={vx1 + 46}
            y2={p.chaoY + treme}
            stroke={KIN.bg}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.82 * chaoT}
          />

          {longeT > 0.001 ? (
            <g opacity={longeOp}>
              {vel > 0.02 ? (
                <line
                  x1={lxN - (lx1 - lx0) * 0.13 * vel}
                  y1={lyN - (ly1 - ly0) * 0.13 * vel}
                  x2={lxN}
                  y2={lyN}
                  stroke={p.corApoio}
                  strokeWidth={16}
                  strokeLinecap="round"
                  opacity={0.2 * vel}
                />
              ) : null}
              <line x1={lx0} y1={ly0} x2={lxN} y2={lyN} stroke={KIN.bg} strokeWidth={9} strokeLinecap="round" />
              <line
                x1={lx0}
                y1={ly0}
                x2={lxN}
                y2={lyN}
                stroke={p.corApoio}
                strokeWidth={3.4}
                strokeLinecap="round"
              />
              <circle cx={lxN} cy={lyN} r={7} fill={KIN.bg} />
              <circle cx={lxN} cy={lyN} r={4.6} fill={p.corApoio} filter="url(#qcsGlow)" />
              {chegou > 0.02 ? (
                <circle
                  cx={lx1}
                  cy={ly1}
                  r={interpolate(chegou, [0, 1], [42, 12], clamp)}
                  fill="none"
                  stroke={p.corApoio}
                  strokeWidth={3.2}
                  opacity={chegou * 0.9}
                />
              ) : null}
            </g>
          ) : null}

          {apoios.map((a) => {
            if (a.viva <= 0.01) return null;
            const topo = botY(a.x) + a.folga;

            const alt = (p.chaoY - topo) * a.nasce;
            const y = p.chaoY - alt;
            const w = a.w;

            const nivel = a.nomeado ? bomba : 0;
            return (
              <g key={a.i} opacity={a.viva}>
                {a.nomeado && halo > 0.02 ? (
                  <rect
                    x={a.x - w / 2 - 13}
                    y={y - 13}
                    width={w + 26}
                    height={alt + 26}
                    rx={9}
                    fill="none"
                    stroke={p.corApoio}
                    strokeWidth={9}
                    opacity={0.24 * halo}
                    filter="url(#qcsGlowF)"
                  />
                ) : null}
                <rect x={a.x - w / 2} y={y} width={w} height={alt} rx={4} fill={KIN.bg} />
                {nivel > 0.01 ? (
                  <rect
                    x={a.x - w / 2 + 5}
                    y={y + alt * (1 - nivel) + 4}
                    width={w - 10}
                    height={Math.max(0, alt * nivel - 8)}
                    rx={3}
                    fill={p.corViga}
                    opacity={0.46}
                  />
                ) : null}
                <rect
                  x={a.x - w / 2}
                  y={y}
                  width={w}
                  height={alt}
                  rx={4}
                  fill="none"
                  stroke={p.corApoio}
                  strokeWidth={a.nomeado ? 3.4 : 2.6}
                  opacity={a.brilho}
                  filter={a.nomeado && halo > 0.2 ? "url(#qcsGlow)" : undefined}
                />
                {massaT > 0.5 && a.viva > 0.92
                  ? (() => {
                      const per = 26 + a.i * 4;
                      const u = (((frame - p.fMassa - 14 + a.i * 6) % per) + per) % per;
                      const k = u / per;
                      const op = interpolate(k, [0, 0.12, 0.8, 1], [0, 1, 0.7, 0], clamp) * massaT;
                      return op <= 0.02 ? null : (
                        <rect
                          x={a.x - w / 2 + 7}
                          y={y + 6 + (alt - 30) * k}
                          width={w - 14}
                          height={16}
                          rx={5}
                          fill={a.nomeado ? p.corViga : p.corApoio}
                          opacity={op * 0.85}
                        />
                      );
                    })()
                  : null}
              </g>
            );
          })}

          <g>
            <path d={pathViga} fill={KIN.bg} opacity={0.97 * Math.min(1, entCorpo * 1.25)} />
            <path
              d={pathViga}
              fill="url(#qcsMiolo)"
              opacity={(respiro + pulsoOuro * 1.6) * entMiolo}
            />
            <path
              d={pathViga}
              fill="none"
              stroke={p.corViga}
              strokeWidth={3.4 + pulsoOuro * 9}
              opacity={Math.min(1, (entTopo + entBase) / 2)}
              strokeLinejoin="round"
            />
            {pulsoOuro > 0.004 ? (
              <path
                d={pathViga}
                fill="none"
                stroke={p.corViga}
                strokeWidth={9}
                opacity={Math.min(0.75, pulsoOuro * 4)}
                filter="url(#qcsGlowF)"
                strokeLinejoin="round"
              />
            ) : null}
          </g>

          {apoios.map((a) =>
            a.viva <= 0.02 || a.folga > 1.4 ? null : (
              <ellipse
                key={`c${a.i}`}
                cx={a.x}
                cy={botY(a.x) - 3}
                rx={a.w * 0.78}
                ry={9}
                fill={a.nomeado && bomba > 0.02 ? p.corViga : p.corApoio}
                opacity={0.5 * a.viva * a.brilho}
                filter="url(#qcsGlow)"
              />
            ),
          )}

          {massaT > 0.001 ? (
            <g opacity={Math.min(1, massaT * 1.6)}>
              <path d={pathMassa} fill={p.corMassa} />
              <path d={pathMassa} fill="none" stroke={KIN.bg} strokeWidth={3} opacity={0.75} />
            </g>
          ) : null}

          {anelImp > 0.02 ? (
            <circle
              cx={xN}
              cy={(botY(xN) + p.chaoY) / 2}
              r={interpolate(anelImp, [0, 1], [222, 82], clamp)}
              fill="none"
              stroke={p.corViga}
              strokeWidth={3.4}
              opacity={anelImp * 0.85}
            />
          ) : null}

          {placaT > 0.01 && p.rotulo ? (
            <g
              opacity={placaT}
              transform={`translate(${placaX} ${placaY}) scale(${interpolate(placaT, [0, 1], [0.72, 1], clamp)}) translate(${-placaX} ${-placaY})`}
            >
              <line
                x1={xN + apN.w / 2}
                y1={p.chaoY - 6}
                x2={placaX + 2}
                y2={placaY + placaH / 2}
                stroke={p.corViga}
                strokeWidth={3}
                opacity={0.8}
              />
              <rect x={placaX} y={placaY} width={placaW} height={placaH} rx={7} fill={KIN.bg} />
              <rect
                x={placaX}
                y={placaY}
                width={placaW}
                height={placaH}
                rx={7}
                fill="none"
                stroke={p.corViga}
                strokeWidth={3}
              />
              <text
                x={placaX + placaW / 2}
                y={placaY + placaH / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fill={p.corViga}
                fontFamily={SANS}
                fontWeight={800}
                fontSize={fs}
                letterSpacing={0.4}
              >
                {p.rotulo}
              </text>
            </g>
          ) : null}
        </svg>

        <div
          style={{
            position: "absolute",
            left: xN - zx,
            top: (p.vigaTop + p.vigaAlt) - zy,
            width: 0,
            height: 0,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.impactFrame}
            colors={[KIN.gold, KIN.bg]}
            count={12}
            spread={132}
          />
        </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
