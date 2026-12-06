import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { Flash, GlowDefs, KIN, PISO, SNAP, clamp, fit, useImpact } from "./fx";
import { ARROBA_D } from "./fichasSupabase";
import { Tr } from "./kitEnxameLoja";
import { LAJE, LajeGeo, MORTO, lajeGeo, Celulas, Laje, LajeDefs, flutua } from "./lajeVps";
import { Feixe as FeixeReto, PORTA } from "./portaDaVps";
import { Pose, swDaPose } from "./chassiSoVendas";

export type { Pose };
export { swDaPose };

export const PLACA = { segmentos: 3, juntas: 2, sw: 2.5 } as const;

export const SLOT_FRENTE = { w: 84, h: 44 } as const;

export const PLACA_BOX = { w: 452, h: 64 } as const;

export const SEG = {
  pad: 8,
  y: 10,
  h: SLOT_FRENTE.h,
  r: 6,

  w: [SLOT_FRENTE.w, 216, 136] as const,

  junta: { pinoR: 4, morde: 7 },

  corpoMin: 30,
  corpoMax: 34,

  k: 0.55,

  parafuso: { r: 3.2, dx: 13 },
} as const;

export const ARROBA_EXT = 15;

export const CORES = {
  corpo: KIN.gold,
  junta: KIN.cyan,
  slotVazio: KIN.cyan,
  arroba: KIN.gold,
  silhueta: MORTO,
  feixeLateral: KIN.cyan,
  feixeFace: KIN.green,
} as const;

export const segGeo = (i: number) => {
  const idx = Math.max(0, Math.min(PLACA.segmentos - 1, i));
  let x = SEG.pad;
  for (let k = 0; k < idx; k++) x += SEG.w[k]!;
  const w = SEG.w[idx]!;
  return { x, y: SEG.y, w, h: SEG.h, cx: x + w / 2, cy: SEG.y + SEG.h / 2 };
};

export const juntaX = (i: number) => segGeo(i).x + segGeo(i).w;

export const transf = (p: Pose) =>
  `translate(${p.cx} ${p.cy}) rotate(${p.rot}) scale(${p.escala}) translate(${-PLACA_BOX.w / 2} ${-PLACA_BOX.h / 2})`;

export const corpoSeg = (texto: string, i: number) =>
  fit(Math.max(1, texto.length), segGeo(i).w - 14, SEG.corpoMin, SEG.corpoMax, SEG.k);

export const LAJE_DOMINIO: LajeGeo = lajeGeo(300, 300, 420);

export const POSE_TRILHO: Pose = { cx: 280, cy: 150, escala: 1, rot: 0 };

export const POSE_ATARRAXA: Pose = { cx: LAJE_DOMINIO.cx, cy: LAJE_DOMINIO.yf + 8, escala: 0.95, rot: 0 };

export const poseGuardada = (cx: number, cy: number, escala = 0.6): Pose => ({ cx, cy, escala, rot: 0 });

export const tarjaXY = (g: LajeGeo = LAJE_DOMINIO) => ({ x: g.cx, y: g.yf + 8 });

export const portaLateralXY = (g: LajeGeo = LAJE_DOMINIO) => ({
  x: g.xf0 + (g.xf1 - g.xf0) * 0.1,
  y: (g.y + g.yf) / 2,
});

export const faceXY = (g: LajeGeo = LAJE_DOMINIO) => ({ x: g.centro.x, y: g.centro.y });

export type EstadoPlaca = "monta" | "atarraxa" | "guardada";

const PLANO: Record<EstadoPlaca, { cor: string; fill: number; halo: number; texto: boolean; parafusos: boolean; opBase: number }> = {

  monta: { cor: CORES.corpo, fill: 0.07, halo: 3.4, texto: true, parafusos: false, opBase: 1 },

  atarraxa: { cor: CORES.corpo, fill: 0.16, halo: 4.2, texto: true, parafusos: true, opBase: 1 },

  guardada: { cor: CORES.silhueta, fill: 0.09, halo: 3.0, texto: false, parafusos: false, opBase: 0.95 },
};

const rectD = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

export const Placa: React.FC<{
  pose: Pose;
  estado?: EstadoPlaca;

  seg?: number[];

  juntas?: number[];

  textos?: string[];

  borrao?: number;

  pulse?: number;
  sw?: number;
  op?: number;
  glow?: string;
}> = ({ pose, estado = "monta", seg, juntas, textos, borrao = 0, pulse = 0, sw, op = 1, glow }) => {
  const plano = PLANO[estado];
  const opv = op * plano.opBase;
  if (opv <= 0.005) return null;
  const traco = sw ?? swDaPose(pose, PLACA.sw);
  const s = (i: number) => Math.max(0, Math.min(1, seg?.[i] ?? 1));
  const j = (i: number) => Math.max(0, Math.min(1, juntas?.[i] ?? 0));
  const txt = (i: number) => (plano.texto ? (textos?.[i] ?? "") : "");
  return (
    <g
      transform={transf({ ...pose, escala: pose.escala * (1 + pulse) })}
      opacity={opv}
      style={borrao > 0.01 ? { filter: `blur(${6 * borrao}px)` } : undefined}
    >
      {Array.from({ length: PLACA.segmentos }, (_, i) => {
        const g = segGeo(i);
        const v = s(i);
        if (v <= 0.005) return null;
        const esc = 0.6 + 0.4 * SNAP(Math.min(1, v));
        const dy = (1 - v) * -34;
        const corpo = txt(i) ? corpoSeg(txt(i), i) : 0;
        return (
          <g key={i} opacity={Math.min(1, v * 1.6)} transform={`translate(${g.cx} ${g.cy + dy}) scale(${esc}) translate(${-g.cx} ${-g.cy})`}>
            <Tr d={rectD(g.x, g.y, g.w, g.h, SEG.r)} cor={plano.cor} sw={traco} draw={Math.min(1, v * 1.3)} fill={plano.fill} halo={plano.halo} />
            {plano.parafusos && (
              <>
                <circle cx={g.x + SEG.parafuso.dx} cy={g.cy} r={SEG.parafuso.r} fill={plano.cor} opacity={0.9} filter={glow} />
                <circle cx={g.x + g.w - SEG.parafuso.dx} cy={g.cy} r={SEG.parafuso.r} fill={plano.cor} opacity={0.9} filter={glow} />
              </>
            )}
            {corpo > 0 && v > 0.55 && (
              <text
                x={g.cx}
                y={g.cy}
                fill={plano.cor}
                fontSize={corpo}
                fontFamily="Inter, system-ui, sans-serif"
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="central"
                opacity={interpolate(v, [0.55, 0.8], [0, 1], clamp)}
                style={{ paintOrder: "stroke", stroke: "rgba(7,9,14,0.9)", strokeWidth: 6 }}
              >
                {txt(i)}
              </text>
            )}
          </g>
        );
      })}
      {Array.from({ length: PLACA.juntas }, (_, i) => {
        const vivo = Math.min(s(i), s(i + 1));
        if (vivo <= 0.4) return null;
        const x = juntaX(i);
        const yc = SEG.y + SEG.h / 2;
        const m = SEG.junta.morde;
        const flash = j(i);
        return (
          <g key={`j${i}`} opacity={Math.min(1, (vivo - 0.4) / 0.4)}>
            <path
              d={`M${x} ${SEG.y + 4} L${x - m} ${yc - m} L${x + m} ${yc + m} L${x} ${SEG.y + SEG.h - 4}`}
              fill="none"
              stroke={flash > 0.02 ? CORES.junta : plano.cor}
              strokeWidth={traco * (1 + flash)}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.55 + 0.45 * flash}
            />
            <circle cx={x} cy={yc} r={SEG.junta.pinoR * (1 + 0.9 * flash)} fill={flash > 0.02 ? CORES.junta : plano.cor} opacity={0.35 + 0.65 * flash} filter={glow} />
            {flash > 0.02 && <circle cx={x} cy={yc} r={SEG.junta.pinoR * 4.5 * flash} fill={CORES.junta} opacity={0.25 * flash} />}
          </g>
        );
      })}
    </g>
  );
};

export const Trilho: React.FC<{ pose: Pose; p?: number; sw?: number; op?: number }> = ({ pose, p = 1, sw, op = 1 }) => {
  if (p <= 0.005 || op <= 0.005) return null;
  const traco = sw ?? swDaPose(pose, PLACA.sw);
  const yb = SEG.y + SEG.h + 6;
  return (
    <g transform={transf(pose)} opacity={op}>
      <line
        x1={SEG.pad}
        y1={yb}
        x2={SEG.pad + (PLACA_BOX.w - 2 * SEG.pad) * p}
        y2={yb}
        stroke={CORES.corpo}
        strokeWidth={Math.max(1.2, traco * 0.7)}
        strokeOpacity={0.45}
        strokeLinecap="round"
      />
      {Array.from({ length: PLACA.segmentos }, (_, i) => {
        const g = segGeo(i);
        const v = Math.max(0, Math.min(1, p * PLACA.segmentos - i));
        if (v <= 0.01) return null;
        return (
          <path
            key={i}
            d={`M${g.x + 6} ${yb - 9} V${yb} H${g.x + g.w - 6} V${yb - 9}`}
            fill="none"
            stroke={CORES.corpo}
            strokeWidth={Math.max(1.2, traco * 0.7)}
            strokeOpacity={0.5 * v}
            strokeDasharray="5 4"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

export type ConteudoSlot = "palavra" | "arroba" | null;

export const Slot: React.FC<{
  pose: Pose;
  conteudo?: ConteudoSlot;

  texto?: string;

  piscar?: number;

  colchete?: number;

  risco?: number;

  giro?: number;

  cravada?: number;

  vaoOp?: number;
  sw?: number;
  op?: number;
  glow?: string;
}> = ({ pose, conteudo = null, texto = "", piscar = 0, colchete = 0, risco = 0, giro = 0, cravada = 1, vaoOp = 1, sw, op = 1, glow }) => {
  if (op <= 0.005) return null;
  const traco = sw ?? swDaPose(pose, PLACA.sw);
  const g = segGeo(0);
  const vazio = conteudo === null;
  const corVao = vazio ? CORES.slotVazio : CORES.corpo;
  const respiro = 0.45 + 0.55 * Math.max(0, Math.min(1, piscar));
  const cr = Math.max(0, Math.min(1, cravada));
  const corpo = texto ? corpoSeg(texto, 0) : 0;
  return (
    <g transform={transf(pose)} opacity={op}>
      {vaoOp > 0.005 && (
      <path
        d={rectD(g.x, g.y, SLOT_FRENTE.w, SLOT_FRENTE.h, SEG.r)}
        fill={corVao}
        stroke={corVao}
        strokeWidth={traco}
        strokeDasharray={vazio ? "7 5" : undefined}
        strokeOpacity={(vazio ? respiro : 0.95) * vaoOp}
        fillOpacity={(vazio ? 0.06 * respiro : 0.14) * vaoOp}
        strokeLinejoin="round"
      />
      )}
      {conteudo === "palavra" && corpo > 0 && (
        <g transform={`translate(${g.cx} ${g.cy}) scale(${0.7 + 0.3 * SNAP(cr) + 0.06 * (1 - cr)}) translate(${-g.cx} ${-g.cy})`} opacity={Math.min(1, cr * 2)}>
          <text
            x={g.cx}
            y={g.cy}
            fill={CORES.corpo}
            fontSize={corpo}
            fontFamily="Inter, system-ui, sans-serif"
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="central"
            style={{ paintOrder: "stroke", stroke: "rgba(7,9,14,0.9)", strokeWidth: 6 }}
          >
            {texto}
          </text>
        </g>
      )}
      {conteudo === "arroba" && (
        <g
          transform={`translate(${g.cx} ${g.cy}) rotate(${giro * 360}) scale(${(SLOT_FRENTE.h * 0.8) / ARROBA_EXT}) translate(-12 -12)`}
          opacity={Math.min(1, cr * 2)}
        >
          <path d={ARROBA_D} fill="none" stroke={CORES.arroba} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" opacity={0.22} transform="scale(1)" filter={glow} />
          <path d={ARROBA_D} fill="none" stroke={CORES.arroba} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {colchete > 0.01 && (
        <g opacity={colchete} stroke={CORES.junta} strokeWidth={traco} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${g.x - 6 + 12 * (1 - colchete)} ${g.y - 8} h-9 v${SLOT_FRENTE.h + 16} h9`} />
          <path d={`M${g.x + SLOT_FRENTE.w + 6 - 12 * (1 - colchete)} ${g.y - 8} h9 v${SLOT_FRENTE.h + 16} h-9`} />
        </g>
      )}
      {risco > 0.01 && (
        <line
          x1={juntaX(0)}
          y1={g.y - 12}
          x2={juntaX(0)}
          y2={g.y - 12 + (SLOT_FRENTE.h + 24) * risco}
          stroke={CORES.junta}
          strokeWidth={Math.max(1.4, traco * 0.8)}
          strokeDasharray="4 4"
          opacity={0.8 * risco}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

export type Destino = "portaLateral" | "face";

export const alvoFeixe = (destino: Destino, g: LajeGeo = LAJE_DOMINIO) =>
  destino === "face" ? faceXY(g) : portaLateralXY(g);

export const Feixe: React.FC<{

  de: { x: number; y: number };
  laje?: LajeGeo;
  destino?: Destino;
  p?: number;
  pulsos?: number[];
  cor?: string;
  op?: number;
  glow?: string;
}> = ({ de, laje = LAJE_DOMINIO, destino = "portaLateral", p = 1, pulsos, cor, op = 1, glow }) => {
  const alvo = alvoFeixe(destino, laje);
  const face = destino === "face";
  return (
    <FeixeReto
      x1={de.x}
      y1={de.y}
      x2={alvo.x}
      y2={alvo.y}
      p={p}
      rastro={face ? 0.6 : 0}
      pulsos={pulsos}
      cor={cor ?? (face ? CORES.feixeFace : CORES.feixeLateral)}
      sw={PORTA.feixe.sw * (face ? 3 : 1)}
      op={op}
      glow={glow}
    />
  );
};

export const verificaDominioPlaca = (): string[] => {
  const e: string[] = [];
  if (PLACA.segmentos !== 3 || PLACA.juntas !== 2) e.push("assinatura de forma quebrada (3 segmentos / 2 juntas)");
  const soma = SEG.w.reduce((a, b) => a + b, 0) + 2 * SEG.pad;
  if (soma !== PLACA_BOX.w) e.push(`segmentos somam ${soma}, berço tem ${PLACA_BOX.w}`);
  if (SEG.w[0] !== SLOT_FRENTE.w || SEG.h !== SLOT_FRENTE.h) e.push("o segmento da frente não é o SLOT_FRENTE");

  const menor = corpoSeg(".seudominio", 1) * POSE_ATARRAXA.escala;
  if (menor < PISO) e.push(`rótulo a ${menor.toFixed(1)}px no quadro — abaixo do piso ${PISO}`);
  const menor2 = corpoSeg(".com.br", 2) * POSE_ATARRAXA.escala;
  if (menor2 < PISO) e.push(`.com.br a ${menor2.toFixed(1)}px no quadro — abaixo do piso ${PISO}`);

  const meia = (PLACA_BOX.w * POSE_ATARRAXA.escala) / 2;
  if (POSE_ATARRAXA.cx - meia < 20 || POSE_ATARRAXA.cx + meia > 560) e.push("placa atarraxada sai da zona x20-560");
  if (POSE_TRILHO.cx - PLACA_BOX.w / 2 < 20 || POSE_TRILHO.cx + PLACA_BOX.w / 2 > 560) e.push("placa no trilho sai da zona x20-560");
  if (LAJE_DOMINIO.x0 < 20 || LAJE_DOMINIO.xf1 > 560 || LAJE_DOMINIO.pes[0]!.y1 > 450) e.push("laje fora da zona da ilha");
  return e;
};

export const provaDominioPlacaSchema = z.object({
  durF: z.number().default(210),
  impactFrame: z.number().default(120),
});
export const provaDominioPlacaDefaults = provaDominioPlacaSchema.parse({});

const Rotulo: React.FC<{ texto: string; x: number; y: number; cor?: string }> = ({ texto, x, y, cor = KIN.ink }) => (
  <text x={x} y={y} fill={cor} fontSize={PISO} fontFamily="Inter, system-ui, sans-serif" fontWeight={700} textAnchor="middle">
    {texto}
  </text>
);

export const ProvaDominioPlaca: React.FC<z.infer<typeof provaDominioPlacaSchema>> = ({ impactFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame);
  const problemas = verificaDominioPlaca();

  const entra = interpolate(frame, [0, 8], [0, 1], clamp);

  const sg = [0, 1, 2].map((i) => spring({ frame: frame - 6 - i * 4, fps, config: { damping: 13, mass: 0.5, stiffness: 170 } }));
  const jf = [0, 1].map((i) => interpolate(frame - (18 + i * 4), [0, 1, 7], [0, 1, 0], clamp));

  const pousa = interpolate(frame, [impactFrame - 22, impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const borra = interpolate(frame, [impactFrame - 22, impactFrame - 6, impactFrame], [0, 0.8, 0], clamp);

  const piscar = 0.5 + 0.5 * Math.sin(frame / 6);
  const cravaP = spring({ frame: frame - 20, fps, config: { damping: 11, mass: 0.5, stiffness: 190 } });
  const arrobaP = spring({ frame: frame - impactFrame, fps, config: { damping: 12, mass: 0.6, stiffness: 150 } });
  const feixeP = interpolate(frame, [24, 44], [0, 1], clamp);
  const feixeFaceP = interpolate(frame, [impactFrame, impactFrame + 10], [0, 1], clamp);

  const flut = flutua(frame);
  const lj = lajeGeo(LAJE_DOMINIO.cx, LAJE_DOMINIO.y + flut, LAJE_DOMINIO.w);
  const tarja = tarjaXY(lj);
  const poseAtarraxa: Pose = {
    ...POSE_ATARRAXA,
    cy: interpolate(pousa, [0, 1], [POSE_TRILHO.cy + 100, lj.yf + 8]),
    escala: interpolate(pousa, [0, 1], [1, POSE_ATARRAXA.escala]),
  };

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <GlowDefs id="dp-glow" std={3.2} />
        </defs>
        <LajeDefs id="dp" />

        <g opacity={entra}>
          <Trilho pose={POSE_TRILHO} p={1} />
          <Placa pose={POSE_TRILHO} estado="monta" seg={sg} juntas={jf} textos={["crm", ".seudominio", ".com.br"]} glow="url(#dp-glow)" />
          <Rotulo texto="monta" x={POSE_TRILHO.cx} y={92} />
        </g>

        <g opacity={entra}>
          <Laje g={lj} estado="solida" costura={0.35 + 0.65 * pousa} corCostura={pousa > 0.9 ? KIN.green : KIN.cyan} grade={0.4} />
          <Celulas x={tarja.x} y={tarja.y} n={4} acesas={0} cor={MORTO} op={1 - pousa} />
          <Placa pose={poseAtarraxa} estado="atarraxa" borrao={borra} pulse={imp.pulse} textos={["crm", ".seudominio", ".com.br"]} glow="url(#dp-glow)" />
          <Rotulo texto="atarraxa" x={lj.cx} y={430} />
        </g>

        {(
          [
            { c: null as ConteudoSlot, y: 180, r: "slot vazio", cr: 1, gi: 0 },
            { c: "palavra" as ConteudoSlot, y: 400, r: "palavra", cr: cravaP, gi: 0 },
            { c: "arroba" as ConteudoSlot, y: 620, r: "arroba", cr: arrobaP, gi: 1.5 * arrobaP },
          ]
        ).map((it, i) => {
          const pose: Pose = { cx: 1010, cy: it.y, escala: 1, rot: 0 };
          return (
            <g key={i} opacity={entra}>
              <Placa pose={pose} estado="atarraxa" seg={[0, 1, 1]} textos={["", ".seudominio", ".com.br"]} glow="url(#dp-glow)" />
              <Slot
                pose={pose}
                conteudo={it.c}
                texto={it.c === "palavra" ? "crm" : ""}
                piscar={it.c === null ? piscar : 0}
                colchete={it.c === "palavra" ? 1 : 0}
                risco={it.c === "palavra" ? 1 : 0}
                giro={it.gi}
                cravada={it.cr}
                vaoOp={it.c === "arroba" ? 1 - 0.85 * arrobaP : 1}
                glow="url(#dp-glow)"
              />
              <Rotulo texto={it.r} x={1010} y={it.y + 78} />
            </g>
          );
        })}

        {(["portaLateral", "face"] as Destino[]).map((d, i) => {
          const g = lajeGeo(1580, 300 + i * 330 + flut, 300);
          const de = { x: 1330, y: 300 + i * 330 + 20 };
          return (
            <g key={d} opacity={entra}>
              <Laje g={g} estado="solida" costura={d === "face" ? 1 : 0.3} corCostura={d === "face" ? KIN.green : KIN.cyan} grade={0.35} />
              <Feixe de={de} laje={g} destino={d} p={d === "face" ? feixeFaceP : feixeP} pulsos={[((frame % 40) / 40)]} glow="url(#dp-glow)" />
              <Rotulo texto={d} x={1580} y={300 + i * 330 + 130} />
            </g>
          );
        })}

        <g opacity={entra}>
          <Placa pose={poseGuardada(1010, 860)} estado="guardada" />
          <Rotulo texto="guardada 0,6" x={1010} y={930} />
        </g>

        <Rotulo texto={problemas.length === 0 ? "geometria OK" : problemas[0]!} x={960} y={1040} cor={problemas.length === 0 ? KIN.green : KIN.red} />
      </svg>
      <Flash opacity={imp.flash} color="#FFFFFF" at="20% 34%" />
    </AbsoluteFill>
  );
};

