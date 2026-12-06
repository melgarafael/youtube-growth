import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Anel, ArvoreDefs, POSES, Tronco, corpo, verificaArvoreDoRepo } from "./arvoreDoRepo";
import { Glifo } from "./glifosV2";

const _violacoes = verificaArvoreDoRepo();
if (_violacoes.length) console.warn("[u9-02] arvoreDoRepo:", _violacoes.join(" · "));

export const seloMitLiberaSchema = z.object({
  durF: z.number().int().default(258),

  transparent: z.boolean().default(true),

  impactFrame: z.number().int().default(12),
  bSelo: z.number().int().default(46),
  bTodos: z.number().int().default(155),
  bPico3: z.number().int().default(241),
  lajesF: z.array(z.number()).default([191, 215, 235]),

  lajesDx: z.array(z.number()).default([0, 8, -9]),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(9),

  entradaF: z.number().int().default(12),

  entradaPx: z.number().default(78),
  saidaF: z.number().int().default(9),

  saidaPx: z.number().default(150),
  ricocheteEntradaPx: z.number().default(3),

  aneis: z.number().int().default(4),

  grossura: z.number().default(1),

  cintaT: z.number().default(0.4),
  cintaSw: z.number().default(16),
  cintaCor: z.string().default("#1C2030"),
  corPonta: z.string().default(KIN.red),
  cintaVao0: z.number().default(40),

  cintaVao1: z.number().default(108),
  cintaAnc0: z.number().default(104),
  cintaAncD: z.number().default(18),
  cintaBow: z.number().default(12),
  cintaEntraF: z.number().int().default(7),
  cintaAbreF: z.number().int().default(11),
  cintaDash: z.number().default(24),
  cintaDashVao: z.number().default(13),
  pontaW: z.number().default(22),

  seloT: z.number().default(0.74),
  seloR: z.number().default(48),
  seloTam: z.number().default(82),
  seloQuedaF: z.number().int().default(12),
  seloY0: z.number().default(-560),
  seloRespiraHz: z.number().default(0.6),
  seloVarreF: z.number().int().default(12),

  lajeT: z.number().default(0.55),

  lajeW: z.number().default(92),
  lajeH: z.number().default(70),
  lajeSw: z.number().default(3),
  lajeQuedaF: z.number().int().default(18),
  lajeY1: z.number().default(120),

  lajeSaiPx: z.number().default(120),
  lajePopF: z.number().int().default(5),

  lajeDeriva: z.number().default(76),
  lajeGiro: z.number().default(5),
  moedaR: z.number().default(22),

  shakeSelo: z.number().default(5),
  shakeFim: z.number().default(3),
  pulse: z.number().default(0.12),
  inunda: z.number().default(0.62),
  ricochete: z.number().int().default(10),
  anelCianoF: z.number().int().default(11),

  zonaX: z.number().default(80),
  zonaY: z.number().default(280),
  zonaW: z.number().default(300),
  zonaH: z.number().default(680),

  corCorpo: z.string().default(KIN.bg),
  corAnel: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corMoeda: z.string().default(KIN.green),
});
export const seloMitLiberaDefaults: z.infer<typeof seloMitLiberaSchema> =
  seloMitLiberaSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const CintaMetade: React.FC<{
  lado: -1 | 1; y: number; xIn: number; xAnc: number; bow: number; sw: number;
  cor: string; corPonta: string; pontaW: number; dash: string; op: number;
}> = ({ lado, y, xIn, xAnc, bow, sw, cor, corPonta, pontaW, dash, op }) => {
  if (op <= 0.004) return null;
  const xi = lado * xIn, xa = lado * xAnc;

  const d =
    `M ${xi.toFixed(1)} ${(y + bow).toFixed(1)} ` +
    `Q ${(lado * (xIn + xAnc) * 0.5).toFixed(1)} ${(y + bow * 0.72).toFixed(1)} ${xa.toFixed(1)} ${(y - 6).toFixed(1)} ` +
    `Q ${(xa + lado * 13).toFixed(1)} ${(y - 2).toFixed(1)} ${(xa + lado * 9).toFixed(1)} ${(y + 22).toFixed(1)}`;

  const h = sw / 2, yb = y + bow, p = pontaW;
  const rasgo =
    `M ${(xi + lado * p * 0.24).toFixed(1)} ${(yb - h - 3).toFixed(1)} ` +
    `L ${(xi - lado * 2).toFixed(1)} ${(yb - h * 0.34).toFixed(1)} ` +
    `L ${(xi + lado * p * 0.3).toFixed(1)} ${(yb + h * 0.28).toFixed(1)} ` +
    `L ${(xi - lado * 1).toFixed(1)} ${(yb + h + 3).toFixed(1)}`;
  return (
    <g opacity={op}>
      <path d={d} fill="none" stroke={cor} strokeWidth={sw} strokeOpacity={0.96}
            strokeLinecap="butt" strokeLinejoin="round" strokeDasharray={dash} />
      <path d={d} fill="none" stroke={corPonta} strokeWidth={1.4} strokeOpacity={0.2}
            strokeLinecap="butt" strokeDasharray={dash} />
      <path d={rasgo} fill="none" stroke={corPonta} strokeWidth={4.2} strokeOpacity={0.98}
            strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const Laje: React.FC<{
  x: number; y: number; w: number; h: number; sw: number; esc: number; op: number; giro: number;
  cor: string; corAresta: string; moeda: number; corMoeda: string; moedaR: number;
}> = ({ x, y, w, h, sw, esc, op, giro, cor, corAresta, moeda, corMoeda, moedaR }) => {
  if (op <= 0.004) return null;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(2)}) scale(${esc.toFixed(3)})`} opacity={op}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6}
            fill={cor} fillOpacity={0.97} stroke={corAresta} strokeWidth={sw} strokeOpacity={0.95} />
      <line x1={-w / 2 + 14} y1={-h / 6} x2={w / 2 - 14} y2={-h / 6}
            stroke={corAresta} strokeWidth={1.6} strokeOpacity={0.4} strokeLinecap="round" />
      <line x1={-w / 2 + 14} y1={h / 6} x2={w / 2 - 30} y2={h / 6}
            stroke={corAresta} strokeWidth={1.6} strokeOpacity={0.4} strokeLinecap="round" />
      {moeda > 0.004 ? (
        <g>
          <circle cx={0} cy={0} r={moedaR} fill={cor} fillOpacity={0.98}
                  stroke={corMoeda} strokeWidth={3} strokeOpacity={0.95 * moeda} />
          <circle cx={0} cy={0} r={moedaR * 0.46} fill={corMoeda} fillOpacity={0.9 * moeda} />
        </g>
      ) : null}
    </g>
  );
};

export const MotionSeloMitLibera: React.FC<z.infer<typeof seloMitLiberaSchema>> = ({
  durF, transparent,
  impactFrame, bSelo, bTodos, bPico3, lajesF, lajesDx, fadeInF, fadeOutF,
  entradaF, entradaPx, saidaF, saidaPx, ricocheteEntradaPx,
  aneis, grossura,
  cintaT, cintaSw, cintaCor, corPonta, cintaVao0, cintaVao1, cintaAnc0, cintaAncD, cintaBow,
  cintaEntraF, cintaAbreF, cintaDash, cintaDashVao, pontaW,
  seloT, seloR, seloTam, seloQuedaF, seloY0, seloRespiraHz, seloVarreF,
  lajeT, lajeW, lajeH, lajeSw, lajeQuedaF, lajeY1, lajeSaiPx, lajePopF, lajeDeriva, lajeGiro, moedaR,
  shakeSelo, shakeFim, pulse, inunda, ricochete, anelCianoF,
  zonaX, zonaY, zonaW, zonaH,
  corCorpo, corAnel, corPulso, corMoeda,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u902";
  const last = durF - 1;

  const g = POSES.ESTREITA;
  const c = corpo(g);
  const G = Math.max(1, grossura);

  const fade = ip(frame, [0, fadeInF], [0, 1]) * ip(frame, [last - fadeOutF, last], [1, 0]);

  const desloc = (f: number) => {
    const entra = ip(f, [0, entradaF], [-entradaPx, 0], SUCK);
    const ric = f >= entradaF && f < entradaF + 10
      ? ricocheteEntradaPx * Math.exp(-(f - entradaF) / 3.2) * Math.sin((f - entradaF) * 1.15)
      : 0;
    const sai = ip(f, [last - saidaF, last], [0, -saidaPx], SUCK);
    return entra + ric + sai;
  };
  const dy = desloc(frame);
  const velCorpo = Math.abs(dy - desloc(frame - 1));

  const impSelo = useImpact(frame, fps, bSelo, { shake: shakeSelo, pulse, flashDur: 6 });
  const impFim = useImpact(frame, fps, bPico3, { shake: shakeFim, pulse: pulse * 0.6, flashDur: 6 });
  const shakeX = impSelo.shakeX + impFim.shakeX;
  const shakeY = impSelo.shakeY + impFim.shakeY;

  const inundaSelo = Math.min(1, (impSelo.flash + impFim.flash) / 0.42) * inunda;

  const cintaY = -c.L * cintaT;
  const seloY = -c.L * seloT;
  const lajeY0 = -c.L * lajeT;

  const cintaP = ip(frame, [impactFrame - cintaEntraF, impactFrame], [0, 1], OUT);
  const cintaRic = frame >= impactFrame && frame < impactFrame + 10
    ? 3 * Math.exp(-(frame - impactFrame) / 3.2) * Math.sin((frame - impactFrame) * 1.15)
    : 0;
  const abre = ip(frame, [bTodos, bTodos + cintaAbreF], [0, 1], SUCK);
  const vao = cintaVao0 + (cintaVao1 - cintaVao0) * abre;
  const xIn = vao / 2;
  const xAnc = cintaAnc0 + cintaAncD * abre;

  const dashVao = ip(frame, [bSelo, bSelo + 4], [cintaDashVao, 0], OUT);
  const dash = dashVao > 0.05 ? `${cintaDash} ${dashVao.toFixed(2)}` : "none";

  const seloQ = ip(frame, [bSelo - seloQuedaF, bSelo], [0, 1], SUCK);
  const seloVivo = frame >= bSelo - seloQuedaF;
  const seloYNow = seloY0 + (seloY - seloY0) * seloQ;
  const velSelo = seloVivo
    ? Math.abs(seloYNow - (seloY0 + (seloY - seloY0) * ip(frame - 1, [bSelo - seloQuedaF, bSelo], [0, 1], SUCK)))
    : 0;
  const respira = frame > bSelo
    ? 0.86 + 0.14 * Math.sin((frame - bSelo) * ((2 * Math.PI * seloRespiraHz) / fps))
    : 1;
  const seloEsc = 1 + (impSelo.pulse + impFim.pulse) * 0.9;

  const varre = ip(frame, [bTodos, bTodos + seloVarreF], [0, 1], OUT);
  const varreVivo = frame >= bTodos && frame < bTodos + seloVarreF;

  const yPisoZona = zonaY + zonaH - g.base;
  const gr = Math.abs(lajeGiro) * (Math.PI / 180);
  const yMorteLaje = yPisoZona - ((lajeH / 2) * Math.cos(gr) + (lajeW / 2) * Math.sin(gr));
  const lajes = [0, 1, 2].map((i) => {
    const b = lajesF[i] ?? 999;
    const dx = lajesDx[i] ?? 0;
    const t = ip(frame, [b, b + lajeQuedaF], [0, 1], Easing.in(Easing.quad));
    const tAnt = ip(frame - 1, [b, b + lajeQuedaF], [0, 1], Easing.in(Easing.quad));
    const y = lajeY0 + (lajeY1 - lajeY0) * t;

    const lado = i % 2 === 0 ? -1 : 1;
    const solta = Math.pow(Math.max(0, (t - 0.32) / 0.68), 1.35);
    return {
      viva: frame >= b - lajePopF && t < 1,
      x: dx * (0.3 + 0.7 * t) + lado * lajeDeriva * solta,
      giro: lado * lajeGiro * solta,
      y,
      esc: ip(frame, [b - lajePopF, b], [0.86, 1], SNAP),
      vel: Math.abs((lajeY1 - lajeY0) * (t - tAnt)),

      op: ip(y, [yMorteLaje - lajeSaiPx, yMorteLaje], [1, 0]),
      moeda: i === 2 ? ip(frame, [b, b + 6], [0, 1], OUT) : 0,
    };
  });

  const anelCiano = Math.max(
    ...[0, 1, 2].map((i) =>
      ip(frame, [lajesF[i] ?? 999, (lajesF[i] ?? 999) + 3, (lajesF[i] ?? 999) + anelCianoF], [0, 1, 0]),
    ),
  );

  const B = `translate(${(g.cx + shakeX).toFixed(2)} ${(g.base + dy + shakeY).toFixed(2)})`;
  const seloCx = g.cx + shakeX;
  const seloCy = g.base + dy + shakeY + seloY;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <ArvoreDefs id={uid} />
          <clipPath id={`${uid}-zona`}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <clipPath id={`${uid}-disco`}>
            <circle cx={0} cy={seloY} r={seloR - 1} />
          </clipPath>
          <radialGradient id={`${uid}-inunda`}>
            <stop offset="0%" stopColor={corAnel} stopOpacity="0.95" />
            <stop offset="62%" stopColor={corAnel} stopOpacity="0.42" />
            <stop offset="100%" stopColor={corAnel} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g clipPath={`url(#${uid}-zona)`} opacity={fade}>
          <g transform={B}>
            {velCorpo > 3
              ?

                Array.from({ length: 8 }, (_, j) => ({ k: (j + 1) * 0.131, o: (0.105 - j * 0.011) / 2 })).map(
                  ({ k, o }, j) => (
                    <g key={`mb${j}`} transform={`translate(0 ${(-(dy - desloc(frame - 1)) * k).toFixed(1)})`}>
                      <Tronco c={c} p={1} aneis={0} grossura={G} silhueta corSilhueta={corCorpo}
                              op={o} raiz={false} />
                    </g>
                  ),
                )
              : null}

            <Tronco c={c} p={1} aneis={aneis} grossura={G} silhueta corSilhueta={corCorpo}
                    cor={corAnel} raiz={false} />

            {anelCiano > 0.01
              ? Array.from({ length: aneis }, (_, i) => (
                  <Anel key={`ac${i}`} c={c} i={i} p={1} cor={corPulso} grossura={G}
                        op={0.92 * anelCiano} />
                ))
              : null}

            {cintaP > 0.01 ? (
              <g transform={`translate(0 ${cintaRic.toFixed(2)})`}>
                {([-1, 1] as const).map((lado) => (
                  <CintaMetade key={lado} lado={lado} y={cintaY}
                               xIn={xIn} xAnc={xAnc} bow={cintaBow} sw={cintaSw}
                               cor={cintaCor} corPonta={corPonta} pontaW={pontaW}
                               dash={dash} op={cintaP} />
                ))}
              </g>
            ) : null}

            {lajes.map((L, i) =>
              L.viva ? (
                <g key={`lj${i}`}>
                  {L.vel > 6
                    ? [1, 2].map((k) => (
                        <g key={k} opacity={0.15 / k}>
                          <Laje x={L.x} y={L.y - L.vel * 0.42 * k} w={lajeW} h={lajeH} sw={lajeSw}
                                esc={L.esc} op={L.op} giro={L.giro} cor={corCorpo} corAresta={corAnel}
                                moeda={0} corMoeda={corMoeda} moedaR={moedaR} />
                        </g>
                      ))
                    : null}
                  <Laje x={L.x} y={L.y} w={lajeW} h={lajeH} sw={lajeSw} esc={L.esc} op={L.op}
                        giro={L.giro} cor={corCorpo} corAresta={corAnel} moeda={L.moeda}
                        corMoeda={corMoeda} moedaR={moedaR} />
                </g>
              ) : null,
            )}

            {seloVivo ? (
              <g>
                {velSelo > 6
                  ? [1, 2].map((k) => (
                      <circle key={`sb${k}`} cx={0} cy={seloYNow - velSelo * 0.4 * k} r={seloR}
                              fill={corCorpo} fillOpacity={0.22 / k} />
                    ))
                  : null}
                <g transform={`translate(0 ${(seloYNow - seloY).toFixed(1)}) translate(0 ${seloY.toFixed(1)}) scale(${seloEsc.toFixed(3)}) translate(0 ${(-seloY).toFixed(1)})`}>
                  <circle cx={0} cy={seloY} r={seloR} fill={corCorpo} fillOpacity={0.98}
                          stroke={corAnel} strokeWidth={2.6} strokeOpacity={0.42 * respira} />
                  {inundaSelo > 0.004 ? (
                    <circle cx={0} cy={seloY} r={seloR - 1} fill={`url(#${uid}-inunda)`}
                            opacity={inundaSelo} />
                  ) : null}
                  <Glifo nome="selo" cor={corAnel} tam={seloTam} x={0} y={seloY}
                         peso={2.1} opacidade={0.7 + 0.3 * respira} />
                  {varreVivo ? (
                    <g clipPath={`url(#${uid}-disco)`}>
                      <rect x={-seloR * 2.2 + varre * seloR * 4.4} y={seloY - seloR * 1.6}
                            width={seloR * 0.66} height={seloR * 3.2} fill={corAnel}
                            fillOpacity={0.5 * (1 - Math.abs(varre * 2 - 1))}
                            transform={`rotate(-18 ${(-seloR * 2.2 + varre * seloR * 4.4).toFixed(1)} ${seloY.toFixed(1)})`} />
                    </g>
                  ) : null}
                </g>
              </g>
            ) : null}
          </g>
        </g>
      </svg>

      {frame >= bSelo && frame < bSelo + 24 ? (
        <div style={{
          position: "absolute",
          left: Math.max(zonaX, Math.min(zonaX + zonaW - 132, seloCx - 66)),
          top: Math.max(zonaY, Math.min(zonaY + zonaH - 132, seloCy - 66)),
          width: 132, height: 132, overflow: "hidden", opacity: fade, pointerEvents: "none",
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={bSelo} colors={[corAnel, corPulso]}
                    count={ricochete} spread={30} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
