import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  CASO,
  CardCaso,
  CasoDefs,
  ENTALHE,
  Fenda,
  LACRE_TAM,
  Lacre,
  TRILHO_N,
  Trilho,
  borraoCaso,
  glowCaso,
  piscaFenda,
  poseCaso,
} from "./casoTicket";
import { Avatar, Bolha, GEO, Lane, LaneGeo, MORTO, leque } from "./avatarHumanoXIa";
import { transf } from "./trioAgentesLoja";

export const oCasoNascePelaFendaSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  transparent: z.boolean(),
  fadeInF: z.number(),
  fadeOutF: z.number(),

  fase: z.enum(["racha", "ramo"]),

  scrimOp: z.number(),
  scrimX: z.number(), scrimY: z.number(), scrimW: z.number(), scrimH: z.number(),
  fadeL: z.number(), fadeR: z.number(), fadeT: z.number(), fadeB: z.number(),

  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),

  telaPx: z.number(),

  cadenciaF: z.number(),

  laneYF: z.number(), laneX0F: z.number(), noXF: z.number(),
  fendaXF: z.number(), fendaBaseF: z.number(),

  muroXF: z.number(), muroTopoF: z.number(), muroBaseF: z.number(), muroPx: z.number(),
  railYF: z.number(),
  travaWpx: z.number(), travaHpx: z.number(),
  travaY0F: z.number(), travaY1F: z.number(), travaY2F: z.number(), travaY3F: z.number(),
  fMuro: z.number(), fInvesteA: z.number(), fInvesteB: z.number(), fTrilho: z.number(),
  fTrava1: z.number(), fTrava2: z.number(), fTrava3: z.number(), fRacha: z.number(),

  cardXF: z.number(), cardYF: z.number(), cardEsc: z.number(),
  avatarXF: z.number(), avatarTam: z.number(),
  fRamo: z.number(), fEnche: z.number(), passoEncheF: z.number(),
  fAvatar: z.number(), fBolha: z.number(), fVolta: z.number(), fPico: z.number(),

  corIa: z.string(), corCaso: z.string(), corAlerta: z.string(), corFenda: z.string(),
});
export type OCasoNascePelaFendaProps = z.infer<typeof oCasoNascePelaFendaSchema>;

export const oCasoNascePelaFendaDefaults: OCasoNascePelaFendaProps = {
  durF: 312,
  impactFrame: 12,
  transparent: true,
  fadeInF: 5,
  fadeOutF: 8,
  fase: "racha",

  scrimOp: 0.86,
  scrimX: 1560, scrimY: 0, scrimW: 360, scrimH: 568,
  fadeL: 78, fadeR: 0, fadeT: 0, fadeB: 68,

  zonaX: 1600, zonaY: 40, zonaW: 300, zonaH: 476,

  telaPx: 3.2,
  cadenciaF: 12,

  laneYF: 0.7563, laneX0F: 0.15, noXF: 0.6067,
  fendaXF: 0.6067, fendaBaseF: 0.983,

  muroXF: 0.6667, muroTopoF: 0.294, muroBaseF: 0.977, muroPx: 10,
  railYF: 0.126,
  travaWpx: 150, travaHpx: 40,
  travaY0F: 0.21, travaY1F: 0.609, travaY2F: 0.483, travaY3F: 0.357,
  fMuro: 70, fInvesteA: 103, fInvesteB: 136, fTrilho: 152,
  fTrava1: 183, fTrava2: 223, fTrava3: 248, fRacha: 272,

  cardXF: 0.4625, cardYF: 0.3111, cardEsc: 1,
  avatarXF: 0.215, avatarTam: 76,
  fRamo: 12, fEnche: 41, passoEncheF: 5,
  fAvatar: 98, fBolha: 130, fVolta: 138, fPico: 157,

  corIa: KIN.cyan, corCaso: KIN.gold, corAlerta: KIN.red, corFenda: KIN.paper,
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (frame: number, at: number, dur: number, easing?: (t: number) => number) =>
  interpolate(frame - at, [0, Math.max(1, dur)], [0, 1], easing ? { ...clamp, easing } : clamp);

const hex = (c: string) => [
  parseInt(c.slice(1, 3), 16),
  parseInt(c.slice(3, 5), 16),
  parseInt(c.slice(5, 7), 16),
];

const misturaRGB = (A: number[], B: number[], t: number) => {
  const u = c01(t);
  return A.map((k, i) => Math.round(k + (B[i] - k) * u));
};
const rgb = (v: number[]) => `rgb(${v[0]},${v[1]},${v[2]})`;

type P = { x: number; y: number };
const quad = (a: P, b: P, c: P, t: number): P => {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * b.x + t * t * c.x,
    y: u * u * a.y + 2 * u * t * b.y + t * t * c.y,
  };
};

export const MotionOCasoNascePelaFenda: React.FC<OCasoNascePelaFendaProps> = ({
  durF, impactFrame, transparent, fadeInF, fadeOutF, fase,
  scrimOp, scrimX, scrimY, scrimW, scrimH, fadeL, fadeR, fadeT, fadeB,
  zonaX, zonaY, zonaW, zonaH, telaPx, cadenciaF,
  laneYF, laneX0F, noXF, fendaXF, fendaBaseF,
  muroXF, muroTopoF, muroBaseF, muroPx, railYF, travaWpx, travaHpx,
  travaY0F, travaY1F, travaY2F, travaY3F,
  fMuro, fInvesteA, fInvesteB, fTrilho, fTrava1, fTrava2, fTrava3, fRacha,
  cardXF, cardYF, cardEsc, avatarXF, avatarTam,
  fRamo, fEnche, passoEncheF, fAvatar, fBolha, fVolta, fPico,
  corIa, corCaso, corAlerta, corFenda,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entra = fadeInF > 0 ? c01(interpolate(frame, [0, fadeInF], [0, 1], clamp)) : 1;
  const sai = fadeOutF > 0 ? c01(interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp)) : 1;
  const fade = entra * sai;

  const pose = poseCaso({ x: zonaX, y: zonaY, w: zonaW, h: zonaH });
  const esc = pose.escala;
  const Lx = (f: number) => (zonaX + f * zonaW - pose.x) / esc;
  const Ly = (f: number) => (zonaY + f * zonaH - pose.y) / esc;
  const px = (n: number) => n / esc;
  const sw = px(telaPx);
  const GL = glowCaso("ocnf");
  const BL = borraoCaso("ocnf");

  const racha = fase === "racha";

  const rampaScrim = fase === "racha" ? 0.75 + 0.25 * prog(frame, 0, fTrilho) : 1;

  const laneY = Ly(laneYF);
  const laneX0 = Lx(laneX0F);
  const laneX1 = Lx(noXF);
  const lane: LaneGeo = { x1: laneX0, y1: laneY, x2: laneX1, y2: laneY };

  const tLane = 1;
  const uTip = racha
    ? interpolate(frame, [0, fMuro], [0.06, 1], { ...clamp, easing: SUCK })
    : 1;

  const investe = (at: number, ampPx: number) =>
    interpolate(frame - at, [0, 4, 7, 13], [0, px(ampPx), -px(4), 0], clamp);
  const freada = interpolate(frame - fMuro, [0, 3, 8, 16], [0, -px(4), px(1.5), 0], clamp);
  const empurra = racha ? freada + investe(fInvesteA, 9) + investe(fInvesteB, 5) : 0;

  const noX = (racha ? laneX0 + (laneX1 - laneX0) * uTip : laneX1) + empurra;

  const travasF = [fTrava1, fTrava2, fTrava3];
  const travadas = racha ? travasF.filter((f) => frame >= f + 9).length : 0;
  const degraus = racha ? (frame >= fInvesteB + 4 ? 1 : 0) + travadas : 0;

  const esfria = racha ? prog(frame, 0, 8) : 1;
  const corNo = rgb(misturaRGB(misturaRGB(hex(corCaso), hex(corIa), esfria), hex(MORTO), degraus * 0.18));

  const fFim = racha ? fRacha : durF;
  const forca = c01(1 - degraus * 0.22);
  const anelIdx = Math.floor(Math.min(frame, fFim) / cadenciaF);
  const aneis = [anelIdx, anelIdx - 1].map((k) => {
    const nasceu = k * cadenciaF;
    const u = prog(Math.min(frame, fFim), nasceu, cadenciaF * 1.6, SUCK);
    return { r: px(9) + px(26) * forca * u, op: (1 - u) * 0.5 * forca };
  });

  const abre = racha ? prog(frame, fRacha, 8, SUCK) : 1;
  const fechaRamo = racha ? 0 : 0.4 * prog(frame, fPico, 6, SUCK);
  const aberta = c01(abre * (1 - fechaRamo));
  const fendaX = Lx(fendaXF);
  const uFenda = (fendaX - laneX0) / (laneX1 - laneX0);

  const desdeRacha = racha ? frame - fRacha - 8 : frame;
  const brilhoFenda = racha
    ? desdeRacha < 8
      ? piscaFenda(desdeRacha, 8)
      : desdeRacha < 20
        ? piscaFenda(desdeRacha - 8, 12)
        : piscaFenda(desdeRacha - 20, 18)
    : piscaFenda(frame, 34);

  const crackTop = laneY - px(racha ? 14 : 20);
  const crackBot = Ly(fendaBaseF);
  const tCrack = racha ? prog(frame, fRacha, 10, SUCK) : 1;
  const crackY = crackTop + (crackBot - crackTop) * tCrack;
  const zig = px(5);
  const crackD =
    `M ${fendaX.toFixed(1)} ${crackTop.toFixed(1)} ` +
    `L ${(fendaX + zig).toFixed(1)} ${(crackTop + (crackBot - crackTop) * 0.3).toFixed(1)} ` +
    `L ${(fendaX - zig * 0.7).toFixed(1)} ${(crackTop + (crackBot - crackTop) * 0.62).toFixed(1)} ` +
    `L ${fendaX.toFixed(1)} ${crackBot.toFixed(1)}`;

  const imp = useImpact(frame, fps, impactFrame, { shake: 2.0, pulse: 0.02, flashDur: 9 });
  const picoF = racha ? fRacha : fPico;
  const pico = useImpact(frame, fps, picoF, { shake: racha ? 5 : 3, pulse: 0.05, flashDur: 10 });
  const flashCor = racha ? corAlerta : corCaso;
  const flashOp = c01(interpolate(frame, [picoF - 1, picoF, picoF + 8], [0, 0.85, 0], clamp));
  const flashXY = racha ? { x: noX, y: laneY } : { x: fendaX, y: laneY };

  const muroX = Lx(muroXF);
  const muroTopo = Ly(muroTopoF);
  const muroBase = Ly(muroBaseF);
  const tMuro = racha ? prog(frame, fMuro, 6, SUCK) : 0;
  const tTrilho = racha ? prog(frame, fTrilho, 10, SUCK) : 0;

  const railY = Ly(railYF);
  const alvosF = [travaY1F, travaY2F, travaY3F];
  const travas = travasF.map((f, i) => {
    const q = prog(frame, f, 9, SUCK);
    if (q <= 0.001) return null;
    const y0 = Ly(travaY0F);
    const alvo = Ly(alvosF[i]);
    const ric = interpolate(frame - (f + 9), [0, 3, 8], [0, -px(3), 0], clamp);
    return { y: y0 + (alvo - y0) * q + ric, q, estala: c01(prog(frame, f + 8, 4)) };
  });
  const ultima = travasF.reduce((acc, f, i) => (frame >= f + 7 ? i : acc), -1);
  const snapTrilho = ultima >= 0 ? prog(frame, travasF[ultima] + 7, 6, SNAP) : 0;

  const cardX = Lx(cardXF);
  const cardY = Ly(cardYF);
  const tCard = racha ? 0 : prog(frame, fRamo + 8, 9, SNAP);
  const ricCard = racha ? 0 : interpolate(frame - (fRamo + 17), [0, 3, 9], [0, -px(4), 0], clamp);
  const R0: P = { x: fendaX, y: laneY };
  const R2: P = { x: cardX + (CASO.w * cardEsc) / 2 - px(16), y: cardY + (CASO.h * cardEsc) / 2 };
  const R1: P = { x: fendaX, y: R2.y };
  const tRamo = racha ? 0 : prog(frame, fRamo, 10, SUCK);
  const ramoD = `M ${R0.x.toFixed(1)} ${R0.y.toFixed(1)} Q ${R1.x.toFixed(1)} ${R1.y.toFixed(1)} ${R2.x.toFixed(1)} ${R2.y.toFixed(1)}`;
  const avX = Lx(avatarXF);
  const tAv = racha ? 0 : prog(frame, fAvatar, 8, SUCK);
  const avY = cardY - px(60) * (1 - tAv);
  const giroLacre = racha ? 0 : c01(prog(frame, fAvatar + 6, 5, SNAP));
  const uBolha = racha ? -1 : prog(frame, fBolha, 9, SUCK);
  const lacreX = cardX - (CASO.w * cardEsc) / 2;
  const bolha = { x: avX + (lacreX - avX) * uBolha, y: avY + (cardY - avY) * uBolha };
  const uVolta = racha ? -1 : prog(frame, fVolta, fPico - fVolta, SUCK);
  const pulsoVolta = quad(R0, R1, R2, 1 - uVolta);
  const tracosCard = [0, 1, 2].map((i) => prog(frame, fEnche + i * passoEncheF, 7, SUCK));

  const teto = (v: number) => Math.max(-4, Math.min(4, v));
  const shakeX = teto(imp.shakeX + pico.shakeX);
  const shakeY = teto(imp.shakeY + pico.shakeY);
  const noR = px(13) * (1 + imp.pulse + pico.pulse * (racha ? 1 : 0.3));
  const bracos = leque(GEO.no.bracos, 0, 0, noR * 1.9, Math.PI * 1.25, -Math.PI * 0.62);
  const baseBracos = leque(GEO.no.bracos, 0, 0, noR * 1.04, Math.PI * 1.25, -Math.PI * 0.62);
  const correndo = racha && frame < fMuro - 2;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={scrimX} y={scrimY} w={scrimW} h={scrimH}
        fadeL={fadeL} fadeR={fadeR} fadeT={fadeT} fadeB={fadeB}
        op={scrimOp * fade * rampaScrim}
      />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <CasoDefs id="ocnf" std={3.4} borrao={9} />
        <defs>
          <radialGradient id="ocnf-flash">
            <stop offset="0%" stopColor={flashCor} stopOpacity={0.95} />
            <stop offset="55%" stopColor={flashCor} stopOpacity={0.28} />
            <stop offset="100%" stopColor={flashCor} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g opacity={fade} transform={`translate(${shakeX.toFixed(2)},${shakeY.toFixed(2)})`}>
          <g transform={transf(pose)}>
            {racha && tMuro > 0.01 && (
              <g opacity={Math.min(1, tMuro * 2)}>
                <rect
                  x={muroX - px(muroPx) / 2}
                  y={muroTopo}
                  width={px(muroPx)}
                  height={(muroBase - muroTopo) * tMuro}
                  rx={px(2)}
                  fill={corCaso}
                  fillOpacity={0.5}
                  stroke={corCaso}
                  strokeWidth={sw * 0.8}
                  filter={GL}
                />
              </g>
            )}

            {racha && tTrilho > 0.01 && (
              <g transform={`translate(${Lx(0.01).toFixed(1)} ${(railY - ENTALHE.h / 2).toFixed(1)})`}>
                <Trilho
                  x={0}
                  y={0}
                  n={TRILHO_N}
                  ocupados={0}
                  aceso={ultima}
                  snap={snapTrilho}
                  t={tTrilho}
                  sw={sw}
                  cor={corCaso}
                  filtro={GL}
                />
              </g>
            )}

            {racha &&
              travas.map((t, i) =>
                !t ? null : (
                  <g key={`tr${i}`} opacity={Math.min(1, t.q * 2.2)}>
                    <rect
                      x={muroX - px(travaWpx) / 2}
                      y={t.y - px(travaHpx) / 2}
                      width={px(travaWpx)}
                      height={px(travaHpx)}
                      rx={px(5)}
                      fill={corCaso}
                      fillOpacity={0.16}
                      stroke={corCaso}
                      strokeWidth={sw * 1.05}
                      filter={t.q > 0.98 ? GL : BL}
                    />
                    <Lacre
                      x={muroX + px(travaWpx) / 2 - px(17)}
                      y={t.y}
                      estado={1}
                      estala={0}
                      tam={px(34)}
                      cor={corCaso}
                      op={Math.min(1, t.q * 2)}
                      filtro={t.estala > 0.5 ? GL : undefined}
                    />
                  </g>
                ),
              )}

            {!racha && tRamo > 0.01 && (
              <path
                d={ramoD}
                fill="none"
                stroke={corIa}
                strokeWidth={sw * 0.95}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={`${tRamo.toFixed(3)} 1`}
                opacity={0.92}
                filter={GL}
              />
            )}

            {!racha && tAv > 0.01 && (
              <Avatar
                x={avX}
                y={avY}
                tam={px(avatarTam)}
                estado="acesa"
                dono="humano"
                t={tAv}
                sw={sw * 0.85}
                respiro={frame / 46}
                filtro={GL}
              />
            )}

            {!racha && tCard > 0.01 && (
              <g transform={`translate(0 ${ricCard.toFixed(2)})`}>
                <CardCaso
                  x={cardX}
                  y={cardY}
                  estado="abre"
                  t={tCard}
                  escala={cardEsc}
                  sw={sw}
                  filtro={GL}
                />
                <g strokeLinecap="round">
                  {tracosCard.map((t, i) =>
                    t <= 0.01 ? null : (
                      <path
                        key={`tc${i}`}
                        d={
                          `M ${(cardX - (CASO.w * cardEsc) / 2 + px(22)).toFixed(1)} ` +
                          `${(cardY + (i - 1) * px(21)).toFixed(1)} h ` +
                          `${((CASO.w * cardEsc - px(56)) * (0.92 - i * 0.17) * t).toFixed(1)}`
                        }
                        stroke={i === 2 ? corAlerta : corCaso}
                        strokeWidth={sw * (i === 2 ? 1.35 : 1.15)}
                        opacity={Math.min(1, t * 1.6)}
                      />
                    ),
                  )}
                </g>
                <g transform={`rotate(${(-30 * giroLacre).toFixed(1)} ${lacreX.toFixed(1)} ${cardY.toFixed(1)})`}>
                <Lacre
                  x={lacreX}
                  y={cardY}
                  estado={1}
                  estala={giroLacre * 0.48}
                  tam={px(LACRE_TAM * 0.78)}
                  cor={corCaso}
                  op={Math.min(1, tCard * 1.6)}
                  filtro={GL}
                />
                </g>
              </g>
            )}

            {!racha && uBolha > 0.01 && uBolha < 0.995 && (
              <Bolha x={bolha.x} y={bolha.y} r={px(9)} cor={corCaso} op={0.95} filtro={GL} />
            )}

            <Lane
              x1={lane.x1}
              y1={lane.y1}
              x2={lane.x2}
              y2={lane.y2}
              estado="acesa"
              t={tLane}
              fenda={aberta}
              fendaU={uFenda}
              sw={sw * 1.45}
              filtro={GL}
            />

            {aneis.map((a, i) =>
              a.op <= 0.01 ? null : (
                <circle
                  key={`an${i}`}
                  cx={noX}
                  cy={laneY}
                  r={a.r}
                  fill="none"
                  stroke={corNo}
                  strokeWidth={sw * 0.8}
                  opacity={a.op}
                />
              ),
            )}

            <g transform={`translate(${noX.toFixed(2)} ${laneY.toFixed(2)})`} filter={correndo ? BL : GL}>
              <circle r={noR} fill={corNo} fillOpacity={0.16} stroke={corNo} strokeWidth={sw} />
              <g fill="none" stroke={corNo} strokeWidth={sw * 0.62} strokeLinecap="round" opacity={0.85}>
                {bracos.map((p, i) => (
                  <path
                    key={`br${i}`}
                    d={`M ${baseBracos[i].x.toFixed(1)} ${baseBracos[i].y.toFixed(1)} L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`}
                  />
                ))}
              </g>
              <circle r={Math.max(px(1.6), noR * 0.2)} fill={corNo} />
            </g>

            {aberta > 0.02 && (
              <>
                <path
                  d={crackD}
                  fill="none"
                  stroke={corFenda}
                  strokeWidth={sw * 0.85}
                  strokeLinecap="round"
                  opacity={0.55 + 0.45 * brilhoFenda}
                  pathLength={1}
                  strokeDasharray={`${tCrack.toFixed(3)} 1`}
                  filter={GL}
                />
                {racha && tCrack < 0.99 && tCrack > 0.02 && (
                  <circle cx={fendaX} cy={crackY} r={px(4)} fill={corFenda} opacity={0.9} filter={GL} />
                )}
              </>
            )}
            <Fenda
              l={lane}
              u={uFenda}
              t={aberta}
              solda={0}
              brilho={brilhoFenda}
              estilhaco={racha ? prog(frame, fRacha, 11, SUCK) : 0}
              sw={sw}
              cor={corFenda}
              op={aberta > 0.02 ? 1 : 0}
              filtro={GL}
            />

            {!racha && uVolta > 0.01 && uVolta < 0.995 && (
              <g opacity={0.95}>
                <circle cx={pulsoVolta.x} cy={pulsoVolta.y} r={px(13)} fill={corCaso} opacity={0.16} />
                <circle cx={pulsoVolta.x} cy={pulsoVolta.y} r={px(6)} fill={corCaso} filter={GL} />
              </g>
            )}

            {flashOp > 0.01 && (
              <circle
                cx={flashXY.x}
                cy={flashXY.y}
                r={px(86)}
                fill="url(#ocnf-flash)"
                opacity={flashOp}
                style={{ mixBlendMode: "screen" }}
              />
            )}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
