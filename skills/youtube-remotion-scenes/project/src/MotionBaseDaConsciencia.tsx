import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { AGENTE, AGENTES, TILE, Tile, TimeDefs, glow as glowId } from "./timeAgencia";
import { Glifo } from "./glifosV2";
import { Tr } from "./kitEnxameLoja";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const baseDaConscienciaSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  impactFrame: z.number().int(),
  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),
  pilhaX: z.number(), pilhaY: z.number(),
  tileX: z.array(z.number()), tileY: z.number(), tileEscala: z.number(),
  corBase: z.string(), corMorta: z.string(),
});
export const baseDaConscienciaDefaults: z.infer<typeof baseDaConscienciaSchema> = {
  durF: 124, transparent: true, impactFrame: 89,
  zx: 1150, zy: 210, zw: 710, zh: 145,
  scrimOp: 0.8, scrimFadeL: 40, scrimFadeR: 24, scrimFadeT: 18, scrimFadeB: 20,
  fadeOutF: 9,
  pilhaX: 1230, pilhaY: 330,
  tileX: [1470, 1580, 1690, 1800], tileY: 283, tileEscala: 0.9,
  corBase: KIN.gold, corMorta: "#5A6470",
};

export const MotionBaseDaConsciencia: React.FC<z.infer<typeof baseDaConscienciaSchema>> = ({
  durF, transparent, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  pilhaX, pilhaY, tileX, tileY, tileEscala, corBase, corMorta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, 12, { shake: 2, pulse: 0.07 });
  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = c01(ip(frame, [0, 5], [0, 1], OUT));
  const vivo = fade * entra;
  const g = "url(#bc-glow)";

  const B = { pousa: 12, tiles: 39, fio: 55, pulsos: 89 };

  const pousa = c01(ip(frame, [B.pousa - 8, B.pousa], [0, 1], SUCK));
  const acesaPilha = c01(ip(frame, [B.pousa, B.pousa + 6], [0, 1], OUT));
  const respira = 1 + 0.03 * Math.sin(frame / 8);

  const tiles = c01(ip(frame, [B.tiles, B.tiles + 10], [0, 1], SNAP));
  const fioP = c01(ip(frame, [B.fio, B.fio + 8], [0, 1], OUT));
  const leque = c01(ip(frame, [B.fio + 4, B.fio + 14], [0, 1], OUT));

  const noX = 1400;
  const busY = 232;
  const folhas = [
    { x: pilhaX - 22, y: pilhaY - 26, rot: -12 },
    { x: pilhaX + 6, y: pilhaY - 30, rot: 8 },
  ];

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="bc-glow" std={3} /></defs>
        <TimeDefs id="bc" />

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          {fioP > 0.01 ? (
            <>
              <Tr d={`M ${pilhaX + 66} ${tileY} C ${noX - 40} ${tileY} ${noX - 30} ${busY} ${noX} ${busY}`}
                cor={corMorta} sw={2} draw={fioP} op={0.8} halo={2} />
              <Tr d={`M ${noX} ${busY} L ${(tileX[3] ?? 1800)} ${busY}`}
                cor={corMorta} sw={1.8} draw={leque} op={0.7} halo={2} />
              {tileX.map((tx, i) => {
                const topo = tileY - (TILE.tam * tileEscala) / 2 - 2;
                const chega = c01(ip(frame, [B.pulsos + i * 2, B.pulsos + 12 + i * 2], [0, 1], SUCK));
                const xp = noX + (tx - noX) * chega;
                return (
                  <g key={i}>
                    <Tr d={`M ${tx} ${busY} L ${tx} ${topo}`} cor={corMorta} sw={1.8} draw={leque} op={0.7} halo={2} />
                    {chega > 0.001 ? (
                      <>
                        <Tr d={`M ${noX} ${busY} L ${xp} ${busY}`} cor={corBase} sw={2.6} draw={1} op={0.85} halo={3} />
                        <Tr d={`M ${tx} ${busY} L ${tx} ${busY + (topo - busY) * c01((chega - 0.82) / 0.18)}`}
                          cor={corBase} sw={2.6} draw={1} op={0.9} halo={3} />
                        {chega < 1 ? <circle cx={xp} cy={busY} r={5} fill={corBase} filter={g} /> : null}
                      </>
                    ) : null}
                  </g>
                );
              })}
            </>
          ) : null}

          <g transform={`translate(${pilhaX} ${pilhaY}) scale(${respira}) translate(${-pilhaX} ${-pilhaY})`}>
            <Tr d={`M ${pilhaX - 62} ${pilhaY} L ${pilhaX + 62} ${pilhaY}`} cor={corBase} sw={4} draw={1} op={0.95} halo={3} />
            {folhas.map((f, i) => (
              <g key={i} transform={`rotate(${f.rot} ${f.x} ${f.y})`}>
                <Glifo nome="documento" cor={acesaPilha > 0.5 ? corBase : corMorta} tam={44} x={f.x} y={f.y}
                  peso={1.8} opacidade={0.55 + 0.45 * acesaPilha} filtro={acesaPilha > 0.5 ? g : undefined} />
              </g>
            ))}
            <g opacity={c01(pousa * 1.6)}
               style={pousa > 0.05 && pousa < 0.92 ? { filter: "blur(3px)" } : undefined}>
              <Glifo nome="documento" cor={acesaPilha > 0.5 ? corBase : KIN.paper} tam={44}
                x={pilhaX - 76 + 68 * pousa} y={pilhaY - 56 - 8 * (1 - pousa) + 4 * imp.pulse}
                peso={2} filtro={acesaPilha > 0.5 ? g : undefined} />
            </g>
            {imp.flash > 0.004 ? (
              <circle cx={pilhaX} cy={pilhaY - 34} r={44} fill={corBase} opacity={imp.flash * 0.5} filter={g} />
            ) : null}
          </g>

          {tiles > 0.01
            ? AGENTES.map((a, i) => {
                const nasc = c01(ip(frame, [B.tiles + i * 3, B.tiles + i * 3 + 9], [0, 1], SNAP));
                const aceso = c01(ip(frame, [B.pulsos + 12 + i * 2, B.pulsos + 18 + i * 2], [0, 1], OUT));
                const mini = ip(frame, [B.pulsos + 12 + i * 2, B.pulsos + 15 + i * 2, B.pulsos + 24 + i * 2], [0, 1, 0]);
                const vida = aceso > 0.5 ? 1 + 0.035 * Math.sin((frame - B.pulsos) / 5.3 + i) : 1;
                const cx = tileX[i] ?? 1470;
                const lado = TILE.tam * tileEscala;
                return (
                  <g key={a} transform={`translate(${cx} ${tileY}) scale(${vida}) translate(${-cx} ${-tileY})`}>
                    <rect x={cx - lado / 2} y={tileY - lado / 2} width={lado} height={lado} rx={TILE.r * tileEscala}
                      fill={AGENTE[a].cor} fillOpacity={0.18 * aceso} />
                    {mini > 0.02 ? (
                      <circle cx={cx} cy={tileY} r={lado * 0.66} fill={AGENTE[a].cor} opacity={0.32 * mini} filter={g} />
                    ) : null}
                    <Tile agente={a} x={cx} y={tileY} escala={tileEscala * nasc}
                      estado={aceso > 0.5 ? "vivo" : "apagado"} p={nasc}
                      filtro={glowId("bc")} glowOp={aceso} />
                  </g>
                );
              })
            : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
