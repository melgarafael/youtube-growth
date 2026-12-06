import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Avatar } from "./avatarHumanoXIa";

export const TUBO = {
  pequeno: { w: 170, h: 128, top: 814, entrada: 804 },
  grande: { w: 240, h: 94, top: 810, entrada: 800 },
  sw: 3,
  cor: KIN.gold,
  ficha: { n: 5, r: 8 },
  plinto: { sw: 3, h: 8, y: 908 },
  avatar: 34,
  avatarY: 938,
  rotulo: 30,
  padX: 34,
} as const;

export const FAIXAS = [3, 2, 4, 3, 3] as const;

export const GARGANTA = [0.34, 0.46, 0.28, 0.34, 0.22] as const;

export const SOBREVIVEM = [0, 2, 4] as const;

export type Tam = "pequeno" | "grande";

export function funilXY(i: number, n: number, tam: Tam, zx: number, zw: number) {
  const g = TUBO[tam];
  const x0 = zx + TUBO.padX;
  const inner = zw - TUBO.padX * 2;
  const gap = n > 1 ? (inner - n * g.w) / (n - 1) : 0;
  return { cx: x0 + i * (g.w + gap) + g.w / 2, top: g.top, w: g.w, h: g.h, entrada: g.entrada };
}

const contornoD = (cx: number, top: number, w: number, h: number, gargantaU: number) => {
  const wb = w * gargantaU;
  return `M ${cx - w / 2} ${top} L ${cx + w / 2} ${top} L ${cx + wb / 2} ${top + h} L ${cx - wb / 2} ${top + h} Z`;
};
const divisoresD = (cx: number, top: number, w: number, h: number, gargantaU: number, k: number) => {
  const d: string[] = [];
  for (let j = 1; j < k; j++) {
    const u = j / k;
    const wj = w + (w * gargantaU - w) * u;
    const y = top + h * u;
    d.push(`M ${cx - wj / 2} ${y} L ${cx + wj / 2} ${y}`);
  }
  return d.join(" ");
};

const Traco: React.FC<{ d: string; cor: string; sw: number; op: number; halo?: number }> = ({
  d,
  cor,
  sw,
  op,
  halo = 5,
}) => (
  <>
    <path d={d} fill="none" stroke={KIN.bg} strokeWidth={sw + halo} strokeLinejoin="round" strokeLinecap="round" opacity={op * 0.9} />
    <path d={d} fill="none" stroke={cor} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" opacity={op} />
  </>
);

export const Tubo: React.FC<{
  cx: number;
  top: number;
  w: number;
  h: number;
  k: number;
  garganta: number;
  cor: string;

  t: number;

  acesa: number;
  op: number;

  fundo: number;
  blur: number;
  dy: number;
}> = ({ cx, top, w, h, k, garganta, cor, t, acesa, op, fundo, blur, dy }) => {
  if (t <= 0.01 || op <= 0.01) return null;
  const esc = interpolate(t, [0, 0.62, 1], [0.55, 1.05, 1], { ...clamp, easing: SNAP });
  const o = op * Math.min(1, t * 1.8);
  return (
    <g
      transform={`translate(${cx} ${top + h / 2}) scale(${esc}) translate(${-cx} ${-(top + h / 2)}) translate(0 ${dy})`}
      style={blur > 0.2 ? { filter: `blur(${blur}px)` } : undefined}
    >
      <path d={contornoD(cx, top, w, h, garganta)} fill={cor} fillOpacity={(0.15 + 0.1 * acesa) * o * fundo} stroke="none" />
      <Traco d={contornoD(cx, top, w, h, garganta)} cor={cor} sw={TUBO.sw} op={o * (0.62 + 0.38 * acesa)} />
      <Traco d={divisoresD(cx, top, w, h, garganta, k)} cor={cor} sw={TUBO.sw - 0.6} op={o * (0.5 + 0.5 * acesa)} halo={4} />
    </g>
  );
};

const Fichas: React.FC<{
  cx: number;
  top: number;
  h: number;
  w: number;
  garganta: number;
  cor: string;
  frame: number;
  desde: number;
  vel: number;
  entrada: number;

  peloMeio: boolean;
  op: number;
  dy: number;
}> = ({ cx, top, h, w, garganta, cor, frame, desde, vel, entrada, peloMeio, op, dy }) => {
  if (op <= 0.01 || frame < desde) return null;
  const yIni = peloMeio ? top + h * 0.42 : entrada;
  const yFim = top + h - 4;
  const larg = (y: number) => {
    const u = Math.max(0, Math.min(1, (y - top) / h));
    return (w + (w * garganta - w) * u) / 2;
  };
  return (
    <g opacity={op} transform={`translate(0 ${dy})`}>
      {Array.from({ length: TUBO.ficha.n }, (_, i) => {
        const p = (((frame - desde) * vel + i * 0.21) % 1 + 1) % 1;
        const y = yIni + (yFim - yIni) * p;
        const meia = Math.max(6, larg(y) - TUBO.ficha.r - 3);
        const xOff = peloMeio && p < 0.22
          ? -meia - (1 - p / 0.22) * (w * 0.34)
          : Math.sin((i * 2.1 + p * 3.4)) * meia * 0.55;
        const o = interpolate(p, [0, 0.06, 0.9, 1], [0, 1, 1, 0], clamp);
        return (
          <g key={i}>
            <circle cx={cx + xOff} cy={y} r={TUBO.ficha.r + 3} fill={KIN.bg} opacity={0.85 * o} />
            <circle cx={cx + xOff} cy={y} r={TUBO.ficha.r} fill={cor} opacity={o} />
          </g>
        );
      })}
    </g>
  );
};

const Alvo: React.FC<{ cx: number; top: number; t: number; entrada: number }> = ({ cx, top, t, entrada }) => {
  if (t <= 0.01) return null;
  const y = interpolate(t, [0, 1], [entrada - 2, top], { ...clamp, easing: SNAP });
  const r = 11;
  return (
    <g opacity={Math.min(1, t * 2)}>
      <circle cx={cx} cy={y} r={r + 4} fill={KIN.bg} opacity={0.8} />
      <circle cx={cx} cy={y} r={r} fill="none" stroke={KIN.cyan} strokeWidth={3} />
      <path
        d={`M ${cx - r - 5} ${y} h ${r + 1} M ${cx + 4} ${y} h ${r + 1} M ${cx} ${y - r - 5} v ${r + 1} M ${cx} ${y + 4} v ${r + 1}`}
        fill="none"
        stroke={KIN.cyan}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );
};

const Plinto: React.FC<{ cx: number; w: number; cor: string; t: number }> = ({ cx, w, cor, t }) => {
  if (t <= 0.01) return null;
  const ww = w * interpolate(t, [0, 1], [0.3, 1], { ...clamp, easing: SNAP });
  const y = TUBO.plinto.y;
  const d = `M ${cx - ww / 2} ${y} h ${ww} M ${cx - ww / 2} ${y} v ${TUBO.plinto.h} M ${cx + ww / 2} ${y} v ${TUBO.plinto.h}`;
  return <Traco d={d} cor={cor} sw={TUBO.plinto.sw} op={Math.min(1, t * 1.6) * 0.92} halo={4} />;
};

export const umFunilPorObjetivoSchema = z.object({
  durF: z.number().default(135),

  impactFrame: z.number().default(12),

  picoF: z.number().default(61),
  fase: z.enum(["quantos", "dequem"]).default("quantos"),

  n: z.number().default(5),
  tam: z.enum(["pequeno", "grande"]).default("pequeno"),

  rotulos: z.array(z.string()).default([]),

  scrimF: z.number().default(2),

  cloneF: z.number().default(44),

  alvoF: z.number().default(91),

  plintoF: z.number().default(22),

  donoF: z.array(z.number()).default([]),
  zonaX: z.number().default(320),
  zonaY: z.number().default(800),
  zonaW: z.number().default(1160),
  zonaH: z.number().default(180),
  scrimOp: z.number().default(0.86),
  fadeInF: z.number().default(6),
  fadeOutF: z.number().default(8),
  transparent: z.boolean().default(true),
});
export type UmFunilPorObjetivoProps = z.infer<typeof umFunilPorObjetivoSchema>;

export const umFunilPorObjetivoDefaults: UmFunilPorObjetivoProps = {
  durF: 135,
  impactFrame: 12,
  picoF: 61,
  fase: "quantos",
  n: 5,
  tam: "pequeno",
  rotulos: [],
  scrimF: 2,
  cloneF: 44,
  alvoF: 91,
  plintoF: 22,
  donoF: [],
  zonaX: 320,
  zonaY: 800,
  zonaW: 1160,
  zonaH: 180,
  scrimOp: 0.86,
  fadeInF: 6,
  fadeOutF: 8,
  transparent: true,
};

export const MotionUmFunilPorObjetivo: React.FC<UmFunilPorObjetivoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, p.picoF, { shake: 3, flashDur: 6, pulse: 0.1 });

  const fade = Math.min(
    interpolate(frame, [0, p.fadeInF], [0, 1], clamp),
    interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], clamp),
  );
  const wipe = interpolate(frame, [p.scrimF, p.scrimF + 5], [0, 1], { ...clamp, easing: OUT });
  const scrimOp = p.scrimOp * fade;

  const deQuem = p.fase === "dequem";

  const quique = deQuem
    ? 0
    : interpolate(
        spring({ frame: frame - p.picoF, fps, config: { damping: 9, mass: 0.4, stiffness: 190 } }),
        [0, 0.5, 1],
        [0, -5, 0],
        clamp,
      );

  type Peca = {
    key: number;
    cx: number;
    top: number;
    w: number;
    h: number;
    entrada: number;
    k: number;
    garganta: number;
    cor: string;
    t: number;
    acesa: number;
    op: number;
    blur: number;
    dy: number;
    fichasDesde: number;
    vel: number;
    peloMeio: boolean;
    alvoT: number;
    plintoT: number;
    dono: number;
    donoT: number;

    scrimT: number;

    redT: number;
  };

  const pecas: Peca[] = [];

  if (!deQuem) {

    for (let i = 0; i < p.n; i++) {
      const g = funilXY(i, p.n, p.tam, p.zonaX, p.zonaW);
      const nasce = i === 0 ? p.impactFrame - 8 : p.cloneF + (i - 1) * 4;
      const chega = i === 0 ? p.impactFrame : p.picoF;
      const t = interpolate(frame, [nasce, chega], [0, 1], { ...clamp, easing: i === 0 ? SNAP : OUT });

      const orig = funilXY(0, p.n, p.tam, p.zonaX, p.zonaW).cx;

      const voo = i === 0 ? 1 : interpolate(frame, [nasce, chega], [0, 1], { ...clamp, easing: OUT });
      const cx = i === 0 ? g.cx : orig + (g.cx - orig) * voo;
      const blur = i === 0 ? 0 : interpolate(voo, [0, 0.35, 0.75, 1], [0, 5, 7, 0], clamp);
      const alvoT = interpolate(frame, [p.alvoF + i * 3, p.alvoF + i * 3 + 7], [0, 1], { ...clamp, easing: SNAP });
      const trocou = frame >= p.alvoF + i * 3 + 8;
      pecas.push({
        key: i,
        cx,
        top: g.top,
        w: g.w,
        h: g.h,
        entrada: g.entrada,
        k: trocou ? (FAIXAS[i] ?? 3) : 3,
        garganta: trocou ? (GARGANTA[i] ?? 0.34) : 0.34,
        cor: KIN.gold,
        t,
        acesa: trocou ? 1 : 0.82,
        op: fade,
        blur,
        dy: quique,
        fichasDesde: chega + 2,
        vel: 0.0125 + i * 0.0028,
        peloMeio: false,
        alvoT,
        plintoT: 0,
        dono: -1,
        donoT: 0,
        scrimT:
          i === 0
            ? interpolate(frame, [p.scrimF, p.scrimF + 1], [0, 1], clamp)
            : Math.min(1, t * 2.2),
        redT: 0,
      });
    }
  } else {

    const red = interpolate(frame, [4, p.impactFrame], [0, 1], { ...clamp, easing: SNAP });
    for (let i = 0; i < 5; i++) {
      const de = funilXY(i, 5, "pequeno", p.zonaX, p.zonaW);
      const j = (SOBREVIVEM as readonly number[]).indexOf(i);
      if (j < 0) {

        const s = interpolate(frame, [4, p.impactFrame], [1, 0.12], { ...clamp, easing: SUCK });
        const o = interpolate(frame, [4, p.impactFrame - 1], [1, 0], { ...clamp, easing: SUCK });
        if (o <= 0.01) continue;
        pecas.push({
          key: i,
          cx: de.cx,
          top: de.top + (de.h / 2) * (1 - s),
          w: de.w * s,
          h: de.h * s,
          entrada: de.entrada,
          k: 3,
          garganta: 0.34,
          cor: KIN.gold,
          t: 1,
          acesa: 0.82,
          op: fade * o,
          blur: interpolate(frame, [4, p.impactFrame], [0, 4], clamp),
          dy: 0,
          fichasDesde: 1e9,
          vel: 0.012,
          peloMeio: false,
          alvoT: 0,
          plintoT: 0,
          dono: -1,
          donoT: 0,
          scrimT: o,
          redT: red,
        });
        continue;
      }
      const para = funilXY(j, p.n, p.tam, p.zonaX, p.zonaW);
      const donoF = p.donoF[j] ?? 1e9;

      const donoT = interpolate(frame, [donoF, donoF + 7], [0, 1], { ...clamp, easing: SNAP });
      const suporte = j === 2;
      pecas.push({
        key: i,
        cx: de.cx + (para.cx - de.cx) * red,
        top: de.top + (para.top - de.top) * red,
        w: de.w + (para.w - de.w) * red,
        h: de.h + (para.h - de.h) * red,
        entrada: para.entrada,
        k: FAIXAS[i] ?? 3,
        garganta: GARGANTA[i] ?? 0.34,
        cor: suporte && donoT > 0.3 ? KIN.cyan : KIN.gold,
        t: 1,
        acesa: 0.55 + 0.45 * donoT,
        op: fade,
        blur: 0,
        dy: 0,
        fichasDesde: donoF + 6,
        vel: 0.0115 + j * 0.0042,
        peloMeio: suporte,
        alvoT: 0,
        plintoT: interpolate(frame, [p.plintoF + j * 3, p.plintoF + j * 3 + 9], [0, 1], { ...clamp, easing: SNAP }),
        dono: j,
        donoT,
        scrimT: 1,
        redT: red,
      });
    }
  }

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {pecas.map((q) => {

        const sw = q.w + 16;
        const sy = p.zonaY;
        const sh = deQuem ? 150 - 24 * q.redT : 150;
        const rev = q.key === 0 && !deQuem ? wipe : 1;
        const op = scrimOp * q.scrimT;
        if (op <= 0.006 || rev <= 0.002) return null;
        return (
          <div
            key={`s${q.key}`}
            style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - rev) * 100}% 0 0)` }}
          >
            <ScrimBox
              x={q.cx - sw / 2}
              y={sy}
              w={sw}
              h={sh}
              fadeL={30}
              fadeR={30}
              fadeT={20}
              fadeB={16}
              op={op}
            />
          </div>
        );
      })}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="haloDono" x="-45%" y="-45%" width="190%" height="190%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d" />
            <feFlood floodColor="#0B0D12" floodOpacity="0.92" />
            <feComposite in2="d" operator="in" result="h" />
            <feMerge>
              <feMergeNode in="h" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="zonaFunil">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
        </defs>
        <g clipPath="url(#zonaFunil)" transform={`translate(${shakeX} ${shakeY})`}>
        {pecas.map((q) => (
          <g key={q.key}>
            <Tubo
              cx={q.cx}
              top={q.top}
              w={q.w}
              h={q.h}
              k={q.k}
              garganta={q.garganta}
              cor={q.cor}
              t={q.t}
              acesa={q.acesa}
              op={q.op}
              fundo={q.scrimT}
              blur={q.blur}
              dy={q.dy}
            />
            {q.t > 0.9 && q.blur < 0.5 && (
              <Fichas
                cx={q.cx}
                top={q.top}
                h={q.h}
                w={q.w}
                garganta={q.garganta}
                cor={q.cor}
                frame={frame}
                desde={q.fichasDesde}
                vel={q.vel}
                entrada={q.entrada}
                peloMeio={q.peloMeio}
                op={q.op * (deQuem ? q.donoT : 1)}
                dy={q.dy}
              />
            )}
            {!deQuem && <g opacity={q.op}><Alvo cx={q.cx} top={q.top} t={q.alvoT} entrada={q.entrada} /></g>}
            {deQuem && q.plintoT > 0 && (
              <g opacity={q.op}>
                <Plinto cx={q.cx} w={q.w} cor={q.cor} t={q.plintoT} />
              </g>
            )}
          </g>
        ))}

        {deQuem &&
          pecas
            .filter((q) => q.dono >= 0 && q.donoT > 0.01)
            .map((q) => {
              const time = q.dono === 2;
              const esq = q.cx - q.w / 2;
              const sobe = interpolate(q.donoT, [0, 1], [18, 0], { ...clamp, easing: SNAP });
              const rot = (p.rotulos[q.dono] ?? "").trim();
              const xTexto = esq + (time ? 84 : 52);
              return (
                <g key={`d${q.dono}`} opacity={q.op * Math.min(1, q.donoT * 1.8)}>
                  {time ? (
                    [0, 1, 2].map((s) => (
                      <Avatar
                        key={s}
                        x={esq + 19 + s * 21}
                        y={TUBO.avatarY + sobe + (s === 1 ? -4 : 0)}
                        tam={24}
                        estado="acesa"
                        dono="ia"
                        t={Math.min(1, q.donoT * 1.4 - s * 0.12)}
                        sw={2.6}
                        filtro="url(#haloDono)"
                      />
                    ))
                  ) : (
                    <Avatar
                      x={esq + 26}
                      y={TUBO.avatarY + sobe}
                      tam={TUBO.avatar}
                      estado="acesa"
                      dono="humano"
                      t={q.donoT}
                      sw={3}
                      filtro="url(#haloDono)"
                    />
                  )}
                  {rot !== "" && (
                    <text
                      x={xTexto}
                      y={TUBO.avatarY + 11}
                      fill={q.cor}
                      stroke={KIN.bg}
                      strokeWidth={6}
                      paintOrder="stroke"
                      strokeLinejoin="round"
                      style={{
                        fontFamily: "Inter, system-ui, sans-serif",
                        fontWeight: 800,
                        fontSize: TUBO.rotulo,
                        letterSpacing: 0.5,
                      }}
                    >
                      {rot}
                    </text>
                  )}
                </g>
              );
            })}
        </g>
      </svg>

      {flash > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: p.zonaX,
            top: p.zonaY,
            width: p.zonaW,
            height: p.zonaH,
            background: `radial-gradient(60% 90% at 50% 50%, ${KIN.gold}, transparent 70%)`,
            opacity: flash * fade * 0.8,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
