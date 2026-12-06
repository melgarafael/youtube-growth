import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";
import { LajeDefs, ModuloSistema, MORTO, TileCliente } from "./lajeVps";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (frame: number, f0: number, frames: number, easing: (t: number) => number = SUCK) =>
  interpolate(frame, [f0, f0 + Math.max(1, frames)], [0, 1], { ...clamp, easing });
const bump = (frame: number, f0: number, dur = 8) => {
  const t = (frame - f0) / dur;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

const MOD = { cx: 220, cy: 120, w: 150, h: 92 } as const;
const COPIA = { cx: 340, cy: 230 } as const;
const TILES_X = [90, 220, 350];
const TILE_Y = 400;
const MARCA = { x: 60, y: 250 } as const;

export const oQueOAbertoPermiteSchema = z.object({
  durF: z.number(),
  transparent: z.boolean(),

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
  corSistema: z.string(),
  corAlterado: z.string(),
  corVendido: z.string(),
  corTrava: z.string(),
});
export type OQueOAbertoPermiteProps = z.infer<typeof oQueOAbertoPermiteSchema>;

export const oQueOAbertoPermiteDefaults: OQueOAbertoPermiteProps = {
  durF: 254,
  transparent: true,
  impactFrame: 201,
  fadeOutF: 9,
  scrimX: 0,
  scrimY: 0,
  scrimW: 440,
  scrimH: 520,
  scrimOp: 0.74,
  scrimFadeL: 0,
  scrimFadeR: 45,
  scrimFadeT: 0,
  scrimFadeB: 70,
  corSistema: KIN.gold,
  corAlterado: KIN.cyan,
  corVendido: KIN.green,
  corTrava: KIN.red,
};

export const MotionOQueOAbertoPermite: React.FC<OQueOAbertoPermiteProps> = ({
  durF, transparent, impactFrame, fadeOutF, scrimX, scrimY, scrimW, scrimH, scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB,
  corSistema, corAlterado, corVendido, corTrava,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = fadeOutF > 0 ? 1 - c01((frame - (durF - 2 - fadeOutF)) / fadeOutF) : 1;
  const imp = useImpact(frame, fps, impactFrame, { shake: 3 });
  const impToca = useImpact(frame, fps, 186, { shake: 3 });

  const pCopia = prog(frame, 0, 9);
  const copiaX = MOD.cx + (COPIA.cx - MOD.cx) * pCopia;
  const copiaY = MOD.cy + (COPIA.cy - MOD.cy) * pCopia;

  const pChave = prog(frame, 39, 10, SNAP);
  const alterado = frame >= 44;

  const pTracos = TILES_X.map((_, i) => prog(frame, 81 + i * 3, 15));
  const pDesce = TILES_X.map((_, i) => prog(frame, 113 + i * 4, 10, SUCK));
  const aceso = TILES_X.map((_, i) => c01((frame - (113 + i * 4 + 8)) / 5));

  const pMarca = prog(frame, 129, 8);
  const pMarcaDesce = prog(frame, 147, 9, SUCK);
  const marcaAcesa = c01((frame - 155) / 5);

  const pCadeado = prog(frame, 162, 24, SUCK);
  const estourou = frame >= impactFrame;
  const cadeadoY = -40 + (MOD.cy - 4 - (-40)) * pCadeado;
  const segmentos = [
    corSistema,
    alterado ? corAlterado : corSistema,
    corSistema,
  ];
  const piscaSeg = bump(frame, impactFrame + 2, 10);
  const pulsoJuntos = bump(frame, impactFrame + 2, 14);

  return (
    <AbsoluteFill style={{ background: transparent ? undefined : KIN.bg, opacity: fade }}>
      <ScrimBox x={scrimX} y={scrimY} w={scrimW} h={scrimH}
                fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
                op={scrimOp * fade * prog(frame, 0, 5)} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <LajeDefs id="oqa" />
        <g transform={`translate(${imp.shakeX + impToca.shakeX},${imp.shakeY + impToca.shakeY})`}>
          {TILES_X.map((tx, i) =>
            pTracos[i]! <= 0.01 ? null : (
              <line key={tx} x1={MOD.cx} y1={MOD.cy + MOD.h / 2}
                    x2={MOD.cx + (tx - MOD.cx) * pTracos[i]!} y2={MOD.cy + MOD.h / 2 + (TILE_Y - 30 - (MOD.cy + MOD.h / 2)) * pTracos[i]!}
                    stroke={corSistema} strokeWidth={1.5} strokeOpacity={0.6} strokeLinecap="round" />
            ),
          )}
          {pMarca > 0.01 ? (
            <line x1={MOD.cx} y1={MOD.cy + MOD.h / 2} x2={MOD.cx + (MARCA.x - MOD.cx) * pMarca}
                  y2={MOD.cy + MOD.h / 2 + (MARCA.y - 30 - (MOD.cy + MOD.h / 2)) * pMarca}
                  stroke={corSistema} strokeWidth={1.5} strokeOpacity={0.6} strokeLinecap="round" />
          ) : null}

          {pCopia > 0.02 ? (
            <g opacity={0.6}>
              <ModuloSistema x={copiaX} y={copiaY + MOD.h / 2} w={MOD.w} h={MOD.h} cor={corSistema}
                             pulso={1 + 0.1 * pulsoJuntos} sw={2.4} />
            </g>
          ) : null}
          {frame >= 8 ? (
            <g transform={`scale(${1 + 0.25 * bump(frame, 8, 7)})`} style={{ transformOrigin: `${COPIA.cx + MOD.w / 2 - 12}px ${COPIA.cy - MOD.h / 2 + 12}px` }}>
              <Glifo nome="etiquetapreco" cor={corVendido} tam={40} x={COPIA.cx + MOD.w / 2 - 12}
                     y={COPIA.cy - MOD.h / 2 + 12} peso={2.2} filtro="url(#oqa-glow)" />
            </g>
          ) : null}

          <ModuloSistema x={MOD.cx} y={MOD.cy + MOD.h / 2} w={MOD.w} h={MOD.h} cor={corSistema}
                         segmentos={piscaSeg > 0.02 ? [corSistema, corSistema, corSistema] : segmentos}
                         pulso={1 + 0.09 * pulsoJuntos} />
          {frame >= 39 ? (
            <g transform={`rotate(${-90 * pChave} ${MOD.cx + MOD.w / 2 + 16} ${MOD.cy})`}>
              <Glifo nome="chavedefenda" cor={corAlterado} tam={44} x={MOD.cx + MOD.w / 2 + 16} y={MOD.cy}
                     peso={2.2} filtro="url(#oqa-glow)" />
            </g>
          ) : null}

          {TILES_X.map((tx, i) => (
            <g key={tx}>
              <TileCliente x={tx} y={TILE_Y} tam={56} p={c01(pTracos[i]! * 2)} aceso={aceso[i]!}
                           corAceso={corSistema} glow="url(#oqa-glow)" />
              {pDesce[i]! > 0.01 && pDesce[i]! < 0.999 ? (
                <rect x={tx - 15 * (1 - pDesce[i]!)} y={TILE_Y - 60 + 60 * pDesce[i]! - 9 * (1 - pDesce[i]!)}
                      width={30 * (1 - pDesce[i]!) + 6} height={18 * (1 - pDesce[i]!) + 4} rx={3}
                      fill={corSistema} fillOpacity={0.25} stroke={corSistema} strokeWidth={1.6}
                      opacity={1 - c01((pDesce[i]! - 0.8) / 0.2)} />
              ) : null}
            </g>
          ))}
          {pMarca > 0.01 ? (
            <TileCliente x={MARCA.x} y={MARCA.y} tam={56} p={pMarca} aceso={marcaAcesa}
                         tracejado={marcaAcesa < 0.5} glifo="marca" corAceso={corSistema} glow="url(#oqa-glow)" />
          ) : null}
          {pMarcaDesce > 0.01 && pMarcaDesce < 0.999 ? (
            <rect x={MARCA.x - 15 * (1 - pMarcaDesce)} y={MARCA.y - 60 + 60 * pMarcaDesce}
                  width={30 * (1 - pMarcaDesce) + 6} height={18 * (1 - pMarcaDesce) + 4} rx={3}
                  fill={corSistema} fillOpacity={0.25} stroke={corSistema} strokeWidth={1.6} />
          ) : null}

          {frame >= 162 && !estourou ? (
            <g style={{ filter: `blur(${5 * Math.sin(Math.PI * pCadeado)}px)` }}>
              <circle cx={MOD.cx} cy={cadeadoY} r={40} fill={corTrava} opacity={0.14} />
              <Glifo nome="cadeado" cor={corTrava} tam={64} x={MOD.cx} y={cadeadoY} peso={2.4}
                     filtro="url(#oqa-forte)" />
            </g>
          ) : null}
        </g>
      </svg>
      {imp.flash + impToca.flash > 0.01 ? (
        <div style={{
          position: "absolute", left: scrimX, top: scrimY, width: scrimW, height: scrimH,
          background: `radial-gradient(46% 34% at 50% 26%, ${corTrava}, transparent 62%)`,
          opacity: (imp.flash + impToca.flash) * 0.5 * fade, mixBlendMode: "screen", pointerEvents: "none",
        }} />
      ) : null}
      <div style={{ position: "absolute", left: MOD.cx - 960, top: MOD.cy - 540, width: "100%", height: "100%", opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corTrava, corSistema]} count={14} spread={150} />
      </div>
    </AbsoluteFill>
  );
};
