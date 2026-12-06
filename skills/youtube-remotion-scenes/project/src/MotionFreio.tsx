import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const freioSchema = z.object({

  estado: z.enum(["pergunta", "delega", "censura", "escolhe", "entrega"]),

  rotuloBarra: z.string(),

  rotuloEntrada: z.string(),

  rotuloSaida: z.string(),

  rotuloTrilho: z.string(),

  saidas: z.array(z.string()),

  escolhida: z.number(),

  lascas: z.array(z.string()),

  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),

  scrim: z.number(),

  scrimCx: z.number(),
  scrimCy: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof freioSchema>;

const PALCO_W = 1520;
const PALCO_H = 700;

const FIT = Math.min((1920 * 0.97) / PALCO_W, (1080 * 0.94) / PALCO_H);

const BARRA_ALVO = 0.585;

const PISTA_X0 = 70;
const PISTA_X1 = 1450;
const PISTA_Y = 268;
const PISTA_H = 200;
const PISTA_YC = PISTA_Y + PISTA_H / 2;

const SAIDA_X = 1290;

const BARRA_X = 900;
const BARRA_W = 52;
const BARRA_TOPO = 130;
const BARRA_H = 540;
const BARRA_BASE = BARRA_TOPO + BARRA_H;
const ROT_BARRA_Y = 58;

const PECA_W = 300;
const PECA_H = 140;
const PECA_Y = PISTA_YC - PECA_H / 2;
const PECA_STOP = BARRA_X - BARRA_W / 2 - PECA_W;
const PECA_CX = PECA_STOP + PECA_W / 2;

const TRILHO_X0 = 420;

const TRILHO_X1 = 860;
const TRILHO_Y = 120;
const TRILHO_H = 100;
const TRILHO_YC = TRILHO_Y + TRILHO_H / 2;

const FAIXA_X = 936;
const FAIXA_W = 566;
const FAIXA_H = 62;
const FAIXA_Y = [486, 556, 626];

const CHIP_X = 1210;
const CHIP_W = 280;
const CHIP_H = 96;
const CHIP_YC = [180, PISTA_YC, 556];

const DIVERGE = 8;
const FALL = 8;

const ROT_BARRA = 74;

const MENOR_ROTULO = 54;
const ROT_TRILHO = 52;
const ROT_CHIP = 44;

const CAP = 0.75;

const TRILHO_COR = "#4B5A72";

const CHAPA = "rgba(9,11,15,0.965)";

const Chapa: React.FC<{ x: number; y: number; w: number; h: number; r?: number; op: number }> = ({
  x, y, w, h, r = 18, op,
}) => (op <= 0.01 ? null : <rect x={x} y={y} width={w} height={h} rx={r} fill={CHAPA} opacity={op} />);

const Rot: React.FC<{
  x: number; y: number; size: number; fill: string; children: React.ReactNode;
  anchor?: "start" | "middle" | "end"; op?: number; ls?: number; chapa?: boolean;
}> = ({ x, y, size, fill, children, anchor = "start", op = 1, ls = 1.5, chapa = false }) => {
  if (op <= 0.01) return null;
  const txt = String(children ?? "");
  const w = txt.length * (size * 0.62 + ls) + size * 0.55;
  const h = size * 1.22;
  const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w + size * 0.27 : x - size * 0.27;
  return (
    <>
      {chapa && txt.length > 0 && (
        <Chapa x={x0} y={y - h / 2} w={w} h={h} r={h * 0.3} op={op} />
      )}
      <text
        x={x} y={y} fontFamily={SANS} fontWeight={800} fontSize={size}
        fill={fill} stroke="#000" strokeWidth={size * 0.2} paintOrder="stroke"
        strokeLinejoin="round" textAnchor={anchor} dominantBaseline="middle"
        letterSpacing={ls} opacity={op}
      >
        {children}
      </text>
    </>
  );
};

const Rail: React.FC<{
  x0: number; x1: number; y: number; h: number; cor: string; op: number; chapa?: boolean;
}> = ({ x0, x1, y, h, cor, op, chapa = false }) =>
  op <= 0.01 ? null : (
    <g opacity={op}>
      {chapa && <Chapa x={x0 - 26} y={y - 20} w={x1 - x0 + 52} h={h + 40} r={26} op={1} />}
      <rect x={x0} y={y} width={x1 - x0} height={h} fill={cor} opacity={0.06} />
      <rect x={x0} y={y - 5} width={x1 - x0} height={13} fill={cor} opacity={0.15} />
      <rect x={x0} y={y + h - 8} width={x1 - x0} height={13} fill={cor} opacity={0.15} />
      <rect x={x0} y={y} width={x1 - x0} height={3.4} fill={cor} opacity={0.9} />
      <rect x={x0} y={y + h - 3.4} width={x1 - x0} height={3.4} fill={cor} opacity={0.9} />
    </g>
  );

const Fluxo: React.FC<{ x0: number; x1: number; yc: number; cor: string; off: number; op: number }> = ({
  x0, x1, yc, cor, off, op,
}) => {
  const marcas: React.ReactElement[] = [];
  const passo = 68;
  const inicio = x0 + (((off % passo) + passo) % passo);
  for (let i = 0; inicio + i * passo < x1; i++) {
    const x = inicio + i * passo;
    marcas.push(<rect key={i} x={x} y={yc - 3.5} width={28} height={7} rx={3.5} fill={cor} />);
  }
  return <g opacity={op * 0.55}>{marcas}</g>;
};

const Peca: React.FC<{
  x: number; y: number; w: number; h: number; cor: string; op: number;
  sc?: number; blur?: number; clipW?: number; id: string;
}> = ({ x, y, w, h, cor, op, sc = 1, blur = 0, clipW, id }) => {
  if (op <= 0.01 || sc <= 0.01) return null;
  const cw = clipW === undefined ? w : clipW;
  if (cw <= 0.5) return null;
  const r = 20;
  return (
    <g
      opacity={op}
      transform={`translate(${x + w / 2}, ${y + h / 2}) scale(${sc}) translate(${-w / 2}, ${-h / 2})`}
      style={blur > 0.05 ? { filter: `blur(${blur}px)` } : undefined}
    >
      <clipPath id={`cp-${id}`}>
        <rect x={-4} y={-8} width={cw + 4} height={h + 16} />
      </clipPath>
      <g clipPath={`url(#cp-${id})`}>
        <rect x={-6} y={-6} width={w + 12} height={h + 12} rx={r + 6} fill={cor} opacity={0.1} />
        <rect x={0} y={0} width={w} height={h} rx={r} fill={cor} opacity={0.16} />
        <rect x={0} y={0} width={w} height={h} rx={r} fill="none" stroke={cor} strokeWidth={4} opacity={0.95} />
        <rect x={w * 0.13} y={h * 0.3} width={w * 0.62} height={h * 0.12} rx={h * 0.06} fill="#DFF9FD" opacity={0.55} />
        <rect x={w * 0.13} y={h * 0.56} width={w * 0.4} height={h * 0.12} rx={h * 0.06} fill="#DFF9FD" opacity={0.4} />
      </g>
    </g>
  );
};

export const MotionFreio: React.FC<Props> = ({
  estado, rotuloBarra, rotuloEntrada, rotuloSaida, rotuloTrilho, saidas, escolhida, lascas,
  impactFrame, durF, transparent, anchor, scrim, scrimCx, scrimCy, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";

  const cheia = !transparent;
  const S = Math.max(escala * (cheia ? FIT : 1), PISO / (MENOR_ROTULO * CAP));

  const dx = 1920 * BARRA_ALVO - ((1920 - PALCO_W * S) / 2 + BARRA_X * S);

  const palcoL = (1920 - PALCO_W * S) / 2 + dx;
  const palcoT = atTop ? 40 : (1080 - PALCO_H * S) / 2;

  const rotBarraSize = fit(rotuloBarra.length, 1180, 44, ROT_BARRA, 0.70);

  const DIV = impactFrame + DIVERGE;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.2, pulse: 0.06,
  });

  const op = interpolate(frame, [1, 9, durF - 5, durF - 1], [0, 1, 1, 0], clamp);

  const ent = (d: number) =>
    interpolate(spring({ frame: frame - d, fps, config: { damping: 14, mass: 0.5, stiffness: 200 } }),
      [0, 1], [0, 1], clamp);
  const opPista = ent(0);
  const opEntrada = ent(4);
  const opSaida = ent(8);
  const opTrilho = ent(12);

  const temTrilho = estado === "pergunta" || estado === "delega";
  const temFaixa = estado === "entrega";

  const chapa = transparent;

  const NASCE = 5;
  const tv = interpolate(frame, [NASCE, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const X_ENTRA = PISTA_X0 - PECA_W * 0.55;

  const recuo = interpolate(frame - impactFrame, [0, 3, 12], [0, -16, 0], { ...clamp, easing: OUT });
  const pecaBaseX = interpolate(tv, [0, 1], [X_ENTRA, PECA_STOP]) + (frame >= impactFrame ? recuo : 0);

  const pecaBlur = interpolate(tv, [0.25, 0.7, 0.93, 1], [0, 3, 7, 1.5], clamp);
  const pecaNasce = interpolate(frame, [NASCE, NASCE + 7], [0, 1], clamp);

  const pecaSc = interpolate(pecaNasce, [0, 1], [0.6, 1], clamp);

  const queda = interpolate(frame, [impactFrame - FALL, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const quique = interpolate(frame - impactFrame, [0, 4, 10], [0, -11, 0], { ...clamp, easing: OUT });

  const g0 = DIV + 8;

  const g1 = Math.max(g0 + 20, durF - 12);

  const idx = Math.max(0, Math.min(2, Math.round(escolhida)));

  const sobeEm =
    estado === "censura" ? g0 + 4
      : estado === "entrega" ? DIV + 24
      : estado === "escolhe" && idx === 1 ? DIV + 4
      : Number.POSITIVE_INFINITY;
  const sobe = interpolate(frame - sobeEm, [0, 14], [0, 1], { ...clamp, easing: SNAP });
  const barraY = interpolate(queda, [0, 1], [BARRA_TOPO - 620, BARRA_TOPO]) + quique - sobe * (BARRA_H + 140);

  const barraOp =
    interpolate(frame, [impactFrame - FALL - 2, impactFrame - FALL], [0, 1], clamp) *
    interpolate(sobe, [0.45, 1], [1, 0], clamp);

  const agulha =
    estado === "escolhe"
      ? interpolate(frame - DIV, [0, 12], [0, (1 - idx) * 22], { ...clamp, easing: SNAP })
      : 0;

  const rbOp = interpolate(frame - impactFrame, [0, 3], [0, 1], clamp);
  const rbSc = interpolate(frame - impactFrame, [0, 9], [1.5, 1], { ...clamp, easing: SNAP });

  const fluxoOff = frame * 1.7;
  const jusanteVivo = frame < impactFrame - 2 ? 1 : sobe;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: "center",
        paddingTop: atTop ? 40 : 0,
      }}
    >
      {!transparent && <Vignette color={KIN.red} />}
      {scrim > 0 && (
        <Scrim

          cx={((palcoL + PALCO_W * S * (scrimCx / 100)) / 1920) * 100}
          cy={((palcoT + PALCO_H * S * (scrimCy / 100)) / 1080) * 100}

          rx={Math.round(cobre(((PISTA_X1 - PISTA_X0) / 2 + 80) * S, 1920))}
          ry={Math.round(cobre((PISTA_H / 2 + 120) * S, 1080))}
          intensity={scrim}
        />
      )}

      <div
        style={{
          position: "relative",
          width: PALCO_W * S,
          height: PALCO_H * S,
          opacity: op,
          transform: `translate(${shakeX + dx}px, ${shakeY}px) scale(${1 + pulse})`,
        }}
      >
        <svg width={PALCO_W * S} height={PALCO_H * S} viewBox={`0 0 ${PALCO_W} ${PALCO_H}`}>
          {temTrilho && (
            <>
              <Rail x0={TRILHO_X0} x1={TRILHO_X1} y={TRILHO_Y} h={TRILHO_H} cor={KIN.gold} op={opTrilho} chapa={chapa} />
              <Rot x={TRILHO_X0 + 24} y={TRILHO_YC} size={ROT_TRILHO} fill={KIN.gold} op={opTrilho} ls={2}>
                {rotuloTrilho}
              </Rot>
            </>
          )}

          <Rail x0={PISTA_X0} x1={PISTA_X1} y={PISTA_Y} h={PISTA_H} cor={TRILHO_COR} op={opPista} chapa={chapa} />
          <Fluxo x0={PISTA_X0 + 20} x1={BARRA_X - 40} yc={PISTA_YC} cor={KIN.cyan} off={fluxoOff} op={opPista} />
          <Fluxo x0={BARRA_X + 40} x1={PISTA_X1 - 20} yc={PISTA_YC} cor={KIN.cyan} off={fluxoOff}
            op={opPista * (0.25 + 0.75 * jusanteVivo)} />

          <g opacity={opSaida * (estado === "escolhe" ? 1 - interpolate(frame - DIV, [0, 8], [0, 1], clamp) : 1)}>
            <rect x={SAIDA_X - 6} y={PISTA_Y - 10} width={12} height={PISTA_H + 20} fill={KIN.gold} opacity={0.12} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect key={i} x={SAIDA_X - 4} y={PISTA_Y - 6 + i * 27} width={8} height={17} rx={4}
                fill={KIN.gold} opacity={0.85} />
            ))}
          </g>

          <Rot x={PISTA_X0} y={PISTA_Y - 44} size={MENOR_ROTULO} fill={KIN.ink} op={opEntrada} ls={3} chapa={chapa}>
            {rotuloEntrada}
          </Rot>
          <Rot x={PISTA_X1} y={PISTA_Y - 44} size={MENOR_ROTULO} fill={KIN.gold} anchor="end" ls={3} chapa={chapa}
            op={opSaida * (estado === "escolhe" ? 1 - interpolate(frame - DIV, [0, 8], [0, 1], clamp) : 1)}>
            {rotuloSaida}
          </Rot>

          {estado === "escolhe" && (
            <Escolhe frame={frame} fps={fps} DIV={DIV} saidas={saidas} idx={idx} chapa={chapa} />
          )}
          {temFaixa && <Faixa frame={frame} fps={fps} DIV={DIV} lascas={lascas} chapa={chapa} />}

          <g>
            {estado === "censura" ? (
              <Censura frame={frame} fps={fps} DIV={DIV} impactFrame={impactFrame} g0={g0} g1={g1} />
            ) : estado === "escolhe" ? (
              <PecaEscolhe frame={frame} DIV={DIV} idx={idx}
                baseX={pecaBaseX} blur={pecaBlur} nasce={pecaNasce} scNasce={pecaSc} />
            ) : estado === "entrega" ? (
              <PecaEntrega frame={frame} DIV={DIV} durF={durF} baseX={pecaBaseX} blur={pecaBlur}
                nasce={pecaNasce} scNasce={pecaSc} />
            ) : (
              <PecaSobe frame={frame} fps={fps} DIV={DIV} estado={estado}
                baseX={pecaBaseX} blur={pecaBlur} nasce={pecaNasce} scNasce={pecaSc} />
            )}
          </g>

          {frame >= impactFrame && frame < impactFrame + 18 && (
            <circle cx={BARRA_X} cy={PISTA_YC} r={interpolate(frame - impactFrame, [0, 17], [26, 300], clamp)}
              fill="none" stroke={KIN.red} strokeWidth={interpolate(frame - impactFrame, [0, 17], [14, 1], clamp)}
              opacity={interpolate(frame - impactFrame, [0, 17], [0.8, 0], clamp)} />
          )}

          <g opacity={barraOp} transform={`rotate(${agulha}, ${BARRA_X}, ${BARRA_BASE})`}>
            <rect x={BARRA_X - BARRA_W / 2 - 9} y={barraY - 9} width={BARRA_W + 18} height={BARRA_H + 18}
              rx={17} fill={KIN.red} opacity={0.18} />
            <rect x={BARRA_X - BARRA_W / 2} y={barraY} width={BARRA_W} height={BARRA_H} rx={9}
              fill={KIN.red} opacity={0.9} />
            <rect x={BARRA_X - BARRA_W / 2} y={barraY} width={BARRA_W} height={BARRA_H} rx={9}
              fill="none" stroke="#FFB3AC" strokeWidth={2.5} opacity={0.85} />
          </g>

          <g transform={`translate(${BARRA_X}, ${ROT_BARRA_Y}) scale(${rbSc}) translate(${-BARRA_X}, ${-ROT_BARRA_Y})`}>
            <Rot x={BARRA_X} y={ROT_BARRA_Y} size={rotBarraSize} fill="#FFFFFF" anchor="middle" op={rbOp} ls={2} chapa={chapa}>
              {rotuloBarra}
            </Rot>
          </g>
        </svg>

        <div style={{ position: "absolute", left: BARRA_X * S, top: PISTA_YC * S }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, "#FFE1DD"]}
            count={12} spread={atTop ? 90 : 130} />
        </div>
      </div>

      <Flash
        opacity={flash * 0.55}
        color={KIN.red}
        at={`${BARRA_ALVO * 100}% ${(((atTop ? 40 : (1080 - PALCO_H * S) / 2) + PISTA_YC * S) / 1080) * 100}%`}
      />
    </AbsoluteFill>
  );
};

const PecaSobe: React.FC<{
  frame: number; fps: number; DIV: number; estado: "pergunta" | "delega";
  baseX: number; blur: number; nasce: number; scNasce: number;
}> = ({ frame, fps, DIV, estado, baseX, blur, nasce, scNasce }) => {
  const copia = estado === "pergunta";
  const sobeT = interpolate(frame - (DIV + (copia ? 8 : 0)), [0, copia ? 16 : 20], [0, 1], {
    ...clamp, easing: SUCK,
  });
  const assenta = interpolate(frame - (DIV + (copia ? 8 : 0)), [0, copia ? 20 : 24], [0, 1], {
    ...clamp, easing: SNAP,
  });

  const esc = copia ? 0.56 : 0.66;
  const POUSO_CX = 770;
  const w = PECA_W * esc, h = PECA_H * esc;
  const cyFly = interpolate(sobeT, [0, 1], [PISTA_YC, TRILHO_YC]);
  const cxFly = interpolate(assenta, [0, 1], [baseX + PECA_W / 2, POUSO_CX]);
  const scVoo = (copia ? 1 : interpolate(sobeT, [0, 1], [1 / esc, 1], clamp)) * (copia ? 1 : scNasce);

  const assenta2 = interpolate(frame - (DIV + (copia ? 8 : 0)), [18, 30], [0, 1], clamp);

  const hasteT = interpolate(frame - DIV, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const hTopo = TRILHO_Y + TRILHO_H;
  const hAlt = (PECA_Y - hTopo) * hasteT;

  const respira = 1 + 0.028 * Math.sin(Math.max(0, frame - DIV) * 0.16);
  const ghost = interpolate(frame - DIV, [0, 14], [0, 1], clamp);

  return (
    <>
      {copia && hasteT > 0.01 && (
        <g opacity={0.9}>
          <rect x={PECA_CX - 9} y={PECA_Y - hAlt} width={18} height={hAlt} fill={KIN.gold} opacity={0.16} />
          <rect x={PECA_CX - 3.5} y={PECA_Y - hAlt} width={7} height={hAlt} rx={3.5} fill={KIN.gold} opacity={0.9} />
        </g>
      )}

      {!copia && (
        <g opacity={ghost * 0.5}>
          <rect x={PECA_STOP} y={PECA_Y} width={PECA_W} height={PECA_H} rx={20} fill="none"
            stroke={KIN.ink} strokeWidth={3} strokeDasharray="14 12" opacity={0.7} />
        </g>
      )}

      {copia && (
        <Peca id="orig" x={baseX} y={PECA_Y} w={PECA_W} h={PECA_H} cor={KIN.cyan}
          op={nasce * interpolate(frame - DIV, [0, 12], [1, 0.62], clamp)} sc={respira * scNasce} blur={blur} />
      )}

      <Peca id="sobe" x={cxFly - w / 2} y={cyFly - h / 2} w={w} h={h}
        cor={copia ? KIN.gold : KIN.cyan}
        op={nasce * (copia ? interpolate(frame - (DIV + 6), [0, 5], [0, 1], clamp) : 1)}
        sc={scVoo * interpolate(assenta2, [0, 1], [1, 0.94], clamp)}
        blur={copia ? interpolate(sobeT, [0.2, 0.7, 1], [0, 4, 0], clamp) : blur} />
    </>
  );
};

const Censura: React.FC<{
  frame: number; fps: number; DIV: number; impactFrame: number; g0: number; g1: number;
}> = ({ frame, fps, DIV, impactFrame, g0, g1 }) => {
  const dig = interpolate(frame, [8, impactFrame - 4], [0, 1], { ...clamp, easing: OUT });
  const morta = interpolate(frame - DIV, [0, 4], [0, 1], clamp);

  const COLS = 5, ROWS = 2;
  const cw = PECA_W / COLS, ch = PECA_H / ROWS;
  const cacos = Array.from({ length: COLS * ROWS }, (_, i) => {
    const a = (((i * 47) % 360) * Math.PI) / 180;
    const p = spring({ frame: frame - DIV - (i % 5), fps, config: { damping: 16, mass: 0.4, stiffness: 130 } });
    const d = interpolate(p, [0, 1], [0, 95 + (i % 3) * 30]);
    return {
      i,
      x: PECA_STOP + (i % COLS) * cw + Math.cos(a) * d,

      y: PECA_Y + Math.floor(i / COLS) * ch + Math.sin(a) * d + p * p * 120,

      op: interpolate(p, [0, 0.42, 1], [1, 1, 0.34], clamp),
      sc: interpolate(p, [0, 1], [1, 0.62], clamp),
      rot: (((i * 47) % 90) - 45) * p,
    };
  });

  const t2 = interpolate(frame, [g0, g1], [0, 1], { ...clamp, easing: SUCK });
  const X2_0 = PISTA_X0 - PECA_W * 0.55;
  const X2_1 = SAIDA_X - PECA_W / 2 + 62;
  const x2 = interpolate(t2, [0, 1], [X2_0, X2_1]);
  const chega = interpolate(t2, [0.86, 1], [0, 1], clamp);

  return (
    <>
      {morta < 1 && (
        <>
          <Peca id="cens" x={PECA_STOP} y={PECA_Y} w={PECA_W} h={PECA_H} cor={KIN.cyan}
            op={1 - morta} clipW={PECA_W * dig} />
          {dig < 1 && (
            <rect x={PECA_STOP + PECA_W * dig - 3} y={PECA_Y + 16} width={6} height={PECA_H - 32} rx={3}
              fill="#DFF9FD" opacity={Math.floor(frame / 6) % 2 === 0 ? 0.95 : 0.2} />
          )}
        </>
      )}
      {morta > 0 &&
        cacos.map((c) =>
          c.op <= 0.02 ? null : (
            <rect key={c.i} x={c.x} y={c.y} width={cw * c.sc} height={ch * c.sc} rx={3}
              fill={c.i % 3 === 0 ? "#FFFFFF" : "#8FEAF4"} opacity={c.op}
              transform={`rotate(${c.rot}, ${c.x + cw / 2}, ${c.y + ch / 2})`} />
          ),
        )}

      {t2 > 0 && (
        <>
          {chega > 0.01 && (
            <g opacity={chega}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <rect key={i} x={SAIDA_X - 4} y={PISTA_Y - 6 + i * 27} width={8} height={17} rx={4}
                  fill={KIN.green} opacity={0.95} />
              ))}
            </g>
          )}
          <Peca id="verde" x={x2} y={PECA_Y} w={PECA_W} h={PECA_H} cor={KIN.green}
            op={interpolate(t2, [0, 0.05], [0, 1], clamp)}
            sc={interpolate(t2, [0, 0.12], [0.6, 1], clamp)}
            blur={interpolate(t2, [0.25, 0.7, 0.93, 1], [0, 3, 7, 0], clamp)} />
        </>
      )}
    </>
  );
};

const bez = (t: number, p0: number, p1: number, p2: number, p3: number) =>
  (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3;

const guiaX = [BARRA_X, 1000, 1160, CHIP_X - 6];
const ramoX = [PECA_CX, 1000, 1160, CHIP_X - 6];
const ramoY = (yc: number) => [PISTA_YC, PISTA_YC + (yc - PISTA_YC) * 0.5, yc, yc];

const Escolhe: React.FC<{
  frame: number; fps: number; DIV: number; saidas: string[]; idx: number; chapa: boolean;
}> = ({ frame, fps, DIV, saidas, idx, chapa }) => {
  const abre = interpolate(frame - DIV, [0, 14], [0, 1], { ...clamp, easing: OUT });
  return (
    <g>
      {CHIP_YC.map((yc, i) => {
        const escolhido = i === idx;
        const luz = escolhido
          ? interpolate(frame - DIV - 30, [0, 10], [0, 1], clamp) *
            (0.9 + 0.1 * Math.sin(Math.max(0, frame - DIV - 40) * 0.2))
          : 0;

        const base = escolhido ? 1 : 0.5;
        const cor = escolhido ? KIN.green : KIN.ink;
        const ry = ramoY(yc);
        const d = `M ${guiaX[0]} ${ry[0]} C ${guiaX[1]} ${ry[1]}, ${guiaX[2]} ${ry[2]}, ${guiaX[3]} ${ry[3]}`;
        return (
          <g key={i} opacity={abre}>
            <path d={d} fill="none" stroke={cor} strokeWidth={16} opacity={0.12 * base} />
            <path d={d} fill="none" stroke={cor} strokeWidth={4} opacity={0.9 * base}
              strokeDasharray={escolhido ? undefined : "16 12"} />
            <Chapa x={CHIP_X} y={yc - CHIP_H / 2} w={CHIP_W} h={CHIP_H} r={16} op={chapa ? 1 : 0} />
            <rect x={CHIP_X} y={yc - CHIP_H / 2} width={CHIP_W} height={CHIP_H} rx={16}
              fill={cor} opacity={(0.1 + luz * 0.14) * (escolhido ? 1 : 0.7)} />
            <rect x={CHIP_X} y={yc - CHIP_H / 2} width={CHIP_W} height={CHIP_H} rx={16} fill="none"
              stroke={cor} strokeWidth={3.2 + luz * 1.6} opacity={0.92 * base} />
            <Rot x={CHIP_X + CHIP_W / 2} y={yc} size={fit((saidas[i] ?? "").length, CHIP_W - 30, 30, ROT_CHIP, 0.72)}
              anchor="middle" ls={1} fill="#FFFFFF" op={escolhido ? 1 : 0.72}>
              {saidas[i] ?? ""}
            </Rot>
          </g>
        );
      })}
    </g>
  );
};

const PecaEscolhe: React.FC<{
  frame: number; DIV: number; idx: number; baseX: number; blur: number; nasce: number; scNasce: number;
}> = ({ frame, DIV, idx, baseX, blur, nasce, scNasce }) => {
  const t = interpolate(frame - (DIV + 4), [0, 34], [0, 1], { ...clamp, easing: SUCK });
  const yc = CHIP_YC[idx];
  const ry = ramoY(yc);
  const cx = t <= 0 ? baseX + PECA_W / 2 : bez(t, ramoX[0], ramoX[1], ramoX[2], ramoX[3]);
  const cy = t <= 0 ? PISTA_YC : bez(t, ry[0], ry[1], ry[2], ry[3]);

  const engole = interpolate(t, [0.84, 1], [0, 1], clamp);
  return (
    <Peca id="esc" x={cx - PECA_W / 2} y={cy - PECA_H / 2} w={PECA_W} h={PECA_H} cor={KIN.cyan}
      op={nasce * (1 - engole)} sc={scNasce * interpolate(engole, [0, 1], [1, 0.12])}
      blur={t > 0 ? interpolate(t, [0.15, 0.6, 0.95], [0, 4, 0.5], clamp) : blur} />
  );
};

const Faixa: React.FC<{
  frame: number; fps: number; DIV: number; lascas: string[]; chapa: boolean;
}> = ({ frame, fps, DIV, lascas, chapa }) => (
  <g>
    {FAIXA_Y.map((y, i) => {
      const chega = spring({ frame: frame - DIV - i * 6, fps, config: { damping: 13, mass: 0.5, stiffness: 210 } });
      const luz = interpolate(chega, [0, 0.55], [0, 1], clamp);

      const opBase = interpolate(frame, [8 + i * 3, 18 + i * 3], [0, 0.3], clamp);
      const sc = interpolate(chega, [0, 0.5, 1], [0.9, 1.04, 1], clamp);
      return (
        <g key={i} opacity={Math.max(opBase, luz)}
          transform={`translate(${FAIXA_X + FAIXA_W / 2}, ${y + FAIXA_H / 2}) scale(${sc}) translate(${-FAIXA_X - FAIXA_W / 2}, ${-y - FAIXA_H / 2})`}>
          <Chapa x={FAIXA_X} y={y} w={FAIXA_W} h={FAIXA_H} r={14} op={chapa ? 1 : 0} />
          <rect x={FAIXA_X} y={y} width={FAIXA_W} height={FAIXA_H} rx={14} fill={KIN.gold} opacity={0.09 + luz * 0.07} />
          <rect x={FAIXA_X} y={y} width={FAIXA_W} height={FAIXA_H} rx={14} fill="none"
            stroke={KIN.gold} strokeWidth={2.6 + luz * 1.4} opacity={0.55 + luz * 0.4} />
          <rect x={FAIXA_X + 18} y={y + FAIXA_H / 2 - 12} width={26} height={24} rx={6}
            fill={KIN.gold} opacity={0.25 + luz * 0.7} />
          <Rot x={FAIXA_X + 66} y={y + FAIXA_H / 2} size={fit((lascas[i] ?? "").length, FAIXA_W - 110, 30, MENOR_ROTULO, 0.72)}
            fill="#FFFFFF" ls={1.2} op={luz}>
            {lascas[i] ?? ""}
          </Rot>
        </g>
      );
    })}
  </g>
);

const PecaEntrega: React.FC<{
  frame: number; DIV: number; durF: number; baseX: number; blur: number; nasce: number; scNasce: number;
}> = ({ frame, DIV, durF, baseX, blur, nasce, scNasce }) => {

  const lascasVoo = FAIXA_Y.map((y, i) => {
    const t = interpolate(frame - DIV - i * 6, [0, 15], [0, 1], { ...clamp, easing: SUCK });
    return {
      i, t,
      x: interpolate(t, [0, 1], [PECA_STOP + 28 + i * 66, FAIXA_X + 18]),
      y: interpolate(t, [0, 1], [PISTA_YC - 12, y + FAIXA_H / 2 - 12]),
      op: interpolate(t, [0, 0.06, 0.86, 1], [0, 1, 1, 0], clamp),
      sc: interpolate(t, [0.8, 1], [1, 0.4], clamp),
    };
  });

  const e0 = DIV + 26;
  const e1 = Math.max(e0 + 24, durF - 12);
  const segue = interpolate(frame, [e0, e1], [0, 1], { ...clamp, easing: SUCK });
  const x = interpolate(segue, [0, 1], [baseX, SAIDA_X - PECA_W / 2 + 62]);
  return (
    <>
      <Peca id="ent" x={x} y={PECA_Y} w={PECA_W} h={PECA_H} cor={KIN.cyan}
        op={nasce * interpolate(segue, [0, 0.1], [1, 0.9], clamp)}
        sc={scNasce * interpolate(segue, [0, 0.1], [1, 0.92], clamp)}
        blur={segue > 0 ? interpolate(segue, [0.2, 0.7, 1], [0, 5, 0], clamp) : blur} />
      {lascasVoo.map((l) =>
        l.op <= 0.02 ? null : (
          <g key={l.i} opacity={l.op}>
            <rect x={l.x} y={l.y} width={26 * l.sc} height={24 * l.sc} rx={6} fill={KIN.gold} opacity={0.9} />
            <rect x={l.x - 4} y={l.y - 4} width={34 * l.sc} height={32 * l.sc} rx={9} fill={KIN.gold} opacity={0.2} />
          </g>
        ),
      )}
    </>
  );
};

export const freioDefaults: Props = {
  estado: "censura",
  rotuloBarra: "NÃO PASSA",
  rotuloEntrada: "ENTRADA",
  rotuloSaida: "CLIENTE",
  rotuloTrilho: "HUMANO",
  saidas: ["FINANCEIRO", "SUPORTE", "COMERCIAL"],
  escolhida: 0,
  lascas: ["O QUE PEDIU", "POR QUE TRAVOU", "LINHA DO TEMPO"],

  impactFrame: 20,
  durF: 96,
  transparent: false,
  anchor: "center",
  scrim: 0,
  scrimCx: 50,
  scrimCy: 50,
  escala: 1,
};
