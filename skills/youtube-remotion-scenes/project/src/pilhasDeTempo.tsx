import React from "react";
import { z } from "zod";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, GlowDefs, KIN, SNAP, SUCK } from "./fx";
import { Tr } from "./kitEnxameLoja";
import { lajeGeo, LajeGeo, LAJE } from "./lajeVps";
import { SANS } from "./kitB3";

export const FATIA = { w: 150, h: 26, gap: 4, cor: KIN.red } as const;

export const TIJOLO = { w: 150, h: 74, cor: KIN.gold } as const;

export const ENTALHE = { w: 10, h: 18, passo: 16 } as const;

export const PLINTO = { w: 186, h: 14, cor: KIN.grid } as const;

export const SEP = 110;

export const COTA_Y = 26;

export const N_TORRE_CHEIA = 18;

export const TIJOLO_SKEW = 20;

export const TIJOLO_TOPO = 22;

export type FasePilha = "torre" | "margem";
export type AlvoRegua = "tijolo" | "torre";

export const fatiaRect = (i: number) => ({
  x: SEP - FATIA.w / 2,
  y: -((i + 1) * FATIA.h + i * FATIA.gap),
  w: FATIA.w,
  h: FATIA.h,
});

export const alturaTorre = (n: number) => (n <= 0 ? 0 : n * FATIA.h + (n - 1) * FATIA.gap);

export const topoTorre = (n: number) => -alturaTorre(n);

export type TijoloGeo = {

  topo: LajeGeo;

  frente: { x: number; y: number; w: number; h: number };

  lado: string;

  costura: { x1: number; x2: number; y: number };
  centro: { x: number; y: number };
};

export const tijoloGeo = (): TijoloGeo => {
  const topo = lajeGeo(-SEP + TIJOLO_SKEW / 2, -TIJOLO.h, TIJOLO.w, {
    h: TIJOLO_TOPO,
    skew: -TIJOLO_SKEW,
  });
  const hF = TIJOLO.h - TIJOLO_TOPO;
  const frente = { x: topo.xf0, y: topo.yf, w: TIJOLO.w, h: hF };
  return {
    topo,
    frente,
    lado: `M${topo.xf1} ${topo.yf} L${topo.x1} ${topo.y} L${topo.x1} ${topo.y + hF} L${topo.xf1} ${topo.yf + hF} Z`,
    costura: { x1: frente.x, x2: frente.x + frente.w, y: frente.y + frente.h },
    centro: { x: -SEP, y: -TIJOLO.h / 2 },
  };
};

export const topoTijolo = () => ({ x: -SEP, y: -TIJOLO.h });

export const plintoRect = () => ({ x: SEP - PLINTO.w / 2, y: 0, w: PLINTO.w, h: PLINTO.h });

export const cotaXs = (n: number, alvo: AlvoRegua): number[] => {
  const cx = alvo === "tijolo" ? -SEP : SEP;
  const meio = ((n - 1) * ENTALHE.passo) / 2;
  return Array.from({ length: Math.max(0, n) }, (_, i) => cx - meio + i * ENTALHE.passo);
};

export const meiaCota = (n: number) => ((n - 1) * ENTALHE.passo + ENTALHE.w) / 2;

export const ancoraRotulo = (alvo: AlvoRegua) => ({
  x: alvo === "tijolo" ? -SEP : SEP,
  y: COTA_Y + ENTALHE.h + 12,
});

export const ROTULO_H = 48;

export const bboxLocal = (n = N_TORRE_CHEIA, comCota = true) => {
  const meia = Math.max(SEP + meiaCota(12), SEP + PLINTO.w / 2, SEP + FATIA.w / 2, SEP + TIJOLO.w / 2 + TIJOLO_SKEW / 2);
  const y0 = topoTorre(n);
  const y1 = comCota ? COTA_Y + ENTALHE.h + 12 + ROTULO_H : PLINTO.h;
  return { x: -meia, y: y0, w: meia * 2, h: y1 - y0 };
};

export type Pose = { x: number; y: number; esc: number };

export const transf = (p: Pose) => `translate(${p.x} ${p.y}) scale(${p.esc})`;

export const swDaPose = (p: Pose, telaPx = 2.6) =>
  Math.max(0.4, Math.min(8, telaPx / Math.max(0.01, p.esc)));

export const poseNaZona = (
  r: { x: number; y: number; w: number; h: number },
  n = N_TORRE_CHEIA,
  comCota = true,
  folga = 12,
): Pose => {
  const b = bboxLocal(n, comCota);
  const esc = Math.min((r.w - 2 * folga) / b.w, (r.h - 2 * folga) / b.h);
  return {
    x: r.x + r.w / 2 - (b.x + b.w / 2) * esc,
    y: r.y + r.h / 2 - (b.y + b.h / 2) * esc,
    esc,
  };
};

export const caixaNaTela = (pose: Pose, n = N_TORRE_CHEIA, comCota = true, pad = 0) => {
  const b = bboxLocal(n, comCota);
  return {
    x: pose.x + b.x * pose.esc - pad,
    y: pose.y + b.y * pose.esc - pad,
    w: b.w * pose.esc + pad * 2,
    h: b.h * pose.esc + pad * 2,
  };
};

export const POSE_FULL: Pose = { x: 960, y: 1030, esc: 1.85 };

export const ZONA_MARGEM = { x: 96, y: 420, w: 324, h: 580 } as const;
export const POSE_ZONA: Pose = poseNaZona(ZONA_MARGEM, N_TORRE_CHEIA, true, 12);

export const PilhasDefs: React.FC<{ id: string; std?: number }> = ({ id, std = 3.4 }) => (
  <defs>
    <GlowDefs id={`${id}-glow`} std={std} />
  </defs>
);

export const Torre: React.FC<{
   n: number;
   p?: number;
   ritmo?: number;
   plinto?: number;
   vidas?: number[];
  cor?: string;
  sw?: number;
  op?: number;
  glow?: string;
}> = ({ n, p = 1, ritmo = 0, plinto = 0, vidas, cor = FATIA.cor, sw = 2.4, op = 1, glow }) => {
  if (op <= 0.005) return null;
  const total = Math.max(0, Math.floor(n));
  const pl = plintoRect();
  const q = Math.max(0, Math.min(1, p));

  const dy = (1 - q) * -(FATIA.h + FATIA.gap) * 3;
  const kx = 1 + (1 - q) * 0.22;
  const rastro = Math.max(0, Math.min(1, ritmo));
  return (
    <g opacity={op}>
      {plinto > 0.01 && (
        <rect
          x={pl.x}
          y={pl.y}
          width={pl.w}
          height={pl.h * Math.min(1, plinto * 1.2)}
          rx={3}
          fill={PLINTO.cor}
          opacity={0.9 * Math.min(1, plinto * 1.6)}
        />
      )}
      {plinto > 0.01 && (
        <line
          x1={pl.x}
          y1={pl.y}
          x2={pl.x + pl.w}
          y2={pl.y}
          stroke={PLINTO.cor}
          strokeWidth={sw * 1.4}
          strokeLinecap="round"
          opacity={Math.min(1, plinto * 1.6)}
        />
      )}
      {Array.from({ length: total }, (_, i) => {
        const r = fatiaRect(i);
        const nova = i === total - 1;
        const vida = vidas?.[i] ?? 1;
        if (vida <= 0.01) return null;
        const y = r.y + (nova ? dy : 0);
        const w = r.w * (nova ? kx : 1);
        const x = SEP - w / 2;

        return (
          <g key={i} opacity={vida}>
            {nova && rastro > 0.05 && q < 0.999 &&
              [1, 2, 3].map((k) => (
                <rect
                  key={k}
                  x={x}
                  y={y - k * (FATIA.h + FATIA.gap) * 0.55 * (1 - q) * (0.6 + rastro)}
                  width={w}
                  height={FATIA.h}
                  rx={3}
                  fill="none"
                  stroke={cor}
                  strokeWidth={sw}
                  opacity={(0.34 / k) * (1 - q) * (0.4 + rastro)}
                />
              ))}
            <rect x={x} y={y} width={w} height={FATIA.h} rx={3} fill={KIN.bg} opacity={0.94} />
            <rect
              x={x}
              y={y}
              width={w}
              height={FATIA.h}
              rx={3}
              fill={cor}
              fillOpacity={0.14}
              stroke={cor}
              strokeWidth={sw}
              filter={nova && rastro > 0.3 ? glow : undefined}
            />
            <line
              x1={x + w - FATIA.h * 0.5}
              y1={y + FATIA.h * 0.26}
              x2={x + w - FATIA.h * 0.5}
              y2={y + FATIA.h * 0.74}
              stroke={cor}
              strokeWidth={sw * 0.85}
              strokeLinecap="round"
              opacity={0.85}
            />
            {nova && q > 0.55 && (
              <line
                x1={x}
                y1={y + FATIA.h}
                x2={x + w}
                y2={y + FATIA.h}
                stroke={KIN.gold}
                strokeWidth={sw * 1.6}
                strokeLinecap="round"
                opacity={interpolate(q, [0.55, 0.75, 1], [0, 0.9, 0.25], clamp)}
              />
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Tijolo: React.FC<{
   p?: number;
   costura?: number;
   macico?: number;
  cor?: string;
  sw?: number;
  op?: number;
  glow?: string;
}> = ({ p = 1, costura = 1, macico = 0.3, cor = TIJOLO.cor, sw = 2.6, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const g = tijoloGeo();
  const f = g.frente;
  const dFrente = `M${f.x} ${f.y} L${f.x + f.w} ${f.y} L${f.x + f.w} ${f.y + f.h} L${f.x} ${f.y + f.h} Z`;
  const k = Math.min(1, p * 1.4);
  return (
    <g opacity={op}>
      <path d={g.topo.d} fill={cor} fillOpacity={macico * 1.45 * k} stroke="none" />
      <path d={dFrente} fill={cor} fillOpacity={macico * k} stroke="none" />
      <path d={g.lado} fill={cor} fillOpacity={macico * 0.6 * k} stroke="none" />
      <Tr d={g.topo.d} cor={cor} sw={sw} draw={p} fill={0} halo={3.2} op={0.95} />
      <Tr d={dFrente} cor={cor} sw={sw} draw={p} fill={0} halo={3.2} op={0.95} />
      <Tr d={g.lado} cor={cor} sw={sw * 0.8} draw={p} fill={0} halo={2.6} op={0.7} />
      {costura > 0.01 && p > 0.55 && (
        <g opacity={costura} filter={glow}>
          <line x1={g.costura.x1} y1={g.costura.y} x2={g.costura.x2} y2={g.costura.y} stroke={LAJE.corCostura} strokeWidth={sw * 2.4} strokeOpacity={0.22} strokeLinecap="round" />
          <line x1={g.costura.x1} y1={g.costura.y} x2={g.costura.x2} y2={g.costura.y} stroke={LAJE.corCostura} strokeWidth={Math.max(1.6, sw * 0.8)} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

export const Regua: React.FC<{
   entalhes: number;
   p?: number;
  alvo?: AlvoRegua;
   acesos?: number[];
   overshoot?: number;
  cor?: string;
  sw?: number;
  op?: number;
}> = ({ entalhes, p = 1, alvo = "tijolo", acesos, overshoot = 0, cor = KIN.cyan, sw = 2, op = 1 }) => {
  const n = Math.max(0, Math.floor(entalhes));
  if (n <= 0 || p <= 0.001 || op <= 0.005) return null;
  const cx = alvo === "tijolo" ? -SEP : SEP;
  const meia = meiaCota(n);
  const x0 = cx - meia;
  const q = Math.max(0, Math.min(1, p));
  const xs = cotaXs(n, alvo);
  return (
    <g opacity={op}>
      <line
        x1={x0}
        y1={COTA_Y}
        x2={x0 + meia * 2 * q}
        y2={COTA_Y}
        stroke={cor}
        strokeWidth={sw}
        strokeLinecap="round"
      />
      {xs.map((x, i) => {
        const a = acesos?.[i] ?? (q >= (i + 0.5) / n ? 1 : 0);
        if (a <= 0.02) return null;
        const over = overshoot * (1 - Math.min(1, a));
        return (
          <line
            key={i}
            x1={x}
            y1={COTA_Y}
            x2={x}
            y2={COTA_Y + ENTALHE.h * Math.min(1, a * 1.25) + over}
            stroke={cor}
            strokeWidth={sw * 1.15}
            strokeLinecap="round"
            opacity={Math.min(1, a * 1.6)}
          />
        );
      })}
    </g>
  );
};

export const Colchete: React.FC<{
  n: number;
   p?: number;
  cor?: string;
  sw?: number;
  op?: number;
  glow?: string;
}> = ({ n, p = 1, cor = KIN.cyan, sw = 2, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const a = topoTijolo();
  const b = { x: SEP, y: topoTorre(Math.max(1, Math.floor(n))) };
  const q = Math.max(0, Math.min(1, p));
  const xm = (a.x + b.x) / 2;

  const yTopo = a.y + (b.y - a.y) * q;
  return (
    <g opacity={op} filter={glow}>
      <line x1={a.x} y1={a.y} x2={a.x + (xm - a.x) * Math.min(1, q * 2)} y2={a.y} stroke={cor} strokeWidth={sw} strokeLinecap="round" opacity={Math.min(1, q * 3)} />
      <line x1={xm} y1={a.y} x2={xm} y2={yTopo} stroke={cor} strokeWidth={sw} strokeLinecap="round" opacity={Math.min(1, q * 3)} />
      {q > 0.88 && (
        <line x1={b.x} y1={b.y} x2={xm} y2={b.y} stroke={cor} strokeWidth={sw} strokeLinecap="round" opacity={interpolate(q, [0.88, 1], [0, 1], clamp)} />
      )}
      {[a.y, b.y].map((yy, i) => (
        <line key={i} x1={xm - 7} y1={yy} x2={xm + 7} y2={yy} stroke={cor} strokeWidth={sw * 1.2} strokeLinecap="round" opacity={i === 0 ? Math.min(1, q * 3) : interpolate(q, [0.88, 1], [0, 1], clamp)} />
      ))}
    </g>
  );
};

export const verificaPilhasDeTempo = (): string[] => {
  const e: string[] = [];

  const f0 = fatiaRect(0);
  if (f0.y + f0.h !== 0) e.push(`fatia 0 fora da linha de base (${f0.y + f0.h})`);
  const tg = tijoloGeo();
  if (Math.abs(tg.costura.y - 0) > 0.001) e.push(`tijolo fora da linha de base (${tg.costura.y})`);
  if (Math.abs(tg.centro.x - -SEP) > 0.001) e.push(`tijolo descentrado de -SEP (${tg.centro.x})`);
  if (Math.abs(tg.frente.w - TIJOLO.w) > 0.001) e.push(`face frontal ${tg.frente.w} ≠ TIJOLO.w`);
  if (Math.abs(tg.topo.y - -TIJOLO.h) > 0.001) e.push(`topo do tijolo em ${tg.topo.y} ≠ ${-TIJOLO.h}`);
  const meiaT = Math.max(Math.abs(tg.frente.x + SEP), Math.abs(tg.topo.x1 + SEP));
  if (meiaT > TIJOLO.w / 2 + TIJOLO_SKEW / 2 + 0.001) e.push(`tijolo excede a meia-largura (${meiaT})`);

  const f1 = fatiaRect(1);
  if (f1.y + f1.h + FATIA.gap !== f0.y) e.push(`gap entre fatia 0 e 1 = ${f0.y - (f1.y + f1.h)}`);
  if (topoTorre(N_TORRE_CHEIA) !== fatiaRect(N_TORRE_CHEIA - 1).y) e.push("topoTorre ≠ topo da última fatia");

  const xs12 = cotaXs(12, "tijolo");
  const bordaCota = xs12[xs12.length - 1]! + ENTALHE.w / 2;
  if (bordaCota >= SEP - FATIA.w / 2) e.push(`cota de 12 tiques invade a torre (${bordaCota.toFixed(1)})`);

  if (COTA_Y < PLINTO.h) e.push(`COTA_Y (${COTA_Y}) acima do plinto (${PLINTO.h})`);

  const b = bboxLocal(N_TORRE_CHEIA, true);
  const p = POSE_ZONA;
  const x0 = p.x + b.x * p.esc, x1 = x0 + b.w * p.esc;
  const y0 = p.y + b.y * p.esc, y1 = y0 + b.h * p.esc;
  const Z = ZONA_MARGEM;
  if (x0 < Z.x - 0.5 || x1 > Z.x + Z.w + 0.5 || y0 < Z.y - 0.5 || y1 > Z.y + Z.h + 0.5)
    e.push(`POSE_ZONA sai da zona (${x0.toFixed(0)},${y0.toFixed(0)})-(${x1.toFixed(0)},${y1.toFixed(0)})`);

  const yResidual = POSE_FULL.y + topoTorre(N_TORRE_CHEIA + 1) * POSE_FULL.esc;
  if (yResidual >= 0) e.push(`fatia residual não sai do quadro (y=${yResidual.toFixed(0)})`);
  const yTopoCheia = POSE_FULL.y + topoTorre(N_TORRE_CHEIA) * POSE_FULL.esc;
  if (yTopoCheia < 8) e.push(`torre cheia já estoura o teto em POSE_FULL (y=${yTopoCheia.toFixed(0)})`);
  if (POSE_FULL.y + PLINTO.h * POSE_FULL.esc > 1080) e.push("plinto sai por baixo em POSE_FULL");
  const meiaFull = b.w / 2 * POSE_FULL.esc;
  if (POSE_FULL.x - meiaFull < 0 || POSE_FULL.x + meiaFull > 1920) e.push("POSE_FULL estoura a largura");

  for (const [nome, pose] of [["FULL", POSE_FULL], ["ZONA", POSE_ZONA]] as const) {
    const tela = swDaPose(pose) * pose.esc;
    if (Math.abs(tela - 2.6) > 0.3) e.push(`swDaPose ${nome} = ${tela.toFixed(2)}px de tela`);
  }

  const cx = caixaNaTela(POSE_ZONA, N_TORRE_CHEIA, true, 0);
  if (cx.x < Z.x - 0.5 || cx.x + cx.w > Z.x + Z.w + 0.5 || cx.y < Z.y - 0.5 || cx.y + cx.h > Z.y + Z.h + 0.5)
    e.push("caixaNaTela(POSE_ZONA) sai da zona medida");
  if (cx.x + cx.w > 440) e.push(`caixa invade a 1ª coluna do Notion (x=${(cx.x + cx.w).toFixed(0)} ≥ 440)`);

  if (ROTULO_H * POSE_ZONA.esc < 28)
    e.push(`rótulo em POSE_ZONA = ${(ROTULO_H * POSE_ZONA.esc).toFixed(1)}px (piso 28)`);

  return e;
};

export const provaPilhasDeTempoSchema = z.object({ durF: z.number().default(150) });
export const provaPilhasDeTempoDefaults: z.infer<typeof provaPilhasDeTempoSchema> =
  provaPilhasDeTempoSchema.parse({});

const Cap: React.FC<{ x: number; y: number; t: string; cor?: string }> = ({ x, y, t, cor = KIN.ink }) => (
  <text x={x} y={y} fontFamily={SANS} fontWeight={600} fontSize={26} fill={cor} textAnchor="middle">
    {t}
  </text>
);

const Guia: React.FC<{ n: number }> = ({ n }) => {
  const b = bboxLocal(n, true);
  const g = tijoloGeo();
  return (
    <g stroke={KIN.grid} strokeWidth={1.6} fill="none" opacity={0.55}>
      <line x1={b.x} y1={0} x2={b.x + b.w} y2={0} strokeDasharray="10 8" />
      <path d={g.topo.d} strokeDasharray="6 6" />
      <rect x={g.frente.x} y={g.frente.y} width={g.frente.w} height={g.frente.h} strokeDasharray="6 6" />
      <line x1={SEP} y1={0} x2={SEP} y2={topoTorre(n)} strokeDasharray="4 10" opacity={0.7} />
    </g>
  );
};

export const ProvaPilhasDeTempo: React.FC<z.infer<typeof provaPilhasDeTempoSchema>> = () => {
  const frame = useCurrentFrame();
  const G = "url(#ppt-glow)";
  const erros = verificaPilhasDeTempo();
  const p = (a: number, b: number, ease?: (t: number) => number) =>
    interpolate(frame, [a, b], [0, 1], ease ? { ...clamp, easing: ease } : clamp);

  const painel = (i: number) => ({ x: 12 + i * 474, y: 66, w: 450, h: 940 });
  const pose = (i: number): Pose => {
    const base = poseNaZona(painel(0), N_TORRE_CHEIA, true, 14);
    return { ...base, x: base.x + i * 474 };
  };
  const sw = swDaPose(pose(0));

  const plintoA = p(2, 14, SUCK);
  const nA = 1 + Math.floor(p(16, 76) * 3);
  const qA = ((frame - 16) % 20) / 12;

  const nB = Math.max(1, Math.min(N_TORRE_CHEIA, 1 + Math.floor(p(8, 118) * N_TORRE_CHEIA)));
  const qB = Math.min(1, (((frame - 8) % 7) + 1) / 5);

  const tijC = p(24, 44, SNAP);
  const colC = p(52, 72, SNAP);
  const nC = N_TORRE_CHEIA + (frame > 96 ? 1 : 0);
  const qC = frame > 96 ? p(96, 128, SUCK) : 1;

  const entra = p(6, 26, SUCK);
  const reguaAno = p(34, 62);
  const reguaMes = p(72, 84);
  const rotAno = p(56, 66, SNAP);
  const rotMes = p(82, 92, SNAP);
  const anc = { ano: ancoraRotulo("tijolo"), mes: ancoraRotulo("torre") };

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <PilhasDefs id="ppt" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} {...painel(i)} fill="none" stroke={KIN.grid} strokeWidth={1} opacity={0.5} />
        ))}

        <g transform={transf(pose(0))}>
          <Guia n={N_TORRE_CHEIA} />
          <Torre n={nA} p={Math.max(0, Math.min(1, qA))} ritmo={0.25} plinto={plintoA} sw={sw} glow={G} />
        </g>
        <g transform={transf(pose(1))}>
          <Guia n={N_TORRE_CHEIA} />
          <Torre n={nB} p={qB} ritmo={0.9} plinto={1} sw={sw} glow={G} />
        </g>
        <g transform={transf(pose(2))}>
          <Guia n={N_TORRE_CHEIA} />
          <Torre n={nC} p={qC} ritmo={0.35} plinto={1} sw={sw} glow={G} />
          <Tijolo p={tijC} costura={colC} sw={swDaPose(pose(2))} glow={G} />
          <Colchete n={N_TORRE_CHEIA} p={colC} sw={sw * 0.8} glow={G} />
        </g>
        <g transform={transf(pose(3))} opacity={0.15 + 0.85 * entra}>
          <Guia n={N_TORRE_CHEIA} />
          <g transform={`scale(${0.94 + 0.06 * entra})`}>
            <Torre n={N_TORRE_CHEIA} p={1} ritmo={0} plinto={1} sw={sw} />
            <Tijolo p={1} costura={1} sw={sw} glow={G} />
            <Regua entalhes={12} p={reguaAno} alvo="tijolo" overshoot={2} sw={sw * 0.62} />
            <Regua entalhes={1} p={reguaMes} alvo="torre" overshoot={2} sw={sw * 0.62} />
            <text
              x={anc.ano.x}
              y={anc.ano.y}
              fontFamily={SANS}
              fontWeight={800}
              fontSize={ROTULO_H}
              fill={KIN.cyan}
              textAnchor="middle"
              dominantBaseline="hanging"
              opacity={rotAno}
            >
              ANO
            </text>
            <text
              x={anc.mes.x}
              y={anc.mes.y}
              fontFamily={SANS}
              fontWeight={800}
              fontSize={ROTULO_H}
              fill={KIN.cyan}
              textAnchor="middle"
              dominantBaseline="hanging"
              opacity={rotMes}
            >
              MÊS
            </text>
          </g>
        </g>

        <Cap x={painel(0).x + 225} y={44} t="A · torre nasce no plinto" />
        <Cap x={painel(1).x + 225} y={44} t="B · cadência (ritmo 0,9)" />
        <Cap x={painel(2).x + 225} y={44} t="C · tijolo assenta + colchete" />
        <Cap x={painel(3).x + 225} y={44} t="D · fase margem (2 réguas)" />
        <text x={24} y={1058} fontFamily={SANS} fontWeight={600} fontSize={24} fill={KIN.ink}>
          {`POSE_FULL esc ${POSE_FULL.esc} · POSE_ZONA esc ${POSE_ZONA.esc.toFixed(3)} @ ${POSE_ZONA.x.toFixed(0)},${POSE_ZONA.y.toFixed(0)} · N=${N_TORRE_CHEIA}`}
        </text>
        {erros.length > 0 && (
          <text x={24} y={24} fontFamily={SANS} fontWeight={800} fontSize={26} fill={KIN.red} dominantBaseline="hanging">
            {erros.join(" · ")}
          </text>
        )}
      </svg>
    </AbsoluteFill>
  );
};
