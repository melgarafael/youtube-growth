import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, clamp, useImpact, GlowDefs, Flash } from "./fx";
import { CS, Chassi, baiasEm, emZona, respiro, swDaPose, type EstadoBaia } from "./chassiSoVendas";

export const oSeuTemperoSchema = z.object({
  durF: z.number().default(87),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),

  contatoFrame: z.number().default(17),

  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(500),
  zonaH: z.number().default(260),

  corpoX: z.number().default(120),
  corpoY: z.number().default(2),
  corpoW: z.number().default(355),
  corpoH: z.number().default(256),
  nBaias: z.number().default(6),
  telaPx: z.number().default(2.6),
  busOn: z.number().default(0.9),

  scrimX: z.number().default(134),
  scrimY: z.number().default(33),
  scrimW: z.number().default(321),
  scrimH: z.number().default(194),
  scrimBlur: z.number().default(26),
  scrimOp: z.number().default(0.84),
  scrimRaio: z.number().default(26),

  corpoFundoOp: z.number().default(0.88),

  graos: z.number().default(26),
  staggerF: z.number().default(1),
  graoMin: z.number().default(10),
  graoMax: z.number().default(16),

  coreK: z.number().default(0.55),

  haloPad: z.number().default(4),
  trailK: z.number().default(0.7),
  campoX0: z.number().default(22),
  campoX1: z.number().default(135),
  campoY0: z.number().default(4),
  campoY1: z.number().default(70),
  entradaX: z.number().default(150),
  entradaY0: z.number().default(60),
  entradaY1: z.number().default(200),
  quedaF: z.number().default(5),
  succaoF: z.number().default(11),
  absorveF: z.number().default(4),
  aberturaPx: z.number().default(46),
  trailF: z.number().default(2),
  trailOp: z.number().default(0.26),
  haloOp: z.number().default(0.4),

  tintaAtraso: z.number().default(8),
  tintaStagger: z.number().default(7),
  tintaDurF: z.number().default(9),
  tintaFill: z.number().default(0.2),
  tintaSw: z.number().default(1.9),

  quicaN: z.number().default(3),
  quicaF: z.number().default(30),
  quicaDurF: z.number().default(22),
  quicaAltura: z.number().default(13),

  shakePx: z.number().default(2),
  flashOp: z.number().default(0.3),
  flashDurF: z.number().default(7),
  pulseAmp: z.number().default(0.05),

  fadeInF: z.number().default(3),
  fadeInDe: z.number().default(0.75),
  fadeOutF: z.number().default(10),

  corCorpo: z.string().default(KIN.gold),
  corGrao: z.string().default(KIN.cyan),
  corTemperado: z.string().default("#C8D45E"),
  corFundo: z.string().default(KIN.bg),
});
export type OSeuTemperoProps = z.infer<typeof oSeuTemperoSchema>;
export const oSeuTemperoDefaults: OSeuTemperoProps = oSeuTemperoSchema.parse({});

const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const bez = (p0: number, c: number, p1: number, t: number) =>
  (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * c + t * t * p1;

export const MotionOSeuTempero: React.FC<OSeuTemperoProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imp = useImpact(f, fps, p.contatoFrame, {
    shake: p.shakePx,
    flashDur: p.flashDurF,
    pulse: p.pulseAmp,
  });
  const fadeIn = interpolate(f, [0, p.fadeInF], [p.fadeInDe, 1], clamp);
  const fadeOut = interpolate(f, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], clamp);
  const fade = Math.min(fadeIn, fadeOut);

  const pose = emZona(
    { x: p.corpoX, y: p.corpoY, w: p.corpoW, h: p.corpoH },
    -90,
  );
  const sw = swDaPose(pose, p.telaPx);
  const n = Math.max(1, Math.round(p.nBaias));
  const baias = baiasEm(n);

  const resp = respiro(f, fps, 0.02, true) * (1 + imp.pulse);
  const respT = `translate(${CS.w / 2} ${CS.h / 2}) scale(${resp}) translate(${-CS.w / 2} ${-CS.h / 2})`;
  const poseT = `translate(${pose.cx} ${pose.cy}) rotate(${pose.rot}) scale(${pose.escala}) translate(${-CS.w / 2} ${-CS.h / 2})`;
  const estados: EstadoBaia[] = Array.from({ length: n }, () => "acesa" as EstadoBaia);
  const acende = Array.from({ length: n }, () => 1);

  const tinta = (i: number) =>
    interpolate(
      f,
      [
        p.impactFrame + p.tintaAtraso + i * p.tintaStagger,
        p.impactFrame + p.tintaAtraso + i * p.tintaStagger + p.tintaDurF,
      ],
      [0, 1],
      { ...clamp, easing: SUCK },
    );

  const destinoDaBaia = (i: number) => {
    const b = baias[Math.max(0, Math.min(n - 1, i))]!;
    const cyLocal = b.y + b.h / 2;
    return pose.cx + (cyLocal - CS.h / 2) * pose.escala;
  };

  const graos = Array.from({ length: Math.max(0, Math.round(p.graos)) }, (_, i) => {
    const nasce = p.impactFrame + i * p.staggerF;
    const r = p.graoMin + rnd(i, 1) * (p.graoMax - p.graoMin);
    const sx = p.campoX0 + rnd(i, 2) * (p.campoX1 - p.campoX0);
    const sy = p.campoY0 + rnd(i, 3) * (p.campoY1 - p.campoY0);
    const baia = Math.min(n - 1, Math.floor((i * n) / Math.max(1, p.graos)));
    const ey = p.entradaY0 + rnd(i, 4) * (p.entradaY1 - p.entradaY0);
    const dx = destinoDaBaia(baia);
    const dy = ey + (rnd(i, 5) - 0.5) * 26;

    const pos = (ff: number) => {
      const tA = interpolate(ff - nasce, [0, p.quedaF], [0, 1], { ...clamp, easing: SUCK });

      const cx = bez(sx, (sx + p.entradaX) / 2 - p.aberturaPx * (0.4 + rnd(i, 6) * 0.6), p.entradaX, tA);
      const cy = bez(sy, (sy + ey) / 2 + p.aberturaPx * (0.2 + rnd(i, 7) * 0.5), ey, tA);
      if (ff <= nasce + p.quedaF) return { x: cx, y: cy };
      const tB = interpolate(ff - nasce - p.quedaF, [0, p.succaoF], [0, 1], { ...clamp, easing: SUCK });
      return { x: p.entradaX + (dx - p.entradaX) * tB, y: ey + (dy - ey) * tB };
    };

    const vivo = f >= nasce && f <= nasce + p.quedaF + p.succaoF + p.absorveF;
    const eng = interpolate(
      f - nasce - p.quedaF - p.succaoF,
      [0, p.absorveF],
      [1, 0.12],
      { ...clamp, easing: SUCK },
    );
    const op = interpolate(
      f - nasce - p.quedaF - p.succaoF,
      [0, p.absorveF],
      [1, 0],
      clamp,
    );
    const a = pos(f);
    const b = pos(f - p.trailF);
    return { i, r, vivo, eng, op, a, b };
  });

  const arestaY = pose.cy - (CS.w / 2 - CS.carc.x) * pose.escala;
  const quicas = Array.from({ length: Math.max(0, Math.round(p.quicaN)) }, (_, k) => {
    const t0 = p.quicaF + k * 4;
    const t = interpolate(f - t0, [0, p.quicaDurF], [0, 1], clamp);
    const x = destinoDaBaia(1 + k * 2) + (rnd(k, 9) - 0.5) * 18;
    const salto = Math.abs(Math.sin(Math.PI * t * 2.2)) * (1 - t) * (1 - t) * p.quicaAltura;
    const op = f < t0 ? 0 : interpolate(t, [0, 0.08, 0.86, 1], [0, 1, 1, 0.85], clamp);
    return { k, x, y: arestaY - salto, r: p.graoMin * p.coreK * 1.15, op };
  });

  const G = "tmpGlow";
  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: p.scrimX,
            top: p.scrimY,
            width: p.scrimW,
            height: p.scrimH,
            borderRadius: p.scrimRaio,
            background: p.corFundo,
            opacity: p.scrimOp * fade,
            filter: `blur(${p.scrimBlur}px)`,
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)`, pointerEvents: "none" }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <GlowDefs id={G} std={3.2} />
            <GlowDefs id="csvGlow" std={3.2} />
          </defs>

          <g transform={poseT} opacity={fade}>
            <g transform={respT}>
              <rect
                x={CS.carc.x}
                y={CS.carc.y}
                width={CS.carc.w}
                height={CS.carc.h}
                rx={CS.carc.ch}
                fill={p.corFundo}
                opacity={p.corpoFundoOp}
              />
            </g>
          </g>

          <Chassi
            pose={pose}
            estados={estados}
            acende={acende}
            nasce={1}
            paredes={1}
            trilhoOn={1}
            busOn={p.busOn}
            pulse={imp.pulse}
            respiroOn
            op={fade}
            telaPx={p.telaPx}
            glowId="csvGlow"
          />

          <g transform={poseT} opacity={fade}>
            <g transform={respT}>
              {baias.map((b, i) => {
                const t = tinta(i);
                if (t <= 0.01) return null;
                return (
                  <g key={i}>
                    <rect
                      x={b.x}
                      y={b.y}
                      width={b.w}
                      height={b.h}
                      rx={Math.min(6, b.h / 3)}
                      fill={p.corTemperado}
                      opacity={p.tintaFill * t}
                    />
                    <rect
                      x={b.x}
                      y={b.y}
                      width={b.w}
                      height={b.h}
                      rx={Math.min(6, b.h / 3)}
                      fill="none"
                      stroke={p.corTemperado}
                      strokeWidth={sw * p.tintaSw}
                      strokeLinejoin="round"
                      opacity={t}
                    />
                    <circle
                      cx={b.x + b.w - b.h * 0.42}
                      cy={b.y + b.h / 2}
                      r={Math.max(1.6, b.h * 0.13)}
                      fill={p.corTemperado}
                      opacity={t}
                      filter={`url(#${G})`}
                    />
                  </g>
                );
              })}
            </g>
          </g>

          <g opacity={fade}>
            {graos.map((g) =>
              !g.vivo ? null : (
                <g key={g.i} opacity={g.op}>
                  <line
                    x1={g.b.x}
                    y1={g.b.y}
                    x2={g.a.x}
                    y2={g.a.y}
                    stroke={p.corGrao}
                    strokeWidth={g.r * p.trailK * g.eng}
                    strokeLinecap="round"
                    opacity={p.trailOp}
                  />
                  <circle cx={g.a.x} cy={g.a.y} r={g.r * p.coreK * g.eng + p.haloPad} fill={p.corFundo} opacity={p.haloOp} />
                  <circle cx={g.a.x} cy={g.a.y} r={g.r * p.coreK * g.eng} fill={p.corGrao} filter={`url(#${G})`} />
                </g>
              ),
            )}
            {quicas.map((q) =>
              q.op <= 0.01 ? null : (
                <g key={`q${q.k}`} opacity={q.op}>
                  <circle cx={q.x} cy={q.y} r={q.r + p.haloPad} fill={p.corFundo} opacity={p.haloOp} />
                  <circle cx={q.x} cy={q.y} r={q.r} fill={p.corTemperado} filter={`url(#${G})`} />
                </g>
              ),
            )}
          </g>
        </svg>
      </AbsoluteFill>

      <Flash
        opacity={imp.flash * p.flashOp * fade}
        color="#FFE7B0"
        at={`${(pose.cx / 1920) * 100}% ${(pose.cy / 1080) * 100}%`}
      />
    </AbsoluteFill>
  );
};

export default MotionOSeuTempero;
