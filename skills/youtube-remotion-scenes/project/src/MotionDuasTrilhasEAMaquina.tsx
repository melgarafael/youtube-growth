import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { LajeDefs, MaquinaVps, Onda, flutua, lajeGeo, poseLaje, pousaNaLaje } from "./lajeVps";
import { Moldura, Nucleo, TerminalDefs } from "./terminalCodex";
import { Chassi, emZona, mover } from "./chassiSoVendas";
import type { EstadoBaia } from "./chassiSoVendas";

export const duasTrilhasEAMaquinaSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  ilhaAX: z.number(),
  ilhaAY: z.number(),
  ilhaAW: z.number(),
  ilhaAH: z.number(),

  ilhaBX: z.number(),
  ilhaBY: z.number(),
  ilhaBW: z.number(),
  ilhaBH: z.number(),

  scrimOp: z.number(),
  scrimAFadeL: z.number(),
  scrimAFadeR: z.number(),
  scrimAFadeT: z.number(),
  scrimAFadeB: z.number(),
  scrimBFadeL: z.number(),
  scrimBFadeR: z.number(),
  scrimBFadeT: z.number(),
  scrimBFadeB: z.number(),
  fadeInF: z.number(),
  fadeOutF: z.number(),

  fEntra: z.number(),
  fContador: z.number(),
  fTrilha: z.number(),
  fTrilhaF: z.number(),
  fVps: z.number(),
  fNasceF: z.number(),
  fChassiF: z.number(),
  fCosturaF: z.number(),
  fRodar: z.number(),
  fNegocio: z.number(),
  fSai: z.number(),

  telaX: z.number(),
  telaY: z.number(),
  telaW: z.number(),
  nucleoD: z.number(),

  trilhaX0: z.number(),
  trilhaY0: z.number(),
  trilhaCX: z.number(),
  trilhaCY: z.number(),
  trilhaX1: z.number(),
  trilhaY1: z.number(),
  trilhaSw: z.number(),

  chassiW: z.number(),
  chassiH: z.number(),
  chassiY0: z.number(),
  nBaias: z.number(),

  copiaW: z.number(),
  copiaX0: z.number(),
  copiaY0: z.number(),
  copiaX1: z.number(),
  copiaY1: z.number(),

  rotuloVps: z.string(),
  rotuloTam: z.number(),
  rotuloY: z.number(),

  shake: z.number(),
  ricoN: z.number(),
  ricoSpread: z.number(),
});
type Props = z.infer<typeof duasTrilhasEAMaquinaSchema>;

export const duasTrilhasEAMaquinaDefaults: Props = {
  durF: 228,
  impactFrame: 200,
  transparent: true,
  ilhaAX: 1500,
  ilhaAY: 0,
  ilhaAW: 200,
  ilhaAH: 260,
  ilhaBX: 1700,
  ilhaBY: 240,
  ilhaBW: 216,
  ilhaBH: 250,
  scrimOp: 0.88,
  scrimAFadeL: 30,
  scrimAFadeR: 30,
  scrimAFadeT: 48,
  scrimAFadeB: 56,
  scrimBFadeL: 22,
  scrimBFadeR: 12,
  scrimBFadeT: 44,
  scrimBFadeB: 56,
  fadeInF: 6,
  fadeOutF: 14,
  fEntra: 0,
  fContador: 12,
  fTrilha: 69,
  fTrilhaF: 16,
  fVps: 124,
  fNasceF: 10,
  fChassiF: 14,
  fCosturaF: 3,
  fRodar: 164,
  fNegocio: 186,
  fSai: 212,
  telaX: 1600,
  telaY: 118,
  telaW: 140,
  nucleoD: 50,
  trilhaX0: 1600,
  trilhaY0: 168,
  trilhaCX: 1740,
  trilhaCY: 200,
  trilhaX1: 1808,
  trilhaY1: 300,
  trilhaSw: 3,
  chassiW: 80,
  chassiH: 46,
  chassiY0: 264,
  nBaias: 6,
  copiaW: 64,
  copiaX0: 1852,
  copiaY0: 336,
  copiaX1: 1868,
  copiaY1: 408,
  rotuloVps: "",
  rotuloTam: 28,
  rotuloY: 391,
  shake: 6,
  ricoN: 7,
  ricoSpread: 34,
};

const naCurva = (
  x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, t: number,
) => {
  const u = 1 - t;
  return { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 };
};

const GLOW_L = "url(#u206laje-glow)";
const GLOW_CS = "u206cs";

const naVolta = (g: ReturnType<typeof lajeGeo>, t: number) => {
  const P = [
    { x: g.x0, y: g.y },
    { x: g.x1, y: g.y },
    { x: g.xf1, y: g.yf },
    { x: g.xf0, y: g.yf },
  ];
  const u = ((t % 1) + 1) % 1;
  const i = Math.min(3, Math.floor(u * 4));
  const f = u * 4 - i;
  const a = P[i]!;
  const b = P[(i + 1) % 4]!;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
};

export const MotionDuasTrilhasEAMaquina: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const vida = interpolate(
    frame,
    [0, p.fadeInF, p.durF - p.fadeOutF - 2, p.durF - 2],
    [0, 1, 1, 0],
    clamp,
  );

  const dxSai = interpolate(frame, [p.fSai, p.durF - 2], [0, 40], { ...clamp, easing: SUCK });

  const entra = interpolate(frame - p.fEntra, [0, 10], [0, 1], { ...clamp, easing: SUCK });
  const dxTela = interpolate(entra, [0, 1], [28, 0]);
  const contador = interpolate(frame - p.fContador, [0, 8], [0, 1], clamp);

  const trilha = interpolate(frame - p.fTrilha, [0, p.fTrilhaF], [0, 1], { ...clamp, easing: SUCK });

  const carrega = interpolate(
    frame - (p.fTrilha + p.fTrilhaF),
    [0, 6, p.fVps - p.fTrilha - p.fTrilhaF, p.fVps - p.fTrilha - p.fTrilhaF + 8],
    [0, 1, 1, 0],
    clamp,
  );

  const g = poseLaje("u2-06");
  const nasce = interpolate(frame - p.fVps, [0, p.fNasceF], [0, 1], { ...clamp, easing: SNAP });
  const flashNasce = interpolate(frame - (p.fVps + p.fNasceF), [0, 1, 5], [0, 0.5, 0], clamp);

  const rico = interpolate(frame - (p.fVps + p.fNasceF), [0, 3, 9], [0, -5, 0], clamp);
  const dyLaje = nasce > 0.01 ? flutua(frame) * Math.min(1, nasce) + rico : 0;

  const desce = interpolate(frame - p.fVps, [0, p.fChassiF], [0, 1], { ...clamp, easing: SUCK });
  const pousa = pousaNaLaje(g, 0.5);
  const chassiCY = interpolate(desce, [0, 1], [p.chassiY0, g.y - p.chassiH / 2]);
  const blurChassi = interpolate(frame - p.fVps, [0, p.fChassiF * 0.6, p.fChassiF], [0, 2.6, 0], clamp);
  const poseBase = emZona({ x: 0, y: 0, w: p.chassiW, h: p.chassiH }, -90, 2);
  const poseChassi = mover(poseBase, pousa.x, chassiCY + dyLaje);
  const estados: EstadoBaia[] = Array.from({ length: Math.max(1, p.nBaias) }, () => "acesa");

  const costura = interpolate(
    frame - (p.fVps + p.fChassiF),
    [0, p.fCosturaF],
    [0, 0.95],
    clamp,
  );

  const onda = (i: number) =>
    interpolate(frame - (p.fRodar + i * 9), [0, 26], [0, 1], clamp);
  const circula = interpolate(frame - p.fNegocio, [0, 10], [0, 1], clamp);

  const solta = interpolate(frame - (p.impactFrame - 16), [0, 16], [0, 1], { ...clamp, easing: OUT });
  const copiaCx = p.copiaX0 + (p.copiaX1 - p.copiaX0) * solta;
  const copiaY = p.copiaY0 + (p.copiaY1 - p.copiaY0) * solta;
  const gc = lajeGeo(copiaCx, copiaY, p.copiaW);
  const blurCopia = interpolate(frame - (p.impactFrame - 16), [0, 6, 16], [0, 2.2, 0], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: p.shake,
    pulse: 0.05,
  });

  const rotuloOp = interpolate(frame - (p.fVps + 6), [0, 8], [0, 1], clamp);
  const scrimA = p.scrimOp * vida;

  const scrimB =
    p.scrimOp * vida * interpolate(frame - (p.fTrilha + 22), [0, 10], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={p.ilhaAX} y={p.ilhaAY} w={p.ilhaAW} h={p.ilhaAH}
        fadeL={p.scrimAFadeL} fadeR={p.scrimAFadeR} fadeT={p.scrimAFadeT} fadeB={p.scrimAFadeB}
        op={scrimA}
      />
      <ScrimBox
        x={p.ilhaBX} y={p.ilhaBY} w={p.ilhaBW} h={p.ilhaBH}
        fadeL={p.scrimBFadeL} fadeR={p.scrimBFadeR} fadeT={p.scrimBFadeT} fadeB={p.scrimBFadeB}
        op={scrimB}
      />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <GlowDefs id={GLOW_CS} std={2.4} />
          <radialGradient id="u206clarao">
            <stop offset="0%" stopColor={KIN.gold} stopOpacity="0.85" />
            <stop offset="100%" stopColor={KIN.gold} stopOpacity="0" />
          </radialGradient>
        </defs>
        <LajeDefs id="u206laje" />
        <TerminalDefs />

        <g opacity={vida} transform={`translate(${dxTela + dxSai} 0)`}>
          <Moldura
            x={p.telaX}
            y={p.telaY}
            w={p.telaW}
            estado="trabalha"
            p={1}
            contador={contador}
          >
            <Nucleo x={p.telaX} y={p.telaY} d={p.nucleoD} estado="trabalha" />
          </Moldura>
        </g>

        <g opacity={vida} transform={`translate(${shakeX + dxSai} ${shakeY})`}>
          {trilha > 0.01 ? (
            <g>
              <path
                d={`M${p.trilhaX0} ${p.trilhaY0} Q${p.trilhaCX} ${p.trilhaCY} ${p.trilhaX1} ${p.trilhaY1}`}
                fill="none"
                stroke={KIN.bg}
                strokeWidth={p.trilhaSw * 3.2}
                strokeOpacity={0.55}
                strokeLinecap="round"
                pathLength={1000}
                strokeDasharray={1000}
                strokeDashoffset={1000 * (1 - trilha)}
              />
              <path
                d={`M${p.trilhaX0} ${p.trilhaY0} Q${p.trilhaCX} ${p.trilhaCY} ${p.trilhaX1} ${p.trilhaY1}`}
                fill="none"
                stroke={KIN.gold}
                strokeWidth={p.trilhaSw}
                strokeLinecap="round"
                pathLength={1000}
                strokeDasharray={1000}
                strokeDashoffset={1000 * (1 - trilha)}
                filter={GLOW_L}
              />
              {carrega > 0.02
                ? [0, 0.34, 0.67].map((off) => {
                    const t = (((frame - p.fTrilha) * 0.017 + off) % 1);
                    const q = naCurva(p.trilhaX0, p.trilhaY0, p.trilhaCX, p.trilhaCY, p.trilhaX1, p.trilhaY1, t);
                    return (
                      <circle key={off} cx={q.x} cy={q.y} r={3.2} fill={KIN.gold}
                              opacity={carrega * 0.9 * Math.sin(Math.PI * t)} filter={GLOW_L} />
                    );
                  })
                : null}
            </g>
          ) : null}

          {nasce > 0.01 ? (
            <g transform={`translate(${g.centro.x} ${g.centro.y}) scale(${1 + pulse}) translate(${-g.centro.x} ${-g.centro.y})`}>
              <MaquinaVps
                g={g}
                fase="nascendo"
                p={Math.min(1, nasce)}
                dy={dyLaje}
                costura={costura}
                corCostura={KIN.cyan}
                glow={GLOW_L}
              />

              {circula > 0.02
                ? [0, 0.5].map((off) => {
                    const q = naVolta(g, (frame - p.fNegocio) * 0.007 + off);
                    return (
                      <circle
                        key={off}
                        cx={q.x}
                        cy={q.y + dyLaje}
                        r={3.4}
                        fill={KIN.cyan}
                        opacity={0.85 * circula}
                        filter={GLOW_L}
                      />
                    );
                  })
                : null}

              {[0, 1].map((i) => (
                <Onda
                  key={i}
                  x={g.centro.x}
                  y={g.centro.y + dyLaje}
                  r0={g.w * 0.24}
                  r1={g.w * 0.435}
                  t={onda(i)}
                  cor={KIN.green}
                  sw={2.6}
                />
              ))}
            </g>
          ) : null}

          {desce > 0.02 ? (
            <g
              opacity={Math.min(1, desce * 2)}
              style={blurChassi > 0.05 ? { filter: `blur(${blurChassi.toFixed(2)}px)` } : undefined}
            >
              <Chassi
                pose={poseChassi}
                estados={estados}
                nasce={1}
                paredes={1}
                trilhoOn={1}
                busOn={1}
                pulse={0}
                op={1}
                telaPx={2.2}
                glowId={GLOW_CS}
              />
            </g>
          ) : null}

          {solta > 0.01 ? (
            <g
              opacity={Math.min(1, solta * 3)}
              style={blurCopia > 0.05 ? { filter: `blur(${blurCopia.toFixed(2)}px)` } : undefined}
            >
              <MaquinaVps
                g={gc}
                fase="acesa"
                p={1}
                dy={flutua(frame, 3, 0.8, 1.2)}
                camara={gc.w * 0.22}
                corCostura={KIN.green}
                costura={0.6 + 0.4 * solta}
                glow={GLOW_L}
              />
            </g>
          ) : null}

          {frame >= p.impactFrame && frame < p.impactFrame + 22
            ? Array.from({ length: Math.max(1, p.ricoN) }, (_, i) => {
                const a = (i / Math.max(1, p.ricoN)) * Math.PI * 2 + 0.4;
                const t = interpolate(frame - p.impactFrame - (i % 3), [0, 18], [0, 1], {
                  ...clamp,
                  easing: OUT,
                });
                const d = t * (p.ricoSpread + (i % 3) * 8);
                return (
                  <circle
                    key={i}
                    cx={p.copiaX0 + Math.cos(a) * d}
                    cy={p.copiaY0 + Math.sin(a) * d * 0.6}
                    r={2.6 * (1 - t) + 0.8}
                    fill={i % 2 ? KIN.green : KIN.gold}
                    opacity={interpolate(t, [0, 0.15, 1], [0, 0.9, 0])}
                  />
                );
              })
            : null}

          {flashNasce > 0.01 ? (
            <ellipse
              cx={g.centro.x}
              cy={g.centro.y}
              rx={g.w * 0.85}
              ry={g.h * 3.4}
              fill="url(#u206clarao)"
              opacity={flashNasce}
              style={{ mixBlendMode: "screen" }}
            />
          ) : null}
          {flash > 0.01 ? (
            <ellipse
              cx={p.copiaX0}
              cy={p.copiaY0}
              rx={g.w * 0.62}
              ry={g.h * 3.0}
              fill="url(#u206clarao)"
              opacity={flash}
              style={{ mixBlendMode: "screen" }}
            />
          ) : null}

          {p.rotuloVps && rotuloOp > 0.01 ? (
            <text
              x={g.cx}
              y={p.rotuloY + dyLaje}
              textAnchor="middle"
              opacity={rotuloOp}
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 800,
                fontSize: p.rotuloTam,
                letterSpacing: 2,
                fill: KIN.gold,
                paintOrder: "stroke",
                stroke: KIN.bg,
                strokeWidth: 6,
                strokeLinejoin: "round",
              }}
            >
              {p.rotuloVps}
            </text>
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
