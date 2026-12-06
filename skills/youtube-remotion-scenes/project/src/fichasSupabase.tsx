import React from "react";
import { KIN } from "./fx";
import { Glifo } from "./glifosV2";
import { Tr } from "./kitEnxameLoja";
import { Celulas, LAJE, MORTO } from "./lajeVps";

export const FICHAS = {
  tam: 64, r: 8, sw: 2.6, cor: KIN.gold, corCiano: KIN.cyan, corMorto: MORTO, corPaper: KIN.paper,

  grade: { xs: [1560, 1660], ys: [430, 520], cilindro: { x: 1645, y: 340, tam: 56 } },

  linha: { xs: [460, 560, 660, 760], y: 882, cilindro: { x: 360, y: 880, tam: 48 }, bloco: { x: 900, y: 820, w: 110, h: 140 } },
  bloco: { w: 110, h: 140, aneis: 3, r: 6 },
  fita: { h: 20, celulas: 4, vaoW: 80, plugue: 28 },
  chave: { tam: 48, lacre: 14 },
  conteudo: ["pino", "chaveVazada", "chaveMestra", "fita"] as const,
  glifos: { pino: "pinolocal", chave: "chave", lacre: "lacre", cilindro: "cilindrobanco", plugue: "plugue", tomada: "tomada", pagina: "pagina", cunho: "carimbo", cursor: "cursor" },
} as const;

export type ConteudoFicha = "vazia" | "pino" | "chaveVazada" | "chaveMestra" | "fita" | "corrente" | "pilula";

export const gradeXY = (i: number) => ({ x: FICHAS.grade.xs[i % 2]!, y: FICHAS.grade.ys[Math.floor(i / 2) % 2]! });
export const linhaXY = (i: number) => ({ x: FICHAS.linha.xs[i % 4]!, y: FICHAS.linha.y });

export const ARROBA_D =
  "M15.5 12 a3.5 3.5 0 1 1 -7 0 a3.5 3.5 0 1 1 7 0 V13.6 a2 2 0 0 0 4 0 V12 A7.5 7.5 0 1 0 16.6 18.2";

const Conteudo: React.FC<{ tipo: ConteudoFicha; tam: number; cor: string }> = ({ tipo, tam, cor }) => {
  const g = tam * 0.56;
  switch (tipo) {
    case "vazia":
      return <path d="M9 9.5a3 3 0 1 1 4.2 2.7c-.8.4-1.2 1-1.2 1.8v.5M12 17.3v.2" transform={`translate(${-tam * 0.3} ${-tam * 0.3}) scale(${tam * 0.025})`}
                   fill="none" stroke={MORTO} strokeWidth={1.3} strokeLinecap="round" strokeDasharray="1.6 1.4" />;
    case "pino":
      return <Glifo nome={FICHAS.glifos.pino} cor={cor} tam={g} peso={1.8} />;
    case "chaveVazada":
      return <Glifo nome={FICHAS.glifos.chave} cor={cor} tam={g} peso={1.3} opacidade={0.7} />;
    case "chaveMestra":
      return (
        <g>
          <Glifo nome={FICHAS.glifos.chave} cor={cor} tam={g} peso={2.6} />
          <circle cx={g * 0.28} cy={-g * 0.28} r={FICHAS.chave.lacre * 0.42 * (tam / 64)} fill={KIN.red} opacity={0.9} />
        </g>
      );
    case "fita":
      return (
        <g>
          <rect x={-tam * 0.36} y={-tam * 0.1} width={tam * 0.6} height={tam * 0.2} rx={2} fill="none" stroke={cor} strokeWidth={1.6} />
          <Glifo nome={FICHAS.glifos.plugue} cor={KIN.cyan} tam={tam * 0.26} x={tam * 0.32} peso={2} />
        </g>
      );
    case "corrente":
      return (
        <g fill="none" stroke={cor} strokeWidth={1.8}>
          {[-2, -1, 0, 1, 2].map((i) => <ellipse key={i} cx={i * tam * 0.16} cy={0} rx={tam * 0.1} ry={tam * 0.065} />)}
        </g>
      );
    case "pilula":
      return <rect x={-tam * 0.3} y={-tam * 0.08} width={tam * 0.6} height={tam * 0.16} rx={tam * 0.08} fill="none" stroke={cor} strokeWidth={1.8} />;
  }
};

export const Ficha: React.FC<{
   x: number; y: number; tam?: number;
  conteudo?: ConteudoFicha;
  p?: number;  aceso?: number;  piscando?: number;
  cor?: string; op?: number; glow?: string;
}> = ({ x, y, tam = FICHAS.tam, conteudo = "vazia", p = 1, aceso = 0, piscando = 0, cor = FICHAS.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const r = FICHAS.r * (tam / FICHAS.tam);
  const vazia = conteudo === "vazia";
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${Math.min(1.12, p)})`} filter={aceso > 0.3 ? glow : undefined}>
      <rect x={-tam / 2} y={-tam / 2} width={tam} height={tam} rx={r} fill={cor} fillOpacity={0.06 + 0.16 * aceso}
            stroke={cor} strokeWidth={FICHAS.sw * (tam / FICHAS.tam)}
            strokeDasharray={piscando > 0.01 ? "6 5" : undefined}
            strokeOpacity={piscando > 0.01 ? 0.35 + 0.65 * piscando : vazia ? 0.85 : 1} />
      <Conteudo tipo={conteudo} tam={tam} cor={cor} />
    </g>
  );
};

export const BlocoDeNotas: React.FC<{
   x: number; y: number; w?: number; h?: number;
  marcas?: number; p?: number; fecha?: number; lacre?: number;  pisca?: number;
  cor?: string; op?: number; glow?: string;
}> = ({ x, y, w = FICHAS.bloco.w, h = FICHAS.bloco.h, marcas = 0, p = 1, fecha = 0, lacre = 0, pisca = 0, cor = FICHAS.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const r = FICHAS.bloco.r;
  const d = `M${x + r} ${y + 10} H${x + w - r} Q${x + w} ${y + 10} ${x + w} ${y + 10 + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + 10 + r} Q${x} ${y + 10} ${x + r} ${y + 10} Z`;
  const sx = 1 - 0.96 * fecha;
  return (
    <g opacity={op}>
      <g transform={`translate(${x} 0) scale(${sx} 1) translate(${-x} 0)`}>
        <rect x={x} y={y + 10} width={w} height={h - 10} rx={r} fill={KIN.bg} opacity={0.95} />
        <Tr d={d} cor={cor} sw={2.6} draw={p} halo={3} fill={0.06 + 0.2 * pisca} />
        {Array.from({ length: Math.floor(marcas) }, (_, i) => (
          <line key={i} x1={x + w * 0.2} y1={y + 36 + i * 22} x2={x + w * 0.8} y2={y + 36 + i * 22}
                stroke={cor} strokeWidth={2.4} strokeLinecap="round" opacity={0.85} />
        ))}
        {fecha > 0.5 && <rect x={x + 6} y={y + 16} width={w - 12} height={h - 22} rx={r} fill="#141922" opacity={fecha} />}
      </g>
      {Array.from({ length: FICHAS.bloco.aneis }, (_, i) => (
        <circle key={i} cx={x + w * (0.25 + i * 0.25)} cy={y + 10} r={6} fill="none" stroke={cor} strokeWidth={2.2} opacity={Math.min(1, p * 1.4)} />
      ))}
      {lacre > 0.01 && (
        <g transform={`translate(${x + w / 2} ${y + h * 0.55}) scale(${Math.min(1, lacre)})`}>
          <Glifo nome={FICHAS.glifos.lacre} cor={cor} tam={18} peso={2.2} filtro={glow} />
        </g>
      )}
    </g>
  );
};

export type EstadoVao = "vazio" | "piscando" | "chave" | "travada" | "verde" | "fechado";

export const Fita: React.FC<{
  x0: number; y: number; w: number; h?: number;
  p?: number; celulas?: number;
  vao?: { estado: EstadoVao; w?: number; fx?: number };
  plugue?: number; pulso?: number; pulsoInverso?: boolean;
  cor?: string; op?: number; glow?: string;
}> = ({ x0, y, w, h = FICHAS.fita.h, p = 1, celulas = FICHAS.fita.celulas, vao, plugue = 1, pulso = -1, pulsoInverso = false, cor = FICHAS.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const len = w * p;
  const vw = vao?.w ?? FICHAS.fita.vaoW * (h / FICHAS.fita.h);
  const vx = x0 + w * (vao?.fx ?? 0.5);
  const celW = h * 0.9, celH = h * 0.6, gap = h * 0.3;
  const corVao = vao?.estado === "travada" ? KIN.red : vao?.estado === "verde" ? KIN.green : cor;
  const bordaSolida = vao?.estado === "fechado" || vao?.estado === "verde" || vao?.estado === "chave";
  const pt = pulsoInverso ? 1 - pulso : pulso;
  return (
    <g opacity={op}>
      <rect x={x0} y={y - h / 2} width={len} height={h} rx={h * 0.25} fill={KIN.bg} opacity={0.95} />
      <rect x={x0} y={y - h / 2} width={len} height={h} rx={h * 0.25} fill="none" stroke={cor} strokeWidth={2.4} />
      {len > vx - x0 - celW * 2.5 && (
        <Celulas x={x0 + (vx - vw / 2 - x0) / 2} y={y} n={Math.ceil(celulas / 2)} w={celW} h={celH} gap={gap} cor={cor} op={0.9} />
      )}
      {len > vx - x0 + vw / 2 + celW && (
        <Celulas x={vx + vw / 2 + (x0 + len - vx - vw / 2) / 2 - h * 0.6} y={y} n={Math.floor(celulas / 2)} w={celW} h={celH} gap={gap} cor={cor} op={0.9} />
      )}
      {vao && len > vx - x0 && (
        <rect x={vx - vw / 2} y={y - h * 0.42} width={vw} height={h * 0.84} rx={3} fill={KIN.bg}
              stroke={corVao} strokeWidth={2} strokeDasharray={bordaSolida ? undefined : "5 4"}
              opacity={vao.estado === "piscando" ? 0.5 : 1} filter={vao.estado === "verde" ? glow : undefined} />
      )}
      {plugue > 0.01 && p > 0.98 && (
        <g transform={`translate(${x0 + w + FICHAS.fita.plugue * 0.45 * (h / FICHAS.fita.h)} ${y}) scale(${Math.min(1, plugue)})`}>
          <Glifo nome={FICHAS.glifos.plugue} cor={KIN.cyan} tam={FICHAS.fita.plugue * (h / FICHAS.fita.h)} peso={2} filtro={glow} />
        </g>
      )}
      {pulso >= 0 && pulso <= 1 && (
        <g>
          <line x1={x0 + Math.max(0, len * pt - h * 2.2)} y1={y} x2={x0 + len * pt} y2={y} stroke={KIN.cyan} strokeWidth={h * 0.5} strokeOpacity={0.3} strokeLinecap="round" />
          <circle cx={x0 + len * pt} cy={y} r={h * 0.38} fill={KIN.cyan} filter={glow} />
        </g>
      )}
    </g>
  );
};

export const ChaveDente: React.FC<{
  x: number; y: number; tam?: number; descida?: number; arroba?: number; travada?: boolean; recunhada?: boolean;
   tremor?: number;
  cor?: string; op?: number; glow?: string;
}> = ({ x, y, tam = FICHAS.chave.tam, descida = 0, arroba = 0, travada = false, recunhada = false, tremor = 0, cor = FICHAS.cor, op = 1, glow }) => {
  if (op <= 0.005) return null;
  const yy = y - tam * 0.9 + tam * 0.75 * descida;
  const corDente = travada ? KIN.red : recunhada ? KIN.green : cor;
  const z = 1 + 0.6 * arroba;
  return (
    <g opacity={op} transform={`translate(${x + tremor} ${yy})`}>
      <circle cx={-tam * 0.42} cy={0} r={tam * 0.17} fill="none" stroke={cor} strokeWidth={2.6} filter={glow} />
      <line x1={-tam * 0.25} y1={0} x2={tam * 0.42} y2={0} stroke={cor} strokeWidth={3.2} strokeLinecap="round" />
      {[-1, 0, 1].map((i) => {
        const dx = tam * 0.12 * i + tam * 0.12;
        return i === 0 ? (
          <g key={i} transform={`translate(${dx} ${tam * 0.06}) scale(${z})`}>
            <path d={ARROBA_D} transform={`translate(-6 -3) scale(0.5)`} fill="none" stroke={corDente} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" filter={travada || recunhada ? glow : undefined} />
          </g>
        ) : (
          <line key={i} x1={dx} y1={0} x2={dx} y2={tam * 0.18} stroke={cor} strokeWidth={3} strokeLinecap="round" />
        );
      })}
    </g>
  );
};

export const Cunho: React.FC<{ x: number; y: number; tam?: number; cor?: string; op?: number; glow?: string }> =
  ({ x, y, tam = 64, cor = FICHAS.cor, op = 1, glow }) =>
    op <= 0.005 ? null : <Glifo nome={FICHAS.glifos.cunho} cor={cor} tam={tam} x={x} y={y} peso={1.8} opacidade={op} filtro={glow} />;

export const verificaFichasSupabase = (): string[] => {
  const e: string[] = [];
  if (gradeXY(3).x !== 1660 || gradeXY(3).y !== 520) e.push(`gradeXY(3) = ${JSON.stringify(gradeXY(3))}`);
  if (linhaXY(3).x !== 760) e.push(`linhaXY(3).x = ${linhaXY(3).x}`);
  if (LAJE.celula.w <= 0) e.push("celula");
  return e;
};
