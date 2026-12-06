import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { BolhaMsg } from "./kitEnxameLoja";
import { ScrimBox } from "./scrimBox";
import { POSES_GABARITO, Placa, paraQuadro, vaoCentro } from "./gabaritoEsperado";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (frame: number, f0: number, frames: number, easing: (t: number) => number = SUCK) =>
  interpolate(frame, [f0, f0 + Math.max(1, frames)], [0, 1], { ...clamp, easing });
const bump = (frame: number, f0: number, dur = 8) => {
  const t = (frame - f0) / dur;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

export const gabaritoNasceSchema = z.object({
  durF: z.number(),
  transparent: z.boolean(),

  estado: z.enum(["vazio", "marcas", "confere"]),

  impactFrame: z.number(),
  fadeOutF: z.number(),
  scrimX: z.number(),
  scrimY: z.number(),
  scrimW: z.number(),
  scrimH: z.number(),
  scrimOp: z.number(),

  scrimFadeL: z.number(),
  scrimFadeR: z.number(),
  scrimFadeT: z.number(),
  scrimFadeB: z.number(),

  bolhaX: z.number(),
  bolhaY: z.number(),
  bolhaW: z.number(),
  bolhaH: z.number(),
  corMensagem: z.string(),
  corGabarito: z.string(),
});
export type GabaritoNasceProps = z.infer<typeof gabaritoNasceSchema>;

export const gabaritoNasceDefaults: GabaritoNasceProps = {
  durF: 105,
  transparent: true,
  estado: "vazio",
  impactFrame: 51,
  fadeOutF: 12,
  scrimX: 90,
  scrimY: 250,
  scrimW: 330,
  scrimH: 750,
  scrimOp: 0.78,
  scrimFadeL: 50,
  scrimFadeR: 70,
  scrimFadeT: 90,
  scrimFadeB: 110,
  bolhaX: 255,
  bolhaY: 520,
  bolhaW: 210,
  bolhaH: 76,
  corMensagem: KIN.green,
  corGabarito: KIN.gold,
};

export const MotionGabaritoNasce: React.FC<GabaritoNasceProps> = ({
  durF, transparent, estado, impactFrame, fadeOutF, scrimX, scrimY, scrimW, scrimH, scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB,
  bolhaX, bolhaY, bolhaW, bolhaH, corMensagem, corGabarito,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = fadeOutF > 0 ? 1 - c01((frame - (durF - 2 - fadeOutF)) / fadeOutF) : 1;
  const imp = useImpact(frame, fps, impactFrame, { shake: 2 });
  const pose = POSES_GABARITO.b7_06;

  const pNasce = prog(frame, 12, 6, SNAP);
  const pEnvia = prog(frame, 76, 6, SUCK);
  const bx = bolhaX + 300 * pEnvia;
  const by = bolhaY - 420 * pEnvia;
  const opBolha = pNasce * (1 - c01((pEnvia - 0.35) / 0.65));

  const pSobe = prog(frame, 44, 8, SNAP);
  const placaY = pose.cy + 240 * (1 - pSobe);
  const mira = paraQuadro(vaoCentro(), pose);
  const piscaMira = bump(frame, 82, 8) + bump(frame, 92, 8);

  return (
    <AbsoluteFill style={{ background: transparent ? undefined : KIN.bg, opacity: fade }}>
      <ScrimBox x={scrimX} y={scrimY} w={scrimW} h={scrimH}
                fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
                op={scrimOp * fade * prog(frame, 0, 6)} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${imp.shakeX},${imp.shakeY})`}>
          {pSobe > 0.01 ? (
            <g opacity={pSobe}>
              <Placa id="gn" cx={pose.cx} cy={placaY} estado={estado} escala={pose.escala}
                     p={prog(frame, 44, 6)} glow={bump(frame, impactFrame, 10)}
                     linhas={[prog(frame, 52, 5), prog(frame, 55, 5), prog(frame, 58, 5)]}
                     entalhes={[prog(frame, 54, 6), prog(frame, 57, 6)]}
                     glifos={[prog(frame, 60, 6), prog(frame, 63, 6)]} />
            </g>
          ) : null}
          {piscaMira > 0.01 ? (
            <Glifo nome="mira" cor={corGabarito} tam={60} x={mira.x} y={mira.y} peso={2.4}
                   opacidade={0.95 * piscaMira} />
          ) : null}
          {opBolha > 0.01 ? (
            <g opacity={opBolha}
               transform={`translate(${bx},${by}) scale(${(1.5 - 0.5 * pNasce) * (1 + 0.25 * pEnvia)}) translate(${-bx},${-by})`}
               style={pEnvia > 0.01 ? { filter: `blur(${9 * Math.sin(Math.PI * c01(pEnvia))}px)` } : undefined}>
              <BolhaMsg cx={bx} cy={by} w={bolhaW} h={bolhaH} cor={corMensagem} sw={3} fillOp={0.18} op={0.95} r={12} />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={bx - bolhaW / 2 + 18} y={by - 22 + i * 17}
                      width={(bolhaW - 46) * (i === 2 ? 0.55 : 1)} height={7} rx={3.5}
                      fill={corMensagem} fillOpacity={0.7} />
              ))}
            </g>
          ) : null}
        </g>
      </svg>
      {imp.flash > 0.01 ? (
        <div style={{
          position: "absolute", left: scrimX, top: scrimY, width: scrimW, height: scrimH,
          background: `radial-gradient(52% 26% at 50% 60%, ${corGabarito}, transparent 62%)`,
          opacity: imp.flash * 0.5 * fade, mixBlendMode: "screen", pointerEvents: "none",
        }} />
      ) : null}
    </AbsoluteFill>
  );
};
