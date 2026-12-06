import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const VW0 = 1200;
const VH0 = 620;
const LX = 100, LY = 150, LW = 1000, LH = 320;
const COLS = 5, ROWS = 3;
const CRACK_C = 2;
const CX = LX + LW / 2, CY = LY + LH / 2;
const PLACA_Y = 18, PLACA_H = 86;
const MINI_W = 350, MINI_H = 112, MINI_Y = 244;
const CHAO_Y = 430;
const CARIMBO_Y = 442, CARIMBO_H = 86;
const RODAPE_Y = 552;

const P: { x: number; y: number }[][] = Array.from({ length: ROWS + 1 }, (_, r) =>
  Array.from({ length: COLS + 1 }, (_, c) => {
    const bx = LX + (LW / COLS) * c;
    const by = LY + (LH / ROWS) * r;
    const jx = (((c * 97 + r * 53) % 41) - 20) * 1.7;
    const jy = (((c * 61 + r * 89) % 37) - 18) * 1.7;
    return {
      x: c === 0 || c === COLS ? bx : bx + jx,
      y: r === 0 || r === ROWS ? by : by + jy,
    };
  }),
);

const LASCAS = Array.from({ length: ROWS * COLS }, (_, i) => {
  const r = Math.floor(i / COLS), c = i % COLS;
  const pts = [P[r][c], P[r][c + 1], P[r + 1][c + 1], P[r + 1][c]];
  const cx = pts.reduce((a, p) => a + p.x, 0) / 4;
  const cy = pts.reduce((a, p) => a + p.y, 0) / 4;
  const dx = cx - CX, dy = cy - CY;
  const n = Math.max(1, Math.hypot(dx, dy));
  return {
    d: `M ${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")} Z`,
    cx, cy,
    ux: dx / n, uy: dy / n,
    dist: 118 + (i % 5) * 34,
    giro: (i % 2 ? 1 : -1) * (11 + (i % 4) * 8),
    entulho: i % 3 === 0,
    slot: Math.floor(i / 3),
  };
});

const TRINCA = `M ${P.map((row) => `${row[CRACK_C].x.toFixed(1)} ${row[CRACK_C].y.toFixed(1)}`).join(" L ")}`;
const TRINCA_LEN = P.slice(1).reduce(
  (a, row, i) => a + Math.hypot(row[CRACK_C].x - P[i][CRACK_C].x, row[CRACK_C].y - P[i][CRACK_C].y),
  0,
);

export const leiConsensoSchema = z.object({
  mode: z.enum(["racha", "estilhaca"]),

  gravacao: z.string(),

  gravacaoFinal: z.string(),

  placa: z.string(),

  carimbo: z.string(),

  rodape: z.string(),

  impactFrame: z.number(),

  beatQueima: z.number(),

  beatCarimbo: z.number(),
  durF: z.number(),
  scale: z.number(),
  corPedra: z.string(),
  corAresta: z.string(),
  corTrinca: z.string(),

  corPlaca: z.string(),

  corPlacaTexto: z.string(),

  corFinal: z.string(),
  corCarimbo: z.string(),
  corRuina: z.string(),
  scrim: z.boolean(),

  scrimCx: z.number(),
  scrimCy: z.number(),
  scrimRx: z.number(),
  scrimRy: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "topRight"]),
});
export type Props = z.infer<typeof leiConsensoSchema>;

export const MotionLeiVsConsenso: React.FC<Props> = ({
  mode, gravacao, gravacaoFinal, placa, carimbo, rodape,
  impactFrame, beatQueima, beatCarimbo, durF, scale,
  corPedra, corAresta, corTrinca, corPlaca, corPlacaTexto, corFinal, corCarimbo, corRuina,
  scrim, scrimCx, scrimCy, scrimRx, scrimRy, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const S = scale;
  const canto = anchor === "topRight";
  const quebra = mode === "estilhaca";

  const i1 = useImpact(frame, fps, impactFrame, { shake: canto ? 1.6 : 3.2, pulse: 0 });
  const i2 = useImpact(frame, fps, beatCarimbo > 0 ? beatCarimbo : -9999, { shake: 3.4, pulse: 0.13 });
  const shakeX = i1.shakeX + i2.shakeX;
  const shakeY = i1.shakeY + i2.shakeY;

  const op = interpolate(frame, [1, 6, durF - 8, durF - 2], [0, 1, 1, 0], clamp);
  const nasce = spring({ frame: frame - 1, fps, config: { damping: 18, mass: 0.5, stiffness: 180 } });

  const trincaP = quebra ? 1 : interpolate(frame - impactFrame, [-2, 6], [0, 1], { ...clamp, easing: OUT });

  const espalhaF = impactFrame + 34;
  const fundeF = impactFrame + 76;

  const tEspalha = quebra ? interpolate(frame, [impactFrame - 1, espalhaF], [0, 1], { ...clamp, easing: OUT }) : 0;
  const tSuga = quebra ? interpolate(frame, [espalhaF, fundeF], [0, 1], { ...clamp, easing: SUCK }) : 0;
  const inteira = quebra ? interpolate(frame - impactFrame, [-2, 0], [1, 0], clamp) : 1;

  const fratura = interpolate(frame - impactFrame, [-1, 0, 5], [0, 1, 0], clamp) * (quebra ? 1 : 0.55);

  const miniP = quebra && gravacaoFinal
    ? spring({ frame: frame - fundeF, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } })
    : 0;

  const queima = beatQueima > 0 ? interpolate(frame - beatQueima, [-2, 12], [0, 1], clamp) : 0;

  const carP = carimbo && beatCarimbo > 0
    ? spring({ frame: frame - beatCarimbo + 5, fps, config: { damping: 13, mass: 0.6, stiffness: 230 } })
    : 0;
  const rodapeOp = rodape && beatCarimbo > 0
    ? interpolate(frame - beatCarimbo - 6, [0, 8], [0, 1], clamp)
    : 0;

  const fsGrav = fit(gravacao.length, LW * S * 0.86, PISO, 92 * S, 0.6);
  const fsMini = fit(Math.max(1, gravacaoFinal.length), MINI_W * S * 0.86, PISO, 60 * S, 0.6);

  const SP = Math.max(S, 0.58);
  const fsPlaca = fit(Math.max(1, placa.length), 300 * SP, Math.ceil(PISO / 0.72), 68 * SP, 0.62);
  const fsCar = fit(Math.max(1, carimbo.length), 620 * S, PISO, 76 * S, 0.62);
  const fsRod = fit(Math.max(1, rodape.length), 1080 * S, PISO, 40 * S, 0.5);

  const VW = VW0 * S, VH = VH0 * S;
  const frameOffX = canto ? 1920 - 20 - VW : (1920 - VW) / 2;
  const frameOffY = canto ? 8 : (1080 - VH) / 2;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: canto ? "flex-start" : "center",
        alignItems: canto ? "flex-end" : "center",
        paddingTop: canto ? 8 : 0,
        paddingRight: canto ? 20 : 0,
      }}
    >
      {!transparent && <Vignette color={corTrinca} />}
      {scrim && <Scrim cx={scrimCx} cy={scrimCy} rx={scrimRx} ry={scrimRy} intensity={0.8 * op} />}

      <div
        style={{
          position: "relative",
          width: VW,
          height: VH,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + i2.pulse})`,
          opacity: op,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW0} ${VH0}`} style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id="lc-pedra" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={corPedra} stopOpacity="1" />
              <stop offset="100%" stopColor={corPedra} stopOpacity="0.94" />
            </linearGradient>
          </defs>

          {LASCAS.map((L, i) => {

            const espalhaX = L.ux * L.dist * 0.62 * tEspalha;
            const espalhaY = L.uy * L.dist * tEspalha + 70 * tEspalha * tEspalha;
            let tx = espalhaX, ty = espalhaY, scx = 1, scy = 1, opL = 1, giro = L.giro * tEspalha;
            if (tSuga > 0) {
              if (L.entulho) {

                const alvoX = CX - 300 + L.slot * 150 - L.cx;
                const alvoY = CHAO_Y - L.cy;
                tx = espalhaX + (alvoX - espalhaX) * tSuga;
                ty = espalhaY + (alvoY - espalhaY) * tSuga;
                scx = 1 - 0.28 * tSuga;
                scy = 1 - 0.68 * tSuga;
                giro = L.giro * tEspalha * (1 - tSuga) + (L.giro > 0 ? 5 : -7) * tSuga;
              } else {

                const alvoX = CX - L.cx, alvoY = MINI_Y + MINI_H / 2 - L.cy;
                tx = espalhaX + (alvoX - espalhaX) * tSuga;
                ty = espalhaY + (alvoY - espalhaY) * tSuga;
                scx = 1 - 0.94 * tSuga;
                scy = scx;
                opL = 1 - tSuga;
                giro = L.giro * tEspalha + 40 * tSuga;
              }
            }
            return (
              <path
                key={i}
                d={L.d}
                fill={tSuga > 0 && L.entulho ? corRuina : "url(#lc-pedra)"}
                fillOpacity={(tSuga > 0 && L.entulho ? 0.62 : 1) * opL}
                stroke={corAresta}
                strokeWidth={2}
                strokeOpacity={Math.max(tEspalha, tSuga > 0 && L.entulho ? 0.8 : 0) * opL * 0.9}
                opacity={interpolate(nasce, [0, 1], [0, 1], clamp)}
                transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) translate(${L.cx.toFixed(1)} ${L.cy.toFixed(1)}) rotate(${giro.toFixed(2)}) scale(${scx.toFixed(3)} ${scy.toFixed(3)}) translate(${(-L.cx).toFixed(1)} ${(-L.cy).toFixed(1)})`}
              />
            );
          })}

          <rect x={LX} y={LY} width={LW} height={LH} fill="none" stroke={corAresta}
            strokeWidth={3.4} opacity={inteira * 0.95 * nasce} />
          <line x1={LX} y1={LY + 3} x2={LX + LW} y2={LY + 3} stroke="#7E8AA1"
            strokeWidth={2} opacity={inteira * 0.5 * nasce} />

          {trincaP > 0.001 && (
            <g opacity={quebra ? 1 - tEspalha : 1}>
              <path d={TRINCA} fill="none" stroke={corTrinca} strokeWidth={16}
                opacity={0.13 + 0.09 * Math.sin((frame - impactFrame) / 7)}
                strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={TRINCA_LEN} strokeDashoffset={TRINCA_LEN * (1 - trincaP)} />
              <path d={TRINCA} fill="none" stroke={corTrinca} strokeWidth={4.2} opacity={0.98}
                strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={TRINCA_LEN} strokeDashoffset={TRINCA_LEN * (1 - trincaP)} />
              {fratura > 0.01 && (
                <path d={TRINCA} fill="none" stroke="#FFE9E4" strokeWidth={3 + 9 * fratura}
                  opacity={fratura * 0.8} strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray={TRINCA_LEN} strokeDashoffset={TRINCA_LEN * (1 - trincaP)} />
              )}
            </g>
          )}

          {!quebra &&
            Array.from({ length: 9 }, (_, i) => {
              const ciclo = 46;
              const t = ((frame - impactFrame - 4 - i * 7) % ciclo + ciclo) % ciclo;
              if (frame < impactFrame + 4 + i * 7) return null;
              const px = P[(i % 3) + 0][CRACK_C].x + (((i * 43) % 19) - 9);
              const py = LY + 24 + ((i * 71) % 260);
              return (
                <circle key={i} cx={px} cy={py + t * 1.9} r={5.5 + (i % 3) * 1.8}
                  fill="#9AA6BC" opacity={interpolate(t, [0, 6, ciclo], [0, 0.62, 0], clamp)} />
              );
            })}

          {tSuga > 0.3 && (
            <line x1={CX - 330} y1={CHAO_Y + 22} x2={CX + 330} y2={CHAO_Y + 22}
              stroke={corRuina} strokeWidth={2.4} opacity={0.3 * tSuga} />
          )}

          {miniP > 0.002 && (
            <g transform={`translate(${CX} ${MINI_Y + MINI_H / 2}) scale(${(0.55 + 0.45 * Math.min(1, miniP)).toFixed(3)}) translate(${-CX} ${-(MINI_Y + MINI_H / 2)})`}
              opacity={Math.min(1, miniP * 1.6)}>
              <rect x={CX - MINI_W / 2} y={MINI_Y} width={MINI_W} height={MINI_H} rx={4}
                fill={corPedra} stroke={corFinal} strokeWidth={3.4} />
              <rect x={CX - MINI_W / 2} y={MINI_Y} width={MINI_W} height={MINI_H} rx={4}
                fill="none" stroke={corFinal} strokeWidth={14} opacity={0.14} />
            </g>
          )}
        </svg>

        <div
          style={{
            position: "absolute",
            left: CX * S - 150 * SP,
            top: PLACA_Y * S,
            width: 300 * SP,
            height: PLACA_H * SP,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: `${3 * SP}px solid ${corPlaca}`,
            borderRadius: 6 * SP,
            background: "rgba(12,15,21,0.86)",
            boxShadow: `0 0 ${20 * SP}px rgba(0,0,0,0.9)`,
            opacity: nasce * (1 - 0.86 * queima),
            filter: queima > 0.02 ? `saturate(${1 - queima}) blur(${queima * 2.4}px)` : "none",
            transform: `scale(${1 - 0.06 * queima})`,
          }}
        >
          <div
            style={{
              fontFamily: SANS, fontWeight: 800, fontSize: fsPlaca,
              letterSpacing: 5 * SP, color: corPlacaTexto,
              textShadow: "0 0 2px #000, 0 0 6px #000",
              whiteSpace: "nowrap",
            }}
          >
            {placa}
          </div>
        </div>
        <div style={{
          position: "absolute", left: (CX - 1.5) * S, top: PLACA_Y * S + PLACA_H * SP,
          width: 3 * S, height: LY * S - (PLACA_Y * S + PLACA_H * SP),
          background: corPlaca, opacity: nasce * 0.7 * (1 - queima) * inteira,
        }} />

        <div
          style={{
            position: "absolute", left: LX * S, top: (CY - 60) * S,
            width: LW * S, textAlign: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: fsGrav,
            letterSpacing: 1.5 * S, color: KIN.paper,
            textShadow: "0 0 2px #000, 0 0 8px #000",
            opacity: nasce * (quebra ? Math.max(0, 1 - tEspalha * 2.2) : 1),
            whiteSpace: "nowrap",
          }}
        >
          {gravacao}
        </div>

        {gravacaoFinal ? (
          <div
            style={{
              position: "absolute", left: (CX - MINI_W / 2) * S, top: (MINI_Y + 24) * S,
              width: MINI_W * S, textAlign: "center",
              fontFamily: SANS, fontWeight: 800, fontSize: fsMini,
              letterSpacing: 1.2 * S, color: corFinal,
              textShadow: "0 0 2px #000, 0 0 8px #000",
              opacity: Math.min(1, miniP * 1.8),
              whiteSpace: "nowrap",
            }}
          >
            {gravacaoFinal}
          </div>
        ) : null}

        {carimbo && beatCarimbo > 0 ? (
          <div
            style={{
              position: "absolute", left: (CX - 310) * S, top: CARIMBO_Y * S,
              width: 620 * S, height: CARIMBO_H * S,
              display: "flex", alignItems: "center", justifyContent: "center",
              border: `${5 * S}px solid ${corCarimbo}`, borderRadius: 8 * S,
              background: "rgba(12,15,21,0.5)",
              opacity: interpolate(carP, [0, 0.25], [0, 1], clamp),
              transform: `rotate(-3.4deg) scale(${interpolate(carP, [0, 0.5, 1], [2.1, 1.06, 1], clamp)})`,
              boxShadow: `0 0 ${34 * S}px ${corCarimbo}55`,
            }}
          >
            <div style={{
              fontFamily: SANS, fontWeight: 800, fontSize: fsCar, letterSpacing: 6 * S,
              color: corCarimbo, textShadow: "0 0 2px #000, 0 0 8px #000", whiteSpace: "nowrap",
            }}>
              {carimbo}
            </div>
          </div>
        ) : null}

        {rodape ? (
          <div
            style={{
              position: "absolute", left: 0, top: RODAPE_Y * S, width: VW, textAlign: "center",
              fontFamily: SANS, fontWeight: 600, fontSize: fsRod, color: KIN.paper,
              opacity: rodapeOp,
              transform: `translateY(${interpolate(rodapeOp, [0, 1], [14 * S, 0], clamp)}px)`,
              textShadow: "0 0 2px #000, 0 0 6px #000", whiteSpace: "nowrap",
            }}
          >
            {rodape}
          </div>
        ) : null}

        {carimbo && beatCarimbo > 0 ? (
          <div style={{ position: "absolute", left: CX * S, top: (CARIMBO_Y + CARIMBO_H / 2) * S, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={beatCarimbo}
              colors={[corCarimbo, corRuina]} count={14} spread={190 * S} />
          </div>
        ) : null}
      </div>

      <Flash opacity={i1.flash * (canto ? 0.4 : 0.8)} color={corTrinca}
        at={`${frameOffX + CX * S}px ${frameOffY + CY * S}px`} />
      <Flash opacity={i2.flash} color={corCarimbo}
        at={`${frameOffX + CX * S}px ${frameOffY + (CARIMBO_Y + CARIMBO_H / 2) * S}px`} />
    </AbsoluteFill>
  );
};

export const leiConsensoDefaults: Props = {
  mode: "estilhaca",
  gravacao: "US$ 600 /kWh",
  gravacaoFinal: "US$ 80 /kWh",
  placa: "LEI",
  carimbo: "COMBINADO",
  rodape: "o preço que te travou também é combinado",
  impactFrame: 12,
  beatQueima: 111,
  beatCarimbo: 150,
  durF: 255,
  scale: 1.42,
  corPedra: "#2A3340",
  corAresta: "#586377",
  corTrinca: KIN.red,
  corPlaca: "#5A6172",
  corPlacaTexto: "#C6CDDA",
  corFinal: KIN.cyan,
  corCarimbo: KIN.gold,
  corRuina: "#5A6172",
  scrim: false,
  scrimCx: 85,
  scrimCy: 14,
  scrimRx: 24,
  scrimRy: 17,
  transparent: false,
  anchor: "center",
};

export const calcLeiConsenso = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 255)),
});
