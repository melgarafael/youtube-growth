import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, SNAP, OUT, clamp, useImpact, GlowDefs } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Chassi, emZona, centroBaia, paraTela, CS, type EstadoBaia } from "./chassiSoVendas";
import { Glifo } from "./glifosV2";

export const motionBaiasQueFechamSchema = z.object({
  durF: z.number().default(327),
  impactFrame: z.number().default(274),
  transparent: z.boolean().default(true),
  x: z.number().default(1600),
  y: z.number().default(16),
  w: z.number().default(300),
  h: z.number().default(314),
  scrimOp: z.number().default(0.86),
  fadeOutF: z.number().default(8),
  entradaF: z.number().default(5),
});

export const motionBaiasQueFechamDefaults = {
  durF: 327,
  impactFrame: 274,
  transparent: true,
  x: 1600,
  y: 16,
  w: 300,
  h: 314,
  scrimOp: 0.86,
  fadeOutF: 8,
  entradaF: 5,
};

const GLIFOS = ["kanban", "chavedefenda", "agente", "medidor", "anel", "balao"];
const CLIENTE = [3, 5];
const TECNICA = [0, 1, 2, 4];
const N = 6;

const F_MORTE_A = 12;
const F_MORTE_B = 80;
const F_TRILHO = 113;
const F_OLHOS = 184;
const F_DESCE = 241;

const F_RESPIRO = 292;

const MORTE = [F_MORTE_A, F_MORTE_B];
const MORTE_BAIA = [2, 4];
const MORTE_DUR = [10, 8];
const PERSIANA_DUR = 5;
const OLHO_R = 11;

const Olho: React.FC<{
  cx: number;
  cy: number;
  ab: number;
  cor: string;
  aceso: number;
  esc: number;
  op: number;
  glow: string;
}> = ({ cx, cy, ab, cor, aceso, esc, op, glow }) => {
  if (op <= 0.01) return null;
  const hh = OLHO_R * 0.74 * ab;
  const d =
    `M${cx - OLHO_R} ${cy}Q${cx} ${cy - hh} ${cx + OLHO_R} ${cy}` +
    `Q${cx} ${cy + hh} ${cx - OLHO_R} ${cy}Z`;
  return (
    <g opacity={op} transform={`translate(${cx} ${cy}) scale(${esc}) translate(${-cx} ${-cy})`}>
      {aceso > 0.02 ? <path d={d} fill={KIN.green} opacity={0.14 * aceso} /> : null}
      <path d={d} fill="none" stroke={cor} strokeWidth={2} strokeLinejoin="round" filter={glow} />
      {ab > 0.12 ? (
        <circle cx={cx} cy={cy} r={OLHO_R * 0.3 * ab} fill={cor} opacity={0.9} />
      ) : null}
      {aceso > 0.02 ? (
        <circle
          cx={cx}
          cy={cy}
          r={OLHO_R + 5}
          fill="none"
          stroke={KIN.green}
          strokeWidth={2}
          opacity={aceso}
        />
      ) : null}
    </g>
  );
};

export const MotionBaiasQueFecham: React.FC<z.infer<typeof motionBaiasQueFechamSchema>> = ({
  durF,
  impactFrame,
  x,
  y,
  w,
  h,
  scrimOp,
  fadeOutF,
  entradaF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.08 });

  const entrada = interpolate(frame, [0, Math.max(1, entradaF)], [0, 1], { ...clamp, easing: OUT });
  const fade = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1;
  const viva = entrada * fade;

  const corpo = { x: x + 20, y: y + 20, w: w - 100, h: h - 44 };
  const pose = emZona(corpo, 0, 8);
  const centros = Array.from({ length: N }, (_, i) => paraTela(pose, centroBaia(i, N)));
  const baiaH = ((CS.faixa.y1 - CS.faixa.y0 - CS.faixa.gap * (N - 1)) / N) * pose.escala;
  const baiaX0 = paraTela(pose, { x: CS.faixa.x, y: 0 }).x;
  const baiaW = CS.faixa.w * pose.escala;
  const trilhoX = x + w - 88;
  const olhoX = x + w - 56;
  const tTopo = centros[0]!.y - baiaH / 2;
  const tBase = centros[N - 1]!.y + baiaH / 2;

  const acende = Array.from({ length: N }, () => 1);
  const estados: EstadoBaia[] = Array.from({ length: N }, () => "acesa");
  const pontoMorto: { x: number; y: number; r: number }[] = [];
  const pulsos: number[] = [];
  MORTE.forEach((f0, k) => {
    const i = MORTE_BAIA[k]!;
    const dur = MORTE_DUR[k]!;
    const t = interpolate(frame, [f0, f0 + dur], [1, 0], { ...clamp, easing: SUCK });
    acende[i] = t;
    if (frame >= f0 + dur) estados[i] = "vazia";

    if (frame >= f0 && frame <= f0 + dur + 4) {
      const c = centros[i]!;
      pontoMorto.push({
        x: c.x - baiaW * 0.34,
        y: c.y,
        r: Math.max(0, interpolate(frame, [f0 + dur * 0.4, f0 + dur, f0 + dur + 4], [7, 3.2, 0], clamp)),
      });
    }
    const p = interpolate(frame, [f0, f0 + 12], [0, 1], { ...clamp, easing: SUCK });
    if (p > 0 && p < 1) pulsos.push(p);
  });

  const trilhoT = interpolate(frame, [F_TRILHO, F_TRILHO + 10], [0, 1], { ...clamp, easing: SUCK });
  const over = interpolate(
    frame,
    [F_TRILHO + 10, F_TRILHO + 12, F_TRILHO + 15],
    [1, 1.08, 1],
    clamp,
  );
  const trilhoY1 = tTopo + (tBase - tTopo) * trilhoT * over;

  const pulsoTrilho =
    frame < F_TRILHO + 10
      ? -1
      : frame < F_TRILHO + 26
        ? interpolate(frame, [F_TRILHO + 10, F_TRILHO + 26], [0, 1], { ...clamp, easing: SUCK })
        : ((frame - F_TRILHO - 26) % 54) / 54;

  const olhos = centros.map((c, i) => {
    const t0 = F_OLHOS + i * 3;
    const nasce = interpolate(frame, [t0, t0 + 9], [0, 1], { ...clamp, easing: SNAP });
    const cli = CLIENTE.includes(i);

    const idx = TECNICA.indexOf(i);

    const fechaF = impactFrame - 4 + Math.max(0, idx) * 2;
    const ab = cli
      ? interpolate(frame, [F_DESCE + 8, F_DESCE + 12], [0.5, 1], clamp)
      : interpolate(frame, [fechaF, fechaF + 4], [0.5, 0], clamp);
    const aceso = cli ? interpolate(frame, [F_DESCE + 11, F_DESCE + 12], [0, 1], clamp) : 0;
    const flash = cli ? interpolate(frame - (F_DESCE + 12), [0, 1, 2], [1, 1, 0], clamp) : 0;
    return {
      cy: c.y,
      ab,
      aceso,
      nasce,
      flash,
      cor: cli && aceso > 0.5 ? KIN.green : KIN.gold,
      esc: interpolate(nasce, [0, 1], [0.4, 1]) * (1 + flash * 0.18),
    };
  });

  const punhoOp = interpolate(frame, [F_OLHOS, F_OLHOS + 4], [0, 1], clamp);
  const punhoRic = interpolate(
    frame,
    [F_OLHOS + 2, F_OLHOS + 4, F_OLHOS + 7],
    [0, -5, 0],
    clamp,
  );
  const punhoY =
    interpolate(frame, [F_DESCE, F_DESCE + 12], [tTopo + 6, centros[5]!.y], {
      ...clamp,
      easing: SUCK,
    }) + punhoRic;

  const persianas = TECNICA.map((i, k) => {

    const f0 = impactFrame - PERSIANA_DUR + k * 2;
    const t = interpolate(frame, [f0, f0 + PERSIANA_DUR], [0, 1], { ...clamp, easing: SUCK });
    const tPrev = interpolate(frame - 1, [f0, f0 + PERSIANA_DUR], [0, 1], { ...clamp, easing: SUCK });
    const c = centros[i]!;
    const topo = c.y - baiaH / 2;
    if (frame >= f0 + PERSIANA_DUR) estados[i] = "fechada";

    const ric = interpolate(frame, [f0 + PERSIANA_DUR, f0 + PERSIANA_DUR + 3], [-4, 0], {
      ...clamp,
      easing: SNAP,
    });
    const recuo = interpolate(frame, [f0 + PERSIANA_DUR, f0 + PERSIANA_DUR + 6], [0, 6], clamp);
    return {
      i,
      topo,
      alt: Math.max(0, baiaH * t + ric),
      x0: baiaX0 + recuo,
      w: Math.max(0, baiaW - recuo * 2),
      op: t <= 0 ? 0 : 1,
      pousada: interpolate(frame, [f0 + PERSIANA_DUR + 2, f0 + PERSIANA_DUR + 8], [1, 0.24], clamp),
      flash: interpolate(frame - (f0 + PERSIANA_DUR), [0, 1, 2], [1, 1, 0], clamp),
      blur: Math.min(5, (t - tPrev) * baiaH * 0.5),
      cy: c.y,
    };
  });

  const resp = interpolate(frame, [F_RESPIRO, F_RESPIRO + 4, F_RESPIRO + 9], [1, 1.02, 1], clamp);
  const cxZ = x + w / 2;
  const cyZ = y + h / 2;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <ScrimBox
        x={x}
        y={y}
        w={w}
        h={h}
        fadeL={44}
        fadeR={34}
        fadeT={26}
        fadeB={28}
        op={scrimOp * viva}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="bqfG" std={2.4} />
          <GlowDefs id="bqfGF" std={5} />
        </defs>
        <g
          transform={
            `translate(${imp.shakeX} ${imp.shakeY}) ` +
            `translate(${cxZ} ${cyZ}) scale(${resp}) translate(${-cxZ} ${-cyZ})`
          }
          opacity={viva}
        >
          <Chassi
            pose={pose}
            estados={estados}
            acende={acende}
            glifos={GLIFOS}
            nasce={1}
            paredes={1}
            trilhoOn={1}
            busOn={1}
            pulsos={pulsos}
            pulse={imp.pulse}
            op={1}
            glowId="bqfG"
          />

          {pontoMorto.map((p, k) =>
            p.r <= 0.05 ? null : (
              <circle key={`pm${k}`} cx={p.x} cy={p.y} r={p.r} fill={KIN.gold} filter="url(#bqfG)" />
            ),
          )}

          {persianas.map((p) =>
            p.op <= 0 || p.alt <= 0.2 ? null : (
              <g key={`ps${p.i}`} style={p.blur > 0.25 ? { filter: `blur(${p.blur}px)` } : undefined}>
                <rect
                  x={p.x0}
                  y={p.topo}
                  width={p.w}
                  height={p.alt}
                  fill={KIN.cyan}
                  opacity={0.42 * p.pousada + 0.1}
                />
                <line
                  x1={p.x0}
                  x2={p.x0 + p.w}
                  y1={p.topo + p.alt}
                  y2={p.topo + p.alt}
                  stroke={KIN.cyan}
                  strokeWidth={2.4}
                  filter="url(#bqfG)"
                />
                {p.flash > 0.02 ? (
                  <line
                    x1={p.x0}
                    x2={p.x0 + p.w}
                    y1={p.topo + p.alt}
                    y2={p.topo + p.alt}
                    stroke="#FFFFFF"
                    strokeWidth={4}
                    opacity={p.flash}
                    filter="url(#bqfGF)"
                  />
                ) : null}
              </g>
            ),
          )}

          {trilhoT > 0.01 ? (
            <>
              <line
                x1={trilhoX}
                x2={trilhoX}
                y1={tTopo}
                y2={trilhoY1}
                stroke={KIN.gold}
                strokeWidth={7}
                strokeLinecap="round"
                opacity={0.18}
              />
              <line
                x1={trilhoX}
                x2={trilhoX}
                y1={tTopo}
                y2={trilhoY1}
                stroke={KIN.gold}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              {pulsoTrilho >= 0 ? (
                <circle
                  cx={trilhoX}
                  cy={tTopo + (tBase - tTopo) * pulsoTrilho}
                  r={3.4}
                  fill={KIN.gold}
                  filter="url(#bqfG)"
                />
              ) : null}
            </>
          ) : null}

          {olhos.map((o, i) =>
            o.nasce <= 0.02 ? null : (
              <g key={`ol${i}`}>
                <line
                  x1={trilhoX}
                  x2={olhoX - OLHO_R}
                  y1={o.cy}
                  y2={o.cy}
                  stroke={KIN.gold}
                  strokeWidth={1.6}
                  opacity={0.45 * o.nasce}
                />
                <Olho
                  cx={olhoX}
                  cy={o.cy}
                  ab={o.ab}
                  cor={o.cor}
                  aceso={o.aceso}
                  esc={o.esc}
                  op={o.nasce}
                  glow="url(#bqfG)"
                />
              </g>
            ),
          )}

          {punhoOp > 0.01 ? (
            <Glifo
              nome="cursor"
              cor={KIN.gold}
              tam={26}
              x={trilhoX}
              y={punhoY}
              peso={2.2}
              opacidade={punhoOp}
              filtro="url(#bqfG)"
            />
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
