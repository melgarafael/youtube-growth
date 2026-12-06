import React from "react";
import { interpolate } from "remotion";
import { clamp, GlowDefs, KIN } from "./fx";
import { Glifo } from "./glifosV2";
import { MORTO, SANS } from "./kitB3";
import { ScrimBox } from "./scrimBox";

export { usePoseSuccao } from "./kitEnxameLoja";

export type Ponto = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };

export const CANVAS = { w: 620, h: 700 };
export const CENTRO: Ponto = { x: 310, y: 350 };

export const APAGADO = "#5A6470";
export { MORTO };

export const ESPINHA = { x: 170, y0: 130, y1: 593, cor: KIN.grid, w: 1.5 };

export const ROTEADOR = { cx: 170, cy: 130, r: 40, traco: 3.2 };

export const TILE = { tam: 96, r: 14, glifo: 52, pip: 8, traco: 3 };

export const AGENTES = ["comercial", "onboarding", "suporte", "recepcao"] as const;
export type Agente = (typeof AGENTES)[number];

export const AGENTE: Record<Agente, { glifo: string; cor: string }> = {
  comercial: { glifo: "etiquetapreco", cor: KIN.gold },
  onboarding: { glifo: "campoform", cor: KIN.cyan },
  suporte: { glifo: "fonedeouvido", cor: KIN.green },
  recepcao: { glifo: "sino", cor: KIN.paper },
};
export const PITCH = 130;

export const TILE_XY: Record<Agente, Ponto> = {
  comercial: { x: 170, y: 284 },
  onboarding: { x: 170, y: 414 },
  suporte: { x: 170, y: 544 },
  recepcao: { x: 378, y: 130 },
};

export const SAIDA_ANGULO: Record<Agente, number> = { comercial: 96, onboarding: 118, suporte: 140, recepcao: 0 };

const rad = (d: number) => (d * Math.PI) / 180;
const cub = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

export const saidaBezier = (a: Agente): [Ponto, Ponto, Ponto, Ponto] => {
  const th = rad(SAIDA_ANGULO[a]);
  const e = { x: ROTEADOR.cx + ROTEADOR.r * Math.cos(th), y: ROTEADOR.cy + ROTEADOR.r * Math.sin(th) };
  const alvo = TILE_XY[a];
  const h = TILE.tam / 2;
  if (a === "recepcao") {
    const f = { x: alvo.x - h, y: alvo.y };
    return [e, { x: e.x + 40, y: e.y }, { x: f.x - 40, y: f.y }, f];
  }
  if (a === "comercial") {
    const f = { x: alvo.x, y: alvo.y - h };
    return [e, { x: e.x - 4, y: e.y + 30 }, { x: f.x, y: f.y - 30 }, f];
  }
  const i = a === "onboarding" ? 1 : 2;
  const f = { x: alvo.x - h, y: alvo.y };
  return [e, { x: e.x - 60 * i, y: e.y + 80 }, { x: f.x - 50 * i, y: f.y - 40 }, f];
};
export const saidaPath = (a: Agente): string => {
  const [p0, p1, p2, p3] = saidaBezier(a);
  return `M${p0.x} ${p0.y} C${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`;
};

export const pontoNaSaida = (a: Agente, t: number): Ponto => {
  const [p0, p1, p2, p3] = saidaBezier(a);
  return { x: cub(p0.x, p1.x, p2.x, p3.x, t), y: cub(p0.y, p1.y, p2.y, p3.y, t) };
};

export const RAMO = { x0: 218, x1: 560, chipX: [250, 312, 374, 436, 498] as const, tam: 48 };
export const chipXY = (a: Agente, k: number): Ponto => ({ x: RAMO.chipX[k] ?? RAMO.x1, y: TILE_XY[a].y });

export const PILULA = { w: 72, h: 32, r: 16, cy: 656, cx0: 40, pitch: 92, n: 6 };
export const pilulaXY = (i: number): Ponto => ({ x: PILULA.cx0 + i * PILULA.pitch, y: PILULA.cy });

export const vestigioXY = (i: number): Ponto => ({ x: pilulaXY(i).x, y: 612 });

export const LEAD_XY = { coluna: { x: 60, y: 610 } as Ponto, full: { x: -124, y: 372 } as Ponto };

export const MINI = { no: 40, roteador: 40, dx: 85, dy: 70 };
export const lequeMini = (cx: number, cy: number, n = 4, dx = MINI.dx, dy = MINI.dy): Ponto[] =>
  Array.from({ length: n }, (_, i) => ({ x: cx + (i - (n - 1) / 2) * dx, y: cy + dy }));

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

export const ZONA_COLUNA: Rect = { x: 0, y: 40, w: 640, h: 700 };
export const POSE_COLUNA: Pose = { x: 0, y: 40, escala: 1 };

export const POSE_FULL: Pose = { x: 480, y: 20, escala: 1.45 };

export const ZONA_CANVAS: Rect = { x: 300, y: 480, w: 470, h: 480 };
export const RECORTE_CANVAS: Rect = { x: 10, y: 80, w: 590, h: 520 };
export const POSE_CANVAS: Pose = encaixar(RECORTE_CANVAS, ZONA_CANVAS);

export const ROTULO_FS = { coluna: 28, full: 28, canvas: 36 } as const;

export type Tomada = { at: number; cx: number; cy: number; sc: number; trans?: number; easing?: (t: number) => number };
const CALMA = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const CAM_PARADA = { cx: CENTRO.x, cy: CENTRO.y, sc: 1 } as const;

export const camera = (tomadas: Tomada[], frame: number): { cx: number; cy: number; sc: number } => {
  const s = [...tomadas].sort((a, b) => a.at - b.at);
  const p0 = s[0] ?? { at: 0, ...CAM_PARADA };
  let cx = p0.cx, cy = p0.cy, sc = p0.sc;
  for (let i = 1; i < s.length; i++) {
    const k = s[i]!;
    const t = interpolate(frame, [k.at, k.at + (k.trans ?? 16)], [0, 1], { ...clamp, easing: k.easing ?? CALMA });
    cx += (k.cx - cx) * t;
    cy += (k.cy - cy) * t;
    sc += (k.sc - sc) * t;
  }
  return { cx, cy, sc };
};

export const camLocal = (c: { cx: number; cy: number; sc: number }) =>
  `translate(${CENTRO.x - c.cx * c.sc} ${CENTRO.y - c.cy * c.sc}) scale(${c.sc})`;

export const janelaVisivel = (c: { cx: number; cy: number; sc: number }): Rect => ({
  x: c.cx - CANVAS.w / 2 / c.sc, y: c.cy - CANVAS.h / 2 / c.sc, w: CANVAS.w / c.sc, h: CANVAS.h / c.sc,
});

export type EstadoPeca = "apagado" | "slot" | "nascendo" | "vivo" | "ativo";

export type Fase =
  | "nasce" | "roteia" | "jornada" | "recepcao"
  | "sistemaFicou" | "ramoAna" | "ramoLara" | "suporte24h" | "contingencia" | "seisFollowups"
  | "fu2PropostaSemResposta" | "fu3SumiuNaQualificacao" | "fu4fu5CallAgendadaNoShow" | "fu6OnboardingTravado" | "todoRespira";
export const FASES: Record<Fase, { cena: string; pose: "canvas" | "full" | "coluna"; camera: string; muda: string }> = {
  nasce: { cena: "b6-04", pose: "canvas", camera: "parada", muda: "3 tiles nascem na palavra (rótulos à direita) · roteador nasce com impacto · agulha varre · trava no onboarding · pulso desce" },
  roteia: { cena: "b6-05", pose: "full", camera: "parada", muda: "tudo apagado · bolha do lead entra no anel · agulha varre · trava no comercial · saída vira sólida · tile comercial ATIVO · bolha de resposta" },
  jornada: { cena: "b6-06", pose: "coluna", camera: "zoom 1,6 tile comercial → pan onboarding → pan suporte → zoom-out", muda: "ramos de chips por tile (peneira/gradedias/pulso/documento/lacre · balao-fala/planilha/3 pontos · desconhecido→✓/loop) · lead no rodapé · tile suporte encaixa no ombro" },
  recepcao: { cena: "b6-07", pose: "canvas", camera: "parada", muda: "tile recepção nasce à direita do anel (rótulo) · saída lateral · agulha NÃO trava (duvida) · bolha escorrega pela lateral · recepção ATIVA · 2 pulsos" },
  sistemaFicou: { cena: "b10-01", pose: "full", camera: "parada", muda: "espinha draw-on · roteador pop + volta da agulha + impacto · 4 SLOTS · slot 1 vira tile Ana (rótulo 'Ana' + sufixo transitório) · começo do ramo" },
  ramoAna: { cena: "b10-02", pose: "coluna", camera: "zoom 1,4 em (300,284)", muda: "ramo Ana: gradedias+lacre+mira · painel(▶, 3 barras) · documento+moeda · lacre verde carimba (contrato)" },
  ramoLara: { cena: "b10-03", pose: "coluna", camera: "pan → (300,414)", muda: "slot 2 vira Lara (rótulo) · contrato desce a espinha e encaixa no chip 1 · gradedias lacrada + plugue → whatsapp + cabo crava na espinha · planilha · mini-grafo de 3 nós" },
  suporte24h: { cena: "b10-04", pose: "coluna", camera: "pan → (300,544)", muda: "slot 3 vira suporte (rótulo transitório) · contrato no chip 1 · tile ATIVO respirando · silhueta no chip 5 · 3 desconhecido→✓ · FaixaHorizonte roda · pílula whatsapp doca na silhueta" },
  contingencia: { cena: "b10-05", pose: "coluna", camera: "pan ↑ anel+slot lateral (1,4) → zoom-out lento", muda: "3 bolhas em fila · agulha não trava + duvida · ricocheteia · slot 4 vira recepção (rótulo) · lateral sólida · peneira + planilha · bolha volta · agulha trava no comercial · despacho das 3" },
  seisFollowups: { cena: "b10-06", pose: "full", camera: "parada", muda: "6 pílulas nascem (impacto) · ripple 1→6 · pílula 1 ACESA · bolha do lead esfria (vestígio 0) · 3 pulsos em cadência crescente reaquecem" },
  fu2PropostaSemResposta: { cena: "b10-07", pose: "coluna", camera: "zoom 1,5 na pílula 2 (132,656)", muda: "pílula 2 acesa · documento sobe até bolha (vestígio 1) · 3 pontinhos apagam '—' · bolha esfria · 1 pulso" },
  fu3SumiuNaQualificacao: { cena: "b10-08", pose: "coluna", camera: "pan → pílula 3 (224)", muda: "pílula 3 · bolha FANTASMA (vestígio 2) · fila de 3 desconhecido (2 ✓, 1 '—') · nucleo ciano · ficha 56×72 com '?' · 1 pulso" },
  fu4fu5CallAgendadaNoShow: { cena: "b10-09", pose: "coluna", camera: "pan → pílula 4 (316) · pan → pílula 5 (408)", muda: "célula de agenda + avatar · ✓ ida-e-volta · sino · PipLink + rótulo 'Google Meet' · PipRelogio passa da hora · avatar cinza fora · lente · risco vermelho + 'no show'" },
  fu6OnboardingTravado: { cena: "b10-10", pose: "coluna", camera: "pan ↑ tile Lara (1,5)", muda: "pílula 6 · barra vermelha no ramo · chip contrato ✓ · cabo descrava (whatsapp vermelho) · planilha drena · PipRelogio pisca · 2 pulsos" },
  todoRespira: { cena: "b10-11", pose: "coluna", camera: "zoom-out → CAM_PARADA (20f)", muda: "tudo de pé com vestígios · cascata anel→recepção→tiles→pílulas · anel dourado r0→520 · respiração · 2ª cascata · fade com scrim" },
};

export const TimeDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <GlowDefs id={`ta-glow-${id}`} std={3.2} />
    <GlowDefs id={`ta-glowf-${id}`} std={7} />
  </defs>
);
export const glow = (id: string) => `url(#ta-glow-${id})`;
export const glowForte = (id: string) => `url(#ta-glowf-${id})`;

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const nasce = (p: number) => ({ sc: 0.6 + 0.4 * Math.min(p, 1.35), op: c01(p * 1.6) });

export const Rotulo: React.FC<{
  x: number; y: number; linhas: string[]; fs?: number; peso?: 600 | 800; cor?: string; op?: number;
  anchor?: "start" | "middle" | "end"; baseline?: "hanging" | "central" | "auto";
  sufixo?: string; sufixoOp?: number;
}> = ({ x, y, linhas, fs = 28, peso = 800, cor = KIN.gold, op = 1, anchor = "start", baseline = "hanging", sufixo, sufixoOp = 1 }) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={fs} fontWeight={peso} fill={cor} fillOpacity={op}
        textAnchor={anchor} dominantBaseline={baseline} style={{ letterSpacing: -0.2 }}>
    {linhas.map((l, i) => (
      <tspan key={i} x={x} dy={i === 0 ? 0 : fs * 1.08}>{l}</tspan>
    ))}
    {sufixo && sufixoOp > 0.005 && (
      <tspan fontWeight={600} fill={KIN.paper} fillOpacity={0.8 * sufixoOp * op}>{sufixo}</tspan>
    )}
  </text>
);

export const Espinha: React.FC<{ p?: number; y0?: number; y1?: number; op?: number }> = ({ p = 1, y0 = ESPINHA.y0, y1 = ESPINHA.y1, op = 1 }) => (
  <line x1={ESPINHA.x} y1={y0} x2={ESPINHA.x} y2={y0 + (y1 - y0) * c01(p)} stroke={ESPINHA.cor} strokeWidth={ESPINHA.w} opacity={op} />
);

export const Roteador: React.FC<{
  estado?: EstadoPeca; p?: number; agulha?: number; rastro?: number; duvida?: number;
  x?: number; y?: number; escala?: number; filtro?: string; glowOp?: number;
}> = ({ estado = "vivo", p = 1, agulha = 90, rastro = 0, duvida = 0, x = ROTEADOR.cx, y = ROTEADOR.cy, escala = 1, filtro, glowOp = 0 }) => {
  const { sc, op } = nasce(p);
  const apagado = estado === "apagado" || estado === "slot";
  const ativo = estado === "ativo";
  const cor = apagado ? APAGADO : KIN.cyan;
  const r = ROTEADOR.r;
  const ag = (deg: number, o: number, w: number) => {
    const th = rad(deg);
    return (
      <g opacity={o} key={deg}>
        <line x1={0} y1={0} x2={(r - 10) * Math.cos(th)} y2={(r - 10) * Math.sin(th)} stroke={cor} strokeWidth={w} strokeLinecap="round" />
        <circle cx={(r - 10) * Math.cos(th)} cy={(r - 10) * Math.sin(th)} r={3.5} fill={cor} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${sc * escala})`} opacity={op}>
      {ativo && (
        <circle r={r + 8} fill={KIN.cyan} opacity={0.14 + 0.16 * glowOp} filter={filtro} />
      )}
      <circle r={r} fill={ativo ? KIN.cyan : "none"} fillOpacity={ativo ? 0.16 : 0} stroke={cor} strokeWidth={ROTEADOR.traco}
              strokeDasharray={estado === "slot" ? "7 6" : undefined} />
      {AGENTES.map((a) => {
        const th = rad(SAIDA_ANGULO[a]);
        return <line key={a} x1={(r + 2) * Math.cos(th)} y1={(r + 2) * Math.sin(th)} x2={(r + 8) * Math.cos(th)} y2={(r + 8) * Math.sin(th)} stroke={cor} strokeWidth={2.2} strokeLinecap="round" />;
      })}
      <circle r={4} fill={cor} />
      {rastro > 0.5 && ag(agulha - rastro, 0.18, 6)}
      {rastro > 0.5 && ag(agulha - rastro * 0.5, 0.35, 4.5)}
      {ag(agulha, 1, 3)}
      {duvida > 0.005 && (
        <g opacity={duvida}>
          <circle r={16} fill={KIN.bg} />
          <Glifo nome="desconhecido" cor={KIN.paper} tam={26} peso={2} />
        </g>
      )}
    </g>
  );
};

export const Saida: React.FC<{
  agente: Agente; estado?: "apagada" | "tracejada" | "solida"; p?: number; pulso?: number; cor?: string; filtro?: string; op?: number;
}> = ({ agente, estado = "tracejada", p = 1, pulso = -1, cor, filtro, op = 1 }) => {
  const d = saidaPath(agente);
  const tinta = cor ?? (estado === "apagada" ? APAGADO : KIN.cyan);
  return (
    <g opacity={op}>
      {estado === "solida" ? (
        <>
          <path d={d} fill="none" stroke={tinta} strokeWidth={6} strokeOpacity={0.16} pathLength={1} strokeDasharray={`${c01(p)} 1`} strokeLinecap="round" />
          <path d={d} fill="none" stroke={tinta} strokeWidth={2.4} pathLength={1} strokeDasharray={`${c01(p)} 1`} strokeLinecap="round" />
        </>
      ) : (
        <path d={d} fill="none" stroke={tinta} strokeWidth={2} strokeOpacity={estado === "apagada" ? 0.8 : 0.75}
              pathLength={1} strokeDasharray="0.045 0.03" opacity={c01(p)} />
      )}
      {pulso >= 0 && pulso <= 1 && [0.1, 0.05, 0].map((atras, i) => {
        const q = pontoNaSaida(agente, c01(pulso - atras));
        return <circle key={i} cx={q.x} cy={q.y} r={6 - i * 1.4} fill={KIN.cyan} opacity={i === 2 ? 1 : 0.35 - i * 0.12} filter={i === 2 ? filtro : undefined} />;
      })}
    </g>
  );
};

export const Tile: React.FC<{
  agente: Agente; estado?: EstadoPeca; p?: number; x?: number; y?: number; escala?: number;
  rotulo?: string[]; rotuloEm?: "baixo" | "dir"; rotuloFs?: number; rotuloPeso?: 600 | 800; rotuloCor?: string; rotuloOp?: number;
  sufixo?: string; sufixoOp?: number; filtro?: string; glowOp?: number;
}> = ({ agente, estado = "vivo", p = 1, x, y, escala = 1, rotulo, rotuloEm = "baixo", rotuloFs = 28, rotuloPeso = 800, rotuloCor, rotuloOp = 1, sufixo, sufixoOp = 1, filtro, glowOp = 0 }) => {
  const cx = x ?? TILE_XY[agente].x;
  const cy = y ?? TILE_XY[agente].y;
  const h = TILE.tam / 2;
  const cor = AGENTE[agente].cor;
  const { sc, op } = nasce(p);
  const slot = estado === "slot";
  const apagado = estado === "apagado";
  const ativo = estado === "ativo";
  const traco = slot || apagado ? APAGADO : ativo ? cor : KIN.gold;
  const glifoCor = ativo ? KIN.bg : apagado ? APAGADO : cor;
  return (
    <g opacity={op}>
      <g transform={`translate(${cx} ${cy}) scale(${sc * escala})`} filter={ativo ? filtro : undefined}>
        {ativo && <rect x={-h - 7} y={-h - 7} width={TILE.tam + 14} height={TILE.tam + 14} rx={TILE.r + 7} fill={cor} opacity={0.14 + 0.2 * glowOp} />}
        <rect x={-h} y={-h} width={TILE.tam} height={TILE.tam} rx={TILE.r} fill={ativo ? cor : "none"} fillOpacity={ativo ? 0.9 : 0}
              stroke={traco} strokeWidth={TILE.traco} strokeDasharray={slot ? "8 7" : undefined} />
        {!slot && <Glifo nome={AGENTE[agente].glifo} cor={glifoCor} tam={TILE.glifo} peso={1.6} />}
        {!slot && <circle cx={h - 12} cy={-h + 12} r={TILE.pip / 2} fill={ativo ? KIN.bg : apagado ? APAGADO : cor} />}
      </g>
      {rotulo && rotulo.length > 0 && (rotuloEm === "baixo" ? (
        <Rotulo x={cx - h} y={cy + h + 4} linhas={rotulo} fs={rotuloFs} peso={rotuloPeso} cor={rotuloCor ?? KIN.gold} op={rotuloOp * op} sufixo={sufixo} sufixoOp={sufixoOp} />
      ) : (
        <Rotulo x={cx + h + 16} y={cy - (rotulo.length - 1) * rotuloFs * 0.54} linhas={rotulo} fs={rotuloFs} peso={rotuloPeso} cor={rotuloCor ?? KIN.gold}
                op={rotuloOp * op} baseline="central" sufixo={sufixo} sufixoOp={sufixoOp} />
      ))}
    </g>
  );
};

export const Ramo: React.FC<{ agente: Agente; p?: number; cor?: string; op?: number; ate?: number; x0?: number }> = ({ agente, p = 1, cor = KIN.gold, op = 0.75, ate = RAMO.x1, x0 = RAMO.x0 }) => {
  const y = TILE_XY[agente].y;
  const gid = `ta-ramo-${agente}`;
  return (
    <g>
      <defs>
        <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={x0} x2={ate} y1={0} y2={0}>
          <stop offset="0" stopColor={cor} /><stop offset="0.8" stopColor={cor} /><stop offset="1" stopColor={cor} stopOpacity={0} />
        </linearGradient>
      </defs>
      <line x1={x0} y1={y} x2={x0 + (ate - x0) * c01(p)} y2={y} stroke={`url(#${gid})`} strokeWidth={1.6} opacity={op} strokeLinecap="round" />
    </g>
  );
};

export const Chip: React.FC<{
  x: number; y: number; glifo: string; cor?: string; p?: number; op?: number; tam?: number; moldura?: boolean; filtro?: string; peso?: number; children?: React.ReactNode;
}> = ({ x, y, glifo, cor = KIN.gold, p = 1, op = 1, tam = RAMO.tam, moldura = false, filtro, peso = 1.7, children }) => {
  const { sc, op: o } = nasce(p);
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o * op}>
      {moldura && <rect x={-tam / 2} y={-tam / 2} width={tam} height={tam} rx={9} fill={KIN.bg} fillOpacity={0.6} stroke={cor} strokeWidth={1.4} strokeOpacity={0.55} />}
      {glifo && <Glifo nome={glifo} cor={cor} tam={moldura ? tam * 0.68 : tam} peso={peso} filtro={filtro} />}
      {children}
    </g>
  );
};

export const Pilula: React.FC<{
  i: number; estado?: "apagada" | "vazia" | "acesa"; p?: number; x?: number; y?: number; cor?: string; glifo?: string; filtro?: string; glowOp?: number; op?: number;
}> = ({ i, estado = "vazia", p = 1, x, y, cor = KIN.gold, glifo, filtro, glowOp = 0, op = 1 }) => {
  const q = pilulaXY(i);
  const { sc, op: o } = nasce(p);
  const acesa = estado === "acesa";
  const tinta = estado === "apagada" ? APAGADO : cor;
  return (
    <g transform={`translate(${x ?? q.x} ${y ?? q.y}) scale(${sc})`} opacity={o * op} filter={acesa ? filtro : undefined}>
      {acesa && glowOp > 0 && <rect x={-PILULA.w / 2 - 5} y={-PILULA.h / 2 - 5} width={PILULA.w + 10} height={PILULA.h + 10} rx={PILULA.r + 5} fill={cor} opacity={0.22 * glowOp} />}
      <rect x={-PILULA.w / 2} y={-PILULA.h / 2} width={PILULA.w} height={PILULA.h} rx={PILULA.r} fill={acesa ? cor : "none"} fillOpacity={acesa ? 0.92 : 0}
            stroke={tinta} strokeWidth={2.4} />
      {glifo && <Glifo nome={glifo} cor={acesa ? KIN.bg : tinta} tam={20} peso={2} />}
    </g>
  );
};

export const Lead: React.FC<{ x: number; y: number; p?: number; estado?: "vivo" | "apagado"; cor?: string; tam?: number; op?: number }> = ({ x, y, p = 1, estado = "vivo", cor, tam = 44, op = 1 }) => {
  const { sc, op: o } = nasce(p);
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o * op}>
      <Glifo nome="silhueta" cor={cor ?? (estado === "apagado" ? APAGADO : KIN.gold)} tam={tam} peso={1.7} />
    </g>
  );
};

export const BolhaLead: React.FC<{
  x?: number; y?: number; de?: Ponto; para?: Ponto; t?: number; p?: number; estado?: "quente" | "fria" | "fantasma"; cor?: string; tam?: number; whats?: boolean; filtro?: string; op?: number;
}> = ({ x = 0, y = 0, de, para, t = 0, p = 1, estado = "quente", cor, tam = 34, whats = true, filtro, op = 1 }) => {
  const px = de && para ? de.x + (para.x - de.x) * t : x;
  const py = de && para ? de.y + (para.y - de.y) * t : y;
  const { sc, op: o } = nasce(p);
  const tinta = cor ?? (estado === "fria" ? APAGADO : KIN.green);
  return (
    <g transform={`translate(${px} ${py}) scale(${sc})`} opacity={o * op * (estado === "fantasma" ? 0.25 : 1)}>
      <Glifo nome="balao" cor={tinta} tam={tam} peso={1.8} filtro={filtro} />
      {whats && <Glifo nome="whatsapp" cor={tinta} tam={tam * 0.36} x={tam * 0.42} y={-tam * 0.4} peso={2} />}
    </g>
  );
};

export const Humano: React.FC<{ x: number; y: number; p?: number; estado?: "vivo" | "morto" | "cinza"; cor?: string; tam?: number; op?: number; filtro?: string }> = ({ x, y, p = 1, estado = "vivo", cor, tam = 32, op = 1, filtro }) => {
  const { sc, op: o } = nasce(p);
  const tinta = cor ?? (estado === "morto" ? MORTO : estado === "cinza" ? APAGADO : KIN.paper);
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o * op}>
      <Glifo nome="avatar" cor={tinta} tam={tam} peso={1.8} filtro={filtro} />
    </g>
  );
};

export const NoMini: React.FC<{ x: number; y: number; p?: number; tam?: number; aceso?: number; cor?: string; filtro?: string; op?: number }> = ({ x, y, p = 1, tam = MINI.no, aceso = 1, cor = KIN.cyan, filtro, op = 1 }) => {
  const { sc, op: o } = nasce(p);
  const r = tam / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o * op}>
      {aceso > 0.6 && <circle r={r + 5} fill={KIN.gold} opacity={0.16 * aceso} filter={filtro} />}
      <circle r={r} fill="none" stroke={cor} strokeWidth={2.4} />
      <circle r={r * 0.34} fill={KIN.gold} opacity={0.35 + 0.65 * c01(aceso)} />
    </g>
  );
};

export const TimeMini: React.FC<{
  x: number; y: number; roteadorP?: number; nos?: number[]; arestasP?: number; n?: number; tam?: number; dx?: number; dy?: number; agulha?: number; aceso?: number; cor?: string; filtro?: string; op?: number;
}> = ({ x, y, roteadorP = 1, nos, arestasP = 1, n = 4, tam = MINI.no, dx = MINI.dx, dy = MINI.dy, agulha = 90, aceso = 1, cor = KIN.cyan, filtro, op = 1 }) => {
  const pts = lequeMini(0, 0, n, dx, dy);
  const rr = (tam / 2) / ROTEADOR.r;
  return (
    <g transform={`translate(${x} ${y})`} opacity={op}>
      {pts.map((q, i) => {
        const len = Math.hypot(q.x, q.y);
        const a = Math.atan2(q.y, q.x);
        const x0 = Math.cos(a) * (tam / 2 + 3), y0 = Math.sin(a) * (tam / 2 + 3);
        const x1 = q.x - Math.cos(a) * (tam / 2 + 3), y1 = q.y - Math.sin(a) * (tam / 2 + 3);
        const t = c01(arestasP * (n + 1) - i);
        return <line key={i} x1={x0} y1={y0} x2={x0 + (x1 - x0) * t} y2={y0 + (y1 - y0) * t} stroke={cor} strokeWidth={1.6} strokeOpacity={0.7} strokeDasharray={len > 0 ? "4 4" : undefined} />;
      })}
      <Roteador p={roteadorP} escala={rr} x={0} y={0} agulha={agulha} estado={aceso > 0.5 ? "vivo" : "apagado"} />
      {pts.map((q, i) => <NoMini key={i} x={q.x} y={q.y} p={nos?.[i] ?? 1} tam={tam} aceso={aceso} cor={cor} filtro={filtro} />)}
    </g>
  );
};

export const FaixaHorizonte: React.FC<{ x: number; y: number; w?: number; h?: number; t: number; p?: number; op?: number; id: string }> = ({ x, y, w = 260, h = 20, t, p = 1, op = 1, id }) => {
  const tt = ((t % 1) + 1) % 1;
  const off = -w * tt;
  const clipId = `ta-faixa-${id}`;
  const { op: o } = nasce(p);
  const solX = ((0.25 - tt + 1) % 1) * w;
  const luaX = ((0.75 - tt + 1) % 1) * w;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o * op}>
      <defs><clipPath id={clipId}><rect x={0} y={0} width={w * c01(p)} height={h} rx={h / 2} /></clipPath></defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x={off} y={0} width={w / 2} height={h} fill={KIN.paper} opacity={0.35} />
        <rect x={off + w / 2} y={0} width={w / 2} height={h} fill="#141922" />
        <rect x={off + w} y={0} width={w / 2} height={h} fill={KIN.paper} opacity={0.35} />
        <rect x={off + w * 1.5} y={0} width={w / 2} height={h} fill="#141922" />
      </g>
      <rect x={0} y={0} width={w} height={h} rx={h / 2} fill="none" stroke={KIN.grid} strokeWidth={1.2} />
      <g transform={`translate(${solX} ${h / 2})`}><Glifo nome="sol" cor={KIN.gold} tam={14} peso={2.2} /></g>
      <PipLua x={luaX} y={h / 2} tam={12} />
    </g>
  );
};

export const PipLua: React.FC<{ x: number; y: number; tam?: number; cor?: string; op?: number }> = ({ x, y, tam = 12, cor = KIN.cyan, op = 1 }) => {
  const r = tam / 2;
  return <path transform={`translate(${x} ${y})`} d={`M${-r * 0.2} ${-r} A${r} ${r} 0 1 0 ${-r * 0.2} ${r} A${r * 0.72} ${r * 0.72} 0 1 1 ${-r * 0.2} ${-r} Z`} fill={cor} opacity={op} />;
};

export const PipLink: React.FC<{ x: number; y: number; tam?: number; cor?: string; op?: number }> = ({ x, y, tam = 32, cor = KIN.cyan, op = 1 }) => {
  const s = tam / 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-45)`} opacity={op} fill="none" stroke={cor} strokeWidth={2} strokeLinecap="round">
      <rect x={-11} y={-4} width={13} height={8} rx={4} />
      <rect x={-2} y={-4} width={13} height={8} rx={4} />
      <line x1={-5} y1={0} x2={5} y2={0} />
    </g>
  );
};

export const PipRelogio: React.FC<{ x: number; y: number; tam?: number; cor?: string; ponteiro?: number; op?: number }> = ({ x, y, tam = 24, cor = KIN.gold, ponteiro = 0, op = 1 }) => {
  const r = tam / 2;
  const th = rad(ponteiro - 90);
  return (
    <g transform={`translate(${x} ${y})`} opacity={op} stroke={cor} strokeWidth={Math.max(1.4, tam / 12)} strokeLinecap="round" fill="none">
      <circle r={r} />
      <line x1={0} y1={0} x2={(r - 3) * Math.cos(th)} y2={(r - 3) * Math.sin(th)} />
      <line x1={0} y1={0} x2={0} y2={-(r * 0.45)} strokeOpacity={0.6} />
    </g>
  );
};

export const MascaraZona: React.FC<{ id: string; zona?: Rect; fadeL?: number; fadeR?: number; fadeT?: number; fadeB?: number; children?: React.ReactNode }> =
  ({ id, zona = ZONA_COLUNA, fadeL = 0, fadeR = 60, fadeT = 0, fadeB = 60, children }) => {
  const h = `ta-mzh-${id}`, v = `ta-mzv-${id}`;
  const stops = (a: number, b: number, len: number) => (
    <>
      <stop offset={0} stopColor="#fff" stopOpacity={a > 0 ? 0 : 1} />
      {a > 0 && <stop offset={a / len} stopColor="#fff" />}
      {b > 0 && <stop offset={1 - b / len} stopColor="#fff" />}
      <stop offset={1} stopColor="#fff" stopOpacity={b > 0 ? 0 : 1} />
    </>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`${h}-g`} gradientUnits="userSpaceOnUse" x1={zona.x} x2={zona.x + zona.w} y1={0} y2={0}>{stops(fadeL, fadeR, zona.w)}</linearGradient>
        <linearGradient id={`${v}-g`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={zona.y} y2={zona.y + zona.h}>{stops(fadeT, fadeB, zona.h)}</linearGradient>
        <mask id={h} maskUnits="userSpaceOnUse" x={zona.x} y={zona.y} width={zona.w} height={zona.h}><rect x={zona.x} y={zona.y} width={zona.w} height={zona.h} fill={`url(#${h}-g)`} /></mask>
        <mask id={v} maskUnits="userSpaceOnUse" x={zona.x} y={zona.y} width={zona.w} height={zona.h}><rect x={zona.x} y={zona.y} width={zona.w} height={zona.h} fill={`url(#${v}-g)`} /></mask>
      </defs>
      <g mask={`url(#${h})`}><g mask={`url(#${v})`}>{children}</g></g>
    </g>
  );
};

export const SCRIM_COLUNA = { x: 0, y: 40, w: 640, h: 700, fadeL: 0, fadeR: 60, fadeT: 0, fadeB: 60, op: 0.82 };
export const ScrimColuna: React.FC<{ op: number; w?: number }> = ({ op, w = SCRIM_COLUNA.w }) => (
  <ScrimBox {...SCRIM_COLUNA} w={w} op={op} />
);

const aplica = (p: Pose, q: Ponto): Ponto => ({ x: p.x + q.x * p.escala, y: p.y + q.y * p.escala });

export const verificaTimeAgencia = (): string[] => {
  const erros: string[] = [];
  const anelFull = aplica(POSE_FULL, { x: ROTEADOR.cx, y: ROTEADOR.cy });
  if (Math.abs(anelFull.x - 726.5) > 1 || Math.abs(anelFull.y - 208.5) > 1) erros.push(`anel na FULL em (${anelFull.x},${anelFull.y}) ≠ (726,5 · 208,5)`);
  const recFull = aplica(POSE_FULL, TILE_XY.recepcao);
  if (Math.abs(recFull.x - 1028) > 1.5) erros.push(`recepção na FULL em x${recFull.x} ≠ 1028`);
  const pilBase = aplica(POSE_FULL, { x: 0, y: PILULA.cy + PILULA.h / 2 }).y;
  if (pilBase > 995) erros.push(`pílulas na FULL descem até y${pilBase} > 994`);
  const pil6 = aplica(POSE_FULL, pilulaXY(5)).x + (PILULA.w / 2) * POSE_FULL.escala;
  if (pil6 > 1260) erros.push(`pílula 6 na FULL passa de x1260 (${pil6})`);
  const rotuloCol = TILE_XY.suporte.y + TILE.tam / 2 + 4 + 28;
  if (rotuloCol > PILULA.cy - PILULA.h / 2) erros.push(`rótulo do suporte (y${rotuloCol}) invade as pílulas`);
  const rot12 = TILE_XY.comercial.y + TILE.tam / 2 + 4 + 28;
  if (rot12 > TILE_XY.onboarding.y - TILE.tam / 2) erros.push(`rótulo do tile 1 (y${rot12}) invade o tile 2`);
  if (ROTULO_FS.canvas * POSE_CANVAS.escala < 28) erros.push(`rótulo no canvas = ${ROTULO_FS.canvas * POSE_CANVAS.escala}px < 28`);
  const cv = { x: POSE_CANVAS.x + RECORTE_CANVAS.x * POSE_CANVAS.escala, y: POSE_CANVAS.y + RECORTE_CANVAS.y * POSE_CANVAS.escala, w: RECORTE_CANVAS.w * POSE_CANVAS.escala, h: RECORTE_CANVAS.h * POSE_CANVAS.escala };
  if (cv.x < ZONA_CANVAS.x - 0.5 || cv.y < ZONA_CANVAS.y - 0.5 || cv.x + cv.w > ZONA_CANVAS.x + ZONA_CANVAS.w + 0.5 || cv.y + cv.h > ZONA_CANVAS.y + ZONA_CANVAS.h + 0.5) erros.push("recorte do canvas sai da zona x300-770 y480-960");
  for (const a of AGENTES) {
    const q = pontoNaSaida(a, 1);
    const alvo = TILE_XY[a];
    const d = Math.hypot(q.x - alvo.x, q.y - alvo.y);
    if (d > TILE.tam / 2 + 0.5 || d < TILE.tam / 2 - 0.5) erros.push(`saída ${a} termina a ${d.toFixed(1)}px do centro do tile (≠ ${TILE.tam / 2})`);
    for (let t = 0; t <= 1; t += 0.05) if (pontoNaSaida(a, t).x < 0) erros.push(`saída ${a} sai do canvas à esquerda em t=${t}`);
  }
  return erros;
};
