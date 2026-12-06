import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Laje, LajeDefs, ModuloSistema, flutua, lajeGeo, MORTO } from "./lajeVps";
import { Caminho, ESTEIRA, MiniFicha, caminhoPts, pontoNoCaminho } from "./esteiraInstalador";
import { Glifo } from "./glifosV2";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const POSE = ESTEIRA.poses.doisCaminhos;

const T_FICHAS = [0.34, 0.47, 0.60, 0.73];

export const doisCaminhosSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  estado: z.enum(["ia", "manual"]),
  impactFrame: z.number().int(),
  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),
  corBase: z.string(), corPulso: z.string(), corMorta: z.string(),
  sw: z.number(),
});
export const doisCaminhosDefaults: z.infer<typeof doisCaminhosSchema> = {
  durF: 291, transparent: true, estado: "ia", impactFrame: 179,
  zx: 1460, zy: 210, zw: 400, zh: 350,
  scrimOp: 0.9, scrimFadeL: 24, scrimFadeR: 24, scrimFadeT: 24, scrimFadeB: 24,
  fadeOutF: 12,
  corBase: KIN.gold, corPulso: KIN.cyan, corMorta: MORTO, sw: 3,
};

export const MotionDoisCaminhos: React.FC<z.infer<typeof doisCaminhosSchema>> = ({
  durF, transparent, estado, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  corBase, corPulso, corMorta, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ia = estado === "ia";
  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.08, flashDur: 8 });

  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = c01(ip(frame, [0, 6], [0, 1], OUT));
  const vivo = fade * entra;

  const s = Math.min(zw / POSE.local.w, zh / POSE.local.h);
  const tx = zx + (zw - POSE.local.w * s) / 2;
  const ty = zy + (zh - POSE.local.h * s) / 2;
  const glow = "url(#dc-glow)";

  const ptsA = caminhoPts("A");
  const ptsB = caminhoPts("B");

  const B = ia
    ? { cam: 12, pips: 19, aceso: 47, nucleo: 77, fichas: 100, desce: 110, cel: 179, brilha: 219, chega: 263 }
    : { troca: 12, fichas: 68, pulsam: 101, segundo: 142 };

  const camP = ia ? c01(ip(frame, [B.cam!, B.cam! + 12], [0, 1], OUT)) : 1;
  const acesoA = ia ? c01(ip(frame, [B.aceso!, B.aceso! + 8], [0, 0.7], OUT)) : 0.3;
  const acesoB = ia ? 0 : c01(ip(frame, [B.troca!, B.troca! + 9], [0, 1], OUT));

  const brilhoB = !ia
    ? frame >= B.troca! && frame < B.troca! + 9
      ? (frame - B.troca!) / 9
      : frame >= B.segundo! && frame < B.segundo! + 7
        ? (frame - B.segundo!) / 7
        : -1
    : -1;

  const silDx = ia ? 0 : ip(frame, [B.troca!, B.troca! + 8], [0, 30], OUT);
  const silRot = !ia ? ip(frame, [B.segundo!, B.segundo! + 8], [0, 4], OUT) : 0;

  const bob = flutua(frame, 3, 0.8);
  const lj = lajeGeo(POSE.laje.cx, POSE.laje.y + bob, POSE.laje.w);
  const modOp = ia ? ip(frame, [B.chega!, B.chega! + 10], [0.45, 0.75], OUT) : 0.75;
  const whats = ia ? ip(frame, [B.chega!, B.chega! + 4, B.chega! + 16], [0, 1, 0.25]) : 0.25;

  const nucleoP = ia ? c01(ip(frame, [B.nucleo!, B.nucleo! + 8], [0, 1], OUT)) : 0;
  const nucleoT = ia ? c01(ip(frame, [B.desce!, B.chega!], [0, 1], SUCK)) : 0;
  const nucleoPt = pontoNoCaminho("A", nucleoT, ptsA);
  const comidas = T_FICHAS.filter((t) => nucleoT >= t).length;

  const inchaEng = ia
    ? T_FICHAS.reduce((a, t) => {
        const fEat = B.desce! + (B.chega! - B.desce!) * t;
        return a + ip(frame, [fEat - 1, fEat + 2, fEat + 9], [0, 0.08, 0]);
      }, 0)
    : 0;
  const nucleoBrilho = ia ? c01(ip(frame, [B.brilha!, B.brilha! + 8], [0, 0.4], OUT)) : 0;
  const nucleoEsc = (1 + inchaEng + imp.pulse * 0.6) * (1 + nucleoBrilho * 0.12);

  const fichas = T_FICHAS.map((t, i) => {
    const f0 = (ia ? B.fichas! : B.fichas!) + i * 3;
    const sobe = c01(ip(frame, [f0, f0 + 10], [0, 1], OUT));
    const lado = ia ? "A" : "B";
    const pts = ia ? ptsA : ptsB;

    const tt = 1 - (1 - t) * sobe;
    const pt = pontoNoCaminho(lado, tt, pts);
    const comida = ia && nucleoT >= t;
    const esc = comida ? c01(ip(nucleoT, [t, t + 0.05], [1, 0])) : sobe;
    const pulsa = !ia ? ip(frame, [B.pulsam! - 2, B.pulsam! + 2, B.pulsam! + 12], [0, 1, 0]) : 0;
    return { pt, esc: esc * (1 + 0.22 * pulsa), op: esc, pulsa };
  });

  const celT = ia ? c01(ip(frame, [B.cel! - 34, B.cel!], [0, 1], SUCK)) : 0;
  const celPt = pontoNoCaminho("A", celT * Math.max(0.02, nucleoT), ptsA);
  const celOp = ia ? c01(ip(frame, [B.cel! - 36, B.cel! - 30], [0, 1])) * c01(ip(frame, [B.cel!, B.cel! + 3], [1, 0])) : 0;
  const celBlur = ia ? ip(frame, [B.cel! - 34, B.cel! - 8, B.cel!], [0, 4, 0]) : 0;

  const sil = { x: POSE.silhueta.x + silDx, y: POSE.silhueta.y };

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <GlowDefs id="dc-glow" std={3} />
        </defs>
        <LajeDefs id="dc-laje" />

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY}) translate(${tx} ${ty}) scale(${s})`}>
          <Caminho lado="A" pts={ptsA} p={camP} aceso={acesoA} sw={sw}
            cor={acesoA > 0.5 ? corBase : corMorta} op={ia ? 1 : 0.45} glow={glow} />
          <Caminho lado="B" pts={ptsB} p={camP} aceso={acesoB} brilho={brilhoB} sw={sw}
            cor={acesoB > 0.5 ? corBase : corMorta} op={1} glow={glow} />

          {camP > 0.9 ? (
            [ptsA[1], ptsB[1]].map((p, i) => (
              <circle key={`pip${i}`} cx={p[0]} cy={p[1] - 44} r={5}
                fill={i === 0 ? (acesoA > 0.5 ? corBase : corMorta) : (acesoB > 0.5 ? corBase : corMorta)}
                opacity={ia ? c01(ip(frame, [B.pips!, B.pips! + 6], [0, 0.9])) : 0.9} />
            ))
          ) : null}

          <Laje g={lj} p={1} estado="solida" costura={0.7 + 0.3 * Math.sin(frame / 9)} sombra={0.3} />
          <ModuloSistema x={lj.cx} y={lj.y - 2} w={POSE.laje.w * 0.62} h={POSE.laje.w * 0.38}
            estado="fantasma" op={modOp / 0.45} whats={whats} glow={glow}
            pulso={1 + 0.05 * whats} />

          {fichas.map((f, i) =>
            f.op <= 0.01 ? null : (
              <g key={`fi${i}`} opacity={f.op}
                transform={`translate(${f.pt.x} ${f.pt.y}) scale(${f.esc}) translate(${-f.pt.x} ${-f.pt.y})`}>
                <MiniFicha x={f.pt.x} y={f.pt.y} solida={0} op={1}
                  cor={f.pulsa > 0.4 ? corBase : KIN.paper} />
              </g>
            ),
          )}

          {celOp > 0.01 ? (
            <rect x={celPt.x - 23} y={celPt.y - 7} width={46} height={14} rx={3}
              fill={corBase} fillOpacity={0.85} stroke={corBase} strokeWidth={1.4}
              opacity={celOp} style={celBlur > 0.1 ? { filter: `blur(${celBlur}px)` } : undefined} />
          ) : null}

          {nucleoP > 0.01 ? (
            <g opacity={nucleoP} transform={`translate(${nucleoPt.x} ${nucleoPt.y}) scale(${nucleoEsc})`}>
              <circle r={POSE.nucleo * 0.62} fill={corPulso} fillOpacity={0.1 + 0.06 * comidas} />
              <Glifo nome="nucleo" cor={corPulso} tam={POSE.nucleo} peso={2}
                opacidade={0.85 + 0.15 * nucleoBrilho / 0.4} filtro={glow} />
            </g>
          ) : null}

          <g transform={`translate(${sil.x} ${sil.y}) rotate(${silRot})`}>
            <Glifo nome="silhueta" cor={corBase} tam={POSE.silhueta.tam} peso={2} filtro={glow} />
          </g>
        </g>

        {imp.flash > 0.005 ? (
          <rect x={zx} y={zy} width={zw} height={zh} fill={corPulso}
            opacity={imp.flash * 0.5 * vivo} style={{ mixBlendMode: "screen" }} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
