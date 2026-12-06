import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";

export const chegouAHoraDaLigacaoSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),
  fHora: z.number(),
  fTelefone: z.number(),
  rotulo: z.string(),
});
export type ChegouAHoraDaLigacaoProps = z.infer<typeof chegouAHoraDaLigacaoSchema>;

export const chegouAHoraDaLigacaoDefaults: ChegouAHoraDaLigacaoProps = {
  durF: 155,
  beats: [16, 43, 58, 79],
  fHora: 119,
  fTelefone: 130,
  rotulo: "IA DE LIGAÇÃO",
};

const Y = 520;
const XS = [180, 420, 660, 900];
const BOX = 170;
const DX = 1420;
const R = 235;
const APAGADO = "#4A5668";

export const MONOFONE =
  "M -130 40 L -130 0 Q -130 -60 0 -60 Q 130 -60 130 0 L 130 40 Q 130 54 116 54 L 84 54 Q 70 54 70 40 L 70 14 Q 70 -6 0 -6 Q -70 -6 -70 14 L -70 40 Q -70 54 -84 54 L -116 54 Q -130 54 -130 40 Z";

const Icone: React.FC<{ i: number; f: number; cor: string }> = ({ i, f, cor }) => {
  const s = { fill: "none", stroke: cor, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === 0)
    return (
      <g>
        <path d="M -56 -46 H 56 Q 64 -46 64 -38 V 22 Q 64 30 56 30 H -14 L -40 54 V 30 H -56 Q -64 30 -64 22 V -38 Q -64 -46 -56 -46 Z" {...s} />
        {[-28, 0, 28].map((x, k) => (
          <circle key={k} cx={x} cy={-8 + Math.sin(f * 0.3 - k) * 4} r={6} fill={cor} />
        ))}
      </g>
    );
  if (i === 1)
    return (
      <g>
        <rect x={-62} y={-46} width={124} height={92} rx={10} {...s} />
        <polyline points="-62,32 -22,-6 4,18 24,2 62,36" {...s} />
        <circle cx={30} cy={-22} r={9} {...s} />
      </g>
    );
  if (i === 2)
    return (
      <g>
        <polyline points="-26,-32 -58,0 -26,32" {...s} />
        <polyline points="26,-32 58,0 26,32" {...s} />
        <line x1={11} y1={-40} x2={-11} y2={40} {...s} />
      </g>
    );
  return (
    <g>
      {[-50, -30, -10, 10, 30, 50].map((x, k) => {
        const h = 14 + 34 * Math.abs(Math.sin(f * 0.22 + k * 1.1));
        return <line key={k} x1={x} y1={-h} x2={x} y2={h} {...s} />;
      })}
    </g>
  );
};

export const MotionChegouAHoraDaLigacao: React.FC<ChegouAHoraDaLigacaoProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = p.beats;
  const iHora = useImpact(f, fps, p.fHora, { shake: 2.2 });
  const iTel = useImpact(f, fps, p.fTelefone, { shake: 5 });

  const px = interpolate(
    f,
    [0, b[0], b[1], b[2], b[3], p.fHora, p.fTelefone],
    [70, XS[0], XS[1], XS[2], XS[3], DX - R, DX],
    clamp,
  );
  const tocando = f >= p.fTelefone;
  const bateu = f >= p.fHora;

  const dt = f - p.fHora;
  const ang =
    interpolate(f, [0, p.fHora], [-400, 0], { ...clamp, easing: SUCK }) +
    (bateu ? Math.sin(dt * 1.3) * 9 * Math.exp(-dt / 4) : 0);
  const ponteiroO = interpolate(f, [p.fTelefone, p.fTelefone + 5], [1, 0], clamp);

  const tel = spring({ frame: f - p.fTelefone, fps, config: { damping: 9, mass: 0.6, stiffness: 190 } });
  const telS = tocando ? interpolate(tel, [0, 1], [0.55, 1.28]) : 0.9;
  const telRot = -32 + (tocando ? Math.sin((f - p.fTelefone) * 1.5) * 7 : 0);
  const rotS = spring({ frame: f - p.fTelefone - 3, fps, config: { damping: 11, mass: 0.5, stiffness: 200 } });

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={tocando ? KIN.gold : KIN.cyan} />
      <svg
        viewBox="0 0 1920 1080"
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${iHora.shakeX + iTel.shakeX}px, ${iHora.shakeY + iTel.shakeY}px)`,
        }}
      >
        <defs>
          <filter id="chlGlow" filterUnits="userSpaceOnUse" x={-400} y={-400} width={2720} height={1880}>
            <feGaussianBlur stdDeviation={7} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <line x1={70} y1={Y} x2={DX - R} y2={Y} stroke={APAGADO} strokeWidth={4} strokeDasharray="4 16" strokeLinecap="round" />
        <g filter="url(#chlGlow)">
          <line x1={70} y1={Y} x2={Math.min(px, DX - R)} y2={Y} stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round" />
          {!tocando ? <circle cx={px} cy={Y} r={13 + Math.sin(f * 0.6) * 3} fill={KIN.paper} /> : null}
        </g>

        {XS.map((x, i) => {
          const on = f >= b[i];
          const pop = spring({ frame: f - b[i], fps, config: { damping: 8, mass: 0.5, stiffness: 220 } });
          const s = on ? interpolate(pop, [0, 0.5, 1], [0.8, 1.2, 1]) + Math.sin(f * 0.12 + i) * 0.012 : 1;
          const cor = on ? KIN.cyan : APAGADO;
          const anel = interpolate(f - b[i], [0, 16], [0, 1], clamp);
          return (
            <g key={i} transform={`translate(${x},${Y}) scale(${s * 1.2})`} filter={on ? "url(#chlGlow)" : undefined}>
              <rect x={-BOX / 2} y={-BOX / 2} width={BOX} height={BOX} rx={28} fill={KIN.bg} stroke={cor} strokeWidth={on ? 5 : 4} />
              <Icone i={i} f={f} cor={cor} />
              {on && anel < 1 ? (
                <rect
                  x={-BOX / 2 - anel * 34}
                  y={-BOX / 2 - anel * 34}
                  width={BOX + anel * 68}
                  height={BOX + anel * 68}
                  rx={28 + anel * 20}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={3}
                  opacity={1 - anel}
                />
              ) : null}
            </g>
          );
        })}

        {tocando
          ? [0, 1, 2].map((k) => {
              const u = (((f - p.fTelefone) * 0.045 + k / 3) % 1 + 1) % 1;
              return (
                <circle key={k} cx={DX} cy={Y} r={R + 14 + u * 190} fill="none" stroke={KIN.gold} strokeWidth={5 - u * 2} opacity={(1 - u) * 0.8} />
              );
            })
          : null}

        <g transform={`translate(${DX},${Y})`} filter={bateu ? "url(#chlGlow)" : undefined}>
          <circle r={R * (1 + iTel.pulse * 0.5)} fill={KIN.bg} stroke={tocando ? KIN.gold : bateu ? KIN.gold : APAGADO} strokeWidth={tocando ? 7 : 5} />
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
            const topo = k === 0;
            const r0 = R - (topo ? 46 : 26);
            return (
              <line
                key={k}
                x1={Math.cos(a) * r0}
                y1={Math.sin(a) * r0}
                x2={Math.cos(a) * (R - 10)}
                y2={Math.sin(a) * (R - 10)}
                stroke={topo || bateu ? KIN.gold : APAGADO}
                strokeWidth={topo ? 8 : 4}
                strokeLinecap="round"
                opacity={tocando ? 0.45 : 1}
              />
            );
          })}
          <g transform={`rotate(${telRot}) scale(${telS})`} opacity={tocando ? 1 : 0.22}>
            <path d={MONOFONE} fill="none" stroke={tocando ? KIN.gold : APAGADO} strokeWidth={tocando ? 7 : 5} strokeLinejoin="round" />
          </g>
          {ponteiroO > 0.01 ? (
            <g transform={`rotate(${ang})`} opacity={ponteiroO}>
              <line x1={0} y1={26} x2={0} y2={-(R - 58)} stroke={bateu ? KIN.gold : KIN.paper} strokeWidth={8} strokeLinecap="round" />
              <circle r={13} fill={bateu ? KIN.gold : KIN.paper} />
            </g>
          ) : null}
          {bateu && dt < 14 ? (
            <circle cx={0} cy={-(R - 30)} r={10 + dt * 9} fill="none" stroke={KIN.gold} strokeWidth={4} opacity={1 - dt / 14} />
          ) : null}
        </g>

        {tocando ? (
          <Rot t={p.rotulo} x={DX} y={Y + R + 150} fs={72 * interpolate(rotS, [0, 1], [0.6, 1])} o={Math.min(1, rotS * 1.5)} anchor="middle" fill={KIN.gold} />
        ) : null}
      </svg>

      <div style={{ position: "absolute", inset: 0, transform: `translate(${DX - 960}px, ${Y - 540}px)` }}>
        <Ricochet frame={f} fps={fps} impactFrame={p.fTelefone} colors={[KIN.gold, KIN.paper]} count={16} spread={300} />
      </div>
      {iHora.flash > 0.004 ? <Flash opacity={iHora.flash * 0.45} color={KIN.gold} at="74% 28%" /> : null}
      {iTel.flash > 0.004 ? <Flash opacity={iTel.flash * 0.9} color={KIN.gold} at="74% 48%" /> : null}
    </AbsoluteFill>
  );
};
