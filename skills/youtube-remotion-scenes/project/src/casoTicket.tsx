import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, PISO, SNAP, SUCK, useImpact } from "./fx";
import { BorraoDefs } from "./correioDoSistema";
import { Glifo } from "./glifosV2";
import {
  CASO as CASO_TRIO,
  CardCaso as CardCasoTrio,
  TRACO,
  encaixar,
  transf,
} from "./trioAgentesLoja";
import type { Pose, Rect } from "./trioAgentesLoja";
import { LaneGeo, MORTO, pontoNaLane } from "./avatarHumanoXIa";

export const CASO = CASO_TRIO;

export const RECORTE_CASO: Rect = { x: 1170, y: 648, w: 500, h: 240 };

export const CARD_XY = { x: CASO.x, y: CASO.y } as const;
export const TRILHO_XY = { x: 1178, y: 690 } as const;
export const LANE_CANON: LaneGeo = { x1: 1185, y1: 855, x2: 1655, y2: 855 };

export const ENTALHE = { w: 150, h: 64, gap: 20, r: 9 } as const;
export const TRILHO_N = 3;

export const ESCALA_NO_ENTALHE = +(ENTALHE.w / (CASO.w * 1.12)).toFixed(3);

export const FICHA = { w: 42, h: 30, r: 6 } as const;

export const PORTINHOLA = { w: 26, h: 52 } as const;

export const LACRE_TAM = 46;
export const CHAVE_TAM = 54;

export type EstadoCaso = "abre" | "aguarda" | "resolvido" | "enviado";
export const ESTADOS_CASO: EstadoCaso[] = ["abre", "aguarda", "resolvido", "enviado"];

export type PinturaCaso = {

  cor: string;

  borda: string | null;

  lacre: number;

  portinhola: number;
  op: number;
};

export function pintaCaso(estado: EstadoCaso): PinturaCaso {
  switch (estado) {

    case "abre":
      return { cor: KIN.gold, borda: null, lacre: 0, portinhola: 0, op: 1 };

    case "aguarda":
      return { cor: KIN.gold, borda: MORTO, lacre: 1, portinhola: 0, op: 1 };

    case "resolvido":
      return { cor: KIN.gold, borda: KIN.green, lacre: 0.35, portinhola: 1, op: 1 };

    case "enviado":
      return { cor: KIN.gold, borda: KIN.green, lacre: 0, portinhola: 0, op: 1 };
  }
}

export const poseCaso = (zona: Rect): Pose => encaixar(RECORTE_CASO, zona);

export const entalheXY = (
  i: number,
  n: number = TRILHO_N,
  x: number = TRILHO_XY.x,
  y: number = TRILHO_XY.y,
) => ({
  x: x + ENTALHE.w / 2 + i * (ENTALHE.w + ENTALHE.gap),
  y: y + ENTALHE.h / 2,
  largura: n * ENTALHE.w + (n - 1) * ENTALHE.gap,
});

export const voltaAoCliente = (t: number): number =>
  t <= 0.55
    ? interpolate(t, [0, 0.55], [0.06, 1], { ...clamp, easing: SUCK })
    : interpolate(t, [0.7, 1], [1, 0.1], { ...clamp, easing: SUCK });

export const nasceCaso = (frame: number, delay: number, dur = 7) =>
  interpolate(frame - delay, [0, dur], [0, 1], clamp);

export const piscaFenda = (frame: number, periodo = 34) =>
  0.55 + 0.45 * (0.5 + 0.5 * Math.sin((frame / periodo) * Math.PI * 2));

export const CasoDefs: React.FC<{ id: string; std?: number; borrao?: number }> = ({
  id,
  std = 3.5,
  borrao = 9,
}) => (
  <defs>
    <GlowDefs id={`caso-glow-${id}`} std={std} />
    <BorraoDefs id={`caso-borrao-${id}`} std={borrao} />
  </defs>
);
export const glowCaso = (id: string) => `url(#caso-glow-${id})`;
export const borraoCaso = (id: string) => `url(#caso-borrao-${id})`;

export const CardCaso: React.FC<{
  x?: number;
  y?: number;
  estado?: EstadoCaso;
  t?: number;

  escala?: number;

  pilha?: number;

  portinhola?: number;
  op?: number;
  sw?: number;
  filtro?: string;
}> = ({
  x = CARD_XY.x,
  y = CARD_XY.y,
  estado = "abre",
  t = 1,
  escala = 1,
  pilha = 0,
  portinhola,
  op = 1,
  sw = TRACO.medio,
  filtro,
}) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const p = pintaCaso(estado);
  const porta = portinhola ?? p.portinhola;
  const { w, h } = CASO;
  return (
    <g opacity={op * p.op} transform={`translate(${x} ${y}) scale(${escala}) translate(${-CASO.x} ${-CASO.y})`}>
      <CardCasoTrio p={t} pilha={pilha} lacre={0} cor={p.cor} rotulo={[]} filtro={filtro} />
      <g transform={`translate(${CASO.x} ${CASO.y}) scale(${interpolate(t, [0, 0.55, 1], [0.62, 1.08, 1], { ...clamp, easing: SNAP })})`}>
        {p.borda && (
          <rect
            x={-w / 2}
            y={-h / 2}
            width={w}
            height={h}
            rx={12}
            fill="none"
            stroke={p.borda}
            strokeWidth={sw * 1.15}
            opacity={p.borda === MORTO ? 0.45 : Math.min(1, t * 1.6)}
            filter={p.borda === MORTO ? undefined : filtro}
          />
        )}
        {porta > 0.01 && (
          <g
            transform={`translate(${w / 2} 0) rotate(${interpolate(porta, [0, 1], [0, -58], { ...clamp, easing: SNAP })})`}
            opacity={Math.min(1, porta * 1.6)}
          >
            <rect
              x={0}
              y={-PORTINHOLA.h / 2}
              width={PORTINHOLA.w}
              height={PORTINHOLA.h}
              rx={4}
              fill={p.cor}
              fillOpacity={0.1}
              stroke={p.cor}
              strokeWidth={sw * 0.8}
            />
          </g>
        )}
      </g>
    </g>
  );
};

export const Lacre: React.FC<{
  x?: number;
  y?: number;
  estado?: EstadoCaso | number;
  estala?: number;
  tam?: number;
  cor?: string;
  op?: number;
  filtro?: string;
}> = ({ x = CASO.x - CASO.w / 2, y = CASO.y, estado = "aguarda", estala = 0, tam = LACRE_TAM, cor = KIN.gold, op = 1, filtro }) => {
  const v = typeof estado === "number" ? estado : pintaCaso(estado).lacre;
  if (v <= 0.01 || op <= 0.004) return null;
  const salto = interpolate(estala, [0, 0.4, 1], [0, -16, -9], { ...clamp, easing: SNAP });
  const giro = interpolate(estala, [0, 1], [0, -34], clamp);
  const esc = interpolate(estala, [0, 0.35, 1], [1, 1.22, 0.96], { ...clamp, easing: SNAP });
  return (
    <g opacity={op * Math.min(1, v * 1.4)} transform={`translate(${x} ${y + salto}) rotate(${giro}) scale(${esc})`}>
      <Glifo nome="lacre" cor={estala > 0.5 ? MORTO : cor} tam={tam} peso={2.4} filtro={filtro} />
    </g>
  );
};

export const Chave: React.FC<{
  x?: number;
  y?: number;
  giro?: number;
  t?: number;
  tam?: number;
  cor?: string;
  op?: number;
  filtro?: string;
}> = ({ x = CASO.x - CASO.w / 2 - 44, y = CASO.y, giro = 0, t = 1, tam = CHAVE_TAM, cor = KIN.gold, op = 1, filtro }) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const entra = interpolate(t, [0, 1], [-26, 0], { ...clamp, easing: SUCK });
  const ang = interpolate(giro, [0, 1], [0, 92], { ...clamp, easing: SNAP });
  return (
    <g opacity={op * Math.min(1, t * 1.6)} transform={`translate(${x + entra} ${y}) rotate(${ang})`}>
      <Glifo nome="chave" cor={cor} tam={tam} peso={2.4} filtro={filtro} />
    </g>
  );
};

export const Fenda: React.FC<{
  l?: LaneGeo;
  u?: number;
  t?: number;
  solda?: number;
  brilho?: number;
  estilhaco?: number;
  sw?: number;
  cor?: string;
  op?: number;
  filtro?: string;
}> = ({
  l = LANE_CANON,
  u = 0.62,
  t = 1,
  solda = 0,
  brilho = 1,
  estilhaco = 0,
  sw = 3,
  cor = KIN.cyan,
  op = 1,
  filtro,
}) => {
  if ((t <= 0.02 && solda <= 0.02) || op <= 0.004) return null;
  const c = pontoNaLane(l, u);
  const aberta = Math.max(0, t * (1 - solda));
  const cacos = Array.from({ length: 5 }, (_, i) => {
    const a = -Math.PI / 2 + (i - 2) * 0.44;
    const d = interpolate(estilhaco, [0, 1], [0, 34 + (i % 3) * 12], { ...clamp, easing: SUCK });
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, op: interpolate(estilhaco, [0, 0.25, 1], [0, 1, 0], clamp) };
  });
  return (
    <g opacity={op} transform={`translate(${c.x} ${c.y})`}>
      {aberta > 0.02 && (
        <>
          <circle r={sw * 5.2 * aberta} fill={cor} opacity={0.13 * brilho} />
          <circle r={sw * 2.1 * aberta} fill={cor} opacity={0.34 * brilho} filter={filtro} />
        </>
      )}
      {cacos.map((k, i) =>
        k.op <= 0.02 ? null : (
          <line
            key={i}
            x1={k.x * 0.35}
            y1={k.y * 0.35}
            x2={k.x}
            y2={k.y}
            stroke={cor}
            strokeWidth={sw * 0.8}
            strokeLinecap="round"
            opacity={k.op}
          />
        ),
      )}
      {solda > 0.02 && (
        <g opacity={interpolate(solda, [0, 0.55, 1], [0, 1, 0.28], clamp)}>
          <circle r={sw * 4.4 * interpolate(solda, [0, 0.6, 1], [0.3, 1.5, 0.7], clamp)} fill={KIN.green} opacity={0.2} />
          <circle r={sw * 1.5} fill={KIN.green} filter={filtro} />
        </g>
      )}
    </g>
  );
};

export const Trilho: React.FC<{
  x?: number;
  y?: number;
  n?: number;
  ocupados?: number;
  aceso?: number;
  snap?: number;
  t?: number;
  op?: number;
  sw?: number;
  cor?: string;
  filtro?: string;
}> = ({
  x = TRILHO_XY.x,
  y = TRILHO_XY.y,
  n = TRILHO_N,
  ocupados = 0,
  aceso = -1,
  snap = 0,
  t = 1,
  op = 1,
  sw = 3,
  cor = KIN.gold,
  filtro,
}) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const largura = n * ENTALHE.w + (n - 1) * ENTALHE.gap;
  const corrida = interpolate(t, [0, 1], [0.04, 1], { ...clamp, easing: SUCK });
  return (
    <g opacity={op}>
      <path
        d={`M ${x} ${y - 12} H ${x + largura * corrida}`}
        stroke={MORTO}
        strokeWidth={sw * 0.9}
        strokeLinecap="round"
        opacity={0.65}
        fill="none"
      />
      {Array.from({ length: n }, (_, i) => {
        const e = entalheXY(i, n, x, y);
        const nasceu = interpolate(t, [0.18 + i * 0.14, 0.46 + i * 0.14], [0, 1], { ...clamp, easing: SUCK });
        if (nasceu <= 0.02) return null;
        const ativo = i === aceso;
        const c = ativo ? cor : MORTO;
        const fecha = ativo ? interpolate(snap, [0, 0.6, 1], [0, 1.1, 1], { ...clamp, easing: SNAP }) : 0;
        return (
          <g key={i} opacity={nasceu}>
            <rect
              x={e.x - ENTALHE.w / 2}
              y={e.y - ENTALHE.h / 2}
              width={ENTALHE.w}
              height={ENTALHE.h}
              rx={ENTALHE.r}
              fill={ativo ? cor : MORTO}
              fillOpacity={ativo ? 0.09 : 0.05}
              stroke={c}
              strokeWidth={sw * (ativo ? 1 : 0.8)}
              opacity={ativo ? 1 : 0.55}
              filter={ativo ? filtro : undefined}
            />
            {i < ocupados && !ativo && (
              <g stroke={MORTO} strokeWidth={sw * 0.7} strokeLinecap="round" opacity={0.5}>
                <path d={`M ${e.x - ENTALHE.w / 2 + 18} ${e.y - 8} H ${e.x + ENTALHE.w / 2 - 34}`} />
                <path d={`M ${e.x - ENTALHE.w / 2 + 18} ${e.y + 8} H ${e.x + ENTALHE.w / 2 - 52}`} />
              </g>
            )}
            {fecha > 0.02 && (
              <g stroke={cor} strokeWidth={sw * 1.2} strokeLinecap="round" opacity={Math.min(1, fecha)} filter={filtro}>
                <path d={`M ${e.x - ENTALHE.w / 2} ${e.y - ENTALHE.h / 2 + 8 * fecha} v ${ENTALHE.h - 16 * fecha}`} />
                <path d={`M ${e.x + ENTALHE.w / 2} ${e.y - ENTALHE.h / 2 + 8 * fecha} v ${ENTALHE.h - 16 * fecha}`} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Ficha: React.FC<{
  x: number;
  y: number;
  t?: number;

  engole?: number;
  cor?: string;
  op?: number;
  sw?: number;
  filtro?: string;
}> = ({ x, y, t = 1, engole = 0, cor = KIN.gold, op = 1, sw = 2.4, filtro }) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const nasce = interpolate(t, [0, 0.6, 1], [0.6, 1.1, 1], { ...clamp, easing: SNAP });
  const eng = interpolate(engole, [0, 1], [1, 0.12], { ...clamp, easing: SUCK });
  const fade = interpolate(engole, [0, 0.7, 1], [1, 0.8, 0], clamp);
  return (
    <g opacity={op * Math.min(1, t * 1.8) * fade} transform={`translate(${x} ${y}) scale(${nasce * eng})`}>
      <rect
        x={-FICHA.w / 2}
        y={-FICHA.h / 2}
        width={FICHA.w}
        height={FICHA.h}
        rx={FICHA.r}
        fill={cor}
        fillOpacity={0.12}
        stroke={cor}
        strokeWidth={sw}
        filter={filtro}
      />
      <path
        d={`M ${-FICHA.w / 2 + 9} 0 H ${FICHA.w / 2 - 9}`}
        stroke={cor}
        strokeWidth={sw * 0.85}
        strokeLinecap="round"
        opacity={0.8}
      />
    </g>
  );
};

export const Borrao: React.FC<{
  rect: Rect;
  t?: number;
  id: string;
  cor?: string;
  op?: number;
}> = ({ rect, t = 1, id, cor = KIN.ink, op = 1 }) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const fid = `caso-borrao-${id}`;
  const linhas = Math.max(2, Math.round(rect.h / 26));
  const semente = (i: number) => 0.42 + 0.5 * Math.abs(Math.sin((rect.x + rect.y + i * 37) * 0.7));
  return (
    <g opacity={op * Math.min(1, t * 1.5)}>
      <BorraoDefs id={fid} std={5 + 16 * t} />
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={8} fill={KIN.bg} opacity={0.9} />
      <g filter={`url(#${fid})`}>
        {Array.from({ length: linhas }, (_, i) => (
          <rect
            key={i}
            x={rect.x + 14}
            y={rect.y + 12 + i * ((rect.h - 24) / linhas)}
            width={(rect.w - 28) * semente(i)}
            height={Math.max(6, (rect.h - 24) / linhas - 9)}
            rx={4}
            fill={cor}
            opacity={0.5}
          />
        ))}
      </g>
    </g>
  );
};

export function verificaCasoTicket(): string[] {
  const e: string[] = [];
  const dentro = (r: Rect, cx: number, cy: number, w: number, h: number, nome: string) => {
    if (cx - w / 2 < r.x || cx + w / 2 > r.x + r.w || cy - h / 2 < r.y || cy + h / 2 > r.y + r.h)
      e.push(`${nome} sai do berço RECORTE_CASO`);
  };
  dentro(RECORTE_CASO, CARD_XY.x, CARD_XY.y, CASO.w, CASO.h, "CardCaso");
  const t = entalheXY(TRILHO_N - 1);
  dentro(RECORTE_CASO, TRILHO_XY.x + t.largura / 2, t.y, t.largura, ENTALHE.h, "Trilho");
  if (LANE_CANON.y1 > RECORTE_CASO.y + RECORTE_CASO.h) e.push("LANE_CANON abaixo do berço");
  if (CASO.w * ESCALA_NO_ENTALHE > ENTALHE.w) e.push("cartão não cabe no entalhe");
  if (voltaAoCliente(0.6) < 0.99) e.push("voltaAoCliente não crava no cliente");
  if (voltaAoCliente(1) > 0.2) e.push("voltaAoCliente não retorna");
  return e;
}

export const provaCasoTicketSchema = z.object({
  durF: z.number().default(120),
  impactFrame: z.number().default(54),
});
export type ProvaCasoTicketProps = z.infer<typeof provaCasoTicketSchema>;
export const provaCasoTicketDefaults: ProvaCasoTicketProps = provaCasoTicketSchema.parse({});

const GL = "url(#caso-glow-prova)";

export const ProvaCasoTicket: React.FC<ProvaCasoTicketProps> = ({ durF, impactFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.6 });
  const erros = verificaCasoTicket();

  const estala = interpolate(frame, [impactFrame - 10, impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const giro = interpolate(frame, [impactFrame - 14, impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const snap = interpolate(frame, [impactFrame - 8, impactFrame + 4], [0, 1], { ...clamp, easing: SNAP });
  const estilhaco = interpolate(frame, [impactFrame - 2, impactFrame + 10], [0, 1], clamp);
  const solda = interpolate(frame, [durF - 44, durF - 14], [0, 1], { ...clamp, easing: SUCK });
  const engole = interpolate(frame, [impactFrame + 6, impactFrame + 26], [0, 1], { ...clamp, easing: SUCK });
  const uCli = voltaAoCliente((frame % 70) / 70);
  const lane: LaneGeo = { x1: 1180, y1: 880, x2: 1740, y2: 880 };
  const laneCli: LaneGeo = { x1: 1180, y1: 976, x2: 1740, y2: 976 };
  const pt = pontoNaLane(laneCli, uCli);
  const abertaProva = interpolate(frame, [impactFrame - 6, impactFrame], [0, 1], clamp) * (1 - solda);
  const va = pontoNaLane(lane, 0.62 - 0.05 * abertaProva);
  const vb = pontoNaLane(lane, 0.62 + 0.05 * abertaProva);
  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg width={1920} height={1080} style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
        <CasoDefs id="prova" />
        {ESTADOS_CASO.map((e, i) => (
          <CardCaso
            key={e}
            x={330 + i * 400}
            y={230}
            estado={e}
            t={nasceCaso(frame, 1 + i * 3, 6)}
            pilha={e === "aguarda" ? 1 : 0}
            escala={1.05 + imp.pulse * (i === 2 ? 1 : 0)}
            filtro={GL}
          />
        ))}
        {ESTADOS_CASO.map((e, i) => (
          <Lacre
            key={`l${e}`}
            x={330 + i * 400 - CASO.w / 2 - 4}
            y={330}
            estado={e}
            estala={e === "resolvido" ? estala : 0}
            filtro={GL}
          />
        ))}
        <text x={80} y={236} fill={KIN.ink} fontFamily="Inter, system-ui" fontWeight={600} fontSize={PISO}>
          estados
        </text>

        <g transform="translate(240 480)">
          <Trilho
            x={0}
            y={0}
            ocupados={3}
            aceso={1}
            snap={snap}
            t={interpolate(frame, [6, 34], [0, 1], { ...clamp, easing: SUCK })}
            filtro={GL}
          />
          <CardCaso
            x={entalheXY(1, TRILHO_N, 0, 0).x}
            y={entalheXY(1, TRILHO_N, 0, 0).y}
            estado="abre"
            t={interpolate(frame, [16, 40], [0, 1], { ...clamp, easing: SUCK })}
            escala={ESCALA_NO_ENTALHE * (1 + imp.pulse)}
            filtro={GL}
          />
        </g>

        <g transform="translate(1180 500)">
          <Chave x={0} y={0} giro={giro} t={interpolate(frame, [10, 32], [0, 1], { ...clamp, easing: SUCK })} filtro={GL} />
          <Ficha x={150} y={0} t={interpolate(frame, [20, 40], [0, 1], { ...clamp, easing: SUCK })} engole={engole} filtro={GL} />
        </g>
        <Borrao rect={{ x: 1420, y: 440, w: 360, h: 120 }} id="prova" t={interpolate(frame, [24, 48], [0, 1], clamp)} />

        <g>
          <g stroke={KIN.cyan} strokeWidth={3} strokeLinecap="round" opacity={0.75} fill="none">
            <path d={`M ${lane.x1} ${lane.y1} H ${va.x.toFixed(1)}`} />
            <path d={`M ${vb.x.toFixed(1)} ${lane.y1} H ${lane.x2}`} />
            <path d={`M ${laneCli.x1} ${laneCli.y1} H ${laneCli.x2}`} opacity={0.5} />
          </g>
          <Fenda
            l={lane}
            u={0.62}
            t={interpolate(frame, [impactFrame - 6, impactFrame], [0, 1], clamp)}
            solda={solda}
            brilho={piscaFenda(frame)}
            estilhaco={estilhaco}
            filtro={GL}
          />
          <circle cx={pt.x} cy={pt.y} r={9} fill={KIN.cyan} opacity={0.95} />
          <circle cx={pt.x} cy={pt.y} r={18} fill={KIN.cyan} opacity={0.14} />
        </g>

        {erros.map((m, i) => (
          <text key={i} x={80} y={1030 - i * 34} fill={KIN.red} fontFamily="Inter, system-ui" fontWeight={800} fontSize={PISO}>
            {m}
          </text>
        ))}
      </svg>
      <AbsoluteFill
        style={{
          background: `radial-gradient(38% 38% at 62% 42%, ${KIN.gold}, transparent 62%)`,
          opacity: imp.flash * 0.5,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

