import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, PISO, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const ladoDaMesaSchema = z.object({

  caem: z.string(),

  fica: z.string(),
  corCaem: z.string(),
  corLinha: z.string(),
  corAresta: z.string(),
  corFica: z.string(),
  corSelo: z.string(),

  boxL: z.number(),
  boxT: z.number(),
  boxW: z.number(),
  boxH: z.number(),
  scrimIntensity: z.number(),
  scrimSpread: z.number(),

  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
});
export type Props = z.infer<typeof ladoDaMesaSchema>;

const PALCO_W = 460, PALCO_H = 410;

export const MotionLadoDaMesa: React.FC<Props> = ({
  caem, fica, corCaem, corLinha, corAresta, corFica, corSelo,
  boxL, boxT, boxW, boxH, scrimIntensity, scrimSpread, impactFrame, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.9 : 3.2, pulse: 0.13,
  });

  const op = interpolate(frame, [1, 6, durF - 6, durF - 1], [0, 1, 1, 0], clamp);

  const S = Math.min(boxW / PALCO_W, boxH / PALCO_H);
  const X = (v: number) => v * S;

  const BARRA_X = 30, BARRA_TOPO = 3, PIVO_Y = 405;
  const PL_X = 44, PL_W = 388, PL_H = 92;
  const PL_Y = [46, 156];
  const BL_Y = 218, BL_H = 181;

  const K = Math.max(12, impactFrame);
  const entra = (i: number) => spring({
    frame: frame - i * 4, fps, config: { damping: 15, mass: 0.4, stiffness: 300 },
  });
  const queda = K + 5;
  const gira = spring({ frame: frame - K, fps, config: { damping: 12, mass: 0.6, stiffness: 170 } });
  const ang = interpolate(gira, [0, 1], [0, 90], clamp);

  const poe = spring({ frame: frame - K - 12, fps, config: { damping: 12, mass: 0.55, stiffness: 210 } });
  const opBloco = interpolate(frame - K - 12, [0, 4], [0, 1], clamp);
  const aresta = interpolate(frame - K - 16, [0, 6], [0, 1], clamp);
  const selo = spring({ frame: frame - K - 19, fps, config: { damping: 11, mass: 0.5, stiffness: 230 } });
  const opSelo = interpolate(frame - K - 19, [0, 4], [0, 1], clamp);

  const pisca = frame < K ? 0.87 + 0.13 * Math.sin(frame * 0.9) : 1;

  const tq = Math.max(0, frame - queda);
  const cai = { dy: 7 * tq * tq, dx: -1.1 * tq * tq, rot: 2.2 * tq };
  const opCai = interpolate(frame - queda, [2, 10], [1, 0], clamp);
  const tomba = interpolate(frame - K, [0, 5], [0, 9], clamp);

  const conteudo = Math.max(opCai, opBloco, 0.25);

  const minFs = Math.ceil(PISO / S);
  const listaCaem = caem.split("|");
  const linhasFica = fica.split("|");
  const fsCaem = fit(Math.max(...listaCaem.map((s2) => s2.length)), (PL_W - 44) * S, minFs, 62, 0.64);
  const fsFica = fit(Math.max(...linhasFica.map((s2) => s2.length)), (PL_W - 44) * S, minFs, 74, 0.6);

  const scrimRx = (((boxW / 2 + 30) / 0.38) * scrimSpread * 100) / 1920;
  const scrimRy = (((boxH / 2 + 10) / 0.38) * scrimSpread * 100) / 1080;

  const placaBase: React.CSSProperties = {
    position: "absolute", left: X(PL_X), width: X(PL_W), height: X(PL_H),
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "rgba(7,9,14,0.82)", border: `${3 * S}px solid ${corCaem}`, borderRadius: 9 * S,
    fontFamily: SANS, fontWeight: 800, fontSize: fsCaem, letterSpacing: 1.2 * S, color: corCaem,
    whiteSpace: "pre", transformOrigin: "0% 50%",
  };

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corAresta} />}
      {transparent && scrimIntensity > 0 ? (
        <Scrim cx={((boxL + boxW / 2) / 1920) * 100} cy={((boxT + boxH / 2) / 1080) * 100}
          rx={scrimRx} ry={scrimRy} intensity={scrimIntensity * conteudo} />
      ) : null}

      <div style={{
        position: "absolute", left: boxL, top: boxT, width: boxW, height: boxH, opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, transformOrigin: "50% 50%",
      }}>
        {opCai > 0.01 ? listaCaem.map((txt, i) => {
          const e = entra(i);

          const dentro = interpolate(e, [0, 1], [X(PL_W + 90), 0], clamp);
          return (
            <div key={i} style={{
              ...placaBase, top: X(PL_Y[i]),
              opacity: opCai * pisca * interpolate(e, [0, 0.2], [0, 1], clamp),
              transform: `translate(${dentro + cai.dx * S}px, ${cai.dy * S}px) rotate(${(tomba + cai.rot) * (i === 0 ? 1 : 1.25)}deg)`,
            }}>{txt}</div>
          );
        }) : null}

        <svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform={`rotate(${ang} ${X(BARRA_X)} ${X(PIVO_Y)})`}>
            <line x1={X(BARRA_X)} y1={X(BARRA_TOPO)} x2={X(BARRA_X)} y2={X(PIVO_Y)}
              stroke="rgba(7,9,14,0.9)" strokeWidth={20 * S} strokeLinecap="round" />
            <line x1={X(BARRA_X)} y1={X(BARRA_TOPO)} x2={X(BARRA_X)} y2={X(PIVO_Y)}
              stroke={corLinha} strokeWidth={17 * S} strokeLinecap="round" opacity={0.2} />
            <line x1={X(BARRA_X)} y1={X(BARRA_TOPO)} x2={X(BARRA_X)} y2={X(PIVO_Y)}
              stroke={corLinha} strokeWidth={7 * S} strokeLinecap="round" />
          </g>
          <circle cx={X(BARRA_X)} cy={X(PIVO_Y)} r={9 * S} fill={corLinha} />
        </svg>

        {opBloco > 0.01 ? (
          <div style={{
            position: "absolute", left: X(PL_X), top: X(BL_Y), width: X(PL_W), height: X(BL_H),
            opacity: opBloco,
            transform: `translateY(${interpolate(poe, [0, 1], [-X(46), 0], clamp)}px) scale(${interpolate(poe, [0, 0.55, 1], [1.14, 0.98, 1], clamp)})`,
            transformOrigin: "50% 100%",
          }}>
            <div style={{
              position: "absolute", inset: 0, borderRadius: 11 * S,
              background: "rgba(9,11,16,0.88)",
              border: `${interpolate(aresta, [0, 1], [3, 5.2], clamp) * S}px solid ${
                aresta > 0 ? corAresta : corLinha}`,
              boxShadow: aresta > 0 ? `0 0 ${26 * S * aresta}px ${corAresta}66` : "none",
              opacity: 1,
            }} />
            <div style={{
              position: "absolute", inset: 0, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              fontFamily: SANS, fontWeight: 800, fontSize: fsFica, lineHeight: 1.06,
              letterSpacing: -0.5, color: corFica, whiteSpace: "pre",
              textShadow: "0 0 2px #000, 0 0 6px #000",
            }}>
              {linhasFica.map((l, i) => <div key={i}>{l}</div>)}
            </div>
            {opSelo > 0.01 ? (
              <svg width={X(52)} height={X(52)} viewBox="0 0 52 52" style={{
                position: "absolute", left: -X(15), top: -X(15), opacity: opSelo,
                transform: `scale(${interpolate(selo, [0, 0.6, 1], [1.7, 0.94, 1], clamp)}) rotate(-4deg)`,
                transformOrigin: "50% 50%",
              }}>
                <rect x={1.5} y={1.5} width={49} height={49} rx={11} fill={corSelo} opacity={0.16} />
                <rect x={1.5} y={1.5} width={49} height={49} rx={11} fill="none" stroke={corSelo} strokeWidth={3.4} />
                <path d="M 14 27 L 22.5 35.5 L 38 18" fill="none" stroke={corSelo}
                  strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : null}
          </div>
        ) : null}

        <div style={{ position: "absolute", left: X(230), top: X(PIVO_Y), width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corAresta, corLinha]} count={12} spread={112 * S} />
        </div>
      </div>

      <Flash opacity={flash} color={corAresta}
        at={`${boxL + X(230)}px ${boxT + X(PIVO_Y)}px`} />
    </AbsoluteFill>
  );
};

export const ladoDaMesaDefaults: Props = {
  caem: "ASSINATURA|OPINIÃO",
  fica: "NO SEU|NOME",
  corCaem: "#7A828C",
  corLinha: KIN.ink,
  corAresta: KIN.gold,
  corFica: KIN.paper,
  corSelo: KIN.green,
  boxL: 1440,
  boxT: 60,
  boxW: 460,
  boxH: 410,
  scrimIntensity: 0.66,
  scrimSpread: 0.88,
  impactFrame: 12,
  durF: 60,
  transparent: true,
};

export const calcLadoDaMesa = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF)),
});
