import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SNAP, SUCK, clamp, useImpact } from "./fx";
import { CasoDefs, Fenda, glowCaso, piscaFenda } from "./casoTicket";
import { GEO, Lane, LaneGeo, MORTO, leque, pontoNaLane } from "./avatarHumanoXIa";

export const aDemandaEntraNaFilaSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  transparent: z.boolean(),
  fadeInF: z.number(),
  fadeOutF: z.number(),

  scrimOp: z.number(),
  casingR: z.number(),
  casingBlur: z.number(),

  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),

  telaPx: z.number(),

  cadenciaF: z.number(),
  travessiaF: z.number(),

  laneYF: z.number(), laneX0F: z.number(), laneX1F: z.number(),
  fendaXF: z.number(), fendaBaseF: z.number(), fendaAbre: z.number(),

  fichaYF: z.number(), fichaW: z.number(), fichaH: z.number(),
  quedaA: z.number(), deriva: z.number(), quedaB: z.number(),

  bandejaCXF: z.number(), bandejaCYF: z.number(), bandejaW: z.number(), bandejaH: z.number(),
  bandejaEntraPx: z.number(),
  silhuetas: z.number(),
  sinalR: z.number(),

  flashR: z.number(),

  fPulsoForte: z.number(),
  fSolta: z.number(),
  fWhip: z.number(),
  fBandeja: z.number(),
  fPousa: z.number(),
  fSinal: z.number(),
  fSnap: z.number(),

  corIa: z.string(), corCaso: z.string(), corAlerta: z.string(), corFenda: z.string(),
  corCasing: z.string(),
});
export type ADemandaEntraNaFilaProps = z.infer<typeof aDemandaEntraNaFilaSchema>;

export const aDemandaEntraNaFilaDefaults: ADemandaEntraNaFilaProps = {
  durF: 126,
  impactFrame: 12,
  transparent: true,
  fadeInF: 5,
  fadeOutF: 6,

  scrimOp: 0.9,
  casingR: 4,
  casingBlur: 3,

  zonaX: 680, zonaY: 780, zonaW: 800, zonaH: 232,

  telaPx: 8,
  cadenciaF: 12,
  travessiaF: 34,

  laneYF: 0.25, laneX0F: 0.025, laneX1F: 0.955,
  fendaXF: 0.7, fendaBaseF: 0.3966, fendaAbre: 0.5,

  fichaYF: 0.4741, fichaW: 132, fichaH: 48,
  quedaA: 36, deriva: 4, quedaB: 32,

  bandejaCXF: 0.7, bandejaCYF: 0.7931, bandejaW: 340, bandejaH: 62,
  bandejaEntraPx: 90,
  silhuetas: 2,
  sinalR: 15,
  flashR: 64,

  fPulsoForte: 36,
  fSolta: 35,
  fWhip: 44,
  fBandeja: 53,
  fPousa: 87,
  fSinal: 110,
  fSnap: 121,

  corIa: KIN.cyan,
  corCaso: KIN.gold,
  corAlerta: KIN.red,
  corFenda: KIN.paper,
  corCasing: "#07090E",
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const QUEDA = Easing.bezier(0.45, 0, 0.55, 1);
const prog = (frame: number, at: number, dur: number, easing?: (t: number) => number) =>
  interpolate(frame - at, [0, Math.max(1, dur)], [0, 1], easing ? { ...clamp, easing } : clamp);

export const MotionADemandaEntraNaFila: React.FC<ADemandaEntraNaFilaProps> = ({
  durF, impactFrame, transparent, fadeInF, fadeOutF,
  scrimOp, casingR, casingBlur,
  zonaX, zonaY, zonaW, zonaH,
  telaPx, cadenciaF, travessiaF,
  laneYF, laneX0F, laneX1F, fendaXF, fendaBaseF, fendaAbre,
  fichaYF, fichaW, fichaH, quedaA, deriva, quedaB,
  bandejaCXF, bandejaCYF, bandejaW, bandejaH, bandejaEntraPx, silhuetas, sinalR, flashR,
  fPulsoForte, fSolta, fWhip, fBandeja, fPousa, fSinal, fSnap,
  corIa, corCaso, corAlerta, corFenda, corCasing,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entra = fadeInF > 0 ? c01(interpolate(frame, [0, fadeInF], [0, 1], clamp)) : 1;
  const sai = fadeOutF > 0 ? c01(interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp)) : 1;
  const fade = entra * sai;

  const X = (f: number) => zonaX + f * zonaW;
  const Y = (f: number) => zonaY + f * zonaH;
  const sw = telaPx;
  const GL = glowCaso("adf");

  const laneY = Y(laneYF);
  const laneX0 = X(laneX0F);
  const laneX1 = X(laneX1F);
  const lane: LaneGeo = { x1: laneX0, y1: laneY, x2: laneX1, y2: laneY };
  const fendaX = X(fendaXF);
  const uFenda = (fendaX - laneX0) / (laneX1 - laneX0);

  const arqueia = prog(frame, fSolta, 9, SUCK);
  const aberta = c01(fendaAbre * (1 + 0.52 * arqueia));
  const brilhoFenda = piscaFenda(frame, 34);
  const crackBot = Y(fendaBaseF);
  const zig = sw * (0.6 + 1.1 * arqueia);

  const fase = impactFrame - uFenda * travessiaF - 2 * cadenciaF;
  const nascimento = (k: number) => fase + k * cadenciaF;
  const kMax = Math.ceil((frame - fase + travessiaF) / cadenciaF) + 1;
  const pulsos = Array.from({ length: Math.max(1, kMax + 1) }, (_, k) => k)
    .map((k) => {
      const b = nascimento(k);
      return { k, u: (frame - b) / travessiaF, forte: Math.abs(b - fPulsoForte) < cadenciaF / 2 };
    })
    .filter((p) => p.u > -0.001 && p.u < 1.02);

  const noR = sw * 2.6;
  const bracos = leque(GEO.no.bracos, 0, 0, noR * 1.9, Math.PI * 1.25, -Math.PI * 0.62);
  const baseBracos = leque(GEO.no.bracos, 0, 0, noR * 1.04, Math.PI * 1.25, -Math.PI * 0.62);

  const fichaX = fendaX;
  const fichaY0 = Y(fichaYF);
  const nasceFicha = prog(frame, fSolta, 9, SNAP);
  const qA = prog(frame, fSolta, (fWhip - fSolta) * 2, QUEDA);
  const qDer = prog(frame, fBandeja, fPousa - 10 - fBandeja);
  const qB = prog(frame, fPousa - 12, 12, SUCK);
  const fichaY = fichaY0 + quedaA * qA + deriva * qDer + quedaB * qB;

  const vel = Math.abs(
    quedaA * (prog(frame + 1, fSolta, (fWhip - fSolta) * 2, QUEDA) - qA) +
      quedaB * (prog(frame + 1, fPousa - 12, 12, SUCK) - qB),
  );
  const blurFicha = Math.min(9, vel * 1.15);
  const pousou = frame >= fPousa;
  const fichaYRepouso = fichaY0 + quedaA + deriva + quedaB;

  const bandejaCX = X(bandejaCXF);
  const bandejaCY = Y(bandejaCYF);
  const tBandeja = prog(frame, fBandeja, 11, SUCK);
  const ricBandeja = interpolate(frame - (fBandeja + 11), [0, 3, 9], [0, sw, 0], clamp);
  const bandejaDX = bandejaEntraPx * (1 - tBandeja) + ricBandeja;
  const topo = bandejaCY - bandejaH / 2;
  const base = bandejaCY + bandejaH / 2;
  const esq = bandejaCX - bandejaW / 2;
  const dir = bandejaCX + bandejaW / 2;

  const imp = useImpact(frame, fps, impactFrame, { shake: 1.8, pulse: 0.02, flashDur: 8 });
  const pousa = useImpact(frame, fps, fPousa, { shake: 4, pulse: 0.05, flashDur: 9 });
  const snap = useImpact(frame, fps, fSnap, { shake: 5, pulse: 0.04, flashDur: 8 });
  const shakeBandejaX = pousa.shakeX + snap.shakeX;
  const shakeBandejaY = pousa.shakeY + snap.shakeY;
  const encolhe = 1 - 0.04 * interpolate(frame, [fSnap - 5, fSnap, fSnap + 7], [0, 1, 0], { ...clamp, easing: SNAP });
  const ricFinal = interpolate(frame - (fSnap + 3), [0, 4, 11], [0, -sw * 0.75, 0], clamp);

  const filete = prog(frame, fPousa, 7, SUCK);
  const poseBandeja =
    `translate(${(bandejaDX + shakeBandejaX).toFixed(2)} ${(ricFinal + shakeBandejaY).toFixed(2)}) ` +
    `translate(${bandejaCX} ${bandejaCY}) scale(${encolhe.toFixed(4)}) translate(${-bandejaCX} ${-bandejaCY})`;

  const tSinal = prog(frame, fSinal, 6, SNAP);
  const piscaSinal = frame < fSinal ? 0 : 0.45 + 0.55 * Math.abs(Math.sin(((frame - fSinal) / 9) * Math.PI));

  const tFila = prog(frame, fSinal - 4, 10, SUCK);

  const choque = (at: number) => prog(frame, at - 1, 8);
  const anelPousa = choque(fPousa);
  const anelSnap = choque(fSnap);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <CasoDefs id="adf" std={3.2} borrao={9} />
        <defs>
          <filter id="adf-casing" x="-60%" y="-60%" width="220%" height="220%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={casingR} result="fat" />
            <feGaussianBlur in="fat" stdDeviation={casingBlur} result="soft" />
            <feFlood floodColor={corCasing} floodOpacity={scrimOp} result="tinta" />
            <feComposite in="tinta" in2="soft" operator="in" result="casing" />
            <feMerge>
              <feMergeNode in="casing" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="adf-queda" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation={`0 ${Math.max(0.01, blurFicha)}`} />
          </filter>
          <clipPath id="adf-zona">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
        </defs>

        <g clipPath="url(#adf-zona)">
        <g filter="url(#adf-casing)" opacity={fade}>
          <g transform={`translate(${imp.shakeX.toFixed(2)},${imp.shakeY.toFixed(2)})`}>
            <Lane
              x1={lane.x1}
              y1={lane.y1}
              x2={lane.x2}
              y2={lane.y2}
              estado="acesa"
              t={1}
              fenda={aberta}
              fendaU={uFenda}
              sw={sw}
              filtro={GL}
            />

            <path
              d={
                `M ${fendaX} ${(laneY + sw * 1.2).toFixed(1)} ` +
                `L ${(fendaX + zig).toFixed(1)} ${(laneY + (crackBot - laneY) * 0.34).toFixed(1)} ` +
                `L ${(fendaX - zig * 0.72).toFixed(1)} ${(laneY + (crackBot - laneY) * 0.66).toFixed(1)} ` +
                `L ${fendaX} ${crackBot.toFixed(1)}`
              }
              fill="none"
              stroke={corFenda}
              strokeWidth={sw * 0.6}
              strokeLinecap="round"
              opacity={0.5 + 0.5 * brilhoFenda}
              filter={GL}
            />

            <Fenda
              l={lane}
              u={uFenda}
              t={aberta}
              solda={0}
              brilho={brilhoFenda}
              estilhaco={prog(frame, fSolta, 12, SUCK)}
              sw={sw * 0.55}
              cor={corFenda}
              op={1}
              filtro={GL}
            />

            {pulsos.map((p) => {
              const pt = pontoNaLane(lane, c01(p.u));
              const forca = p.forte ? 1.45 : 1;
              const anel = (c01(p.u) * travessiaF) % cadenciaF / cadenciaF;
              const correndo = p.u > 0.04 && p.u < 0.98;
              return (
                <g key={`p${p.k}`} opacity={c01(interpolate(p.u, [0, 0.05, 0.9, 1], [0, 1, 1, 0], clamp))}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={noR + noR * 0.6 * anel * forca}
                    fill="none"
                    stroke={corIa}
                    strokeWidth={sw * 0.7}
                    opacity={(1 - anel) * 0.55}
                  />
                  <g
                    transform={`translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`}
                    filter={correndo ? undefined : GL}
                  >
                    <circle
                      r={noR * (1 + imp.pulse) * forca}
                      fill={corIa}
                      fillOpacity={0.2}
                      stroke={corIa}
                      strokeWidth={sw}
                    />
                    <g fill="none" stroke={corIa} strokeWidth={sw * 0.6} strokeLinecap="round" opacity={0.85}>
                      {bracos.map((b, i) => (
                        <path
                          key={`b${i}`}
                          d={`M ${baseBracos[i].x.toFixed(1)} ${baseBracos[i].y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`}
                        />
                      ))}
                    </g>
                    <circle r={Math.max(1.6, noR * 0.24)} fill={corIa} />
                  </g>
                </g>
              );
            })}

            {tBandeja > 0.01 && (
              <g transform={poseBandeja} opacity={Math.min(1, tBandeja * 1.5)}>
                <path
                  d={`M ${esq} ${topo} V ${base - 14} Q ${esq} ${base} ${esq + 14} ${base} H ${dir - 14} Q ${dir} ${base} ${dir} ${base - 14} V ${topo}`}
                  fill={corCasing}
                  fillOpacity={0.9}
                  stroke={corCaso}
                  strokeWidth={sw * 1.15}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  filter={GL}
                />
                <g stroke={corCaso} strokeWidth={sw * 1.15} strokeLinecap="round" opacity={0.9}>
                  <path d={`M ${esq} ${topo} h ${26}`} />
                  <path d={`M ${dir} ${topo} h ${-26}`} />
                </g>
                {tFila > 0.01 &&
                  Array.from({ length: Math.max(0, Math.round(silhuetas)) }, (_, i) => (
                    <rect
                      key={`sil${i}`}
                      x={fichaX - fichaW / 2 - (i + 1) * 18}
                      y={fichaYRepouso - fichaH / 2 - (i + 1) * 3}
                      width={fichaW}
                      height={fichaH}
                      rx={8}
                      fill={MORTO}
                      fillOpacity={0.12}
                      stroke={MORTO}
                      strokeWidth={sw * 0.8}
                      opacity={tFila * (0.52 - i * 0.16)}
                    />
                  ))}
                {tSinal > 0.02 && (
                  <g opacity={tSinal * piscaSinal}>
                    <circle cx={dir - sinalR - 6} cy={topo + sinalR + 6} r={sinalR * 2.1} fill={corAlerta} opacity={0.16} />
                    <circle cx={dir - sinalR - 6} cy={topo + sinalR + 6} r={sinalR * tSinal} fill={corAlerta} filter={GL} />
                  </g>
                )}
              </g>
            )}

            {nasceFicha > 0.01 && (
              <g
                transform={
                  `translate(${(pousou ? shakeBandejaX : 0).toFixed(2)} ${(pousou ? shakeBandejaY + ricFinal : 0).toFixed(2)}) ` +
                  `translate(${fichaX} ${fichaY.toFixed(2)}) ` +
                  `scale(${(interpolate(nasceFicha, [0, 0.55, 1], [0.58, 1.08, 1], { ...clamp, easing: SNAP }) * (1 + pousa.pulse) * (pousou ? encolhe : 1)).toFixed(4)})`
                }
                filter={blurFicha > 0.4 ? "url(#adf-queda)" : undefined}
              >
                <rect
                  x={-fichaW / 2}
                  y={-fichaH / 2}
                  width={fichaW}
                  height={fichaH}
                  rx={9}
                  fill={corCasing}
                  fillOpacity={0.9}
                  stroke={corCaso}
                  strokeWidth={sw * 1.1}
                  filter={blurFicha > 0.4 ? undefined : GL}
                />
                <g stroke={corCaso} strokeWidth={sw * 0.85} strokeLinecap="round" opacity={0.85}>
                  <path d={`M ${-fichaW / 2 + 16} ${-10} H ${fichaW / 2 - 48}`} />
                  <path d={`M ${-fichaW / 2 + 16} ${10} H ${fichaW / 2 - 66}`} />
                </g>
                <circle cx={fichaW / 2 - 26} cy={0} r={sw * 1.5} fill="none" stroke={corCaso} strokeWidth={sw * 0.8} />
                <path
                  d={`M ${fichaW / 2 - 26} ${-sw * 1.5} v ${-sw * 1.2}`}
                  stroke={corCaso}
                  strokeWidth={sw * 0.8}
                  strokeLinecap="round"
                />
              </g>
            )}

            {filete > 0.02 && tBandeja > 0.01 && (
              <g transform={poseBandeja}>
                <path
                  d={`M ${esq + 18} ${base - 4} H ${(esq + 18 + (bandejaW - 36) * filete).toFixed(1)}`}
                  stroke={corCaso}
                  strokeWidth={sw * 1.9}
                  strokeLinecap="round"
                  opacity={0.95}
                  filter={GL}
                />
              </g>
            )}
          </g>
        </g>

        <g opacity={fade} fill="none">
          {[
            { t: anelPousa, cx: fichaX },
            { t: anelSnap, cx: bandejaCX },
          ].map((k, i) =>
            k.t <= 0.001 || k.t >= 0.999 ? null : (
              <circle
                key={`ch${i}`}
                cx={k.cx + shakeBandejaX}
                cy={topo + shakeBandejaY}
                r={flashR * (0.18 + 0.82 * k.t)}
                stroke={corCaso}
                strokeWidth={sw * 1.6 * (1 - k.t)}
                opacity={(1 - k.t) * 0.95}
              />
            ),
          )}
        </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
