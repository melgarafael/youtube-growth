import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import type { Pose } from "./kitEnxameLoja";
import {
  avancoRecuo,
  BERCO,
  ChassiSO,
  DuasCalhas,
  Fachada,
  Grafo,
  KitDefs,
  LOJA,
  POSE_BERCO,
  POSE_CHASSI_LETREIRO,
  POSE_FULL,
  POSE_TREM_NO_QUADRANTE,
  pontoNaPolilinha,
  Pulso,
  ScrimBerco,
  transf,
  TREM,
  TremEngrenagens,
  Turbina,
  usePoseSuccao,
} from "./kitEnxameLoja";

export const setorEmMovimentoSchema = z.object({

  fase: z.enum(["travado", "estoura"]).default("travado"),
  durF: z.number().int().default(66),

  transparent: z.boolean().default(true),

  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(440),
  zonaH: z.number().default(520),

  impactFrame: z.number().default(12),

  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(4),

  fCalhas: z.number().default(2),

  fConverge: z.number().default(6),

  fMorde: z.number().default(16),
  periodoMorde: z.number().default(7.5),
  nMordidas: z.number().int().default(3),

  avancoRad: z.number().default(0.34),

  fPulsoEixo: z.number().default(26),

  fTrava: z.number().default(35),

  fContorno: z.number().default(50),
  framesContorno: z.number().default(10),

  fEstabelece: z.number().int().default(0),

  succaoF: z.number().int().default(12),

  fPropaga: z.number().default(19),

  fPostos: z.number().default(24),

  fTurbina: z.number().default(35),

  framesRosca: z.number().default(12),

  fRegime: z.number().default(58),

  framesSaida: z.number().int().default(5),

  voltaF: z.number().default(34),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corFalha: z.string().default(KIN.red),
  corAcesa: z.string().default(KIN.green),
});
export type SetorEmMovimentoProps = z.infer<typeof setorEmMovimentoSchema>;
export const setorEmMovimentoDefaults: SetorEmMovimentoProps = setorEmMovimentoSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const emVolta = (x: number, y: number, k: number) =>
  `translate(${x},${y}) scale(${k}) translate(${-x},${-y})`;

const lerpPose = (a: Pose, b: Pose, t: number): Pose => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  escala: a.escala + (b.escala - a.escala) * t,
});

const noQuadro = (lx: number, ly: number, pTrem: Pose, pOut: Pose) => ({
  x: (lx * pTrem.escala + pTrem.x) * pOut.escala + pOut.x,
  y: (ly * pTrem.escala + pTrem.y) * pOut.escala + pOut.y,
});

export const MotionSetorEmMovimento: React.FC<SetorEmMovimentoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const full = p.fase === "estoura";

  const fade =
    (p.fadeInF > 0 ? ip(frame, [0, p.fadeInF], [0, 1]) : 1) *
    (p.fadeOutF > 0 ? ip(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0]) : 1);

  const imp = useImpact(frame, fps, p.impactFrame, {
    shake: full ? 12 : 4,
    pulse: full ? 0.13 : 0.11,
  });

  const calhasOp =
    ip(frame, [p.fCalhas, p.fCalhas + 3], [0, 1], OUT) *
    (1 - ip(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], OUT));

  const converge = ip(frame, [p.fConverge, p.impactFrame], [1, 0.04], OUT);

  const nasce = ip(frame, [p.impactFrame - 8, p.impactFrame], [0, 1], SNAP);
  const nasceOp = ip(frame, [p.impactFrame - 8, p.impactFrame - 3], [0, 1], OUT);

  const mordida = avancoRecuo(frame, p.fMorde, p.nMordidas, p.periodoMorde, p.avancoRad);
  const mordidaAntes = avancoRecuo(frame - 1, p.fMorde, p.nMordidas, p.periodoMorde, p.avancoRad);

  const blurTravado =
    ip(frame, [p.impactFrame, p.impactFrame + 12], [2.4, 0], OUT) +
    c01(Math.abs(mordida.giro - mordidaAntes.giro) / 0.14) * 2.0;

  const EIXO: [number, number][] = [
    [TREM.eixos[2]!.cx, TREM.eixos[2]!.cy],
    [TREM.eixos[0]!.cx, TREM.eixos[0]!.cy],
    [TREM.cunha.x + 16, TREM.cunha.y],
  ];
  const uEixo =
    ip(frame, [p.fPulsoEixo, p.fTrava], [0, 1], SUCK) -
    ip(frame, [p.fTrava, p.fTrava + 12], [0, 1], OUT);
  const vivoEixo = frame > p.fPulsoEixo && frame < p.fTrava + 12;
  const ptEixo = pontoNaPolilinha(EIXO, c01(uEixo));
  const ptEixoAntes = pontoNaPolilinha(EIXO, c01(uEixo === 0 ? 0 : uEixo) * 0.985);

  const travas = [1, 2].map((k) =>
    ip(frame, [p.fTrava + (k - 1) * 2, p.fTrava + 8 + (k - 1) * 2], [0, 1], OUT),
  );

  const contorno = ip(frame, [p.fContorno, p.fContorno + p.framesContorno], [0, 1], OUT);
  const contornoOp = contorno * ip(frame, [p.fContorno + p.framesContorno, p.durF], [1, 0.5], OUT);

  const batidaFinal =
    mordida.indice >= p.nMordidas ? 0.16 + 0.09 * Math.sin(frame * 0.22) : mordida.batida;

  const poseOut = usePoseSuccao({
    frame,
    inicioF: p.fEstabelece,
    frames: p.succaoF,
    de: POSE_BERCO,
    para: POSE_FULL,
    blurMax: 10,
  });

  const poseTrem = lerpPose(POSE_BERCO, POSE_TREM_NO_QUADRANTE, poseOut.p);

  const contornoFull = 1 - ip(frame, [p.fEstabelece + 2, p.fEstabelece + 9], [0, 1], OUT);
  const lojaOp = ip(frame, [p.fEstabelece + 2, p.impactFrame - 2], [0, 1], OUT);

  const estilhaco = ip(frame, [p.impactFrame, p.impactFrame + 10], [0, 1], OUT);

  const w = (Math.PI * 2) / p.voltaF;
  const fArranca = p.impactFrame;
  const fDobra = p.fTurbina + p.framesRosca;
  const theta = (f: number) => {
    const a = f - fArranca;
    if (a <= 0) return 0;
    if (a <= 6) return (w * a * a) / 12;
    const base = w * 3 + w * (Math.min(f, fDobra - 4) - (fArranca + 6));
    if (f <= fDobra - 4) return base;
    const b = Math.min(f, fDobra) - (fDobra - 4);
    const rampa = w * b + (w * b * b) / 8;
    if (f <= fDobra) return base + rampa;
    return base + w * 4 + w * 2 + 2 * w * (f - fDobra);
  };
  const giroFull = theta(frame);

  const blurFull =
    poseOut.blur * ip(frame, [p.impactFrame - 3, p.impactFrame], [1, 0], OUT) +
    c01(Math.abs(giroFull - theta(frame - 1)) / (2 * w)) * 2.2;

  const voltas = giroFull / (Math.PI * 2);
  const fracVolta = voltas - Math.floor(voltas);
  const vitrine = voltas > 0.9 && fracVolta < 0.16 ? 1 - fracVolta / 0.16 : 0;

  const acesos = Array.from({ length: 9 }, (_, k) => {
    const on = ip(frame, [p.fPropaga + k * 3, p.fPropaga + 4 + k * 3], [0, 1], OUT);
    const pico = ip(frame, [p.fPropaga + k * 3, p.fPropaga + 3 + k * 3, p.fPropaga + 11 + k * 3], [0, 1, 0], OUT);
    return 0.34 + on * 0.66 + pico * 0.7;
  });
  const postos = Array.from({ length: 9 }, (_, k) =>
    ip(frame, [p.fPostos + k * 2, p.fPostos + 7 + k * 2], [0, 1], OUT),
  );

  const desce = ip(frame, [p.fTurbina - 6, p.fTurbina], [0, 1], SNAP);
  const passo = p.framesRosca / 3;
  const rosca =
    [0, 1, 2].reduce(
      (s, k) => s + ip(frame, [p.fTurbina + k * passo, p.fTurbina + (k + 1) * passo], [0, 1], SUCK),
      0,
    ) / 3;
  const assenta = useImpact(frame, fps, fDobra, { shake: 3, pulse: 0.03 });
  const sobe = ip(frame, [fDobra - 4, fDobra], [1, 1.03], OUT);

  const fSaida = p.fRegime + 6;
  const saida = ip(frame, [fSaida, fSaida + p.framesSaida], [1, 1.1], SUCK);
  const blurSaida = ip(frame, [fSaida, fSaida + p.framesSaida], [0, 7], SUCK);

  const cunhaPt = noQuadro(TREM.cunha.x, TREM.cunha.y, poseTrem, poseOut);
  const onda = ip(frame, [p.impactFrame, p.impactFrame + 18], [0, 1], OUT);

  if (full) {
    const k = sobe * saida * (1 + imp.pulse + assenta.pulse);
    return (
      <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
        {p.transparent ? null : (

          <AbsoluteFill
            style={{
              background: `radial-gradient(${44 + 14 * poseOut.p}% ${42 + 12 * poseOut.p}% at ${((LOJA.centro.x * poseOut.escala + poseOut.x) / 1920) * 100}% ${((LOJA.centro.y * poseOut.escala + poseOut.y) / 1080) * 100}%, ${p.corCorpo}1E, transparent 76%)`,
            }}
          />
        )}
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <KitDefs />
          <g
            transform={`translate(${imp.shakeX + assenta.shakeX},${imp.shakeY + assenta.shakeY})`}
            style={blurFull + blurSaida > 0.08 ? { filter: `blur(${blurFull + blurSaida}px)` } : undefined}
          >
            <g transform={transf(poseOut)}>
              <g transform={emVolta(LOJA.centro.x, LOJA.centro.y, k)}>
                <g opacity={lojaOp}>
                  <Fachada
                    pecas={[1, 1, 1, 1]}
                    acesa={vitrine}
                    interior={1}
                    quadrantes={[0.45, 1, 0.45, 0.45]}
                    fiacao={1}
                    postos={postos}
                    cor={p.corCorpo}
                    corAcesa={p.corAcesa}
                  />
                  <g transform={transf(POSE_CHASSI_LETREIRO)}>
                    <ChassiSO
                      fecha={1}
                      barramento={1}
                      baias={[1, 1, 1, 1, 1]}
                      trilho={1}
                      cor={p.corCorpo}
                    />
                    <Grafo
                      abertura={1}
                      arestas={[1, 1, 1, 1]}
                      replicas={[1, 1, 1, 1, 1]}
                      acesos={acesos}
                      cor={p.corPulso}
                      corNucleo={p.corCorpo}
                    />
                  </g>
                </g>
                {vitrine > 0.02 ? (
                  <g opacity={lojaOp}>
                    <rect
                      x={LOJA.vitrine.x + 4}
                      y={LOJA.vitrine.y + 4}
                      width={LOJA.vitrine.w - 8}
                      height={LOJA.vitrine.h - 8}
                      rx={4}
                      fill={p.corAcesa}
                      fillOpacity={0.24 * vitrine}
                    />
                    <rect
                      x={LOJA.vitrine.x}
                      y={LOJA.vitrine.y}
                      width={LOJA.vitrine.w}
                      height={LOJA.vitrine.h}
                      rx={5}
                      fill="none"
                      stroke={p.corAcesa}
                      strokeOpacity={0.9 * vitrine}
                      strokeWidth={3.4}
                    />
                  </g>
                ) : null}
                {lojaOp > 0.01 ? (
                  <g opacity={lojaOp * c01(poseOut.p * 1.6)}>
                    <rect
                      x={LOJA.quadrantes[1]!.x + 2}
                      y={LOJA.quadrantes[1]!.y + 2}
                      width={LOJA.quadrantes[1]!.w - 4}
                      height={LOJA.quadrantes[1]!.h - 4}
                      rx={5}
                      fill={KIN.bg}
                      fillOpacity={0.95}
                    />
                    <rect
                      x={LOJA.quadrantes[1]!.x + 2}
                      y={LOJA.quadrantes[1]!.y + 2}
                      width={LOJA.quadrantes[1]!.w - 4}
                      height={LOJA.quadrantes[1]!.h - 4}
                      rx={5}
                      fill="none"
                      stroke={p.corCorpo}
                      strokeOpacity={0.75}
                      strokeWidth={2.6}
                    />
                  </g>
                ) : null}
                <g transform={transf(poseTrem)}>
                  <TremEngrenagens
                    giro={giroFull}
                    cunha={1}
                    batida={0}
                    estilhaco={estilhaco}
                    contorno={1}
                    contornoOp={contornoFull}
                    cor={p.corCorpo}
                  />
                  <Turbina desce={desce} rosca={rosca} giro={giroFull} cor={p.corCorpo} />
                </g>
              </g>
            </g>
            {onda > 0.01 && onda < 0.995 ? (
              <circle
                cx={cunhaPt.x}
                cy={cunhaPt.y}
                r={30 + 1180 * onda}
                fill="none"
                stroke="#FFE7B0"
                strokeOpacity={0.6 * (1 - onda) ** 1.6}
                strokeWidth={22 * (1 - onda) + 2}
              />
            ) : null}
          </g>
        </svg>
        <Flash opacity={imp.flash} color="#FFFFFF" at={`${(cunhaPt.x / 1920) * 100}% ${(cunhaPt.y / 1080) * 100}%`} />
        <div
          style={{
            position: "absolute",
            left: cunhaPt.x - 200,
            top: cunhaPt.y - 200,
            width: 400,
            height: 400,
            pointerEvents: "none",
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.impactFrame}
            colors={[p.corFalha, p.corCorpo]}
            count={18}
            spread={300}
          />
        </div>
      </AbsoluteFill>
    );
  }

  const esc = p.zonaW / BERCO.w;
  const cx = TREM.eixos[0]!.cx;
  const cy = TREM.eixos[0]!.cy;

  const FOLGA = 8;
  const sB = {
    x0: TREM.contorno.x - FOLGA,
    y0: TREM.contorno.y - FOLGA,
    x1: TREM.contorno.x + TREM.contorno.w + FOLGA,
    y1: TREM.contorno.y + TREM.contorno.h + FOLGA,
  };
  const scrim = {
    x: p.zonaX,
    y: p.zonaY + (sB.y0 - 40) * esc,
    w: sB.x1 * esc + 40,
    h: (sB.y1 - sB.y0 + 80) * esc,
  };
  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBerco
        op={fade}
        x={scrim.x}
        y={scrim.y}
        w={scrim.w}
        h={scrim.h}
        fadeL={0}
        fadeT={40}
        fadeR={40}
        fadeB={40}
      />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="sem-pico">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} />
            <stop offset="42%" stopColor={p.corCorpo} stopOpacity={0.45} />
            <stop offset="100%" stopColor={p.corCorpo} stopOpacity={0} />
          </radialGradient>
        </defs>
        <KitDefs />
        <g
          opacity={fade}
          transform={`translate(${p.zonaX + imp.shakeX},${p.zonaY + imp.shakeY}) scale(${esc})`}
        >
          <g transform={emVolta(cx, cy, 1 + imp.pulse)}>
            {calhasOp > 0.01 ? (
              <g
                opacity={calhasOp}
                transform={`translate(0,${cy}) scale(1,${converge}) translate(0,${-cy})`}
                style={{ filter: `blur(${1.6 * converge}px)` }}
              >
                <DuasCalhas
                  cima={1}
                  baixo={1}
                  fluxo={(frame * 0.05) % 1}
                  fichas={[0.18, 0.52, 0.86].map((v) => (v + frame * 0.012) % 1)}
                  cor={p.corCorpo}
                />
              </g>
            ) : null}

            <g
              opacity={nasceOp}
              transform={emVolta(cx, cy, 0.55 + 0.45 * nasce)}
              style={blurTravado > 0.08 ? { filter: `blur(${blurTravado}px)` } : undefined}
            >
              <TremEngrenagens
                giro={mordida.giro}
                cunha={1}
                batida={batidaFinal}
                contorno={contorno}
                contornoOp={contornoOp}
                cor={p.corCorpo}
              />
            </g>

            {travas.map((t, i) =>
              t > 0.01 && t < 0.995 ? (
                <circle
                  key={i}
                  cx={TREM.eixos[i + 1]!.cx}
                  cy={TREM.eixos[i + 1]!.cy}
                  r={10 + 30 * t}
                  fill="none"
                  stroke={p.corFalha}
                  strokeOpacity={0.85 * (1 - t)}
                  strokeWidth={3.4 * (1 - t) + 1}
                />
              ) : null,
            )}

            {vivoEixo && uEixo > 0.01 ? (
              <Pulso
                x={ptEixo.x}
                y={ptEixo.y}
                de={{ x: ptEixoAntes.x, y: ptEixoAntes.y }}
                r={7}
                cor={p.corPulso}
              />
            ) : null}

            {imp.flash > 0.01 ? (
              <circle cx={cx} cy={cy} r={140} fill="url(#sem-pico)" opacity={imp.flash} />
            ) : null}
          </g>
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: p.zonaX,
          top: p.zonaY,
          width: p.zonaW,
          height: p.zonaH,
          opacity: fade,
          pointerEvents: "none",
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={p.impactFrame}
          colors={[p.corCorpo, p.corPulso]}
          count={9}
          spread={70}
        />
      </div>
    </AbsoluteFill>
  );
};
