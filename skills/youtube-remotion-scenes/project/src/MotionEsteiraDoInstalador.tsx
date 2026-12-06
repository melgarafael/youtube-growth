import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Laje, LajeDefs, ModuloSistema, flutua, lajeGeo, MORTO } from "./lajeVps";
import { Calha, ChipDeCor, ESTEIRA, Engrenagem, FichaEsteira, MiniFicha, bocaXY } from "./esteiraInstalador";
import { Glifo } from "./glifosV2";
import { BlocoDeNotas } from "./fichasSupabase";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

type Kind =
  | "nucleo" | "chip" | "envelope"
  | "pilula" | "chaveCiano" | "chaveOuro" | "corrente"
  | "nucleoChave" | "cadeado" | "plaquinha" | "cinza";
type Ficha = {
  sai: number; y: number; preenche: number; desce: number | null;
  kind: Kind;

  origem: number | "dir" | null;
};

export const esteiraInstaladorSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  estado: z.enum(["perguntas", "banco"]),
  impactFrame: z.number().int(),
  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),
  corBase: z.string(), corPulso: z.string(), corViva: z.string(), corMorta: z.string(),
  corChip: z.string(),
});
export const esteiraInstaladorDefaults: z.infer<typeof esteiraInstaladorSchema> = {
  durF: 408, transparent: true, estado: "perguntas", impactFrame: 113,
  zx: 1470, zy: 210, zw: 390, zh: 440,
  scrimOp: 0.9, scrimFadeL: 24, scrimFadeR: 24, scrimFadeT: 24, scrimFadeB: 24,
  fadeOutF: 9,
  corBase: KIN.gold, corPulso: KIN.cyan, corViva: KIN.green, corMorta: MORTO,
  corChip: KIN.gold,
};

const FICHAS: Record<"perguntas" | "banco", Ficha[]> = {
  perguntas: [
    { sai: 12, y: 130, preenche: 113, desce: 169, kind: "nucleo", origem: "dir" },
    { sai: 190, y: 130, preenche: 327, desce: 393, kind: "chip", origem: "dir" },
    { sai: 194, y: 220, preenche: 360, desce: 396, kind: "envelope", origem: "dir" },
  ],
  banco: [
    { sai: 0, y: 130, preenche: 12, desce: 22, kind: "pilula", origem: 0 },
    { sai: 52, y: 130, preenche: 62, desce: 72, kind: "chaveCiano", origem: 1 },
    { sai: 90, y: 130, preenche: 100, desce: 110, kind: "chaveOuro", origem: 2 },
    { sai: 143, y: 130, preenche: 153, desce: 220, kind: "corrente", origem: 3 },
    { sai: 250, y: 130, preenche: 262, desce: 280, kind: "nucleoChave", origem: "dir" },
    { sai: 300, y: 130, preenche: 310, desce: 319, kind: "envelope", origem: "dir" },
    { sai: 333, y: 130, preenche: 343, desce: 347, kind: "cadeado", origem: "dir" },
    { sai: 369, y: 130, preenche: 379, desce: null, kind: "plaquinha", origem: "dir" },
    { sai: 443, y: 130, preenche: 468, desce: 478, kind: "cinza", origem: null },
  ],
};

const B7 = { quique: 142, piscam: 262 };
const B9 = { eloAcende: 208, testa: 409, para: 489, sobe: 553 };

export const MotionEsteiraDoInstalador: React.FC<z.infer<typeof esteiraInstaladorSchema>> = ({
  durF, transparent, estado, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  corBase, corPulso, corViva, corMorta, corChip,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const banco = estado === "banco";
  const PB = ESTEIRA.poses.banco;
  const PP = ESTEIRA.poses.perguntas;
  const P: { local: { w: number; h: number }; engrenagem: { x: number; y: number }; fichaY: number; calha: { x: number; dx: number; y0: number; y1: number }; laje: { cx: number; y: number; w: number } } = banco ? PB : PP;
  const imp = useImpact(frame, fps, impactFrame, { shake: banco ? 4 : 2, pulse: banco ? 0.16 : 0.08 });
  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = c01(ip(frame, [0, 6], [0, 1], OUT));
  const vivo = fade * entra;
  const glow = "url(#ei-glow)";

  const s = Math.min(zw / P.local.w, zh / P.local.h);
  const tx = zx + (zw - P.local.w * s) / 2;
  const ty = zy + (zh - P.local.h * s) / 2;

  const paraP = banco ? c01(ip(frame, [B9.para, B9.para + 6], [0, 1], OUT)) : 0;
  const giroBase = (frame / (fps * ESTEIRA.engrenagem.voltaSeg)) * 360;
  const giroCongelado = (B9.para / (fps * ESTEIRA.engrenagem.voltaSeg)) * 360;
  const quiqueGiro = banco ? ip(frame, [B9.para + 4, B9.para + 7, B9.para + 12], [0, 9, 0]) : 0;
  const giro = banco ? giroBase * (1 - paraP) + (giroCongelado + quiqueGiro) * paraP : giroBase;
  const boca = banco ? 1 - paraP : 1;

  const eng = { x: P.engrenagem.x, y: P.engrenagem.y };
  const bx = bocaXY(eng);

  const bob = flutua(frame, 3, 0.8) + (banco ? -14 * c01(ip(frame, [B9.sobe, B9.sobe + 8], [0, 1], SNAP)) : 0);
  const lj = lajeGeo(P.laje.cx, P.laje.y + bob, P.laje.w);
  const solido = banco ? c01(ip(frame, [impactFrame, impactFrame + 3], [0, 1], OUT)) : 0;
  const modW = P.laje.w * 0.62;
  const modH = P.laje.w * 0.38;
  const modCentro = { x: lj.cx, y: lj.y - modH / 2 };

  const fichas = FICHAS[estado];
  const entradas = fichas
    .filter((f) => f.desce !== null)
    .map((f) => f.desce! + 12);
  const flashLocal = entradas.reduce(
    (a, fe) => a + ip(frame, [fe - 1, fe + 2, fe + 10], [0, 0.3, 0]),
    0,
  );

  const blocoOp = banco ? ip(frame, [220, 232], [1, 0.3]) : 0;

  const conteudo = (k: Kind, solidez: number, fi: number) => {
    const o = c01(solidez * 1.6);
    if (o <= 0.01) return null;
    switch (k) {
      case "pilula":
        return <rect x={-20} y={-5} width={40} height={10} rx={5} fill={corBase} fillOpacity={0.85} stroke={corBase} strokeWidth={1.4} opacity={o} />;
      case "chaveCiano":
        return <Glifo nome="chave" cor={corPulso} tam={26} peso={2} opacidade={o} filtro={glow} />;
      case "chaveOuro":
        return <Glifo nome="chave" cor={corBase} tam={30} peso={2.4} opacidade={o} filtro={glow} />;
      case "corrente": {
        const acende = c01(ip(frame, [B9.eloAcende, B9.eloAcende + 5], [0, 1], OUT));
        return (
          <g opacity={o}>
            {[-19.2, -9.6, 0, 9.6, 19.2].map((ex, i) => (
              <ellipse key={i} cx={ex} cy={0} rx={6.4} ry={4.4}
                fill="none" stroke={i === 2 && acende > 0.1 ? corBase : KIN.paper}
                strokeWidth={i === 2 ? 2 + acende : 2}
                opacity={i === 2 ? 0.65 + 0.35 * acende : 0.8}
                filter={i === 2 && acende > 0.5 ? glow : undefined} />
            ))}
            {acende > 0.05 ? (
              <g opacity={acende * (0.55 + 0.45 * Math.sin(frame / 2.2))}>
                <Glifo nome="cadeado" cor={corBase} tam={14} x={0} y={-13} peso={2.2} filtro={glow} />
              </g>
            ) : null}
          </g>
        );
      }
      case "nucleo":
        return <Glifo nome="nucleo" cor={corPulso} tam={32} peso={2} opacidade={o} filtro={glow} />;
      case "nucleoChave":
        return (
          <g opacity={o}>
            <Glifo nome="nucleo" cor={corPulso} tam={26} peso={2} filtro={glow} />
            <Glifo nome="chave" cor={corBase} tam={16} peso={2.2} />
          </g>
        );
      case "chip":
        return <ChipDeCor x={0} y={0} cor={corChip} p={o} op={o} />;
      case "envelope":
        return (
          <g opacity={o}>
            <Glifo nome="envelope" cor={KIN.paper} tam={28} peso={1.9} />
            {!banco ? <Glifo nome="fonedeouvido" cor={corPulso} tam={16} x={13} y={-11} peso={2} /> : null}
          </g>
        );
      case "cadeado":
        return <Glifo nome="cadeado" cor={corBase} tam={28} peso={2.1} opacidade={o} filtro={glow} />;
      case "plaquinha":
        return <Glifo nome="plaquinha" cor={KIN.paper} tam={30} peso={1.9} opacidade={o} />;
      case "cinza":
        return <rect x={-18} y={-5} width={36} height={10} rx={5} fill={corMorta} fillOpacity={0.5} stroke={corMorta} strokeWidth={1.4} opacity={o} />;
      default:
        return <g key={fi} />;
    }
  };

  const testaT = banco ? c01(ip(frame, [B9.testa, B9.testa + 10], [0, 1], SNAP)) : 0;
  const testaQuique = banco ? ip(frame, [B9.testa + 8, B9.testa + 11, B9.testa + 16], [0, -5, 0]) : 0;
  const testaLampeja = banco ? ip(frame, [impactFrame, impactFrame + 3, impactFrame + 12], [0.85, 1, 0.85]) : 0;

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="ei-glow" std={3} /></defs>
        <LajeDefs id="ei-laje" />

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY}) translate(${tx} ${ty}) scale(${s})`}>
          <Calha x={P.calha.x} y0={P.calha.y0} y1={P.calha.y1} dx={P.calha.dx}
            p={c01(ip(frame, [4, 14], [0, 1], OUT))} op={0.55 * (banco ? 1 - paraP : 1)} />

          <Laje g={lj} p={1} estado="solida"
            costura={0.7 + 0.3 * Math.sin(frame / 9)}
            corCostura={banco && solido > 0.5 ? corViva : KIN.cyan}
            sombra={0.28} />
          <ModuloSistema x={lj.cx} y={lj.y - 2} w={modW} h={modH}
            estado={banco && solido < 0.5 ? "fantasma" : "solido"}
            op={banco ? (solido > 0.5 ? 1 : 1) : 0.75 / 1}
            whats={banco ? c01(ip(frame, [impactFrame, impactFrame + 5], [0, 1], OUT)) : 0.25 + 0.35 * c01(flashLocal / 0.3)}
            pulso={1 + Math.min(0.12, flashLocal * 0.3) + imp.pulse * (banco ? 1 : 0)}
            glow={glow} />
          {flashLocal > 0.01 ? (
            <circle cx={modCentro.x} cy={modCentro.y} r={36} fill={corBase} opacity={Math.min(0.45, flashLocal)} filter={glow} />
          ) : null}

          {banco ? (
            <g opacity={blocoOp}>
              <BlocoDeNotas x={PB.bloco.x - 45} y={PB.bloco.y - 65} w={90} h={130}
                marcas={PB.miniFichas.ys.filter((_: number, i: number) => frame >= fichas[i]!.preenche).length}
                p={c01(ip(frame, [4, 16], [0, 1], OUT))} cor={corBase} glow={glow} />
              {PB.miniFichas.ys.map((my: number, i: number) => {
                const f = fichas[i]!;
                const voa = c01(ip(frame, [f.preenche - 10, f.preenche], [0, 1], SUCK));
                if (voa >= 1) return null;
                const px = PB.miniFichas.x + (P.calha.x + P.calha.dx / 2 - PB.miniFichas.x) * voa;
                const py = my + (f.y - my) * voa;
                return <MiniFicha key={i} x={px} y={py} tam={26} solida={1} cor={corPulso} op={1 - voa * 0.15} />;
              })}
            </g>
          ) : null}

          {fichas.map((f, i) => {
            const nasce = c01(ip(frame, [f.sai, f.sai + 8], [0, 1], OUT));
            if (nasce <= 0.01) return null;
            const solidez = c01(ip(frame, [f.preenche, f.preenche + 6], [0, 1], SNAP));
            const alvoY = f.y;
            const yEntrada = bx.y + (alvoY - bx.y) * c01(ip(frame, [f.sai, f.sai + 10], [0, 1], OUT));
            const plaq = f.kind === "plaquinha";
            const desceT = f.desce !== null ? c01(ip(frame, [f.desce, f.desce + 12], [0, 1], SUCK)) : 0;
            const cx = P.calha.x + P.calha.dx / 2;
            const yFinal = plaq
              ? alvoY + (modCentro.y - modH * 0.34 - alvoY) * testaT + testaQuique
              : alvoY + (modCentro.y - alvoY) * desceT;
            const xFinal = plaq ? cx + (modCentro.x - cx) * testaT : cx;
            if (!plaq && desceT >= 0.999) return null;
            const quique = !banco && i === 0 ? ip(frame, [B7.quique, B7.quique + 3, B7.quique + 8], [0, -6, 0]) : 0;
            const piscaDuo = !banco && i > 0
              ? ip(frame, [B7.piscam, B7.piscam + 3, B7.piscam + 6, B7.piscam + 9, B7.piscam + 12], [1, 0.4, 1, 0.4, 1])
              : 1;
            const pulsando = solidez < 0.02 ? 1 + 0.05 * Math.sin(frame / 4 + i) : 1;
            const escala = (1 - 0.88 * (plaq ? testaT : desceT)) * pulsando * (i === 0 && !banco ? 1 + imp.pulse * 0.5 : 1);
            const tamF = plaq ? 44 : ESTEIRA.ficha.tam;
            return (
              <g key={i} opacity={c01(nasce * 1.4) * piscaDuo * (f.kind === "cinza" ? 0.6 : 1)}
                 style={desceT > 0.05 && desceT < 0.9 ? { filter: "blur(2px)" } : undefined}>
                <FichaEsteira x={xFinal} y={yFinal + quique} tam={tamF} solida={solidez}
                  p={Math.min(1, nasce)} pulso={escala}
                  cor={f.kind === "cinza" && solidez > 0.5 ? corMorta : undefined}
                  glow={glow}>
                  {conteudo(f.kind, solidez, i)}
                </FichaEsteira>
              </g>
            );
          })}

          {fichas.map((f, i) => {
            if (f.origem !== "dir") return null;
            const voa = c01(ip(frame, [f.preenche - 12, f.preenche], [0, 1], SUCK));
            const nasceR = c01(ip(frame, [f.preenche - 26, f.preenche - 16], [0, 1], OUT));
            if (nasceR <= 0.01 || voa >= 1) return null;
            const x0 = banco ? P.local.w - 40 : PP.respostaX;
            const px = x0 + (P.calha.x + P.calha.dx / 2 - x0) * voa;
            const py = f.y;
            return (
              <g key={`r${i}`} opacity={nasceR}
                 transform={`translate(${px} ${py}) scale(${0.85 + 0.15 * nasceR})`}
                 style={voa > 0.1 && voa < 0.92 ? { filter: "blur(2px)" } : undefined}>
                {conteudo(f.kind, 1, i)}
              </g>
            );
          })}

          <Engrenagem x={eng.x} y={eng.y} tam={ESTEIRA.engrenagem.tam} giro={giro} boca={boca}
            p={c01(ip(frame, [0, 8], [0, 1], SNAP))} cor={corBase} glow={glow} />
        </g>

        {imp.flash > 0.005 ? (
          <rect x={zx} y={zy} width={zw} height={zh} fill={banco ? corBase : corPulso}
            opacity={imp.flash * (banco ? 0.55 : 0.4) * vivo} style={{ mixBlendMode: "screen" }} />
        ) : null}
      </svg>

      {banco ? (
        <div style={{ position: "absolute", left: zx + zw * 0.58, top: zy + zh * 0.82, width: 0, height: 0, opacity: vivo }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corBase, corPulso]} count={14} spread={110} />
        </div>
      ) : null}
      {banco && testaLampeja > 0 ? null : null}
    </AbsoluteFill>
  );
};
