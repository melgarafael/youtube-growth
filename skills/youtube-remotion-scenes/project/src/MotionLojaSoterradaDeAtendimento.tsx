import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  BolhaMsg,
  ChassiSO,
  Fachada,
  KitDefs,
  LOJA,
  POSE_CHASSI_LETREIRO,
  POSE_LOJA_B1_03,
  Pulso,
  ScrimBerco,
  Tr,
  ZONA_B1_03,
  dBolha,
  respiro,
  transf,
} from "./kitEnxameLoja";

export const lojaSoterradaDeAtendimentoSchema = z.object({
  durF: z.number().int().default(147),

  transparent: z.boolean().default(true),

  zonaX: z.number().default(ZONA_B1_03.x),
  zonaY: z.number().default(ZONA_B1_03.y),
  zonaW: z.number().default(ZONA_B1_03.w),
  zonaH: z.number().default(ZONA_B1_03.h),

  scrimOp: z.number().default(1),
  scrimX: z.number().default(0),
  scrimY: z.number().default(0),
  scrimW: z.number().default(510),
  scrimH: z.number().default(556),
  scrimFadeL: z.number().default(0),
  scrimFadeT: z.number().default(44),
  scrimFadeR: z.number().default(76),
  scrimFadeB: z.number().default(46),

  scrimRampaF: z.number().int().default(11),

  lojaX: z.number().default(POSE_LOJA_B1_03.x),
  lojaY: z.number().default(POSE_LOJA_B1_03.y),
  lojaEscala: z.number().default(POSE_LOJA_B1_03.escala),

  fTraco: z.number().default(2),
  pecaDrawF: z.number().default(7),
  pecaStaggerF: z.number().default(2.5),

  fPeso: z.number().int().default(17),
  pesoF: z.number().default(9),
  swBase: z.number().default(3),
  swPeso: z.number().default(4),

  chassiNoLetreiro: z.boolean().default(true),

  respiroAmp: z.number().default(0.012),

  linhas: z.array(z.number()).default([5, 5, 4, 4, 3, 2, 1]),

  monteCX: z.number().default(323),
  monteBaseY: z.number().default(514),
  linhaPasso: z.number().default(21),
  colunaPasso: z.number().default(30),
  bolhaW: z.number().default(38),
  bolhaH: z.number().default(26),
  bolhaSw: z.number().default(2.2),

  bolhaHalo: z.number().default(2.6),

  fCai: z.number().int().default(40),
  nLento: z.number().int().default(2),
  staggerLentoF: z.number().default(4),

  fAcelera: z.number().int().default(48),
  staggerRapidoF: z.number().default(0.55),

  quedaLentaF: z.number().default(12),
  quedaF: z.number().default(7.5),

  rastroMaxPx: z.number().default(58),
  blurMaxPx: z.number().default(2.5),

  impactFrame: z.number().int().default(62),
  shake: z.number().default(4),
  pulse: z.number().default(0.022),
  flashF: z.number().default(3),

  engasgoF: z.number().int().default(5),

  fPulso: z.number().int().default(78),
  fDrena: z.number().int().default(83),
  drenaCadaF: z.number().default(2),
  drenaF: z.number().default(6),

  riscoF: z.number().default(9),
  riscoLen: z.number().default(22),

  ricochetN: z.number().int().default(12),
  ricochetSpread: z.number().default(34),
  fadeSaidaF: z.number().int().default(7),

  corLoja: z.string().default(KIN.gold),
  corBolha: z.string().default(KIN.paper),
  corPulso: z.string().default(KIN.cyan),
  corRisco: z.string().default(KIN.green),
});

export const lojaSoterradaDeAtendimentoDefaults = lojaSoterradaDeAtendimentoSchema.parse({});

const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const QUEDA = Easing.in(Easing.quad);

export const MotionLojaSoterradaDeAtendimento: React.FC<
  z.infer<typeof lojaSoterradaDeAtendimentoSchema>
> = ({
  durF, transparent,
  zonaX, zonaY, zonaW, zonaH,
  scrimOp, scrimX, scrimY, scrimW, scrimH, scrimFadeL, scrimFadeT, scrimFadeR, scrimFadeB,
  scrimRampaF,
  lojaX, lojaY, lojaEscala, fTraco, pecaDrawF, pecaStaggerF, fPeso, pesoF, swBase, swPeso,
  chassiNoLetreiro, respiroAmp,
  linhas, monteCX, monteBaseY, linhaPasso, colunaPasso, bolhaW, bolhaH, bolhaSw, bolhaHalo,
  fCai, nLento, staggerLentoF, fAcelera, staggerRapidoF, quedaLentaF, quedaF,
  rastroMaxPx, blurMaxPx,
  impactFrame, shake, pulse, flashF, engasgoF,
  fPulso, fDrena, drenaCadaF, drenaF, riscoF, riscoLen,
  ricochetN, ricochetSpread, fadeSaidaF,
  corLoja, corBolha, corPulso, corRisco,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeOut = fadeSaidaF > 0 ? ip(frame, [durF - fadeSaidaF, durF - 1], [1, 0], OUT) : 1;
  const rampaScrim = ip(frame, [1, scrimRampaF], [0, 1], OUT);

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse });

  const flash = ip(frame, [impactFrame - 1, impactFrame, impactFrame + flashF], [0, 1, 0]) * fadeOut;

  const peca = (i: number) =>
    c01(ip(frame, [fTraco + pecaStaggerF * i, fTraco + pecaStaggerF * i + pecaDrawF], [0, 1], OUT));
  const pecas: [number, number, number, number] = [peca(0), peca(1), peca(2), peca(3)];
  const nasceEscala = ip(frame, [fTraco, fTraco + 11], [0.9, 1], SNAP);
  const peso = ip(frame, [fPeso, fPeso + pesoF], [0, 1], OUT);
  const sw = swBase + (swPeso - swBase) * peso;

  const faseResp =
    frame < impactFrame
      ? frame
      : frame < impactFrame + engasgoF
        ? impactFrame
        : frame - engasgoF;
  const resp = respiro(faseResp, 0, respiroAmp) * (1 + imp.pulse);

  const slots = React.useMemo(() => {
    const out: { x: number; y: number; rot: number; r: number; abaixo: number }[] = [];
    linhas.forEach((n, r) => {
      const cnt = Math.max(0, Math.round(n));

      const off = ((r * 53) % 7 - 3) * 4;
      const abaixo = out.length;
      for (let j = 0; j < cnt; j++) {
        const i = out.length;
        out.push({
          x: monteCX + off + (j - (cnt - 1) / 2) * colunaPasso,
          y: monteBaseY - bolhaH / 2 - r * linhaPasso + (((i * 29) % 5) - 2) * 2,
          rot: (((i * 17) % 9) - 4) * 1.8,
          r,
          abaixo,
        });
      }
    });
    return out;
  }, [linhas, monteCX, monteBaseY, linhaPasso, colunaPasso, bolhaH]);

  const umbral = {
    x: LOJA.soleiraPt.x * lojaEscala + lojaX,
    y: LOJA.soleiraPt.y * lojaEscala + lojaY,
  };
  const soleiraX0 = LOJA.caixa.x * lojaEscala + lojaX;
  const soleiraX1 = (LOJA.caixa.x + LOJA.caixa.w) * lojaEscala + lojaX;

  const absArr = slots.map((_, i) =>
    c01(ip(frame, [fDrena + drenaCadaF * i, fDrena + drenaCadaF * i + drenaF], [0, 1], SUCK)),
  );

  const bolhas = slots.map((s, i) => {
    const inicio =
      i < nLento ? fCai + staggerLentoF * i : fAcelera + staggerRapidoF * (i - nLento);
    const pousa = inicio + (i < nLento ? quedaLentaF : quedaF);
    const nasceX = s.x + (((i * 37) % 9) - 4) * 7;
    const nasceY = 8 + ((i * 13) % 4) * 9;

    const fracAbaixo =
      s.abaixo === 0 ? 0 : absArr.slice(0, s.abaixo).reduce((a, b) => a + b, 0) / s.abaixo;
    const alvoY = s.y + s.r * linhaPasso * fracAbaixo;

    const u = (f: number) => ip(f, [inicio, pousa], [0, 1], QUEDA);
    const un = u(frame);
    const ua = u(frame - 1);
    const vy = Math.abs((alvoY - nasceY) * (un - ua));

    const dst = fDrena + drenaCadaF * i;
    const abs = absArr[i] ?? 0;

    const px = nasceX + (s.x - nasceX) * un;
    const py = nasceY + (alvoY - nasceY) * un;

    const pxA = nasceX + (s.x - nasceX) * ua;
    const pyA = nasceY + (alvoY - nasceY) * ua;
    const dRastro = Math.min(rastroMaxPx, Math.hypot(px - pxA, py - pyA));
    const kR = dRastro > 0.001 ? dRastro / Math.max(0.001, Math.hypot(px - pxA, py - pyA)) : 0;

    const nasc = c01(ip(frame, [inicio, inicio + 3], [0, 1], SNAP));
    const settle = frame >= pousa ? ip(frame, [pousa, pousa + 5], [1.18, 1], OUT) : 1;
    const escala = (0.6 + 0.4 * nasc) * settle * (1 - 0.88 * abs);

    return {
      x: px + (umbral.x - px) * abs,
      y: py + (umbral.y - py) * abs,
      rot: s.rot * (1 - abs),
      escala,
      op: nasc * (1 - abs),
      blur: frame >= pousa ? 0 : Math.min(blurMaxPx, vy / 26),
      rastro: frame < pousa && dRastro > 7 ? dRastro : 0,
      rastroDe: { x: px - (px - pxA) * kR, y: py - (py - pyA) * kR },
      vivo: frame >= inicio - 1 && abs < 0.99,

      risco: interpolate(frame - dst, [0, 2, riscoF], [0, 1, 0], clamp),
      riscoCresce: c01(ip(frame, [dst, dst + 2], [0, 1], OUT)),
      sx: s.x,
      sy: alvoY,
    };
  });

  const uPulso = ip(frame, [fPulso, fDrena], [0, 1], OUT);
  const pulsoX = soleiraX0 + (umbral.x - soleiraX0) * uPulso;
  const pulsoVivo = frame >= fPulso - 1 && frame < fDrena + 3;
  const fUltimo = fDrena + drenaCadaF * Math.max(0, slots.length - 1) + drenaF;
  const succao =
    c01(ip(frame, [fDrena, fDrena + 4], [0, 1], OUT)) *
    (1 - c01(ip(frame, [fUltimo, fUltimo + 8], [0, 1], OUT)));
  const respSuccao = 0.7 + 0.3 * Math.sin(frame * 0.34);

  const poseLoja = transf({ x: lojaX, y: lojaY, escala: lojaEscala });
  const respiraT =
    `translate(${LOJA.centro.x},${LOJA.centro.y}) scale(${resp}) ` +
    `translate(${-LOJA.centro.x},${-LOJA.centro.y})`;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: zonaX,
          top: zonaY,
          width: zonaW,
          height: zonaH,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <ScrimBerco
          op={rampaScrim * fadeOut * scrimOp}
          x={scrimX}
          y={scrimY}
          w={scrimW}
          h={scrimH}
          fadeL={scrimFadeL}
          fadeT={scrimFadeT}
          fadeR={scrimFadeR}
          fadeB={scrimFadeB}
        />

        {flash > 0.004 ? (
          <div
            style={{
              position: "absolute",
              left: umbral.x - 200,
              top: umbral.y - 230,
              width: 400,
              height: 300,
              background:
                `radial-gradient(46% 46% at 200px 160px, rgba(255,255,255,${flash * 0.5}), ` +
                `rgba(255,194,75,${flash * 0.26}) 44%, transparent 72%)`,
              mixBlendMode: "screen",
            }}
          />
        ) : null}

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: umbral.x * 2,
            height: umbral.y * 2,
            opacity: fadeOut,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={fUltimo}
            colors={[corRisco, corPulso]}
            count={ricochetN}
            spread={ricochetSpread}
          />
        </div>
      </div>

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <KitDefs />
        <defs>
          <clipPath id="b103-zona">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
        </defs>

        <g clipPath="url(#b103-zona)">
          <g
            transform={`translate(${zonaX + imp.shakeX},${zonaY + imp.shakeY})`}
            opacity={fadeOut}
          >
            <g transform={poseLoja}>
              <g transform={respiraT}>
                <Fachada
                  pecas={pecas}
                  acesa={0}
                  interior={0}
                  quadrantes={[0, 0, 0, 0]}
                  fiacao={0}
                  postos={[]}
                  sombra={peso}
                  cor={corLoja}
                  sw={sw}
                />
                {chassiNoLetreiro && pecas[3] > 0.02 ? (
                  <g
                    transform={`translate(${POSE_CHASSI_LETREIRO.x},${POSE_CHASSI_LETREIRO.y}) scale(${POSE_CHASSI_LETREIRO.escala})`}
                    opacity={pecas[3]}
                  >
                    <ChassiSO
                      fecha={pecas[3]}
                      barramento={pecas[3]}
                      baias={[pecas[3], pecas[3], pecas[3], pecas[3], pecas[3]]}
                      trilho={pecas[3]}
                      aceso={0.7 + succao * 0.45}
                      cor={corLoja}
                      sw={sw}
                    />
                  </g>
                ) : null}
                {succao > 0.02 ? (
                  <Tr
                    d={`M ${LOJA.soleira.x} ${LOJA.soleira.y} L ${LOJA.soleira.x + LOJA.soleira.w} ${LOJA.soleira.y}`}
                    cor={corPulso}
                    sw={sw * 1.1}
                    op={0.5 * succao * respSuccao}
                    halo={4.4}
                  />
                ) : null}
              </g>
            </g>

            {bolhas.map((b, i) =>
              !b.vivo || b.rastro <= 0 || b.op <= 0.02 ? null : (
                <line
                  key={`t${i}`}
                  x1={b.rastroDe.x}
                  y1={b.rastroDe.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={corBolha}
                  strokeOpacity={0.22 * b.op}
                  strokeWidth={bolhaH * 0.42 * b.escala}
                  strokeLinecap="round"
                />
              ),
            )}

            {bolhas.map((b, i) =>
              !b.vivo || b.op <= 0.02 ? null : (
                <g
                  key={`b${i}`}
                  transform={`translate(${b.x},${b.y}) rotate(${b.rot}) scale(${b.escala})`}
                  opacity={b.op}
                  style={b.blur > 0.08 ? { filter: `blur(${b.blur}px)` } : undefined}
                >
                  <path
                    d={dBolha(0, 0, bolhaW, bolhaH)}
                    fill="none"
                    stroke={KIN.bg}
                    strokeOpacity={0.42}
                    strokeWidth={bolhaSw * bolhaHalo}
                    strokeLinejoin="round"
                  />
                  <BolhaMsg
                    cx={0}
                    cy={0}
                    w={bolhaW}
                    h={bolhaH}
                    cor={corBolha}
                    sw={bolhaSw}
                    op={0.92}
                    fillOp={0.13}
                  />
                </g>
              ),
            )}

            {bolhas.map((b, i) =>
              b.risco <= 0.02 ? null : (
                <Tr
                  key={`r${i}`}
                  d={
                    `M ${b.sx - (riscoLen / 2) * b.riscoCresce} ${b.sy} ` +
                    `L ${b.sx + (riscoLen / 2) * b.riscoCresce} ${b.sy}`
                  }
                  cor={corRisco}
                  sw={4}
                  op={0.95 * b.risco}
                  halo={5}
                />
              ),
            )}

            {succao > 0.02 ? (
              <g opacity={succao}>
                <Pulso
                  x={umbral.x}
                  y={umbral.y}
                  r={5 + 3 * respSuccao}
                  cor={corPulso}
                  op={0.9 * respSuccao}
                />
              </g>
            ) : null}
            {pulsoVivo ? (
              <Pulso
                x={pulsoX}
                y={umbral.y}
                r={7}
                cor={corPulso}
                de={{ x: Math.max(soleiraX0, pulsoX - 46), y: umbral.y }}
                op={c01(ip(frame, [fPulso, fPulso + 2], [0, 1], OUT))}
              />
            ) : null}
            {pulsoVivo && uPulso < 1 ? (
              <line
                x1={soleiraX0}
                y1={umbral.y}
                x2={soleiraX1}
                y2={umbral.y}
                stroke={corPulso}
                strokeOpacity={0.22}
                strokeWidth={2}
              />
            ) : null}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
