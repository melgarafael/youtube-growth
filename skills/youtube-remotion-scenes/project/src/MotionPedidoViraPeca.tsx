import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, OUT, SNAP, clamp, useImpact, Ricochet, GlowDefs } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  GEO_BC,
  escalaIlha,
  bocaDoCampo,
  misturaCor,
  balaoVoo,
  Balao,
  Campo,
  Evapora,
} from "./balaoComentario";
import { Chassi, emZona, centroBaia, paraTela, Etiqueta } from "./chassiSoVendas";
import type { EstadoBaia } from "./chassiSoVendas";

export const motionPedidoViraPecaSchema = z.object({
  durF: z.number().default(113),
  impactFrame: z.number().default(88),
  estado: z.enum(["chega", "vira_peca", "fecho"]).default("chega"),
  transparent: z.boolean().default(true),
  x: z.number().default(1600),
  y: z.number().default(16),
  w: z.number().default(300),
  h: z.number().default(376),
  scrimOp: z.number().default(0.84),
  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(0),

  faseF: z.number().default(0),
  opChassi: z.number().default(0.55),
  rotulo: z.string().default(""),
});

export const motionPedidoViraPecaDefaults = {
  durF: 113,
  impactFrame: 88,
  estado: "chega" as const,
  transparent: true,
  x: 1600,
  y: 16,
  w: 300,
  h: 376,
  scrimOp: 0.84,
  fadeInF: 4,
  fadeOutF: 0,
  faseF: 0,
  opChassi: 0.55,
  rotulo: "",
};

const B = {
  chega: { campo: [2, 8], corpo: [2, 10], b1: 12, b2: 38, drift: [96, 110] },
  vira: { morph: [12, 22], voo: 31, vooDur: 21, baia: 40 },
  fecho: { corpo: [12, 20], voo: 12, vooDur: 35, morph: [36, 42] },
} as const;

const B1_POUSO = { x: 150, y: 163 };
const B2_POUSO = { x: 178, y: 232 };
const B2_REPOUSO = { x: 150, y: 189 };

const esquenta = (t: number) => {
  const u = Math.max(0, Math.min(1, t));
  return u < 0.5
    ? misturaCor(KIN.cyan, KIN.paper, u * 2)
    : misturaCor(KIN.paper, KIN.gold, (u - 0.5) * 2);
};

export const MotionPedidoViraPeca: React.FC<
  z.infer<typeof motionPedidoViraPecaSchema>
> = ({
  durF,
  impactFrame,
  estado,
  transparent,
  x,
  y,
  w,
  h,
  scrimOp,
  fadeInF,
  fadeOutF,
  faseF,
  opChassi,
  rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.6, flashDur: 8, pulse: 0.13 });

  const fIn =
    fadeInF > 0 ? interpolate(frame, [0, fadeInF], [0, 1], { ...clamp, easing: SUCK }) : 1;
  const fOut =
    fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1;
  const fade = fIn * fOut;

  const s = escalaIlha(w, h);
  const iw = GEO_BC.w * s;
  const ih = GEO_BC.h * s;

  const ox = estado === "fecho" ? w - iw - 8 : (w - iw) / 2;
  const oy = (h - ih) / 2;
  const swL = GEO_BC.sw / s;
  const paraZona = (p: { x: number; y: number }) => ({ x: ox + p.x * s, y: oy + p.y * s });
  const paraIlha = (p: { x: number; y: number }) => ({ x: (p.x - ox) / s, y: (p.y - oy) / s });

  const banda =
    estado === "fecho"
      ? { x: 16, y: h - 110, w: w - 32, h: 100 }
      : { x: ox + 12 * s, y: oy + GEO_BC.chassi.y0 * s, w: 276 * s, h: 92 * s };

  const cresce =
    estado === "vira_peca"
      ? interpolate(frame, [B.vira.baia, impactFrame], [1, 1.09], { ...clamp, easing: SNAP })
      : 1;
  const poseBase = emZona(banda, -90, 8);
  const pose = { ...poseBase, escala: poseBase.escala * cresce };

  const nBaias =
    estado === "chega" ? 5 : estado === "vira_peca" ? (frame < B.vira.baia ? 5 : 6) : 6;
  const acendeSexta =
    estado === "vira_peca"
      ? interpolate(frame, [B.vira.baia, impactFrame], [0, 1], { ...clamp, easing: SUCK })
      : interpolate(frame, [impactFrame, impactFrame + 5], [0, 1], { ...clamp, easing: SUCK });
  const estados: EstadoBaia[] = Array.from({ length: nBaias }, (_, i) => {
    if (i < 5) return "acesa";

    if (estado === "fecho") return frame < impactFrame ? "vazia" : "resolvida";
    return "acesa";
  });
  const acende = Array.from({ length: nBaias }, (_, i) => (i < 5 ? 1 : acendeSexta));
  const nasceCorpo =
    estado === "chega"
      ? interpolate(frame, [B.chega.corpo[0], B.chega.corpo[1]], [0, 1], { ...clamp, easing: SNAP })
      : estado === "fecho"
        ? interpolate(frame, [B.fecho.corpo[0], B.fecho.corpo[1]], [0, 1], { ...clamp, easing: SNAP })
        : 1;

  const respiro = 0.02 * Math.sin((2 * Math.PI * 0.6 * (frame + faseF)) / fps);
  const lift =
    estado === "chega"
      ? 0
      : interpolate(frame, [impactFrame - 4, impactFrame], [0, 0.23], clamp) -
        interpolate(frame, [impactFrame, impactFrame + 9], [0, 0.12], clamp);
  const pulsos =
    estado !== "chega" && frame >= impactFrame
      ? [interpolate(frame, [impactFrame, impactFrame + 7], [0, 1], { ...clamp, easing: OUT })]
      : [];

  const alvo = paraIlha(paraTela(pose, centroBaia(5, 6)));

  const boca = bocaDoCampo();
  const lento = 1 + 0.03 * Math.sin((2 * Math.PI * 0.6 * (frame + faseF)) / fps);

  const v1 = balaoVoo(frame, { de: boca, para: B1_POUSO, inicioF: B.chega.b1, durF: 16, arco: -16 });
  const tGold = interpolate(frame, [impactFrame - 8, impactFrame], [0, 1], clamp);
  const sobe = interpolate(frame, [impactFrame, impactFrame + 12], [0, -37], { ...clamp, easing: OUT });
  const op1 = interpolate(frame, [impactFrame + 1, impactFrame + 9], [1, 0], clamp);

  const v2 =
    estado === "chega"
      ? balaoVoo(frame, { de: boca, para: B2_POUSO, inicioF: B.chega.b2, durF: 16, arco: -12 })
      : estado === "vira_peca"
        ? balaoVoo(frame, { de: B2_REPOUSO, para: alvo, inicioF: B.vira.voo, durF: B.vira.vooDur, arco: 34 })
        : balaoVoo(frame, {
            de: paraIlha({ x: 70, y: 120 }),
            para: alvo,
            inicioF: B.fecho.voo,
            durF: B.fecho.vooDur,
            arco: -40,
          });
  const drift =
    estado === "chega"
      ? interpolate(frame, [B.chega.drift[0], B.chega.drift[1]], [0, 1], { ...clamp, easing: OUT })
      : 0;
  const pos = {
    x: v2.x + (B2_REPOUSO.x - B2_POUSO.x) * drift,
    y: v2.y + (B2_REPOUSO.y - B2_POUSO.y) * drift,
  };
  const morph =
    estado === "vira_peca"
      ? interpolate(frame, [B.vira.morph[0], B.vira.morph[1]], [0, 1], clamp)
      : estado === "fecho"
        ? interpolate(frame, [B.fecho.morph[0], B.fecho.morph[1]], [0, 1], clamp)
        : 0;

  const engole =
    estado === "chega"
      ? 1
      : interpolate(frame, [impactFrame - 10, impactFrame], [1, 0.17], { ...clamp, easing: SUCK });
  const opPeca =
    estado === "chega"
      ? 1
      : interpolate(frame, [impactFrame - 2, impactFrame + 1], [1, 0], clamp);
  const nasce2 =
    estado === "chega"
      ? interpolate(frame, [B.chega.b2, B.chega.b2 + 8], [0, 1], clamp)
      : estado === "fecho"
        ? interpolate(frame, [B.fecho.voo, B.fecho.voo + 8], [0, 1], clamp)
        : 1;
  const escala2 = (estado === "chega" ? 0.7 : 0.7 * engole) * lento;

  const foco = paraZona(estado === "chega" ? { x: B1_POUSO.x, y: B1_POUSO.y + sobe } : alvo);
  const flashCor = estado === "fecho" ? KIN.green : KIN.gold;
  const flashAmp = estado === "chega" ? 0.38 : estado === "vira_peca" ? 0.45 : 0.42;

  const scrimF =
    estado === "fecho"
      ? { l: 2, r: 90, t: 2, b: 70 }
      : { l: 64, r: 48, t: 44, b: 48 };

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <div
        style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden" }}
      >
        <ScrimBox
          x={0}
          y={0}
          w={w}
          h={h}
          fadeL={scrimF.l}
          fadeR={scrimF.r}
          fadeT={scrimF.t}
          fadeB={scrimF.b}
          op={scrimOp * fade}
        />
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            opacity: fade,
            transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)`,
          }}
        >
          <defs>
            <GlowDefs id="pvpGlow" std={3} />
          </defs>

          <Chassi
            pose={pose}
            estados={estados}
            acende={acende}
            nasce={nasceCorpo}
            paredes={nasceCorpo}
            trilhoOn={nasceCorpo}
            busOn={nasceCorpo}
            pulsos={pulsos}
            pulse={respiro + (estado === "chega" ? 0 : imp.pulse)}
            respiroOn={false}
            op={Math.max(0, opChassi + lift)}
            glowId="pvpGlow"
          />

          <g transform={`translate(${ox},${oy}) scale(${s})`}>
            {estado !== "fecho" ? (
              <Campo
                draw={
                  estado === "chega"
                    ? interpolate(frame, [B.chega.campo[0], B.chega.campo[1]], [0, 1], clamp)
                    : 1
                }
                cursor={(frame + faseF) % 24 < 13 ? 1 : 0.12}
                sw={swL}
              />
            ) : null}

            {estado === "chega" ? (
              <>
                <Balao
                  x={v1.x}
                  y={v1.y + sobe}
                  sw={swL}
                  blur={v1.blur}
                  op={op1}
                  cor={esquenta(tGold)}
                  nascer={interpolate(frame, [B.chega.b1, B.chega.b1 + 8], [0, 1], clamp)}
                  escala={1 + imp.pulse}
                />
                <Evapora
                  x={B1_POUSO.x}
                  y={B1_POUSO.y + sobe}
                  frame={frame}
                  startF={impactFrame + 2}
                  cor={KIN.gold}
                  escala={0.55}
                />
              </>
            ) : null}

            <Balao
              x={pos.x}
              y={pos.y}
              morph={morph}
              estado="peca"
              escala={escala2}
              op={opPeca}
              sw={swL}
              blur={v2.blur}
              nascer={nasce2}
            />
          </g>

          {rotulo ? (
            <Etiqueta texto={rotulo} x={w / 2} y={banda.y - 16} cor={KIN.gold} corpo={30} />
          ) : null}
        </svg>

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: w,
            height: h,
            pointerEvents: "none",
            mixBlendMode: "screen",
            opacity: imp.flash * (flashAmp / 0.42) * fade,
            background: `radial-gradient(34% 30% at ${((foco.x / w) * 100).toFixed(1)}% ${(
              (foco.y / h) *
              100
            ).toFixed(1)}%, ${flashCor}, transparent 66%)`,
          }}
        />

        {estado !== "chega" ? (
          <div style={{ position: "absolute", left: foco.x, top: foco.y, width: 0, height: 0, opacity: fade }}>
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={impactFrame}
              colors={estado === "fecho" ? [KIN.green, KIN.gold] : [KIN.gold, KIN.cyan]}
              count={9}
              spread={38}
            />
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
