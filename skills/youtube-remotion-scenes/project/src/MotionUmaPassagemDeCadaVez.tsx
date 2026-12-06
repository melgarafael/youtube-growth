import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";

export const umaPassagemDeCadaVezSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  margem: z.number(),

  scrimOp: z.number(),
  fadeL: z.number(), fadeR: z.number(), fadeT: z.number(), fadeB: z.number(),

  fSai: z.number(), fMorre: z.number(), suckX: z.number(),

  tique: z.number(),
  slotX: z.number(), slotW: z.number(), fenda: z.number(), barra: z.number(),
  passagem1Y: z.number(), passoY: z.number(), nPassagens: z.number(),
  fDup: z.number(), fSerie: z.number(), staggerPass: z.number(),
  pulsoX1: z.number(), pulsoDur: z.number(), rastro: z.number(),

  campoX0: z.number(), campoX1: z.number(), campoY0: z.number(), campoY1: z.number(),
  loteF: z.array(z.number()), loteN: z.array(z.number()),
  loteEsp: z.array(z.number()), loteTam: z.array(z.number()),
  staggerObj: z.number(), fEntra: z.number(), idadeMin: z.number(), fLento: z.number(),
  saidaX: z.number(),
  shake: z.number(),
  corOuro: z.string(), corCiano: z.string(), corVermelho: z.string(), corAmbar: z.string(),
});
export type UmaPassagemDeCadaVezProps = z.infer<typeof umaPassagemDeCadaVezSchema>;

const ip = (f: number, a: number, b: number, x: number, y: number, e?: (t: number) => number) =>
  interpolate(f, [a, b], [x, y], e ? { ...clamp, easing: e } : clamp);

const rnd = (i: number, s: number) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const mix = (a: string, b: string, t: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [r1, g1, b1] = h(a);
  const [r2, g2, b2] = h(b);
  const k = Math.max(0, Math.min(1, t));
  const v = (x: number, y: number) => Math.round(x + (y - x) * k);
  return `rgb(${v(r1, r2)},${v(g1, g2)},${v(b1, b2)})`;
};

const ESPECIE = ["envelope", "balao", "silhueta", "tag", "balao"];

export const MotionUmaPassagemDeCadaVez: React.FC<UmaPassagemDeCadaVezProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.14, flashDur: 6 });

  const nasceCena = ip(frame, 0, 6, 0, 1, OUT);
  const fade = nasceCena * (1 - ip(frame, p.fSai, p.fMorre, 0, 1));
  const sucX = ip(frame, p.fSai, p.fMorre, 0, -p.suckX, SUCK);

  const nascePassagem = (i: number) => {
    if (i === 0) return 0;
    if (i === 1) return p.fDup;
    if (i === p.nPassagens - 1) return p.impactFrame;
    return p.fSerie + (i - 2) * p.staggerPass;
  };
  const passagemY = (i: number) => p.passagem1Y - i * p.passoY;
  const ativas = (f: number) => {
    let n = 0;
    for (let i = 0; i < p.nPassagens; i++) if (f >= nascePassagem(i)) n++;
    return n;
  };

  type Obj = { nasce: number; esp: number; tam: number; hx: number; hy: number };
  const objs: Obj[] = [];
  for (let l = 0; l < p.loteF.length; l++) {
    for (let k = 0; k < p.loteN[l]; k++) {
      const i = objs.length;
      objs.push({
        nasce: p.loteF[l] + k * p.staggerObj,
        esp: p.loteEsp[l],
        tam: p.loteTam[l],
        hx: p.campoX0 + rnd(i, 1) * (p.campoX1 - p.campoX0),
        hy: p.campoY0 + rnd(i, 2) * (p.campoY1 - p.campoY0),
      });
    }
  }

  const passaEm = new Array<number>(objs.length).fill(-1);
  const passaEmQual = new Array<number>(objs.length).fill(0);
  {
    let prox = 0;
    for (let k = 1; k * p.tique <= p.durF; k++) {
      const fk = k * p.tique;
      const cap = ativas(fk);
      for (let c = 0; c < cap; c++) {
        if (prox >= objs.length || objs[prox].nasce + p.idadeMin > fk) break;
        passaEm[prox] = fk;
        passaEmQual[prox] = c;
        prox++;
      }
    }
  }

  const vermelho = (i: number) =>
    ip(frame, p.impactFrame - 3 - (p.nPassagens - 1 - i) * 0.5,
       p.impactFrame - (p.nPassagens - 1 - i) * 0.5, 0, 1);

  const rico = frame >= p.impactFrame + 6
    ? Math.sin((frame - p.impactFrame - 6) * 0.9) * ip(frame, p.impactFrame + 6, p.impactFrame + 28, 2, 0)
    : 0;

  const dx = p.zonaX + p.margem;
  const dy = p.zonaY + p.margem;
  const dw = p.zonaW - p.margem * 2;
  const dh = p.zonaH - p.margem * 2;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
        fadeL={p.fadeL} fadeR={p.fadeR} fadeT={p.fadeT} fadeB={p.fadeB}
        op={p.scrimOp * fade}
      />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="upcv-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={2.2} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="upcv-glow-fino" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={1.1} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="upcv-blur" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={3.4} />
          </filter>
          <clipPath id="upcv-ilha">
            <rect x={dx} y={dy} width={dw} height={dh} />
          </clipPath>
        </defs>

        <g clipPath="url(#upcv-ilha)" opacity={fade}>
          <g transform={`translate(${dx + imp.shakeX + sucX} ${dy + imp.shakeY})`}>

            {objs.map((o, i) => {
              if (frame < o.nasce) return null;
              const idade = frame - o.nasce;
              const tp = passaEm[i];
              const py = passagemY(passaEmQual[i]);
              const fim = tp >= 0 ? tp + p.pulsoDur : Infinity;
              if (frame > fim) return null;

              const vem = ip(frame, o.nasce, o.nasce + p.fEntra, 0, 1, OUT);
              const derivaX = Math.sin(frame * 0.028 + i * 1.3) * 9;
              const derivaY = Math.cos(frame * 0.023 + i * 2.1) * 7;
              let x = -20 + (o.hx + 20) * vem + derivaX;
              let y = o.hy + derivaY;
              let borrado = false;

              if (tp >= 0) {

                const puxa = ip(frame, tp - 10, tp, 0, 1, SUCK);
                x = x + (p.slotX - 14 - x) * puxa;
                y = y + (py - y) * puxa;
                if (frame >= tp) {
                  const t = ip(frame, tp, tp + p.pulsoDur, 0, 1, SUCK);
                  x = p.slotX - 14 + (p.saidaX - (p.slotX - 14)) * t;
                  y = py;
                  borrado = t > 0.12 && t < 0.95;
                }
              }

              const escala = ip(frame, o.nasce, o.nasce + 8, 0.6, 1, SNAP);
              const envelhece = frame >= p.fLento ? ip(idade, 45, 140, 0, 1) : 0;

              const cor =
                envelhece < 0.55
                  ? mix(p.corCiano, KIN.ink, envelhece / 0.55)
                  : mix(KIN.ink, mix(p.corAmbar, KIN.ink, 0.45), (envelhece - 0.55) / 0.45);
              const op =
                ip(frame, o.nasce, o.nasce + 8, 0, 1) *
                (1 - envelhece * 0.42) *
                (tp >= 0 && frame >= tp ? 1 - ip(frame, tp + p.pulsoDur * 0.55, fim, 0, 1) : 1);
              const ang = Math.sin(frame * 0.019 + i * 2.7) * 7;
              const tracejado = o.esp === 4;

              return (
                <g
                  key={i}
                  transform={`rotate(${ang} ${x} ${y})`}
                  filter={borrado ? "url(#upcv-blur)" : "url(#upcv-glow)"}
                  strokeDasharray={tracejado ? "5 4" : undefined}
                >
                  <Glifo
                    nome={ESPECIE[o.esp]}
                    cor={cor}
                    tam={o.tam * escala}
                    x={x}
                    y={y}
                    peso={1.8}
                    opacidade={op}
                  />
                </g>
              );
            })}

            {Array.from({ length: p.nPassagens }, (_, i) => {
              const f0 = nascePassagem(i);
              if (frame < f0) return null;
              const cy = passagemY(i) + (i > 0 ? rico : 0);
              const ent = ip(frame, f0, f0 + 9, 0, 1, SNAP);
              const salto = (1 - ent) * (i === 0 ? 3 : 4);
              const cor = mix(p.corOuro, p.corVermelho, vermelho(i));
              const opBase = (1 - i * 0.07) * ent;
              const meia = p.fenda / 2 + p.barra / 2;
              return (
                <g key={`p${i}`} opacity={opBase} filter="url(#upcv-glow-fino)">
                  <rect x={p.slotX} y={cy - meia - p.barra / 2 - salto} width={p.slotW}
                        height={p.barra} fill={cor} rx={1.5} />
                  <rect x={p.slotX} y={cy + meia - p.barra / 2 + salto} width={p.slotW}
                        height={p.barra} fill={cor} rx={1.5} />
                </g>
              );
            })}

            {Array.from({ length: Math.ceil(p.durF / p.tique) + 1 }, (_, k) => k * p.tique)
              .filter((fk) => frame >= fk && frame <= fk + p.pulsoDur && fk > 0)
              .map((fk) =>
                Array.from({ length: ativas(fk) }, (_, i) => {
                  const t = ip(frame, fk, fk + p.pulsoDur, 0, 1, OUT);
                  const x0 = p.slotX + p.slotW + 8;
                  const x = x0 + (p.pulsoX1 - x0) * t;
                  const y = passagemY(i) + (i > 0 ? rico : 0);
                  const op = (1 - t) * 0.95;
                  return (
                    <g key={`t${fk}-${i}`} filter="url(#upcv-glow)">
                      {frame >= p.fLento && (
                        <line x1={Math.max(x0, x - p.rastro)} y1={y} x2={x} y2={y}
                              stroke={p.corCiano} strokeWidth={2} opacity={op * 0.4}
                              strokeLinecap="round" />
                      )}
                      <circle cx={x} cy={y} r={5.5 + imp.pulse * 6} fill={p.corCiano} opacity={op} />
                    </g>
                  );
                }),
              )}

            {imp.flash > 0.01 && (
              <rect
                x={p.slotX - 10}
                y={passagemY(p.nPassagens - 1) - 24}
                width={p.slotW + 20}
                height={p.passagem1Y - passagemY(p.nPassagens - 1) + 48}
                fill="#FFFFFF"
                opacity={imp.flash}
                style={{ mixBlendMode: "screen" }}
              />
            )}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const umaPassagemDeCadaVezDefaults: UmaPassagemDeCadaVezProps = {
  durF: 283,
  impactFrame: 247,
  transparent: true,
  zonaX: 20, zonaY: 40, zonaW: 480, zonaH: 260,
  margem: 24,
  scrimOp: 0.88,
  fadeL: 24, fadeR: 24, fadeT: 24, fadeB: 24,
  fSai: 273, fMorre: 281, suckX: 130,
  tique: 15,
  slotX: 250, slotW: 84, fenda: 26, barra: 4,
  passagem1Y: 194, passoY: 40, nPassagens: 6,
  fDup: 200, fSerie: 214, staggerPass: 4,
  pulsoX1: 424, pulsoDur: 13, rastro: 46,
  campoX0: 44, campoX1: 222, campoY0: 42, campoY1: 184,
  loteF: [12, 36, 103, 123, 143, 158, 185, 191],
  loteN: [2, 3, 4, 5, 6, 7, 5, 5],
  loteEsp: [0, 0, 1, 2, 3, 4, 1, 3],
  loteTam: [28, 28, 28, 24, 26, 28, 26, 26],
  staggerObj: 2, fEntra: 36, idadeMin: 45, fLento: 185,
  saidaX: 448,
  shake: 4,
  corOuro: KIN.gold, corCiano: KIN.cyan, corVermelho: KIN.red, corAmbar: KIN.gold,
};
