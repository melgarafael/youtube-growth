import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, Ricochet, SNAP, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { FlashLocal, parseCaixa, type Caixa } from "./zonaAgenda";
import { Bancada } from "./chassiEnxame";
import { Horario } from "./kitAgenda";
import { Glifo } from "./glifosV2";

const GLOW = "pnm-glow";

const ZONA_PADRAO: Caixa = [80, 80, 620, 540];
const SCRIM_PADRAO: Caixa = [40, 205, 660, 556];

export const pecasNaMesaSchema = z.object({
  durF: z.number().default(144),

  impactFrame: z.number().default(74),
  transparent: z.boolean().default(true),

  zona: z.string().default("80,80,620,540"),

  scrimZona: z.string().default("40,205,660,556"),
  scrimOp: z.number().default(0.92),

  scrimQuedaX: z.number().default(50),

  scrimQuedaT: z.number().default(100),
  scrimQuedaB: z.number().default(44),

  scrimSobeF: z.number().default(10),
  scrimBase: z.number().default(0.45),

  bancadaOffsetY: z.number().default(62),
  bancadaLargura: z.number().default(520),

  pecaW: z.number().default(80),

  pecaH: z.array(z.number()).default([104, 46, 140, 112, 124]),

  pecaTilt: z.array(z.number()).default([-6, 5, -8, 7, -4]),

  quedaPx: z.number().default(88),

  quedaF: z.number().default(14),
  quiqueF: z.number().default(12),
  quiquePx: z.number().default(16),

  fPrimeira: z.number().default(12),

  fResto: z.number().default(26),
  staggerF: z.number().default(3),

  fAlinha: z.number().default(53),

  fDesliza: z.number().default(106),
  deslizaF: z.number().default(14),

  deslizaPx: z.number().default(40),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corMorto: z.string().default("#48525F"),
  corCorte: z.string().default(KIN.red),
  corFundo: z.string().default("#0B0D12"),

  sw: z.number().default(2.6),
  shake: z.number().default(2.6),
  ricochetN: z.number().default(12),
  ricochetSpread: z.number().default(52),
  fadeSaidaF: z.number().default(11),
});
type Props = z.infer<typeof pecasNaMesaSchema>;
export const pecasNaMesaDefaults: Props = pecasNaMesaSchema.parse({});

const PecaFunil: React.FC<{ w: number; h: number; cor: string; sw: number }> = ({ w, h, cor, sw }) => {
  const gap = w * 0.0625;
  const colW = (w - 3 * gap) / 4;
  const fichas = [4, 3, 2, 1];
  const cardH = h * 0.115;
  const passo = cardH * 1.42;
  const pad = colW * 0.16;
  return (
    <g>
      {[0, 1, 2, 3].map((c) => {
        const x = -w / 2 + c * (colW + gap);
        return (
          <g key={c}>
            <rect x={x} y={-h} width={colW} height={h} fill={cor} fillOpacity={0.05}
                  stroke={cor} strokeWidth={sw} />
            {Array.from({ length: fichas[c] }, (_, j) => (
              <rect key={j} x={x + pad} y={-h + h * 0.075 + j * passo}
                    width={colW - 2 * pad} height={cardH}
                    fill={cor} fillOpacity={0.34} stroke={cor} strokeWidth={sw * 0.55} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

const PecaFita: React.FC<{ w: number; h: number; cor: string; sw: number }> = ({ w, h, cor, sw }) => {
  const meia = w / 2;
  const cortes = [0.18, 0.34, 0.52, 0.74];
  const xs = [0, ...cortes, 1].map((f) => -meia + w * f);
  const cy = -h / 2;
  return (
    <g>
      <rect x={-meia} y={-h} width={w} height={h} fill={cor} fillOpacity={0.05}
            stroke={cor} strokeWidth={sw} />
      <line x1={-meia + sw} y1={-h} x2={-meia + sw} y2={0} stroke={cor} strokeWidth={sw * 1.6} />
      {cortes.map((f, i) => (
        <line key={i} x1={-meia + w * f} y1={-h} x2={-meia + w * f} y2={0}
              stroke={cor} strokeWidth={sw * 0.6} strokeOpacity={0.72} />
      ))}
      {[0, 2, 4].map((i, k) => (
        <circle key={i} cx={(xs[i] + xs[i + 1]) / 2} cy={cy}
                r={h * (0.11 + k * 0.025)} fill={cor} fillOpacity={0.55 + k * 0.15} stroke="none" />
      ))}
    </g>
  );
};

const PecaCaso: React.FC<{ w: number; h: number; cor: string; corIA: string; sw: number }> = ({
  w, h, cor, corIA, sw,
}) => {
  const meia = w / 2;
  const faixaH = h * 0.2;
  const prat = -h + h * 0.2;
  const cardW = w * 0.34;
  const cardH = h * 0.135;
  const cardX = w * 0.05;
  const setaX = cardX + cardW / 2;
  const cabeca = h * 0.045;
  return (
    <g>
      <line x1={-meia} y1={prat} x2={meia} y2={prat} stroke={cor} strokeWidth={sw * 1.2} strokeLinecap="round" />
      <line x1={-meia} y1={prat} x2={-meia} y2={prat + h * 0.06} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={meia} y1={prat} x2={meia} y2={prat + h * 0.06} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <rect x={cardX} y={prat - cardH} width={cardW} height={cardH} rx={2}
            fill={cor} fillOpacity={0.07} stroke={cor} strokeWidth={sw} />
      <Glifo nome="lacre" cor={cor} tam={cardH * 0.66} x={cardX + cardW / 2} y={prat - cardH / 2} peso={2.6} />
      <line x1={setaX} y1={-faixaH - h * 0.02} x2={setaX} y2={prat + h * 0.03}
            stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={setaX - cabeca} y1={prat + h * 0.03 + cabeca} x2={setaX} y2={prat + h * 0.03}
            stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={setaX + cabeca} y1={prat + h * 0.03 + cabeca} x2={setaX} y2={prat + h * 0.03}
            stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={-meia} y1={-faixaH} x2={meia} y2={-faixaH} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <line x1={-meia} y1={0} x2={meia} y2={0} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      {[-0.38, -0.2, 0.3].map((f, i) => (
        <circle key={i} cx={w * f} cy={-faixaH / 2} r={faixaH * 0.2}
                fill={corIA} fillOpacity={0.85} stroke="none" />
      ))}
      <circle cx={w * 0.03} cy={-faixaH / 2} r={faixaH * 0.32}
              fill={corIA} fillOpacity={0.16} stroke={corIA} strokeWidth={sw * 0.85} />
    </g>
  );
};

const PecaHandoff: React.FC<{
  w: number; h: number; cor: string; corIA: string; corMorto: string; corCorte: string; sw: number;
}> = ({ w, h, cor, corIA, corMorto, corCorte, sw }) => {
  const meia = w / 2;
  const y = -h * 0.13;
  const corte = -w * 0.05;
  const noR = h * 0.062;
  const noX = meia - noR - w * 0.03;
  const humX = w * 0.24;
  const humY = -h + h * 0.11;
  const cab = h * 0.068;
  return (
    <g>
      <line x1={-meia} y1={y} x2={corte} y2={y} stroke={cor} strokeWidth={sw * 3.2}
            strokeOpacity={0.16} strokeLinecap="round" />
      <line x1={-meia} y1={y} x2={corte} y2={y} stroke={cor} strokeWidth={sw * 1.2} strokeLinecap="round" />
      <line x1={corte} y1={y - h * 0.085} x2={corte} y2={y + h * 0.085}
            stroke={corCorte} strokeWidth={sw * 1.4} strokeLinecap="round" />
      <line x1={corte + w * 0.05} y1={y} x2={noX - noR - 2} y2={y} stroke={corMorto}
            strokeWidth={sw * 0.85} strokeDasharray="5 5" strokeLinecap="butt" />
      <circle cx={noX} cy={y} r={noR} fill={corIA} fillOpacity={0.08} stroke={corIA}
              strokeWidth={sw * 0.85} strokeOpacity={0.36} />
      <path d={`M ${corte} ${y - h * 0.035} Q ${(corte + humX) / 2} ${humY - h * 0.04} ${humX} ${humY + cab * 1.9}`}
            fill="none" stroke={cor} strokeWidth={sw * 1.1} strokeLinecap="round" />
      <circle cx={humX} cy={humY} r={cab} fill={cor} fillOpacity={0.12} stroke={cor} strokeWidth={sw} />
      <path d={`M ${humX - cab * 1.5} ${humY + cab * 2.7} Q ${humX} ${humY + cab * 0.95} ${humX + cab * 1.5} ${humY + cab * 2.7}`}
            fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" />
    </g>
  );
};

const PecaAgenda: React.FC<{ w: number; h: number; brilho: number }> = ({ w, h, brilho }) => {
  const n = 4;
  const gap = h * 0.033;
  const ch = (h - (n - 1) * gap) / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <Horario key={i} x={-w / 2} y={-h + i * (ch + gap)} w={w} h={ch}
                 estado={i === 2 ? "tomado" : "neutro"} t={1} lacre={i === 2 ? 1 : 0}
                 brilho={i === 2 ? brilho : 0} />
      ))}
    </g>
  );
};

export const MotionPecasNaMesa: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [zx0, zy0, zx1, zy1] = parseCaixa(p.zona, ZONA_PADRAO);
  const [sx0, sy0, sx1, sy1] = parseCaixa(p.scrimZona, SCRIM_PADRAO);
  const cx = (zx0 + zx1) / 2;
  const bancadaY = zy1 - p.bancadaOffsetY;
  const passo = p.bancadaLargura / 5;

  const fade = interpolate(frame, [1, 9, p.durF - p.fadeSaidaF, p.durF - 2], [0, 1, 1, 0], clamp);

  const ultimaPousa = p.fResto + 3 * p.staggerF + p.quedaF;
  const scrimFade =
    interpolate(frame, [0, p.scrimSobeF, p.fPrimeira, ultimaPousa],
                [0, p.scrimBase, p.scrimBase + 0.06, 1], clamp) *
    interpolate(frame, [p.durF - p.fadeSaidaF, p.durF - 1], [1, 0], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: p.shake });

  const draw = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const meiaBanc = p.bancadaLargura / 2;
  const frenteX = cx - meiaBanc + p.bancadaLargura * draw;

  const conv = interpolate(frame, [p.fDesliza, p.fDesliza + p.deslizaF], [0, 1], {
    ...clamp, easing: SNAP,
  });

  const aceso = interpolate(
    frame - p.impactFrame, [-3, 0, 2, 14], [0, 1, 1, 0], { ...clamp, easing: Easing.out(Easing.quad) },
  );

  const estouro = interpolate(frame - p.impactFrame, [-1, 0, 4], [0, 1, 0], clamp);

  const alinha = interpolate(frame, [p.fAlinha - 4, p.fAlinha + 6], [0, 1], { ...clamp, easing: SNAP });

  const nascimento = (i: number) => (i === 0 ? p.fPrimeira : p.fResto + (i - 1) * p.staggerF);

  const alturaEm = (i: number, f: number) => {
    const t = f - nascimento(i);
    if (t <= 0) return -p.quedaPx;
    if (t < p.quedaF) {
      const q = interpolate(t, [0, p.quedaF], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
      return -p.quedaPx * (1 - q);
    }
    const b = t - p.quedaF;
    if (b >= p.quiqueF) return 0;
    return -p.quiquePx * Math.abs(Math.sin((Math.PI * b) / 6)) * Math.exp(-b / 5);
  };

  const glow = `url(#${GLOW})`;

  const pecas = [0, 1, 2, 3, 4].map((i) => {
    const nasce = nascimento(i);
    const t = frame - nasce;
    const vivo = t > -1;
    const nascer = interpolate(t, [0, 5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    const op = interpolate(t, [0, 8], [0, 1], clamp);
    const esc = interpolate(nascer, [0, 1], [0.6, 1], clamp) * (1 + pulse * 0.5 * aceso);
    const dy = alturaEm(i, frame);
    const v = dy - alturaEm(i, frame - 1);
    const x0 = cx + (i - 2) * passo;
    const x = x0 - (x0 - cx) * (p.deslizaPx / (2 * passo)) * conv;
    const tilt = (p.pecaTilt[i] ?? 0) * (1 - alinha) * Math.min(1, Math.max(0, t / p.quedaF));
    const h = p.pecaH[i] ?? 60;
    return { i, vivo, op, esc, dy, v, x, tilt, h, y: bancadaY + dy };
  });

  const corpoDe = (i: number, h: number) => {
    switch (i) {
      case 0: return <PecaFunil w={p.pecaW} h={h} cor={p.corCorpo} sw={p.sw} />;
      case 1: return <PecaFita w={p.pecaW} h={h} cor={p.corCorpo} sw={p.sw} />;
      case 2: return <PecaCaso w={p.pecaW} h={h} cor={p.corCorpo} corIA={p.corPulso} sw={p.sw} />;
      case 3: return (
        <PecaHandoff w={p.pecaW} h={h} cor={p.corCorpo} corIA={p.corPulso}
                     corMorto={p.corMorto} corCorte={p.corCorte} sw={p.sw} />
      );
      default: return <PecaAgenda w={p.pecaW} h={h} brilho={aceso} />;
    }
  };

  const tp = interpolate(frame, [p.fAlinha, p.impactFrame], [0, 1], clamp);
  const pulsoVivo = frame >= p.fAlinha && frame <= p.impactFrame + 3;
  const pulsoX = cx - meiaBanc + p.bancadaLargura * tp;
  const pulsoY = bancadaY + 14;

  return (
    <AbsoluteFill
      style={{ background: p.transparent ? "transparent" : p.corFundo, overflow: "hidden" }}
    >
      <ScrimBox
        x={sx0} y={sy0} w={sx1 - sx0} h={sy1 - sy0}
        fadeL={p.scrimQuedaX} fadeR={p.scrimQuedaX} fadeT={p.scrimQuedaT} fadeB={p.scrimQuedaB}
        op={p.scrimOp * scrimFade}
      />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs><GlowDefs id={GLOW} std={3.2} /></defs>
        <g transform={`translate(${shakeX} ${shakeY})`} opacity={fade}>
          <Bancada posicao={{ x: cx, y: bancadaY }} escala={1} largura={p.bancadaLargura}
                   cor={p.corCorpo} brilho={0.62 + aceso * 0.38} sw={3.4} draw={draw} />
          {draw < 1 && draw > 0.02 && (
            <g>
              <line x1={frenteX - 52} y1={bancadaY} x2={frenteX} y2={bancadaY}
                    stroke={p.corCorpo} strokeWidth={8} strokeOpacity={0.2} strokeLinecap="round" />
              <line x1={frenteX - 22} y1={bancadaY} x2={frenteX} y2={bancadaY}
                    stroke={p.corCorpo} strokeWidth={4} strokeOpacity={0.55} strokeLinecap="round" />
            </g>
          )}

          {pulsoVivo && (
            <g opacity={interpolate(frame, [p.impactFrame, p.impactFrame + 3], [1, 0], clamp)}>
              <line x1={pulsoX - 64} y1={pulsoY} x2={pulsoX} y2={pulsoY}
                    stroke={p.corPulso} strokeWidth={3} strokeOpacity={0.28} strokeLinecap="round" />
              <line x1={pulsoX - 26} y1={pulsoY} x2={pulsoX} y2={pulsoY}
                    stroke={p.corPulso} strokeWidth={3.4} strokeOpacity={0.85} strokeLinecap="round" />
              <circle cx={pulsoX} cy={pulsoY} r={5} fill={p.corPulso} filter={glow} />
            </g>
          )}

          {pecas.map((q) => {
            if (!q.vivo) return null;
            const corpo = corpoDe(q.i, q.h);
            const base = `translate(${q.x} ${q.y}) scale(${q.esc}) rotate(${q.tilt})`;
            const rapido = Math.abs(q.v) > 2.6;
            return (
              <g key={q.i} opacity={q.op}>
                {rapido && [0.55, 1.15].map((k, j) => (
                  <g key={j} opacity={0.24 / (j + 1)}
                     transform={`translate(${q.x} ${q.y - q.v * k}) scale(${q.esc}) rotate(${q.tilt})`}>
                    {corpo}
                  </g>
                ))}
                {aceso > 0.02 && (
                  <g opacity={0.5 * aceso} filter={glow} transform={base}>{corpo}</g>
                )}
                <g transform={base}>{corpo}</g>
                {estouro > 0.02 && (
                  <g opacity={0.45 * estouro} filter={glow} transform={base}>{corpo}</g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {pecas.map((q) => (
        <FlashLocal key={q.i} x={q.x + shakeX} y={q.y - q.h / 2 + shakeY} r={54}
                    opacity={Math.max(flash, estouro * 0.34) * fade} color={p.corCorpo} />
      ))}

      <div style={{ position: "absolute", left: cx + shakeX, top: bancadaY - 60 + shakeY, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corCorpo, p.corPulso]} count={p.ricochetN} spread={p.ricochetSpread} />
      </div>
    </AbsoluteFill>
  );
};
