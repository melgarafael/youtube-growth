import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, Ricochet, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { Calha, Engrenagem, ESTEIRA, FichaEsteira, bocaXY } from "./esteiraInstalador";

const perfilD = (r: number) => {
  const xc = 0.37 * r, yc = 0.929 * r;
  const kx0 = -0.30 * r, kx1 = -0.02 * r;
  const ky0 = -0.9539 * r, ky1 = -0.9998 * r;
  const kf = -0.18 * r;
  return [
    `M${xc} ${-yc}`,
    `L${xc} ${yc}`,
    `A${r} ${r} 0 1 1 ${kx0} ${ky0}`,
    `L${kx0} ${kf}`,
    `L${kx1} ${kf}`,
    `L${kx1} ${ky1}`,
    `A${r} ${r} 0 0 1 ${xc} ${-yc}`,
    "Z",
  ].join(" ");
};

const Peca: React.FC<{ r: number; cor: string; sw?: number; op?: number; glow?: string }> = ({
  r, cor, sw = 3, op = 1, glow,
}) =>
  op <= 0.005 ? null : (
    <path d={perfilD(r)} fill={KIN.bg} fillOpacity={0.96} stroke={cor} strokeWidth={sw}
          strokeLinejoin="round" opacity={op} filter={glow} />
  );

const Balao: React.FC<{
  cx: number; cy: number; w: number; h: number; rx: number;
  fill: number; cor: string; sw: number; op: number;
}> = ({ cx, cy, w, h, rx, fill, cor, sw, op }) => {
  const x0 = cx - w / 2;
  const y1 = cy + h / 2;
  return (
    <g opacity={op}>
      <path d={`M${x0 + 4} ${y1 - 15} L${x0 - 14} ${y1 + 5} L${x0 + 6} ${y1 - 1} Z`}
            fill={KIN.bg} fillOpacity={fill} stroke={cor} strokeWidth={sw} strokeLinejoin="round" />
      <rect x={x0} y={cy - h / 2} width={w} height={h} rx={rx}
            fill={KIN.bg} fillOpacity={fill} stroke={cor} strokeWidth={sw} />
    </g>
  );
};

const quica = (t: number, v0: number, g: number, chao: number, rest: number) => {
  const y = v0 * t + 0.5 * g * t * t;
  if (y <= chao) return y;
  const tq = (-v0 + Math.sqrt(Math.max(0, v0 * v0 + 2 * g * chao))) / g;
  const vq = (v0 + g * tq) * rest;
  const d = t - tq;
  return chao - (vq * d - 0.5 * g * d * d);
};

export const chatSemMioloSchema = z.object({
  durF: z.number().default(282),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(3),
  fadeOutF: z.number().default(12),

  zonaX: z.number().default(1480),
  zonaY: z.number().default(280),
  zonaW: z.number().default(320),
  zonaH: z.number().default(340),

  balaoCx: z.number().default(160),
  balaoW: z.number().default(152),
  balaoH: z.number().default(54),
  balaoRx: z.number().default(13),
  balaoSw: z.number().default(2.6),
  balaoFill: z.number().default(0.95),
  balaoY1: z.number().default(64),
  balaoY2: z.number().default(130),
  balaoY3: z.number().default(196),
  balaoY4: z.number().default(262),
  nasceF1: z.number().default(0),
  nasceF2: z.number().default(125),
  nasceF3: z.number().default(162),
  nasceF4: z.number().default(173),
  nasceDurF: z.number().default(12),
  nasceDy: z.number().default(36),
  overshoot: z.number().default(5),

  pontoR: z.number().default(7),
  pontoDx1: z.number().default(-46),
  pontoDx2: z.number().default(-27),
  pontoDx3: z.number().default(-8),
  pontoStaggerF: z.number().default(4),
  pontoHz: z.number().default(1.6),

  fichaVaziaF: z.number().default(36),
  fichaVaziaDurF: z.number().default(10),
  fichaVaziaTam: z.number().default(32),
  fichaVaziaDx: z.number().default(46),
  fichaVaziaAlto: z.number().default(58),

  calhaF: z.number().default(52),
  calhaDurF: z.number().default(9),
  calhaX: z.number().default(84),
  calhaDx: z.number().default(152),
  calhaY0: z.number().default(40),
  calhaY1: z.number().default(356),
  calhaOp: z.number().default(0.85),

  picoF: z.number().default(218),
  fraturaF: z.number().default(4),
  cascaV0: z.number().default(-70),
  cascaG: z.number().default(1600),
  cascaDx: z.number().default(78),
  cascaGiro: z.number().default(26),
  cascaChao: z.number().default(44),
  cascaRest: z.number().default(0.38),
  cascaVidaF: z.number().default(20),

  recuaDurF: z.number().default(10),
  fantasmaOp: z.number().default(0.18),
  fantasmaEsc: z.number().default(0.88),
  fantasmaY1: z.number().default(26),
  fantasmaY2: z.number().default(74),
  fantasmaY3: z.number().default(122),
  fantasmaApagaF: z.number().default(267),
  fantasmaApagaDurF: z.number().default(10),

  gearX: z.number().default(160),
  gearY: z.number().default(222),
  gearTam: z.number().default(170),
  gearTamIni: z.number().default(64),
  gearCresceF: z.number().default(15),
  gearGiroDeg: z.number().default(45),
  gearGiraF: z.number().default(9),
  gearBase: z.number().default(180),
  gearHaloPeso: z.number().default(3.6),
  gearHubR: z.number().default(52),
  gearGiraSaiF: z.number().default(267),
  gearGiraSaiVel: z.number().default(1.5),
  gearEncolheFim: z.number().default(0.96),
  furoR: z.number().default(41),
  aroSw: z.number().default(3.4),

  pecaR: z.number().default(38),
  pecaOkF: z.number().default(248),
  pecaOkDescF: z.number().default(9),
  pecaOkY0: z.number().default(42),
  aceitaF: z.number().default(257),
  aceitaDurF: z.number().default(3),

  pecaErrF: z.number().default(259),
  pecaErrDescF: z.number().default(7),
  pecaErrGiro: z.number().default(30),
  pecaErrParaY: z.number().default(106),
  cuspeDurF: z.number().default(13),
  cuspeDx: z.number().default(116),
  cuspeSobe: z.number().default(74),
  cuspeCai: z.number().default(272),
  cuspeRodo: z.number().default(220),
  rastroN: z.number().default(6),
  rastroPasso: z.number().default(0.07),
});
export type ChatSemMioloProps = z.infer<typeof chatSemMioloSchema>;
export const chatSemMioloDefaults: ChatSemMioloProps = chatSemMioloSchema.parse({});

export const MotionChatSemMiolo: React.FC<ChatSemMioloProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  balaoCx, balaoW, balaoH, balaoRx, balaoSw, balaoFill,
  balaoY1, balaoY2, balaoY3, balaoY4,
  nasceF1, nasceF2, nasceF3, nasceF4, nasceDurF, nasceDy, overshoot,
  pontoR, pontoDx1, pontoDx2, pontoDx3, pontoStaggerF, pontoHz,
  fichaVaziaF, fichaVaziaDurF, fichaVaziaTam, fichaVaziaDx, fichaVaziaAlto,
  calhaF, calhaDurF, calhaX, calhaDx, calhaY0, calhaY1, calhaOp,
  picoF, fraturaF, cascaV0, cascaG, cascaDx, cascaGiro, cascaChao, cascaRest, cascaVidaF,
  recuaDurF, fantasmaOp, fantasmaEsc, fantasmaY1, fantasmaY2, fantasmaY3,
  fantasmaApagaF, fantasmaApagaDurF,
  gearX, gearY, gearTam, gearTamIni, gearCresceF, gearGiroDeg, gearGiraF, gearBase,
  gearHaloPeso, gearHubR, gearGiraSaiF, gearGiraSaiVel, gearEncolheFim, furoR, aroSw,
  pecaR, pecaOkF, pecaOkDescF, pecaOkY0, aceitaF, aceitaDurF,
  pecaErrF, pecaErrDescF, pecaErrGiro, pecaErrParaY,
  cuspeDurF, cuspeDx, cuspeSobe, cuspeCai, cuspeRodo, rastroN, rastroPasso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = interpolate(frame, [0, fadeInF], [0.4, 1], clamp);
  const fade = interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], { ...clamp, easing: OUT });
  const vida = entrada * fade;

  const nasce = useImpact(frame, fps, impactFrame, { shake: 1.6, pulse: 0.1 });
  const pico = useImpact(frame, fps, picoF, { shake: 3, pulse: 0.14 });
  const flashPico = interpolate(frame - picoF, [-1, 0, 3], [0, 0.62, 0], clamp);

  const bal = (f0: number) => {
    const t = interpolate(frame, [f0, f0 + nasceDurF], [0, 1], { ...clamp, easing: SUCK });
    const s = interpolate(frame, [f0, f0 + nasceDurF], [0, 1], { ...clamp, easing: SNAP });
    return {
      op: interpolate(frame, [f0, f0 + 4], [0, 1], clamp),
      dy: (1 - t) * nasceDy + (1 - s) * overshoot,
    };
  };
  const b1 = bal(nasceF1), b2 = bal(nasceF2), b3 = bal(nasceF3), b4 = bal(nasceF4);

  const recua = interpolate(frame, [picoF, picoF + recuaDurF], [0, 1], { ...clamp, easing: OUT });
  const apaga = interpolate(frame, [fantasmaApagaF, fantasmaApagaF + fantasmaApagaDurF], [1, 0], { ...clamp, easing: OUT });
  const ys = [
    balaoY1 + (fantasmaY1 - balaoY1) * recua,
    balaoY2 + (fantasmaY2 - balaoY2) * recua,
    balaoY3 + (fantasmaY3 - balaoY3) * recua,
  ];
  const escB = 1 + (fantasmaEsc - 1) * recua;
  const fillB = balaoFill * (1 - recua);
  const opB = ((1 - recua) + fantasmaOp * recua) * apaga;
  const pulsoB1 = 1 + nasce.pulse;

  const tc = Math.max(0, (frame - picoF) / fps);
  const cascaOp = interpolate(frame - picoF, [0, cascaVidaF - 11, cascaVidaF], [1, 0.85, 0], clamp);
  const quedaA = quica(tc, cascaV0, cascaG, cascaChao, cascaRest);
  const quedaB = quica(Math.max(0, tc - 0.05), cascaV0 * 0.8, cascaG, cascaChao, cascaRest);
  const eA = interpolate(frame - picoF, [0, cascaVidaF], [0, 1], clamp);
  const fratura = interpolate(frame - picoF, [-1, 0, fraturaF], [0, 1, 0], clamp);

  const gearOp = interpolate(frame, [picoF, picoF + 4], [0, 1], clamp);
  const escG = interpolate(frame, [picoF, picoF + gearCresceF], [gearTamIni / gearTam, 1], { ...clamp, easing: SUCK })
    * interpolate(frame, [gearGiraSaiF, durF], [1, gearEncolheFim], clamp);

  const giroCorpo = gearBase;
  const giroDente = interpolate(frame, [picoF, picoF + gearGiraF], [0, gearGiroDeg], { ...clamp, easing: SNAP })
    + Math.max(0, frame - gearGiraSaiF) * gearGiraSaiVel;
  const boca = bocaXY({ x: 0, y: 0, tam: gearTam });

  const kBoca = gearTam / ESTEIRA.engrenagem.tam;
  const funilW = ESTEIRA.engrenagem.boca.w * kBoca;
  const funilLabio = (ESTEIRA.engrenagem.boca.h * kBoca) / 2;
  const funilBoca = gearTam * 0.54;
  const funilFundo = gearTam * 0.34;

  const okT = interpolate(frame, [pecaOkF, pecaOkF + pecaOkDescF], [0, 1], { ...clamp, easing: SUCK });
  const okY = pecaOkY0 + (gearY - pecaOkY0) * okT;
  const okOp = interpolate(frame, [pecaOkF, pecaOkF + 3], [0, 1], clamp);

  const aceito = interpolate(frame - aceitaF, [-1, 0, aceitaDurF, aceitaDurF + 8], [0, 1, 1, 0], clamp);

  const errT = interpolate(frame, [pecaErrF, pecaErrF + pecaErrDescF], [0, 1], { ...clamp, easing: SUCK });
  const bateF = pecaErrF + pecaErrDescF;
  const cu = interpolate(frame, [bateF, bateF + cuspeDurF], [0, 1], { ...clamp, easing: OUT });
  const errOp = interpolate(frame, [pecaErrF, pecaErrF + 2], [0, 1], clamp)
    * interpolate(frame - bateF, [cuspeDurF - 5, cuspeDurF], [1, 0], clamp);
  const errXY = (t: number) => ({
    x: gearX + cuspeDx * t,
    y: pecaErrParaY - cuspeSobe * t + cuspeCai * t * t,
  });
  const errY0 = pecaOkY0 + (pecaErrParaY - pecaOkY0) * errT;

  const zonaEstilo: React.CSSProperties = {
    position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH, pointerEvents: "none",
  };
  const cascaTopo = balaoY4 - balaoH / 2;
  const cascaBase = balaoY4 + balaoH / 2 + 12;
  const cascaEsq = balaoCx - balaoW / 2 - 22;
  const cascaDir = balaoCx + balaoW / 2 + 4;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter id="csm-glow" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <clipPath id="csm-zona">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <mask id="csm-furo" maskUnits="userSpaceOnUse"
                x={-gearTam} y={-gearTam} width={gearTam * 2} height={gearTam * 2}>
            <rect x={-gearTam} y={-gearTam} width={gearTam * 2} height={gearTam * 2} fill="#fff" />
            <path d={perfilD(furoR)} fill="#000" />
          </mask>
          <clipPath id="csm-cascaA">
            <polygon points={`${cascaEsq},${cascaTopo} ${cascaDir},${cascaTopo} ${cascaDir},${cascaBase}`} />
          </clipPath>
          <clipPath id="csm-cascaB">
            <polygon points={`${cascaEsq},${cascaTopo} ${cascaDir},${cascaBase} ${cascaEsq},${cascaBase}`} />
          </clipPath>
        </defs>

        <g clipPath="url(#csm-zona)" opacity={vida}>
          <g transform={`translate(${zonaX + pico.shakeX} ${zonaY + pico.shakeY})`}>
            <Calha x={calhaX} y0={calhaY0} y1={calhaY1} dx={calhaDx}
                   p={interpolate(frame, [calhaF, calhaF + calhaDurF], [0, 1], { ...clamp, easing: OUT })}
                   cor={KIN.bg} op={calhaOp} />

            {[0, 1, 2].map((i) => {
              const b = [b1, b2, b3][i];
              if (b.op * opB <= 0.008) return null;
              const esc = escB * (i === 0 ? pulsoB1 : 1);
              return (
                <g key={i}
                   transform={`translate(0 ${b.dy}) translate(${balaoCx} ${ys[i]}) scale(${esc}) translate(${-balaoCx} ${-ys[i]})`}>
                  <Balao cx={balaoCx} cy={ys[i]} w={balaoW} h={balaoH} rx={balaoRx}
                         fill={fillB} cor={KIN.gold} sw={balaoSw} op={b.op * opB} />
                </g>
              );
            })}

            {b1.op > 0.01 && recua < 0.6 && (
              <g transform={`translate(0 ${b1.dy})`}
                 opacity={b1.op * (1 - recua) * interpolate(frame, [nasceF2 - 8, nasceF2], [1, 0], clamp)}>
                {[pontoDx1, pontoDx2, pontoDx3].map((dx, i) => {
                  const ph = (frame - impactFrame - i * pontoStaggerF) / fps;
                  const u = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 * pontoHz);
                  return (
                    <circle key={i} cx={balaoCx + dx} cy={ys[0] - pontoR * 0.72 * u}
                            r={pontoR * (0.7 + 0.3 * u)} fill={KIN.cyan} opacity={0.55 + 0.45 * u} />
                  );
                })}
              </g>
            )}

            {frame >= fichaVaziaF && recua < 0.92 && (() => {
              const t = interpolate(frame, [fichaVaziaF, fichaVaziaF + fichaVaziaDurF], [0, 1], { ...clamp, easing: SNAP });
              const d = frame - (fichaVaziaF + fichaVaziaDurF);
              const sq = 1 + 0.2 * Math.max(0, 1 - Math.abs(d) / 5) * (d >= -2 ? 1 : 0);
              const fx = balaoCx + fichaVaziaDx, fy = ys[0];
              return (
                <g transform={`translate(0 ${b1.dy - (1 - t) * fichaVaziaAlto})`}
                   opacity={interpolate(frame, [fichaVaziaF, fichaVaziaF + 3], [0, 1], clamp) * (1 - recua)}>
                  <g transform={`translate(${fx} ${fy}) scale(${sq} ${1 / sq}) translate(${-fx} ${-fy})`}
                   strokeDashoffset={-(frame - fichaVaziaF) * 0.42}>
                    <FichaEsteira x={fx} y={fy} tam={fichaVaziaTam} solida={0} cor={KIN.gold} />
                  </g>
                </g>
              );
            })()}

            {gearOp > 0.01 && (
              <g opacity={gearOp}
                 transform={`translate(${gearX} ${gearY}) rotate(${giroCorpo}) scale(${escG})`}>
                <g mask="url(#csm-furo)">
                  <circle cx={0} cy={0} r={gearHubR} fill={KIN.bg} fillOpacity={0.96} />
                  <path d={`M${-funilW / 2} ${boca.y + funilLabio} L${funilW / 2} ${boca.y + funilLabio}`
                          + ` L${funilBoca / 2} ${funilFundo} L${-funilBoca / 2} ${funilFundo} Z`}
                        fill={KIN.bg} fillOpacity={0.94} stroke={KIN.gold} strokeWidth={2.4}
                        strokeLinejoin="round" />
                  <g transform={`rotate(${giroDente})`}>
                    <Glifo nome="engrenagem" cor={KIN.bg} tam={gearTam} peso={gearHaloPeso} />
                  </g>
                  <Engrenagem x={0} y={0} tam={gearTam} giro={giroDente} boca={1} cor={KIN.gold} />
                </g>
                <path d={perfilD(furoR)} fill="none" strokeLinejoin="round"
                      stroke={aceito > 0.02 ? KIN.green : KIN.gold}
                      strokeWidth={aroSw + aceito * 2}
                      filter={aceito > 0.02 ? "url(#csm-glow)" : undefined} />
              </g>
            )}

            {frame >= pecaOkF && (
              <g transform={`translate(${gearX} ${okY}) rotate(${giroCorpo})`} opacity={okOp}>
                <Peca r={pecaR} cor={aceito > 0.02 ? KIN.green : KIN.gold}
                      glow={aceito > 0.02 ? "url(#csm-glow)" : undefined} />
              </g>
            )}

            {frame >= pecaErrF && errOp > 0.01 && (
              <>
                {cu > 0 && Array.from({ length: rastroN }, (_, i) => {
                  const tt = Math.max(0, cu - (i + 1) * rastroPasso);
                  if (tt <= 0) return null;
                  const p = errXY(tt);
                  return (
                    <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${giroCorpo + pecaErrGiro + tt * cuspeRodo})`}
                       opacity={errOp * 0.32 * (1 - i / rastroN)}>
                      <path d={perfilD(pecaR)} fill="none" stroke={KIN.red} strokeWidth={3} />
                    </g>
                  );
                })}
                <g transform={`translate(${cu > 0 ? errXY(cu).x : gearX} ${cu > 0 ? errXY(cu).y : errY0}) rotate(${giroCorpo + pecaErrGiro + cu * cuspeRodo})`}
                   opacity={errOp}>
                  <Peca r={pecaR} cor={cu > 0 ? KIN.red : KIN.gold} />
                </g>
              </>
            )}

            {frame < picoF && b4.op > 0.01 && (
              <g transform={`translate(0 ${b4.dy})`}>
                <Balao cx={balaoCx} cy={balaoY4} w={balaoW} h={balaoH} rx={balaoRx}
                       fill={balaoFill} cor={KIN.gold} sw={balaoSw} op={b4.op} />
              </g>
            )}
            {frame >= picoF && cascaOp > 0.01 && (
              <g opacity={cascaOp}>
                <g clipPath="url(#csm-cascaA)"
                   transform={`translate(${cascaDx * eA} ${quedaA}) rotate(${cascaGiro * eA} ${balaoCx} ${balaoY4})`}>
                  <Balao cx={balaoCx} cy={balaoY4} w={balaoW} h={balaoH} rx={balaoRx}
                         fill={balaoFill} cor={KIN.gold} sw={balaoSw} op={1} />
                </g>
                <g clipPath="url(#csm-cascaB)"
                   transform={`translate(${-cascaDx * 0.86 * eA} ${quedaB}) rotate(${-cascaGiro * 0.8 * eA} ${balaoCx} ${balaoY4})`}>
                  <Balao cx={balaoCx} cy={balaoY4} w={balaoW} h={balaoH} rx={balaoRx}
                         fill={balaoFill} cor={KIN.gold} sw={balaoSw} op={1} />
                </g>
              </g>
            )}
            {fratura > 0.01 && (
              <line x1={balaoCx - balaoW / 2} y1={balaoY4 - balaoH / 2}
                    x2={balaoCx + balaoW / 2} y2={balaoY4 + balaoH / 2}
                    stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={fratura} />
            )}
          </g>
        </g>
      </svg>

      <div style={{
        ...zonaEstilo, mixBlendMode: "screen", opacity: nasce.flash * 0.7 * vida,
        background: `radial-gradient(34% 22% at ${(balaoCx / zonaW) * 100}% ${((balaoY1 + b1.dy) / zonaH) * 100}%, ${KIN.gold}, transparent 70%)`,
      }} />
      <div style={{
        ...zonaEstilo, mixBlendMode: "screen", opacity: flashPico * vida,
        background: `radial-gradient(46% 30% at ${(balaoCx / zonaW) * 100}% ${(balaoY4 / zonaH) * 100}%, #FFFFFF, transparent 68%)`,
      }} />

      <div style={{ ...zonaEstilo, overflow: "hidden", opacity: vida }}>
        <div style={{ position: "absolute", left: balaoCx, top: balaoY4, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoF} colors={[KIN.gold, KIN.red]} count={10} spread={64} />
        </div>
        <div style={{ position: "absolute", left: gearX, top: gearY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={aceitaF} colors={[KIN.green, KIN.gold]} count={7} spread={44} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
