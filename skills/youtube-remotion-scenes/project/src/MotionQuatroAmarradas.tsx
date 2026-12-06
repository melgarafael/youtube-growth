import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, Ricochet, Scrim, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const quatroAmarradasSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  rotuloA: z.string(),
  textoA: z.string(),
  rotuloB: z.string(),
  textoB: z.string(),
  corDor: z.string(),
  corPosse: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof quatroAmarradasSchema>;

const CX = 400;
const CY = 600;
const BW = 110;
const BH = 95;
const PITCH = 140;
const X0 = 150;
const CHAO = 700;
const GANCHO = 96;
const PUXAO = -44;
const RECUO = -11;
const BLOCO_H = 140;

export const MotionQuatroAmarradas: React.FC<Props> = ({
  durF, impactFrame, rotuloA, textoA, rotuloB, textoB, corDor, corPosse,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.8 : 3.2,
    pulse: 0,
  });

  const nasce = (i: number) =>
    spring({ frame: frame - i * 2, fps, config: { damping: 13, mass: 0.5, stiffness: 240 } });

  const puxao = (f: number) =>
    interpolate(f, [8, impactFrame], [0, PUXAO], { ...clamp, easing: SUCK });

  const recuo = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 170 } }),
    [0, 0.4, 1], [0, RECUO, 0], clamp,
  );

  const rompeu = frame >= impactFrame;

  const caixa = (i: number) => {
    const atraso = i * 4;
    const solta = i === 3 && rompeu;
    const dxBase = solta ? puxao(impactFrame - atraso) : puxao(frame - atraso) + (i < 3 ? recuo : 0);
    const dxAnt = solta
      ? dxBase
      : puxao(frame - 1 - atraso) + (i < 3 ? recuo : 0);
    const v = dxBase - dxAnt;

    const t = solta ? Math.max(0, frame - impactFrame) / 10 : 0;
    const queda = solta ? Math.min(1, t * t) * (BH * 0.55) : 0;
    const giro = solta ? Math.min(1, t) * 24 : v * 0.85;
    return { dx: dxBase, dy: queda, giro, v, op: nasce(i) };
  };
  const cs = [0, 1, 2, 3].map(caixa);

  const bloco = spring({
    frame: frame - impactFrame - 5, fps,
    config: { damping: 14, mass: 0.6, stiffness: 160 },
  });
  const blocoOp = interpolate(bloco, [0, 0.35], [0, 1], clamp);

  const esticao = (fi: number) =>
    interpolate(frame - impactFrame - fi, [0, 2, 6], [0, 1, 0], clamp);
  const tensaoBloco = Math.max(esticao(12), esticao(22));

  const opQuatro = interpolate(frame - impactFrame, [4, 15], [1, 0], clamp);

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const op = interpolate(
    frame, [0, 4, Math.max(10, durF - SAIDA), durF], [0, 1, 1, 0], clamp,
  );

  const opA = frame < impactFrame ? interpolate(frame, [2, 8], [0, 1], clamp) : 0;
  const opB = frame >= impactFrame ? 1 : 0;

  const punchB = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 250 } }),
    [0, 0.45, 1], [1.16, 1.04, 1], clamp,
  );
  const subB = interpolate(frame - impactFrame, [0, 8], [10, 0], { ...clamp, easing: OUT });

  const LARG = Math.max(320, 1920 - padLeft - 90);
  const corpoA = fit(textoA.length, LARG, 34, 62, 0.58);
  const corpoB = fit(textoB.length, LARG, 40, 104, 0.58);

  const halo = "0 0 4px #000, 0 0 9px #000, 0 0 18px rgba(0,0,0,0.98), 0 10px 26px rgba(0,0,0,0.95)";

  const faseA = frame < impactFrame;
  const rotAtivo = faseA ? rotuloA : rotuloB;
  const txtAtivo = faseA ? textoA : textoB;
  const corpoAtivo = faseA ? corpoA : corpoB;
  const inkW = Math.min(LARG, Math.max(rotAtivo.length * 0.58 * 34, txtAtivo.length * 0.58 * corpoAtivo));
  const inkH = 34 * 1.1 + 10 + corpoAtivo * 1.06;

  const topo = padTop;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {scrim > 0 && (
        <Scrim cx={(CX / 1920) * 100} cy={(CY / 1080) * 100} rx={20} ry={26} intensity={scrim * 0.72} />
      )}
      {scrim > 0 && (
        <Scrim
          cx={((padLeft + inkW / 2) / 1920) * 100}
          cy={((topo + inkH / 2) / 1080) * 100}
          rx={Math.min(26, (inkW / 1920) * 100 * 1.3)}
          ry={Math.min(22, (inkH / 1080) * 100 * 1.7)}
          intensity={scrim}
        />
      )}

      <svg
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <g transform={`translate(${shakeX} ${shakeY}) translate(${CX} ${CY}) scale(${escala}) translate(${-CX} ${-CY})`}>
          <line
            x1={100} y1={CHAO + 4} x2={690} y2={CHAO + 4}
            stroke={KIN.grid} strokeWidth={3} opacity={0.75}
          />

          <g opacity={opQuatro}>
            <line
              x1={GANCHO + 10} y1={CHAO - BH / 2} x2={X0 + cs[0].dx} y2={CHAO - BH / 2}
              stroke={corDor} strokeWidth={6} opacity={0.9}
            />
            <polygon
              points={`${GANCHO},${CHAO - BH / 2} ${GANCHO + 36},${CHAO - BH / 2 - 16} ${GANCHO + 36},${CHAO - BH / 2 + 16}`}
              fill={corDor}
            />
          </g>

          {[0, 1, 2].map((i) => {
            const ax = X0 + i * PITCH + BW + cs[i].dx;
            const bx = X0 + (i + 1) * PITCH + cs[i + 1].dx;
            const ay = CHAO - BH / 2;
            const by = CHAO - BH / 2 + (i === 2 ? cs[3].dy : 0);
            if (i === 2 && rompeu) {
              const chic = interpolate(frame - impactFrame, [0, 9], [0, 1], { ...clamp, easing: OUT });
              const opc = interpolate(frame - impactFrame, [0, 22], [1, 0.25], clamp);
              return (
                <g key={i} opacity={opQuatro * opc}>
                  <path
                    d={`M ${ax} ${ay} q ${16 + chic * 14} ${chic * 30} ${26 + chic * 22} ${chic * 62}`}
                    stroke={corDor} strokeWidth={5} fill="none" strokeLinecap="round"
                  />
                  <path
                    d={`M ${bx} ${by} q ${-16 - chic * 14} ${chic * 26} ${-26 - chic * 20} ${chic * 54}`}
                    stroke={corDor} strokeWidth={5} fill="none" strokeLinecap="round"
                  />
                </g>
              );
            }

            const esticado = (bx - ax) / (PITCH - BW);
            return (
              <line
                key={i} x1={ax} y1={ay} x2={bx} y2={by}
                stroke={corDor} strokeWidth={Math.max(2.2, 6 - esticado * 2.4)}
                opacity={opQuatro * 0.95} strokeLinecap="round"
              />
            );
          })}

          {opQuatro > 0.02 && cs.map((c, i) => {
            const x = X0 + i * PITCH + c.dx;
            const y = CHAO - BH + c.dy;
            return (
              <g
                key={i}
                opacity={c.op * opQuatro}
                transform={`translate(${x + BW / 2} ${y + BH / 2}) rotate(${c.giro}) scale(${interpolate(c.op, [0, 1], [0.7, 1], clamp)}) translate(${-BW / 2} ${-BH / 2})`}
                style={{ filter: `blur(${Math.min(4, Math.abs(c.v) * 0.9)}px)` }}
              >
                <rect width={BW} height={BH} fill={corDor} opacity={0.1} />
                <rect
                  width={BW} height={BH} fill="none"
                  stroke={corDor} strokeWidth={5.5} strokeLinejoin="round"
                />
                <line x1={0} y1={BH * 0.34} x2={BW} y2={BH * 0.34} stroke={corDor} strokeWidth={2.4} opacity={0.55} />
                <line x1={BW * 0.5} y1={BH * 0.34} x2={BW * 0.5} y2={BH} stroke={corDor} strokeWidth={2.4} opacity={0.4} />
              </g>
            );
          })}

          <g opacity={blocoOp} transform={`translate(${CX} ${CHAO - BLOCO_H / 2}) scale(${interpolate(bloco, [0, 1], [0.86, 1], clamp)}) translate(${-CX} ${-(CHAO - BLOCO_H / 2)})`}>
            <line
              x1={GANCHO + 10} y1={CHAO - BLOCO_H / 2} x2={X0 - 8} y2={CHAO - BLOCO_H / 2 + tensaoBloco * 3}
              stroke={corPosse} strokeWidth={6} opacity={0.9}
            />
            <polygon
              points={`${GANCHO},${CHAO - BLOCO_H / 2} ${GANCHO + 36},${CHAO - BLOCO_H / 2 - 16} ${GANCHO + 36},${CHAO - BLOCO_H / 2 + 16}`}
              fill={corPosse}
            />
            <rect x={X0 - 8} y={CHAO - BLOCO_H} width={PITCH * 3 + BW + 16} height={BLOCO_H} fill={corPosse} opacity={0.17} />
            <rect
              x={X0 - 8} y={CHAO - BLOCO_H} width={PITCH * 3 + BW + 16} height={BLOCO_H}
              fill="none" stroke={corPosse} strokeWidth={7} strokeLinejoin="round"
            />
            {[0.2, 0.4, 0.6, 0.8].map((k) => (
              <line
                key={k}
                x1={X0 + 16} y1={CHAO - BLOCO_H + BLOCO_H * k}
                x2={X0 - 8 + PITCH * 3 + BW - 8} y2={CHAO - BLOCO_H + BLOCO_H * k}
                stroke={corPosse} strokeWidth={3} opacity={0.34}
              />
            ))}
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: `${((X0 + 3 * PITCH - 20) / 1920) * 100}%`, top: `${((CHAO - BH / 2) / 1080) * 100}%` }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corDor, "#fff"]} spread={90} count={9} />
      </div>

      <div
        style={{
          position: "absolute", left: padLeft, top: topo, width: LARG,
          fontFamily: SANS, textShadow: halo,
        }}
      >
        <div style={{ position: "absolute", top: 0, left: 0, opacity: opA }}>
          <div style={{ fontWeight: 800, fontSize: 34, letterSpacing: 1.5, color: corDor, textTransform: "uppercase" }}>
            {rotuloA}
          </div>
          <div style={{ fontWeight: 800, fontSize: corpoA, lineHeight: 1.06, color: "#fff", marginTop: 10 }}>
            {textoA}
          </div>
        </div>
        <div style={{ position: "absolute", top: 0, left: 0, opacity: opB, transform: `translateY(${subB}px) scale(${punchB})`, transformOrigin: "left top" }}>
          <div style={{ fontWeight: 800, fontSize: 34, letterSpacing: 1.5, color: corPosse, textTransform: "uppercase" }}>
            {rotuloB}
          </div>
          <div style={{ fontWeight: 800, fontSize: corpoB, lineHeight: 1.02, color: corPosse, marginTop: 6 }}>
            {textoB}
          </div>
        </div>
      </div>

      <Flash opacity={flash * 0.75} color={corDor} at="21% 56%" />
    </AbsoluteFill>
  );
};

export const quatroAmarradasDefaults: Props = {
  durF: 72,
  impactFrame: 46,
  rotuloA: "sem isto:",
  textoA: "4 ferramentas amarradas",
  rotuloB: "aqui:",
  textoB: "1 só",
  corDor: KIN.red,
  corPosse: KIN.gold,
  transparent: true,
  anchor: "top",
  padTop: 60,
  padLeft: 1000,
  scrim: 0.85,
  escala: 1,
};
