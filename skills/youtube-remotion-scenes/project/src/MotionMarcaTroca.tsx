import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const marcaTrocaSchema = z.object({
  marcas: z.string(),
  slotMarca: z.string(),
  slotCaso: z.string(),
  casoA: z.string(),
  casoB: z.string(),
  saidaFraca: z.string(),
  saidaForte: z.string(),
  veredito: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  transparent: z.boolean(),
  scale: z.number(),
});
type Props = z.infer<typeof marcaTrocaSchema>;

const SLOT_L = 200, SLOT_W = 680, SLOT_H = 190;
const MARCA_T = 230, CASO_T = 590;
const MARCA_CY = MARCA_T + SLOT_H / 2;
const CASO_CY = CASO_T + SLOT_H / 2;
const JX = 1130, JY = 505;
const CARD_L = 1230, CARD_T = 345, CARD_W = 620, CARD_H = 320;
const CARD_CX = CARD_L + CARD_W / 2;
const CARD_CY = CARD_T + CARD_H / 2;
const TRUNK_X = CARD_L - 8;

const ROT_START = 24;
const ALVO = 16;
const SWAP_DUR = 7;

const qbez = (p0: number[], p1: number[], p2: number[], t: number) => {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
};
const PA0 = [SLOT_L + SLOT_W, MARCA_CY], PA1 = [1040, MARCA_CY], PA2 = [JX, JY];
const PB0 = [SLOT_L + SLOT_W, CASO_CY], PB1 = [1040, CASO_CY], PB2 = [JX, JY];

const onRail = (p0: number[], p1: number[], p2: number[], q: number) => {
  if (q <= 0.74) return qbez(p0, p1, p2, q / 0.74);
  const s = (q - 0.74) / 0.26;
  return [JX + (TRUNK_X - JX) * s, JY];
};

export const MotionMarcaTroca: React.FC<Props> = ({
  marcas, slotMarca, slotCaso, casoA, casoB, saidaFraca, saidaForte, veredito,
  impactFrame, durF, color, transparent, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.4, pulse: 0.05, flashDur: 9,
  });

  const nomes = marcas.split("|").map((s) => s.trim()).filter(Boolean);
  const s = Math.max(0.2, scale);
  const minFs = PISO / s;

  const janela = Math.max(ALVO, impactFrame - 14 - ROT_START);

  let nSwaps = Math.min(6, Math.max(2, Math.round(janela / ALVO)));
  if (nomes.length && nSwaps % nomes.length === 0) nSwaps -= 1;
  const PERIOD = janela / nSwaps;
  const kNow = frame < ROT_START ? 0 : Math.min(nSwaps, Math.floor((frame - ROT_START) / PERIOD) + 1);
  const lastSwapF = ROT_START + (kNow - 1) * PERIOD;
  const swapP = kNow === 0 ? 1 : interpolate(frame - lastSwapF, [0, SWAP_DUR], [0, 1], { ...clamp, easing: SNAP });
  const idxOut = nomes.length ? (kNow - 1 + nomes.length) % nomes.length : 0;
  const idxIn = nomes.length ? kNow % nomes.length : 0;

  const nasce = (d: number) => spring({ frame: frame - d, fps, config: { damping: 13, mass: 0.5, stiffness: 195 } });
  const opAt = (d: number) => interpolate(frame - d, [0, 4], [0, 1], clamp);

  const nMarca = nasce(0), nCaso = nasce(3), nRail = opAt(7), nCard = nasce(5);
  const oMarca = opAt(0), oCaso = opAt(3), oCard = opAt(5);

  const casoSwapAt = Math.max(10, impactFrame - 7);
  const cart = spring({ frame: frame - casoSwapAt, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
  const trocou = frame >= casoSwapAt;

  const vira = impactFrame - 4;
  const boom = spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } });
  const explode = frame >= vira;

  const engole = interpolate(frame - vira, [0, 6], [0, 1], { ...clamp, easing: SUCK });
  const forte = interpolate(frame - vira - 2, [0, 9], [0, 1], { ...clamp, easing: SNAP });

  const apaga = interpolate(frame - vira - 6, [0, 14], [0, 1], clamp);

  const dots: { x: number; y: number; op: number; hot: boolean }[] = [];
  let ring = 0;
  for (let i = 0; i < nSwaps; i++) {
    const st = ROT_START + i * PERIOD + 2;
    const q = interpolate(frame - st, [0, 13], [0, 1], { ...clamp, easing: OUT });
    if (frame >= st && frame <= st + 13) {
      const [x, y] = onRail(PA0, PA1, PA2, q);
      dots.push({ x, y, op: interpolate(q, [0, 0.15, 0.92, 1], [0, 1, 1, 0], clamp), hot: false });
    }
    const arr = st + 13;
    if (frame >= arr && frame <= arr + 12) ring = Math.max(ring, interpolate(frame - arr, [0, 12], [0, 1], clamp));
  }
  const hotQ = interpolate(frame - casoSwapAt, [0, 7], [0, 1], { ...clamp, easing: SUCK });
  if (frame >= casoSwapAt && frame <= casoSwapAt + 7) {
    const [x, y] = onRail(PB0, PB1, PB2, hotQ);
    dots.push({ x, y, op: 1, hot: true });
  }

  const maxMarca = Math.max(1, ...nomes.map((n) => n.length));
  const fsMarca = fit(maxMarca, SLOT_W - 60, minFs, 76, 0.62);
  const fsCaso = fit(Math.max(casoA.length, casoB.length), SLOT_W - 56, minFs, 58, 0.58);

  const fsSaida = fit(Math.max(saidaFraca.length, saidaForte.length), CARD_W - 64, minFs, 62, 0.68);
  const fsVer = fit(veredito.length, 1240, minFs, 46, 0.55);
  const fsTag = Math.max(minFs, 30);

  const op = interpolate(frame, [1, 9, durF - 10, durF - 2], [0, 1, 1, 0], clamp);
  const halo = transparent
    ? "0 0 3px #000, 0 0 10px rgba(0,0,0,0.92), 0 6px 18px rgba(0,0,0,0.95)"
    : "0 4px 20px rgba(0,0,0,0.85)";

  const outColor = explode ? color : KIN.ink;

  const tag = (t: string, cor: string): React.CSSProperties => ({
    color: cor, fontWeight: 800, fontSize: fsTag, letterSpacing: 3,
    textShadow: halo, whiteSpace: "nowrap",
  });

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg,
      fontFamily: SANS, opacity: op,
      transform: `translate(${shakeX}px, ${shakeY}px)`,
      justifyContent: "center", alignItems: "center", overflow: "hidden",
    }}>
      {!transparent && <Vignette color={color} />}

      <div style={{ width: 1920, height: 1080, position: "relative", transform: `scale(${s * (1 + pulse)})` }}>

        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: nRail }}>
          {[[PA0, PA1, PA2, KIN.ink, apaga], [PB0, PB1, PB2, trocou ? color : KIN.ink, 0]].map(
            ([p0, p1, p2, c, dim]: any, i) => (
              <g key={i} opacity={1 - dim * 0.72}>
                <path d={`M${p0[0]},${p0[1]} Q${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`}
                  fill="none" stroke={c} strokeOpacity={0.15} strokeWidth={20} strokeLinecap="round" />
                <path d={`M${p0[0]},${p0[1]} Q${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`}
                  fill="none" stroke={c} strokeOpacity={0.7} strokeWidth={3.5} strokeLinecap="round"
                  strokeDasharray="14 12" strokeDashoffset={-frame * 2.4} />
              </g>
            ))}
          <line x1={JX} y1={JY} x2={TRUNK_X - 26} y2={JY}
            stroke={explode ? color : KIN.ink} strokeOpacity={0.16} strokeWidth={22} strokeLinecap="round" />
          <line x1={JX} y1={JY} x2={TRUNK_X - 26} y2={JY}
            stroke={explode ? color : KIN.ink} strokeOpacity={0.8} strokeWidth={4} strokeLinecap="round" />
          <polygon points={`${TRUNK_X},${JY} ${TRUNK_X - 30},${JY - 17} ${TRUNK_X - 30},${JY + 17}`}
            fill={explode ? color : KIN.ink} opacity={0.92} />
          <circle cx={JX} cy={JY} r={11} fill={explode ? color : KIN.ink} opacity={0.9} />
        </svg>

        {dots.map((d, i) => (
          <div key={i} style={{
            position: "absolute", left: d.x, top: d.y, transform: "translate(-50%,-50%)",
            width: d.hot ? 26 : 16, height: d.hot ? 26 : 16, borderRadius: "50%",
            background: d.hot ? color : KIN.ink, opacity: d.op,
            boxShadow: `0 0 ${d.hot ? 42 : 16}px ${d.hot ? color : KIN.ink}`,
          }} />
        ))}

        <div style={{ position: "absolute", left: SLOT_L, top: MARCA_T - 48, opacity: opAt(0) * (1 - apaga * 0.6) }}>
          <span style={tag(slotMarca, KIN.ink)}>{slotMarca}</span>
        </div>
        <div style={{
          position: "absolute", left: SLOT_L, top: MARCA_T, width: SLOT_W, height: SLOT_H,
          borderRadius: 20, border: `3px solid ${KIN.ink}`,
          background: `linear-gradient(160deg, ${KIN.ink}1C, ${KIN.bg}55)`,
          boxShadow: `0 0 26px ${KIN.ink}30`,
          overflow: "hidden", perspective: 900,
          display: "flex", alignItems: "center", justifyContent: "center",
          opacity: oMarca * (1 - apaga * 0.62),
          filter: `grayscale(${apaga})`,
          transform: `scale(${interpolate(nMarca, [0, 0.6, 1], [0.72, 1.04, 1])})`,
        }}>
          {kNow > 0 && swapP < 1 && (
            <div style={{
              position: "absolute", color: "#fff", fontWeight: 800, fontSize: fsMarca,
              textShadow: halo, whiteSpace: "nowrap",
              transform: `translateY(${-swapP * 78}px) rotateX(${swapP * 74}deg) scale(${1 - swapP * 0.18})`,
              opacity: 1 - swapP, filter: `blur(${swapP * 5}px)`,
            }}>{nomes[idxOut]}</div>
          )}
          <div style={{
            position: "absolute", color: "#fff", fontWeight: 800, fontSize: fsMarca,
            textShadow: halo, whiteSpace: "nowrap",
            transform: `translateY(${(1 - swapP) * 78}px) rotateX(${-(1 - swapP) * 74}deg) scale(${0.82 + swapP * 0.18})`,
            opacity: swapP, filter: `blur(${(1 - swapP) * 5}px)`,
          }}>{nomes[idxIn]}</div>
        </div>

        <div style={{ position: "absolute", left: SLOT_L, top: CASO_T - 48, opacity: opAt(3) }}>
          <span style={tag(slotCaso, trocou ? color : KIN.cyan)}>{slotCaso}</span>
        </div>
        <div style={{
          position: "absolute", left: SLOT_L, top: CASO_T, width: SLOT_W, height: SLOT_H,
          borderRadius: 20,
          border: `${trocou ? 4 : 3}px solid ${trocou ? color : KIN.cyan}`,
          background: `linear-gradient(160deg, ${trocou ? color : KIN.cyan}${trocou ? "38" : "1E"}, ${KIN.bg}55)`,
          boxShadow: `0 0 ${trocou ? 30 + cart * 62 : 30}px ${trocou ? color : KIN.cyan}${trocou ? "AA" : "44"}`,
          overflow: "hidden",
          display: "flex", alignItems: "center", justifyContent: "center",
          opacity: oCaso,
          transform: `scale(${interpolate(nCaso, [0, 0.6, 1], [0.72, 1.04, 1]) + (trocou ? interpolate(cart, [0, 0.4, 1], [0, 0.06, 0]) : 0)})`,
        }}>
          {cart < 0.98 && (
            <div style={{
              position: "absolute", color: "#fff", fontWeight: 800, fontSize: fsCaso,
              textShadow: halo, whiteSpace: "nowrap", textAlign: "center",
              transform: `translateX(${cart * 520}px) scale(${1 - cart * 0.3})`,
              opacity: 1 - cart, filter: `blur(${cart * 6}px)`,
            }}>{casoA}</div>
          )}
          {trocou && (
            <div style={{
              position: "absolute", color: "#fff", fontWeight: 800, fontSize: fsCaso,
              textShadow: halo, whiteSpace: "nowrap", textAlign: "center",
              transform: `translateX(${(1 - cart) * -560}px) scale(${0.9 + cart * 0.1})`,
              opacity: interpolate(cart, [0, 0.2], [0, 1], clamp),
              filter: `blur(${(1 - cart) * 7}px)`,
            }}>{casoB}</div>
          )}
        </div>

        {ring > 0 && ring < 1 && !explode && (
          <div style={{

            position: "absolute", left: CARD_CX, top: CARD_CY, transform: `translate(-50%,-50%) scale(${1.035 + ring * 0.2})`,
            width: CARD_W, height: CARD_H, borderRadius: 24,
            border: `3px solid ${KIN.ink}`, opacity: Math.sin(ring * Math.PI) * 0.6, pointerEvents: "none",
          }} />
        )}
        <div style={{
          position: "absolute", left: CARD_L, top: CARD_T, width: CARD_W, height: CARD_H,
          borderRadius: 24,
          border: `${explode ? 5 : 3}px solid ${outColor}`,
          background: explode
            ? `radial-gradient(70% 70% at 50% 45%, ${color}42, ${KIN.bg}CC)`
            : `linear-gradient(160deg, ${KIN.ink}14, ${KIN.bg}77)`,
          boxShadow: explode ? `0 0 ${40 + boom * 110}px ${color}CC` : `0 0 22px ${KIN.ink}2A`,
          display: "flex", alignItems: "center", justifyContent: "center", padding: 28,
          opacity: oCard,
          transform: `scale(${interpolate(nCard, [0, 0.6, 1], [0.7, 1.05, 1])
            + (explode ? interpolate(boom, [0, 0.45, 1], [0, 0.19, 0.09], clamp) : 0)
            + (ring > 0 && ring < 1 && !explode ? Math.sin(ring * Math.PI) * 0.006 : 0)})`,
        }}>
          {engole < 0.99 && (
            <div style={{
              position: "absolute", color: KIN.ink, fontWeight: 800, fontSize: fsSaida,
              letterSpacing: 1, textAlign: "center", textShadow: halo, whiteSpace: "nowrap",
              transform: `scale(${interpolate(engole, [0, 1], [1, 0.12])})`,
              opacity: 1 - engole, filter: `blur(${engole * 5}px)`,
            }}>{saidaFraca}</div>
          )}
          {explode && (
            <div style={{
              position: "absolute", color: "#fff", fontWeight: 800, fontSize: fsSaida,
              letterSpacing: 1, textAlign: "center", whiteSpace: "nowrap",
              textShadow: `0 0 26px ${color}, 0 4px 18px rgba(0,0,0,0.9)`,
              transform: `scale(${interpolate(forte, [0, 0.55, 1], [0.6, 1.09, 1])})`,
              opacity: interpolate(forte, [0, 0.25], [0, 1], clamp),
            }}>{saidaForte}</div>
          )}
        </div>

        {frame > impactFrame + 8 && (
          <div style={{
            position: "absolute", left: 0, width: 1920, top: 906, textAlign: "center",
            opacity: interpolate(frame - impactFrame - 8, [0, 10], [0, 1], clamp),
            transform: `translateY(${interpolate(frame - impactFrame - 8, [0, 10], [26, 0], { ...clamp, easing: OUT })}px)`,
          }}>
            <div style={{
              width: interpolate(frame - impactFrame - 8, [0, 14], [0, 520], { ...clamp, easing: OUT }),
              height: 3, background: color, margin: "0 auto 22px", opacity: 0.85,
              boxShadow: `0 0 18px ${color}`,
            }} />
            <span style={{
              color: color, fontWeight: 800, fontSize: fsVer, letterSpacing: 1,
              textShadow: `0 0 22px ${color}55, 0 4px 18px rgba(0,0,0,0.9)`,
            }}>{veredito}</span>
          </div>
        )}

        <div style={{ position: "absolute", left: CARD_CX, top: CARD_CY }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]}
            spread={230} count={16} />
        </div>
      </div>

      <Flash opacity={flash} color={color} at="80% 47%" />
    </AbsoluteFill>
  );
};

export const marcaTrocaDefaults: Props = {
  marcas: "Claude|ChatGPT|Gemini",
  slotMarca: "FERRAMENTA",
  slotCaso: "CASO DE USO",
  casoA: "resumir um texto",
  casoB: "fechar cliente no WhatsApp",
  saidaFraca: "MESMO RESULTADO",
  saidaForte: "OUTRO PATAMAR",
  veredito: "a marca é intercambiável. o caso, não.",
  impactFrame: 101,
  durF: 165,
  color: KIN.gold,
  transparent: false,
  scale: 1,
};

export const calcMarcaTroca = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 165)),
});
