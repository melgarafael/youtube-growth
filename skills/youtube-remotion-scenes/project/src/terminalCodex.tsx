import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, GlowDefs, KIN, OUT, PISO, SNAP, SUCK } from "./fx";
import { Glifo } from "./glifosV2";
import { Tr } from "./kitEnxameLoja";
import { LAJE } from "./lajeVps";
import { Telinha } from "./portaDaVps";

export const TC = {

  nucleo: {
    d: 96,
    arestas: 12,
    sw: 3,
    hzRespira: 0.6,
    hzTrabalha: 0.45,
    brilhoTrabalha: 0.45,
    amp: 0.045,
    cor: KIN.cyan,
    corCheio: KIN.gold,
  },

  moldura: {
    ratio: 1.497,
    sw: 2.6,
    fill: "#05070A",
    cor: KIN.gold,
    r: 4,
    pad: 12,
  },

  berco: { fill: KIN.bg, op: 0.88, r: 6, sw: 1.4, margemQuadro: 16 },

  arreio: { costelas: 6, folga: 24, sw: 2.6, comp: 44, cor: KIN.gold },

  pista: { sw: 2.2, cabecaR: 3.6, gap: 10 },
  trilho: { sw: 3, cor: KIN.gold },
  varredura: { sw: 3, cor: KIN.cyan },

  cursor: { wFr: 0.085, hFr: 0.2, cor: KIN.green, hz: 1.6, hzLento: 0.8 },

  linhas: { n: 3, sw: 1.6, op: 0.3, cor: KIN.cyan },

  keycap: { tam: 72, r: 8, sw: 2.4, curso: 10, repouso: 4, cor: KIN.gold },

  piso: PISO,
} as const;

export type EstadoNucleo = "nasce" | "respira" | "trabalha" | "cheio" | "suga" | "apaga";
export type EstadoMoldura = "vazio" | "chega" | "parada" | "acesa" | "trabalha" | "entrega";

export const TC_GLOW = "tc-glow";
export const TerminalDefs: React.FC<{ std?: number }> = ({ std = 3.4 }) => (
  <defs>
    <GlowDefs id={TC_GLOW} std={std} />
  </defs>
);
export const glowUrl = `url(#${TC_GLOW})`;

export const ilhaGeo = (x: number, y: number, w: number, h: number, m = 14) => ({
  x0: x + m, y0: y + m, x1: x + w - m, y1: y + h - m,
  w: w - 2 * m, h: h - 2 * m, cx: x + w / 2, cy: y + h / 2,
});
export type IlhaGeo = ReturnType<typeof ilhaGeo>;

export const moldGeo = (x: number, y: number, w: number, h?: number) => {
  const hh = h ?? w / TC.moldura.ratio;
  return { x, y, w, h: hh, x0: x - w / 2, y0: y - hh / 2, x1: x + w / 2, y1: y + hh / 2 };
};
export type MoldGeo = ReturnType<typeof moldGeo>;

export const nucleoNaMoldura = (g: MoldGeo) => ({ x: g.x, y: g.y });

export const respiro = (frame: number, fps: number, hz: number, amp = TC.nucleo.amp) =>
  1 + amp * Math.sin((2 * Math.PI * hz * frame) / fps);

export const pulsoDoEstado = (estado: EstadoNucleo) =>
  estado === "trabalha"
    ? { hz: TC.nucleo.hzTrabalha, brilho: TC.nucleo.brilhoTrabalha }
    : estado === "apaga"
      ? { hz: TC.nucleo.hzTrabalha, brilho: 0.18 }
      : { hz: TC.nucleo.hzRespira, brilho: 1 };

const V: [number, number, number][] = [
  [0, -1.06, 0.08], [1.04, 0.05, -0.1], [0.1, 0.02, 1.12],
  [-1.1, -0.06, 0.05], [-0.06, 0.03, -1.05], [0.06, 1.08, -0.04],
];
const E: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [5, 1], [5, 2], [5, 3], [5, 4],
  [1, 2], [2, 3], [3, 4], [4, 1],
];

export const nucleoPontos = (d: number, giro = 0) => {
  const r = d / 2, cg = Math.cos(giro), sg = Math.sin(giro);
  const tilt = 0.32, ct = Math.cos(tilt), st = Math.sin(tilt);
  return V.map(([x, y, z]) => {
    const X = x * cg + z * sg, Z = -x * sg + z * cg;
    const Y = y * ct - Z * st, Zp = y * st + Z * ct;
    return { x: X * r, y: Y * r, z: Zp };
  });
};

export const Nucleo: React.FC<{
   x: number; y: number;
  d?: number;
  estado?: EstadoNucleo;
   hz?: number;
   p?: number;
   giro?: number;
   escala?: number;
   aneis?: number;
  cor?: string;
   halo?: string;
  op?: number;
  sw?: number;
}> = ({ x, y, d = TC.nucleo.d, estado = "respira", hz, p = 1, giro = 0, escala = 1, aneis = 0,
       cor = TC.nucleo.cor, halo, op = 1, sw = TC.nucleo.sw }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (p <= 0.001 || op <= 0.005) return null;
  const est = pulsoDoEstado(estado);
  const s = respiro(frame, fps, hz ?? est.hz) * escala * (estado === "nasce" ? 0.6 + 0.4 * p : 1);
  const brilho = est.brilho;
  const pts = nucleoPontos(d, giro);
  const dPath = E.map(([a, b]) => {
    const A = pts[a]!, B = pts[b]!;
    return `M${A.x.toFixed(2)} ${A.y.toFixed(2)} L${B.x.toFixed(2)} ${B.y.toFixed(2)}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      {halo ? (
        <circle r={d * 0.62} fill="none" stroke={halo} strokeWidth={2}
                strokeOpacity={0.22 * brilho} filter={glowUrl} />
      ) : null}
      <circle r={d * 0.3} fill={cor} opacity={0.1 * brilho} filter={glowUrl} />
      <Tr d={dPath} cor={cor} sw={sw} draw={p} halo={3.2} op={brilho} />
      {aneis > 0 &&
        Array.from({ length: Math.ceil(aneis) }, (_, i) => {
          const a = Math.max(0, Math.min(1, aneis - i));
          return (
            <circle key={i} r={d * (0.12 + i * 0.075)} fill="none" stroke={cor}
                    strokeWidth={1.8} strokeOpacity={0.75 * a * brilho} filter={glowUrl} />
          );
        })}
    </g>
  );
};

export const Bico: React.FC<{
  x: number; y: number; ang: number; comp?: number;
   fagulhas?: number;
   desenha?: number;
  op?: number; sw?: number;
}> = ({ x, y, ang, comp = 46, fagulhas = 0, desenha = 0, op = 1, sw = 3 }) => {
  const frame = useCurrentFrame();
  if (op <= 0.005) return null;
  const cor = desenha > 0.5 ? KIN.gold : KIN.cyan;
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`} opacity={op}>
      <line x1={0} y1={0} x2={comp} y2={0} stroke={cor} strokeWidth={sw * 2.4}
            strokeOpacity={0.16} strokeLinecap="round" />
      <line x1={0} y1={0} x2={comp} y2={0} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <circle cx={comp} cy={0} r={3 + 2.4 * desenha} fill={cor}
              opacity={0.55 + 0.45 * desenha} filter={glowUrl} />
      {fagulhas > 0.01 &&
        Array.from({ length: 5 }, (_, i) => {
          const t = ((frame + i * 7) % 22) / 22;
          return (
            <circle key={i} cx={comp + 6 + t * 30} cy={(i - 2) * 4 + t * 20} r={3.2 * (1 - t)}
                    fill={KIN.cyan} opacity={fagulhas * (1 - t) * 0.95} filter={glowUrl} />
          );
        })}
    </g>
  );
};

export { Telinha };

export const Moldura: React.FC<{
   x: number; y: number; w: number; h?: number;
  estado?: EstadoMoldura;
   p?: number;
   perspectiva?: boolean;
   linhas?: number;
   celulas?: number;
   contador?: number;
  cor?: string; op?: number; sw?: number;
  children?: React.ReactNode;
}> = ({ x, y, w, h, estado = "parada", p = 1, perspectiva = false, linhas, celulas = 0,
        contador = 0, cor = TC.moldura.cor, op = 1, sw = TC.moldura.sw, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (p <= 0.001 || op <= 0.005 || estado === "vazio") return null;
  const g = moldGeo(x, y, w, h);
  const trabalhando = estado === "trabalha" || estado === "acesa";

  const nascendo = estado === "chega";
  const lin = linhas ?? (trabalhando ? 1 : 0);
  const hz = trabalhando ? TC.cursor.hz : TC.cursor.hzLento;
  const piscando = Math.sin((2 * Math.PI * hz * frame) / fps) > 0 ? 1 : 0;
  const cursorOp = trabalhando ? 0.55 + 0.45 * piscando : piscando;
  const cw = g.w * TC.cursor.wFr, ch = g.h * TC.cursor.hFr;
  const cx = trabalhando
    ? g.x0 + TC.moldura.pad + ((frame * 3.2) % Math.max(1, g.w - 2 * TC.moldura.pad - cw))
    : g.x0 + TC.moldura.pad;
  if (perspectiva) {

    const skew = g.w * LAJE.skew;
    return (
      <g opacity={op}>
        <Telinha x={g.x} y={g.y} w={g.w} h={g.h} cursor={0} p={p} cor={cor}
                 fillOp={nascendo ? 0.12 : 1} glow={glowUrl} />
        {lin > 0.01 && <LinhasGlifo x0={g.x0 + TC.moldura.pad} x1={g.x1 - TC.moldura.pad}
                                    y={g.y + g.h * 0.16} h={g.h * 0.5} t={lin} />}
        {!nascendo && (
          <Cursor x={g.x0 + skew * 0.9 + 10} y={g.y0 + 8} w={cw} h={ch}
                  op={cursorOp * Math.min(1, p * 1.5)} />
        )}
        {children}
      </g>
    );
  }
  const r = TC.moldura.r;
  const d = `M${g.x0 + r} ${g.y0} H${g.x1 - r} Q${g.x1} ${g.y0} ${g.x1} ${g.y0 + r} V${g.y1 - r}` +
            ` Q${g.x1} ${g.y1} ${g.x1 - r} ${g.y1} H${g.x0 + r} Q${g.x0} ${g.y1} ${g.x0} ${g.y1 - r}` +
            ` V${g.y0 + r} Q${g.x0} ${g.y0} ${g.x0 + r} ${g.y0} Z`;
  return (
    <g opacity={op}>
      <rect x={g.x0} y={g.y0} width={g.w} height={g.h} rx={r} fill={TC.moldura.fill}
            opacity={(nascendo ? 0.12 : 1) * Math.min(1, p * 1.6)} />
      <Tr d={d} cor={cor} sw={sw} draw={p} halo={3} />
      {lin > 0.01 && <LinhasGlifo x0={g.x0 + TC.moldura.pad} x1={g.x1 - TC.moldura.pad}
                                  y={g.y0 + g.h * 0.5} h={g.h * 0.34} t={lin} />}
      {celulas > 0.01 && (
        <g>
          {[0, 1, 2].map((i) => {
            const passo = Math.floor((frame / (fps * 0.8)) % 3);
            return (
              <rect key={i} x={g.x0 + TC.moldura.pad + i * (g.w * 0.2)} y={g.y1 - TC.moldura.pad - 10}
                    width={g.w * 0.16} height={8} rx={2} fill={KIN.gold}
                    opacity={celulas * (i === passo ? 0.95 : 0.28)} />
            );
          })}
        </g>
      )}
      {contador > 0.01 &&
        Array.from({ length: 6 }, (_, i) => {
          const t = ((frame * 1.6 + i * 9) % 54) / 54;
          return (
            <rect key={i} x={g.x1 - 8} y={g.y1 - 6 - t * (g.h - 12)} width={5} height={3} rx={1}
                  fill={KIN.gold} opacity={contador * (1 - t) * 0.9} />
          );
        })}
      {!nascendo && <Cursor x={cx} y={g.y0 + TC.moldura.pad} w={cw} h={ch} op={cursorOp * Math.min(1, p * 1.5)} />}
      {children}
    </g>
  );
};

export const Cursor: React.FC<{ x: number; y: number; w: number; h: number; op?: number; cor?: string }> =
  ({ x, y, w, h, op = 1, cor = TC.cursor.cor }) =>
    op <= 0.005 ? null : <rect x={x} y={y} width={w} height={h} fill={cor} opacity={op} filter={glowUrl} />;

export const LinhasGlifo: React.FC<{
  x0: number; x1: number; y: number; h: number; t?: number; n?: number; cor?: string; op?: number;
}> = ({ x0, x1, y, h, t = 1, n = TC.linhas.n, cor = TC.linhas.cor, op = TC.linhas.op }) => {
  const frame = useCurrentFrame();
  if (t <= 0.01) return null;
  const w = x1 - x0, passo = h / Math.max(1, n);
  return (
    <g opacity={op * Math.min(1, t * 1.4)}>
      {Array.from({ length: n }, (_, i) => {
        const vel = 0.9 + i * 0.35;
        const larg = w * (0.32 + 0.22 * ((i * 7) % 3));
        const px = x0 + (((frame * vel + i * 31) % (w + larg)) - larg);
        const segs = Math.max(2, Math.round(larg / 14));
        return (
          <g key={i}>
            {Array.from({ length: segs }, (_, j) => {
              const sx = px + j * 14;
              if (sx < x0 - 12 || sx > x1) return null;
              const cw = 6 + ((i + j) % 3) * 3;
              return (
                <line key={j} x1={Math.max(x0, sx)} y1={y + passo * (i + 0.5)}
                      x2={Math.min(x1, sx + cw)} y2={y + passo * (i + 0.5)}
                      stroke={cor} strokeWidth={TC.linhas.sw} strokeLinecap="round" />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

export const Berco: React.FC<{
   x: number; y: number; w: number; h: number;
   p?: number;
   op?: number;
  r?: number; cor?: string; contorno?: boolean;
}> = ({ x, y, w, h, p = 1, op = TC.berco.op, r = TC.berco.r, cor = TC.berco.fill, contorno = true }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const dy = interpolate(p, [0, 1], [-h * 0.35, 0], { ...clamp, easing: SUCK });
  return (
    <g transform={`translate(0 ${dy})`} opacity={Math.min(1, p * 1.6)}>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={cor} opacity={op} />
      {contorno && (
        <rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke={KIN.gold}
              strokeWidth={TC.berco.sw} strokeOpacity={0.22 * op} />
      )}
    </g>
  );
};

export const Arreio: React.FC<{
   g: MoldGeo;
   p?: number;
  folga?: number; comp?: number; cor?: string; sw?: number; op?: number;
}> = ({ g, p = 1, folga = TC.arreio.folga, comp = TC.arreio.comp, cor = TC.arreio.cor,
        sw = TC.arreio.sw, op = 1 }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const t = interpolate(p, [0, 1], [0, 1], { ...clamp, easing: SNAP });
  const rx = g.w / 2 + folga, ry = g.h / 2 + folga;
  return (
    <g opacity={op}>
      {Array.from({ length: TC.arreio.costelas }, (_, i) => {
        const a = (i / TC.arreio.costelas) * Math.PI * 2 + Math.PI / 6;
        const ux = Math.cos(a), uy = Math.sin(a);
        const fora = 420 * (1 - t);
        const bx = g.x + ux * rx + ux * fora, by = g.y + uy * ry + uy * fora;
        const px = -uy * (comp / 2), py = ux * (comp / 2);
        const d = `M${(bx + px).toFixed(1)} ${(by + py).toFixed(1)} L${(bx - px).toFixed(1)} ${(by - py).toFixed(1)}`;
        const gancho = `M${(bx + px).toFixed(1)} ${(by + py).toFixed(1)} l${(-ux * 10).toFixed(1)} ${(-uy * 10).toFixed(1)}` +
                       ` M${(bx - px).toFixed(1)} ${(by - py).toFixed(1)} l${(-ux * 10).toFixed(1)} ${(-uy * 10).toFixed(1)}`;
        return (
          <g key={i} opacity={interpolate(t, [0, 0.15], [0, 1], clamp)}>
            <Tr d={d} cor={cor} sw={sw} halo={3.2} />
            <Tr d={gancho} cor={cor} sw={sw * 0.8} halo={2.6} op={0.8} />
          </g>
        );
      })}
    </g>
  );
};

export const Pista: React.FC<{
  x: number; y0: number; y1: number;
   cabeca?: number;
   consumo?: number;
  cor?: string; sw?: number; op?: number; borrao?: number;
}> = ({ x, y0, y1, cabeca = 0, consumo = 0, cor = KIN.cyan, sw = TC.pista.sw, op = 1, borrao = 0 }) => {
  if (op <= 0.005) return null;
  const yc = y0 + (y1 - y0) * Math.max(0, Math.min(1, cabeca));
  const yv = y0 + (y1 - y0) * Math.max(0, Math.min(1, consumo));
  return (
    <g opacity={op}>
      <line x1={x} y1={y0} x2={x} y2={y1} stroke={cor} strokeWidth={sw} strokeOpacity={0.2} />
      <line x1={x} y1={y0} x2={x} y2={yv} stroke={cor} strokeWidth={sw} strokeOpacity={0.75} />
      {borrao > 0.01 && (
        <line x1={x} y1={yc - 22 * borrao} x2={x} y2={yc} stroke={cor} strokeWidth={sw * 2.4}
              strokeOpacity={0.3 * borrao} style={{ filter: `blur(${3 * borrao}px)` }} />
      )}
      <circle cx={x} cy={yc} r={TC.pista.cabecaR} fill={cor} filter={glowUrl} />
    </g>
  );
};

export const Varredura: React.FC<{
  x0: number; x1: number; yDe: number; yPara: number; t?: number;
  cor?: string; sw?: number; op?: number;
}> = ({ x0, x1, yDe, yPara, t = 0, cor = TC.varredura.cor, sw = TC.varredura.sw, op = 1 }) => {
  if (op <= 0.005 || t <= 0.001) return null;
  const y = yDe + (yPara - yDe) * interpolate(t, [0, 1], [0, 1], { ...clamp, easing: SUCK });
  return (
    <g opacity={op}>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={cor} strokeWidth={sw * 3} strokeOpacity={0.18}
            strokeLinecap="round" style={{ filter: "blur(4px)" }} />
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={cor} strokeWidth={sw} strokeLinecap="round"
            filter={glowUrl} />
    </g>
  );
};

export const Trilho: React.FC<{
  x0: number; x1: number; y: number;
   p?: number;
   pulso?: number;
  cor?: string; sw?: number; op?: number;
}> = ({ x0, x1, y, p = 1, pulso = -1, cor = TC.trilho.cor, sw = TC.trilho.sw, op = 1 }) => {
  if (op <= 0.005 || p <= 0.001) return null;
  const xe = x0 + (x1 - x0) * interpolate(p, [0, 1], [0, 1], { ...clamp, easing: OUT });
  return (
    <g opacity={op}>
      <line x1={x0} y1={y} x2={xe} y2={y} stroke={cor} strokeWidth={sw * 2.6} strokeOpacity={0.16}
            strokeLinecap="round" />
      <line x1={x0} y1={y} x2={xe} y2={y} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      {pulso >= 0 && pulso <= 1 && (
        <circle cx={x0 + (xe - x0) * pulso} cy={y} r={4} fill={KIN.cyan} filter={glowUrl} />
      )}
    </g>
  );
};

export const Keycap: React.FC<{
   x: number; y: number; tam?: number;
   glifo?: string;
   pressao?: number;
   p?: number;
  cor?: string; op?: number; sw?: number;
}> = ({ x, y, tam = TC.keycap.tam, glifo = "", pressao = 0, p = 1, cor = TC.keycap.cor,
        op = 1, sw = TC.keycap.sw }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const s = interpolate(p, [0, 1], [0.6, 1], { ...clamp, easing: SNAP });
  const dy = TC.keycap.curso * pressao;
  const sombra = interpolate(pressao, [0, 1], [7, 2], clamp);
  const r = TC.keycap.r, w = tam, h = tam;
  const x0 = -w / 2, y0 = -h / 2;
  const d = `M${x0 + r} ${y0} H${x0 + w - r} Q${x0 + w} ${y0} ${x0 + w} ${y0 + r} V${y0 + h - r}` +
            ` Q${x0 + w} ${y0 + h} ${x0 + w - r} ${y0 + h} H${x0 + r} Q${x0} ${y0 + h} ${x0} ${y0 + h - r}` +
            ` V${y0 + r} Q${x0} ${y0} ${x0 + r} ${y0} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      <rect x={x0} y={y0 + sombra} width={w} height={h} rx={r} fill={KIN.bg} opacity={0.6} />
      <g transform={`translate(0 ${dy})`}>
        <rect x={x0} y={y0} width={w} height={h} rx={r} fill={KIN.bg} opacity={0.9} />
        <Tr d={d} cor={cor} sw={sw} draw={p} halo={3} />
        {glifo ? <Glifo nome={glifo} cor={cor} tam={tam * 0.46} peso={2.2} filtro={glowUrl} /> : null}
      </g>
    </g>
  );
};

export const Aba: React.FC<{
   x: number; y: number;
  texto?: string; corpo?: number; cor?: string; op?: number; p?: number;
}> = ({ x, y, texto = "", corpo = TC.piso + 4, cor = KIN.gold, op = 1, p = 1 }) => {
  if (!texto || op <= 0.005 || p <= 0.001) return null;
  const c = Math.max(TC.piso, corpo);
  const w = texto.length * c * 0.58 + 22;
  return (
    <g opacity={op * Math.min(1, p * 1.5)}>
      <rect x={x} y={y - c} width={w} height={c * 1.42} rx={5} fill={KIN.bg} opacity={0.9} />
      <rect x={x} y={y - c} width={w} height={c * 1.42} rx={5} fill="none" stroke={cor}
            strokeWidth={1.4} strokeOpacity={0.45} />
      <text x={x + 11} y={y + c * 0.26} fill={cor} fontSize={c} fontFamily="Inter, sans-serif"
            fontWeight={700} letterSpacing={0.2}>{texto}</text>
    </g>
  );
};

import { z } from "zod";
import { AbsoluteFill } from "remotion";

export const provaTerminalCodexSchema = z.object({
  durF: z.number().default(150),
  impactFrame: z.number().default(60),
});
export const provaTerminalCodexDefaults = provaTerminalCodexSchema.parse({});

export const ProvaTerminalCodex: React.FC<z.infer<typeof provaTerminalCodexSchema>> = ({ impactFrame }) => {
  const frame = useCurrentFrame();
  const ciclo = (frame % 150) / 150;
  const abre = interpolate(frame, [0, 14], [0, 1], clamp);
  const g1 = moldGeo(430, 300, 260);
  const g2 = moldGeo(430, 720, 200);
  const rot = (frame / 60) * 0.9;
  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <TerminalDefs />
        <Nucleo x={130} y={170} estado="nasce" p={abre} giro={rot} />
        <Nucleo x={330} y={170} estado="respira" giro={rot} />
        <Nucleo x={530} y={170} estado="trabalha" giro={rot} />
        <Nucleo x={730} y={170} estado="cheio" aneis={3} cor={KIN.gold} halo={KIN.cyan} giro={rot} />
        <Nucleo x={930} y={170} estado="respira" cor={KIN.gold} halo={KIN.cyan} giro={rot} />
        <g transform="translate(1150 170)"><Bico x={0} y={0} ang={135} fagulhas={1} /></g>
        <g transform="translate(1380 170)"><Bico x={0} y={0} ang={0} desenha={1} /></g>
        <Trilho x0={1560} x1={1830} y={170} p={abre} pulso={ciclo} />
        <Berco x={60} y={430} w={700} h={220} p={abre} />
        <Moldura x={230} y={540} w={280} estado="parada" p={abre} />
        <Moldura x={590} y={540} w={280} estado="trabalha" p={abre} celulas={1} contador={1}>
          <Nucleo x={590} y={540} d={64} estado="trabalha" giro={rot} />
        </Moldura>
        <Moldura x={1080} y={540} w={300} estado="trabalha" p={abre}>
          {[0, 1, 2, 3].map((i) => (
            <Pista key={i} x={1080 - 100 + i * 66} y0={470} y1={606}
                   cabeca={(ciclo * (0.7 + i * 0.22)) % 1} consumo={(ciclo * (0.7 + i * 0.22)) % 1}
                   borrao={i === 3 ? 1 : 0} />
          ))}
        </Moldura>
        <Arreio g={moldGeo(1080, 540, 300)} p={abre} />
        <Moldura x={1600} y={620} w={250} estado="acesa" p={abre} />
        <Varredura x0={1460} x1={1740} yDe={620} yPara={452} t={ciclo} />
        <Moldura x={230} y={880} w={300} estado="trabalha" p={abre} perspectiva />
        <Keycap x={520} y={880} glifo="quadro" pressao={0} p={abre} />
        <Keycap x={640} y={880} glifo="terminal" pressao={1} p={abre} />
        <Keycap x={760} y={880} glifo="cursor" pressao={ciclo} p={abre} />
        <Aba x={840} y={890} texto="Windows" p={abre} />
        <g><Cursor x={1180} y={856} w={22} h={48} op={frame % 20 < 10 ? 1 : 0.15} /></g>
        <Moldura x={1560} y={880} w={520} h={g2.h * 1.2} estado="trabalha" p={abre}>
          <Nucleo x={1560} y={880} d={96} estado="trabalha" giro={rot} />
        </Moldura>
      </svg>
      <div style={{ position: "absolute", left: 60, top: 24, color: KIN.ink, fontFamily: "Inter, sans-serif", fontSize: 30, fontWeight: 700 }}>
        {`terminalCodex · f${frame} · impacto ${impactFrame} · g1 ${g1.w}x${Math.round(g1.h)}`}
      </div>
    </AbsoluteFill>
  );
};

