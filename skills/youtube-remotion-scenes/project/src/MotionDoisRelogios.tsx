import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const doisRelogiosSchema = z.object({

  modo: z.enum(["abre", "paga"]),

  valorA: z.number(),

  valorB: z.number(),

  rotuloA: z.string(),

  rotuloB: z.string(),

  unidade: z.string(),

  textoA: z.string(),

  textoB: z.string(),

  passo: z.number(),

  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),

  scrim: z.number(),
  escala: z.number(),

  lado: z.enum(["centro", "direita"]),
});
type Props = z.infer<typeof doisRelogiosSchema>;

const VW = 1720;
const VH = 900;

const CY = 400;
const R = 300;
const C = 2 * Math.PI * R;

const NUM = 168;
const UNI = 54;
const ROT = 68;
const LEG_NUM = 56;
const LEG_ROT = 40;

const LAB_W = 2 * (R + 70);

const LAB_FIT = 980;

const MORTO = "#5A6478";
const MORTO_TXT = "#9AA3B4";
const TRACK = KIN.grid;
const HALO = "0 0 2px #000, 0 0 8px #000, 0 6px 20px rgba(0,0,0,0.95)";

const ponto = (cx: number, u: number) => {
  const th = u * Math.PI * 2;
  return { x: cx + R * Math.sin(th), y: CY - R * Math.cos(th) };
};

const Arco: React.FC<{
  cx: number; u0: number; len: number; cor: string; w: number; glow: number; op?: number;
}> = ({ cx, u0, len, cor, w, glow, op = 1 }) => {
  if (len <= 0.0015) return null;
  const L = len * C;
  return (
    <g transform={`rotate(-90 ${cx} ${CY})`} opacity={op}>
      {glow > 0 && (
        <circle
          cx={cx} cy={CY} r={R} fill="none" stroke={cor} strokeWidth={w * 2.6}
          strokeDasharray={`${L} ${C}`} strokeDashoffset={-u0 * C}
          opacity={glow}
        />
      )}
      <circle
        cx={cx} cy={CY} r={R} fill="none" stroke={cor} strokeWidth={w}
        strokeDasharray={`${L} ${C}`} strokeDashoffset={-u0 * C}
      />
    </g>
  );
};

export const MotionDoisRelogios: React.FC<Props> = ({
  modo, valorA, valorB, rotuloA, rotuloB, unidade, textoA, textoB, passo,
  impactFrame, durF, transparent, anchor, scrim, escala, lado,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const paga = modo === "paga";
  const atTop = anchor === "top";

  const S = Math.max(escala, PISO / (paga ? LEG_ROT : ROT));

  const total = Math.max(0.001, valorA + valorB);
  const uA = valorA / total;
  const nMarcas = Math.max(2, Math.min(24, Math.round(total / Math.max(0.001, passo))));

  const CX = paga ? 640 : 860;

  const anelIn = interpolate(frame, [1, 9], [0, 1], clamp);

  const varreDur = paga ? Math.max(6, Math.round(44 * (valorB / Math.max(0.001, valorA)))) : 44;
  const varreStart = impactFrame - varreDur;

  const t = interpolate(frame, [varreStart, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const tPrev = interpolate(frame - 1, [varreStart, impactFrame], [0, 1], { ...clamp, easing: SUCK });

  const uAtivo = (paga ? valorB : valorA) / total;
  const u0Ativo = paga ? uA : 0;
  const lenAtivo = uAtivo * t;
  const corAtivo = paga ? KIN.green : KIN.gold;

  const memIn = interpolate(frame, [3, 14], [0, 1], { ...clamp, easing: OUT });

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.2,
    pulse: 0.05,
  });

  const vazioStart = paga ? 4 : impactFrame + 3;
  const vazioBase = interpolate(frame, [vazioStart, vazioStart + 8], [0, 1], clamp);
  const vazioResta = paga ? interpolate(t, [0, 1], [1, 0], clamp) : 1;
  const respira = 0.78 + 0.20 * Math.sin((frame - vazioStart) * 0.15);
  const vazioOp = vazioBase * vazioResta * respira;
  const uVazio0 = paga ? uA + uAtivo * t : uA;
  const uVazioLen = paga ? Math.max(0, uAtivo * (1 - t)) : 1 - uA;

  const vel = Math.max(0, t - tPrev);
  const alivia = interpolate(frame, [impactFrame - 4, impactFrame], [1, 0.18], clamp);
  const blur = Math.min(9, vel * uAtivo * C * 0.16) * alivia;
  const rastro = Math.min(uAtivo * lenAtivo > 0 ? 0.085 : 0, Math.max(0, vel * uAtivo * 5.5));
  const uPonta = u0Ativo + lenAtivo;
  const pt = ponto(CX, uPonta);
  const viva = frame >= varreStart && frame < impactFrame + 2 && t > 0.002;

  const batenteP = spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } });
  const batenteSc = interpolate(batenteP, [0, 0.55, 1], [1.9, 0.94, 1], clamp);
  const batenteOp = interpolate(frame - impactFrame, [0, 4], [0, 1], clamp);

  const ondaT = interpolate(frame - impactFrame, [0, 18], [0, 1], { ...clamp, easing: OUT });
  const ondaOp = paga ? interpolate(frame - impactFrame, [0, 3, 18], [0, 0.95, 0], clamp) : 0;

  const bat = paga ? 1 + 0.02 * Math.sin(Math.max(0, frame - impactFrame - 14) * 0.19) : 1;

  const valorAtivo = paga ? valorB : valorA;
  const textoAtivo = paga ? textoB : textoA;
  const contado = Math.round(valorAtivo * t);
  const numeroPronto = textoAtivo.trim().length > 0;
  const numeroSc = 1 + pulse * (numeroPronto ? 1.2 : 1);

  const numeroOp = interpolate(frame, [6, 14], [0, 1], clamp);

  const numeroTxt = numeroPronto && frame >= impactFrame ? textoAtivo : String(contado);

  const numFs = fit(numeroTxt.length, 2 * (R - 34) * 0.8, PISO / S, NUM, 0.62);

  const rotAt = paga ? varreStart - 8 : 14;
  const rotIn = spring({ frame: frame - rotAt, fps, config: { damping: 14, mass: 0.5, stiffness: 210 } });
  const legIn = spring({ frame: frame - 18, fps, config: { damping: 14, mass: 0.6, stiffness: 190 } });

  const op = interpolate(frame, [1, 8, durF - 4, durF - 1], [0, 1, 1, 0], clamp);

  const pm = ponto(CX, uA / 2);
  const hasteX0 = CX + (R + 6) * Math.sin((uA / 2) * Math.PI * 2);
  const hasteY0 = CY - (R + 6) * Math.cos((uA / 2) * Math.PI * 2);
  const hasteX1 = CX + (R + 54) * Math.sin((uA / 2) * Math.PI * 2);
  const hasteY1 = CY - (R + 54) * Math.cos((uA / 2) * Math.PI * 2);
  const LEG_X = 952;
  const legT = interpolate(legIn, [0, 1], [0, 1], clamp);

  const legRotFs = Math.max(PISO / S, Math.min(LEG_ROT, (VW - LEG_X - 30) / Math.max(1, rotuloA.length * 0.58)));
  const rotAtivo = paga ? rotuloB : rotuloA;
  const rotFs = Math.max(PISO / S, Math.min(ROT, LAB_FIT / Math.max(1, rotAtivo.length * 0.6)));

  const marcas = Array.from({ length: nMarcas }, (_, k) => k / nMarcas);

  const X_MAX = paga ? VW - 26 : CX + R + 40;

  const palcoX = lado === "direita" ? 1880 - X_MAX * S : (1920 - VW * S) / 2;
  const palcoY = atTop ? 40 : (1080 - VH * S) / 2;
  const emQuadro = (x: number, y: number) => ({
    px: ((palcoX + x * S) * 100) / 1920,
    py: ((palcoY + y * S) * 100) / 1080,
  });
  const anel = emQuadro(CX, CY);
  const anelCXpct = anel.px;
  const anelCYpct = anel.py;
  const alvo = ponto(CX, paga ? 1 : uA);
  const alvoQ = emQuadro(alvo.x, alvo.y);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
      }}
    >
      {!transparent && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(${(R + 190) * S * 100 / 1920 * 1.6}% ${
              (R + 190) * S * 100 / 1080 * 1.6
            }% at ${anelCXpct}% ${anelCYpct}%, ${paga ? KIN.green : KIN.gold}14, transparent 70%)`,
          }}
        />
      )}
      {scrim > 0 && (
        <Scrim
          cx={anelCXpct}
          cy={anelCYpct}
          rx={((R + 70) * S * 100) / 1920 / 0.38}
          ry={((R + 70) * S * 100) / 1080 / 0.38}
          intensity={scrim}
        />
      )}

      <div
        style={{
          position: "absolute",
          left: palcoX,
          top: palcoY,
          width: VW * S,
          height: VH * S,
          opacity: op * anelIn,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse * 0.35})`,
        }}
      >
        <svg width={VW * S} height={VH * S} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <g transform={`translate(${CX} ${CY}) scale(${bat}) translate(${-CX} ${-CY})`}>
            <circle cx={CX} cy={CY} r={R} fill="none" stroke={TRACK} strokeWidth={22} opacity={0.55} />

            {marcas.map((u, k) => {
              const a = u * Math.PI * 2;
              const mIn = interpolate(frame, [3 + k * 3, 10 + k * 3], [0, 1], clamp);
              const r0 = R + 16, r1 = R + 30;
              return (
                <line
                  key={k}
                  x1={CX + r0 * Math.sin(a)} y1={CY - r0 * Math.cos(a)}
                  x2={CX + r1 * Math.sin(a)} y2={CY - r1 * Math.cos(a)}
                  stroke="#63728A" strokeWidth={5} opacity={mIn * 0.95} strokeLinecap="round"
                />
              );
            })}

            {paga ? (
              <Arco cx={CX} u0={0} len={uA * memIn} cor={MORTO} w={22} glow={0.14} />
            ) : (
              <Arco cx={CX} u0={0} len={lenAtivo} cor={KIN.gold} w={26} glow={0.18} />
            )}

            {paga && <Arco cx={CX} u0={uA} len={lenAtivo} cor={KIN.green} w={26} glow={0.20} />}

            {uVazioLen > 0.002 && vazioOp > 0.02 && (
              <g transform={`rotate(-90 ${CX} ${CY})`} opacity={Math.min(1, vazioOp)}>
                <mask id="rl-vazio">
                  <circle
                    cx={CX} cy={CY} r={R} fill="none" stroke="#fff" strokeWidth={40}
                    strokeDasharray={`${uVazioLen * C} ${C}`} strokeDashoffset={-uVazio0 * C}
                  />
                </mask>
                <g mask="url(#rl-vazio)">
                  <circle
                    cx={CX} cy={CY} r={R} fill="none" stroke={KIN.gold} strokeWidth={9}
                    strokeDasharray="15 21" opacity={0.95}
                  />
                  <circle
                    cx={CX} cy={CY} r={R} fill="none" stroke={KIN.gold} strokeWidth={26}
                    strokeDasharray="15 21" opacity={0.12}
                  />
                </g>
              </g>
            )}

            {ondaOp > 0.02 && (
              <g transform={`rotate(-90 ${CX} ${CY})`} opacity={ondaOp}>
                <circle
                  cx={CX} cy={CY} r={R} fill="none" stroke="#EAFFF2" strokeWidth={30}
                  strokeDasharray={`${C * 0.1} ${C}`} strokeDashoffset={-ondaT * C}
                  opacity={0.5}
                />
                <circle
                  cx={CX} cy={CY} r={R} fill="none" stroke="#fff" strokeWidth={11}
                  strokeDasharray={`${C * 0.07} ${C}`} strokeDashoffset={-ondaT * C}
                />
              </g>
            )}

            {(() => {
              const a = uA * Math.PI * 2;
              const r0 = R - 26, r1 = R + 40;
              const opB = paga ? memIn : batenteOp;
              const sc = paga ? 1 : batenteSc;
              const cor = paga ? MORTO_TXT : KIN.gold;
              if (opB <= 0.02) return null;
              const mx = CX + ((r0 + r1) / 2) * Math.sin(a);
              const my = CY - ((r0 + r1) / 2) * Math.cos(a);
              return (
                <g transform={`translate(${mx} ${my}) scale(${sc}) translate(${-mx} ${-my})`} opacity={opB}>
                  <line
                    x1={CX + r0 * Math.sin(a)} y1={CY - r0 * Math.cos(a)}
                    x2={CX + r1 * Math.sin(a)} y2={CY - r1 * Math.cos(a)}
                    stroke={cor} strokeWidth={20} opacity={0.16} strokeLinecap="round"
                  />
                  <line
                    x1={CX + r0 * Math.sin(a)} y1={CY - r0 * Math.cos(a)}
                    x2={CX + r1 * Math.sin(a)} y2={CY - r1 * Math.cos(a)}
                    stroke={cor} strokeWidth={7} strokeLinecap="round"
                  />
                </g>
              );
            })()}

            {viva && (
              <>
                {rastro > 0.002 && (
                  <g transform={`rotate(-90 ${CX} ${CY})`}>
                    <circle
                      cx={CX} cy={CY} r={R} fill="none" stroke={corAtivo} strokeWidth={30}
                      strokeDasharray={`${rastro * C} ${C}`}
                      strokeDashoffset={-Math.max(u0Ativo, uPonta - rastro) * C}
                      opacity={0.28}
                    />
                  </g>
                )}
                <g style={{ filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
                  <circle cx={pt.x} cy={pt.y} r={30} fill={corAtivo} opacity={0.18} />
                  <circle cx={pt.x} cy={pt.y} r={16} fill={corAtivo} opacity={0.45} />
                  <circle cx={pt.x} cy={pt.y} r={8} fill="#fff" />
                </g>
              </>
            )}

            {paga && legT > 0.02 && (
              <g opacity={legT}>
                <line x1={hasteX0} y1={hasteY0} x2={hasteX1} y2={hasteY1} stroke={MORTO_TXT} strokeWidth={3} opacity={0.8} />
                <line
                  x1={hasteX1} y1={hasteY1}
                  x2={hasteX1 + (LEG_X - 16 - hasteX1) * legT} y2={hasteY1}
                  stroke={MORTO_TXT} strokeWidth={3} opacity={0.8}
                />
                <circle cx={pm.x} cy={pm.y} r={7} fill={MORTO_TXT} />
              </g>
            )}
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: CX * S, top: CY * S,
            transform: `translate(-50%, -50%) scale(${numeroSc})`,
            opacity: numeroOp,
            display: "flex", flexDirection: "column", alignItems: "center",
            fontFamily: SANS, textAlign: "center", whiteSpace: "nowrap",
          }}
        >
          <div style={{
            fontWeight: 800, fontSize: numFs * S, lineHeight: 0.94,
            color: paga ? KIN.green : KIN.gold,
            textShadow: `${HALO}, 0 0 34px ${paga ? KIN.green : KIN.gold}66`,
            letterSpacing: -2 * S,
          }}>{numeroTxt}</div>
          <div style={{
            fontWeight: 600, fontSize: UNI * S, lineHeight: 1.1, marginTop: 6 * S,
            color: "#D9DEE8", letterSpacing: 6 * S, textShadow: HALO,
          }}>{unidade}</div>
        </div>

        <div
          style={{
            position: "absolute",
            left: CX * S, top: (CY + R + 78) * S,
            transform: `translate(-50%, ${interpolate(rotIn, [0, 1], [22, 0], clamp) * S}px)`,
            opacity: interpolate(rotIn, [0, 0.4], [0, 1], clamp),
            width: LAB_W * S, textAlign: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: rotFs * S, lineHeight: 1.16,
            color: paga ? "#EAF6EE" : "#F2ECDF",
            letterSpacing: 2 * S, textShadow: HALO,
          }}
        >{rotAtivo}</div>

        {paga && (
          <div
            style={{
              position: "absolute",
              left: LEG_X * S, top: hasteY1 * S,
              transform: `translate(${interpolate(legIn, [0, 1], [-26, 0], clamp) * S}px, -50%)`,
              opacity: interpolate(legIn, [0, 0.4], [0, 1], clamp),
              width: (VW - LEG_X - 26) * S,
              fontFamily: SANS, textShadow: HALO,
            }}
          >
            <div style={{
              fontWeight: 800, fontSize: LEG_NUM * S, lineHeight: 1.02, color: MORTO_TXT,
              letterSpacing: 1 * S,
            }}>
              {(textoA.trim().length > 0 ? textoA : String(valorA)) + " " + unidade}
            </div>
            <div style={{
              fontWeight: 600, fontSize: legRotFs * S, lineHeight: 1.18, marginTop: 8 * S,
              color: MORTO_TXT, opacity: 0.92, letterSpacing: 1.6 * S,
            }}>{rotuloA}</div>
          </div>
        )}

        <div style={{ position: "absolute", left: alvo.x * S, top: alvo.y * S }}>
          <Ricochet
            frame={frame} fps={fps} impactFrame={impactFrame}
            colors={paga ? [KIN.green, "#fff"] : [KIN.gold, "#FFE6AF"]}
            count={paga ? 14 : 10}
            spread={(paga ? 190 : 130) * S}
          />
        </div>
      </div>

      <Flash
        opacity={flash * (paga ? 0.34 : 0.26)}
        color={paga ? KIN.green : KIN.gold}
        at={`${alvoQ.px}% ${alvoQ.py}%`}
      />
    </AbsoluteFill>
  );
};

export const doisRelogiosDefaults: Props = {
  modo: "abre",
  valorA: 30,
  valorB: 10,
  rotuloA: "SÓ PARA LISTAR O PROBLEMA",
  rotuloB: "PARA RESOLVER",
  unidade: "MIN",
  textoA: "",
  textoB: "",
  passo: 5,
  impactFrame: 56,
  durF: 110,
  transparent: false,
  anchor: "center",
  scrim: 0,
  escala: 1,
  lado: "centro",
};
