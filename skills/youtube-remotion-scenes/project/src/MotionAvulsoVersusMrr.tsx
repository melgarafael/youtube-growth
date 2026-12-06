import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, PISO, Ricochet, Scrim, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const avulsoMrrSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  linhaAvulso: z.string(),
  linhaRecorrente: z.string(),
  carimbo: z.string(),
  meses: z.array(z.string()),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  scrimDesenho: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof avulsoMrrSchema>;

const CX0 = 130, CX1 = 238;
const BASE = 660;
const TOPO = 490;
const SX = 268, SW = 66, SGAP = 71;
const DEG_PASSO = 62;
const RAIL_Y = 262;

export const MotionAvulsoVersusMrr: React.FC<Props> = ({
  durF, impactFrame, linhaAvulso, linhaRecorrente, carimbo, meses,
  transparent, anchor, padTop, padLeft, scrim, scrimDesenho, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.7 : 3.2, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const moedaP = interpolate(frame, [0, 7], [0, 1], { ...clamp, easing: SUCK });
  const moedaY = interpolate(moedaP, [0, 1], [160, TOPO - 30]);

  const aceso = interpolate(frame, [7, 10, 13, 19], [0, 1, 1, 0], clamp);

  const n = meses.length;

  const cruza = meses.findIndex((_, i) => BASE - (i + 1) * DEG_PASSO < TOPO);
  const iCruza = cruza < 0 ? Math.min(2, n - 1) : cruza;
  const pousa = (i: number) => impactFrame + (i - iCruza) * 7;
  const railIn = interpolate(frame, [11, 18], [0, 1], clamp);
  const FIO_X0 = SX + 14;
  const FIO_X1 = SX + (n - 1) * SGAP + SW + 8;

  const FIO = `M ${FIO_X0} ${RAIL_Y} Q ${(FIO_X0 + FIO_X1) / 2} ${RAIL_Y + 44} ${FIO_X1} ${RAIL_Y}`;

  const degY = (i: number) => BASE - (i + 1) * DEG_PASSO;
  const degX = (i: number) => SX + i * SGAP;

  const mesSize = fit(Math.max(...meses.map((m) => m.length)), SW - 14, PISO, 34, 0.6);

  const TW = Math.min(860, 1920 - padLeft - 60);
  const txtSize = fit(
    Math.max(linhaAvulso.length, linhaRecorrente.length), TW, PISO, 46, 0.56,
  );
  const l1 = interpolate(frame, [6, 13], [0, 1], clamp);

  const l1Dim = interpolate(frame, [16, 24], [1, 0.62], clamp);
  const l2 = interpolate(frame - impactFrame, [0, 7], [0, 1], clamp);
  const selo = spring({ frame: frame - impactFrame - 2, fps, config: { damping: 10, mass: 0.6, stiffness: 180 } });

  const TXTH = 60 + txtSize * 2.4 + 120;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {scrimDesenho > 0 ? (
        <Scrim cx={20} cy={38} rx={22} ry={26} intensity={scrimDesenho * op} />
      ) : null}
      {scrim > 0 ? (
        <Scrim
          cx={((padLeft + (TW * escala) / 2) / 1920) * 100}
          cy={((padTop + (TXTH * escala) / 2) / 1080) * 100}
          rx={((TW * escala) / 1920) * 100 * 0.82}
          ry={((TXTH * escala) / 1080) * 100 * 0.82}
          intensity={scrim * op}
        />
      ) : null}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, opacity: op, overflow: "visible",
          transform: `translate(${shakeX}px, ${shakeY}px)` }}>

        <line x1={CX1 + 16} y1={TOPO} x2={SX + (n - 1) * SGAP + SW + 20} y2={TOPO}
          stroke={KIN.gold} strokeWidth={2.6} strokeDasharray="14 11"
          opacity={interpolate(frame, [8, 14], [0, 0.5], clamp)} />
        <line x1={CX1 + 16} y1={TOPO} x2={SX + (n - 1) * SGAP + SW + 20} y2={TOPO}
          stroke="#FFF3D6" strokeWidth={4} strokeDasharray="14 11"
          opacity={interpolate(frame - impactFrame, [0, 4, 16], [0, 0.95, 0], clamp)} />

        {moedaP < 1 || frame < 12 ? (
          <g opacity={interpolate(frame, [0, 2, 9, 12], [0, 1, 1, 0], clamp)}
            style={{ filter: moedaP > 0.02 && moedaP < 0.98 ? "blur(2.5px)" : undefined }}>
            <circle cx={(CX0 + CX1) / 2} cy={moedaY} r={22} fill="rgba(255,194,75,0.16)"
              stroke={KIN.gold} strokeWidth={3.4} />
            <circle cx={(CX0 + CX1) / 2} cy={moedaY} r={9} fill="none" stroke={KIN.gold}
              strokeWidth={2.4} opacity={0.8} />
          </g>
        ) : null}

        <g>
          <rect x={CX0} y={TOPO} width={CX1 - CX0} height={BASE - TOPO}
            fill={`rgba(255,194,75,${0.05 + 0.24 * aceso})`}
            stroke={KIN.gold} strokeWidth={3.4} strokeOpacity={0.46 + 0.54 * aceso} />
          <rect x={CX0 - 14} y={TOPO - 24} width={CX1 - CX0 + 28} height={24} rx={4}
            fill="#080A0E" stroke={KIN.gold} strokeWidth={3.2} strokeOpacity={0.5 + 0.5 * aceso} />
          <rect x={CX0 + 18} y={TOPO - 17} width={CX1 - CX0 - 36} height={10} rx={5}
            fill={`rgba(255,194,75,${0.14 + 0.7 * aceso})`} />
          {aceso > 0.02 ? (
            <rect x={CX0 - 10} y={TOPO - 6} width={CX1 - CX0 + 20} height={BASE - TOPO + 6}
              fill="none" stroke={KIN.gold} strokeWidth={14} strokeOpacity={0.16 * aceso} />
          ) : null}
        </g>

        <g opacity={railIn}>
          <path d={FIO} fill="none" stroke={KIN.green} strokeWidth={13} strokeOpacity={0.13}
            strokeLinecap="round" />
          <path d={FIO} fill="none" stroke={KIN.green} strokeWidth={3.4} strokeLinecap="round" />
          <path d={FIO} fill="none" stroke="#CFFBE2" strokeWidth={5} strokeLinecap="round"
            strokeDasharray="70 1400" strokeDashoffset={-(frame * 13) % 1470} opacity={0.85} />
        </g>

        {meses.map((mes, i) => {
          const lf = pousa(i);
          const t = frame - lf;
          const cai = interpolate(t, [-7, 0], [0, 1], { ...clamp, easing: SUCK });
          const cxm = degX(i) + SW / 2;
          const gotaY = interpolate(cai, [0, 1], [RAIL_Y, degY(i) - 12]);

          const nasce = spring({ frame: t, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
          const vivo = t > 4 ? 0.78 + 0.22 * Math.sin(frame * (0.14 + i * 0.04) + i * 1.7) : 1;
          return (
            <g key={i}>
              {cai > 0.01 && cai < 1 ? (
                <circle cx={cxm} cy={gotaY} r={9} fill={KIN.green}
                  opacity={interpolate(cai, [0, 0.12], [0, 1], clamp)}
                  style={{ filter: "blur(1.6px)" }} />
              ) : null}
              {t >= -1 ? (
                <g opacity={interpolate(t, [-1, 1], [0, 1], clamp)}
                  transform={`translate(0 ${interpolate(nasce, [0, 1], [-14, 0], clamp)})`}>
                  <rect x={degX(i)} y={degY(i)} width={SW} height={BASE - degY(i)} rx={4}
                    fill={`rgba(59,208,122,${0.10 + 0.08 * vivo})`} stroke={KIN.green}
                    strokeWidth={2.6} strokeOpacity={0.45 + 0.35 * vivo} />
                  <line x1={degX(i)} y1={degY(i)} x2={degX(i) + SW} y2={degY(i)}
                    stroke={KIN.green} strokeWidth={16} strokeOpacity={0.16 * vivo} />
                  <line x1={degX(i)} y1={degY(i)} x2={degX(i) + SW} y2={degY(i)}
                    stroke="#B6F5D2" strokeWidth={5} strokeOpacity={0.7 + 0.3 * vivo} />
                  <text x={cxm} y={degY(i) + mesSize * 1.5} textAnchor="middle"
                    fontFamily={SANS} fontWeight={800} fontSize={mesSize} fill="#EAF7EF"
                    stroke="#000" strokeWidth={5} paintOrder="stroke">{mes}</text>
                </g>
              ) : null}
            </g>
          );
        })}

        <g opacity={interpolate(frame - pousa(n - 1), [4, 14], [0, 0.36], clamp)}>
          <rect x={degX(n)} y={degY(n)} width={SW} height={BASE - degY(n)} rx={4} fill="none"
            stroke={KIN.green} strokeWidth={2.6} strokeDasharray="12 9" />
        </g>
      </svg>

      <div style={{
        position: "absolute", left: padLeft, top: atTop ? padTop : undefined, width: TW,
        opacity: op, fontFamily: SANS,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`, transformOrigin: "top left",
      }}>
        <div style={{
          fontWeight: 800, fontSize: txtSize, lineHeight: 1.12, color: KIN.ink,
          opacity: l1 * l1Dim, whiteSpace: "nowrap",
          textShadow: "0 0 3px #000, 0 0 8px #000, 0 0 20px rgba(0,0,0,0.95)",
          transform: `translateY(${interpolate(l1, [0, 1], [14, 0], clamp)}px)`,
        }}>{linhaAvulso}</div>

        <div style={{
          marginTop: 14, fontWeight: 800, fontSize: txtSize, lineHeight: 1.12, color: "#fff",
          opacity: l2, whiteSpace: "nowrap",
          textShadow: "0 0 3px #000, 0 0 8px #000, 0 0 20px rgba(0,0,0,0.95)",
          transform: `translateY(${interpolate(l2, [0, 1], [16, 0], clamp)}px)`,
        }}>{linhaRecorrente}</div>

        <div style={{
          marginTop: 22, display: "inline-block",
          fontWeight: 800, fontSize: 96, lineHeight: 1, letterSpacing: 2, color: KIN.green,
          opacity: interpolate(selo, [0, 0.28], [0, 1], clamp),
          transform: `scale(${interpolate(selo, [0, 0.5, 1], [1.7, 0.94, 1], clamp)}) rotate(${interpolate(selo, [0, 1], [-7, -2.2], clamp)}deg)`,
          transformOrigin: "left center",
          textShadow: "0 0 4px #000, 0 0 16px rgba(0,0,0,0.95), 0 0 46px rgba(59,208,122,0.5)",
        }}>{carimbo}</div>
      </div>

      <div style={{ position: "absolute", left: degX(iCruza) + SW / 2, top: TOPO }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.green, KIN.gold]}
          spread={140} count={12} />
      </div>
      <Flash opacity={flash * 0.72} color={KIN.green}
        at={`${((degX(iCruza) + SW / 2) / 1920) * 100}% ${(TOPO / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const avulsoMrrDefaults: Props = {
  durF: 66,
  impactFrame: 30,
  linhaAvulso: "1 venda: R$ 3 mil, uma vez",
  linhaRecorrente: "20 clientes × R$ 500: todo mês",
  carimbo: "MRR",
  meses: ["MÊS 1", "MÊS 2", "MÊS 3", "MÊS 4", "MÊS 5"],
  transparent: true,
  anchor: "top",
  padTop: 60,
  padLeft: 1000,
  scrim: 0.85,
  scrimDesenho: 0.5,
  escala: 1,
};
