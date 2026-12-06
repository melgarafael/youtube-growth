import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { SANS } from "./kitB3";
import { ScrimBox } from "./scrimBox";
import { Laje, LajeDefs, ModuloSistema, flutua, lajeGeo, MORTO } from "./lajeVps";
import { Glifo } from "./glifosV2";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

type Planta = {
  W: number; H: number;
  pil: { x: number; y: number; w: number; h: number; fs: number; cadR: number };
  eti: { x: number; y: number; w: number; h: number } | null;
  laje: { cx: number; y: number; w: number; mod: number };
  linha: { x: number; y: number; h: number; slots: number[] } | null;
  guia: { x0: number; x1: number; y: number } | null;
};
const PLANTAS: Record<string, Planta> = {

  aponta: {
    W: 470, H: 300,
    pil: { x: 40, y: 18, w: 390, h: 44, fs: 26, cadR: 8 },
    eti: { x: 40, y: 96, w: 150, h: 48 },
    laje: { cx: 348, y: 220, w: 170, mod: 92 },
    linha: null,
    guia: { x0: 60, x1: 330, y: 120 },
  },

  link: {
    W: 1920, H: 1080,
    pil: { x: 360, y: 130, w: 1200, h: 130, fs: 76, cadR: 15 },
    eti: { x: 300, y: 640, w: 380, h: 130 },
    laje: { cx: 1400, y: 820, w: 460, mod: 210 },
    linha: null,
    guia: null,
  },

  nome: {
    W: 540, H: 360,
    pil: { x: 15, y: 56, w: 510, h: 52, fs: 38, cadR: 9 },
    eti: null,
    laje: { cx: 385, y: 292, w: 130, mod: 70 },
    linha: { x: 40, y: 186, h: 56, slots: [80, 170, 100] },
    guia: null,
  },

  ip: {
    W: 600, H: 340,
    pil: { x: 20, y: 24, w: 560, h: 52, fs: 38, cadR: 9 },
    eti: null,
    laje: { cx: 470, y: 240, w: 150, mod: 80 },
    linha: { x: 20, y: 116, h: 56, slots: [80, 150, 110] },
    guia: null,
  },
};

export const registroASchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  estado: z.enum(["aponta", "link", "nome", "ip"]),
  impactFrame: z.number().int(),

  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),

  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),

  segmentos: z.array(z.string()),

  segFrames: z.array(z.number()),

  endereco: z.string(),

  tipo: z.string(),
  corBase: z.string(), corPulso: z.string(), corOk: z.string(), corMorta: z.string(),
  sw: z.number(),
});
export const registroADefaults: z.infer<typeof registroASchema> = {
  durF: 214, transparent: true, estado: "aponta", impactFrame: 73,
  zx: 1450, zy: 0, zw: 470, zh: 360,
  scrimOp: 0.78, scrimFadeL: 60, scrimFadeR: 0, scrimFadeT: 0, scrimFadeB: 70,
  fadeOutF: 6,
  segmentos: [], segFrames: [], endereco: "", tipo: "",
  corBase: KIN.gold, corPulso: KIN.cyan, corOk: KIN.green, corMorta: MORTO, sw: 3,
};

export const MotionRegistroA: React.FC<z.infer<typeof registroASchema>> = ({
  durF, transparent, estado, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  segmentos, segFrames, endereco, tipo, corBase, corPulso, corOk, corMorta, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = PLANTAS[estado]!;
  const cheio = estado === "link";
  const imp = useImpact(frame, fps, impactFrame, { shake: cheio ? 3 : 2, pulse: 0.06, flashDur: 9 });

  const fade = cheio ? 1 : c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = cheio ? 1 : c01(ip(frame, [0, 6], [0, 1], OUT));
  const vivo = fade * entra;

  const s = Math.min(zw / P.W, zh / P.H);
  const tx = zx + (zw - P.W * s) / 2;
  const ty = zy + (zh - P.H * s) / 2;

  const bob = flutua(frame, 3, 0.8);
  const lj = lajeGeo(P.laje.cx, P.laje.y + bob, P.laje.w);
  const modBase = lj.y - 2;

  const B = {
    aponta: { guia: 12, eti: 41, laje: 55, seta0: 55, seta1: 73, pisca: 87, respira: 112, pil: 183, pilGlow: 188 },
    link: { pulso: 87 },
    nome: { colchDom: 12, modPisca: 62, crmGlow: 99, onda: [117, 151, 160], copia: 182, pousa: 203 },
    ip: { cel: 12, respira: 26, dupl: 107, pousa: 124, slot2: 154, lacre: 201, lacre2: 224, pulso: 275, chega: 346, engr: 364 },
  } as const;

  const glow = "url(#ra-glow)";

  const pilP =
    estado === "aponta" ? c01(ip(frame, [B.aponta.pil, B.aponta.pil + 9], [0, 1], OUT)) : 1;
  const pilGlow =
    estado === "aponta"
      ? ip(frame, [B.aponta.pilGlow, B.aponta.pilGlow + 3, B.aponta.pilGlow + 9], [0, 1, 0])
      : estado === "link"
        ? Math.min(1, imp.pulse * 8)
        : 0;
  const pilEsc = cheio ? 1 + imp.pulse * 0.4 : 1;

  const lajeP =
    estado === "aponta" ? c01(ip(frame, [B.aponta.laje, B.aponta.laje + 10], [0, 1], OUT)) : 1;
  const respiro =
    estado === "aponta" && frame >= B.aponta.respira
      ? 0.35 + 0.2 * (0.5 + 0.5 * Math.sin(((frame - B.aponta.respira) / 30) * (2 * Math.PI) / 1.2))
      : 0;
  const modOp =
    estado === "aponta"
      ? frame >= B.aponta.respira ? respiro / 0.45 : 1
      : 1;
  const modPisca =
    estado === "aponta"
      ? ip(frame, [B.aponta.pisca, B.aponta.pisca + 3, B.aponta.pisca + 10], [0, 1, 0])
      : estado === "nome"
        ? ip(frame, [B.nome.modPisca, B.nome.modPisca + 3, B.nome.modPisca + 12], [0, 1, 0])
        : estado === "link"
          ? ip(frame, [B.link.pulso + 9, B.link.pulso + 13, B.link.pulso + 26], [0, 1, 0])
          : ip(frame, [B.ip.chega, B.ip.chega + 4, B.ip.chega + 16], [0, 1, 0]);
  const lajeSobe = estado === "ip" ? ip(frame, [B.ip.respira, B.ip.respira + 6, B.ip.respira + 16], [0, -6, 0], OUT) : 0;

  const guiaP = estado === "aponta" ? c01(ip(frame, [B.aponta.guia, B.aponta.guia + 8], [0, 1], OUT)) : 0;
  const etiSpring = spring({ frame: frame - B.aponta.eti, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } });
  const etiP = estado === "aponta" ? c01(ip(frame, [B.aponta.eti, B.aponta.eti + 6], [0, 1])) : 1;
  const etiEsc = estado === "aponta" ? ip(etiSpring, [0, 1], [0.72, 1]) : 1;
  const setaT =
    estado === "aponta" ? c01(ip(frame, [B.aponta.seta0, B.aponta.seta1], [0, 1], SUCK)) : 1;
  const setaBlur = estado === "aponta" ? ip(frame, [B.aponta.seta0, B.aponta.seta1 - 5, B.aponta.seta1], [0, 5, 0]) : 0;

  const fsLink = P.pil.fs;

  const copiaT = estado === "nome" ? c01(ip(frame, [B.nome.copia, B.nome.pousa], [0, 1])) : 0;
  const crmGlow = estado === "nome" ? ip(frame, [B.nome.crmGlow, B.nome.crmGlow + 3, B.nome.crmGlow + 12], [0, 1, 0.45]) : 0;
  const colchDom = estado === "nome" ? c01(ip(frame, [B.nome.colchDom, B.nome.colchDom + 8], [0, 1], OUT)) : 0;
  const colchCrm = estado === "nome" ? c01(ip(frame, [B.nome.crmGlow, B.nome.crmGlow + 7], [0, 1], OUT)) : 0;

  const celAcesa = estado === "ip" ? c01(ip(frame, [B.ip.cel, B.ip.cel + 6], [0.4, 1], OUT)) : 0.4;
  const voaT = estado === "ip" ? c01(ip(frame, [B.ip.dupl, B.ip.pousa], [0, 1], SUCK)) : 0;
  const slot2Solido = estado === "ip" ? c01(ip(frame, [B.ip.slot2, B.ip.slot2 + 5], [0, 1], SNAP)) : 0;
  const lacreP = estado === "ip" ? c01(ip(frame, [B.ip.lacre - 6, B.ip.lacre], [0, 1], OUT)) : 0;
  const pulsoT = estado === "ip"
    ? c01(ip(frame, [B.ip.pulso, B.ip.chega], [0, 1]))
    : estado === "link"
      ? c01(ip(frame, [B.link.pulso, B.link.pulso + 9], [0, 1], SUCK))
      : 0;
  const engrP = estado === "ip" ? c01(ip(frame, [B.ip.engr, B.ip.engr + 8], [0, 1], OUT)) : 0;
  const suga = estado === "ip" ? c01(ip(frame, [B.ip.engr, B.ip.engr + 12], [1, 0.3], SUCK)) : 1;
  const sugaOp = estado === "ip" ? c01(ip(frame, [B.ip.engr + 4, B.ip.engr + 12], [1, 0])) : 1;

  const L = P.linha;
  const slotX: number[] = [];
  if (L) {
    let acc = L.x;
    for (const w of L.slots) { slotX.push(acc); acc += w + 6; }
  }

  const setaDe = estado === "aponta"
    ? { x: (P.eti!.x + P.eti!.w), y: P.guia!.y }
    : estado === "link"
      ? { x: P.eti!.x + P.eti!.w, y: P.eti!.y + P.eti!.h / 2 }
      : { x: L ? L.x + L.slots.reduce((a, b) => a + b, 0) + 12 : 0, y: L ? L.y + L.h / 2 : 0 };
  const setaPara = estado === "aponta"
    ? { x: lj.x0, y: P.guia!.y }
    : estado === "link"
      ? { x: lj.x0 - 10, y: lj.y - P.laje.mod * 0.4 }
      : { x: lj.x0 - 6, y: lj.y - P.laje.mod * 0.35 };
  const setaX = setaDe.x + (setaPara.x - setaDe.x) * setaT;
  const setaY = setaDe.y + (setaPara.y - setaDe.y) * setaT;

  const cel = { w: 18, h: 14, gap: 4 };
  const celXY = (i: number) => ({ x: lj.cx - (4 * cel.w + 3 * cel.gap) / 2 + i * (cel.w + cel.gap), y: lj.yf + 8 });
  const celAlvo = (i: number) => (L ? { x: slotX[2] + 12 + i * (cel.w + cel.gap), y: L.y + L.h / 2 - cel.h / 2 } : celXY(i));

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <GlowDefs id="ra-glow" std={3} />
          <GlowDefs id="ra-glow-forte" std={7} />
        </defs>
        <LajeDefs id="ra-laje" />

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY}) translate(${tx} ${ty}) scale(${s})`}>
          {estado === "aponta" && guiaP > 0.01 ? (
            <>
              <line x1={P.guia!.x0} y1={P.guia!.y} x2={P.guia!.x0 + (P.guia!.x1 - P.guia!.x0) * guiaP}
                y2={P.guia!.y} stroke={corMorta} strokeWidth={2} strokeDasharray="9 7" strokeLinecap="round" />
              {setaT > 0.01 ? (
                <line x1={setaDe.x} y1={P.guia!.y} x2={setaX} y2={P.guia!.y}
                  stroke={corBase} strokeWidth={3} strokeLinecap="round" opacity={0.9} />
              ) : null}
            </>
          ) : null}

          <g transform={`translate(0 ${lajeSobe})`} opacity={suga === 1 ? 1 : 1}>
            <Laje g={lj} p={lajeP} estado="solida" costura={0.7 + 0.3 * Math.sin(frame / 9)} sombra={0.35} />
            <ModuloSistema
              x={lj.cx} y={modBase} w={P.laje.mod} h={P.laje.mod * 0.6}
              estado={estado === "aponta" || estado === "link" ? "fantasma" : "fantasma"}
              op={(estado === "aponta" ? Math.max(0.55, modOp) : 1) * lajeP}
              whats={modPisca}
              pulso={1 + 0.08 * modPisca}
              glow={glow}
            />
            {estado === "ip"
              ? [0, 1, 2, 3].map((i) => {
                  const a = celXY(i);
                  return (
                    <rect key={`c${i}`} x={a.x} y={a.y} width={cel.w} height={cel.h} rx={2}
                      fill={corBase} fillOpacity={0.25 + 0.6 * celAcesa}
                      stroke={corBase} strokeOpacity={0.5 + 0.5 * celAcesa} strokeWidth={1.4}
                      filter={celAcesa > 0.8 && frame < B.ip.cel + 12 ? glow : undefined} />
                  );
                })
              : null}
          </g>

          {(estado === "aponta" && setaT > 0.01) || estado === "link" || estado === "nome" || estado === "ip" ? (
            <g style={setaBlur > 0.1 ? { filter: `blur(${setaBlur}px)` } : undefined}>
              {estado !== "aponta" ? (
                <line x1={setaDe.x} y1={setaDe.y} x2={setaPara.x} y2={setaPara.y}
                  stroke={estado === "ip" && pulsoT < 0.02 ? corMorta : corBase}
                  strokeWidth={estado === "link" ? 5 : 3}
                  strokeDasharray={estado === "ip" && pulsoT < 0.02 ? "8 6" : undefined}
                  strokeLinecap="round" opacity={0.9} />
              ) : null}
              {estado === "ip" && pulsoT > 0.02 ? (
                <line x1={setaDe.x} y1={setaDe.y}
                  x2={setaDe.x + (setaPara.x - setaDe.x) * pulsoT}
                  y2={setaDe.y + (setaPara.y - setaDe.y) * pulsoT}
                  stroke={corPulso} strokeWidth={4} strokeLinecap="round" filter={glow} />
              ) : null}
              <g transform={`translate(${setaX} ${setaY})`}>
                <path d={`M-12 -8 L2 0 L-12 8 Z`} fill={corPulso} opacity={0.95}
                  filter={estado === "aponta" ? glow : undefined} />
              </g>
            </g>
          ) : null}

          {P.eti ? (
            <g opacity={etiP} transform={`translate(${P.eti.x + P.eti.w / 2} ${P.eti.y + P.eti.h / 2}) scale(${etiEsc}) translate(${-(P.eti.x + P.eti.w / 2)} ${-(P.eti.y + P.eti.h / 2)})`}>
              <path
                d={`M${P.eti.x + 22} ${P.eti.y} H${P.eti.x + P.eti.w - 10} A10 10 0 0 1 ${P.eti.x + P.eti.w} ${P.eti.y + 10} V${P.eti.y + P.eti.h - 10} A10 10 0 0 1 ${P.eti.x + P.eti.w - 10} ${P.eti.y + P.eti.h} H${P.eti.x + 22} Z`}
                fill={corBase} fillOpacity={0.07} stroke={corBase} strokeWidth={cheio ? 5 : sw} />
              <path d={`M${P.eti.x + 22} ${P.eti.y} L${P.eti.x} ${P.eti.y + P.eti.h / 2} L${P.eti.x + 22} ${P.eti.y + P.eti.h}`}
                fill="none" stroke={corBase} strokeWidth={cheio ? 5 : sw} strokeLinejoin="round" />
              <circle cx={P.eti.x + 14} cy={P.eti.y + P.eti.h / 2} r={cheio ? 9 : 4.5}
                fill="none" stroke={corBase} strokeWidth={2.2}
                opacity={0.6 + 0.4 * (estado === "link" ? c01(ip(frame, [12, 20], [0, 1])) : 0)}
                filter={estado === "link" && frame > 12 ? glow : undefined} />
            </g>
          ) : null}

          {L ? (
            <g opacity={suga < 1 ? sugaOp : 1}
              transform={suga < 1 ? `translate(${lj.cx} ${lj.y - 40}) scale(${suga}) translate(${-lj.cx} ${-(lj.y - 40)})` : undefined}>
              {L.slots.map((w, i) => {
                const solido = i === 0 || (i === 1 && (estado === "nome" ? copiaT > 0.98 : slot2Solido > 0.5)) ||
                  (i === 2 && estado === "ip" && voaT > 0.98);
                return (
                  <rect key={`s${i}`} x={slotX[i]} y={L.y} width={w} height={L.h} rx={7}
                    fill={corBase} fillOpacity={solido ? 0.09 : 0.03}
                    stroke={solido ? corBase : corMorta} strokeWidth={solido ? sw : 2}
                    strokeDasharray={solido ? undefined : "7 6"} />
                );
              })}
              {tipo ? (
                <text x={slotX[0] + L.slots[0] / 2} y={L.y + L.h / 2} fontFamily={SANS} fontSize={30}
                  fontWeight={800} fill={KIN.paper} textAnchor="middle" dominantBaseline="central">{tipo}</text>
              ) : null}
              {lacreP > 0.01 ? (
                <rect x={L.x - 8} y={L.y - 8}
                  width={(L.slots.reduce((a, b) => a + b, 0) + 12 + 16) * lacreP}
                  height={L.h + 16} rx={10} fill="none" stroke={corOk} strokeWidth={3}
                  opacity={0.9} filter={glow} />
              ) : null}
              {estado === "ip" && pulsoT > 0.01 && pulsoT < 0.999 ? (
                <circle cx={L.x + (L.slots.reduce((a, b) => a + b, 0) + 12) * Math.min(1, pulsoT * 1.6)}
                  cy={L.y + L.h / 2} r={7} fill={corPulso} filter={glow} />
              ) : null}
            </g>
          ) : null}

          {estado === "ip" && voaT > 0.001
            ? [0, 1, 2, 3].map((i) => {
                const a = celXY(i), b = celAlvo(i);
                const x = a.x + (b.x - a.x) * voaT, y = a.y + (b.y - a.y) * voaT;
                const bl = ip(frame, [B.ip.dupl, B.ip.pousa - 4, B.ip.pousa], [0, 4, 0]);
                return (
                  <rect key={`v${i}`} x={x} y={y} width={cel.w} height={cel.h} rx={2}
                    fill={corBase} fillOpacity={0.85} stroke={corBase} strokeWidth={1.4}
                    opacity={sugaOp}
                    style={bl > 0.1 ? { filter: `blur(${bl}px)` } : undefined} />
                );
              })
            : null}

          {pilP > 0.01 ? (
            <g transform={`translate(${P.pil.x + P.pil.w / 2} ${P.pil.y + P.pil.h / 2}) scale(${pilEsc}) translate(${-(P.pil.x + P.pil.w / 2)} ${-(P.pil.y + P.pil.h / 2)})`}>
              <rect x={P.pil.x} y={P.pil.y} width={P.pil.w * (estado === "aponta" ? pilP : 1)} height={P.pil.h}
                rx={P.pil.h / 2} fill={KIN.bg} fillOpacity={cheio ? 0.55 : 0.35}
                stroke={KIN.paper} strokeOpacity={0.85} strokeWidth={cheio ? 4 : 2}
                filter={pilGlow > 0.05 ? glow : undefined} />
              {pilGlow > 0.02 ? (
                <rect x={P.pil.x} y={P.pil.y} width={P.pil.w} height={P.pil.h} rx={P.pil.h / 2}
                  fill="none" stroke={corPulso} strokeWidth={3} opacity={0.85 * pilGlow} filter={glow} />
              ) : null}
              <circle cx={P.pil.x + P.pil.cadR * 3} cy={P.pil.y + P.pil.h / 2} r={P.pil.cadR}
                fill="none" stroke={corBase} strokeWidth={2.4} opacity={0.95 * pilP} />
              {endereco && (estado === "nome" || estado === "ip") ? (
                <text x={P.pil.x + P.pil.cadR * 5} y={P.pil.y + P.pil.h / 2} fontFamily={SANS}
                  fontSize={P.pil.fs} fontWeight={800} dominantBaseline="central"
                  textLength={endereco.length * P.pil.fs * 0.55} lengthAdjust="spacing">
                  <tspan fill={corBase} fillOpacity={0.85 + 0.15 * crmGlow}
                    style={crmGlow > 0.3 ? { filter: "url(#ra-glow)" } : undefined}>
                    {endereco.split(".")[0]}
                  </tspan>
                  <tspan fill={KIN.paper}>{endereco.slice(endereco.split(".")[0].length)}</tspan>
                </text>
              ) : null}
              {cheio && segmentos.length > 0
                ? (() => {
                    const off = segmentos.map((_, i) => {
                      const f0 = segFrames[i] ?? 0;
                      const pr = spring({ frame: frame - f0, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
                      return i === 0
                        ? { x: 0, y: ip(pr, [0, 1], [-170, 0]) }
                        : { x: ip(pr, [0, 1], [300, 0]), y: 0 };
                    });
                    const somaX = off.reduce((a, o) => a + o.x, 0) - off.slice(0, -1).reduce((a, o) => a + o.x, 0);
                    return (
                      <text x={P.pil.x + P.pil.w / 2 + P.pil.cadR} y={P.pil.y + P.pil.h / 2}
                        fontFamily={SANS} fontSize={fsLink} fontWeight={800}
                        textAnchor="middle" dominantBaseline="central">
                        {segmentos.map((seg, i) => {
                          const f0 = segFrames[i] ?? 0;
                          const prev = i === 0 ? { x: 0, y: 0 } : off[i - 1];
                          return (
                            <tspan key={`sg${i}`} dx={off[i].x - prev.x} dy={off[i].y - prev.y}
                              fill={i === 0 ? corBase : KIN.paper}
                              fillOpacity={c01(ip(frame, [f0 - 1, f0 + 1], [0, 1]))}>{seg}</tspan>
                          );
                        })}
                        <tspan dx={-somaX} dy={-off[off.length - 1].y} fillOpacity={0}>.</tspan>
                      </text>
                    );
                  })()
                : null}
            </g>
          ) : null}

          {estado === "nome" && endereco ? (
            <>
              {(() => {
                const head = endereco.split(".")[0];
                const wHead = head.length * P.pil.fs * 0.55;
                const xIni = P.pil.x + P.pil.cadR * 5;
                const wTot = endereco.length * P.pil.fs * 0.55;
                const yB = P.pil.y + P.pil.h + 6;
                const yT = P.pil.y - 8;
                return (
                  <>
                    {colchDom > 0.01 ? (
                      <path d={`M${xIni + wHead} ${yB - 6} V${yB} H${xIni + wHead + (wTot - wHead) * colchDom} V${yB - 6}`}
                        fill="none" stroke={KIN.paper} strokeWidth={2} opacity={0.9} />
                    ) : null}
                    {colchCrm > 0.01 ? (
                      <path d={`M${xIni} ${yT + 6} V${yT} H${xIni + wHead * colchCrm} V${yT + 6}`}
                        fill="none" stroke={corBase} strokeWidth={2.6} opacity={0.95} filter={glow} />
                    ) : null}
                  </>
                );
              })()}
            </>
          ) : null}

          {estado === "nome" && copiaT > 0.001 && endereco && L ? (
            (() => {
              const head = endereco.split(".")[0];
              const a = { x: P.pil.x + P.pil.cadR * 5, y: P.pil.y + P.pil.h / 2 };
              const b = { x: slotX[1] + 16, y: L.y + L.h / 2 };
              const t = copiaT;
              const DESCE = 84;
              const T_SAI = 0.3;
              const eD = OUT(c01(t / T_SAI));
              const eT = SUCK(c01((t - T_SAI) / (1 - T_SAI)));
              const x = a.x + (b.x - a.x) * eT;
              const y = a.y + DESCE * eD + (b.y - a.y - DESCE) * eT;
              return (
                <text x={x} y={y} fontFamily={SANS} fontSize={P.pil.fs} fontWeight={800}
                  fill={corBase} dominantBaseline="central" filter={glow}>{head}</text>
              );
            })()
          ) : null}

          {cheio && pulsoT > 0.01 ? (
            (() => {
              const a = { x: P.pil.x + P.pil.cadR * 3, y: P.pil.y + P.pil.h };
              const m = { x: P.eti!.x + P.eti!.w / 2, y: P.eti!.y };
              const b = setaPara;
              const t = pulsoT;
              const pt = t < 0.45
                ? { x: a.x + (m.x - a.x) * (t / 0.45), y: a.y + (m.y - a.y) * (t / 0.45) }
                : { x: m.x + (b.x - m.x) * ((t - 0.45) / 0.55), y: m.y + (b.y - m.y) * ((t - 0.45) / 0.55) };
              return (
                <>
                  <line x1={a.x} y1={a.y} x2={m.x} y2={m.y} stroke={corBase} strokeWidth={2.5} opacity={0.5} />
                  <circle cx={pt.x} cy={pt.y} r={13} fill={corPulso} filter={glow}
                    style={{ filter: "blur(1.5px)" }} />
                  <circle cx={pt.x} cy={pt.y} r={9} fill={corPulso} />
                </>
              );
            })()
          ) : null}

          {estado === "ip" && engrP > 0.01 ? (
            <g transform={`translate(${lj.cx} ${lj.y - 46}) rotate(${frame * 2.4}) scale(${engrP})`}>
              <Glifo nome="engrenagem" cor={corBase} tam={48} peso={2} filtro={glow} />
            </g>
          ) : null}
        </g>

        {imp.flash > 0.005 ? (
          <rect x={zx} y={zy} width={zw} height={zh}
            fill={estado === "ip" ? corOk : corPulso}
            opacity={imp.flash * 0.55 * vivo} style={{ mixBlendMode: "screen" }} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
