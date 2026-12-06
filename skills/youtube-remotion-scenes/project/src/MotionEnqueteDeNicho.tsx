import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, fit, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";
import { MORTO, Par, Rastro, Rot } from "./kitB3";

const BX = 30, BW = 700;
const BY = [66, 136, 206], BH = 58;
const PASSO = 0.15;

const FUN = { boca: 300, yTopo: 26, yBase: 262, pesc: 560, yA: 122, yB: 168, fim: 800, yJato: 145 };
const PISTAS = [74, 144, 214];
const cyBar = (i: number) => BY[i] + BH / 2;

const baloes = (w: number, h: number) => {
  const x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2, r = 13;
  return `M ${x0 + r} ${y0} L ${x1 - r} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y0 + r} L ${x1} ${y1 - r} A ${r} ${r} 0 0 1 ${x1 - r} ${y1} L ${x0 + 34} ${y1} L ${x0 + 18} ${y1 + 18} L ${x0 + 20} ${y1} L ${x0 + r} ${y1} A ${r} ${r} 0 0 1 ${x0} ${y1 - r} L ${x0} ${y0 + r} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`;
};

export const enqueteDeNichoSchema = z.object({
  estado: z.enum(["combustivel", "placar"]).default("combustivel"),

  fComenta: z.number().default(12),
  fCurte: z.number().default(31),
  fCompartilha: z.number().default(53),

  fCabecalho: z.number().default(12),
  fJato: z.number().default(68),
  fComentario: z.number().default(97),
  fVotos: z.number().default(135),
  impactFrame: z.number().default(66),
  durF: z.number().default(78),
  zx: z.number().default(1120),
  zy: z.number().default(40),

  rotulos: z.array(z.string()).default(["IMOBILIÁRIA", "CONSULTORIAS", ""]),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof enqueteDeNichoSchema>;

export const MotionEnqueteDeNicho: React.FC<Props> = ({
  estado, fComenta, fCurte, fCompartilha, fCabecalho, fJato, fComentario, fVotos,
  impactFrame, durF, zx, zy, rotulos, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const op = useFade(durF);
  const placar = estado === "placar";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 2.2, pulse: 0.05 });

  const pFunil = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: OUT });

  const cai = (landF: number, pista: number, dur = 17) => {
    const t = interpolate(frame - (landF - dur), [0, dur], [0, 1], { ...clamp, easing: SUCK });
    const tAnt = interpolate(frame - 1 - (landF - dur), [0, dur], [0, 1], { ...clamp, easing: SUCK });
    const px = (u: number) => interpolate(u, [0, 1], [24, FUN.pesc - 22]);
    const py = (u: number) => interpolate(u, [0, 1], [PISTAS[pista], FUN.yJato]);
    const engole = interpolate(frame - landF, [0, 7], [0, 1], { ...clamp, easing: SUCK });
    return {
      x: px(t), y: py(t), vx: px(t) - px(tAnt), vy: py(t) - py(tAnt),
      esc: interpolate(t, [0, 0.22], [0.6, 1], clamp) * (1 - 0.88 * engole),
      op: interpolate(t, [0, 0.12], [0, 1], clamp) * (1 - engole),
      t,
    };
  };
  const cComenta = cai(fComenta, 1);
  const cCurte = cai(fCurte, 0);
  const vermelho = interpolate(frame - (fCurte - 7), [-1, 0, 4, 9], [0, 1, 1, 0], clamp);

  const tSetaSai = interpolate(frame - fCompartilha, [0, 7], [0, 1], { ...clamp, easing: OUT });
  const setaSaiViva = frame >= fCompartilha && frame < fCompartilha + 8;
  const trio = [0, 1, 2].map((i) => cai(fCompartilha + 11 + i * 2, i, 13));

  const bateFunil = [fComenta, fCurte, fCompartilha + 15].reduce(
    (a, f) => a + (frame >= f ? interpolate(spring({ frame: frame - f, fps, config: { damping: 9, mass: 0.4, stiffness: 220 } }), [0, 0.45, 1], [0, 0.13, 0], clamp) : 0), 0);
  const satura = interpolate(frame - impactFrame, [-4, 2], [0, 1], clamp);
  const jatoVivo = frame >= fComenta;
  const tJato = ((frame - fComenta) % 16) / 16;

  const pPlacar = interpolate(frame, [0, 11], [0, 1], { ...clamp, easing: OUT });
  const pCab = frame >= fCabecalho
    ? interpolate(spring({ frame: frame - fCabecalho, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } }), [0, 0.5, 1], [0, 1.14, 1], clamp) : 0;

  const pousos: number[][] = [[fComentario], [fVotos, fVotos + 4, fVotos + 8], []];
  const cresce = (f: number) => (frame < f ? 0
    : interpolate(spring({ frame: frame - f, fps, config: { damping: 11, mass: 0.5, stiffness: 200 } }), [0, 0.55, 1], [0, 1.2, 1], clamp));
  const enchimento = (i: number) => (i === 2 ? 1 : pousos[i].reduce((a, f) => a + PASSO * cresce(f), 0));
  const votos = (i: number) => pousos[i].filter((f) => frame >= f).length;
  const lider = votos(1) > votos(0) ? 1 : votos(0) > 0 ? 0 : -1;
  const virou = frame >= fVotos + 8;
  const respiraVazia = (i: number) =>
    frame >= fCabecalho && votos(i) === 0
      ? 0.55 + 0.45 * Math.sin(((frame - fCabecalho) / 26) * Math.PI * 2 + i * Math.PI) : 1;

  const gotas = Array.from({ length: 9 }, (_, i) => {
    const t = ((frame - fJato - i * 7) % 46) / 46;
    return { t, on: frame >= fJato + i * 7 && t >= 0 };
  });

  const voa = (landF: number, alvo: number) => {
    const t = interpolate(frame - (landF - 16), [0, 16], [0, 1], { ...clamp, easing: SUCK });
    const tA = interpolate(frame - 1 - (landF - 16), [0, 16], [0, 1], { ...clamp, easing: SUCK });

    const px = (u: number) => 820 + (BX + BW - 220 - 820) * u;
    const py = (u: number) => -60 + (cyBar(alvo) - -60) * u - 46 * Math.sin(Math.PI * u);
    const engole = interpolate(frame - landF, [0, 7], [0, 1], { ...clamp, easing: SUCK });
    return {
      x: px(t), y: py(t), vx: px(t) - px(tA), vy: py(t) - py(tA),
      esc: interpolate(t, [0, 0.2], [0.55, 1], clamp) * (1 - 0.88 * engole),
      op: interpolate(t, [0, 0.1], [0, 1], clamp) * (1 - engole),
    };
  };
  const voos = placar
    ? [{ v: voa(fComentario, 0) }, { v: voa(fVotos, 1) }, { v: voa(fVotos + 4, 1) }, { v: voa(fVotos + 8, 1) }]
    : [];

  const fsRot = Math.max(30, fit(12, 300, 30, 36, 0.62));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, opacity: op, transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, transformOrigin: `${zx + 380}px ${zy + 150}px` }}>
        <defs><GlowDefs id="ednGlow" std={4} /></defs>
        <g transform={`translate(${zx} ${zy})`}>

          {!placar && (
            <>
              <g transform={`translate(${FUN.pesc} ${FUN.yJato}) scale(${1 + bateFunil}) translate(${-FUN.pesc} ${-FUN.yJato})`}>
                <Par cor={satura > 0.5 ? KIN.gold : MORTO} w={5} opacity={pFunil}>
                  <path d={`M ${FUN.boca} ${FUN.yTopo} L ${FUN.pesc} ${FUN.yA} L ${FUN.fim} ${FUN.yA}`} fill="none" />
                  <path d={`M ${FUN.boca} ${FUN.yBase} L ${FUN.pesc} ${FUN.yB} L ${FUN.fim} ${FUN.yB}`} fill="none" />
                </Par>
                <Par cor={KIN.gold} w={5} opacity={pFunil * satura * 0.9}>
                  <path d={`M ${FUN.boca} ${FUN.yTopo} L ${FUN.boca} ${FUN.yBase}`} fill="none" />
                </Par>
              </g>
              {jatoVivo && (
                <g opacity={0.5 + 0.5 * satura}>
                  {[0, 1, 2].map((i) => {
                    const t = (tJato + i / 3) % 1;
                    return <circle key={i} cx={FUN.pesc + (FUN.fim - FUN.pesc) * t} cy={FUN.yJato} r={7} fill={KIN.gold} filter="url(#ednGlow)" opacity={0.85 * (1 - t * 0.3)} />;
                  })}
                </g>
              )}

              {cComenta.op > 0.01 && (
                <>
                  <Rastro x={cComenta.x} y={cComenta.y} vx={cComenta.vx} vy={cComenta.vy} cor={KIN.cyan} r={14} />
                  <g transform={`translate(${cComenta.x} ${cComenta.y}) scale(${cComenta.esc})`} opacity={cComenta.op}>
                    <Par cor={KIN.cyan} w={4.5}>
                      <path d={baloes(126, 62)} fill="none" />
                      <line x1={-40} y1={-8} x2={40} y2={-8} />
                      <line x1={-40} y1={12} x2={12} y2={12} />
                    </Par>
                  </g>
                </>
              )}

              {cCurte.op > 0.01 && (
                <>
                  <Rastro x={cCurte.x} y={cCurte.y} vx={cCurte.vx} vy={cCurte.vy} cor={KIN.cyan} r={14} />
                  <g transform={`translate(${cCurte.x} ${cCurte.y}) scale(${cCurte.esc * (1 - 0.1 * vermelho)})`} opacity={cCurte.op}>
                    <Par cor={vermelho > 0.5 ? KIN.red : KIN.cyan} w={5}>
                      <rect x={-37} y={-37} width={74} height={74} rx={14} fill="none" />
                      <polyline points="-19,11 0,-11 19,11" fill="none" />
                    </Par>
                  </g>
                </>
              )}

              {setaSaiViva && (
                <g opacity={1 - tSetaSai * 0.4}>
                  <Par cor={KIN.gold} w={5}>
                    <path d={`M ${FUN.pesc + 240 * tSetaSai} ${FUN.yJato} L ${FUN.pesc + 62 + 240 * tSetaSai} ${FUN.yJato} M ${FUN.pesc + 40 + 240 * tSetaSai} ${FUN.yJato - 19} L ${FUN.pesc + 64 + 240 * tSetaSai} ${FUN.yJato} L ${FUN.pesc + 40 + 240 * tSetaSai} ${FUN.yJato + 19}`} fill="none" />
                  </Par>
                </g>
              )}
              {trio.map((p, i) => p.op <= 0.01 ? null : (
                <g key={`t${i}`}>
                  <Rastro x={p.x} y={p.y} vx={p.vx} vy={p.vy} cor={KIN.gold} r={11} />
                  <g transform={`translate(${p.x} ${p.y}) scale(${p.esc})`} opacity={p.op}>
                    <Par cor={KIN.gold} w={5}>
                      <path d="M -26 0 L 22 0 M 4 -18 L 24 0 L 4 18" fill="none" />
                    </Par>
                  </g>
                </g>
              ))}
            </>
          )}

          {placar && (
            <>
              <g opacity={pCab} transform={`translate(${BX + 10} 30) scale(${0.6 + 0.4 * pCab}) translate(${-(BX + 10)} -30)`}>
                <Par cor={KIN.gold} w={4.5}>
                  <rect x={BX} y={20} width={58} height={34} rx={7} fill="none" />
                  <line x1={BX + 12} y1={20} x2={BX + 46} y2={20} />
                  <path d={`M ${BX + 29} 0 L ${BX + 29} 15 M ${BX + 19} 6 L ${BX + 29} 16 L ${BX + 39} 6`} fill="none" />
                </Par>
                <Par cor={MORTO} w={3.5}>
                  <line x1={BX + 74} y1={38} x2={BX + BW} y2={38} />
                </Par>
              </g>

              {BY.map((by, i) => {
                const feito = i === 2;
                const ench = enchimento(i);
                const wFill = Math.max(0, BW * Math.min(1, ench));
                const corFill = feito ? KIN.green : (virou && lider === i ? KIN.gold : KIN.cyan);
                const opBar = interpolate(frame - i * 3, [0, 9], [0, 1], clamp) * pPlacar;
                const n = feito ? 0 : votos(i);
                const punch = n > 0 ? cresce(pousos[i][n - 1]) : 0;
                return (
                  <g key={`bar${i}`} opacity={opBar}>
                    <Par cor={MORTO} w={3.5} opacity={feito ? 1 : respiraVazia(i)}>
                      <rect x={BX} y={by} width={BW} height={BH} rx={13} fill="none" />
                    </Par>
                    {wFill > 4 && (
                      <g transform={`translate(${BX} ${by + BH / 2}) scale(1 ${1 + 0.06 * punch}) translate(${-BX} ${-(by + BH / 2)})`}>
                        <Par cor={corFill} w={3.5} preenche opacity={0.93}>
                          <rect x={BX} y={by} width={wFill} height={BH} rx={13} />
                        </Par>
                      </g>
                    )}
                    {feito && (
                      <Par cor="#052618" w={7} opacity={0.95}>
                        <path d={`M ${BX + BW - 96} ${by + BH / 2} L ${BX + BW - 74} ${by + BH / 2 + 18} L ${BX + BW - 36} ${by + BH / 2 - 20}`} fill="none" />
                      </Par>
                    )}
                    {virou && lider === i && (
                      <Par cor={KIN.gold} w={4} preenche opacity={0.95}>
                        <path d={`M ${BX - 30} ${by + BH / 2 - 15} L ${BX - 8} ${by + BH / 2} L ${BX - 30} ${by + BH / 2 + 15} Z`} />
                      </Par>
                    )}
                    {!feito && (
                      <Rot t={String(n)} x={BX + BW - 28} y={by + BH / 2} fs={34} anchor="end" o={pPlacar} />
                    )}
                    <Rot t={rotulos[i] ?? ""} x={BX + 22} y={by + BH / 2} fs={fsRot} o={opBar} />
                  </g>
                );
              })}

              {gotas.map((g, i) => g.on ? (
                <circle key={`g${i}`} cx={820 - 150 * g.t} cy={-20 + 90 * g.t} r={6}
                  fill={KIN.gold} filter="url(#ednGlow)" opacity={0.75 * (1 - g.t)} />
              ) : null)}

              {voos.map((v, i) => v.v.op <= 0.01 ? null : (
                <g key={`v${i}`}>
                  <Rastro x={v.v.x} y={v.v.y} vx={v.v.vx} vy={v.v.vy} cor={KIN.cyan} r={15} />
                  <g transform={`translate(${v.v.x} ${v.v.y}) scale(${v.v.esc})`} opacity={v.v.op}>
                    <Par cor={KIN.cyan} w={4}>
                      <path d={baloes(98, 48)} fill="none" />
                      <line x1={-30} y1={-6} x2={30} y2={-6} />
                      <line x1={-30} y1={10} x2={8} y2={10} />
                    </Par>
                  </g>
                </g>
              ))}
            </>
          )}
        </g>
      </svg>

      {flash > 0.002 && (
        <div style={{ position: "absolute", left: zx, top: zy - 20, width: 780, height: 330, borderRadius: 30, overflow: "hidden", opacity: op }}>
          <Flash opacity={flash} color={KIN.gold} at={placar ? "62% 62%" : "70% 50%"} />
        </div>
      )}
      <div style={{ position: "absolute", left: zx + (placar ? BX + BW - 220 : FUN.pesc), top: zy + (placar ? cyBar(1) : FUN.yJato), width: 0, height: 0, opacity: op }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.cyan]} count={10} spread={placar ? 130 : 100} />
      </div>
    </AbsoluteFill>
  );
};

export const enqueteDeNichoDefaults: Props = {
  estado: "combustivel",
  fComenta: 12,
  fCurte: 31,
  fCompartilha: 53,
  fCabecalho: 12,
  fJato: 68,
  fComentario: 97,
  fVotos: 135,
  impactFrame: 66,
  durF: 78,
  zx: 1120,
  zy: 40,
  rotulos: ["IMOBILIÁRIA", "CONSULTORIAS", ""],
  transparent: true,
};
