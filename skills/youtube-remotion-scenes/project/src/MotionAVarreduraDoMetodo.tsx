import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, countUp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { MONO } from "./fonts";

const CAIXA = { x: 1320, y: 200, w: 600, h: 360 } as const;

const CURSOR =
  "M0 0 L0 27.5 L7.2 20.9 L11.9 30.9 L17.1 28.5 L12.4 18.7 L21.2 18.2 Z";

export const aVarreduraDoMetodoSchema = z.object({
  durF: z.number().int().default(132),
  impactFrame: z.number().int().default(96),
  fase: z.enum(["varre", "descobriu"]).default("varre"),
  transparent: z.boolean().default(true),
  fadeInF: z.number().int().default(5),
  fadeOutF: z.number().int().default(8),

  n: z.number().int().default(8),
  x0: z.number().default(1408),
  x1: z.number().default(1888),
  yBarra: z.number().default(296),
  raio: z.number().default(19),
  sw: z.number().default(4),

  cursorEntraX: z.number().default(1394),
  contadorY: z.number().default(490),
  contadorPx: z.number().default(132),

  casing: z.number().default(5),
  casingOp: z.number().default(0.9),
  haloR: z.number().default(7),
  haloBlur: z.number().default(6),
  haloOp: z.number().default(0.86),

  corApagado: z.string().default("#7C8AA0"),
  corAceso: z.string().default(KIN.cyan),
  corCursor: z.string().default(KIN.gold),
});
export type AVarreduraDoMetodoProps = z.infer<typeof aVarreduraDoMetodoSchema>;
export const aVarreduraDoMetodoDefaults: AVarreduraDoMetodoProps =
  aVarreduraDoMetodoSchema.parse({});

export const MotionAVarreduraDoMetodo: React.FC<AVarreduraDoMetodoProps> = ({
  durF, impactFrame, fase, transparent, fadeInF, fadeOutF,
  n, x0, x1, yBarra, raio, sw, cursorEntraX, contadorY, contadorPx,
  casing, casingOp, haloR, haloBlur, haloOp, corApagado, corAceso, corCursor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const varre = fase === "varre";
  const L = Math.max(1, x1 - x0);
  const passo = L / n;
  const cxDe = (i: number) => x0 + (i + 0.5) * passo;
  const idx = Array.from({ length: n }, (_, i) => i);
  const cxC = (x0 + x1) / 2;

  const fadeIn = interpolate(frame, [0, fadeInF], [0.45, 1], { ...clamp, easing: OUT });
  const fadeOut = Math.pow(interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp), 2.2);
  const fade = fadeIn * fadeOut;
  const imp = useImpact(frame, fps, impactFrame, { shake: varre ? 2.8 : 2.2 });

  const toque0 = Math.max(fadeInF + 2, Math.round(impactFrame * 0.22));
  const passoF = (impactFrame - toque0) / Math.max(1, n - 1);
  const toqueF = (i: number) => (varre ? toque0 + i * passoF : -60);

  const contaDe = Math.round(impactFrame * 0.25);
  const contaDur = Math.max(1, impactFrame - contaDe);
  const cruzaF = (i: number) => contaDe + contaDur * (1 - Math.pow(1 - (i + 1) / n, 1 / 3));

  const popula = varre ? interpolate(frame, [0, 12], [0.06, 1], { ...clamp, easing: SUCK }) : 1;
  const frenteX = x0 + popula * L;

  const cursorX = (f: number) => {
    if (f <= toque0) {
      const q = interpolate(f, [fadeInF, toque0], [0, 1], { ...clamp, easing: SUCK });
      return cursorEntraX + q * (cxDe(0) - cursorEntraX);
    }
    const k = Math.min(n - 1, Math.floor((f - toque0) / Math.max(1e-6, passoF)));
    const kn = Math.min(n - 1, k + 1);
    const a = toque0 + k * passoF;
    const b = toque0 + kn * passoF;
    if (b - a < 1e-6) return cxDe(n - 1);
    const q = interpolate(f, [a + (b - a) * 0.38, b], [0, 1], { ...clamp, easing: SUCK });
    return cxDe(k) + q * (cxDe(kn) - cxDe(k));
  };
  const cx = varre ? cursorX(frame) : cxDe(n - 1);

  const borrao = varre
    ? Math.min(8, Math.abs(cursorX(frame + 1) - cursorX(frame)) * 0.4)
    : 0;
  const gCursor = interpolate(frame, [Math.max(0, fadeInF - 4), fadeInF + 2], [0, 1], clamp);

  const acesoAte = varre ? Math.max(x0, Math.min(x1, cx)) : x1;

  const acesoDe = (i: number) => {
    const d = frame - toqueF(i);
    if (d < 0) return { on: 0, pop: 0 };

    return {
      on: interpolate(d, [-1, 0], [0, 1], clamp),
      pop: interpolate(d, [0, 2, 9], [0.22, 0.26, 0], clamp),
    };
  };

  const gGuia = interpolate(frame, [2, 14], [0, 1], { ...clamp, easing: SUCK });
  const mostraConta = !varre && frame >= contaDe;
  const val = Math.min(n, Math.floor(countUp(frame, contaDe, contaDur, n) + 1e-6));
  const gConta = interpolate(frame, [contaDe, contaDe + 4], [0, 1], clamp);

  const ix = varre ? cxDe(n - 1) : cxC;
  const iy = varre ? yBarra : contadorY - contadorPx * 0.34;

  const glifo = (i: number, s: number, cor: string, w: number) => {
    const gx = cxDe(i);
    const m = s * 0.46;
    const st = {
      fill: "none" as const, stroke: cor, strokeWidth: w,
      strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
    };
    return (
      <>
        {i % 2 === 0 ? (
          <rect x={gx - s} y={yBarra - s} width={s * 2} height={s * 2} rx={s * 0.34} {...st} />
        ) : (
          <circle cx={gx} cy={yBarra} r={s} {...st} />
        )}
        {i % 4 === 0 ? <line x1={gx - m} y1={yBarra} x2={gx + m} y2={yBarra} {...st} /> : null}
        {i % 4 === 1 ? <circle cx={gx} cy={yBarra} r={m * 0.5} fill={cor} stroke="none" /> : null}
        {i % 4 === 2 ? (
          <path
            d={`M${gx - m * 0.62} ${yBarra - m} L${gx + m * 0.82} ${yBarra} L${gx - m * 0.62} ${yBarra + m} Z`}
            {...st}
          />
        ) : null}
        {i % 4 === 3 ? (
          <>
            <line x1={gx - m} y1={yBarra} x2={gx + m} y2={yBarra} {...st} />
            <line x1={gx} y1={yBarra - m} x2={gx} y2={yBarra + m} {...st} />
          </>
        ) : null}
      </>
    );
  };

  const anel = (i: number, cor: string, w: number) => {
    if (varre) return null;
    const d = frame - cruzaF(i);
    if (d < 0) return null;
    const t = (d % 30) / 30;
    const op = (1 - t) * 0.5;
    if (op <= 0.02) return null;
    return (
      <circle
        cx={cxDe(i)} cy={yBarra} r={raio * (1 + 1.6 * t)}
        fill="none" stroke={cor} strokeWidth={w} opacity={op}
      />
    );
  };

  const tinta = (cs: number) => {
    const C = (real: string) => (cs > 0 ? KIN.bg : real);
    const W = (base: number) => base + cs;
    const G = cs > 0 ? undefined : "url(#vm-glow)";
    const pontaX = x0 + 6 + gGuia * (L - 34);
    return (
      <g>
        <line
          x1={x0} y1={yBarra} x2={x1} y2={yBarra}
          stroke={C(corApagado)} strokeWidth={W(sw - 1)} strokeLinecap="round" opacity={0.8}
        />

        {varre && gGuia > 0.01 ? (
          <g opacity={0.5}>
            <line
              x1={x0 + 6} y1={yBarra + 74} x2={pontaX} y2={yBarra + 74}
              stroke={C(corCursor)} strokeWidth={W(2.6)} strokeLinecap="round"
            />
            <path
              d={`M${pontaX - 17} ${yBarra + 64} L${pontaX} ${yBarra + 74} L${pontaX - 17} ${yBarra + 84}`}
              fill="none" stroke={C(corCursor)} strokeWidth={W(2.6)}
              strokeLinecap="round" strokeLinejoin="round"
            />
          </g>
        ) : null}

        {idx.map((i) => {
          const vis = interpolate(
            frenteX, [cxDe(i) - raio - 10, cxDe(i) + raio * 0.4], [0, 1], clamp,
          );
          if (vis <= 0.01) return null;
          return (
            <g key={`ap${i}`} opacity={vis * 0.92}>
              {glifo(i, raio, C(corApagado), W(sw - 0.6))}
            </g>
          );
        })}

        {acesoAte > x0 + 1 ? (
          <line
            x1={x0} y1={yBarra} x2={acesoAte} y2={yBarra}
            stroke={C(corAceso)} strokeWidth={W(sw)} strokeLinecap="round" filter={G}
          />
        ) : null}

        {idx.map((i) => {
          const a = acesoDe(i);
          if (a.on <= 0.01) return null;
          return (
            <g key={`ac${i}`} opacity={a.on} filter={G}>
              {glifo(i, raio * (1 + a.pop), C(corAceso), W(sw))}
              {anel(i, C(corAceso), W(2.2))}
            </g>
          );
        })}

        {varre ? (
          <g filter={borrao > 0.6 ? "url(#vm-blur)" : undefined} opacity={gCursor}>
            <path
              d={CURSOR}
              transform={`translate(${cx - 2} ${yBarra + raio * 0.85}) scale(1.2)`}
              fill={C(corCursor)}
              stroke={cs > 0 ? KIN.bg : "none"}
              strokeWidth={cs * 1.6}
              strokeLinejoin="round"
            />
          </g>
        ) : null}

        {mostraConta ? (
          <g
            transform={`translate(${cxC} ${contadorY}) scale(${1 + imp.pulse * 1.1}) translate(${-cxC} ${-contadorY})`}
          >
            <text
              x={cxC} y={contadorY}
              fill={C(corCursor)}
              stroke={cs > 0 ? KIN.bg : undefined}
              strokeWidth={cs * 2.2}
              paintOrder="stroke"
              strokeLinejoin="round"
              fontFamily={MONO}
              fontWeight={700}
              fontSize={contadorPx}
              textAnchor="middle"
              opacity={gConta}
            >
              {String(val)}
            </text>
          </g>
        ) : null}
      </g>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg
        width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <filter
            id="vm-halo" filterUnits="userSpaceOnUse"
            x={CAIXA.x} y={CAIXA.y} width={CAIXA.w} height={CAIXA.h}
          >
            <feMorphology in="SourceAlpha" operator="dilate" radius={Math.max(0.01, haloR)} result="hd" />
            <feGaussianBlur in="hd" stdDeviation={Math.max(0.01, haloBlur)} result="hb" />
            <feFlood floodColor={KIN.bg} floodOpacity={Math.max(0, Math.min(1, haloOp))} result="hf" />
            <feComposite in="hf" in2="hb" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter
            id="vm-glow" filterUnits="userSpaceOnUse"
            x={CAIXA.x} y={CAIXA.y} width={CAIXA.w} height={CAIXA.h}
          >
            <feGaussianBlur stdDeviation={4.2} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter
            id="vm-blur" filterUnits="userSpaceOnUse"
            x={CAIXA.x} y={CAIXA.y} width={CAIXA.w} height={CAIXA.h}
          >
            <feGaussianBlur stdDeviation={`${Math.max(0.001, borrao)} 0`} />
          </filter>
          <radialGradient id="vm-flash">
            <stop offset="0%" stopColor={varre ? corAceso : corCursor} stopOpacity={0.85} />
            <stop offset="100%" stopColor={varre ? corAceso : corCursor} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} opacity={fade}>
          <g filter="url(#vm-halo)">
            <g opacity={casingOp}>{tinta(casing)}</g>
            {tinta(0)}
          </g>

          {imp.flash > 0.004 ? (
            <circle
              cx={ix} cy={iy} r={varre ? 82 : 158}
              fill="url(#vm-flash)" opacity={imp.flash * 0.7}
            />
          ) : null}
        </g>
      </svg>

      {frame >= impactFrame - 1 ? (
        <div
          style={{
            position: "absolute",
            left: ix + imp.shakeX,
            top: iy + imp.shakeY,
            width: 0,
            height: 0,
            opacity: fade,
          }}
        >
          <Ricochet
            frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corAceso, corCursor]} count={12} spread={varre ? 96 : 150}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
