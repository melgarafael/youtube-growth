import React from "react";
import { interpolate, spring } from "remotion";
import { clamp, GlowDefs, KIN, SNAP, SUCK } from "./fx";
import { Glifo } from "./glifosV2";
import { celulaXY, Horario } from "./kitAgenda";

export type Ponto = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };

const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const MUNDO = { w: 1920, h: 1080 } as const;

export const PAINEL = { x: 210, y: 125, w: 1500, h: 830, r: 26 } as const;

export const TRACO = { fino: 2.2, medio: 3.2, grosso: 4.6 } as const;

export const NO = { w: 360, h: 112, r: 18, glifo: 56, fs: 32 } as const;

export const ALTURAS = { cima: 300, meio: 470, baixo: 640 } as const;
export type Altura = keyof typeof ALTURAS;
export const ALTURA_ORDEM: Altura[] = ["cima", "meio", "baixo"];

export const TRIO = {
  cima: { y: ALTURAS.cima, cor: KIN.cyan, glifo: "balao", glifo2: "" },
  meio: { y: ALTURAS.meio, cor: KIN.green, glifo: "etiquetapreco", glifo2: "" },
  baixo: { y: ALTURAS.baixo, cor: KIN.gold, glifo: "celular", glifo2: "chave" },
} as const;

export const COL = { lead: 280, roteador: 630, agente: 1000, fio: 1196, ponta: 1520 } as const;

export const LEAD = { x: COL.lead, y: 470, w: 132, h: 152 } as const;
export const ROTEADOR = { x: COL.roteador, y: 470, w: 190, h: 200 } as const;
export const HUMANO = { x: 1330, y: 172, w: 122, h: 140 } as const;
export const CASO = { x: 1330, y: 765, w: 280, h: 108 } as const;

export const RAMO_X = 1330;
export const bifurcaXY = (a: Altura): Ponto => ({ x: RAMO_X, y: ALTURAS[a] });

export const AGENDA = { x: 1440, y: 818, w: 46, h: 58, gap: 6, n: 5 } as const;

export const RAMO = { xDesce: COL.agente, yCorre: 847, xEntra: AGENDA.x } as const;

export const FIO = { x0: COL.fio, largura: 262 } as const;

export const noRect = (a: Altura): Rect => ({
  x: COL.agente - NO.w / 2,
  y: ALTURAS[a] - NO.h / 2,
  w: NO.w,
  h: NO.h,
});

export const ancora = (a: Altura, lado: "esq" | "dir" | "topo" | "base" | "centro"): Ponto => {
  const r = noRect(a);
  switch (lado) {
    case "esq": return { x: r.x, y: ALTURAS[a] };
    case "dir": return { x: r.x + r.w, y: ALTURAS[a] };
    case "topo": return { x: COL.agente, y: r.y };
    case "base": return { x: COL.agente, y: r.y + r.h };
    default: return { x: COL.agente, y: ALTURAS[a] };
  }
};

export const pontaXY = (a: Altura): Ponto => ({ x: COL.ponta, y: ALTURAS[a] });

export type Pose = { x: number; y: number; escala: number };

export const transf = (p: Pose) => `translate(${p.x} ${p.y}) scale(${p.escala})`;

export const encaixar = (fonte: Rect, alvo: Rect): Pose => {
  const escala = Math.min(alvo.w / fonte.w, alvo.h / fonte.h);
  return {
    x: alvo.x + (alvo.w - fonte.w * escala) / 2 - fonte.x * escala,
    y: alvo.y + (alvo.h - fonte.h * escala) / 2 - fonte.y * escala,
    escala,
  };
};

export const POSE_MUNDO: Pose = { x: 0, y: 0, escala: 1 };

export const ZONA_B403: Rect = { x: 1452, y: 40, w: 448, h: 560 };
export const RECORTE_TRIO: Rect = { x: 820, y: 200, w: 640, h: 560 };
export const POSE_TRIO_B403: Pose = encaixar(RECORTE_TRIO, ZONA_B403);

export const POSE_VIT_B402: Pose = { x: 1452, y: 40, escala: 1 };

export const POSE_VIT_B705: Pose = { x: 300, y: 138, escala: 1 };

export const MIN_SC = 0.95;
export const TRANS = 26;
const EASE_CAM = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export type Tomada = { at: number; cx: number; cy: number; sc: number; trans?: number };

export const POSES = {
  mesa: { cx: 960, cy: 470, sc: 1.0 },
  lead: { cx: 300, cy: 470, sc: 1.15 },
  roteador: { cx: 520, cy: 470, sc: 1.1 },
  leque: { cx: 800, cy: 470, sc: 1.0 },
  conversa: { cx: 1080, cy: 470, sc: 1.0 },
  humano: { cx: 1180, cy: 320, sc: 0.98 },
  caso: { cx: 1180, cy: 480, sc: 0.98 },
  agenda: { cx: 1560, cy: 520, sc: 1.0 },
  geral: { cx: 960, cy: 470, sc: MIN_SC },
} as const;

export const camera = (tomadas: Tomada[], frame: number): { cx: number; cy: number; sc: number } => {
  const s = [...tomadas].sort((a, b) => a.at - b.at);
  const p0 = s[0] ?? { at: 0, ...POSES.mesa };
  let cx = p0.cx, cy = p0.cy, sc = p0.sc;
  for (let i = 1; i < s.length; i++) {
    const k = s[i]!;
    const t = interpolate(frame, [k.at, k.at + (k.trans ?? TRANS)], [0, 1], { ...clamp, easing: EASE_CAM });
    cx += (k.cx - cx) * t;
    cy += (k.cy - cy) * t;
    sc += (k.sc - sc) * t;
  }
  return { cx, cy, sc: Math.max(sc, MIN_SC) };
};

export const camTransform = (c: { cx: number; cy: number; sc: number }) =>
  `translate(${PAINEL.x + PAINEL.w / 2 - c.cx * c.sc} ${PAINEL.y + PAINEL.h / 2 - c.cy * c.sc}) scale(${c.sc})`;

export const TrioDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <GlowDefs id={`tal-glow-${id}`} std={3.2} />
    <GlowDefs id={`tal-glowf-${id}`} std={7} />
    <clipPath id={`tal-mesa-${id}`}>
      <rect x={PAINEL.x} y={PAINEL.y} width={PAINEL.w} height={PAINEL.h} rx={PAINEL.r} />
    </clipPath>
  </defs>
);
export const glow = (id: string) => `url(#tal-glow-${id})`;
export const glowForte = (id: string) => `url(#tal-glowf-${id})`;
export const mesaClip = (id: string) => `url(#tal-mesa-${id})`;

export const Linha: React.FC<{
  x1: number; y1: number; x2: number; y2: number; cor: string; peso: number;
  op?: number; halo?: number;
}> = ({ x1, y1, x2, y2, cor, peso, op = 1, halo = 0.16 }) => {
  if (op <= 0.004) return null;
  return (
    <g opacity={op}>
      {halo > 0.004 && (
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={cor} strokeWidth={peso * 3.4}
              strokeLinecap="round" opacity={halo} />
      )}
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={cor} strokeWidth={peso} strokeLinecap="round" />
    </g>
  );
};

export const Chapa: React.FC<{
  x: number; y: number; w: number; h: number; p?: number; r?: number; borda?: boolean;
}> = ({ x, y, w, h, p = 1, r = 10, borda = true }) => {
  if (p <= 0.004) return null;
  const s = interpolate(p, [0, 1], [0.9, 1], { ...clamp, easing: SUCK });
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s}) translate(${-w / 2} ${-h / 2})`}>
      <rect width={w} height={h} rx={r} fill={KIN.bg} />
      {borda && <rect width={w} height={h} rx={r} fill="none" stroke="#28313F" strokeWidth={1.6} />}
    </g>
  );
};

export const Mesa: React.FC<{ p?: number; passo?: number; grade?: number }> = ({
  p = 1, passo = 96, grade = 1,
}) => {
  const s = interpolate(p, [0, 1], [0.955, 1], { ...clamp, easing: SUCK });
  const g = cl(grade * interpolate(p, [0.25, 1], [0, 1], clamp), 0, 1);
  const cols = Math.floor(PAINEL.w / passo);
  const rows = Math.floor(PAINEL.h / passo);
  return (
    <g transform={`translate(${PAINEL.x + PAINEL.w / 2} ${PAINEL.y + PAINEL.h / 2}) scale(${s}) translate(${-PAINEL.w / 2} ${-PAINEL.h / 2})`}>
      <rect width={PAINEL.w} height={PAINEL.h} rx={PAINEL.r} fill={KIN.bg} />
      <g opacity={0.5 * g} stroke={KIN.grid} strokeWidth={1}>
        {Array.from({ length: cols }, (_, i) => (
          <line key={`v${i}`} x1={(i + 1) * passo} y1={0} x2={(i + 1) * passo} y2={PAINEL.h} />
        ))}
        {Array.from({ length: rows }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={(i + 1) * passo} x2={PAINEL.w} y2={(i + 1) * passo} />
        ))}
      </g>
      <rect width={PAINEL.w} height={PAINEL.h} rx={PAINEL.r} fill="none" stroke="#28313F" strokeWidth={1.8} opacity={0.4 + 0.6 * g} />
    </g>
  );
};

const meiaCaixa = (x: number, y: number, w: number, h: number, r: number, lado: "esq" | "dir") =>
  lado === "esq"
    ? `M ${x + r} ${y} H ${x + w} V ${y + h} H ${x + r} A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`
    : `M ${x} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x} Z`;

export const NoAgente: React.FC<{
  altura: Altura; p?: number; aceso?: number; abertura?: number; giro2?: number;
  rotulo?: string[]; fonte?: string; peso?: number; filtro?: string;
}> = ({ altura, p = 1, aceso = 0, abertura = 0, giro2 = 0, rotulo = [], fonte, peso = TRACO.medio, filtro }) => {
  if (p <= 0.004) return null;
  const t = TRIO[altura];
  const r = noRect(altura);
  const s = interpolate(p, [0, 0.55, 1], [0.6, 1.08, 1], { ...clamp, easing: SNAP });
  const gap = abertura * 26;
  const meia = r.w / 2;
  const cor = t.cor;
  const temG2 = t.glifo2 !== "";
  const gx = r.x + 8 + NO.glifo / 2 + (temG2 ? 4 : 12);

  const tx = (temG2 ? gx + NO.glifo * 0.92 + NO.glifo * 0.46 : gx + NO.glifo / 2) + 16;
  return (
    <g opacity={cl(p * 1.6, 0, 1)}
       transform={`translate(${COL.agente} ${ALTURAS[altura]}) scale(${s}) translate(${-COL.agente} ${-ALTURAS[altura]})`}>
      {aceso > 0.01 && (
        <rect x={r.x - gap} y={r.y} width={r.w + gap * 2} height={r.h} rx={NO.r + 4}
              fill="none" stroke={cor} strokeWidth={peso * 4.2} opacity={0.16 * aceso} />
      )}
      {gap < 0.5 ? (
        <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={NO.r}
              fill={cor} fillOpacity={0.06 + 0.05 * aceso} stroke={cor} strokeWidth={peso}
              filter={filtro} />
      ) : (
        <g>
          <path d={meiaCaixa(r.x - gap, r.y, meia, r.h, NO.r, "esq")}
                fill={cor} fillOpacity={0.06 + 0.05 * aceso} stroke={cor} strokeWidth={peso}
                strokeLinejoin="round" filter={filtro} />
          <path d={meiaCaixa(r.x + meia + gap, r.y, meia, r.h, NO.r, "dir")}
                fill={cor} fillOpacity={0.06 + 0.05 * aceso} stroke={cor} strokeWidth={peso}
                strokeLinejoin="round" filter={filtro} />
          <path d={`M ${r.x + meia - gap} ${ALTURAS[altura]} H ${r.x + meia + gap}`}
                stroke={cor} strokeWidth={peso * 1.4} opacity={0.9} />
        </g>
      )}
      <Glifo nome={t.glifo} cor={cor} tam={NO.glifo} x={gx - gap} y={ALTURAS[altura]} peso={2} filtro={filtro} />
      {temG2 && (
        <g transform={`rotate(${giro2} ${gx + NO.glifo * 0.92 - gap} ${ALTURAS[altura]})`}>
          <Glifo nome={t.glifo2} cor={cor} tam={NO.glifo * 0.78} x={gx + NO.glifo * 0.92 - gap}
                 y={ALTURAS[altura]} peso={2.2} filtro={filtro} />
        </g>
      )}
      {rotulo.length > 0 && (
        <text x={tx - gap} y={ALTURAS[altura] - (rotulo.length - 1) * (NO.fs * 0.56)}
              fontFamily={fonte} fontWeight={800} fontSize={NO.fs} fill={cor}
              dominantBaseline="central" letterSpacing={0.2}>
          {rotulo.map((l, i) => (
            <tspan key={i} x={tx - gap} dy={i === 0 ? 0 : NO.fs * 1.12}>{l}</tspan>
          ))}
        </text>
      )}
    </g>
  );
};

export const Silhueta: React.FC<{
  x: number; y: number; w?: number; h?: number; p?: number; cor?: string; aceso?: number;

  rotuloEm?: "baixo" | "cima";
  rotulo?: string[]; fonte?: string; peso?: number; filtro?: string;
}> = ({ x, y, w = LEAD.w, h = LEAD.h, p = 1, cor = KIN.gold, aceso = 0, rotuloEm = "baixo", rotulo = [], fonte, peso = TRACO.medio, filtro }) => {
  if (p <= 0.004) return null;
  const s = interpolate(p, [0, 0.55, 1], [0.55, 1.1, 1], { ...clamp, easing: SNAP });
  return (
    <g opacity={cl(p * 1.6, 0, 1)} transform={`translate(${x} ${y}) scale(${s})`}>
      {aceso > 0.01 && (
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="none"
              stroke={cor} strokeWidth={peso * 4} opacity={0.15 * aceso} />
      )}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16}
            fill={cor} fillOpacity={0.06 + 0.05 * aceso} stroke={cor} strokeWidth={peso} filter={filtro} />
      <Glifo nome="silhueta" cor={cor} tam={h * 0.62} x={0} y={-h * 0.06} peso={2} filtro={filtro} />
      {rotulo.length > 0 && (
        <text x={0}
              y={rotuloEm === "cima"
                ? -h / 2 - NO.fs * (0.95 + (rotulo.length - 1) * 1.12)
                : h / 2 + NO.fs * 0.95}
              textAnchor="middle" fontFamily={fonte} fontWeight={800}
              fontSize={NO.fs} fill={cor} dominantBaseline="central">
          {rotulo.map((l, i) => (
            <tspan key={i} x={0} dy={i === 0 ? 0 : NO.fs * 1.12}>{l}</tspan>
          ))}
        </text>
      )}
    </g>
  );
};

export const Roteador: React.FC<{
  p?: number; leituras?: [number, number, number]; escolha?: number; pesagem?: number;
  rotulo?: string[]; fonte?: string; filtro?: string;
}> = ({ p = 1, leituras = [0, 0, 0], escolha = -1, pesagem = 0, rotulo = [], fonte, filtro }) => {
  if (p <= 0.004) return null;
  const { x, y, w, h } = ROTEADOR;
  const s = interpolate(p, [0, 0.55, 1], [0.5, 1.12, 1], { ...clamp, easing: SNAP });
  const hx = w / 2, hy = h / 2;
  const hexa = `${0},${-hy} ${hx},${-hy * 0.5} ${hx},${hy * 0.5} ${0},${hy} ${-hx},${hy * 0.5} ${-hx},${-hy * 0.5}`;
  const cores = [TRIO.cima.cor, TRIO.meio.cor, TRIO.baixo.cor];
  return (
    <g opacity={cl(p * 1.6, 0, 1)} transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon points={hexa} fill={KIN.cyan} fillOpacity={0.05} stroke={KIN.cyan}
               strokeWidth={TRACO.grosso} strokeLinejoin="round" filter={filtro} />
      <polygon points={hexa} fill="none" stroke={KIN.cyan} strokeWidth={TRACO.grosso * 3}
               opacity={0.1 + 0.12 * pesagem} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => {
        const a = cl(leituras[i] ?? 0, 0, 1);
        if (a <= 0.01) return null;
        const esc = escolha === i ? pesagem : 0;
        const by = (i - 1) * 44;
        const bw = 108 + esc * 22;
        const bh = 11 + esc * 12;
        return (
          <g key={i}>
            <rect x={-bw / 2} y={by - bh / 2} width={bw * a} height={bh} rx={bh / 2}
                  fill={esc > 0.02 ? cores[i] : KIN.cyan} opacity={0.35 + 0.65 * a} filter={filtro} />
            <rect x={-bw / 2} y={by - bh / 2} width={bw} height={bh} rx={bh / 2}
                  fill="none" stroke={KIN.cyan} strokeWidth={1.6} opacity={0.5 * a} />
          </g>
        );
      })}
      <circle cx={0} cy={0} r={5 + pesagem * 3} fill={KIN.cyan} opacity={0.5 + 0.5 * pesagem} filter={filtro} />
      {rotulo.length > 0 && (
        <text x={0} y={hy + NO.fs * 1.05} textAnchor="middle" fontFamily={fonte} fontWeight={800}
              fontSize={NO.fs} fill={KIN.cyan} dominantBaseline="central">
          {rotulo.map((l, i) => (
            <tspan key={i} x={0} dy={i === 0 ? 0 : NO.fs * 1.12}>{l}</tspan>
          ))}
        </text>
      )}
    </g>
  );
};

export const CardCaso: React.FC<{
  p?: number; pilha?: number; lacre?: number; cor?: string; rotulo?: string[]; fonte?: string; filtro?: string;
}> = ({ p = 1, pilha = 0, lacre = 0, cor = KIN.red, rotulo = [], fonte, filtro }) => {
  if (p <= 0.004) return null;
  const { x, y, w, h } = CASO;
  const s = interpolate(p, [0, 0.55, 1], [0.62, 1.08, 1], { ...clamp, easing: SNAP });
  return (
    <g opacity={cl(p * 1.6, 0, 1)} transform={`translate(${x} ${y}) scale(${s})`}>
      {[2, 1].map((k) => (
        <rect key={k} x={-w / 2 + k * 9 * pilha} y={-h / 2 - k * 9 * pilha} width={w} height={h} rx={12}
              fill={KIN.bg} stroke={cor} strokeWidth={TRACO.fino} opacity={0.42 * pilha} />
      ))}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12}
            fill={cor} fillOpacity={0.07} stroke={cor} strokeWidth={TRACO.medio} filter={filtro} />
      <g stroke={cor} strokeWidth={TRACO.fino} strokeLinecap="round" opacity={0.75}>
        <path d={`M ${-w / 2 + 26} ${rotulo.length > 0 ? 12 : -14} H ${w / 2 - 96}`} />
        <path d={`M ${-w / 2 + 26} ${rotulo.length > 0 ? 34 : 10} H ${w / 2 - 74}`} />
        {rotulo.length === 0 && <path d={`M ${-w / 2 + 26} ${34} H ${w / 2 - 118}`} />}
      </g>
      {lacre > 0.01 && (
        <g opacity={cl(lacre * 1.4, 0, 1)}>
          <Glifo nome="lacre" cor={cor} tam={54 * interpolate(lacre, [0, 0.55, 1], [1.5, 0.9, 1], clamp)}
                 x={w / 2 - 44} y={0} peso={2.4} filtro={filtro} />
        </g>
      )}
      {rotulo.length > 0 && (
        <text x={-w / 2 + 26} y={-h / 2 + NO.fs * 0.86} fontFamily={fonte} fontWeight={800}
              fontSize={NO.fs} fill={cor} dominantBaseline="central">
          {rotulo.map((l, i) => (
            <tspan key={i} x={-w / 2 + 26} dy={i === 0 ? 0 : NO.fs * 1.12}>{l}</tspan>
          ))}
        </text>
      )}
    </g>
  );
};

export const AgendaNaPonta: React.FC<{
  p?: number; tomada?: number; lacre?: number; rotulo?: string[]; fonte?: string; filtro?: string;
}> = ({ p = 1, tomada = -1, lacre = 0, rotulo = [], fonte, filtro }) => {
  if (p <= 0.004) return null;
  const geo = { x: AGENDA.x, y: AGENDA.y, eixo: "horizontal" as const, w: AGENDA.w, h: AGENDA.h, gap: AGENDA.gap };
  return (
    <g>
      {Array.from({ length: AGENDA.n }, (_, i) => {
        const local = cl(p * AGENDA.n - i, 0, 1);
        if (local <= 0) return null;
        const c = celulaXY(i, geo);
        return (
          <Horario key={i} x={c.x} y={c.y} w={c.w} h={c.h} t={local}
                   estado={i === tomada ? "tomado" : "livre"}
                   lacre={i === tomada ? lacre : 0} filtro={filtro} />
        );
      })}
      {rotulo.length > 0 && (
        <text x={AGENDA.x + AGENDA.n * (AGENDA.w + AGENDA.gap) - AGENDA.gap}
              y={AGENDA.y - NO.fs * 0.8} textAnchor="end" fontFamily={fonte} fontWeight={800}
              fontSize={NO.fs} fill={KIN.gold} dominantBaseline="central">
          {rotulo.map((l, i) => (
            <tspan key={i} x={AGENDA.x + AGENDA.n * (AGENDA.w + AGENDA.gap) - AGENDA.gap}
                   dy={i === 0 ? 0 : NO.fs * 1.12}>{l}</tspan>
          ))}
        </text>
      )}
    </g>
  );
};

export const Aresta: React.FC<{
  de: Ponto; para: Ponto; p?: number; cor?: string; peso?: number; morta?: number; filtro?: string;
}> = ({ de, para, p = 1, cor = "#3A4658", peso = TRACO.medio, morta = 0, filtro }) => {
  if (p <= 0.004) return null;
  const x2 = de.x + (para.x - de.x) * p;
  const y2 = de.y + (para.y - de.y) * p;
  const c = morta > 0.01 ? "#39414C" : cor;

  void filtro;
  return (
    <g opacity={morta > 0.01 ? 1 - 0.42 * morta : 1}>
      <Linha x1={de.x} y1={de.y} x2={x2} y2={y2} cor={c} peso={peso}
             halo={0.16 * (1 - morta)} />
    </g>
  );
};

export const Bolha: React.FC<{
  de: Ponto; para: Ponto; t: number; cor: string; r?: number; rastro?: number; filtro?: string;
}> = ({ de, para, t, cor, r = 13, rastro = 1, filtro }) => {
  if (t <= 0 || t >= 1) return null;
  const em = (u: number) => ({ x: de.x + (para.x - de.x) * u, y: de.y + (para.y - de.y) * u });
  const v = Math.abs(4 * t * (1 - t));
  return (
    <g>
      {[3, 2, 1].map((k) => {
        const g = em(Math.max(0, t - k * 0.035 * rastro * (0.4 + v)));
        return <circle key={k} cx={g.x} cy={g.y} r={r * (1 - k * 0.17)} fill={cor} opacity={0.1 * (4 - k) * rastro} />;
      })}
      <circle cx={em(t).x} cy={em(t).y} r={r} fill={cor} filter={filtro} />
    </g>
  );
};

export const FioConversa: React.FC<{
  altura: Altura; p?: number; bate?: number; n?: number; cor?: string; largura?: number; filtro?: string;
}> = ({ altura, p = 1, bate = 0, n = 5, cor, largura = FIO.largura, filtro }) => {
  if (p <= 0.004) return null;
  const y = ALTURAS[altura];
  const c = cor ?? TRIO[altura].cor;
  const passo = largura / n;
  return (
    <g>
      <line x1={FIO.x0} y1={y} x2={FIO.x0 + largura * cl(p * 1.15, 0, 1)} y2={y}
            stroke={c} strokeWidth={TRACO.fino} opacity={0.42} strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        const local = cl(p * (n + 1.2) - i, 0, 1);
        if (local <= 0) return null;
        const ida = i % 2 === 0;
        const bw = passo * 0.78;
        const bh = 26;
        const bx = FIO.x0 + i * passo + (passo - bw) / 2;
        const osc = Math.sin(bate * Math.PI * 2 + i * 1.2) * 2.4 * bate;
        const by = y + (ida ? -bh - 7 : 7) + osc;
        const s = interpolate(local, [0, 0.6, 1], [0.55, 1.08, 1], { ...clamp, easing: SNAP });
        return (
          <g key={i} opacity={local}
             transform={`translate(${bx + bw / 2} ${by + bh / 2}) scale(${s}) translate(${-bw / 2} ${-bh / 2})`}>
            <rect width={bw} height={bh} rx={bh / 2}
                  fill={ida ? c : "none"} fillOpacity={ida ? 0.26 : 0}
                  stroke={ida ? c : KIN.ink} strokeWidth={TRACO.fino} filter={filtro} />
          </g>
        );
      })}
    </g>
  );
};

export const RamoAgenda: React.FC<{
  p?: number; dono?: number; pulso?: number; peso?: number; filtro?: string;
}> = ({ p = 1, dono = 0, pulso = -1, peso = TRACO.medio, filtro }) => {
  if (p <= 0.004) return null;
  const raiz = ancora("baixo", "base");
  const d = `M ${raiz.x} ${raiz.y} V ${RAMO.yCorre} H ${RAMO.xEntra}`;
  const pt = ramoPonto(cl(pulso, 0, 1));
  return (
    <g>
      <path d={d} pathLength={1} fill="none" stroke={KIN.grid} strokeWidth={peso}
            strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {dono > 0.004 && (
        <>
          <path d={d} pathLength={1} fill="none" stroke={KIN.gold} strokeWidth={peso * 3}
                strokeLinecap="round" strokeLinejoin="round" opacity={0.13}
                strokeDasharray="1 1" strokeDashoffset={1 - Math.min(p, dono)} />
          <path d={d} pathLength={1} fill="none" stroke={KIN.gold} strokeWidth={peso}
                strokeLinecap="round" strokeLinejoin="round" filter={filtro}
                strokeDasharray="1 1" strokeDashoffset={1 - Math.min(p, dono)} />
        </>
      )}
      {pulso > 0 && pulso < 1 && (
        <circle cx={pt.x} cy={pt.y} r={11} fill={KIN.gold} filter={filtro} />
      )}
    </g>
  );
};

export const ramoPonto = (t: number): Ponto => {
  const raiz = ancora("baixo", "base");
  const l1 = RAMO.yCorre - raiz.y;
  const l2 = RAMO.xEntra - RAMO.xDesce;
  const tot = l1 + l2;
  const d = cl(t, 0, 1) * tot;
  return d <= l1
    ? { x: raiz.x, y: raiz.y + d }
    : { x: RAMO.xDesce + (d - l1), y: RAMO.yCorre };
};

export const FICHA = { w: 104, h: 104, r: 13 } as const;
export const Ficha: React.FC<{
  de: Ponto; x: number; y: number; p?: number; balanco?: number; cor?: string;
  peso?: number; filtro?: string; children?: React.ReactNode;
}> = ({ de, x, y, p = 1, balanco = 0, cor = KIN.cyan, peso = TRACO.fino, filtro, children }) => {
  if (p <= 0.004) return null;
  const yq = de.y + (y - de.y) * interpolate(p, [0, 1], [0, 1], { ...clamp, easing: SUCK });
  const topo = yq - FICHA.h / 2;
  return (
    <g opacity={cl(p * 2.2, 0, 1)} transform={`rotate(${balanco} ${de.x} ${de.y})`}>
      <line x1={de.x} y1={de.y} x2={x} y2={topo} stroke={cor} strokeWidth={peso} opacity={0.55} />
      <g transform={`translate(${x} ${yq})`}>
        <rect x={-FICHA.w / 2} y={-FICHA.h / 2} width={FICHA.w} height={FICHA.h} rx={FICHA.r}
              fill={cor} fillOpacity={0.06} stroke={cor} strokeWidth={peso * 1.4} filter={filtro} />
        {children}
      </g>
    </g>
  );
};

export type LayoutVitrine = "vitrine" | "prateleira";

export type VitrineGeo = {
  w: number; h: number;
  moldura: Rect | null;
  toldo: Rect | null;
  prateleiras: { y: number; x0: number; x1: number }[];
  calcada: number | null;
  linhas: number;
};

export const vitrineGeo = (layout: LayoutVitrine): VitrineGeo =>
  layout === "vitrine"
    ? {
        w: 448, h: 480,
        moldura: { x: 24, y: 84, w: 400, h: 300 },
        toldo: { x: 8, y: 40, w: 432, h: 46 },
        prateleiras: [
          { y: 226, x0: 24, x1: 424 },
          { y: 366, x0: 130, x1: 424 },
        ],
        calcada: 400,
        linhas: 2,
      }
    : {
        w: 1390, h: 118,
        moldura: null,
        toldo: null,
        prateleiras: [{ y: 96, x0: 20, x1: 1370 }],
        calcada: null,
        linhas: 1,
      };

export const slotVitrine = (i: number, n: number, layout: LayoutVitrine): { x: number; y: number; tam: number } => {
  const g = vitrineGeo(layout);
  if (layout === "prateleira") {
    const p0 = g.prateleiras[0]!;
    const larg = (p0.x1 - p0.x0) / n;
    return { x: p0.x0 + (i + 0.5) * larg, y: p0.y - 40, tam: 72 };
  }
  const cima = Math.min(n, 4);
  const p0 = g.prateleiras[0]!, p1 = g.prateleiras[1]!;
  if (i < cima) {
    const larg = (p0.x1 - p0.x0) / cima;
    return { x: p0.x0 + (i + 0.5) * larg, y: p0.y - 42, tam: 72 };
  }
  const k = i - cima, m = Math.max(1, n - cima);
  const larg = (p1.x1 - p1.x0) / m;
  return { x: p1.x0 + (k + 0.5) * larg, y: p1.y - 52, tam: 92 };
};

export const Vitrine: React.FC<{
  layout: LayoutVitrine; p?: number; fecha?: number; pulso?: number; brilhoVidro?: number;
  cor?: string; peso?: number; filtro?: string;
}> = ({ layout, p = 1, fecha = 1, pulso = 0, brilhoVidro = 0, cor = KIN.gold, peso = TRACO.medio, filtro }) => {
  if (p <= 0.004) return null;
  const g = vitrineGeo(layout);
  const m = g.moldura;
  const s = interpolate(fecha, [0, 1], [0.965, 1], { ...clamp, easing: SNAP });
  const cxm = m ? m.x + m.w / 2 : g.w / 2;
  const cym = m ? m.y + m.h / 2 : g.h / 2;
  return (
    <g transform={`translate(${cxm} ${cym}) scale(${s}) translate(${-cxm} ${-cym})`}>
      {pulso > 0.01 &&
        (m ? (
          <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={8} fill={cor}
                fillOpacity={0.1 * pulso} stroke={cor} strokeWidth={peso * 4} opacity={0.2 * pulso} />
        ) : (

          <rect x={4} y={6} width={g.w - 8} height={g.h - 12} rx={10} fill={cor}
                fillOpacity={0.09 * pulso} stroke={cor} strokeWidth={peso * 2.6}
                opacity={0.24 * pulso} />
        ))}
      {m && (
        <rect x={m.x} y={m.y} width={m.w} height={m.h * cl(p * 1.15, 0, 1)} rx={8}
              fill={cor} fillOpacity={0.045} stroke={cor} strokeWidth={peso} filter={filtro} />
      )}
      {g.prateleiras.map((pr, i) => {

        const local = m ? cl((p * (m.h + 60) - (pr.y - m.y)) / 60, 0, 1) : cl(p * 1.15, 0, 1);
        if (local <= 0) return null;
        return (
          <g key={i}>
            <Linha x1={pr.x0} y1={pr.y} x2={pr.x0 + (pr.x1 - pr.x0) * local} y2={pr.y}
                   cor={cor} peso={peso * (m ? 1.4 : 1.8)} halo={0.2} />
            {!m && (
              <>
                <Linha x1={pr.x0} y1={pr.y} x2={pr.x0} y2={pr.y - 18} cor={cor}
                       peso={peso * 1.8} op={local} halo={0.2} />
                <Linha x1={pr.x1} y1={pr.y} x2={pr.x1} y2={pr.y - 18} cor={cor}
                       peso={peso * 1.8} op={local} halo={0.2} />
              </>
            )}
          </g>
        );
      })}
      {m && brilhoVidro > 0.01 && brilhoVidro < 1 && (
        <g opacity={Math.sin(brilhoVidro * Math.PI) * 0.5}>
          <line x1={m.x + m.w * brilhoVidro - 60} y1={m.y + m.h} x2={m.x + m.w * brilhoVidro + 40}
                y2={m.y} stroke={KIN.paper} strokeWidth={16} opacity={0.4} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

export const Toldo: React.FC<{
  layout: LayoutVitrine; p?: number; cor?: string; peso?: number; abas?: number; filtro?: string;
}> = ({ layout, p = 1, cor = KIN.gold, peso = TRACO.medio, abas = 7, filtro }) => {
  const g = vitrineGeo(layout);
  const t = g.toldo;
  if (!t || p <= 0.004) return null;
  const desce = interpolate(p, [0, 0.62, 0.86, 1], [-t.h - 18, 6, -3, 0], { ...clamp, easing: SNAP });
  const w = t.w / abas;
  return (
    <g transform={`translate(0 ${desce})`} opacity={cl(p * 3, 0, 1)}>
      <path d={`M ${t.x} ${t.y + t.h} L ${t.x + 14} ${t.y} H ${t.x + t.w - 14} L ${t.x + t.w} ${t.y + t.h} Z`}
            fill={cor} fillOpacity={0.07} stroke={cor} strokeWidth={peso} strokeLinejoin="round" filter={filtro} />
      {Array.from({ length: abas - 1 }, (_, i) => (
        <line key={i} x1={t.x + 14 + (i + 1) * ((t.w - 28) / abas)} y1={t.y}
              x2={t.x + (i + 1) * w} y2={t.y + t.h} stroke={cor} strokeWidth={peso * 0.6} opacity={0.55} />
      ))}
    </g>
  );
};

export const Produto: React.FC<{
  glifo: string; slot: { x: number; y: number; tam: number }; p?: number; solido?: number;
  cor?: string; queda?: number; filtro?: string;
}> = ({ glifo, slot, p = 1, solido = 0, cor = KIN.gold, queda = 64, filtro }) => {
  if (p <= 0.004) return null;
  const u = interpolate(p, [0, 0.62, 0.84, 1], [0, 1.045, 0.985, 1], { ...clamp, easing: SNAP });
  const dy = (1 - cl(p / 0.62, 0, 1)) * -queda;
  const v = cl(1 - p / 0.62, 0, 1);
  const esticao = 1 + v * 0.34;
  return (
    <g opacity={cl(p * 3.2, 0, 1)}
       transform={`translate(${slot.x} ${slot.y + dy}) scale(${u} ${u * esticao}) translate(${-slot.x} ${-slot.y})`}>
      {solido > 0.02 && (
        <circle cx={slot.x} cy={slot.y} r={slot.tam * 0.36} fill={cor} opacity={0.07 * solido} />
      )}
      <Glifo nome={glifo} cor={cor} tam={slot.tam} x={slot.x} y={slot.y}
             peso={1.8 + solido * 0.7} filtro={filtro} />
    </g>
  );
};

export const recuoFachada = (p: number) => {
  const k = 1 - 0.28 * cl(p, 0, 1);
  return `translate(24 400) scale(${k}) translate(-24 -400)`;
};

export const Porta: React.FC<{
  layout: LayoutVitrine; p?: number; cor?: string; peso?: number; filtro?: string;
}> = ({ layout, p = 1, cor = KIN.gold, peso = TRACO.medio, filtro }) => {
  const g = vitrineGeo(layout);
  if (!g.moldura || !g.calcada || p <= 0.004) return null;
  const x = g.moldura.x + 22, w = 74, base = g.calcada, h = 96;
  const alt = h * cl(p * 1.4, 0, 1);
  return (
    <g opacity={cl(p * 1.8, 0, 1)}>
      <path d={`M ${x} ${base} V ${base - alt} H ${x + w} V ${base}`} fill={cor} fillOpacity={0.05}
            stroke={cor} strokeWidth={peso} strokeLinejoin="round" filter={filtro} />
      {p > 0.6 && <circle cx={x + w - 14} cy={base - h / 2} r={3.6} fill={cor} />}
    </g>
  );
};

export const Quadra: React.FC<{
  layout: LayoutVitrine; p?: number; segunda?: number; cor?: string; peso?: number; filtro?: string;
}> = ({ layout, p = 1, segunda = 0, cor = KIN.gold, peso = TRACO.medio, filtro }) => {
  void filtro;
  const g = vitrineGeo(layout);
  if (!g.calcada || p <= 0.004) return null;
  const cal = g.calcada;
  const seg = { x: 330, y: 110, w: 104 };
  const sh = (cal - seg.y) * cl(segunda, 0, 1);
  return (
    <g>
      {segunda > 0.01 && (
        <g opacity={cl(segunda * 1.6, 0, 1)}>
          <rect x={seg.x} y={cal - sh} width={seg.w} height={sh} fill={cor} fillOpacity={0.03}
                stroke={cor} strokeWidth={TRACO.fino} opacity={0.66} />
          {sh > 90 && (
            <g fill="none" stroke={cor} strokeWidth={TRACO.fino} opacity={0.42}>
              {[0, 1, 2].map((r) =>
                [0, 1].map((c) => (
                  <rect key={`${r}${c}`} x={seg.x + 20 + c * 38} y={cal - sh + 26 + r * 46}
                        width={26} height={30} rx={2} />
                )),
              )}
            </g>
          )}
        </g>
      )}
      <Linha x1={4} y1={cal} x2={4 + (g.w - 8) * cl(p * 1.15, 0, 1)} y2={cal}
             cor={cor} peso={peso * 1.4} op={0.9} halo={0.18} />
    </g>
  );
};

export const queda = (frame: number, fps: number, f0: number) =>
  spring({ frame: frame - f0, fps, config: { damping: 13, mass: 0.62, stiffness: 190 } });
