import React from "react";
import { z } from "zod";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, GlowDefs, KIN, OUT, SUCK } from "./fx";
import { Tr } from "./kitEnxameLoja";

export const MOSTRADOR = { sw: 1.5, corTique: KIN.gold, corCheio: KIN.cyan, corEstouro: KIN.red } as const;

export const REGUAS = {
  cincoMin: { n: 5, d: 96, fenda: "lisa" },
  vinteQuatro: { n: 24, d: 340, fenda: "lisa" },
} as const;

export const FENDA = {
   r: 4,
   op: 0.72,
   swTique: 1,
   estouroFr: 0.35,

  padFr: 0.09,
} as const;

export const ANEL = {

  tique: 0.055, tiqueMaior: 0.09,

  mioloFr: 0.588,
   rastro: 44,
} as const;

export const MOSTRADOR_GLOW = "mdt-glow";
export const MostradorDefs: React.FC<{ std?: number }> = ({ std = 3.2 }) => (
  <defs>
    <GlowDefs id={MOSTRADOR_GLOW} std={std} />
  </defs>
);
export const glowMostrador = `url(#${MOSTRADOR_GLOW})`;

export const swDaPose = (escala = 1, alvoPx: number = MOSTRADOR.sw) =>
  +(alvoPx / Math.max(0.01, escala)).toFixed(2);

export type EstadoRegua = "nasce" | "vazia" | "enche" | "estoura" | "travada";

export type EstadoMostrador = "nasce" | "pronto" | "varre" | "segundaVolta";

export type PoseRegua = { p: number; cheio: number; travado: number; estouro: number };
export type PoseMostrador = { p: number; ponteiro: number; acende: number };

export const poseRegua = (estado: EstadoRegua, t = 1): PoseRegua => {
  const k = Math.max(0, Math.min(1, t));
  switch (estado) {
    case "nasce": return { p: k, cheio: 0, travado: 0, estouro: 0 };
    case "vazia": return { p: 1, cheio: 0, travado: 0, estouro: 0 };
    case "enche": return { p: 1, cheio: k, travado: 0, estouro: 0 };
    case "estoura": return { p: 1, cheio: 1, travado: 0, estouro: k };
    case "travada": return { p: 1, cheio: 1, travado: 1, estouro: 0.55 + 0.45 * k };
  }
};

export const poseMostrador24 = (estado: EstadoMostrador, t = 1): PoseMostrador => {
  const k = Math.max(0, Math.min(1, t));
  switch (estado) {
    case "nasce": return { p: k, ponteiro: 0, acende: 0 };
    case "pronto": return { p: 1, ponteiro: 0, acende: 0.35 };
    case "varre": return { p: 1, ponteiro: k, acende: 1 };
    case "segundaVolta": return { p: 1, ponteiro: 1 + k, acende: 1 };
  }
};

export type ReguaGeo = {
  x: number; y: number; w: number; h: number; n: number;
   pad: number;
   step: number;
   marcas: number[];
   nivelY: (cheio: number) => number;
};

export const reguaGeo = (
  x: number, y: number, w: number, h: number, n: number = REGUAS.cincoMin.n,
): ReguaGeo => {
  const nn = Math.max(2, Math.round(n));
  const pad = h * FENDA.padFr;
  const step = (h - 2 * pad) / (nn - 1);
  const marcas = Array.from({ length: nn }, (_, i) => y + h - pad - i * step);
  return { x, y, w, h, n: nn, pad, step, marcas, nivelY: (c) => y + h - (h - pad) * Math.max(0, Math.min(1, c)) };
};

export const pontoNoAnel = (cx: number, cy: number, d: number, graus: number, fr = 1) => {
  const r = (d / 2) * fr;
  const a = ((graus - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
};

export const mioloR = (d: number) => (d / 2) * ANEL.mioloFr;

export const Regua: React.FC<{
   x: number; y: number; w: number; h: number;
   n?: number;
   p?: number;
   cheio?: number;
   travado?: number;
   estouro?: number;
   borrao?: number;
   pulso?: number;
  op?: number; fundoOp?: number; sw?: number;
  corTique?: string; corCheio?: string; corEstouro?: string; glow?: string;
}> = ({
  x, y, w, h, n = REGUAS.cincoMin.n, p = 1, cheio = 0, travado = 0, estouro = 0,
  borrao = 0, pulso = 0, op = 1, fundoOp = FENDA.op, sw = MOSTRADOR.sw,
  corTique = MOSTRADOR.corTique, corCheio = MOSTRADOR.corCheio, corEstouro = MOSTRADOR.corEstouro,
  glow,
}) => {
  if (op <= 0.005 || p <= 0.001) return null;
  const g = reguaGeo(x, y, w, h, n);
  const base = y + h;
  const nivel = g.nivelY(cheio);
  const cheia = cheio > 0.001;
  const vivo = 1 - Math.max(0, Math.min(1, travado));
  const r = FENDA.r * Math.max(0.6, w / 24);
  const inset = sw;
  const over = w * FENDA.estouroFr;
  const marcaN = g.marcas[g.n - 1];
  const larguraTique = Math.max(1, w * 0.9);
  return (
    <g
      opacity={op}
      transform={
        `translate(${x + w / 2} ${base}) scale(${1 + pulso}) translate(${-(x + w / 2)} ${-base}) ` +
        `translate(0 ${base}) scale(1 ${p}) translate(0 ${-base})`
      }
    >
      <rect x={x} y={y} width={w} height={h} rx={r} fill={KIN.bg} opacity={fundoOp} />

      {cheia && (
        <g>
          <rect x={x + inset} y={nivel} width={w - inset * 2} height={base - nivel - inset}
                fill={corCheio} opacity={0.16 + 0.1 * vivo} filter={glow} />
          <rect x={x + inset} y={nivel} width={w - inset * 2} height={base - nivel - inset}
                fill={corCheio} opacity={0.74 + 0.16 * vivo} />
          <line x1={x + inset} y1={nivel} x2={x + w - inset} y2={nivel}
                stroke={corCheio} strokeWidth={sw * (3.4 + 1.6 * vivo)} strokeLinecap="round"
                opacity={(0.18 + 0.22 * vivo)} />
          <line x1={x + inset} y1={nivel} x2={x + w - inset} y2={nivel}
                stroke={corCheio} strokeWidth={sw * (1.4 + 0.9 * vivo)} strokeLinecap="round"
                opacity={0.72 + 0.28 * vivo} />
        </g>
      )}

      {borrao > 0.5 && cheia && vivo > 0.05 &&
        [0.3, 0.2, 0.12, 0.06, 0.03].map((o, i) => {
          const hh = (borrao * vivo) / 5;
          const yy = nivel - hh * (i + 1);
          return yy <= y ? null : (
            <rect key={i} x={x + inset} y={yy} width={w - inset * 2} height={hh}
                  fill={corCheio} opacity={o * vivo} />
          );
        })}

      {g.marcas.map((my, i) => {

        const submersa = cheia && my > nivel + 0.5;
        return (
          <line key={i} x1={x + (w - larguraTique) / 2} y1={my} x2={x + (w + larguraTique) / 2} y2={my}
                stroke={submersa ? KIN.bg : corTique} strokeWidth={FENDA.swTique} strokeLinecap="butt"
                opacity={submersa ? 0.72 : 0.95} />
        );
      })}

      <rect x={x} y={y} width={w} height={h} rx={r} fill="none"
            stroke={corTique} strokeWidth={sw} opacity={0.9} />

      {estouro > 0.01 && (
        <g opacity={Math.min(1, estouro)}>
          <line x1={x - over} y1={marcaN} x2={x + w + over} y2={marcaN}
                stroke={corEstouro} strokeWidth={sw * 5} strokeLinecap="round" opacity={0.22} />
          <line x1={x - over} y1={marcaN} x2={x + w + over} y2={marcaN}
                stroke={corEstouro} strokeWidth={sw * 2.6} strokeLinecap="round" opacity={0.55} />
          <line x1={x - over} y1={marcaN} x2={x + w + over} y2={marcaN}
                stroke={corEstouro} strokeWidth={sw * 1.5} strokeLinecap="round" />
          <circle cx={x + w / 2} cy={marcaN} r={sw * 2} fill={corEstouro} filter={glow} />
        </g>
      )}
    </g>
  );
};

export const Mostrador24: React.FC<{
   cx: number; cy: number;
   d?: number;
   n?: number;
   p?: number;
   ponteiro?: number;
   acende?: number;
   rastro?: number;
   pulso?: number;
  op?: number; sw?: number; cor?: string; corPonteiro?: string; glow?: string;
}> = ({
  cx, cy, d = REGUAS.vinteQuatro.d, n = REGUAS.vinteQuatro.n, p = 1, ponteiro = 0,
  acende = 1, rastro = ANEL.rastro, pulso = 0, op = 1, sw = MOSTRADOR.sw,
  cor = MOSTRADOR.corTique, corPonteiro = MOSTRADOR.corTique, glow,
}) => {
  if (op <= 0.005 || p <= 0.001) return null;
  const R = d / 2;
  const nn = Math.max(2, Math.round(n));
  const ang = ponteiro * 360;
  const volta = ((ang % 360) + 360) % 360;

  const anel =
    `M ${cx} ${cy - R} A ${R} ${R} 0 0 1 ${cx} ${cy + R} A ${R} ${R} 0 0 1 ${cx} ${cy - R}`;
  const cunha = (a0: number, a1: number) => {
    const q0 = pontoNoAnel(cx, cy, d, a0);
    const q1 = pontoNoAnel(cx, cy, d, a1);
    return `M ${cx} ${cy} L ${q0.x} ${q0.y} A ${R} ${R} 0 0 1 ${q1.x} ${q1.y} Z`;
  };
  const cabeca = pontoNoAnel(cx, cy, d, ang);
  const ecos = [0.4, 0.85].map((k, i) => ({ q: pontoNoAnel(cx, cy, d, ang - rastro * k), o: 0.2 / (i + 1) }));
  return (
    <g opacity={op} transform={`translate(${cx} ${cy}) scale(${1 + pulso}) translate(${-cx} ${-cy})`}>
      <Tr d={anel} cor={cor} sw={sw} draw={Math.min(1, p * 1.15)} halo={5} op={0.95} />

      {Array.from({ length: nn }, (_, i) => i).map((i) => {
        const a = (i * 360) / nn;
        const nasceu = Math.max(0, Math.min(1, p * nn - i));
        if (nasceu <= 0.01) return null;
        const maior = i % 6 === 0;
        const q0 = pontoNoAnel(cx, cy, d, a, 1 - (maior ? ANEL.tiqueMaior : ANEL.tique));
        const q1 = pontoNoAnel(cx, cy, d, a);
        const passou = volta >= a && ponteiro > 0.001;
        return (
          <line key={i} x1={q0.x} y1={q0.y} x2={q1.x} y2={q1.y} stroke={cor}
                strokeWidth={sw * (maior ? 2.2 : 1.4)} strokeLinecap="round"
                opacity={nasceu * (passou ? 0.5 + 0.5 * acende : 0.5)} />
        );
      })}

      {ponteiro > 0.001 && rastro > 1 && (
        <>
          <path d={cunha(ang - rastro, ang)} fill={corPonteiro} opacity={0.07} />
          <path d={cunha(ang - rastro * 0.26, ang)} fill={corPonteiro} opacity={0.18} />
        </>
      )}

      {ponteiro > 0.001 && (
        <g>
          {ecos.map((e, i) => (
            <line key={i} x1={cx} y1={cy} x2={e.q.x} y2={e.q.y} stroke={corPonteiro}
                  strokeWidth={sw * 2} strokeLinecap="round" opacity={e.o} />
          ))}
          <line x1={cx} y1={cy} x2={cabeca.x} y2={cabeca.y} stroke={corPonteiro}
                strokeWidth={sw * 5} strokeLinecap="round" opacity={0.16} />
          <line x1={cx} y1={cy} x2={cabeca.x} y2={cabeca.y} stroke={corPonteiro}
                strokeWidth={sw * 2} strokeLinecap="round" />
          <circle cx={cabeca.x} cy={cabeca.y} r={sw * 3} fill={corPonteiro} filter={glow} />
          <circle cx={cx} cy={cy} r={sw * 2.4} fill={corPonteiro} />
        </g>
      )}
    </g>
  );
};

export const verificaMostradorDeTempo = (): string[] => {
  const e: string[] = [];
  const paleta = new Set<string>([KIN.gold, KIN.cyan, KIN.green, KIN.red, KIN.bg]);
  for (const [k, v] of Object.entries({
    tique: MOSTRADOR.corTique, cheio: MOSTRADOR.corCheio, estouro: MOSTRADOR.corEstouro,
  })) if (!paleta.has(v)) e.push(`cor fora da KIN em ${k}: ${v}`);

  if (REGUAS.cincoMin.n !== 5) e.push(`REGUAS.cincoMin.n = ${REGUAS.cincoMin.n}, esperado 5`);
  if (REGUAS.vinteQuatro.n !== 24) e.push(`REGUAS.vinteQuatro.n = ${REGUAS.vinteQuatro.n}, esperado 24`);
  if (REGUAS.vinteQuatro.d !== 340) e.push(`REGUAS.vinteQuatro.d = ${REGUAS.vinteQuatro.d}, esperado 340 (u8-06)`);
  if (REGUAS.cincoMin.fenda !== "lisa" || REGUAS.vinteQuatro.fenda !== "lisa")
    e.push("fenda tem de ser LISA nas duas configurações (proibido anel concêntrico)");

  for (const [nome, gg] of [
    ["u0-09 20x300", reguaGeo(1584, 110, 20, 300)],
    ["u1-02 28x200", reguaGeo(96, 620, 28, 200)],
  ] as [string, ReguaGeo][]) {
    if (gg.marcas.length !== 5) e.push(`${nome}: ${gg.marcas.length} marcas, esperado 5`);
    const passos = gg.marcas.slice(1).map((v, i) => +(gg.marcas[i] - v).toFixed(4));
    if (new Set(passos).size !== 1) e.push(`${nome}: marcas não equidistantes (${passos.join(",")})`);
    const folgaBase = +(gg.y + gg.h - gg.marcas[0]).toFixed(4);
    const folgaTopo = +(gg.marcas[gg.n - 1] - gg.y).toFixed(4);
    if (folgaBase !== folgaTopo) e.push(`${nome}: escala assimétrica (base ${folgaBase} × topo ${folgaTopo})`);
    if (Math.abs(gg.nivelY(1) - gg.marcas[gg.n - 1]) > 0.01)
      e.push(`${nome}: cheio=1 não aterrissa na marca n (${gg.nivelY(1)} × ${gg.marcas[gg.n - 1]})`);
    if (Math.abs(gg.nivelY(0) - (gg.y + gg.h)) > 0.01) e.push(`${nome}: cheio=0 não parte da base`);
    if (gg.marcas.some((m) => m < gg.y || m > gg.y + gg.h)) e.push(`${nome}: marca fora do corpo`);
  }

  const fr = (gg: ReguaGeo) => gg.marcas.map((m) => +((gg.y + gg.h - m) / gg.h).toFixed(4)).join("/");
  const frA = fr(reguaGeo(1584, 110, 20, 300)), frB = fr(reguaGeo(96, 620, 28, 200));
  if (frA !== frB) e.push(`escala diverge entre as casas: u0-09 ${frA} × u1-02 ${frB}`);

  const d = REGUAS.vinteQuatro.d;
  const topo = pontoNoAnel(960, 540, d, 0);
  if (Math.abs(topo.x - 960) > 0.01 || Math.abs(topo.y - (540 - d / 2)) > 0.01)
    e.push(`pontoNoAnel(0°) não é o topo: ${topo.x.toFixed(2)},${topo.y.toFixed(2)}`);
  const dir = pontoNoAnel(960, 540, d, 90);
  if (Math.abs(dir.x - (960 + d / 2)) > 0.01 || Math.abs(dir.y - 540) > 0.01)
    e.push(`pontoNoAnel(90°) não é a direita: ${dir.x.toFixed(2)},${dir.y.toFixed(2)}`);
  const bancadas = [0, 120, 240].map((a) => pontoNoAnel(960, 540, d, a));
  const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    +Math.hypot(a.x - b.x, a.y - b.y).toFixed(3);
  const ds = [dist(bancadas[0], bancadas[1]), dist(bancadas[1], bancadas[2]), dist(bancadas[2], bancadas[0])];
  if (new Set(ds).size !== 1) e.push(`bancadas 0/120/240 não equidistantes: ${ds.join(",")}`);

  if (mioloR(d) >= (d / 2) * (1 - ANEL.tiqueMaior))
    e.push(`miolo (${mioloR(d).toFixed(1)}) invade os tiques`);
  if (Math.abs(mioloR(d) * 2 - 200) > 6) e.push(`miolo de u8-06 = ${(mioloR(d) * 2).toFixed(1)} px, contratado ~200`);

  if (poseRegua("travada").cheio !== 1) e.push("estado `travada` não está cheio");
  if (poseRegua("vazia").cheio !== 0) e.push("estado `vazia` não está vazio");
  if (poseMostrador24("segundaVolta", 0).ponteiro < poseMostrador24("varre", 1).ponteiro)
    e.push("segundaVolta anda para trás em vez de continuar de onde `varre` parou");
  if (swDaPose(2) !== 0.75) e.push(`swDaPose(2) = ${swDaPose(2)}, esperado 0.75`);
  return e;
};

export const provaMostradorDeTempoSchema = z.object({
  durF: z.number().default(150),
  impactFrame: z.number().default(60),
});
export const provaMostradorDeTempoDefaults = provaMostradorDeTempoSchema.parse({});

const ESTADOS_REGUA: EstadoRegua[] = ["nasce", "vazia", "enche", "estoura", "travada"];
const ESTADOS_ANEL: EstadoMostrador[] = ["nasce", "pronto", "varre", "segundaVolta"];

const COL_X = [200, 420, 640, 860, 1080, 1340];
const REG_Y = 150, REG_H = 300, REG_W = 28;
const ANEL_Y = 760, ANEL_D = 280;
const ANEL_X = [250, 620, 990, 1360, 1730];

export const ProvaMostradorDeTempo: React.FC<z.infer<typeof provaMostradorDeTempoSchema>> = ({
  durF, impactFrame,
}) => {
  const frame = useCurrentFrame();
  const ciclo = (frame % durF) / durF;

  const nasceT = interpolate(frame, [0, 20], [0, 1], { ...clamp, easing: SUCK });
  const encheT = interpolate(frame, [24, 60], [0, 1], { ...clamp, easing: OUT });
  const travaT = interpolate(frame, [60, 78], [0, 1], clamp);
  const erros = verificaMostradorDeTempo();
  const g0 = reguaGeo(COL_X[0] - REG_W / 2, REG_Y, REG_W, REG_H);
  return (
    <AbsoluteFill style={{ background: KIN.bg, fontFamily: "Inter, sans-serif" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <MostradorDefs />

        {g0.marcas.map((my, i) => (
          <line key={i} x1={120} y1={my} x2={1420} y2={my} stroke={KIN.grid} strokeWidth={1} opacity={0.55} />
        ))}
        <line x1={120} y1={REG_Y} x2={1420} y2={REG_Y} stroke={KIN.grid} strokeWidth={1} opacity={0.35} />
        <line x1={120} y1={REG_Y + REG_H} x2={1420} y2={REG_Y + REG_H} stroke={KIN.grid} strokeWidth={1} opacity={0.35} />

        {ESTADOS_REGUA.map((estado, i) => {
          const pose = poseRegua(estado, estado === "enche" ? 0.58 : estado === "nasce" ? 0.45 : 1);
          return (
            <Regua key={estado} x={COL_X[i] - REG_W / 2} y={REG_Y} w={REG_W} h={REG_H}
                   p={pose.p} cheio={pose.cheio} travado={pose.travado} estouro={pose.estouro}
                   borrao={estado === "enche" ? 26 : 0} glow={glowMostrador} />
          );
        })}
        <Regua x={COL_X[5] - REG_W / 2} y={REG_Y} w={REG_W} h={REG_H}
               p={nasceT} cheio={encheT} travado={travaT}
               estouro={interpolate(frame, [58, 62], [0, 1], clamp)}
               borrao={28 * (1 - travaT)} glow={glowMostrador} />

        <line x1={120} y1={ANEL_Y} x2={1880} y2={ANEL_Y} stroke={KIN.grid} strokeWidth={1} opacity={0.45} />
        <line x1={120} y1={ANEL_Y - ANEL_D / 2} x2={1880} y2={ANEL_Y - ANEL_D / 2} stroke={KIN.grid} strokeWidth={1} opacity={0.3} />
        <line x1={120} y1={ANEL_Y + ANEL_D / 2} x2={1880} y2={ANEL_Y + ANEL_D / 2} stroke={KIN.grid} strokeWidth={1} opacity={0.3} />

        {ESTADOS_ANEL.map((estado, i) => {

          const pose = poseMostrador24(
            estado, estado === "varre" ? 0.25 : estado === "segundaVolta" ? 0.5 : estado === "nasce" ? 0.45 : 1);
          return (
            <Mostrador24 key={estado} cx={ANEL_X[i]} cy={ANEL_Y} d={ANEL_D}
                         p={pose.p} ponteiro={pose.ponteiro} acende={pose.acende} glow={glowMostrador} />
          );
        })}
        <Mostrador24 cx={ANEL_X[4]} cy={ANEL_Y} d={ANEL_D} p={1} ponteiro={ciclo * 2.2} glow={glowMostrador} />
        <circle cx={ANEL_X[4]} cy={ANEL_Y} r={mioloR(ANEL_D)} fill="none" stroke={KIN.cyan}
                strokeWidth={1} strokeDasharray="5 7" opacity={0.5} />
        {[0, 120, 240].map((a) => {
          const q = pontoNoAnel(ANEL_X[4], ANEL_Y, ANEL_D, a);
          return <rect key={a} x={q.x - 30} y={q.y - 16} width={60} height={32} rx={3} fill="none"
                       stroke={KIN.green} strokeWidth={2} opacity={0.85} />;
        })}
      </svg>

      <div style={{ position: "absolute", left: 60, top: 40, color: KIN.ink, fontSize: 30, fontWeight: 700 }}>
        {`mostradorDeTempo · f${frame} · impacto ${impactFrame} · marcas y=${g0.marcas.map((m) => Math.round(m)).join("/")}`}
      </div>
      <div style={{ position: "absolute", left: 60, top: 80, fontSize: 26, fontWeight: 700,
                    color: erros.length ? KIN.red : KIN.green }}>
        {erros.length ? erros.join(" | ") : "verificaMostradorDeTempo(): 0 erro"}
      </div>
      {[...ESTADOS_REGUA, "ciclo"].map((e, i) => (
        <div key={e} style={{ position: "absolute", left: COL_X[i] - 90, top: REG_Y + REG_H + 26,
                              width: 180, textAlign: "center", color: KIN.ink, fontSize: 28, fontWeight: 700 }}>{e}</div>
      ))}
      {[...ESTADOS_ANEL, "tempo"].map((e, i) => (
        <div key={e} style={{ position: "absolute", left: ANEL_X[i] - 130, top: ANEL_Y + ANEL_D / 2 + 26,
                              width: 260, textAlign: "center", color: KIN.ink, fontSize: 28, fontWeight: 700 }}>{e}</div>
      ))}
    </AbsoluteFill>
  );
};

