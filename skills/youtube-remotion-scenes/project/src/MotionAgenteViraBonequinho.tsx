import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const agenteViraBonequinhoSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),

  cardBeats: z.array(z.number()),
  impactFrame: z.number(),
  labels: z.array(z.string()),
  header: z.string(),
});
export type AgenteViraBonequinhoProps = z.infer<typeof agenteViraBonequinhoSchema>;
export const agenteViraBonequinhoDefaults: AgenteViraBonequinhoProps = {
  durF: 316,
  beats: [49, 77, 118, 159],
  cardBeats: [193, 212, 221],
  impactFrame: 286,
  labels: ["arquiteto", "corretor", "desenvolvedor"],
  header: "Paperclip",
};

const SW = 4;
const LX = 820;
const PAN = { x: 110, y: 150, w: 540, h: 790 };
const CARD = { w: 440, h: 104, cx: PAN.x + PAN.w / 2 };
const CY = (i: number) => 316 + i * 126;
const ROOM = { x: 960, y: 150, w: 870, h: 790 };

const DESKS: [number, number][] = [[1110, 440], [1395, 440], [1680, 440], [1252, 740], [1538, 740]];
const CORES = [KIN.gold, KIN.cyan, KIN.green, KIN.gold, KIN.cyan];
const FLY = 20;

const PIX = ["..hhhh..", ".hhhhhh.", ".hffffh.", ".fefffe.", ".ffffff.", "..bbbb..", ".bbbbbb.", "bbbbbbbb", "bbbbbbbb"];
const Boneco: React.FC<{ cor: string; px?: number }> = ({ cor, px = 12 }) => (
  <g transform={`translate(${-4 * px} ${-9 * px})`} shapeRendering="crispEdges">
    {PIX.flatMap((row, r) => row.split("").map((c, k) => c === "." ? null : (
      <rect key={`${r}-${k}`} x={k * px} y={r * px} width={px} height={px}
        fill={c === "f" ? KIN.paper : c === "e" ? KIN.bg : cor} opacity={c === "b" ? 0.8 : 1} />
    )))}
  </g>
);

export const MotionAgenteViraBonequinho: React.FC<AgenteViraBonequinhoProps> = ({
  durF, beats, cardBeats, impactFrame, labels, header,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bCon, bTransf, bAg, bPc] = beats;
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 6, pulse: 0.18 });
  const aceso = interpolate(frame - imp, [0, 4], [0, 1], clamp);
  const plug = interpolate(frame - bCon, [-10, 0], [0, 1], { ...clamp, easing: SNAP });
  const conectado = frame >= bCon;
  const linha = interpolate(frame - bCon, [0, bTransf - bCon], [0, 1], { ...clamp, easing: OUT });
  const energ = frame >= bTransf;
  const txt = { fontFamily: SANS, fontWeight: 800, textAnchor: "middle" as const, dominantBaseline: "central" as const, fill: KIN.paper };

  const take = [cardBeats[0] + 4, cardBeats[1] + 4, cardBeats[2] + 4, imp - 12, imp - 9];
  const corSala = aceso > 0 ? KIN.gold : KIN.grid;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="avb-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="avb-luz" cx="50%" cy="20%" r="80%">
              <stop offset="0%" stopColor={KIN.gold} stopOpacity={0.34} />
              <stop offset="100%" stopColor={KIN.gold} stopOpacity={0.03} />
            </radialGradient>
          </defs>
          <g filter="url(#avb-glow)">
            <rect x={PAN.x} y={PAN.y} width={PAN.w} height={PAN.h} rx={22} fill={`${KIN.grid}44`} stroke={KIN.ink} strokeWidth={SW} />
            {frame < bPc ? (
              <rect x={PAN.x + 50} y={PAN.y + 40} width={200 + 16 * Math.sin(frame * 0.2)} height={22} rx={11} fill={KIN.ink} opacity={0.55} />
            ) : (
              <text {...txt} x={CARD.cx} y={PAN.y + 52} fontSize={46} letterSpacing={1}
                opacity={interpolate(frame - bPc, [0, 7], [0, 1], clamp)}>{header}</text>
            )}
            {[0, 1, 2, 3, 4].map((i) => {
              const gone = frame >= take[i];
              const nb = cardBeats[i];
              const nomeado = nb !== undefined && frame >= nb;
              const onda = frame >= bAg ? interpolate(frame - bAg - i * 5, [0, 6, 22], [0, 1, 0.35], clamp) : 0;
              const lift = nb !== undefined ? interpolate(frame - nb, [0, 4, FLY + 4], [1, 1.07, 1], clamp) : 1;
              const cor = nomeado || gone ? CORES[i] : onda > 0 ? KIN.cyan : KIN.ink;
              return (
                <g key={i} transform={`translate(${CARD.cx} ${CY(i)}) scale(${lift})`}>
                  <rect x={-CARD.w / 2} y={-CARD.h / 2} width={CARD.w} height={CARD.h} rx={16}
                    fill={`${cor}${nomeado ? "2E" : "14"}`} stroke={cor} strokeWidth={SW} opacity={gone ? 0.7 : 0.6 + 0.4 * Math.max(onda, nomeado ? 1 : 0)} />
                  <circle cx={-CARD.w / 2 + 52} cy={0} r={24} fill="none" stroke={cor} strokeWidth={SW} />
                  <circle cx={CARD.w / 2 - 34} cy={-24} r={7} fill={KIN.green} opacity={Math.sin(frame * 0.3 + i * 2) > 0 ? 1 : 0.3} />
                  {nomeado ? (
                    <text {...txt} x={36} y={0} fontSize={40}>{labels[i] ?? ""}</text>
                  ) : (
                    <g fill={cor} opacity={0.6}>
                      <rect x={-CARD.w / 2 + 96} y={-22} width={170 + ((i * 53) % 80)} height={16} rx={8} />
                      <rect x={-CARD.w / 2 + 96} y={8} width={110 + ((i * 37) % 70)} height={12} rx={6} opacity={0.6} />
                    </g>
                  )}
                </g>
              );
            })}

            <rect x={ROOM.x} y={ROOM.y} width={ROOM.w} height={ROOM.h} fill={aceso > 0 ? "url(#avb-luz)" : `${KIN.grid}22`}
              stroke={corSala} strokeWidth={aceso > 0 ? 6 : SW} />
            <path d={`M ${ROOM.x} ${ROOM.y + 150} H ${ROOM.x + ROOM.w}`} stroke={corSala} strokeWidth={3} />
            {[0, 1, 2].map((k) => (
              <rect key={k} x={ROOM.x + 110 + k * 265} y={ROOM.y + 40} width={120} height={72}
                fill={aceso > 0 ? `${KIN.cyan}33` : "none"} stroke={corSala} strokeWidth={3} />
            ))}
            {[1, 2, 3, 4, 5].map((k) => (
              <path key={k} d={`M ${ROOM.x + k * 145} ${ROOM.y + 150} V ${ROOM.y + ROOM.h}`} stroke={corSala} strokeWidth={2} opacity={0.35 + 0.3 * aceso} />
            ))}
            {[1, 2, 3].map((k) => (
              <path key={k} d={`M ${ROOM.x} ${ROOM.y + 150 + k * 160} H ${ROOM.x + ROOM.w}`} stroke={corSala} strokeWidth={2} opacity={0.35 + 0.3 * aceso} />
            ))}

            {DESKS.map(([dx, dy], i) => {
              const sentou = frame >= take[i] + FLY;
              const pouso = spring({ frame: frame - take[i] - FLY, fps, config: { damping: 9, mass: 0.5, stiffness: 180 } });
              const digita = sentou ? Math.round(Math.sin(frame * 0.6 + i * 2)) * 3 : 0;
              const cm = sentou ? CORES[i] : KIN.ink;
              return (
                <g key={i}>
                  {sentou ? (
                    <g transform={`translate(${dx - 30} ${dy + 4 + digita}) scale(${interpolate(pouso, [0, 1], [1.25, 1]) * (1 + pulse * 0.6)})`}>
                      <Boneco cor={CORES[i]} />
                    </g>
                  ) : null}
                  <rect x={dx - 115} y={dy} width={230} height={62} fill={KIN.bg} stroke={cm} strokeWidth={SW} />
                  <path d={`M ${dx - 95} ${dy + 62} V ${dy + 92} M ${dx + 95} ${dy + 62} V ${dy + 92}`} stroke={cm} strokeWidth={SW} />
                  <rect x={dx + 34} y={dy - 58} width={70} height={50} fill={sentou ? `${KIN.cyan}${Math.sin(frame * 0.9 + i) > 0 ? "66" : "44"}` : KIN.bg} stroke={sentou ? KIN.cyan : KIN.ink} strokeWidth={SW} />
                  <path d={`M ${dx + 69} ${dy - 8} V ${dy}`} stroke={sentou ? KIN.cyan : KIN.ink} strokeWidth={SW} />
                  {i < 3 ? (
                    <text {...txt} x={dx} y={dy + 132} fontSize={36}
                      opacity={interpolate(frame - take[i] - FLY + 6, [0, 6], [0, 1], clamp)}>{labels[i] ?? ""}</text>
                  ) : null}
                </g>
              );
            })}

            {(() => {
              const gap = (1 - plug) * 70;
              const cor = conectado ? KIN.green : KIN.ink;
              const y = 992;
              return (
                <g stroke={cor} strokeWidth={6} fill="none" strokeLinecap="round">
                  <path d={`M ${CARD.cx} ${PAN.y + PAN.h} Q ${CARD.cx} ${y} ${CARD.cx + 80} ${y} L ${LX - 22 - gap} ${y}`} />
                  <path d={`M ${ROOM.x + ROOM.w / 2} ${ROOM.y + ROOM.h} Q ${ROOM.x + ROOM.w / 2} ${y} ${ROOM.x + ROOM.w / 2 - 80} ${y} L ${LX + 22 + gap} ${y}`} />
                  <rect x={LX - 44 - gap} y={y - 18} width={40} height={36} rx={6} fill={KIN.bg} />
                  <rect x={LX + 4 + gap} y={y - 18} width={40} height={36} rx={6} fill={KIN.bg} />
                  {conectado ? (
                    <circle cx={LX} cy={y} r={30 + interpolate(frame - bCon, [0, 16], [0, 60], clamp)} strokeWidth={4}
                      opacity={interpolate(frame - bCon, [0, 16], [1, 0], clamp)} />
                  ) : null}
                  {conectado ? [0, 0.5].map((o) => {
                    const t = ((frame - bCon) * 0.025 + o) % 1;
                    return <circle key={o} cx={CARD.cx + 80 + (ROOM.x + ROOM.w / 2 - 160 - CARD.cx) * t} cy={y} r={8} fill={KIN.paper} stroke="none" />;
                  }) : null}
                </g>
              );
            })()}

            <path d={`M ${LX} 960 V ${960 - 830 * (conectado ? linha : 0) - (conectado ? 0 : 0)}`} stroke={KIN.cyan}
              strokeWidth={energ ? 8 : 5} strokeDasharray="22 16" strokeDashoffset={frame * (energ ? 3 : 1)} strokeLinecap="round" />
            {!conectado ? <path d={`M ${LX} 960 V 130`} stroke={KIN.grid} strokeWidth={4} strokeDasharray="22 16" strokeDashoffset={frame} /> : null}
            {energ ? [0, 1, 2].map((k) => {
              const t = ((frame - bTransf + k * 14) % 42) / 42;
              return <rect key={k} x={LX - 9} y={950 - t * 810} width={18} height={18} fill={KIN.paper} opacity={1 - t * 0.6} />;
            }) : null}
            {energ ? (
              <g fill="none" stroke={KIN.cyan} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round"
                opacity={0.6 + 0.4 * Math.sin(frame * 0.3)}>
                {[330, 560, 790].map((y) => <path key={y} d={`M ${LX - 60} ${y - 22} L ${LX - 30} ${y} L ${LX - 60} ${y + 22} M ${LX + 34} ${y - 22} L ${LX + 64} ${y} L ${LX + 34} ${y + 22}`}
                  transform={`translate(${((frame * 1.2) % 14) - 7} 0)`} />)}
              </g>
            ) : null}

            {DESKS.map(([dx, dy], i) => {
              const t0 = (frame - take[i]) / FLY;
              if (t0 < 0 || t0 >= 1) return null;
              const t = t0 * t0 * (3 - 2 * t0);
              const x = CARD.cx + (dx - 30 - CARD.cx) * t;
              const y = CY(i) + (dy + 4 - CY(i)) * t - (110 + (i < 3 ? i * 75 : 0)) * Math.sin(Math.PI * t);
              const dist = Math.abs(x - LX);
              const ring = Math.max(0, 1 - dist / 260);
              return (
                <g key={i}>
                  {x < LX ? (
                    <g transform={`translate(${x} ${y}) scale(${interpolate(x, [CARD.cx, LX], [1, 0.3], clamp)} ${interpolate(x, [CARD.cx, LX], [1, 0.8], clamp)})`}>
                      <rect x={-CARD.w / 2} y={-CARD.h / 2} width={CARD.w} height={CARD.h} rx={16} fill={`${CORES[i]}44`} stroke={CORES[i]} strokeWidth={6} />
                    </g>
                  ) : (
                    <g transform={`translate(${x} ${y}) scale(${interpolate(x, [LX, LX + 160], [0.45, 1.2], clamp)})`}>
                      <Boneco cor={CORES[i]} />
                    </g>
                  )}
                  <circle cx={LX} cy={y} r={26 + dist * 0.35} fill="none" stroke={KIN.paper} strokeWidth={5} opacity={ring} />
                  <rect x={LX - 20} y={y - 20} width={40} height={40} fill={KIN.paper} opacity={ring * ring} transform={`rotate(45 ${LX} ${y})`} />
                </g>
              );
            })}
          </g>
        </svg>
        <AbsoluteFill style={{ transform: `translate(${ROOM.x + ROOM.w / 2 - 960}px, 0px)` }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.gold, KIN.cyan]} count={18} spread={300} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash opacity={flash * 0.8} color={KIN.gold} at="72% 50%" />
    </AbsoluteFill>
  );
};
