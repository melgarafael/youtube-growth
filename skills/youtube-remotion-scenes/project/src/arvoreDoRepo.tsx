import React from "react";
import { KIN, GlowDefs } from "./fx";
import { Tr } from "./kitEnxameLoja";
import { Bacia, BACIA, baciaParedeEsq, estrelaPath } from "./kitAgenda";

export const TRONCO = { sw: 3, cor: KIN.gold, pulso: KIN.cyan, anelPasso: 24, anelSw: 2 } as const;
export const RAMO = { sw: 2.4, fantasmaOp: 0.42, fantasmaEsc: [0.82, 0.68] } as const;

export const CONGELADO = "#6E7684";

export type ArvoreGeo = {
  cx: number; base: number; w: number; h: number; topo: number;
};

export const arvoreGeo = (cx: number, base: number, w: number, h: number): ArvoreGeo =>
  ({ cx, base, w, h, topo: base - h });

export const POSES = {
  ZONA: arvoreGeo(1745, 410, 110, 340),
  FULL: arvoreGeo(960, 900, 260, 720),
  CALHA: arvoreGeo(168, 980, 96, 450),
  BASE: arvoreGeo(335, 860, 150, 200),
  ILHA: arvoreGeo(380, 540, 120, 320),
  LATERAL: arvoreGeo(1845, 280, 90, 250),
  COLUNA: arvoreGeo(1255, 1000, 118, 700),
  ZONA_CHEIA: arvoreGeo(236, 960, 140, 620),
  FAIXA: arvoreGeo(710, 290, 900, 130),
  ESTREITA: arvoreGeo(230, 940, 150, 560),
} as const;

export type PoseId = keyof typeof POSES;

export type EstadoArvore = "nasce" | "bombeia" | "engorda" | "responde" | "solta-casca";

export const ESTADO_ARVORE: Record<
  EstadoArvore,
  { grossura: number; pulsos: number; anelNovo: boolean; descricao: string }
> = {

  nasce: { grossura: 1, pulsos: 3, anelNovo: false, descricao: "extrusão base→topo" },

  bombeia: { grossura: 1, pulsos: 4, anelNovo: false, descricao: "seiva sobe e transborda" },

  engorda: { grossura: 1.12, pulsos: 2, anelNovo: true, descricao: "ganha massa, nunca perde" },

  responde: { grossura: 1, pulsos: 1, anelNovo: false, descricao: "identidade já na madeira" },

  "solta-casca": { grossura: 1.06, pulsos: 2, anelNovo: true, descricao: "anel novo + lâmina" },
};

export const berco = (g: ArvoreGeo, deitada = false) =>
  deitada
    ? `translate(${g.cx - g.w / 2} ${g.base - g.h / 2}) rotate(90)`
    : `translate(${g.cx} ${g.base})`;

export type Corpo = {
   L: number;
   W: number;
   esc: number;
   sw: number;
   passo: number;
  deitada: boolean;
  g: ArvoreGeo;
};

export const escalaDaPose = (g: ArvoreGeo, deitada = false) =>
  (deitada ? g.w : g.h) / POSES.ZONA.h;

export const swDaPose = (g: ArvoreGeo, deitada = false) =>
  Math.round(Math.max(2.4, Math.min(6.4, TRONCO.sw * Math.sqrt(escalaDaPose(g, deitada)))) * 100) / 100;

export const corpo = (g: ArvoreGeo, deitada = false): Corpo => {
  const esc = escalaDaPose(g, deitada);
  return {
    L: deitada ? g.w : g.h,
    W: deitada ? g.h * 0.66 : g.w,
    esc,
    sw: swDaPose(g, deitada),
    passo: TRONCO.anelPasso * esc,
    deitada,
    g,
  };
};

export const anelY = (c: Corpo, i: number) => -(i + 1) * c.passo;

export const flanco = (c: Corpo, t: number, lado: -1 | 1, grossura = 1) => {
  const tt = Math.max(0, Math.min(1, t));
  const w = (c.W * grossura * (1 - 0.14 * tt)) / 2;
  return { x: lado * w, y: -c.L * tt };
};

const rnd = (i: number, seed: number) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const forquilha = (c: Corpo) => ({ x: 0, y: -c.L });

export const pontaDaCopa = (
  c: Corpo, i: number, o: { n?: number; alcance: number; seed?: number; abertura?: number } = { alcance: 100 },
) => {
  const n = Math.max(1, Math.round(o.n ?? 3));
  const seed = o.seed ?? 7;
  const abertura = o.abertura ?? 2.62;
  const t = n === 1 ? 0.5 : i / (n - 1);
  const a = -Math.PI / 2 - abertura / 2 + t * abertura + (rnd(i, seed) - 0.5) * 0.22;
  const rr = o.alcance * (0.66 + 0.34 * rnd(i + 41, seed));
  const f = forquilha(c);
  const droop = rr * 0.3 * Math.cos(a) * Math.cos(a);
  return { x: f.x + Math.cos(a) * rr, y: f.y + Math.sin(a) * rr * 0.86 + droop, a };
};

export const ArvoreDefs: React.FC<{ id?: string }> = ({ id = "arv" }) => (
  <defs>
    <GlowDefs id={`${id}-glow`} std={3.2} />
  </defs>
);

const flancoD = (c: Corpo, lado: -1 | 1, grossura: number) => {
  const a = flanco(c, 0, lado, grossura);
  const b = flanco(c, 1, lado, grossura);
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
};

const capD = (c: Corpo, grossura: number) => {
  const e = flanco(c, 1, -1, grossura);
  const d = flanco(c, 1, 1, grossura);
  return `M ${e.x.toFixed(1)} ${e.y.toFixed(1)} Q 0 ${(e.y - c.W * grossura * 0.2).toFixed(1)} ${d.x.toFixed(1)} ${d.y.toFixed(1)}`;
};

const silhuetaD = (c: Corpo, grossura: number) => {
  const be = flanco(c, 0, -1, grossura), bd = flanco(c, 0, 1, grossura);
  const te = flanco(c, 1, -1, grossura), td = flanco(c, 1, 1, grossura);
  return (
    `M ${be.x.toFixed(1)} ${be.y.toFixed(1)} L ${te.x.toFixed(1)} ${te.y.toFixed(1)} ` +
    `Q 0 ${(te.y - c.W * grossura * 0.2).toFixed(1)} ${td.x.toFixed(1)} ${td.y.toFixed(1)} ` +
    `L ${bd.x.toFixed(1)} ${bd.y.toFixed(1)} Z`
  );
};

export const Anel: React.FC<{
  c: Corpo; i: number; p?: number; cor?: string; grossura?: number; op?: number; sw?: number;
}> = ({ c, i, p = 1, cor = TRONCO.cor, grossura = 1, op = 0.85, sw }) => {
  if (p <= 0.002) return null;
  const y = anelY(c, i);
  const e = flanco(c, -y / c.L, -1, grossura), d = flanco(c, -y / c.L, 1, grossura);

  const bojo = Math.min(c.W * grossura * 0.16, c.passo * 0.42);
  return (
    <Tr
      d={`M ${(e.x * 0.82).toFixed(1)} ${y.toFixed(1)} Q 0 ${(y + bojo).toFixed(1)} ${(d.x * 0.82).toFixed(1)} ${y.toFixed(1)}`}
      cor={cor}
      sw={sw ?? Math.max(2, TRONCO.anelSw * Math.sqrt(c.esc))}
      op={op * p}
      halo={2.6}
    />
  );
};

export const Sulco: React.FC<{
  c: Corpo; p?: number; vazio?: boolean; patina?: number; cor?: string; grossura?: number; op?: number;
}> = ({ c, p = 1, vazio = false, patina = 0, cor = TRONCO.cor, grossura = 1, op = 1 }) => {
  if (p <= 0.002) return null;
  const r = c.W * grossura * 0.3;
  const y = -c.passo * 0.45;
  return (
    <g opacity={op}>
      <Tr d={`M ${-r} ${y} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`}
          cor={cor} sw={Math.max(2.4, 3 * Math.sqrt(c.esc))} op={(vazio ? 1 : 0.95) * p} halo={vazio ? 1.4 : 3.2} />
      {!vazio && p > 0.5 && (
        <circle cx={0} cy={y} r={r * 0.46} fill={cor} fillOpacity={0.18 * p * (1 - patina)} />
      )}
      {patina > 0.002 && (
        <circle cx={0} cy={y} r={r * 1.24} fill={KIN.bg} fillOpacity={0.62 * patina} />
      )}
    </g>
  );
};

export const Tronco: React.FC<{
  c: Corpo;

  p?: number;

  aneis?: number;

  grossura?: number;

  pulsos?: number[];

  sulco?: number;
  sulcoVazio?: boolean;
  sulcoPatina?: number;

  silhueta?: boolean;
  cor?: string;
  corSilhueta?: string;

  brilho?: number;

  raiz?: boolean;
  op?: number;
  glow?: string;
}> = ({
  c, p = 1, aneis = 0, grossura = 1, pulsos = [], sulco = 0, sulcoVazio = false,
  sulcoPatina = 0, silhueta = false, cor = TRONCO.cor, corSilhueta = KIN.bg,
  brilho = 1, raiz = true, op = 1, glow,
}) => {
  if (p <= 0.002 || op <= 0.004) return null;
  const G = Math.max(1, grossura);
  return (
    <g opacity={op}>
      {silhueta ? (
        <path d={silhuetaD(c, G)} fill={corSilhueta} fillOpacity={0.98} stroke="none" />
      ) : (
        <>
          <Tr d={flancoD(c, -1, G)} cor={cor} sw={c.sw} op={0.92 * brilho} draw={p} halo={3.4} />
          <Tr d={flancoD(c, 1, G)} cor={cor} sw={c.sw} op={0.92 * brilho} draw={p} halo={3.4} />
          <Tr d={capD(c, G)} cor={cor} sw={c.sw} op={0.9 * brilho} draw={Math.max(0, (p - 0.8) / 0.2)} halo={3.0} />
          {raiz && p > 0.1 && ([-1, 1] as const).map((lado) => {
            const b = flanco(c, 0, lado, G);
            const r = c.W * G * 0.18;
            return (
              <path key={`r${lado}`}
                    d={`M ${b.x.toFixed(1)} ${(-r * 1.5).toFixed(1)} Q ${b.x.toFixed(1)} ${(-r * 0.3).toFixed(1)} ${(b.x + lado * r).toFixed(1)} 0`}
                    fill="none" stroke={cor} strokeWidth={c.sw * 0.8} strokeOpacity={0.7 * brilho}
                    strokeLinecap="round" />
            );
          })}
          {([-1, 1] as const).map((lado) => {
            const a = flanco(c, 0, lado, G), b = flanco(c, 1, lado, G);
            return (
              <line key={lado} x1={a.x * 0.45} y1={0} x2={b.x * 0.45} y2={-c.L * p}
                    stroke={cor} strokeWidth={Math.max(1.2, c.sw * 0.42)} strokeOpacity={0.3 * brilho}
                    strokeLinecap="round" />
            );
          })}
        </>
      )}

      {Array.from({ length: Math.max(0, Math.round(aneis)) }, (_, i) => (
        <Anel key={i} c={c} i={i} p={p} cor={cor} grossura={G} op={silhueta ? 0.95 : 0.85 * brilho} />
      ))}

      {sulco > 0.002 && (
        <Sulco c={c} p={sulco} vazio={sulcoVazio} patina={sulcoPatina} cor={cor} grossura={G} />
      )}

      {pulsos.map((t, i) => {
        const tt = Math.max(0, Math.min(1, t));
        const y = -c.L * tt;
        const meia = c.W * G * 0.18;

        return (
          <g key={i}>
            <line x1={0} y1={y + c.L * 0.055} x2={0} y2={y - c.L * 0.05}
                  stroke={TRONCO.pulso} strokeWidth={meia} strokeOpacity={0.22} strokeLinecap="round" />
            <line x1={0} y1={y + c.L * 0.038} x2={0} y2={y - c.L * 0.033}
                  stroke={TRONCO.pulso} strokeWidth={Math.max(3, meia * 0.5)} strokeOpacity={0.97} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

export type EstadoRamo = "vivo" | "fantasma" | "congelado";

export const Ramo: React.FC<{
  c: Corpo;
  de: { x: number; y: number };
  para: { x: number; y: number };

  p?: number;
  leva?: boolean;
  estado?: EstadoRamo;

  arco?: number;

  pulso?: number;
  cor?: string;
  sw?: number;
  op?: number;
  glow?: string;
}> = ({ c, de, para, p = 1, leva = false, estado = "vivo", arco, pulso = -1, cor, sw, op = 1, glow }) => {
  if (p <= 0.002 || op <= 0.004) return null;
  const dx = para.x - de.x, dy = para.y - de.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = arco ?? len * 0.12;
  const cxp = (de.x + para.x) / 2 - (dy / len) * bend;
  const cyp = (de.y + para.y) / 2 + (dx / len) * bend;
  const tinta = cor ?? (estado === "congelado" ? CONGELADO : TRONCO.cor);
  const opBase = estado === "fantasma" ? RAMO.fantasmaOp : estado === "congelado" ? 0.7 : 0.92;
  const larg = Math.max(2.2, sw ?? RAMO.sw * Math.sqrt(c.esc)) * (estado === "fantasma" ? 0.9 : 1);
  const q = (u: number) => ({
    x: (1 - u) * (1 - u) * de.x + 2 * (1 - u) * u * cxp + u * u * para.x,
    y: (1 - u) * (1 - u) * de.y + 2 * (1 - u) * u * cyp + u * u * para.y,
  });
  const ponta = q(p);
  return (
    <g opacity={op}>
      <Tr d={`M ${de.x.toFixed(1)} ${de.y.toFixed(1)} Q ${cxp.toFixed(1)} ${cyp.toFixed(1)} ${para.x.toFixed(1)} ${para.y.toFixed(1)}`}
          cor={tinta} sw={larg} op={opBase} draw={p} halo={3.2} />
      {leva && p > 0.06 && (
        <g filter={glow}>
          <circle cx={ponta.x} cy={ponta.y} r={Math.max(6, 8 * c.esc)} fill="none"
                  stroke={TRONCO.pulso} strokeWidth={Math.max(2, larg)} strokeOpacity={0.95 * opBase} />
          <circle cx={ponta.x} cy={ponta.y} r={Math.max(2.6, 3.4 * c.esc)} fill={TRONCO.pulso} fillOpacity={0.85 * opBase} />
        </g>
      )}
      {pulso >= 0 && pulso <= 1 && (() => {
        const a = q(Math.max(0, pulso - 0.06)), b = q(Math.min(1, pulso + 0.06));
        return (
          <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={TRONCO.pulso}
                strokeWidth={Math.max(2.4, larg * 1.5)} strokeOpacity={0.95} strokeLinecap="round" />
        );
      })()}
    </g>
  );
};

export const Enxerto: React.FC<{
  c: Corpo; x: number; y: number; p?: number; cor?: string; soldado?: number; op?: number; glow?: string;
}> = ({ c, x, y, p = 1, cor = KIN.green, soldado = 0, op = 1, glow }) => {
  if (p <= 0.002) return null;
  const lado = x < 0 ? -1 : 1;
  const d = Math.max(9, 15 * c.esc);
  const h = Math.max(7, 11 * c.esc);
  const xs = x + lado * d * (1 - p);
  return (
    <g opacity={op} filter={glow}>
      <Tr d={`M ${(xs + lado * d).toFixed(1)} ${(y - h).toFixed(1)} L ${xs.toFixed(1)} ${y.toFixed(1)} L ${(xs + lado * d).toFixed(1)} ${(y + h).toFixed(1)}`}
          cor={cor} sw={Math.max(2.2, 2.6 * Math.sqrt(c.esc))} op={0.95} halo={3.0} />
      {soldado > 0.002 && (
        <line x1={x} y1={y} x2={x - lado * c.W * 0.34 * soldado} y2={y} stroke={TRONCO.cor}
              strokeWidth={Math.max(2.6, 4 * Math.sqrt(c.esc))} strokeOpacity={0.8 * soldado}
              strokeLinecap="round" />
      )}
    </g>
  );
};

export const Fruto: React.FC<{
  c: Corpo; x: number; y: number; p?: number; cor?: string; op?: number; glow?: string;
}> = ({ c, x, y, p = 1, cor = KIN.green, op = 1, glow }) => {
  if (p <= 0.002) return null;
  const r = Math.max(7, 10 * c.esc) * (0.5 + 0.5 * Math.min(1, p));
  return (
    <g opacity={op} filter={glow}>
      <circle cx={x} cy={y} r={r * 1.7} fill={cor} fillOpacity={0.14 * p} />
      <circle cx={x} cy={y} r={r} fill={cor} fillOpacity={0.5 * p}
              stroke={cor} strokeWidth={Math.max(2, 2.4 * Math.sqrt(c.esc))} strokeOpacity={0.95 * p} />
    </g>
  );
};

export const Copa: React.FC<{
  c: Corpo;

  p?: number;

  alcance: number;
  n?: number;
  incontavel?: boolean;

  densidade?: number;
  seed?: number;
  cor?: string;

  abertura?: number;
  op?: number;
  sw?: number;
}> = ({ c, p = 1, alcance, n = 3, incontavel = false, densidade = 46, seed = 7, cor = TRONCO.cor, abertura = 2.62, op = 1, sw }) => {
  if (p <= 0.002 || op <= 0.004) return null;
  const o = forquilha(c);
  const larg = sw ?? Math.max(2.2, RAMO.sw * Math.sqrt(c.esc));
  const galho = (i: number, tot: number, r: number, esp: number, alfa: number, key: string, sd: number) => {
    const pt = pontaDaCopa(c, i, { n: tot, alcance: r, seed: sd, abertura });
    const cx2 = o.x + (pt.x - o.x) * 0.42;
    const cy2 = o.y + (pt.y - o.y) * 0.24;
    return (
      <Tr key={key} d={`M ${o.x} ${o.y} Q ${cx2.toFixed(1)} ${cy2.toFixed(1)} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`}
          cor={cor} sw={esp} op={alfa} draw={p} halo={2.8} />
    );
  };
  return (
    <g opacity={op}>
      {incontavel &&
        Array.from({ length: densidade }, (_, i) => {

          const cxE = 0, cyE = o.y - alcance * 0.3;
          const ang = rnd(i, seed) * Math.PI * 2;
          const rad = Math.sqrt(rnd(i + 120, seed));
          const px = cxE + Math.cos(ang) * alcance * rad;
          const py = cyE + Math.sin(ang) * alcance * 0.52 * rad;
          const dir = ang + (rnd(i + 240, seed) - 0.5) * 1.1;
          const len = alcance * (0.14 + 0.2 * rnd(i + 360, seed));
          const qx = px + Math.cos(dir) * len, qy = py + Math.sin(dir) * len * 0.7;
          return (
            <Tr key={`f${i}`}
                d={`M ${px.toFixed(1)} ${py.toFixed(1)} Q ${((px + qx) / 2).toFixed(1)} ${((py + qy) / 2 - len * 0.22).toFixed(1)} ${qx.toFixed(1)} ${qy.toFixed(1)}`}
                cor={cor} sw={larg * 0.62} op={0.26 + 0.16 * rnd(i + 480, seed)} draw={p} halo={2.0} />
          );
        })}
      {Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) =>
        galho(i, Math.max(1, Math.round(n)), alcance, larg, 0.9, `g${i}`, seed),
      )}
    </g>
  );
};

export { Bacia as BaciaDeEstrelas, BACIA as PERFIL_BACIA, baciaParedeEsq, estrelaPath };

export const escalaBacia = (bocaPx: number) => bocaPx / BACIA.bocaW;

export const verificaArvoreDoRepo = (): string[] => {
  const e: string[] = [];
  const ids = Object.keys(POSES);
  if (ids.length !== 10) e.push(`POSES tem ${ids.length} casas, o contrato fecha em 10`);

  const esperado: Record<string, [number, number, number, number]> = {
    ZONA: [1745, 410, 110, 340], FULL: [960, 900, 260, 720], CALHA: [168, 980, 96, 450],
    BASE: [335, 860, 150, 200], ILHA: [380, 540, 120, 320], LATERAL: [1845, 280, 90, 250],
    COLUNA: [1255, 1000, 118, 700], ZONA_CHEIA: [236, 960, 140, 620], FAIXA: [710, 290, 900, 130],
    ESTREITA: [230, 940, 150, 560],
  };
  for (const [k, v] of Object.entries(esperado)) {
    const g = (POSES as Record<string, ArvoreGeo>)[k];
    if (!g) { e.push(`POSE_${k} sumiu da tabela`); continue; }
    if (g.cx !== v[0] || g.base !== v[1] || g.w !== v[2] || g.h !== v[3])
      e.push(`POSE_${k}: ${g.cx}/${g.base}/${g.w}/${g.h} ≠ ${v.join("/")}`);
    if (g.topo !== g.base - g.h) e.push(`POSE_${k}: topo ${g.topo} ≠ base−h`);
  }

  const razoes = ids.map((k) => {
    const g = (POSES as Record<string, ArvoreGeo>)[k]!;
    const c = corpo(g, k === "FAIXA");
    return anelY(c, 1) / c.L;
  });
  const r0 = razoes[0]!;
  if (razoes.some((r) => Math.abs(r - r0) > 1e-9))
    e.push(`anelY/L varia entre poses: ${razoes.map((r) => r.toFixed(4)).join(" ")}`);

  const cz = corpo(POSES.ZONA);
  if (Math.abs(cz.passo - TRONCO.anelPasso) > 1e-9) e.push(`passo da POSE_ZONA = ${cz.passo}, esperado ${TRONCO.anelPasso}`);
  const cf = corpo(POSES.FULL);
  if (Math.abs(cf.passo - TRONCO.anelPasso * (720 / 340)) > 1e-6) e.push(`passo da POSE_FULL = ${cf.passo}`);

  const cfx = corpo(POSES.FAIXA, true);
  if (cfx.L !== 900) e.push(`POSE_FAIXA deitada: L = ${cfx.L}, esperado 900`);
  if (!berco(POSES.FAIXA, true).includes("rotate(90)")) e.push("berco(FAIXA, true) sem rotação");

  const sws = ids.map((k) => swDaPose((POSES as Record<string, ArvoreGeo>)[k]!, k === "FAIXA"));
  if (sws.some((s) => s < 2.4 || s > 6.4)) e.push(`swDaPose fora de [2,4 · 6,4]: ${sws.join(" ")}`);
  if (swDaPose(POSES.FULL) <= swDaPose(POSES.CALHA)) e.push("traço da FULL não é mais grosso que o da CALHA");

  for (const [k, v] of Object.entries(ESTADO_ARVORE))
    if (v.grossura < 1) e.push(`estado ${k}: grossura ${v.grossura} < 1 — o corpo não encolhe`);

  const cc = corpo(POSES.ZONA);
  const pt = pontaDaCopa(cc, 1, { n: 3, alcance: 100, seed: 7 });
  const fk = forquilha(cc);
  const dist = Math.hypot(pt.x - fk.x, pt.y - fk.y);
  if (dist < 62 || dist > 100) e.push(`pontaDaCopa fora da faixa do alcance: ${dist.toFixed(1)} de 100`);

  const es = escalaBacia(110);
  if (Math.abs((BACIA.fundoW * es) / (BACIA.bocaW * es) - BACIA.razaoFundoBoca) > 1e-9)
    e.push("escalaBacia quebra razaoFundoBoca");

  return e;
};
