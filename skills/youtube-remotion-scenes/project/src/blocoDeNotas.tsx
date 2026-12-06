import React from "react";
import { z } from "zod";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, GlowDefs, KIN, PISO, SNAP, SUCK } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { Tr } from "./kitEnxameLoja";
import { MORTO } from "./lajeVps";
import { SANS } from "./kitB3";
import { Cunho, Fita } from "./fichasSupabase";

export { Cunho, Fita };

export const PAUTA = { x: 30, w: 240, h: 44, r: 7, y0: 78, passo: 58, sw: 2.4 } as const;

export const BLOCO = {

  w: 300, h: 356, r: 10, sw: 3, topo: 14,
  espiral: { n: 4, r: 9 },
  cor: KIN.gold, corAcesa: KIN.green, corMorta: MORTO, corPulso: KIN.cyan,

  capaFill: 0.07,

  max: 5,

  peca: 30,
  anel: { folga: 24, sw: 2.6 },
} as const;

export const VAO = { w: 84, h: 26 } as const;

export const FENDA_GEO = { w: 210, h: 150, r: 12, aro: 3, degrau: 22 } as const;

export type Pose = { x: number; y: number; esc?: number };
export type EstadoPauta = "vaga" | "nascendo" | "cheia" | "acesa" | "vazia";
export type TipoPeca = "elo" | "chaveVazada" | "chaveLacrada" | "fita" | "placa";

export const ORDEM: readonly TipoPeca[] = ["elo", "chaveVazada", "chaveLacrada", "fita", "placa"];

export const pautaXY = (i: number, pose: Pose) => {
  const e = pose.esc ?? 1;
  return { x: pose.x + (PAUTA.x + PAUTA.w / 2) * e, y: pose.y + (PAUTA.y0 + i * PAUTA.passo) * e };
};

export const blocoCaixa = (pose: Pose) => {
  const e = pose.esc ?? 1;
  return { x: pose.x, y: pose.y, w: BLOCO.w * e, h: BLOCO.h * e };
};

export const BlocoDefs: React.FC<{ id: string; std?: number }> = ({ id, std = 3.6 }) => (
  <defs><GlowDefs id={`${id}-glow`} std={std} /></defs>
);

export const Peca: React.FC<{
  tipo: TipoPeca; tam?: number; cor?: string; p?: number; op?: number; glow?: string;
}> = ({ tipo, tam = BLOCO.peca, cor = BLOCO.cor, p = 1, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const sw = Math.max(2, tam * 0.09);
  const g = (
    <>
      {tipo === "elo" && (
        <g fill="none" stroke={cor} strokeWidth={sw}>
          {[-1, 0, 1].map((i) => (
            <ellipse key={i} cx={i * tam * 0.42} cy={0} rx={tam * 0.3} ry={tam * 0.2} />
          ))}
        </g>
      )}
      {tipo === "chaveVazada" && <Glifo nome="chave" cor={cor} tam={tam * 1.05} peso={1.4} opacidade={0.78} filtro={glow} />}
      {tipo === "chaveLacrada" && (
        <g>
          <Glifo nome="chave" cor={cor} tam={tam * 1.05} peso={2.7} filtro={glow} />
          <g transform={`translate(${tam * 0.42} ${-tam * 0.34})`}>
            <Glifo nome="lacre" cor={cor} tam={tam * 0.46} peso={2.4} />
          </g>
        </g>
      )}
      {tipo === "fita" && (
        <g fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round">
          <path d={`M${-tam * 1.0} 0 h${tam * 0.62}`} />
          <path d={`M${-tam * 0.38} 0 a${tam * 0.2} ${tam * 0.28} 0 1 1 ${tam * 0.36} 0 a${tam * 0.2} ${tam * 0.28} 0 1 0 ${tam * 0.36} 0`} />
          <path d={`M${tam * 0.34} 0 h${tam * 0.24}`} />
          <g transform={`translate(${tam * 0.82} 0)`}>
            <Glifo nome="plugue" cor={KIN.cyan} tam={tam * 0.52} peso={2.1} filtro={glow} />
          </g>
        </g>
      )}
      {tipo === "placa" && (
        <g fill="none" stroke={cor} strokeWidth={sw} strokeLinejoin="round">
          <rect x={-tam * 1.12} y={-tam * 0.26} width={tam * 0.66} height={tam * 0.52} rx={tam * 0.1} />
          <rect x={-tam * 0.32} y={-tam * 0.26} width={tam * 0.62} height={tam * 0.52} rx={tam * 0.1} />
          <rect x={tam * 0.44} y={-tam * 0.26} width={tam * 0.68} height={tam * 0.52} rx={tam * 0.1} />
          <circle cx={-tam * 0.39} cy={0} r={tam * 0.075} fill={cor} stroke="none" />
          <circle cx={tam * 0.37} cy={0} r={tam * 0.075} fill={cor} stroke="none" />
        </g>
      )}
    </>
  );
  return <g opacity={op} transform={`scale(${Math.min(1.12, p)})`}>{g}</g>;
};

export const Cartao: React.FC<{
  x: number; y: number; tipo: TipoPeca; tam?: number; p?: number; aceso?: number; lacre?: number;
   giro?: number;
  cor?: string; op?: number; glow?: string;
}> = ({ x, y, tipo, tam = 72, p = 1, aceso = 0, lacre = 0, giro = 0, cor = BLOCO.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const c = aceso > 0.5 ? BLOCO.corAcesa : cor;
  const sx = Math.abs(Math.cos(giro * Math.PI));
  const verso = giro > 0.5;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${Math.min(1.12, p)})`}>
      <g transform={`scale(${Math.max(0.06, sx)} 1)`} filter={aceso > 0.3 ? glow : undefined}>
        <rect x={-tam / 2} y={-tam / 2} width={tam} height={tam} rx={tam * 0.14}
              fill={c} fillOpacity={(verso ? 0.2 : 0.07) + 0.15 * aceso} stroke={c} strokeWidth={2.8} />
        {verso ? (
          <line x1={-tam * 0.3} y1={0} x2={tam * 0.3} y2={0} stroke={c} strokeWidth={3.4} strokeLinecap="round" />
        ) : (
          <Peca tipo={tipo} tam={tam * 0.4} cor={c} glow={glow} />
        )}
      </g>
      {lacre > 0.01 && (
        <g transform={`translate(${tam * 0.42} ${-tam * 0.42}) scale(${Math.min(1, lacre)})`}>
          <Glifo nome="lacre" cor={KIN.cyan} tam={tam * 0.3} peso={2.4} filtro={glow} />
        </g>
      )}
    </g>
  );
};

export const Anel: React.FC<{
  cx: number; cy: number; rx: number; ry: number; p?: number;  forca?: number;
  cor?: string; op?: number; glow?: string;
}> = ({ cx, cy, rx, ry, p = 1, forca = 0, cor = BLOCO.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const k = (1 + 0.25 * (1 - Math.min(1, p))) * (1 - 0.06 * forca);
  return (
    <ellipse cx={cx} cy={cy} rx={rx * k} ry={ry * k}
             fill="none" stroke={cor} strokeWidth={BLOCO.anel.sw + 1.4 * forca}
             strokeOpacity={op * (0.5 + 0.5 * forca)} strokeDasharray="14 10" filter={glow} />
  );
};

export const Bloco: React.FC<{
  pose: Pose;
   p?: number;
   abre?: number;
  pautas?: EstadoPauta[];
   nasces?: number[];
   pulsos?: number[];
  anel?: number; anelPulso?: number;
   tilt?: number;
  cor?: string; op?: number; glow?: string;
}> = ({ pose, p = 1, abre = 1, pautas = [], nasces, pulsos, anel = 0, anelPulso = 0, tilt = 0, cor = BLOCO.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const e = pose.esc ?? 1;
  const { w, h, r, topo } = BLOCO;
  const d = `M${r} ${topo} H${w - r} Q${w} ${topo} ${w} ${topo + r} V${h - r} Q${w} ${h} ${w - r} ${h} H${r} Q0 ${h} 0 ${h - r} V${topo + r} Q0 ${topo} ${r} ${topo} Z`;
  const capa = 1 - Math.max(0, Math.min(1, abre));
  const cx = w / 2, cy = h / 2;
  return (
    <g opacity={op}
       transform={`translate(${pose.x} ${pose.y}) scale(${e}) rotate(${tilt} ${cx} ${cy}) scale(${Math.min(1.08, p)}) translate(${cx * (1 / Math.min(1.08, p) - 1)} ${cy * (1 / Math.min(1.08, p) - 1)})`}>
      <rect x={0} y={topo} width={w} height={h - topo} rx={r} fill={KIN.bg} opacity={0.95} />
      <Tr d={d} cor={cor} sw={BLOCO.sw} draw={Math.min(1, p * 1.15)} halo={3.2} fill={0.05} />

      {pautas.slice(0, BLOCO.max).map((est, i) => {
        const yy = PAUTA.y0 + i * PAUTA.passo;
        const nasce = nasces?.[i] ?? 1;
        const pu = pulsos?.[i] ?? 0;
        if (nasce <= 0.01) return null;
        const acesa = est === "acesa";
        const trac = est === "vaga" || est === "nascendo";
        const cp = acesa ? BLOCO.corAcesa : trac ? cor : cor;
        const temPeca = est === "cheia" || est === "acesa";
        return (
          <g key={i} filter={acesa || pu > 0.4 ? glow : undefined}>
            <rect x={PAUTA.x} y={yy - PAUTA.h / 2} width={PAUTA.w * nasce} height={PAUTA.h} rx={PAUTA.r}
                  fill={cp} fillOpacity={(trac ? 0.02 : 0.06) + 0.14 * (acesa ? 1 : 0) + 0.12 * pu}
                  stroke={cp} strokeWidth={PAUTA.sw + 0.8 * pu}
                  strokeDasharray={trac ? "8 6" : undefined}
                  strokeOpacity={trac ? 0.55 : 0.95} />
            {temPeca && nasce > 0.9 && (
              <g transform={`translate(${PAUTA.x + PAUTA.w / 2} ${yy}) scale(${1 + 0.1 * pu})`}>
                <Peca tipo={ORDEM[i]!} tam={BLOCO.peca} cor={cp} glow={glow} />
              </g>
            )}
          </g>
        );
      })}

      {Array.from({ length: BLOCO.espiral.n }, (_, i) => (
        <circle key={i} cx={w * (0.16 + i * 0.23)} cy={topo} r={BLOCO.espiral.r}
                fill="none" stroke={cor} strokeWidth={2.6} opacity={Math.min(1, p * 1.4)} />
      ))}

      {capa > 0.01 && (
        <g>
          <rect x={0} y={topo} width={w * capa} height={h - topo} rx={r} fill={KIN.bg} opacity={1} />
          <rect x={0} y={topo} width={w * capa} height={h - topo} rx={r} fill={cor} fillOpacity={BLOCO.capaFill}
                stroke={cor} strokeWidth={BLOCO.sw} strokeOpacity={0.95} />
        </g>
      )}

      {anel > 0.01 && (
        <Anel cx={cx} cy={cy} rx={w / 2 + BLOCO.anel.folga} ry={h / 2 + BLOCO.anel.folga}
              p={anel} forca={anelPulso} cor={cor} op={anel} glow={glow} />
      )}
    </g>
  );
};

export const Dente: React.FC<{
   x: number; y: number; tam?: number;
  p?: number; cor?: string; op?: number; glow?: string;
}> = ({ x, y, tam = VAO.w, p = 1, cor = BLOCO.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const w = tam, h = VAO.h * (tam / VAO.w), s = w / 6;

  const d = `M${-w / 2} ${h} V${h * 0.1} h${s} V${-h * 0.5} h${s} V${h * 0.1} h${s} V${-h * 0.5} h${s} V${h * 0.1} h${s} V${h} Z`;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${Math.min(1.1, p)})`}>
      <Tr d={d} cor={cor} sw={3} draw={1} halo={3.4} fill={0.1} />
      <line x1={-w / 2} y1={h} x2={w / 2} y2={h} stroke={cor} strokeWidth={3} strokeLinecap="round" filter={glow} />
    </g>
  );
};

export const Fenda: React.FC<{
   x: number; y: number; w?: number; h?: number;
   respiro?: number;
   degraus?: number;
   acesos?: number;
  p?: number; op?: number; glow?: string;
}> = ({ x, y, w = FENDA_GEO.w, h = FENDA_GEO.h, respiro = 0, degraus = 0, acesos = 0, p = 1, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const n = Math.max(0, Math.min(4, Math.floor(degraus)));
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${Math.min(1.08, p)})`}>
      <rect x={-w / 2} y={0} width={w} height={h} rx={FENDA_GEO.r} fill={KIN.bg} opacity={0.9} />
      <rect x={-w / 2} y={0} width={w} height={h} rx={FENDA_GEO.r} fill="none"
            stroke={KIN.cyan} strokeWidth={FENDA_GEO.aro + respiro} strokeOpacity={0.6 + 0.4 * respiro} filter={glow} />
      <rect x={-w / 2 + 18} y={-6} width={w - 36} height={12} rx={6} fill={KIN.bg}
            stroke={KIN.cyan} strokeWidth={2.4} strokeOpacity={0.8} />
      {Array.from({ length: n }, (_, i) => {
        const yy = h - FENDA_GEO.degrau * (i + 1) - 10;
        return (
          <rect key={i} x={-w / 2 + 22} y={yy} width={w - 44} height={FENDA_GEO.degrau - 6} rx={4}
                fill={KIN.green} fillOpacity={0.16 + 0.2 * acesos}
                stroke={KIN.green} strokeWidth={2.4 + 0.8 * acesos} filter={acesos > 0.3 ? glow : undefined} />
        );
      })}
    </g>
  );
};

export const PlacaZona: React.FC<{
  zona: { x: number; y: number; w: number; h: number }; op: number; fade?: number;
}> = ({ zona, op, fade = 28 }) => (
  <ScrimBox x={zona.x} y={zona.y} w={zona.w} h={zona.h} fadeL={fade} fadeR={fade} fadeT={fade} fadeB={fade} op={op} />
);

export const Rotulo: React.FC<{
  x: number; y: number; t?: string; tam?: number; cor?: string; op?: number; ancora?: "start" | "middle" | "end";
}> = ({ x, y, t = "", tam = 34, cor = KIN.gold, op = 1, ancora = "middle" }) =>
  !t ? null : (
    <text x={x} y={y} fontFamily={SANS} fontWeight={800} fontSize={Math.max(PISO, tam)} fill={cor}
          textAnchor={ancora} opacity={op} style={{ paintOrder: "stroke" }} stroke={KIN.bg} strokeWidth={5}>
      {t}
    </text>
  );

export const verificaBlocoDeNotas = (): string[] => {
  const e: string[] = [];
  const pose = { x: 100, y: 200, esc: 0.5 };
  const p4 = pautaXY(4, pose);
  if (p4.x !== 100 + 150 * 0.5) e.push(`pautaXY(4).x = ${p4.x}`);
  if (p4.y !== 200 + (78 + 4 * 58) * 0.5) e.push(`pautaXY(4).y = ${p4.y}`);
  if (ORDEM.length !== BLOCO.max) e.push(`ORDEM = ${ORDEM.length} × max ${BLOCO.max}`);
  if (PAUTA.y0 + (BLOCO.max - 1) * PAUTA.passo + PAUTA.h / 2 > BLOCO.h) e.push("5ª pauta estoura a folha");
  return e;
};

export const provaBlocoDeNotasSchema = z.object({ durF: z.number().default(150) });
export const provaBlocoDeNotasDefaults: z.infer<typeof provaBlocoDeNotasSchema> =
  provaBlocoDeNotasSchema.parse({});

const Cap: React.FC<{ x: number; y: number; t: string }> = ({ x, y, t }) => (
  <text x={x} y={y} fontFamily={SANS} fontWeight={600} fontSize={22} fill={KIN.ink} textAnchor="middle">{t}</text>
);

export const ProvaBlocoDeNotas: React.FC<z.infer<typeof provaBlocoDeNotasSchema>> = () => {
  const frame = useCurrentFrame();
  const G = "url(#pbn-glow)";
  const p = (a: number, b: number, ease?: (n: number) => number) =>
    interpolate(frame, [a, b], [0, 1], ease ? { ...clamp, easing: ease } : clamp);
  const erros = verificaBlocoDeNotas();
  const esc = 0.58;
  const Y = 120;
  const dx = 368;
  const respiro = 0.5 + 0.5 * Math.sin((frame / 30) * 0.9 * Math.PI * 2);

  const nasceA = p(2, 12, SUCK);
  const vagasA: EstadoPauta[] = ["vaga", "vaga", "vaga", "vaga"];
  const pA: EstadoPauta[] = frame >= 34 ? ["acesa", ...vagasA.slice(1)] : frame >= 24 ? ["cheia", ...vagasA.slice(1)] : vagasA;

  const fechaB = p(44, 62, SNAP);

  const nasce5 = p(30, 50);
  const cheiaC = frame >= 62;
  const pulsoC = Array.from({ length: 5 }, (_, i) => p(70 + i * 3, 78 + i * 3) * (1 - p(92 + i * 3, 104 + i * 3)));

  const restam = 4 - Math.min(4, Math.floor(p(20, 110) * 5));
  const pD: EstadoPauta[] = Array.from({ length: 4 }, (_, i) => (i < restam ? "cheia" : "vazia"));

  const sobeE = p(40, 70, SUCK);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <BlocoDefs id="pbn" />

        <Bloco pose={{ x: 76, y: Y, esc }} p={nasceA} pautas={pA} glow={G}
               pulsos={[p(30, 36) * (1 - p(40, 52)), 0, 0, 0]} />
        <Cap x={76 + (BLOCO.w * esc) / 2} y={Y + BLOCO.h * esc + 34} t="u6-02 · nasce, 1 trava" />

        <Bloco pose={{ x: 76 + dx, y: Y, esc }} p={1} abre={1 - fechaB}
               pautas={["cheia", "cheia", "cheia", "cheia"]}
               pulsos={[0, 1, 2, 3].map((i) => p(14 + i * 3, 22 + i * 3) * (1 - p(30 + i * 3, 40 + i * 3)))}
               anel={p(62, 74)} anelPulso={0.4 + 0.6 * respiro} glow={G} />
        <Cap x={76 + dx + (BLOCO.w * esc) / 2} y={Y + BLOCO.h * esc + 34} t="u6-04 · fecha e é guardado" />

        <Bloco pose={{ x: 76 + dx * 2, y: Y, esc }} p={1}
               pautas={["acesa", "acesa", "acesa", "acesa", cheiaC ? "cheia" : "nascendo"]}
               nasces={[1, 1, 1, 1, nasce5]} pulsos={pulsoC}
               anel={1} anelPulso={frame >= 86 ? 0.9 : 0.25} glow={G} />
        <Cap x={76 + dx * 2 + (BLOCO.w * esc) / 2} y={Y + BLOCO.h * esc + 34} t="u6-07 · a 5ª pauta e a placa" />

        <Bloco pose={{ x: 76 + dx * 3, y: Y, esc }} p={1} pautas={pD} tilt={p(112, 130) * -4} glow={G} />
        <Cap x={76 + dx * 3 + (BLOCO.w * esc) / 2} y={Y + BLOCO.h * esc + 34} t="u7-01 · esvazia 4-3-2-1" />

        <Bloco pose={{ x: 76 + dx * 4, y: Y, esc }} p={1}
               pautas={["cheia", "cheia", "cheia", "cheia", "cheia"]} anel={1 - p(100, 116)} anelPulso={respiro} glow={G} />
        {ORDEM.map((t, i) => {
          const o = pautaXY(i, { x: 76 + dx * 4, y: Y, esc });
          const yy = o.y - 54 * sobeE - (frame > 70 ? (i - 2) * 6 * p(70, 90) : 0);
          return <g key={t} transform={`translate(${o.x} ${yy})`} opacity={sobeE * (1 - p(118, 132))}>
            <Peca tipo={t} tam={BLOCO.peca * esc} cor={KIN.cyan} glow={G} />
          </g>;
        })}
        <Cap x={76 + dx * 4 + (BLOCO.w * esc) / 2} y={Y + BLOCO.h * esc + 34} t="u6-10 · duplicatas sobem" />

        {ORDEM.map((t, i) => (
          <g key={t}>
            <g transform={`translate(${120 + i * 150} 640)`} opacity={p(6 + i * 3, 16 + i * 3)}>
              <Peca tipo={t} tam={46} glow={G} />
            </g>
            <Cartao x={120 + i * 150} y={770} tipo={t} tam={78} p={p(10 + i * 3, 22 + i * 3, SNAP)}
                    aceso={i < 3 ? p(60 + i * 4, 70 + i * 4) : 0} lacre={t === "chaveLacrada" ? p(74, 84) : 0}
                    giro={t === "placa" ? p(96, 112) : 0} glow={G} />
          </g>
        ))}
        <Cap x={420} y={870} t="peças · cartões (aceso · lacre · giro)" />

        <Fita x0={940} y={640} w={420} h={26} p={p(4, 18, SUCK)} celulas={4}
              vao={{ estado: frame >= 84 ? "verde" : frame >= 30 ? "piscando" : "vazio", w: VAO.w }}
              plugue={1} pulso={frame >= 88 ? p(88, 118) : -1} glow={G} />
        <Cunho x={1150} y={640 - 40 - 60 * p(30, 46, SNAP)} tam={54} cor={MORTO} op={1 - p(46, 58)} glow={G} />
        <Dente x={1150} y={640 + 30 - 46 * p(56, 84, SNAP)} tam={VAO.w} p={p(52, 62)} glow={G} />
        <Cap x={1150} y={730} t="u6-03 · vão, cunho morto, o dente dele" />

        <Fenda x={1620} y={600} respiro={respiro} p={p(8, 20, SUCK)}
               degraus={Math.min(4, Math.floor(p(24, 108) * 5))} acesos={p(110, 122) * (1 - p(132, 144))} glow={G} />
        <Cap x={1620} y={790} t="u7-01 · fenda, degraus 1-4" />
        <Rotulo x={1620} y={840} t="DATABASE_URL" tam={34} op={p(112, 120)} />

        {erros.length > 0 && (
          <text x={40} y={1050} fontFamily={SANS} fontWeight={800} fontSize={30} fill={KIN.red}>{erros.join(" · ")}</text>
        )}
      </svg>
    </AbsoluteFill>
  );
};

