import React from "react";
import { KIN } from "./fx";
import { depthBlur, depthScale } from "./fx3d";
import { Keycap } from "./MotionTresAtalhosUmaTelinha";
import { Telinha, verificaPortaDaVps } from "./portaDaVps";

export const CAMADAS = {
  gui: { z: 180, tilt: 18, bg: "rgba(12,15,20,0.90)", border: KIN.cyan, sw: 2, deck: -1 },
  shell: { z: 0, tilt: 18, bg: "rgba(14,17,22,0.88)", border: KIN.gold, sw: 2, deck: 0 },
  hardware: { z: -180, tilt: 18, bg: "#080A0C", border: KIN.green, sw: 2, deck: 1 },
} as const;

export const DECK = { dx: 22, dy: 42 } as const;

export const TELINHA = Telinha;

export type NivelCamada = keyof typeof CAMADAS;
export type EstadoPlaca = "pagina" | "laminaGui";

export const CAM = { D: 900, tilt: 18, espessura: 14 } as const;

export const proj = (u: number, v: number, z: number, tilt: number = CAM.tilt) => {
  const t = (tilt * Math.PI) / 180;
  const s = depthScale(z + v * Math.sin(t), CAM.D);
  return { x: u * s, y: v * Math.cos(t) * s, s };
};

export const offsetCamada = (nivel: NivelCamada, separa = 0) => {
  const d = CAMADAS[nivel].deck;
  return { x: d * DECK.dx, y: d * DECK.dy + d * separa };
};

export const pontoNaCamada = (u: number, v: number, nivel: NivelCamada, dz = 0) =>
  proj(u, v, CAMADAS[nivel].z + dz, CAMADAS[nivel].tilt);

export const quadCamada = (w: number, h: number, z: number, tilt: number = CAM.tilt) => {
  const a = proj(-w / 2, -h / 2, z, tilt);
  const b = proj(w / 2, -h / 2, z, tilt);
  const c = proj(w / 2, h / 2, z, tilt);
  const d = proj(-w / 2, h / 2, z, tilt);
  return { path: `M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y} L${d.x} ${d.y} Z`, a, b, c, d };
};

export const PLACA = {
  w: 176,
  h: 116,
  barra: 18,
  pad: 11,
  gap: 8,

  linhas: [5, 5, 4] as const,
  n: 14,
  r: 4,
} as const;

export type SlotPlaca = { u: number; v: number; w: number; h: number; linha: number };

export const slotsPlaca = (w: number = PLACA.w, h: number = PLACA.h): SlotPlaca[] => {
  const largura = w - 2 * PLACA.pad;
  const topo = -h / 2 + PLACA.barra + PLACA.pad;
  const altura = h / 2 - PLACA.pad - topo;
  const bandaH = (altura - 2 * PLACA.gap) / 3;
  const out: SlotPlaca[] = [];
  PLACA.linhas.forEach((cols, li) => {
    const bw = (largura - (cols - 1) * PLACA.gap) / cols;
    const v = topo + li * (bandaH + PLACA.gap) + bandaH / 2;
    for (let c = 0; c < cols; c++) {
      out.push({ u: -w / 2 + PLACA.pad + c * (bw + PLACA.gap) + bw / 2, v, w: bw, h: bandaH, linha: li });
    }
  });
  return out;
};

export const bandasPlaca = (w: number = PLACA.w, h: number = PLACA.h) => {
  const s = slotsPlaca(w, h);
  return [0, 1, 2].map((li) => {
    const da = s.filter((k) => k.linha === li);
    const u0 = Math.min(...da.map((k) => k.u - k.w / 2));
    const u1 = Math.max(...da.map((k) => k.u + k.w / 2));
    return { u: (u0 + u1) / 2, v: da[0]!.v, w: u1 - u0, h: da[0]!.h };
  });
};

export const TdhDefs: React.FC<{ id: string; std?: number }> = ({ id, std = 3.2 }) => (
  <filter id={`${id}-glow`} x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation={std} result="b" />
    <feMerge>
      <feMergeNode in="b" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

export const Camada: React.FC<{
  cx: number;
  cy: number;
  w: number;
  h: number;
  nivel: NivelCamada;
   uid: string;
   dz?: number;
   separa?: number;
   focoZ?: number;
   p?: number;
   op?: number;
   fillOp?: number;

  furo?: { u: number; v: number; r: number } | null;
   brilho?: number;
  glow?: string;
  children?: React.ReactNode;
}> = ({
  cx, cy, w, h, nivel, uid, dz = 0, separa = 0, focoZ = CAMADAS.gui.z,
  p = 1, op = 1, fillOp = 1, furo = null, brilho = 0, glow, children,
}) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const C = CAMADAS[nivel];
  const z = C.z + dz;
  const off = offsetCamada(nivel, separa);
  const frente = quadCamada(w, h, z, C.tilt);
  const tras = quadCamada(w, h, z - CAM.espessura, C.tilt);
  const blur = depthBlur(z, focoZ, 0.006, 3);
  const f = furo ? proj(furo.u, furo.v, z, C.tilt) : null;
  const rFuro = furo && f ? furo.r * f.s : 0;
  return (
    <g
      opacity={op}
      transform={`translate(${cx + off.x} ${cy + off.y})`}
      style={blur > 0.2 ? { filter: `blur(${blur}px)` } : undefined}
    >
      {furo && f && (
        <defs>
          <mask id={`${uid}-furo`} maskUnits="userSpaceOnUse" x={-w} y={-h} width={2 * w} height={2 * h}>
            <path d={frente.path} fill="#fff" />
            <circle cx={f.x} cy={f.y} r={rFuro} fill="#000" />
          </mask>
        </defs>
      )}
      <path
        d={`M${frente.b.x} ${frente.b.y} L${frente.c.x} ${frente.c.y} L${tras.c.x} ${tras.c.y} L${tras.b.x} ${tras.b.y} Z`}
        fill="#04060A"
        fillOpacity={0.92 * fillOp}
      />
      <path
        d={`M${frente.d.x} ${frente.d.y} L${frente.c.x} ${frente.c.y} L${tras.c.x} ${tras.c.y} L${tras.d.x} ${tras.d.y} Z`}
        fill="#04060A"
        fillOpacity={0.8 * fillOp}
      />
      <path d={frente.path} fill={C.bg} fillOpacity={fillOp} mask={furo && f ? `url(#${uid}-furo)` : undefined} />
      {children}
      <path
        d={frente.path}
        fill="none"
        stroke={C.border}
        strokeWidth={C.sw}
        strokeLinejoin="round"
        filter={glow}
        pathLength={1000}
        strokeDasharray={p < 0.999 ? 1000 : undefined}
        strokeDashoffset={p < 0.999 ? 1000 * (1 - p) : undefined}
      />
      {brilho > 0.01 && (
        <path d={frente.path} fill="none" stroke="#FFFFFF" strokeWidth={C.sw + 2.4} strokeLinejoin="round" opacity={brilho} />
      )}
      {furo && f && rFuro > 0.6 && (
        <>
          <circle cx={f.x} cy={f.y} r={rFuro} fill="none" stroke={KIN.gold} strokeWidth={2.4} filter={glow} />
          <circle cx={f.x} cy={f.y} r={rFuro * 1.55} fill="none" stroke={KIN.gold} strokeWidth={1.2} opacity={0.34} />
        </>
      )}
    </g>
  );
};

export const Pilha: React.FC<{
  cx: number;
  cy: number;
  w: number;
  h: number;
  uid: string;
   p?: number;

  camadas: { gui?: number; shell?: number; hardware?: number };

  separa?: number;
   focoZ?: number;
   atravessa?: number;
   furoR?: number;
   furoUV?: { u: number; v: number };
  fillOp?: number;
  brilho?: number;
  glow?: string;

  dentro?: { gui?: React.ReactNode; shell?: React.ReactNode; hardware?: React.ReactNode };
}> = ({
  cx, cy, w, h, uid, p = 1, camadas, separa = 0, focoZ = CAMADAS.gui.z, atravessa = 0,
  furoR = 26, furoUV = { u: 0, v: 0 }, fillOp = 1, brilho = 0, glow, dentro,
}) => {
  const ordem: NivelCamada[] = ["hardware", "shell", "gui"];
  return (
    <>
      {ordem.map((nivel) => {
        const vida = camadas[nivel] ?? 0;
        if (vida <= 0.005) return null;
        const furo = nivel === "gui" && atravessa > 0.01 ? { ...furoUV, r: furoR * atravessa } : null;
        return (
          <Camada
            key={nivel}
            cx={cx} cy={cy} w={w} h={h} nivel={nivel} uid={`${uid}-${nivel}`} separa={separa} focoZ={focoZ}
            p={p} op={vida} fillOp={fillOp} furo={furo} brilho={nivel === "gui" ? brilho : 0} glow={glow}
          >
            {dentro?.[nivel]}
          </Camada>
        );
      })}
    </>
  );
};

export const PlacaDeBotoes: React.FC<{
  cx: number;
  cy: number;
  w?: number;
  h?: number;
  estado: EstadoPlaca;
  uid: string;
   p?: number;
   botoes?: number;

  botaoAceso?: number;
   botaoIdx?: number;
   press?: number;
   dz?: number;
  op?: number;
  fillOp?: number;
  brilho?: number;
  glow?: string;
}> = ({
  cx, cy, w = PLACA.w, h = PLACA.h, estado, uid, p = 1, botoes = 0, botaoAceso = 0,
  botaoIdx = 7, press = 0, dz = 0, op = 1, fillOp = 1, brilho = 0, glow,
}) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const lamina = estado === "laminaGui";
  const z = lamina ? CAMADAS.gui.z + dz : 0;
  const tilt = lamina ? CAMADAS.gui.tilt : 0;
  const cor = CAMADAS.gui.border;
  const slots = slotsPlaca(w, h);
  const bandas = bandasPlaca(w, h);
  const q = quadCamada(w, h, z, tilt);
  const P = (u: number, v: number) => proj(u, v, z, tilt);
  const qBarra = (() => {
    const a = P(-w / 2 + 4, -h / 2 + 4);
    const b = P(w / 2 - 4, -h / 2 + 4);
    const c = P(w / 2 - 4, -h / 2 + PLACA.barra);
    const d = P(-w / 2 + 4, -h / 2 + PLACA.barra);
    return `M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y} L${d.x} ${d.y} Z`;
  })();

  const caixa = (u: number, v: number, cw: number, ch: number) => {
    const a = P(u - cw / 2, v - ch / 2);
    const b = P(u + cw / 2, v - ch / 2);
    const c = P(u + cw / 2, v + ch / 2);
    const d = P(u - cw / 2, v + ch / 2);
    return `M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y} L${d.x} ${d.y} Z`;
  };
  const alvo = slots[Math.max(0, Math.min(slots.length - 1, Math.round(botaoIdx)))]!;
  const kPress = 1 - 0.16 * Math.max(0, Math.min(1, press));
  return (
    <g opacity={op} transform={`translate(${cx} ${cy})`}>
      {lamina && (
        <>
          <path
            d={`M${q.b.x} ${q.b.y} L${q.c.x} ${q.c.y} L${q.c.x + 5} ${q.c.y + 9} L${q.b.x + 5} ${q.b.y + 9} Z`}
            fill="#04060A" fillOpacity={0.9 * fillOp}
          />
          <path d={q.path} fill={CAMADAS.gui.bg} fillOpacity={fillOp} />
        </>
      )}
      <path d={qBarra} fill="none" stroke={cor} strokeWidth={1.6} opacity={0.75} />
      {bandas.map((b, i) => (
        <path
          key={i}
          d={caixa(b.u, b.v, b.w, b.h)}
          fill="none"
          stroke={cor}
          strokeWidth={lamina ? 1 : 1.8}
          opacity={lamina ? 0.2 : 0.9 * p}
        />
      ))}
      {lamina &&
        slots.map((s, i) => {
          const vivo = Math.max(0, Math.min(1, botoes - i));
          if (vivo <= 0.02) return null;
          const k = 0.55 + 0.45 * vivo;
          return (
            <path
              key={i}
              d={caixa(s.u, s.v, s.w * k, s.h * k)}
              fill={cor}
              fillOpacity={0.1 * vivo}
              stroke={cor}
              strokeWidth={1.6}
              opacity={vivo}
            />
          );
        })}
      {botaoAceso > 0.01 && (
        <path
          d={caixa(alvo.u, alvo.v, alvo.w * kPress, alvo.h * kPress)}
          fill={KIN.gold}
          fillOpacity={botaoAceso}
          stroke={KIN.gold}
          strokeWidth={2}
          filter={glow}
        />
      )}
      <path
        d={q.path}
        fill="none"
        stroke={cor}
        strokeWidth={CAMADAS.gui.sw}
        strokeLinejoin="round"
        filter={glow}
        pathLength={1000}
        strokeDasharray={p < 0.999 ? 1000 : undefined}
        strokeDashoffset={p < 0.999 ? 1000 * (1 - p) : undefined}
      />
      {brilho > 0.01 && (
        <path d={q.path} fill="none" stroke="#FFFFFF" strokeWidth={CAMADAS.gui.sw + 2.4} strokeLinejoin="round" opacity={brilho} />
      )}
      {lamina && (
        <line x1={q.a.x} y1={q.a.y} x2={q.b.x} y2={q.b.y} stroke={KIN.paper} strokeWidth={1.4} opacity={0.5} />
      )}
    </g>
  );
};

export const Prensa: React.FC<{
  cx: number;
  cy: number;
  w?: number;
  h?: number;
   p?: number;

  hastes: [number, number];
   compressao?: number;
   baixoAceso?: number;
  cor?: string;
  op?: number;
  glow?: string;
}> = ({ cx, cy, w = 150, h = 130, p = 1, hastes, compressao = 0, baixoAceso = 0, cor = KIN.cyan, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const k = (h - compressao) / h;
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
  const cav = w * 0.34, cavH = h * 0.34;
  const xc = x1 - cav;
  const corpo =
    `M${x0} ${y0} H${x1} V${-cavH / 2} H${xc} V${cavH / 2} H${x1} V${y1} H${x0} Z`;

  const hasteLen = h * 0.52, placaH = 12, placaW = w * 0.44;
  const ancoraT = y0 - hasteLen - placaH;
  const ancoraB = y1 + hasteLen + placaH;
  const topo = (curso: number) => y0 - placaH - (hasteLen - placaH) * (1 - curso);
  const base = (curso: number) => y1 + placaH + (hasteLen - placaH) * (1 - curso);
  return (
    <g opacity={op} transform={`translate(${cx} ${cy})`}>
      <g transform={`scale(1 ${k})`}>
        <path
          d={corpo}
          fill={KIN.bg}
          fillOpacity={0.55}
          stroke={cor}
          strokeWidth={2.4}
          strokeLinejoin="round"
          filter={glow}
          pathLength={1000}
          strokeDasharray={p < 0.999 ? 1000 : undefined}
          strokeDashoffset={p < 0.999 ? 1000 * (1 - p) : undefined}
        />
        <path d={`M${xc} ${-cavH / 2} H${x1}`} stroke={cor} strokeWidth={1.2} opacity={0.45} />
        <path d={`M${xc} ${cavH / 2} H${x1}`} stroke={cor} strokeWidth={1.2} opacity={0.45} />
      </g>
      <g opacity={Math.min(1, p * 1.4)}>
        <line x1={0} y1={ancoraT} x2={0} y2={topo(hastes[0])} stroke={cor} strokeWidth={5} strokeLinecap="round" />
        <line x1={-placaW * 0.62} y1={ancoraT} x2={placaW * 0.62} y2={ancoraT} stroke={cor} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        <rect x={-placaW / 2} y={topo(hastes[0])} width={placaW} height={placaH} rx={3} fill={KIN.bg} fillOpacity={0.7} stroke={cor} strokeWidth={2.2} />
      </g>
      <g opacity={Math.min(1, p * 1.4)}>
        <line
          x1={0} y1={ancoraB} x2={0} y2={base(hastes[1])}
          stroke={baixoAceso > 0.01 ? KIN.green : cor} strokeWidth={5} strokeLinecap="round"
          opacity={0.55 + 0.45 * baixoAceso}
          filter={baixoAceso > 0.5 ? glow : undefined}
        />
        <line x1={-placaW * 0.62} y1={ancoraB} x2={placaW * 0.62} y2={ancoraB}
              stroke={baixoAceso > 0.01 ? KIN.green : cor} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        <rect
          x={-placaW / 2} y={base(hastes[1]) - placaH} width={placaW} height={placaH} rx={3}
          fill={KIN.bg} fillOpacity={0.7} stroke={baixoAceso > 0.01 ? KIN.green : cor} strokeWidth={2.2}
        />
      </g>
    </g>
  );
};

const GlifoJanelas: React.FC<{ cx: number; cy: number; tam: number; cor: string }> = ({ cx, cy, tam, cor }) => {
  const g = tam * 0.09, q = (tam - g) / 2;
  return (
    <g fill={cor}>
      {[0, 1].map((i) =>
        [0, 1].map((j) => (
          <rect key={`${i}${j}`} x={cx - tam / 2 + i * (q + g)} y={cy - tam / 2 + j * (q + g)} width={q} height={q} rx={2} />
        )),
      )}
    </g>
  );
};

const GlifoComando: React.FC<{ cx: number; cy: number; tam: number; cor: string }> = ({ cx, cy, tam, cor }) => {
  const a = tam * 0.5, r = tam * 0.16, sw = Math.max(2.4, tam * 0.09);
  return (
    <g fill="none" stroke={cor} strokeWidth={sw} strokeLinejoin="round">
      <rect x={cx - a / 2} y={cy - a / 2} width={a} height={a} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sy) => (
          <circle key={`${sx}${sy}`} cx={cx + (sx * a) / 2} cy={cy + (sy * a) / 2} r={r} />
        )),
      )}
    </g>
  );
};

export const Teclado: React.FC<{
  cx: number;
  cy: number;
  tipo: "windows" | "mac" | "linux";
  tam?: number;
   p?: number;
   press?: number[];
   legendas?: string[];
  corpoLegenda?: number;
  cor?: string;
  aresta?: string;
  corGlifo?: string;
  op?: number;
}> = ({
  cx, cy, tipo, tam = 64, p = 1, press = [], legendas = [], corpoLegenda = 28,
  cor = KIN.bg, aresta = KIN.gold, corGlifo = KIN.paper, op = 1,
}) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const pr = (i: number) => press[i] ?? 0;
  const esc = 0.6 + 0.4 * Math.max(0, Math.min(1, p));
  const conteudo = () => {
    if (tipo === "windows") {
      return (
        <Keycap cx={0} cy={0} tam={tam} press={pr(0)} cor={cor} aresta={aresta} corLegenda={corGlifo} corpoLegenda={corpoLegenda}>
          <GlifoJanelas cx={0} cy={0} tam={tam * 0.5} cor={corGlifo} />
        </Keycap>
      );
    }
    if (tipo === "mac") {
      const barraW = tam * 1.6, barraH = tam * 0.5, gap = tam * 0.16;
      const capCx = -(tam + gap + barraW) / 2 + tam / 2;
      const barraX = capCx + tam / 2 + gap;
      return (
        <>
          <Keycap cx={capCx} cy={0} tam={tam} press={pr(0)} cor={cor} aresta={aresta} corLegenda={corGlifo} corpoLegenda={corpoLegenda}>
            <GlifoComando cx={capCx} cy={0} tam={tam * 0.48} cor={corGlifo} />
          </Keycap>
          <g transform={`translate(0 ${pr(1)})`}>
            <rect x={barraX} y={-barraH / 2 + 5} width={barraW} height={barraH} rx={barraH * 0.22} fill="#05070B" opacity={0.5} />
            <rect x={barraX} y={-barraH / 2} width={barraW} height={barraH} rx={barraH * 0.22} fill={cor} stroke={aresta} strokeWidth={2.6} />
          </g>
        </>
      );
    }
    const t = tam * 0.72, gap = tam * 0.2;
    const largura = 3 * t + 2 * gap;
    return (
      <>
        {[0, 1, 2].map((i) => (
          <Keycap
            key={i}
            cx={-largura / 2 + t / 2 + i * (t + gap)}
            cy={0}
            tam={t}
            press={pr(i)}
            cor={cor}
            aresta={aresta}
            legenda={legendas[i] ?? ""}
            corLegenda={corGlifo}
            corpoLegenda={corpoLegenda}
          />
        ))}
      </>
    );
  };
  return (
    <g opacity={op * Math.min(1, p * 1.6)} transform={`translate(${cx} ${cy}) scale(${esc})`}>
      {conteudo()}
    </g>
  );
};

export const Orgao: React.FC<{
  cx: number;
  cy: number;
  tipo: "teclado" | "som";
  tam?: number;
   p?: number;
   pulso?: number;
  cor?: string;
  op?: number;
  glow?: string;
}> = ({ cx, cy, tipo, tam = 74, p = 1, pulso = 0, cor = KIN.green, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const k = (0.62 + 0.38 * Math.min(1, p)) * (1 + 0.12 * Math.max(0, pulso));
  const sw = Math.max(1.8, tam * 0.035);
  const corpo =
    tipo === "teclado" ? (
      <>
        <rect x={-tam / 2} y={-tam * 0.32} width={tam} height={tam * 0.64} rx={tam * 0.07} fill={KIN.bg} fillOpacity={0.5} stroke={cor} strokeWidth={sw} />
        {[0, 1, 2].map((r) =>
          Array.from({ length: r === 2 ? 3 : 5 }, (_, c) => {
            const cols = r === 2 ? 3 : 5;
            const cw = (tam * 0.86 - (cols - 1) * tam * 0.045) / cols;
            const ch = tam * 0.13;
            return (
              <rect
                key={`${r}${c}`}
                x={-tam * 0.43 + c * (cw + tam * 0.045)}
                y={-tam * 0.24 + r * (ch + tam * 0.05)}
                width={r === 2 && c === 1 ? cw * 1.9 : cw}
                height={ch}
                rx={2}
                fill={cor}
                fillOpacity={0.16 + 0.4 * Math.max(0, pulso)}
                stroke={cor}
                strokeWidth={sw * 0.7}
              />
            );
          }),
        )}
      </>
    ) : (
      <>
        <path
          d={`M${-tam * 0.42} ${-tam * 0.13} H${-tam * 0.22} L${-tam * 0.02} ${-tam * 0.34} V${tam * 0.34} L${-tam * 0.22} ${tam * 0.13} H${-tam * 0.42} Z`}
          fill={KIN.bg}
          fillOpacity={0.5}
          stroke={cor}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        {[0, 1, 2].map((i) => {
          const r = tam * (0.16 + i * 0.12);
          const o = Math.max(0, Math.min(1, pulso * 3 - i));
          return (
            <path
              key={i}
              d={`M${tam * 0.06} ${-r * 0.78} A ${r} ${r} 0 0 1 ${tam * 0.06} ${r * 0.78}`}
              fill="none"
              stroke={cor}
              strokeWidth={sw}
              strokeLinecap="round"
              opacity={0.35 + 0.65 * o}
            />
          );
        })}
      </>
    );
  return (
    <g opacity={op} transform={`translate(${cx} ${cy}) scale(${k})`} filter={glow}>
      {corpo}
    </g>
  );
};

export const verificaTelinhaDosHackers = (): string[] => {
  const e: string[] = [];

  const paleta = new Set<string>([KIN.gold, KIN.cyan, KIN.green, KIN.red, KIN.paper]);
  (Object.keys(CAMADAS) as NivelCamada[]).forEach((k) => {
    if (!paleta.has(CAMADAS[k].border)) e.push(`aresta fora da KIN em ${k}: ${CAMADAS[k].border}`);
  });

  const tilts = new Set((Object.keys(CAMADAS) as NivelCamada[]).map((k) => CAMADAS[k].tilt));
  if (tilts.size !== 1) e.push(`inclinação divergente entre as camadas: ${[...tilts].join(" / ")}`);

  if (!(CAMADAS.gui.z > CAMADAS.shell.z && CAMADAS.shell.z > CAMADAS.hardware.z))
    e.push(`ordem em Z quebrada: gui ${CAMADAS.gui.z} · shell ${CAMADAS.shell.z} · hardware ${CAMADAS.hardware.z}`);
  if (CAMADAS.shell.z !== 0) e.push(`shell fora do plano focal (z ${CAMADAS.shell.z})`);
  if (CAMADAS.gui.z !== -CAMADAS.hardware.z) e.push("gui e hardware não são simétricos em Z");
  if (Math.min(Math.abs(DECK.dx), Math.abs(DECK.dy)) < 8)
    e.push("baralho fechado: sem degrau de TELA a pilha lê como retângulos concêntricos");
  const oG = offsetCamada("gui"), oH = offsetCamada("hardware");
  if (!(oG.y < 0 && oH.y > 0 && Math.abs(oH.y - oG.y) >= 2 * DECK.dy - 0.01))
    e.push(`degrau do baralho errado: gui ${oG.y} · hardware ${oH.y}`);

  const id = proj(37, -19, 0, 0);
  if (Math.abs(id.x - 37) > 1e-9 || Math.abs(id.y + 19) > 1e-9 || Math.abs(id.s - 1) > 1e-9)
    e.push(`proj() não é identidade em z=0/tilt=0: ${id.x.toFixed(3)},${id.y.toFixed(3)},${id.s.toFixed(3)}`);
  const sGui = depthScale(CAMADAS.gui.z, CAM.D);
  const sHw = depthScale(CAMADAS.hardware.z, CAM.D);
  if (!(sGui > 1 && sHw < 1)) e.push(`escala aparente não separa as camadas: gui ${sGui.toFixed(3)} · hw ${sHw.toFixed(3)}`);

  const s = slotsPlaca();
  if (s.length !== PLACA.n) e.push(`slotsPlaca devolveu ${s.length} casas, contrato pede ${PLACA.n}`);
  const fora = s.filter(
    (k) => k.u - k.w / 2 < -PLACA.w / 2 + 0.01 || k.u + k.w / 2 > PLACA.w / 2 - 0.01 ||
           k.v - k.h / 2 < -PLACA.h / 2 + PLACA.barra - 0.01 || k.v + k.h / 2 > PLACA.h / 2 - 0.01,
  );
  if (fora.length) e.push(`${fora.length} casa(s) da placa fora da moldura (ou sob a barra de topo)`);
  const b = bandasPlaca();
  if (b.length !== 3) e.push("a placa não tem os TRÊS blocos de `pagina`");

  if (TELINHA !== Telinha) e.push("TELINHA não é o reexport de portaDaVps.Telinha");

  verificaPortaDaVps().forEach((x) => e.push(`portaDaVps: ${x}`));
  return e;
};
