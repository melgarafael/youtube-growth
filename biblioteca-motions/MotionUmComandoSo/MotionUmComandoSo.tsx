import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Chao, Laje, LajeDefs, PontoStatus, lajeGeo } from "./lajeVps";

export const TERMINAL = {
  telinha: { fill: "#0B0D12", borda: KIN.cyan, sw: 2, r: 6 },
  linha: { h: 10, cor: KIN.gold },
  capsula: { h: 14, r: 7 },
} as const;

const ARCO = Easing.bezier(0.42, 0, 0.28, 1);

const HALO = "drop-shadow(0 0 2px #05070B) drop-shadow(0 0 6px #05070B)";

export const umComandoSoSchema = z.object({
  durF: z.number().default(195),

  impactFrame: z.number().default(12),

  picoFrame: z.number().default(163),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(120),
  zonaY: z.number().default(240),
  zonaW: z.number().default(320),
  zonaH: z.number().default(660),

  lajeCx: z.number().default(273),
  lajeY: z.number().default(740),
  lajeW: z.number().default(240),
  lajeH: z.number().default(60),
  lajeDrawF: z.number().default(16),
  corpoOp: z.number().default(0.9),
  respiroF: z.number().default(25),
  respiroDurF: z.number().default(10),
  respiroAmp: z.number().default(0.02),

  telaCx: z.number().default(280),
  telaCy: z.number().default(350),
  telaW: z.number().default(220),
  telaH: z.number().default(140),
  telaF: z.number().default(88),
  telaDrawF: z.number().default(10),
  telaFillOp: z.number().default(0.95),

  linhaF: z.number().default(135),
  linhaCruzaF: z.number().default(147),
  linhaDesceF: z.number().default(151),
  linhaW: z.number().default(180),
  linhaBowX: z.number().default(58),
  rastro: z.number().default(1),

  flashR: z.number().default(80),
  shake: z.number().default(3),
  acendeF: z.number().default(8),
  acendeOp: z.number().default(0.14),
  blocos: z.number().default(4),
  blocoStaggerF: z.number().default(3),
  blocoDurF: z.number().default(9),
  pontos: z.number().default(3),
  fagulhas: z.number().default(6),

  fadeInF: z.number().default(0),
  fadeOutF: z.number().default(9),
});

export type UmComandoSoProps = z.infer<typeof umComandoSoSchema>;

export const umComandoSoDefaults: UmComandoSoProps = {
  durF: 195,
  impactFrame: 12,
  picoFrame: 163,
  transparent: true,
  zonaX: 120,
  zonaY: 240,
  zonaW: 320,
  zonaH: 660,
  lajeCx: 273,
  lajeY: 740,
  lajeW: 240,
  lajeH: 60,
  lajeDrawF: 16,
  corpoOp: 0.9,
  respiroF: 25,
  respiroDurF: 10,
  respiroAmp: 0.02,
  telaCx: 280,
  telaCy: 350,
  telaW: 220,
  telaH: 140,
  telaF: 88,
  telaDrawF: 10,
  telaFillOp: 0.95,
  linhaF: 135,
  linhaCruzaF: 147,
  linhaDesceF: 151,
  linhaW: 180,
  linhaBowX: 58,
  rastro: 1,
  flashR: 80,
  shake: 3,
  acendeF: 8,
  acendeOp: 0.14,
  blocos: 4,
  blocoStaggerF: 3,
  blocoDurF: 9,
  pontos: 3,
  fagulhas: 6,
  fadeInF: 0,
  fadeOutF: 9,
};

export const MotionUmComandoSo: React.FC<UmComandoSoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pico = p.picoFrame;

  const fIn = p.fadeInF > 0 ? interpolate(frame, [0, p.fadeInF], [0, 1], clamp) : 1;
  const fOut =
    p.fadeOutF > 0
      ? interpolate(frame, [p.durF - 1 - p.fadeOutF, p.durF - 1], [1, 0], clamp)
      : 1;
  const fade = fIn * fOut;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, pico, {
    shake: p.shake,
    flashDur: 7,
    pulse: 0.1,
  });

  const g = lajeGeo(p.lajeCx, p.lajeY, p.lajeW, { h: p.lajeH });
  const yChao = g.pes[0]!.y1 + 2;

  const nasce = interpolate(frame, [p.impactFrame - 1, p.impactFrame + p.lajeDrawF], [0, 1], {
    ...clamp,
    easing: SNAP,
  });
  const corpo = interpolate(frame, [p.impactFrame - 1, p.impactFrame + 3], [0, p.corpoOp], clamp);

  const respiro =
    1 +
    p.respiroAmp *
      Math.max(0, Math.sin((Math.PI * (frame - p.respiroF)) / p.respiroDurF)) *
      (frame >= p.respiroF && frame <= p.respiroF + p.respiroDurF ? 1 : 0);
  const lajeScale = respiro * (1 + pulse);

  const tx0 = p.telaCx - p.telaW / 2;
  const tx1 = p.telaCx + p.telaW / 2;
  const ty0 = p.telaCy - p.telaH / 2;
  const ty1 = p.telaCy + p.telaH / 2;
  const ladoP = (i: number) =>
    interpolate(frame, [p.telaF + i * 2, p.telaF + i * 2 + p.telaDrawF], [0, 1], {
      ...clamp,
      easing: SUCK,
    });
  const telaFill = interpolate(frame, [p.telaF, p.telaF + 6], [0, p.telaFillOp], clamp);

  const P0 = { x: p.telaCx, y: p.telaCy };
  const P1 = { x: g.cx + g.skew / 2, y: p.lajeY - 4 };
  const C = { x: p.telaCx + p.linhaBowX, y: (P0.y + P1.y) / 2 };
  const bez = (t: number) => ({
    x: (1 - t) * (1 - t) * P0.x + 2 * (1 - t) * t * C.x + t * t * P1.x,
    y: (1 - t) * (1 - t) * P0.y + 2 * (1 - t) * t * C.y + t * t * P1.y,
  });

  const pose = (f: number) => {
    if (f < p.linhaF) return null;
    if (f < p.linhaCruzaF) {

      const xR = interpolate(f, [p.linhaF, p.linhaCruzaF], [p.zonaX, p.telaCx + p.linhaW / 2], {
        ...clamp,
        easing: SUCK,
      });
      return { x: xR - p.linhaW / 2, y: P0.y, len: p.linhaW, sc: 1 };
    }
    if (f < p.linhaDesceF) return { x: P0.x, y: P0.y, len: p.linhaW, sc: 1 };
    const t = interpolate(f, [p.linhaDesceF, pico], [0, 1], { ...clamp, easing: ARCO });
    const b = bez(t);

    const eng = interpolate(f, [pico, pico + 6], [1, 0.12], clamp);
    return {
      x: b.x,
      y: b.y,
      len: interpolate(t, [0, 1], [p.linhaW, p.linhaW * 0.67]),
      sc: eng,
    };
  };
  const agora = pose(frame);
  const antes = pose(frame - 1);
  const tras = pose(frame - p.rastro);
  const vel = agora && antes ? Math.hypot(agora.x - antes.x, agora.y - antes.y) : 0;
  const linhaOp =
    agora === null ? 0 : interpolate(frame, [pico, pico + 6], [1, 0], clamp);

  const Barra: React.FC<{ q: NonNullable<ReturnType<typeof pose>>; op: number }> = ({ q, op }) => (
    <g
      transform={`translate(${q.x} ${q.y}) scale(${q.sc})`}
      opacity={op}
      style={{ filter: HALO }}
    >
      <rect
        x={-q.len / 2 - 4}
        y={-TERMINAL.capsula.h / 2}
        width={q.len + 8}
        height={TERMINAL.capsula.h}
        rx={TERMINAL.capsula.r}
        fill={KIN.bg}
        opacity={0.92}
      />
      <rect
        x={-q.len / 2}
        y={-TERMINAL.linha.h / 2}
        width={q.len}
        height={TERMINAL.linha.h}
        rx={TERMINAL.linha.h / 2}
        fill={TERMINAL.linha.cor}
      />
    </g>
  );

  const acende = interpolate(frame, [pico, pico + p.acendeF], [0, 1], { ...clamp, easing: SUCK });
  const bloco = (i: number) =>
    interpolate(
      frame,
      [pico + i * p.blocoStaggerF, pico + i * p.blocoStaggerF + p.blocoDurF],
      [0, 1],
      { ...clamp, easing: SNAP },
    );
  const pontoT = interpolate(frame, [pico, pico + 5, pico + 14], [0, 1, 0.35], clamp);
  const flashPico = interpolate(frame, [pico - 1, pico, pico + 2], [0, 0.85, 0], clamp);
  const flashOp = Math.max(flash * 0.9, flashPico);

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <LajeDefs id="ucs" />
        <defs>
          <clipPath id="ucs-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <linearGradient id="ucs-borrao" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={KIN.gold} stopOpacity="0" />
            <stop offset="1" stopColor={KIN.gold} stopOpacity="0.75" />
          </linearGradient>
          <clipPath id="ucs-laje">
            <path d={g.d} />
          </clipPath>
          <radialGradient id="ucs-flash">
            <stop offset="0" stopColor={KIN.cyan} stopOpacity="0.95" />
            <stop offset="0.55" stopColor={KIN.cyan} stopOpacity="0.35" />
            <stop offset="1" stopColor={KIN.cyan} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g clipPath="url(#ucs-zona)" opacity={fade}>
          <g transform={`translate(${shakeX} ${shakeY})`}>
            {frame >= p.telaF && (
              <g style={{ filter: HALO }}>
                <rect
                  x={tx0}
                  y={ty0}
                  width={p.telaW}
                  height={p.telaH}
                  rx={TERMINAL.telinha.r}
                  fill={TERMINAL.telinha.fill}
                  opacity={telaFill}
                />
                <line x1={tx0} y1={ty0} x2={tx0 + p.telaW * ladoP(0)} y2={ty0}
                      stroke={TERMINAL.telinha.borda} strokeWidth={TERMINAL.telinha.sw} strokeLinecap="round" />
                <line x1={tx1} y1={ty0} x2={tx1} y2={ty0 + p.telaH * ladoP(1)}
                      stroke={TERMINAL.telinha.borda} strokeWidth={TERMINAL.telinha.sw} strokeLinecap="round" />
                <line x1={tx1} y1={ty1} x2={tx1 - p.telaW * ladoP(2)} y2={ty1}
                      stroke={TERMINAL.telinha.borda} strokeWidth={TERMINAL.telinha.sw} strokeLinecap="round" />
                <line x1={tx0} y1={ty1} x2={tx0} y2={ty1 - p.telaH * ladoP(3)}
                      stroke={TERMINAL.telinha.borda} strokeWidth={TERMINAL.telinha.sw} strokeLinecap="round" />
                {ladoP(3) > 0.9 && (
                  <rect x={tx0 + 18} y={ty0 + 22} width={18} height={28} fill={KIN.green}
                        opacity={(frame % 30 < 16 ? 1 : 0.18) * telaFill} />
                )}
              </g>
            )}

            {nasce > 0.001 && (
              <g
                transform={`translate(${g.centro.x} ${g.centro.y}) scale(${lajeScale}) translate(${-g.centro.x} ${-g.centro.y})`}
                style={{ filter: HALO }}
              >
                <Chao x0={g.x0 - 22} x1={g.xf1 + 22} y={yChao} p={nasce} op={0.7} />
                <path d={g.d} fill={KIN.bg} opacity={corpo} />
                <path d={g.d} fill={KIN.gold} opacity={p.acendeOp * acende} />
                <Laje
                  g={g}
                  p={nasce}
                  estado="solida"
                  costura={acende}
                  sombra={0.85 * nasce}
                  yChao={yChao}
                  op={1}
                />
                <g clipPath="url(#ucs-laje)">
                  {Array.from({ length: p.blocos }, (_, i) => {
                    const b = bloco(i);
                    if (b <= 0.01) return null;
                    const fr = 0.15 + (i * 0.7) / Math.max(1, p.blocos - 1);
                    const bx = g.xf0 + (g.xf1 - g.xf0) * fr;
                    const tx = g.x0 + (g.x1 - g.x0) * fr;
                    const alto = [1, 0.66, 0.88, 0.72][i % 4]!;

                    const yBase = g.yf + 3;
                    const yAlvo = g.y + p.lajeH * 0.45;
                    const perspectiva = (yAlvo - yBase) / (g.y - g.yf);
                    return (
                      <line
                        key={i}
                        x1={bx}
                        y1={yBase}
                        x2={bx + (tx - bx) * perspectiva * b * alto}
                        y2={yBase + (yAlvo - yBase) * b * alto}
                        stroke={KIN.gold}
                        strokeWidth={30}
                        opacity={0.8}
                      />
                    );
                  })}
                </g>
                {Array.from({ length: p.pontos }, (_, i) => {
                  const fr = 0.26 + (i * 0.48) / Math.max(1, p.pontos - 1);
                  return (
                    <PontoStatus
                      key={i}
                      x={g.x0 + (g.x1 - g.x0) * fr + g.skew * 0.5}
                      y={g.y + p.lajeH * 0.2}
                      r={7}
                      estado={frame >= pico ? "travado" : "apagado"}
                      t={pontoT}
                      op={nasce}
                      glow="url(#ucs-forte)"
                    />
                  );
                })}
              </g>
            )}

            {agora && linhaOp > 0.01 && (
              <>
                {vel > 5 && tras && (
                  <polygon
                    points={`${tras.x - tras.len / 2},${tras.y} ${tras.x + tras.len / 2},${tras.y} ${agora.x + agora.len / 2},${agora.y} ${agora.x - agora.len / 2},${agora.y}`}
                    fill="url(#ucs-borrao)"
                    opacity={linhaOp * Math.min(0.4, vel / 100)}
                  />
                )}
                <Barra q={agora} op={linhaOp} />
              </>
            )}

            {flashOp > 0.01 && (
              <circle
                cx={P1.x}
                cy={P1.y}
                r={p.flashR}
                fill="url(#ucs-flash)"
                opacity={flashOp}
                style={{ mixBlendMode: "screen" }}
              />
            )}
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: P1.x + shakeX,
          top: P1.y + shakeY,
          width: 0,
          height: 0,
          opacity: fade,
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={pico}
          colors={[KIN.gold, KIN.green]}
          count={p.fagulhas}
          spread={70}
        />
      </div>
    </AbsoluteFill>
  );
};

export const verificaUmComandoSo = (): string[] => {
  const e: string[] = [];
  const d = umComandoSoDefaults;
  const g = lajeGeo(d.lajeCx, d.lajeY, d.lajeW, { h: d.lajeH });
  const x0 = d.zonaX, x1 = d.zonaX + d.zonaW, y0 = d.zonaY, y1 = d.zonaY + d.zonaH;
  if (g.x0 < x0 || g.xf1 > x1) e.push(`laje x ${g.x0}→${g.xf1} fora de ${x0}-${x1}`);
  if (g.pes[0]!.y1 + 4 > y1) e.push(`pés da laje em ${g.pes[0]!.y1} abaixo de ${y1}`);
  if (d.telaCx - d.telaW / 2 < x0 || d.telaCx + d.telaW / 2 > x1) e.push("telinha fora da zona em x");
  if (d.telaCy - d.telaH / 2 < y0) e.push("telinha fora da zona em y");
  if (d.fadeOutF < 6) e.push(`fadeOutF ${d.fadeOutF} < 6`);
  if ((d.telaW * d.telaH) / (1920 * 1080) < 0.01) e.push("telinha abaixo de 1% do quadro");
  return e;
};
