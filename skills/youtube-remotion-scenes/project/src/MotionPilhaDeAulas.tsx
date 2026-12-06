import React from "react";
import {
  AbsoluteFill,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, KIN, OUT, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Rolo } from "./MotionMedidor";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const HALO = "0 0 2px #000, 0 3px 18px rgba(0,0,0,0.95)";

const Placa: React.FC<{
  w: number;
  h: number;
  corPlaca: string;
  corAresta: string;
  corPlay: string;
  corBarra: string;

  progresso: number;
}> = ({ w, h, corPlaca, corAresta, corPlay, corBarra, progresso }) => {
  const r = Math.round(h * 0.09);
  const play = Math.round(h * 0.3);
  const barH = Math.max(5, Math.round(h * 0.062));
  const barIn = Math.round(w * 0.055);
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: r,
        background: corPlaca,
        border: `${Math.max(2, Math.round(h * 0.022))}px solid ${corAresta}`,
        boxShadow: `0 0 ${Math.round(h * 0.28)}px rgba(7,9,14,0.85), inset 0 0 ${Math.round(h * 0.5)}px rgba(88,99,119,0.10)`,
      }}
    >
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <polygon
          points={`${w / 2 - play * 0.42},${h / 2 - play * 0.55} ${w / 2 + play * 0.58},${h / 2} ${w / 2 - play * 0.42},${h / 2 + play * 0.55}`}
          fill={corPlay}
          opacity={0.9}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: barIn,
          right: barIn,
          bottom: Math.round(h * 0.1),
          height: barH,
          borderRadius: barH / 2,
          background: "rgba(88,99,119,0.30)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${Math.max(0, progresso) * 100}%`,
            height: "100%",
            background: corBarra,
            boxShadow: `0 0 ${barH * 2}px ${corBarra}`,
          }}
        />
      </div>
    </div>
  );
};

export const pilhaSchema = z.object({

  estado: z.enum(["empilha", "parede", "colapsa"]),

  cards: z.number(),
  rows: z.number(),
  cols: z.number(),

  veredito: z.string(),

  zeroTexto: z.string(),

  beat2: z.number(),

  progresso: z.number(),
  corPlaca: z.string(),
  corAresta: z.string(),
  corPlay: z.string(),
  corBarra: z.string(),
  corVeredito: z.string(),
  corLinha: z.string(),
  corDigito: z.string(),
  corDigitoMorto: z.string(),

  medidorOp: z.number(),

  esqL: z.number(),
  esqT: z.number(),

  medL: z.number(),
  medT: z.number(),
  scrimIntensity: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof pilhaSchema>;

export const MotionPilhaDeAulas: React.FC<Props> = ({
  estado, cards, rows, cols, veredito, zeroTexto, beat2, progresso,
  corPlaca, corAresta, corPlay, corBarra, corVeredito, corLinha, corDigito, corDigitoMorto,
  medidorOp, esqL, esqT, medL, medT, scrimIntensity, impactFrame, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ehEmpilha = estado === "empilha";
  const ehParede = estado === "parede";
  const ehColapsa = estado === "colapsa";
  const atTop = transparent && anchor === "top";

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: ehParede ? 3.2 : ehColapsa ? 2.6 : 0,
    flashDur: 6,
    pulse: 0,
  });

  const op = interpolate(frame, [1, 7, durF - 5, durF - 1], [0, 1, 1, 0], clamp);

  const PW = 460;
  const PH = 116;
  const passoY = PH + 24;
  const passoX = 26;
  const pousoDe = (i: number) => (i === 0 ? impactFrame : beat2 + (i - 1) * 12);

  const GW = 430;
  const GH = 116;
  const GX = 14;
  const GY = 12;
  const total = Math.max(1, rows * cols);
  const gridW = cols * GW + (cols - 1) * GX;
  const gridH = rows * GH + (rows - 1) * GY;
  const gridL = (1920 - gridW) / 2;
  const gridT = ehColapsa ? (1080 - gridH) / 2 : 70;

  const dW = 100;
  const dH = 152;
  const dGap = 10;
  const roloW = dW * 3 + dGap * 2;
  const fsZero = 300;
  const zeroW = Math.round(fsZero * 0.6);
  const linhaW = 140;
  const tabW = roloW + 24 + linhaW + 24 + zeroW;
  const tabL = (1920 - tabW) / 2;
  const roloL = tabL;
  const linhaX0 = tabL + roloW + 24;
  const linhaX1 = linhaX0 + linhaW;
  const zeroCx = linhaX1 + 24 + zeroW / 2;
  const alvoY = 540;

  const sugaIni = impactFrame;
  const sugaDur = 7;
  const cRow = (rows - 1) / 2;
  const cCol = (cols - 1) / 2;

  const desce = interpolate(frame, [impactFrame + 6, impactFrame + 13], [0, 1], { ...clamp, easing: OUT });
  const roloScale = ehColapsa ? interpolate(desce, [0, 1], [0.52, 1]) : 1;
  const roloX = ehColapsa ? interpolate(desce, [0, 1], [medL, roloL]) : 0;
  const roloY = ehColapsa ? interpolate(desce, [0, 1], [medT, alvoY - dH / 2]) : 0;
  const corRoloVivo = ehColapsa
    ? interpolateColors(
        Math.max(impactFrame + 7, Math.min(impactFrame + 15, frame)),
        [impactFrame + 7, impactFrame + 15],
        [corDigito, corDigitoMorto],
      )
    : corDigito;

  const zeroIn = spring({
    frame: frame - (impactFrame + 6),
    fps,
    config: { damping: 12, mass: 0.5, stiffness: 200 },
  });
  const zeroScale = interpolate(zeroIn, [0, 0.6, 1], [0.72, 1.08, 1], clamp);
  const zeroOp = ehColapsa ? interpolate(frame, [impactFrame + 5, impactFrame + 9], [0, 1], clamp) : 0;
  const linhaP = ehColapsa
    ? interpolate(frame, [impactFrame + 6, impactFrame + 12], [0, 1], { ...clamp, easing: OUT })
    : 0;

  const linhaVer = interpolate(frame, [beat2 - 6, beat2], [0, 1], { ...clamp, easing: OUT });
  const verIn = spring({ frame: frame - beat2, fps, config: { damping: 13, mass: 0.5, stiffness: 200 } });
  const verOp = ehParede && veredito.length > 0 ? interpolate(frame, [beat2 - 3, beat2 + 2], [0, 1], clamp) : 0;
  const fsVer = fit(Math.max(1, veredito.length), 1180, PISO + 24, 104, 0.62);
  const verY = gridT + gridH + 88;

  const passoFrente = ehParede
    ? interpolate(
        spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 210 } }),
        [0, 0.5, 1],
        [1, 1.06, 1.02],
        clamp,
      )
    : 1;

  const grade = Array.from({ length: total }, (_, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const x = gridL + col * (GW + GX);
    const y = gridT + row * (GH + GY);

    if (ehParede) {

      const ordem = (i * 7) % total;
      const nasce = 1 + (ordem / total) * 9;
      const p = spring({ frame: frame - nasce, fps, config: { damping: 15, mass: 0.4, stiffness: 200 } });
      return { x, y, s: interpolate(p, [0, 1], [0.62, 1], clamp), o: interpolate(p, [0, 0.4], [0, 1], clamp) };
    }

    const anel = Math.max(Math.abs(row - cRow) / Math.max(1, cRow), Math.abs(col - cCol) / Math.max(1, cCol));
    const atraso = Math.round((1 - anel) * 1);
    const t = interpolate(frame, [sugaIni + atraso, sugaIni + atraso + sugaDur], [0, 1], {
      ...clamp,
      easing: SUCK,
    });
    const cx = x + GW / 2;
    const cy = y + GH / 2;
    return {
      x: x + (zeroCx - cx) * t,
      y: y + (alvoY - cy) * t,

      s: interpolate(t, [0, 0.62, 1], [1, 0.18, 0.06], clamp),
      o: interpolate(t, [0, 0.5, 0.86], [1, 0.72, 0], clamp),
    };
  });

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
      }}
    >
      {!transparent && <Vignette color={corLinha} />}

      {atTop ? (
        <>
          <Scrim
            cx={((esqL + PW / 2 + passoX / 2) / 1920) * 100}
            cy={((esqT + (cards * passoY) / 2) / 1080) * 100}
            rx={25}
            ry={26}
            intensity={scrimIntensity}
          />
          {medidorOp > 0 ? (
            <Scrim cx={((medL + 160) / 1920) * 100} cy={((medT + 60) / 1080) * 100} rx={26} ry={15} intensity={0.5} />
          ) : null}
        </>
      ) : null}

      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          opacity: op,
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        {ehEmpilha
          ? Array.from({ length: Math.max(0, cards) }, (_, i) => {
              const pousa = pousoDe(i);
              const p = interpolate(frame, [pousa - 11, pousa], [0, 1], { ...clamp, easing: SNAP });
              const alvo = esqT + i * passoY;
              const y = interpolate(p, [0, 1], [-PH - 340, alvo]);
              const t = frame - pousa;

              const prog = interpolate(t, [0, 7, 12], [0, progresso, 0], clamp);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: esqL + i * passoX,
                    top: y,
                    opacity: interpolate(frame, [pousa - 11, pousa - 8], [0, 1], clamp),
                  }}
                >
                  <Placa
                    w={PW}
                    h={PH}
                    corPlaca={corPlaca}
                    corAresta={corAresta}
                    corPlay={corPlay}
                    corBarra={corBarra}
                    progresso={prog}
                  />
                </div>
              );
            })
          : null}

        {ehEmpilha
          ? null
          : (
            <div style={{ position: "absolute", inset: 0, transform: `scale(${passoFrente})`, transformOrigin: "50% 50%" }}>
              {grade.map((g, i) =>
                g.o <= 0.01 ? null : (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: g.x,
                      top: g.y,
                      opacity: g.o,
                      transform: `scale(${g.s})`,
                      transformOrigin: "50% 50%",
                    }}
                  >
                    <Placa
                      w={GW}
                      h={GH}
                      corPlaca={corPlaca}
                      corAresta={corAresta}
                      corPlay={corPlay}
                      corBarra={corBarra}
                      progresso={0}
                    />
                  </div>
                ),
              )}
            </div>
          )}

        {ehParede && veredito.length > 0 ? (
          <>
            <svg
              width={1920}
              height={40}
              viewBox={`0 0 1920 40`}
              style={{ position: "absolute", left: 0, top: verY - 48, overflow: "visible" }}
            >
              <line x1={gridL} y1={12} x2={gridL + gridW * linhaVer} y2={12} stroke={corLinha} strokeWidth={16} opacity={0.18} />
              <line x1={gridL} y1={12} x2={gridL + gridW * linhaVer} y2={12} stroke={corLinha} strokeWidth={3} opacity={0.95} />
            </svg>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: verY,
                width: 1920,
                textAlign: "center",
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: fsVer,
                letterSpacing: 7,
                lineHeight: 1.02,
                color: corVeredito,
                textShadow: HALO,
                opacity: verOp,
                transform: `scale(${interpolate(verIn, [0, 0.55, 1], [0.9, 1.06, 1], clamp)})`,
              }}
            >
              {veredito}
            </div>
          </>
        ) : null}

        {medidorOp > 0 || ehColapsa ? (
          <div
            style={{
              position: "absolute",
              left: ehColapsa ? roloX : medL,
              top: ehColapsa ? roloY : medT,
              opacity: ehColapsa ? 1 : medidorOp,
              transform: `scale(${roloScale})`,
              transformOrigin: "0% 50%",
            }}
          >
            <Rolo
              id="pilha-rolo"
              frame={frame}
              cor={corRoloVivo}
              digitW={ehColapsa ? dW : 78}
              digitH={ehColapsa ? dH : 118}
              gap={ehColapsa ? dGap : 8}
              accel={ehEmpilha ? 0.022 : 0}

              pararDe={-1}
              pararAte={-1}
              bezel
              corBezel={corLinha}
            />
          </div>
        ) : null}

        {ehColapsa && zeroTexto.length > 0 ? (
          <>
            <svg
              width={1920}
              height={40}
              viewBox={`0 0 1920 40`}
              style={{ position: "absolute", left: 0, top: alvoY - 20, overflow: "visible" }}
            >
              <line x1={linhaX0} y1={20} x2={linhaX0 + linhaW * linhaP} y2={20} stroke={corLinha} strokeWidth={14} opacity={0.2} />
              <line x1={linhaX0} y1={20} x2={linhaX0 + linhaW * linhaP} y2={20} stroke={corLinha} strokeWidth={4} opacity={0.95} />
            </svg>
            <div
              style={{
                position: "absolute",
                left: zeroCx,
                top: alvoY,
                transform: `translate(-50%, -50%) scale(${zeroScale})`,
                fontFamily: SANS,
                fontWeight: 800,
                fontVariantNumeric: "tabular-nums",
                fontSize: fsZero,
                lineHeight: 1,
                color: corVeredito,
                textShadow: HALO,
                opacity: zeroOp,
              }}
            >
              {zeroTexto}
            </div>
          </>
        ) : null}
      </div>

      {ehParede ? (
        <div style={{ position: "absolute", left: 960, top: gridT + gridH / 2 }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corBarra, corBarra]}
            count={18}
            spread={340}
          />
        </div>
      ) : null}

      {ehEmpilha ? null : (
        <AbsoluteFill
          style={{
            background: `radial-gradient(46% 46% at ${((ehColapsa ? zeroCx : 960) / 1920) * 100}% ${((ehColapsa ? alvoY : gridT + gridH / 2) / 1080) * 100}%, ${corBarra}, transparent 62%)`,
            opacity: flash * 0.6,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const pilhaAulasDefaults: Props = {
  estado: "parede",
  cards: 2,
  rows: 6,
  cols: 3,
  veredito: "0 ENTREGUE",
  zeroTexto: "0",
  beat2: 21,
  progresso: 0.4,
  corPlaca: "#161920",
  corAresta: "#586377",
  corPlay: "#6C7787",
  corBarra: KIN.red,
  corVeredito: KIN.red,
  corLinha: "#586377",
  corDigito: KIN.gold,
  corDigitoMorto: "#7C848E",
  medidorOp: 0,
  esqL: 60,
  esqT: 196,
  medL: 900,
  medT: 40,
  scrimIntensity: 0.86,
  impactFrame: 12,
  durF: 60,
  transparent: false,
  anchor: "center",
};

export const calcPilhaAulas = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 60)),
});
