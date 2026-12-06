import React from "react";
import { KIN } from "./fx";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

const RAD = Math.PI / 180;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const PALCO = { w: 560, h: 470 } as const;

export const ZONA = { x: 40, y: 90, w: 560, h: 470 } as const;

export type Modo = "partial" | "full";

export const palcoXY = (modo: Modo): { x: number; y: number; escala: number } =>
  modo === "full" ? { x: 190, y: 94, escala: 1.9 } : { x: ZONA.x, y: ZONA.y, escala: 1 };

export const palcoTransform = (modo: Modo): string => {
  const p = palcoXY(modo);
  return `translate(${p.x} ${p.y}) scale(${p.escala})`;
};

export const paraFrame = (p: { x: number; y: number }, modo: Modo): { x: number; y: number } => {
  const o = palcoXY(modo);
  return { x: o.x + p.x * o.escala, y: o.y + p.y * o.escala };
};

export const CORREIO = {

  recinto: { x: 30, y: 30, w: 350, h: 380, r: 14 },

  porta: { x: 170, y: 120, w: 120, h: 240 },

  fechadura: { x: 275, y: 240, r: 21 },

  pe: { x: 230, y: 372 },

  selo: { x: 290, y: 176, r: 20 },

  caixa: { x: 430, y: 210, w: 110, h: 100, entrada: { x: 436, y: 258 } },

  rele: {
    x: 70, y: 90, w: 230, h: 280,
    bandejas: [
      { x: 88, y: 110, w: 194, h: 50 },
      { x: 88, y: 178, w: 194, h: 50 },
      { x: 88, y: 246, w: 194, h: 50 },
    ],

    boca: { x0: 300, y0: 190, x1: 344, y1: 204, y2: 254, y3: 268 },

    bico: { x: 344, y: 229 },
    tambor: { x: 185, y: 330, r: 30, pas: 6 },

    lacre: { x: 292, y: 98, r: 15 },
  },

  inbox: { x: 36, y: 104, w: 232, h: 250, wAlarga: 460 },

  envA: { x: 60, y: 132, w: 184, h: 126 },
  envB: { x: 272, y: 162, w: 184, h: 126 },

  tarjaA: { x: 78, y: 202, w: 148, h: 44 },
  tarjaB: { x: 290, y: 232, w: 148, h: 44 },

  silhueta: { x: 476, y: 400, tam: 88, olho: { x: 476, y: 372 } },
} as const;

export const fechaduraXY = (abertura = 0): { x: number; y: number } => {
  const P = CORREIO.porta;
  const c = Math.cos(cl(abertura) * 70 * RAD);
  return { x: P.x + (CORREIO.fechadura.x - P.x) * c, y: CORREIO.fechadura.y };
};

export const SCRIM_RECT = { x: 0, y: 40, w: 660, h: 580, fadeL: 0, fadeR: 70, fadeT: 46, fadeB: 46 } as const;

export const SCRIM_OP = 0.88;

export const ScrimCorreio: React.FC<{ op: number }> = ({ op }) => (
  <ScrimBox {...SCRIM_RECT} op={op} />
);

const A0 = { x: CORREIO.fechadura.x + CORREIO.fechadura.r, y: CORREIO.fechadura.y };
const B0 = CORREIO.caixa.entrada;
const MX = (A0.x + B0.x) / 2;
const CIMA = { x: MX, y: (A0.y + B0.y) / 2 - 124 };
const BAIXO = { x: MX, y: (A0.y + B0.y) / 2 + 112 };

export const ANEL_D =
  `M ${A0.x} ${A0.y} Q ${CIMA.x} ${CIMA.y} ${B0.x} ${B0.y} ` +
  `Q ${BAIXO.x} ${BAIXO.y} ${A0.x} ${A0.y}`;

const bez = (a: number, c: number, b: number, t: number) =>
  (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;

export function pontoNoAnel(t: number): { x: number; y: number; ang: number } {
  const u = ((t % 1) + 1) % 1;
  const sobe = u < 0.5;
  const k = sobe ? u * 2 : (u - 0.5) * 2;
  const [p0, c, p1] = sobe ? [A0, CIMA, B0] : [B0, BAIXO, A0];
  const x = bez(p0.x, c.x, p1.x, k);
  const y = bez(p0.y, c.y, p1.y, k);
  const dx = 2 * (1 - k) * (c.x - p0.x) + 2 * k * (p1.x - c.x);
  const dy = 2 * (1 - k) * (c.y - p0.y) + 2 * k * (p1.y - c.y);
  return { x, y, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
}

const LEQUE_ANG = [-27, -13.5, 0, 13.5, 27] as const;
export const LEQUE_N = LEQUE_ANG.length;

export const LEQUE_BICO = CORREIO.rele.bico;

const leqPts = (i: number) => {
  const a = (LEQUE_ANG[i] ?? 0) * RAD;
  const o = LEQUE_BICO;
  return {
    p0: o,
    c: { x: o.x + Math.cos(a) * 320, y: o.y + Math.sin(a) * 320 - 74 },
    p1: { x: o.x + Math.cos(a) * 630, y: o.y + Math.sin(a) * 630 },
  };
};

export const leque_D = (i: number): string => {
  const { p0, c, p1 } = leqPts(i);
  return `M ${p0.x} ${p0.y} Q ${c.x} ${c.y} ${p1.x} ${p1.y}`;
};

export function arcoLeque(i: number, t: number): { x: number; y: number; ang: number } {
  const { p0, c, p1 } = leqPts(i);
  const k = cl(t);
  const dx = 2 * (1 - k) * (c.x - p0.x) + 2 * k * (p1.x - c.x);
  const dy = 2 * (1 - k) * (c.y - p0.y) + 2 * k * (p1.y - c.y);
  return {
    x: bez(p0.x, c.x, p1.x, k),
    y: bez(p0.y, c.y, p1.y, k),
    ang: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
}

export const morfe = (t: number): { opSai: number; opEntra: number; escala: number } => {
  const k = cl(t);
  return {
    opSai: cl(1 - k * 2.2),
    opEntra: cl((k - 0.42) / 0.4),
    escala: 1 - 0.34 * Math.sin(k * Math.PI),
  };
};

export const Arame: React.FC<{
  d: string; cor?: string; sw?: number; op?: number; p?: number;
  fill?: string; fillOp?: number; dash?: string; dashOff?: number;
  halo?: number; cap?: "round" | "butt"; filtro?: string;
}> = ({
  d, cor = KIN.gold, sw = 3, op = 1, p = 1, fill, fillOp = 0,
  dash, dashOff, halo = 3.4, cap = "round", filtro,
}) => {
  const k = cl(p);
  const traco = k < 1
    ? { strokeDasharray: 1000, strokeDashoffset: 1000 * (1 - k) }
    : { strokeDasharray: dash, strokeDashoffset: dashOff };
  return (
    <g filter={filtro}>
      {fill && fillOp > 0 ? <path d={d} fill={fill} fillOpacity={fillOp} stroke="none" /> : null}
      <path
        d={d} fill="none" stroke={cor} strokeOpacity={0.15 * op} strokeWidth={sw * halo}
        strokeLinecap={cap} strokeLinejoin="round" pathLength={1000} {...traco}
      />
      <path
        d={d} fill="none" stroke={cor} strokeOpacity={op} strokeWidth={sw}
        strokeLinecap={cap} strokeLinejoin="round" pathLength={1000} {...traco}
      />
    </g>
  );
};

export const BorraoDefs: React.FC<{ id: string; std: number }> = ({ id, std }) => (
  <filter id={id} x="-70%" y="-70%" width="240%" height="240%">
    <feGaussianBlur stdDeviation={`${Math.max(0.01, std)} 0`} />
  </filter>
);

export const Clarao: React.FC<{
  x: number; y: number; r: number; cor?: string; op: number; id: string;
}> = ({ x, y, r, cor = KIN.gold, op, id }) =>
  op <= 0.004 ? null : (
    <g style={{ mixBlendMode: "screen" }} opacity={op}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={cor} stopOpacity={0.95} />
          <stop offset="40%" stopColor={cor} stopOpacity={0.3} />
          <stop offset="100%" stopColor={cor} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  );

const rr = (x: number, y: number, w: number, hh: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} ` +
  `L ${x + w} ${y + hh - r} Q ${x + w} ${y + hh} ${x + w - r} ${y + hh} ` +
  `L ${x + r} ${y + hh} Q ${x} ${y + hh} ${x} ${y + hh - r} ` +
  `L ${x} ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;

export const Recinto: React.FC<{
  p?: number; sw?: number; op?: number; colapso?: number; respiro?: number; cor?: string;
}> = ({ p = 1, sw = 3, op = 1, colapso = 0, respiro = 0, cor = KIN.gold }) => {
  const R = CORREIO.recinto;
  const cx = R.x + R.w / 2;
  const cy = R.y + R.h / 2;
  const s = (1 - cl(colapso) * 0.94) * (1 + respiro * 0.012);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      <Arame d={rr(R.x, R.y, R.w, R.h, R.r)} cor={cor} sw={sw} op={op * (1 - cl(colapso) * 0.7)} p={p} />
    </g>
  );
};

export type EstadoFechadura = "vazia" | "escura" | "verde";

export const Porta: React.FC<{
  p?: number; abertura?: number; fechadura?: EstadoFechadura; giro?: number; dentes?: number;
  tremor?: number; pulso?: number; luz?: number; op?: number; sw?: number; cor?: string;
  glowId: string;
}> = ({
  p = 1, abertura = 0, fechadura = "escura", giro = 0, dentes = 0,
  tremor = 0, pulso = 0, luz = 0, op = 1, sw = 3, cor = KIN.gold, glowId,
}) => {
  const P = CORREIO.porta;
  const th = cl(abertura) * 70 * RAD;
  const c = Math.cos(th);
  const xf = P.x + P.w * c;
  const dh = P.h * 0.09 * Math.sin(th);
  const folha =
    `M ${P.x} ${P.y} L ${xf} ${P.y + dh} L ${xf} ${P.y + P.h - dh} L ${P.x} ${P.y + P.h} Z`;
  const vao = rr(P.x, P.y, P.w, P.h, 4);
  const s = 1 + cl(pulso) * 0.055;
  const cx = P.x + P.w / 2;
  const cy = P.y + P.h / 2;
  const F = CORREIO.fechadura;
  const fx = P.x + (F.x - P.x) * c;
  const corN = fechadura === "verde" ? KIN.green : cor;
  const nucleo = fechadura === "vazia" ? 0 : fechadura === "verde" ? 0.5 : 0.9;

  const dA = [0.86, 0.42, 0.7, 0.34, 0.62];
  const dB = [0.4, 0.78, 0.36, 0.82, 0.44];
  const k = cl(dentes);

  return (
    <g opacity={op} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      {luz > 0.01 ? (
        <>
          <defs>
            <linearGradient id={`luz-${glowId}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={KIN.gold} stopOpacity={0.02} />
              <stop offset="100%" stopColor={KIN.gold} stopOpacity={0.34 * cl(luz)} />
            </linearGradient>
          </defs>
          <rect
            x={xf} y={P.y + dh} width={Math.max(0, P.x + P.w - xf)} height={P.h - dh * 2}
            fill={`url(#luz-${glowId})`}
          />
        </>
      ) : null}
      <Arame d={vao} cor={cor} sw={sw * 0.8} op={0.5} p={p} />
      <Arame d={folha} cor={cor} sw={sw} op={0.95} p={p} fill={KIN.bg} fillOp={0.42} />
      <Arame
        d={`M ${xf} ${P.y + dh} L ${xf} ${P.y + P.h - dh}`}
        cor={cor} sw={sw * 1.2} op={0.95} p={p} cap="butt"
      />
      {[0.2, 0.8].map((t, i) => (
        <rect
          key={i}
          x={P.x - sw * 1.4} y={P.y + P.h * t - sw * 2.2}
          width={sw * 4} height={sw * 4.4} rx={sw}
          fill={KIN.bg} fillOpacity={0.8} stroke={cor} strokeOpacity={0.8 * p} strokeWidth={sw * 0.7}
        />
      ))}

      <g transform={`translate(${fx + tremor} ${F.y})`} opacity={p < 0.6 ? 0 : 1}>
        <circle r={F.r * 1.9} fill="none" stroke={corN} strokeOpacity={0.1} strokeWidth={sw * 1.6} />
        <circle r={F.r} fill={KIN.bg} fillOpacity={0.55 + nucleo * 0.4} stroke={corN} strokeWidth={sw} />
        {fechadura === "vazia" ? null : (
          <>
            <g transform={`rotate(${giro * 360})`}>
              <circle r={F.r * 0.34} fill={corN} fillOpacity={0.75} />
              <path
                d={`M ${-F.r * 0.17} ${F.r * 0.22} L ${-F.r * 0.3} ${F.r * 0.74} ` +
                   `L ${F.r * 0.3} ${F.r * 0.74} L ${F.r * 0.17} ${F.r * 0.22} Z`}
                fill={corN} fillOpacity={0.75}
              />
            </g>
            <g transform={`translate(0 ${F.r * 1.34})`}>
              {dA.map((a, i) => {
                const v = a + (dB[i]! - a) * k;
                const px = -F.r * 0.88 + i * (F.r * 0.44);
                return (
                  <line
                    key={i}
                    x1={px} y1={0} x2={px} y2={v * F.r * 0.86}
                    stroke={corN} strokeWidth={sw * 0.85} strokeLinecap="round"
                  />
                );
              })}
            </g>
          </>
        )}
      </g>
    </g>
  );
};

export const Selo: React.FC<{
  p?: number; op?: number; cor?: string; glowId: string;
}> = ({ p = 0, op = 1, cor = KIN.gold, glowId }) => {
  const S = CORREIO.selo;
  const k = cl(p);
  const meia = (dir: 1 | -1) =>
    `M 0 ${-S.r} A ${S.r} ${S.r} 0 0 ${dir > 0 ? 1 : 0} 0 ${S.r} Z`;
  const cai = (dir: 1 | -1, i: number) => {
    const e = k * k;
    const rot = dir * (38 + i * 22) * k;
    const bx = dir * 24 * k;
    const by = (150 + i * 40) * e;
    return { rot, bx, by, fade: 1 - cl((k - 0.62) / 0.38) };
  };
  return (
    <g opacity={op} transform={`translate(${S.x} ${S.y})`}>
      <rect
        x={-S.r * 1.9} y={-S.r * 0.36} width={S.r * 3.8} height={S.r * 0.72} rx={3}
        fill={cor} fillOpacity={0.16 * (1 - k)} stroke={cor} strokeOpacity={0.7 * (1 - k)}
        strokeWidth={2.2}
      />
      {([-1, 1] as const).map((dir, i) => {
        const c = cai(dir, i);
        if (c.fade <= 0.01) return null;
        return (
          <g key={i} opacity={c.fade}>
            <defs><BorraoDefs id={`selo-${glowId}-${i}`} std={k > 0.02 ? 2 + k * 5 : 0.01} /></defs>
            <g
              transform={`translate(${c.bx} ${c.by}) rotate(${c.rot})`}
              filter={k > 0.05 ? `url(#selo-${glowId}-${i})` : undefined}
            >
              <path d={meia(dir)} fill={cor} fillOpacity={0.2} stroke={cor} strokeWidth={2.6} />
              {[0, 1, 2].map((j) => (
                <line
                  key={j}
                  x1={dir * S.r * 0.28} y1={-S.r * 0.5 + j * S.r * 0.5}
                  x2={dir * S.r * 0.72} y2={-S.r * 0.5 + j * S.r * 0.5}
                  stroke={cor} strokeOpacity={0.72} strokeWidth={2} strokeLinecap="round"
                />
              ))}
            </g>
          </g>
        );
      })}
    </g>
  );
};

export const Envelope: React.FC<{
  x: number; y: number; w: number; ang?: number; vista?: "perfil" | "frente";
  abertura?: number; lacre?: number; blur?: number; op?: number; escala?: number;
  cor?: string; corLacre?: string; glowId: string;
}> = ({
  x, y, w, ang = 0, vista = "perfil", abertura = 0, lacre = 0, blur = 0, op = 1,
  escala = 1, cor = KIN.gold, corLacre = KIN.gold, glowId,
}) => {
  const hh = w * 0.685;
  const corpo = rr(-w / 2, -hh / 2, w, hh, w * 0.045);
  const a = cl(abertura);

  const fundo = vista === "frente" ? 0.44 : 0.52;
  const vy = (-hh / 2) + hh * fundo * (1 - a) - hh * 0.46 * a;
  const aba = `M ${-w / 2} ${-hh / 2} L 0 ${vy} L ${w / 2} ${-hh / 2}`;
  const sw = Math.max(2, w * 0.026);

  return (
    <g opacity={op} transform={`translate(${x} ${y}) rotate(${ang}) scale(${escala})`}>
      {blur > 0.15 ? <defs><BorraoDefs id={`mb-${glowId}`} std={blur} /></defs> : null}
      <g filter={blur > 0.15 ? `url(#mb-${glowId})` : undefined}>
        <Arame d={corpo} cor={cor} sw={sw} fill={KIN.bg} fillOp={0.5} />
        <Arame d={aba} cor={cor} sw={sw} op={0.92} cap="round" />
        {vista === "frente" ? (
          <>
            <rect
              x={-w * 0.402} y={hh * 0.056} width={w * 0.804} height={hh * 0.349}
              rx={3} fill="none" stroke={cor} strokeOpacity={0.34} strokeWidth={sw * 0.7}
            />
          </>
        ) : null}
        {lacre > 0.01 ? (
          <g opacity={cl(lacre)}>
            <circle
              cx={0} cy={vista === "frente" ? -hh * 0.02 : hh * 0.06} r={w * 0.085}
              fill={corLacre} fillOpacity={0.28} stroke={corLacre} strokeWidth={sw * 0.9}
            />
          </g>
        ) : null}
      </g>
    </g>
  );
};

export const Chave: React.FC<{
  x: number; y: number; tam: number; ang?: number; solda?: number; faisca?: number;
  blur?: number; op?: number; brilho?: number; cor?: string; glowId: string;

  offCabeca?: number; offDentes?: number;
}> = ({
  x, y, tam, ang = 0, solda = 1, faisca = 0, blur = 0, op = 1, brilho = 0,
  cor = KIN.gold, glowId, offCabeca = 0, offDentes = 0,
}) => {
  const s = cl(solda);
  const gap = (1 - s) * tam * 0.34;
  const rCab = tam * 0.19;
  const sw = Math.max(2.2, tam * 0.05);
  const xCab = -tam * 0.5 + rCab;
  const xPonta = tam * 0.5;
  const junta = xCab + rCab;

  return (
    <g opacity={op} transform={`translate(${x} ${y}) rotate(${ang})`}>
      {blur > 0.15 ? <defs><BorraoDefs id={`mbk-${glowId}`} std={blur} /></defs> : null}
      <g filter={blur > 0.15 ? `url(#mbk-${glowId})` : undefined}>
        <g transform={`translate(${-gap + offCabeca} 0)`}>
          <Arame
            d={rr(xCab - rCab, -rCab * 0.72, rCab * 2, rCab * 1.44, 2)}
            cor={cor} sw={sw * 0.8} fill={KIN.bg} fillOp={0.5}
          />
          <Arame
            d={`M ${xCab - rCab} ${-rCab * 0.72} L ${xCab} ${rCab * 0.06} L ${xCab + rCab} ${-rCab * 0.72}`}
            cor={cor} sw={sw * 0.72} op={0.9}
          />
        </g>
        <g transform={`translate(${gap + offDentes} 0)`}>
          <line
            x1={junta} y1={0} x2={xPonta} y2={0}
            stroke={cor} strokeWidth={sw} strokeLinecap="round" opacity={s < 0.4 ? 0.35 : 1}
          />
          {[0, 1, 2].map((i) => (
            <line
              key={i}
              x1={xPonta - i * tam * 0.11} y1={0}
              x2={xPonta - i * tam * 0.11} y2={tam * (0.15 - i * 0.035)}
              stroke={cor} strokeWidth={sw * 0.85} strokeLinecap="round"
            />
          ))}
        </g>
        {faisca > 0.01 ? (
          <g opacity={cl(faisca)}>
            <circle cx={junta} cy={0} r={sw * 1.5} fill={KIN.paper} />
            <circle cx={junta} cy={0} r={sw * 4.4} fill={KIN.gold} fillOpacity={0.28} />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const t = i * 60 * RAD;
              const d = sw * (3.2 + rnd(i) * 4.4) * cl(faisca);
              return (
                <line
                  key={i}
                  x1={junta + Math.cos(t) * sw * 1.4} y1={Math.sin(t) * sw * 1.4}
                  x2={junta + Math.cos(t) * d} y2={Math.sin(t) * d}
                  stroke={KIN.paper} strokeOpacity={0.85} strokeWidth={sw * 0.4} strokeLinecap="round"
                />
              );
            })}
          </g>
        ) : null}
        {brilho > 0.01 ? (
          <circle cx={0} cy={0} r={tam * 0.55} fill={cor} fillOpacity={0.1 * cl(brilho)} />
        ) : null}
      </g>
    </g>
  );
};

export const CaixaDeCorreio: React.FC<{
  p?: number; abre?: number; aceso?: number; op?: number; sw?: number; cor?: string;
}> = ({ p = 1, abre = 0, aceso = 0, op = 1, sw = 3, cor = KIN.gold }) => {
  const C = CORREIO.caixa;
  const topo = C.y + 30;
  const corpo =
    `M ${C.x} ${C.y + C.h} L ${C.x} ${topo} ` +
    `Q ${C.x} ${C.y} ${C.x + C.w / 2} ${C.y} Q ${C.x + C.w} ${C.y} ${C.x + C.w} ${topo} ` +
    `L ${C.x + C.w} ${C.y + C.h} Z`;
  const pe = `M ${C.x + C.w * 0.5} ${C.y + C.h} L ${C.x + C.w * 0.5} ${C.y + C.h + 34}`;
  const a = cl(abre);
  return (
    <g opacity={op}>
      <Arame d={corpo} cor={cor} sw={sw} p={p} fill={KIN.bg} fillOp={0.42} />
      <Arame d={pe} cor={cor} sw={sw * 0.8} p={p} op={0.6} cap="butt" />
      <g transform={`translate(${C.entrada.x} ${C.entrada.y})`}>
        <rect x={-8} y={-22} width={14} height={44} rx={3} fill={KIN.bg} fillOpacity={0.85}
          stroke={cor} strokeWidth={sw * 0.8} />
        <g transform={`translate(-8 -22) rotate(${-a * 62})`}>
          <rect x={0} y={-8} width={17} height={8} rx={2} fill={cor} fillOpacity={0.3}
            stroke={cor} strokeWidth={sw * 0.7} />
        </g>
      </g>
      {aceso > 0.01 ? (
        <circle
          cx={C.x + C.w / 2} cy={C.y + C.h * 0.55} r={C.w * 0.62}
          fill={cor} fillOpacity={0.1 * cl(aceso)}
        />
      ) : null}
    </g>
  );
};

export const CaixaDeEntrada: React.FC<{
  p?: number; alarga?: number; op?: number; sw?: number; cor?: string;
}> = ({ p = 1, alarga = 0, op = 1, sw = 3, cor = KIN.gold }) => {
  const I = CORREIO.inbox;
  const w = I.w + (I.wAlarga - I.w) * cl(alarga);
  const y1 = I.y + I.h;
  const d =
    `M ${I.x + w * 0.34} ${I.y} L ${I.x} ${I.y} L ${I.x} ${y1} L ${I.x + w} ${y1} ` +
    `L ${I.x + w} ${I.y} L ${I.x + w * 0.66} ${I.y}`;
  return (
    <g opacity={op}>
      <Arame d={d} cor={cor} sw={sw} p={p} op={0.85} />
      <Arame
        d={`M ${I.x + 16} ${y1 - 16} L ${I.x + w - 16} ${y1 - 16}`}
        cor={cor} sw={sw * 0.7} op={0.4} p={p} cap="butt"
      />
    </g>
  );
};

type Cel = { x: number; y: number; w: number; hh: number };
const CELULAS_ORD: Cel[] = (() => {
  const out: Cel[] = [];
  for (let s = 0; s < 3; s++) {
    for (let i = 0; i < 4; i++) out.push({ x: 0.2 + s * 0.3, y: 0.2 + i * 0.2, w: 0.115, hh: 0.175 });
  }
  out.push({ x: 0.35, y: 0.4, w: 0.15, hh: 0.175 });
  out.push({ x: 0.65, y: 0.6, w: 0.15, hh: 0.175 });
  return out;
})();

export const Tarja: React.FC<{
  x: number; y: number; w: number; h: number;
  placa?: number; degrade?: number; pulso?: number; op?: number; glowId: string;
}> = ({ x, y, w, h, placa = 0, degrade = 0, pulso = 0, op = 1, glowId }) => {
  const pl = cl(placa);
  const dg = cl(degrade);
  const cor = dg > 0.5 ? KIN.ink : KIN.gold;
  const dx = -(w + 34) * (1 - pl);
  const s = 1 + cl(pulso) * 0.07;
  return (
    <g opacity={op} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s}) translate(${-x - w / 2} ${-y - h / 2})`}>
      <defs>
        <clipPath id={`tj-${glowId}`}>
          <rect x={x} y={y} width={w} height={h} rx={3} />
        </clipPath>
      </defs>
      <rect
        x={x} y={y} width={w} height={h} rx={3}
        fill="none" stroke={KIN.gold} strokeOpacity={0.38 * (1 - dg)} strokeWidth={2.2}
      />
      <g clipPath={`url(#tj-${glowId})`}>
        <rect
          x={x + dx} y={y} width={w} height={h} rx={3}
          fill={KIN.gold} fillOpacity={0.2 * pl * (1 - dg)}
          stroke={KIN.gold} strokeOpacity={0.85 * pl * (1 - dg)} strokeWidth={2.6}
        />
        {CELULAS_ORD.map((c, i) => {
          const vis = Math.max(pl * (1 - dg), dg);
          if (vis <= 0.01) return null;
          const jx = (rnd(i) - 0.5) * w * 0.16 * dg;
          const jy = (rnd(i + 31) - 0.5) * h * 0.34 * dg;
          const rot = (rnd(i + 61) * 2 - 1) * 6 * dg;
          const cw = c.w * w * (1 + (rnd(i + 91) - 0.5) * 0.5 * dg);
          const ch = c.hh * h;
          const px = x + dx * (1 - dg) + c.x * w + jx;
          const py = y + c.y * h + jy;
          return (
            <rect
              key={i}
              x={px - cw / 2} y={py - ch / 2} width={cw} height={ch} rx={1.4}
              fill={cor} fillOpacity={(0.92 - dg * 0.2) * vis}
              transform={`rotate(${rot} ${px} ${py})`}
            />
          );
        })}
      </g>
    </g>
  );
};

export const Rele: React.FC<{
  montagem?: number; bandejas?: [number, number, number]; tambor?: number; blurPas?: number;
  lacre?: number; encolhe?: number; op?: number; sw?: number; cor?: string;
}> = ({
  montagem = 1, bandejas = [0, 0, 0], tambor = 0, blurPas = 0, lacre = 0, encolhe = 0,
  op = 1, sw = 3.2, cor = KIN.gold,
}) => {
  const R = CORREIO.rele;
  const m = cl(montagem);
  const cx = R.x + R.w / 2;
  const cy = R.y + R.h / 2;
  const esc = 1 - cl(encolhe);

  const jan = (a: number, b: number) => cl((m - a) / (b - a));
  const B = CORREIO.rele.boca;
  const bocaD = `M ${B.x0} ${B.y0} L ${B.x1} ${B.y1} L ${B.x1} ${B.y2} L ${B.x0} ${B.y3} Z`;

  return (
    <g
      opacity={op * (encolhe > 0.985 ? 0 : 1)}
      transform={`translate(${cx} ${cy}) scale(${esc}) translate(${-cx} ${-cy})`}
    >
      <g opacity={jan(0, 0.22)}>
        <Arame d={rr(R.x, R.y, R.w, R.h, 12)} cor={cor} sw={sw} fill={KIN.bg} fillOp={0.44} />
      </g>
      {R.bandejas.map((b, i) => {
        const p = jan(0.12 + i * 0.17, 0.46 + i * 0.17);
        if (p <= 0.01) return null;
        const lit = cl(bandejas[i] ?? 0);
        const bw = b.w * (0.62 + 0.38 * p);
        const bx = b.x + (b.w - bw) / 2;
        return (
          <g key={i} opacity={p}>
            <Arame
              d={rr(bx, b.y, bw, b.h, 5)} cor={cor} sw={sw * 0.85}
              fill={cor} fillOp={0.06 + lit * 0.2}
            />
            <Arame
              d={`M ${bx + 12} ${b.y + b.h - 9} L ${bx + bw - 12} ${b.y + b.h - 9}`}
              cor={cor} sw={sw * 0.6} op={0.3 + lit * 0.6} cap="butt"
            />
          </g>
        );
      })}
      <g opacity={jan(0.5, 0.78)}>
        <Arame d={bocaD} cor={cor} sw={sw * 0.9} fill={KIN.bg} fillOp={0.45} />
      </g>
      <g opacity={jan(0.62, 0.92)} transform={`translate(${R.tambor.x} ${R.tambor.y})`}>
        <circle r={R.tambor.r} fill={KIN.bg} fillOpacity={0.5} stroke={cor} strokeWidth={sw * 0.9} />
        {[0, 1, 2].map((g) => {
          const ghost = g > 0;
          const off = g * (5 + blurPas * 13);
          const opG = ghost ? 0.3 * blurPas * (1 - (g - 1) * 0.5) : 1;
          if (opG <= 0.01) return null;
          return (
            <g key={g} opacity={opG} transform={`rotate(${tambor * 360 - off})`}>
              {Array.from({ length: R.tambor.pas }, (_, i) => {
                const t = (i * 360) / R.tambor.pas * RAD;
                return (
                  <line
                    key={i}
                    x1={Math.cos(t) * R.tambor.r * 0.3} y1={Math.sin(t) * R.tambor.r * 0.3}
                    x2={Math.cos(t) * R.tambor.r * 0.92} y2={Math.sin(t) * R.tambor.r * 0.92}
                    stroke={cor} strokeWidth={sw * 0.75} strokeLinecap="round"
                  />
                );
              })}
            </g>
          );
        })}
      </g>
      {lacre > 0.01 ? (
        <g opacity={cl(lacre)} transform={`translate(${R.lacre.x} ${R.lacre.y})`}>
          <circle r={R.lacre.r} fill={cor} fillOpacity={0.3} stroke={cor} strokeWidth={sw * 0.9} />
          <circle r={R.lacre.r * 2.4} fill={cor} fillOpacity={0.1 * cl(lacre)} />
          <circle r={R.lacre.r * 0.3} fill={cor} fillOpacity={0.85} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const t = i * 45 * RAD;
            return (
              <line
                key={i}
                x1={Math.cos(t) * R.lacre.r * 0.48} y1={Math.sin(t) * R.lacre.r * 0.48}
                x2={Math.cos(t) * R.lacre.r * 0.78} y2={Math.sin(t) * R.lacre.r * 0.78}
                stroke={cor} strokeWidth={sw * 0.55} strokeLinecap="round"
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

export const SilhuetaLeitora: React.FC<{ op?: number; cor?: string; peso?: number }> = ({
  op = 1, cor = KIN.gold, peso = 1.7,
}) => (
  <Glifo
    nome="silhueta" cor={cor} tam={CORREIO.silhueta.tam}
    x={CORREIO.silhueta.x} y={CORREIO.silhueta.y} peso={peso} opacidade={op}
  />
);

export const Olhar: React.FC<{
  para: { x: number; y: number }; p?: number; op?: number; cor?: string;
}> = ({ para, p = 1, op = 1, cor = KIN.cyan }) => {
  const o = CORREIO.silhueta.olho;
  const k = cl(p);
  const x = o.x + (para.x - o.x) * k;
  const y = o.y + (para.y - o.y) * k;
  return (
    <g opacity={op}>
      <line
        x1={o.x} y1={o.y} x2={x} y2={y}
        stroke={cor} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="7 8" strokeLinecap="round"
      />
      {k > 0.96 ? <circle cx={para.x} cy={para.y} r={4.4} fill={cor} fillOpacity={0.8} /> : null}
    </g>
  );
};
