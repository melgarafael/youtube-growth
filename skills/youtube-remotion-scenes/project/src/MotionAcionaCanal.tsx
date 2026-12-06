import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;

const MORTO = "#5A626D";
const VIVO = "#2A3340";
const ROTULO = "#141922";
const AUREOLA = "#F4F2EC";
const OURO_C = "#241A05";
const VERM_C = "#2A0B08";

const contornoDe = (cor: string) =>
  cor === KIN.gold ? { c: OURO_C, extra: 2, op: 1 }
  : cor === KIN.red ? { c: VERM_C, extra: 2, op: 1 }
  : { c: AUREOLA, extra: 3, op: 0.9 };

const Par: React.FC<{
  cor: string; w: number; opacity?: number; preenche?: boolean; children: React.ReactNode;
}> = ({ cor, w, opacity = 1, preenche, children }) => {
  const ct = contornoDe(cor);
  if (opacity <= 0.005) return null;
  return (
    <g opacity={opacity} strokeLinecap="round" strokeLinejoin="round">
      <g stroke={ct.c} strokeWidth={w + ct.extra * 2} opacity={ct.op} fill={preenche ? ct.c : "none"}>
        {children}
      </g>
      <g stroke={cor} strokeWidth={w} fill={preenche ? cor : "none"}>{children}</g>
    </g>
  );
};

const R_NO = 31, W_NO = 5;
const W_TRILHO = 4;
const LADO = 112, RAIO = 20;
const MEIA = LADO / 2;
const Y_LIKE = 368, Y_INSC = 560;
const GAP_ABERTO = 70;
const ENTALHES = [145, 35];

const rad = (g: number) => (g * Math.PI) / 180;

const arcoNo = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

const cantosDaTecla = (x0: number, y0: number) => {
  const x1 = x0 + LADO, y1 = y0 + LADO, mx = x0 + MEIA, my = y0 + MEIA;
  return [
    { d: `M ${mx} ${y0} L ${x0 + RAIO} ${y0} A ${RAIO} ${RAIO} 0 0 0 ${x0} ${y0 + RAIO} L ${x0} ${my}`, sx: -1, sy: -1 },
    { d: `M ${mx} ${y0} L ${x1 - RAIO} ${y0} A ${RAIO} ${RAIO} 0 0 1 ${x1} ${y0 + RAIO} L ${x1} ${my}`, sx: 1, sy: -1 },
    { d: `M ${mx} ${y1} L ${x1 - RAIO} ${y1} A ${RAIO} ${RAIO} 0 0 0 ${x1} ${y1 - RAIO} L ${x1} ${my}`, sx: 1, sy: 1 },
    { d: `M ${mx} ${y1} L ${x0 + RAIO} ${y1} A ${RAIO} ${RAIO} 0 0 1 ${x0} ${y1 - RAIO} L ${x0} ${my}`, sx: -1, sy: 1 },
  ];
};

export const acionaCanalSchema = z.object({

  estado: z.enum(["oferta", "pedido", "trava"]).default("oferta"),

  entalhesIniciais: z.number().default(0),
  fNasceLike: z.number().default(5),
  fPressLike: z.number().default(12),
  fNasceInscreve: z.number().default(25),
  fLatch: z.number().default(44),
  rotuloLike: z.string().default("LIKE"),
  rotuloInscreve: z.string().default("INSCREVE"),
  cx: z.number().default(1700),
  yNo: z.number().default(247),
  yBase: z.number().default(664),

  impactFrame: z.number().default(12),
  durF: z.number().default(126),
  transparent: z.boolean().optional(),

  scrim: z.number().default(0),
});
type Props = z.infer<typeof acionaCanalSchema>;

export const MotionAcionaCanal: React.FC<Props> = ({
  estado, entalhesIniciais, fNasceLike, fPressLike, fNasceInscreve, fLatch,
  rotuloLike, rotuloInscreve, cx, yNo, yBase, durF, transparent, scrim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const op = useFade(durF);

  const seca = estado === "pedido";
  const temLike = estado !== "trava";
  const yTopo = yNo + R_NO;
  const vaoTrilho = yBase - yTopo;

  const seco = (ordem: number) =>
    seca ? interpolate(frame, [ordem * 2, ordem * 2 + 8], [0, 1], { ...clamp, easing: SNAP }) : 1;
  const pBloco = seco(0), pBlocoLike = seco(1), pBlocoInsc = seco(2);
  const dx = (p: number) => (seca ? 26 * (1 - p) : 0);

  const pTrilho = seca ? 1 : interpolate(frame, [0, 9], [0, 1], { ...clamp, easing: OUT });
  const yCabeca = yBase - vaoTrilho * pTrilho;
  const pNo = seca ? pBloco : interpolate(frame, [4, 11], [0, 1], clamp);

  const imPressBruto = useImpact(frame, fps, fPressLike, { shake: 3.2, pulse: 0.16 });
  const imPress = temLike ? imPressBruto : { flash: 0, shakeX: 0, shakeY: 0, pulse: 0 };
  const flashDe = (f: number, topo: number) => interpolate(frame - f, [-2, 1, 8], [0, topo, 0], clamp);
  const flashPress = temLike ? flashDe(fPressLike, 0.42) : 0;
  const flashLatch = flashDe(fLatch, 0.34);
  const pressOn = temLike && frame >= fPressLike;

  const desce = interpolate(frame - fPressLike, [-1, 2], [0, 1], { ...clamp, easing: SUCK });

  const volta = spring({ frame: frame - fPressLike - 6, fps, config: { damping: 9, mass: 0.5, stiffness: 190 } });
  const dyLike = temLike ? 14 * desce - 14 * volta : 0;
  const vermelho = temLike ? interpolate(frame - fPressLike, [-1, 0, 6, 14], [0, 1, 1, 0], clamp) : 0;

  const tPulso = interpolate(frame - fPressLike, [0, 5], [0, 1], { ...clamp, easing: OUT });
  const pulsoVivo = pressOn && frame <= fPressLike + 6;
  const yPulso = Y_LIKE - MEIA - (Y_LIKE - MEIA - yTopo) * tPulso;
  const tFlare = pressOn ? interpolate(frame - fPressLike - 5, [0, 1, 4], [0, 1, 0], clamp) : 0;

  const gravou = temLike && frame >= fPressLike + 5 ? 1 : 0;
  const nEntalhes = Math.min(ENTALHES.length, entalhesIniciais + gravou);

  const imLatch = useImpact(frame, fps, fLatch, { shake: temLike ? 2.4 : 2.6, pulse: 0.13 });
  const travado = frame >= fLatch;
  const dyInsc = 14 * interpolate(frame - fLatch, [-1, 2], [0, 1], { ...clamp, easing: SUCK });
  const pGrampo = interpolate(frame - fLatch, [-1, 5], [0, 1], { ...clamp, easing: SNAP });
  const pElo = interpolate(frame - fLatch, [-1, 5], [0, 1], { ...clamp, easing: SNAP });
  const pAcende = interpolate(frame - fLatch, [-1, 7], [0, 1], { ...clamp, easing: OUT });
  const pFecha = interpolate(frame - fLatch, [-1, 6], [0, 1], { ...clamp, easing: SNAP });
  const gap = GAP_ABERTO * (1 - Math.min(1, pFecha));

  const fVida = fLatch + 13;
  const respira = frame >= fVida
    ? 0.35 + 0.2 * (1 + Math.sin(((frame - fVida) / 36) * Math.PI * 2)) : 0;
  const tCorrente = frame >= fVida ? ((frame - fVida) % 45) / 45 : -1;
  const yCorrente = yBase - vaoTrilho * tCorrente;
  const correnteVisivel = tCorrente >= 0 && pAcende > 0.9;

  const fsLike = fit(Math.max(1, rotuloLike.length), 196, 40, 50, 0.6);
  const fsInsc = fit(Math.max(1, rotuloInscreve.length), 196, 40, 50, 0.6);

  const faixaRotulo = (y: number, fs: number): [number, number] => [y + 0.22 * fs - 5, y + 0.92 * fs + 5];
  const bloqueios: [number, number][] = [];

  if (temLike) {
    bloqueios.push([Y_LIKE - MEIA + dyLike, Y_LIKE + MEIA + dyLike]);
    if (rotuloLike !== "") bloqueios.push(faixaRotulo(430, fsLike));
  }
  bloqueios.push([Y_INSC - MEIA + dyInsc, Y_INSC + MEIA + dyInsc]);
  if (rotuloInscreve !== "") bloqueios.push(faixaRotulo(622, fsInsc));
  bloqueios.sort((a, b) => a[0] - b[0]);

  const segs: [number, number][] = [];
  let fundo = yBase;
  for (const [bt, bb] of [...bloqueios].reverse()) {
    if (bb < fundo) segs.push([fundo, Math.max(bb, yTopo)]);
    fundo = Math.min(fundo, bt);
  }
  if (fundo > yTopo) segs.push([fundo, yTopo]);
  const bloqueado = (y: number) => bloqueios.some(([a, b]) => y > a && y < b);

  const trilho = segs.map(([yb, yt], i) => {
    const corte = Math.max(yt, Math.min(yb, yCabeca));

    if (corte >= yb - 11) return null;
    return <line key={i} x1={cx} y1={yb} x2={cx} y2={corte} />;
  });

  const shakeX = imPress.shakeX + imLatch.shakeX;
  const shakeY = imPress.shakeY + imLatch.shakeY;

  const Rot: React.FC<{ t: string; y: number; fs: number; o: number }> = ({ t, y, fs, o }) => {
    if (t === "") return null;
    const base = {
      x: cx, y, textAnchor: "middle" as const, dominantBaseline: "text-before-edge" as const,
      fontFamily: SANS, fontWeight: 800, fontSize: fs,
    };
    return (
      <g opacity={o}>
        <text {...base} fill="none" stroke={AUREOLA} strokeWidth={7} strokeOpacity={0.9} strokeLinejoin="round">{t}</text>
        <text {...base} fill={ROTULO}>{t}</text>
      </g>
    );
  };

  const tecla = (yc: number, dyKey: number, pNasce: number, pEntra: number, cor: string, glifo: React.ReactNode) => {
    const x0 = cx - MEIA, y0 = yc - MEIA;
    const d = 26 * (1 - pNasce);
    const esc = interpolate(pNasce, [0, 1], [1.12, 1], clamp);
    return (
      <g
        opacity={pEntra}
        transform={`translate(${dx(pEntra)} ${dyKey}) translate(${cx} ${yc}) scale(${esc}) translate(${-cx} ${-yc})`}
      >
        <Par cor={cor} w={cor === KIN.red ? 6 : 4}>
          {cantosDaTecla(x0, y0).map((c, i) => (
            <path key={i} d={c.d} transform={`translate(${c.sx * d} ${c.sy * d})`} />
          ))}
        </Par>
        {glifo}
      </g>
    );
  };

  const durLike = Math.max(5, Math.min(10, fPressLike - fNasceLike - 1));
  const durInsc = Math.max(5, Math.min(10, fLatch - fNasceInscreve - 1));
  const pChevron = interpolate(frame - fNasceLike - 2, [0, 4], [0, 1], { ...clamp, easing: SNAP });
  const corLike = vermelho > 0.5 ? KIN.red : VIVO;
  const glifoLike = (
    <Par cor={corLike} w={7} opacity={seca ? 1 : pChevron}>
      <polyline points={`${cx - 28},${Y_LIKE + 16} ${cx},${Y_LIKE - 12} ${cx + 28},${Y_LIKE + 16}`} fill="none" />
    </Par>
  );

  const pElo0 = seca ? 1 : interpolate(frame - fNasceInscreve - 2, [0, 4], [0, 1], { ...clamp, easing: SNAP });
  const desliza = 8 * pElo;
  const rElo = 22 + 2 * pElo;
  const corElo = travado && pElo > 0.5 ? KIN.gold : VIVO;
  const glifoInsc = (
    <Par cor={corElo} w={7} opacity={pElo0}>
      <path d={arcoNo(cx - 8 + desliza, Y_INSC, rElo, 90, 270)} fill="none" />
      <path d={arcoNo(cx + 8 - desliza, Y_INSC, rElo, -90, 90)} fill="none" />
    </Par>
  );

  const yGrampo = Y_INSC - MEIA + dyInsc - 6 - 20 * (1 - pGrampo);
  const grampo = pGrampo <= 0.01 ? null : (
    <g opacity={interpolate(pGrampo, [0, 0.25], [0, 1], clamp)}>
      <Par cor={KIN.gold} w={4}>
        <path d={`M ${cx - MEIA - 8} ${yGrampo + 38} L ${cx - MEIA - 8} ${yGrampo} L ${cx - MEIA + 34} ${yGrampo}`} fill="none" />
        <path d={`M ${cx + MEIA + 8} ${yGrampo + 38} L ${cx + MEIA + 8} ${yGrampo} L ${cx + MEIA - 34} ${yGrampo}`} fill="none" />
      </Par>
    </g>
  );

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      {scrim > 0 && <Scrim intensity={scrim} />}
      <svg
        width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, opacity: op, transform: `translate(${shakeX}px, ${shakeY}px)` }}
      >
        <defs>
          <linearGradient id="acPulso" gradientUnits="userSpaceOnUse" x1={cx} y1={yPulso + 46} x2={cx} y2={yPulso}>
            <stop offset="0%" stopColor={KIN.red} stopOpacity="0" />
            <stop offset="100%" stopColor={KIN.red} stopOpacity="1" />
          </linearGradient>
        </defs>

        <g opacity={pBloco} transform={`translate(${dx(pBloco)} 0)`}>
          <Par cor={MORTO} w={W_TRILHO} opacity={1 - pAcende}>{trilho}</Par>
          <Par cor={KIN.gold} w={W_TRILHO + 1} opacity={pAcende}>{trilho}</Par>
          {correnteVisivel && !bloqueado(yCorrente) && (
            <Par cor={KIN.gold} w={9} preenche>
              <circle cx={cx} cy={yCorrente} r={0.5} />
            </Par>
          )}
        </g>

        <g opacity={pNo} transform={`translate(${dx(pBloco)} 0)`}>
          {respira > 0 && (
            <g opacity={respira * pAcende}>
              <circle cx={cx} cy={yNo} r={R_NO} fill="none" stroke={KIN.gold} strokeWidth={11} opacity={0.4} />
            </g>
          )}
          <Par cor={MORTO} w={W_NO} opacity={1 - pAcende}>
            {gap < 2 ? <circle cx={cx} cy={yNo} r={R_NO} fill="none" />
              : <path d={arcoNo(cx, yNo, R_NO, -90 + gap / 2, 270 - gap / 2)} fill="none" />}
          </Par>
          <Par cor={KIN.gold} w={W_NO} opacity={pAcende}>
            {gap < 2 ? <circle cx={cx} cy={yNo} r={R_NO} fill="none" />
              : <path d={arcoNo(cx, yNo, R_NO, -90 + gap / 2, 270 - gap / 2)} fill="none" />}
          </Par>
          {tFlare > 0.01 && (
            <Par cor={KIN.red} w={6} opacity={tFlare}>
              <circle cx={cx} cy={yNo} r={R_NO + 10 * tFlare} fill="none" />
            </Par>
          )}
          {ENTALHES.slice(0, nEntalhes).map((a, i) => {
            const novo = i === nEntalhes - 1 && gravou === 1 && i === entalhesIniciais;
            const pe = novo ? interpolate(frame - fPressLike - 5, [0, 3], [0, 1], clamp) : 1;
            const x1 = cx + R_NO * Math.cos(rad(a)), y1 = yNo + R_NO * Math.sin(rad(a));
            const x2 = cx + (R_NO + 10) * Math.cos(rad(a)), y2 = yNo + (R_NO + 10) * Math.sin(rad(a));
            return (
              <g key={a} opacity={pe}>
                <Par cor={KIN.gold} w={5}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} />
                </Par>
                <Par cor={KIN.gold} w={4} preenche>
                  <circle cx={x2} cy={y2} r={2} />
                </Par>
              </g>
            );
          })}
        </g>

        {pulsoVivo && (
          <g opacity={interpolate(frame - fPressLike, [0, 1, 5, 6], [0, 1, 1, 0], clamp)}>
            <line x1={cx} y1={yPulso + 46} x2={cx} y2={yPulso} stroke={VERM_C} strokeWidth={10} strokeLinecap="round" opacity={0.85} />
            <line x1={cx} y1={yPulso + 46} x2={cx} y2={yPulso} stroke="url(#acPulso)" strokeWidth={6} strokeLinecap="round" />
          </g>
        )}

        {temLike && tecla(Y_LIKE, dyLike, seca ? 1 : interpolate(frame - fNasceLike, [0, durLike], [0, 1], { ...clamp, easing: SNAP }),
          seca ? pBlocoLike : interpolate(frame - fNasceLike, [0, 5], [0, 1], clamp), vermelho > 0.5 ? KIN.red : VIVO, glifoLike)}
        {tecla(Y_INSC, dyInsc, seca ? 1 : interpolate(frame - fNasceInscreve, [0, durInsc], [0, 1], { ...clamp, easing: SNAP }),
          seca ? pBlocoInsc : interpolate(frame - fNasceInscreve, [0, 5], [0, 1], clamp), VIVO, glifoInsc)}
        <g opacity={seca ? pBlocoInsc : 1} transform={`translate(${dx(pBlocoInsc)} 0)`}>{grampo}</g>

        <Rot t={temLike ? rotuloLike : ""} y={430} fs={fsLike}
          o={seca ? pBlocoLike : interpolate(frame - fNasceLike - 2, [0, 6], [0, 1], clamp)} />
        <Rot t={rotuloInscreve} y={622} fs={fsInsc}
          o={seca ? pBlocoInsc : interpolate(frame - fNasceInscreve - 2, [0, 6], [0, 1], clamp)} />
      </svg>

      {flashPress > 0.002 && (
        <div style={{ position: "absolute", left: cx - 190, top: Y_LIKE - 190, width: 380, height: 380, borderRadius: "50%", overflow: "hidden", opacity: op }}>
          <Flash opacity={flashPress} color={KIN.red} at="50% 50%" />
        </div>
      )}
      {flashLatch > 0.002 && (
        <div style={{ position: "absolute", left: cx - 190, top: Y_INSC - 190, width: 380, height: 380, borderRadius: "50%", overflow: "hidden", opacity: op }}>
          <Flash opacity={flashLatch} color={KIN.gold} at="50% 50%" />
        </div>
      )}

      {temLike && (
        <div style={{ position: "absolute", left: cx, top: Y_LIKE, width: 0, height: 0, opacity: op }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fPressLike} colors={[KIN.red, KIN.gold]} count={estado === "pedido" ? 10 : 8} spread={estado === "pedido" ? 110 : 90} />
        </div>
      )}
      <div style={{ position: "absolute", left: cx, top: Y_INSC, width: 0, height: 0, opacity: op }}>
        <Ricochet frame={frame} fps={fps} impactFrame={fLatch} colors={[KIN.gold, KIN.cyan]} count={8} spread={80} />
      </div>
    </AbsoluteFill>
  );
};

export const acionaCanalDefaults: Props = {
  estado: "oferta",
  entalhesIniciais: 0,
  fNasceLike: 5,
  fPressLike: 12,
  fNasceInscreve: 25,
  fLatch: 44,
  rotuloLike: "LIKE",
  rotuloInscreve: "INSCREVE",
  cx: 1700,
  yNo: 247,
  yBase: 664,
  impactFrame: 12,
  durF: 126,
  transparent: true,
  scrim: 0,
};
