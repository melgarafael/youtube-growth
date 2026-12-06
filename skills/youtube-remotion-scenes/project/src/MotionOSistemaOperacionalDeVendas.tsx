import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, SUCK, SNAP, useImpact, Flash, Ricochet } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { Avatar } from "./avatarHumanoXIa";
import {
  CS,
  baiasEm,
  centroBaia,
  paraTela,
  respiro,
  swDaPose,
  Chassi,
  type Pose,
  type EstadoBaia,
} from "./chassiSoVendas";

export const oSistemaOperacionalDeVendasSchema = z.object({
  durF: z.number().default(294),

  impactFrame: z.number().default(12),

  fase: z.enum(["tese", "fecho"]).default("tese"),

  transparent: z.boolean().default(false),

  poseCx: z.number().default(960),
  poseCy: z.number().default(540),

  poseEscala: z.number().default(3.939),
  poseRot: z.number().default(-90),

  telaPx: z.number().default(3.2),

  nBaias: z.number().default(6),

  clipOn: z.boolean().default(false),
  clipX: z.number().default(1540),
  clipY: z.number().default(60),
  clipW: z.number().default(360),
  clipH: z.number().default(480),

  clipFadeR: z.number().default(0),

  opIni: z.number().default(0.9),

  escalaIni: z.number().default(0.94),
  assentaF: z.number().default(8),

  entraDy: z.number().default(0),

  fadeInF: z.number().default(0),

  fadeOutF: z.number().default(0),

  scrimOp: z.number().default(0),
  scrimX: z.number().default(1524),
  scrimY: z.number().default(150),
  scrimW: z.number().default(396),
  scrimH: z.number().default(300),
  scrimFade: z.number().default(64),

  tNucleo: z.number().default(0.5),

  noR: z.number().default(46),

  quedaPx: z.number().default(320),

  quedaF: z.number().default(14),

  varreduraIniF: z.number().default(21),

  varreduraFimF: z.number().default(37),

  encaixes: z.array(z.number()).default([]),

  glifoIniF: z.number().default(136),
  glifoPassoF: z.number().default(3),
  glifoDurF: z.number().default(9),
  glifos: z
    .array(z.string())
    .default(["gradedias", "kanban", "whatsapp", "documento", "sino", "cilindrobanco"]),

  bracos3F: z.number().default(179),

  bracos6F: z.number().default(218),

  bracoDurF: z.number().default(16),

  bracos3: z.array(z.number()).default([0, 2, 4]),

  armPx: z.number().default(6),

  margemBraco: z.number().default(16),

  bracosSaiF: z.number().default(248),

  pulsoCorpoF: z.number().default(151),

  humanoIniF: z.number().default(250),

  humanoF: z.number().default(274),

  humanoDe: z.enum(["direita", "cima"]).default("direita"),

  laneDy: z.number().default(150),

  avatarTam: z.number().default(150),

  avatarX: z.number().default(0),

  pecaIniF: z.number().default(999),

  pecaTravaF: z.number().default(999),

  pecaGlifos: z.array(z.string()).default([]),

  shakePx: z.number().default(9),

  brilhoFundo: z.number().default(0.13),

  respiroAmp: z.number().default(0.018),
});
type Props = z.infer<typeof oSistemaOperacionalDeVendasSchema>;

export const oSistemaOperacionalDeVendasDefaults: Props =
  oSistemaOperacionalDeVendasSchema.parse({});

const hexPath = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${i === 0 ? "M" : "L"}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  }).join("") + "Z";

const Nucleo: React.FC<{
  x: number;
  y: number;
  r: number;
  acende: number;
  sw: number;
  filtro: string;
  op?: number;
}> = ({ x, y, r, acende, sw, filtro, op = 1 }) => {
  if (op <= 0.004) return null;
  const t = Math.max(0, Math.min(1, acende));
  return (
    <g transform={`translate(${x} ${y})`} opacity={op}>
      <circle cx={0} cy={0} r={r * (1.5 + t * 0.5)} fill={KIN.cyan} opacity={0.06 + 0.07 * t} />
      <path d={hexPath(r)} fill={KIN.cyan} opacity={0.1 + 0.1 * t} />
      <path
        d={hexPath(r)}
        fill="none"
        stroke={KIN.cyan}
        strokeWidth={sw * 2.4}
        opacity={0.16}
        strokeLinejoin="round"
      />
      <path
        d={hexPath(r)}
        fill="none"
        stroke={KIN.cyan}
        strokeWidth={sw}
        strokeLinejoin="round"
        filter={filtro}
      />
      <circle cx={0} cy={0} r={r * 0.3 * t} fill={KIN.cyan} filter={filtro} opacity={0.9} />
    </g>
  );
};

const Peca: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  glifo: string;
  sw: number;
  filtro: string;
  op: number;
  esc: number;
}> = ({ x, y, w, h, glifo, sw, filtro, op, esc }) => {
  if (op <= 0.004) return null;
  const r = Math.min(w, h) * 0.18;
  return (
    <g transform={`translate(${x} ${y}) scale(${esc})`} opacity={op}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={r} fill={KIN.gold} opacity={0.16} />
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={r}
        fill="none"
        stroke={KIN.gold}
        strokeWidth={sw}
        filter={filtro}
      />
      <circle cx={0} cy={-h * 0.3} r={Math.max(2.4, sw * 1.3)} fill={KIN.gold} filter={filtro} />
      {glifo ? (
        <Glifo nome={glifo} cor={KIN.gold} tam={Math.min(w, h) * 0.7} x={0} y={h * 0.12} peso={2.4} opacidade={0.95} />
      ) : null}
    </g>
  );
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const MotionOSistemaOperacionalDeVendas: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.max(2, Math.round(p.nBaias));
  const pose: Pose = { cx: p.poseCx, cy: p.poseCy, escala: p.poseEscala, rot: p.poseRot };
  const sw = swDaPose(pose, p.telaPx);
  const baias = baiasEm(n);

  const busA = paraTela(pose, { x: CS.bus.x, y: CS.bus.y0 });
  const busB = paraTela(pose, { x: CS.bus.x, y: CS.bus.y1 });
  const ptBus = (t: number) => ({ x: lerp(busA.x, busB.x, t), y: lerp(busA.y, busB.y, t) });
  const cb = (i: number) => paraTela(pose, centroBaia(i, n));
  const tBaia = (i: number) =>
    (centroBaia(i, n).y - CS.bus.y0) / (CS.bus.y1 - CS.bus.y0);

  const yTopo = paraTela(pose, { x: CS.faixa.x + CS.faixa.w, y: centroBaia(0, n).y }).y;
  const yBase = paraTela(pose, { x: CS.faixa.x, y: centroBaia(0, n).y }).y;
  const doca = ptBus(Math.max(0, Math.min(1, p.tNucleo)));
  const glifoTam = Math.min(baias[0]!.h * 0.72, CS.faixa.w * 0.2) * pose.escala;

  const fadeIn = p.fadeInF > 0 ? interpolate(frame, [0, p.fadeInF], [0, 1], clamp) : 1;
  const fadeOut =
    p.fadeOutF > 0 ? interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], clamp) : 1;
  const fade = fadeIn * fadeOut;

  const pico1 = useImpact(frame, fps, p.impactFrame, { shake: p.shakePx * 0.6, flashDur: 7, pulse: 0.05 });
  const picoBracos = useImpact(frame, fps, p.bracos6F, { shake: p.shakePx, flashDur: 7, pulse: 0.06 });
  const picoHumano = useImpact(frame, fps, p.humanoF, { shake: p.shakePx, flashDur: 8, pulse: 0.07 });
  const shakeX = pico1.shakeX + picoBracos.shakeX + picoHumano.shakeX;
  const shakeY = pico1.shakeY + picoBracos.shakeY + picoHumano.shakeY;
  const flashCheio =
    (frame === p.impactFrame ? 0.22 : 0) +
    (frame === p.bracos6F ? 0.3 : 0) +
    (frame === p.humanoF ? 0.34 : 0);

  const uQueda = interpolate(frame, [p.impactFrame - p.quedaF, p.impactFrame], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const noY = doca.y - p.quedaPx * (1 - uQueda);
  const acendeNo = interpolate(frame, [p.impactFrame, p.impactFrame + 6], [0, 1], clamp);
  const velQueda = (p.quedaPx / Math.max(1, p.quedaF)) * (uQueda < 1 ? 1 : 0);
  const blurQueda = frame >= p.impactFrame - 4 && frame < p.impactFrame ? velQueda * 0.16 : 0;

  const fBaia = (i: number) =>
    p.varreduraIniF + (p.varreduraFimF - p.varreduraIniF) * tBaia(i);
  const ehEncaixe = (i: number) => p.encaixes.includes(i);
  const idxPeca = (i: number) => p.encaixes.indexOf(i);
  const acende = Array.from({ length: n }, (_, i) => {
    if (ehEncaixe(i)) {
      return interpolate(frame, [p.pecaTravaF, p.pecaTravaF + 6], [0, 1], { ...clamp, easing: SUCK });
    }
    return interpolate(frame, [fBaia(i), fBaia(i) + 5], [0, 1], { ...clamp, easing: SUCK });
  });
  const estados: EstadoBaia[] = Array.from({ length: n }, (_, i) =>
    acende[i]! > 0.02 ? "acesa" : "vazia",
  );

  const snapBaia = (i: number) => {
    const f0 = ehEncaixe(i) ? p.pecaTravaF : fBaia(i);
    return interpolate(frame, [f0, f0 + 1.5, f0 + 3], [1, 1.06, 1], clamp);
  };

  const vaiEVolta = (fase: number) => {
    const u = ((frame - p.varreduraFimF) / 34 + fase) % 1;
    return u < 0.5 ? u * 2 : 2 - u * 2;
  };
  const pulsos =
    frame < p.varreduraIniF
      ? []
      : frame < p.varreduraFimF
        ? [interpolate(frame, [p.varreduraIniF, p.varreduraFimF], [0, 1], clamp)]
        : [vaiEVolta(0), vaiEVolta(0.42)];

  const nasceBraco = (i: number) =>
    p.bracos3.includes(i) ? p.bracos3F : p.bracos6F;
  const uBraco = (i: number) => {
    const f1 = nasceBraco(i);
    const sai = interpolate(frame, [p.bracosSaiF, p.bracosSaiF + 10], [1, 0], { ...clamp, easing: SUCK });
    const vem = interpolate(frame, [f1 - p.bracoDurF, f1], [0, 1], { ...clamp, easing: SUCK });
    return Math.min(vem, sai);
  };
  const alvoBraco = (i: number) => ({
    x: cb(i).x,
    y: i % 2 === 0 ? yBase - p.margemBraco : yTopo + p.margemBraco,
  });
  const braco = (i: number) => {
    const a = alvoBraco(i);
    const d = `M${doca.x} ${doca.y}Q${a.x} ${doca.y} ${a.x} ${a.y}`;
    const L = Math.abs(a.x - doca.x) + Math.abs(a.y - doca.y);
    const u = uBraco(i);

    const rampa = interpolate(u, [0, 0.4, 0.85, 1], [0.1, 0.7, 1, 0], clamp);
    return { d, L, u, a, blur: (L / Math.max(1, p.bracoDurF)) * 0.1 * rampa };
  };

  const uHumano = interpolate(frame, [p.humanoIniF, p.humanoF], [0, 1], { ...clamp, easing: SUCK });
  const avX0 =
    p.avatarX > 0
      ? p.avatarX
      : p.humanoDe === "direita"
        ? busB.x + p.avatarTam * 0.62
        : doca.x - p.avatarTam * 0.78;
  const laneY = doca.y + p.laneDy;
  const avX = p.humanoDe === "direita" ? lerp(1920 + p.avatarTam, avX0, uHumano) : avX0;
  const avY = p.humanoDe === "cima" ? lerp(laneY - p.avatarTam * 1.8, laneY, uHumano) : laneY;

  const rumo = (busA.x + busB.x) / 2 >= avX0 ? 1 : -1;
  const avEdge = avX0 + rumo * p.avatarTam * 0.45;
  const laneFim = rumo > 0 ? busB.x : busA.x;
  const laneP = lerp(avEdge, laneFim, uHumano);
  const laneX1 = Math.min(avEdge, laneP);
  const laneX2 = Math.max(avEdge, laneP);
  const pulsoLane = (fase: number) => {
    const u = ((frame - p.humanoF) / 34 + fase) % 1;
    return u < 0.5 ? u * 2 : 2 - u * 2;
  };

  const pecaW = baias[0]!.h * 0.86 * pose.escala;
  const pecaH = CS.faixa.w * 0.56 * pose.escala;
  const pecaEstado = (k: number) => {
    const i = p.encaixes[k] ?? 0;
    const alvo = cb(i);
    const f0 = p.pecaIniF + k * 3;
    const u = interpolate(frame, [f0, p.pecaTravaF], [0, 1], { ...clamp, easing: SUCK });
    const x0 = p.clipOn ? p.clipX + 10 : busA.x - 260;
    return {
      x: lerp(x0, alvo.x, u),
      y: lerp(laneY + 70, alvo.y, u),
      op: interpolate(frame, [f0, f0 + 4], [0, 1], clamp),
      esc: interpolate(frame, [p.pecaTravaF - 3, p.pecaTravaF, p.pecaTravaF + 4], [1, 1.14, 1], {
        ...clamp,
        easing: SNAP,
      }),
      trava: frame === p.pecaTravaF,
      alvo,
    };
  };

  const escEntrada = interpolate(frame, [0, p.assentaF], [p.escalaIni, 1], { ...clamp, easing: SNAP });

  const subida = interpolate(frame, [0, p.assentaF], [p.entraDy, 0], { ...clamp, easing: SUCK });
  const pulsoCorpo = interpolate(
    frame,
    [p.pulsoCorpoF, p.pulsoCorpoF + 4, p.pulsoCorpoF + 12],
    [0, 0.05, 0],
    clamp,
  );
  const vivo = frame >= p.impactFrame;
  const escGlobal =
    escEntrada *
    respiro(frame, fps, p.respiroAmp, vivo) *
    (1 + pico1.pulse + picoBracos.pulse + picoHumano.pulse + pulsoCorpo);
  const opCena = p.transparent ? fade : interpolate(frame, [0, 6], [p.opIni, 1], clamp);

  const fundo = p.transparent
    ? "transparent"
    : `radial-gradient(66% 72% at 50% 50%, rgba(255,194,75,${p.brilhoFundo}), rgba(77,208,225,${(
        p.brilhoFundo * 0.55
      ).toFixed(3)}) 46%, #131A24 74%, ${KIN.bg} 97%), ${KIN.bg}`;

  const gl = "sovGlow";
  const glS = "sovGlowS";
  const glB = "sovBlur";
  const clipId = "sovClip";
  const corpo = (
    <g>
      {(() => {
        const a = paraTela(pose, { x: CS.trilho.x0, y: CS.trilho.y });
        const b = paraTela(pose, { x: CS.trilho.x1, y: CS.trilho.y });
        const w = Math.max(3, p.telaPx * 1.2);
        return (
          <>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={KIN.gold} strokeWidth={w * 2.6} opacity={0.14} strokeLinecap="round" />
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={KIN.gold} strokeWidth={w} opacity={0.95} strokeLinecap="round" />
          </>
        );
      })()}

      <Chassi
        pose={pose}
        estados={estados}
        acende={acende}
        glifos={[]}
        nasce={1}
        paredes={1}
        trilhoOn={0}
        busOn={interpolate(frame, [p.impactFrame, p.impactFrame + 6], [0, 1], clamp)}
        pulsos={pulsos}
        pulse={0}
        respiroOn={false}
        telaPx={p.telaPx}
        glowId={gl}
      />

      {Array.from({ length: n }, (_, i) => {
        const s = snapBaia(i);
        if (s <= 1.001) return null;
        const b = baias[i]!;
        const c1 = paraTela(pose, { x: b.x, y: b.y });
        const c2 = paraTela(pose, { x: b.x + b.w, y: b.y + b.h });
        const x = Math.min(c1.x, c2.x);
        const y = Math.min(c1.y, c2.y);
        const w = Math.abs(c2.x - c1.x);
        const h = Math.abs(c2.y - c1.y);
        const cx = x + w / 2;
        const cy = y + h / 2;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
            <rect x={x} y={y} width={w} height={h} fill={KIN.gold} opacity={(s - 1) * 3.2} />
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              fill="none"
              stroke={KIN.gold}
              strokeWidth={p.telaPx * 1.6}
              opacity={Math.min(1, (s - 1) * 14)}
              filter={`url(#${glS})`}
            />
          </g>
        );
      })}

      {frame >= p.varreduraIniF && frame <= p.varreduraFimF + 2
        ? (() => {
            const t = interpolate(frame, [p.varreduraIniF, p.varreduraFimF], [0, 1], clamp);
            const a = ptBus(Math.max(0, t - 0.16));
            const b = ptBus(t);
            return (
              <>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={KIN.cyan} strokeWidth={p.telaPx * 5} opacity={0.2} strokeLinecap="round" />
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={KIN.cyan} strokeWidth={p.telaPx * 1.8} strokeLinecap="round" filter={`url(#${gl})`} />
              </>
            );
          })()
        : null}

      {Array.from({ length: n }, (_, i) => {
        const nome = p.glifos[i] ?? "";
        if (!nome) return null;
        const f0 = p.glifoIniF + i * p.glifoPassoF;
        const op = interpolate(frame, [f0, f0 + p.glifoDurF], [0, 1], { ...clamp, easing: SUCK });
        if (op <= 0.01) return null;
        const b = baias[i]!;
        const q = paraTela(pose, { x: b.x + b.h * 0.55, y: b.y + b.h / 2 });
        const esc = interpolate(frame, [f0, f0 + p.glifoDurF], [0.6, 1], { ...clamp, easing: SNAP });
        return (
          <g key={i} transform={`translate(${q.x} ${q.y}) scale(${esc}) translate(${-q.x} ${-q.y})`}>
            <Glifo nome={nome} cor={KIN.gold} tam={glifoTam} x={q.x} y={q.y} peso={2.4} opacidade={op} filtro={`url(#${glS})`} />
          </g>
        );
      })}

      {Array.from({ length: n }, (_, i) => {
        const b = braco(i);
        if (b.u <= 0.01) return null;
        const dash = b.u < 1 ? { strokeDasharray: b.L, strokeDashoffset: b.L * (1 - b.u) } : {};
        const tocou = frame >= nasceBraco(i);
        return (
          <g key={i}>
            {b.blur > 0.25 ? (
              <path d={b.d} fill="none" stroke={KIN.cyan} strokeWidth={p.armPx * 1.5} opacity={0.3} strokeLinecap="round" filter={`url(#${glB})`} {...dash} />
            ) : null}
            <path d={b.d} fill="none" stroke={KIN.cyan} strokeWidth={p.armPx * 2.4} opacity={0.14} strokeLinecap="round" {...dash} />
            <path d={b.d} fill="none" stroke={KIN.cyan} strokeWidth={p.armPx} opacity={0.92} strokeLinecap="round" filter={`url(#${gl})`} {...dash} />
            {tocou ? (
              <circle cx={b.a.x} cy={b.a.y} r={p.armPx * 1.7} fill={KIN.cyan} filter={`url(#${gl})`} />
            ) : null}
            {frame === nasceBraco(i) ? (
              <circle cx={b.a.x} cy={b.a.y} r={p.armPx * 3.4} fill="#FFFFFF" opacity={0.9} filter={`url(#${gl})`} />
            ) : null}
          </g>
        );
      })}

      {p.encaixes.map((i, k) => {
        const e = pecaEstado(k);
        if (e.op <= 0.01) return null;
        return (
          <g key={`pc${i}`}>
            <Peca
              x={e.x}
              y={e.y}
              w={pecaW}
              h={pecaH}
              glifo={p.pecaGlifos[k] ?? ""}
              sw={Math.max(2.4, p.telaPx)}
              filtro={`url(#${glS})`}
              op={e.op}
              esc={e.esc}
            />
            {e.trava ? (
              <circle cx={e.alvo.x} cy={e.alvo.y} r={pecaW * 0.62} fill="#FFFFFF" opacity={0.8} filter={`url(#${glS})`} />
            ) : null}
          </g>
        );
      })}

      {uHumano > 0.01 ? (
        <g>
          <line x1={doca.x} y1={doca.y} x2={doca.x} y2={laneY} stroke={KIN.gold} strokeWidth={p.armPx * 1.2} opacity={0.72 * uHumano} strokeLinecap="round" />
          <line x1={laneX1} y1={laneY} x2={laneX2} y2={laneY} stroke={KIN.gold} strokeWidth={p.armPx * 3.2} opacity={0.2} strokeLinecap="round" filter={`url(#${gl})`} />
          <line x1={laneX1} y1={laneY} x2={laneX2} y2={laneY} stroke={KIN.gold} strokeWidth={p.armPx * 1.9} opacity={1} strokeLinecap="round" />
          {frame > p.humanoF
            ? [0, 0.5].map((f, k) => {
                const u = pulsoLane(f);
                return (
                  <circle key={k} cx={lerp(laneX1, laneX2, u)} cy={laneY} r={p.armPx * 2.2} fill={KIN.gold} filter={`url(#${gl})`} />
                );
              })
            : null}
          <Avatar x={avX} y={avY} tam={p.avatarTam} estado="acesa" dono="humano" t={Math.min(1, uHumano * 1.6)} anel={interpolate(frame, [p.humanoF, p.humanoF + 10], [0, 1], clamp)} respiro={(frame / fps) * 0.6} filtro={`url(#${gl})`} />
        </g>
      ) : null}

      {blurQueda > 0.3 ? (
        <path d={`M${doca.x} ${noY - p.noR * 2.4}L${doca.x} ${noY}`} stroke={KIN.cyan} strokeWidth={p.noR * 0.5} opacity={0.28} strokeLinecap="round" filter={`url(#${glB})`} />
      ) : null}
      <Nucleo
        x={doca.x}
        y={noY}
        r={p.noR}
        acende={acendeNo}
        sw={Math.max(3, p.telaPx * 1.3)}
        filtro={`url(#${gl})`}
        op={interpolate(frame, [p.impactFrame - p.quedaF, p.impactFrame - p.quedaF + 3], [0, 1], clamp)}
      />
    </g>
  );

  return (
    <AbsoluteFill style={{ background: fundo }}>
      {p.scrimOp > 0 ? (
        <ScrimBox
          x={p.scrimX}
          y={p.scrimY}
          w={p.scrimW}
          h={p.scrimH}
          fadeL={p.scrimFade}
          fadeR={p.scrimFade}
          fadeT={p.scrimFade}
          fadeB={p.scrimFade}
          op={p.scrimOp * fade}
        />
      ) : null}
      <AbsoluteFill>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <GlowDefs id={gl} std={p.transparent ? 3.2 : 4.4} />
            <GlowDefs id={glS} std={2.2} />
            <filter id={glB} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation={Math.max(1, blurQueda)} />
            </filter>
            <linearGradient
              id={`${clipId}g`}
              gradientUnits="userSpaceOnUse"
              x1={p.clipX + p.clipW - p.clipFadeR}
              x2={p.clipX + p.clipW}
              y1={0}
              y2={0}
            >
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" stopColor="#000" />
            </linearGradient>
            <mask id={clipId}>
              <rect
                x={p.clipX}
                y={p.clipY}
                width={p.clipW}
                height={p.clipH}
                fill={p.clipFadeR > 0 ? `url(#${clipId}g)` : "#fff"}
              />
            </mask>
          </defs>
          <g mask={p.clipOn ? `url(#${clipId})` : undefined}>
            <g
              transform={
                `translate(${pose.cx + shakeX} ${pose.cy + subida + shakeY}) ` +
                `scale(${escGlobal}) translate(${-pose.cx} ${-pose.cy})`
              }
              opacity={opCena}
            >
              {corpo}
            </g>
          </g>
        </svg>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: p.clipOn ? p.clipX : 0,
          top: p.clipOn ? p.clipY : 0,
          width: p.clipOn ? p.clipW : 1920,
          height: p.clipOn ? p.clipH : 1080,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        {flashCheio > 0 ? <Flash opacity={flashCheio * fade} color="#FFFFFF" at="50% 50%" /> : null}
        {frame >= p.humanoF && frame < p.humanoF + 24 ? (
          <AbsoluteFill
            style={{
              left: doca.x - (p.clipOn ? p.clipX + p.clipW / 2 : 960),
              top: laneY - (p.clipOn ? p.clipY + p.clipH / 2 : 540),
              opacity: fade,
            }}
          >
            <Ricochet frame={frame} fps={fps} impactFrame={p.humanoF} colors={[KIN.gold, KIN.cyan]} count={12} spread={p.clipOn ? 70 : 120} />
          </AbsoluteFill>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
