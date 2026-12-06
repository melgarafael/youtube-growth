import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { Flash, KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { MORTO, NoIa, Rotulo } from "./avatarHumanoXIa";
import { ScrimBox } from "./scrimBox";

export const respondeMasNaoExecutaSchema = z.object({
  durF: z.number().default(228),

  impactFrame: z.number().default(211),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(560),
  zonaH: z.number().default(470),
  scrimOp: z.number().default(0.93),
  fadeInF: z.number().default(6),
  fadeOutF: z.number().default(8),

  burraF: z.number().default(12),

  loopF: z.number().default(27),

  respostaF: z.number().default(104),

  executarF: z.number().default(166),

  fichaF: z.number().default(192),

  noX: z.number().default(118),
  noY: z.number().default(300),
  noR: z.number().default(52),

  blocoX: z.number().default(370),
  blocoY0: z.number().default(190),
  blocoDY: z.number().default(98),
  blocoW: z.number().default(160),
  blocoH: z.number().default(68),
  socketD: z.number().default(22),

  balaoX0: z.number().default(210),
  balaoDX: z.number().default(86),
  balaoY: z.number().default(78),
  balaoR: z.number().default(30),

  fichaW: z.number().default(52),
  fichaH: z.number().default(30),

  fichaDX: z.number().default(-168),

  rotulo: z.string().default(""),
});
export type RespondeMasNaoExecutaProps = z.infer<typeof respondeMasNaoExecutaSchema>;
export const respondeMasNaoExecutaDefaults: RespondeMasNaoExecutaProps =
  respondeMasNaoExecutaSchema.parse({});

const braco = (
  sx: number, sy: number, tx: number, ty: number, alcance: number, elo: number,
) => {
  const dx = tx - sx;
  const dy = ty - sy;
  const d = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / d;
  const uy = dy / d;
  const r = Math.min(alcance, elo * 1.98);
  const hx = sx + ux * r;
  const hy = sy + uy * r;
  const a = r / 2;
  const h = Math.sqrt(Math.max(0, elo * elo - a * a));

  return { hx, hy, ex: sx + ux * a - uy * h, ey: sy + uy * a + ux * h, ux, uy };
};

export const MotionRespondeMasNaoExecuta: React.FC<RespondeMasNaoExecutaProps> = ({
  durF, impactFrame, zonaX, zonaY, zonaW, zonaH, scrimOp, fadeInF, fadeOutF,
  burraF, loopF, respostaF, executarF, fichaF,
  noX, noY, noR, blocoX, blocoY0, blocoDY, blocoW, blocoH, socketD,
  balaoX0, balaoDX, balaoY, balaoR, fichaW, fichaH, fichaDX, rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 3, flashDur: 6, pulse: 0.05 });

  const fadeIn = interpolate(frame, [0, fadeInF], [0, 1], clamp);
  const fadeOut = interpolate(frame, [durF - fadeOutF - 1, durF - 1], [1, 0], { ...clamp, easing: OUT });
  const fade = fadeIn * fadeOut;

  const noT = interpolate(frame, [0, 11], [0, 1], { ...clamp, easing: SUCK });
  const noDx = interpolate(frame, [0, 11], [-72, 0], { ...clamp, easing: SUCK });
  const nx = noX + noDx;

  const burra = interpolate(frame, [burraF - 1, burraF, burraF + 3, burraF + 5], [0, 1, 1, 0], clamp);

  const loopOn = interpolate(frame, [loopF, loopF + 6], [0, 1], clamp) *
    interpolate(frame, [executarF - 4, executarF], [1, 0], clamp);
  const loopF0 = Math.min(frame, executarF);
  const anelGiro = (loopF0 - loopF) * 4.2;
  const pulsoU = ((loopF0 - loopF) % 20) / 20;
  const pulsoA = pulsoU * Math.PI * 2 - Math.PI / 2;

  const blocos = [0, 1, 2].map((i) => {
    const t = interpolate(frame, [4 + i * 3, 12 + i * 3], [0, 1], { ...clamp, easing: SNAP });
    return { i, cx: blocoX, cy: blocoY0 + i * blocoDY, t };
  });
  const bw = blocoW / 2;
  const bh = blocoH / 2;
  const sh = blocoH * 0.5;

  const pathBloco = (cx: number, cy: number) =>
    `M ${cx - bw} ${cy - bh} H ${cx + bw} V ${cy + bh} H ${cx - bw} V ${cy + sh / 2}` +
    ` H ${cx - bw + socketD} V ${cy - sh / 2} H ${cx - bw} Z`;

  const morte = interpolate(frame, [impactFrame - 2, impactFrame], [0, 1], clamp);
  const baloes = [0, 1, 2, 3].map((i) => {
    const n0 = respostaF + i * 4;
    const t = interpolate(frame, [n0, n0 + 20], [0, 1], { ...clamp, easing: OUT });
    const pop = interpolate(frame, [n0, n0 + 8, n0 + 22], [0.34, 1.08, 1], { ...clamp, easing: SNAP });
    const alvoX = balaoX0 + i * balaoDX;
    return {
      i,
      x: noX + (alvoX - noX) * t,
      y: noY + (balaoY - noY) * interpolate(t, [0, 0.55, 1], [0, 0.72, 1], clamp),
      op: interpolate(frame, [n0, n0 + 4], [0, 1], clamp),
      s: pop,
      tique: interpolate(frame, [n0 + 22, n0 + 30], [0, 1], { ...clamp, easing: SNAP }),
    };
  });
  const corBalao = morte > 0.5 ? MORTO : KIN.cyan;
  const corTique = morte > 0.5 ? MORTO : KIN.green;
  const opBalao = interpolate(morte, [0, 1], [1, 0.74], clamp);

  const alvo = { x: blocoX - bw, y: blocoY0 };
  const sxy = (() => {
    const dx = alvo.x - noX;
    const dy = alvo.y - noY;
    const d = Math.hypot(dx, dy);
    return { x: noX + (dx / d) * noR, y: noY + (dy / d) * noR, span: d - noR };
  })();
  const A = { ini: executarF, toca: executarF + 10, fimSlip: executarF + 14, volta: executarF + 19 };
  const B = { ini: executarF + 19, toca: executarF + 25, fimSlip: executarF + 29, volta: executarF + 36 };
  const tentativa = (T: typeof A) => {
    const dentro = sxy.span + 26;
    const alcance = interpolate(
      frame,
      [T.ini, T.toca, T.fimSlip, T.volta],
      [70, sxy.span, dentro, 70],
      { ...clamp, easing: SUCK },
    );
    const vis = interpolate(frame, [T.ini, T.ini + 3, T.volta - 3, T.volta], [0, 1, 1, 0], clamp);
    const fecha = interpolate(frame, [T.toca - 4, T.toca, T.fimSlip, T.fimSlip + 3], [0, 1, 1, 0], clamp);

    const atravessa = interpolate(frame, [T.toca, T.toca + 1, T.fimSlip, T.fimSlip + 2], [1, 0.25, 0.25, 1], clamp);
    const flashR = interpolate(frame, [T.toca - 1, T.toca, T.toca + 2], [0, 1, 0], clamp);
    return { alcance, vis, fecha, atravessa, flashR };
  };
  const tA = tentativa(A);
  const tB = tentativa(B);
  const bracoAtivo = frame >= A.ini && frame < B.volta + 2;
  const t2 = frame < B.ini ? tA : tB;
  const elo = Math.max(60, (sxy.span + 26) / 1.94);

  const fichaX0 = blocoX + 30;
  const fichaY0 = blocoY0 - bh - fichaH / 2 + 1;
  const desliza = interpolate(frame, [fichaF, fichaF + 9], [0, 1], { ...clamp, easing: OUT });
  const cai = interpolate(frame, [fichaF + 4, fichaF + 24], [0, 1], {
    ...clamp, easing: Easing.in(Easing.quad),
  });
  const fichaX = fichaX0 + fichaDX * desliza;
  const fichaY = fichaY0 + (zonaH + 60 - fichaY0) * cai;
  const fichaRot = Math.sign(fichaDX) * (34 * desliza + 46 * cai);

  const fichaOp = interpolate(fichaY, [zonaH - 130, zonaH - 24], [1, 0], clamp);

  const CLIP = "u1_06_clip";
  const contato = { x: alvo.x + 6, y: alvo.y };

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: zonaX,
          top: zonaY,
          width: zonaW,
          height: zonaH,
          overflow: "hidden",
        }}
      >
        <ScrimBox
          x={0} y={0} w={zonaW} h={zonaH}
          fadeL={40} fadeR={100} fadeT={40} fadeB={70}
          op={scrimOp * fade}
        />

        <svg
          width={zonaW}
          height={zonaH}
          viewBox={`0 0 ${zonaW} ${zonaH}`}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <defs>
            <clipPath id={CLIP}>
              <rect x={0} y={0} width={zonaW} height={zonaH} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${CLIP})`} opacity={fade}>
            <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
              {blocos.map((b) => (
                <g
                  key={b.i}
                  opacity={Math.min(1, b.t * 1.6)}
                  transform={`translate(${b.cx} ${b.cy}) scale(${interpolate(b.t, [0, 1], [0.62, 1], clamp)}) translate(${-b.cx} ${-b.cy})`}
                >
                  <path d={pathBloco(b.cx, b.cy)} fill={KIN.gold} fillOpacity={0.06} stroke="none" />
                  <path
                    d={pathBloco(b.cx, b.cy)}
                    fill="none"
                    stroke={KIN.gold}
                    strokeWidth={3}
                    strokeLinejoin="round"
                    opacity={0.82}
                  />
                  <g stroke={KIN.gold} strokeWidth={4.4} strokeLinecap="round" opacity={0.95}>
                    <path d={`M ${b.cx - bw} ${b.cy - sh / 2} h ${socketD * 0.55}`} />
                    <path d={`M ${b.cx - bw} ${b.cy + sh / 2} h ${socketD * 0.55}`} />
                  </g>
                </g>
              ))}

              {fichaOp > 0.01 && (
                <g
                  opacity={fichaOp * Math.min(1, blocos[0].t * 2)}
                  transform={`translate(${fichaX} ${fichaY}) rotate(${fichaRot})`}
                >
                  <rect
                    x={-fichaW / 2} y={-fichaH / 2} width={fichaW} height={fichaH} rx={4}
                    fill={KIN.gold} fillOpacity={0.9} stroke={KIN.bg} strokeWidth={2}
                  />
                  <g stroke={KIN.bg} strokeWidth={2.6} strokeLinecap="round" opacity={0.75}>
                    <path d={`M ${-fichaW / 2 + 9} -4 h ${fichaW - 18}`} />
                    <path d={`M ${-fichaW / 2 + 9} 4 h ${fichaW - 26}`} />
                  </g>
                </g>
              )}

              {bracoAtivo && t2.vis > 0.01 && (
                <g opacity={t2.vis}>
                  {[0.22, 0.13, 0.07].map((op, k) => {
                    const g = braco(sxy.x, sxy.y, alvo.x, alvo.y, t2.alcance - (k + 1) * 4.5, elo);
                    return (
                      <path
                        key={k}
                        d={`M ${sxy.x.toFixed(1)} ${sxy.y.toFixed(1)} L ${g.ex.toFixed(1)} ${g.ey.toFixed(1)} L ${g.hx.toFixed(1)} ${g.hy.toFixed(1)}`}
                        fill="none" stroke={KIN.cyan} strokeWidth={6} strokeLinecap="round"
                        strokeLinejoin="round" opacity={op}
                      />
                    );
                  })}
                  {(() => {
                    const g = braco(sxy.x, sxy.y, alvo.x, alvo.y, t2.alcance, elo);
                    const ang = (Math.atan2(g.hy - g.ey, g.hx - g.ex) * 180) / Math.PI;
                    const abre = interpolate(t2.fecha, [0, 1], [34, 7], clamp);
                    return (
                      <>
                        <path
                          d={`M ${sxy.x.toFixed(1)} ${sxy.y.toFixed(1)} L ${g.ex.toFixed(1)} ${g.ey.toFixed(1)}`}
                          fill="none" stroke={KIN.cyan} strokeWidth={8} strokeLinecap="round"
                        />
                        <path
                          d={`M ${g.ex.toFixed(1)} ${g.ey.toFixed(1)} L ${g.hx.toFixed(1)} ${g.hy.toFixed(1)}`}
                          fill="none" stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round"
                        />
                        <circle cx={g.ex} cy={g.ey} r={6} fill={KIN.bg} stroke={KIN.cyan} strokeWidth={3} />
                        <g
                          transform={`translate(${g.hx.toFixed(1)} ${g.hy.toFixed(1)}) rotate(${ang.toFixed(1)})`}
                          opacity={t2.atravessa}
                        >
                          <g fill="none" stroke={KIN.cyan} strokeWidth={4.6} strokeLinecap="round">
                            <path
                              d={`M 0 0 L ${(20 * Math.cos((abre * Math.PI) / 180)).toFixed(1)} ${(-20 * Math.sin((abre * Math.PI) / 180)).toFixed(1)}`}
                            />
                            <path
                              d={`M 0 0 L ${(20 * Math.cos((abre * Math.PI) / 180)).toFixed(1)} ${(20 * Math.sin((abre * Math.PI) / 180)).toFixed(1)}`}
                            />
                          </g>
                          <circle r={4.2} fill={KIN.cyan} />
                        </g>
                      </>
                    );
                  })()}
                  {t2.flashR > 0.02 && (
                    <g opacity={t2.flashR}>
                      <circle cx={contato.x} cy={contato.y} r={26} fill={KIN.red} opacity={0.22} />
                      <circle cx={contato.x} cy={contato.y} r={11} fill={KIN.red} />
                    </g>
                  )}
                </g>
              )}

              <g>
                <NoIa
                  x={nx} y={noY} r={noR} estado="acesa" t={noT}
                  pulso={imp.pulse * 0.4} respiro={frame / 52}
                />
                {burra > 0.02 && (
                  <g opacity={burra}>
                    <circle cx={nx} cy={noY} r={noR} fill="none" stroke={KIN.red} strokeWidth={2.6 * 3.6} opacity={0.18} />
                    <circle cx={nx} cy={noY} r={noR} fill="none" stroke={KIN.red} strokeWidth={2.6} />
                    <circle cx={nx} cy={noY} r={noR * 0.14} fill={KIN.red} />
                  </g>
                )}
                {loopOn > 0.02 && (
                  <g opacity={loopOn}>
                    <circle
                      cx={nx} cy={noY} r={noR * 0.56}
                      fill="none" stroke={KIN.cyan} strokeWidth={2.4}
                      strokeDasharray="17 13" strokeLinecap="round" opacity={0.85}
                      transform={`rotate(${anelGiro.toFixed(1)} ${nx} ${noY})`}
                    />
                    <circle
                      cx={nx + Math.cos(pulsoA) * noR}
                      cy={noY + Math.sin(pulsoA) * noR}
                      r={5.2} fill={KIN.cyan}
                    />
                    <circle
                      cx={nx + Math.cos(pulsoA) * noR}
                      cy={noY + Math.sin(pulsoA) * noR}
                      r={11} fill={KIN.cyan} opacity={0.2}
                    />
                  </g>
                )}
              </g>

              {baloes.map((b) => (
                <g key={b.i} opacity={b.op * opBalao} transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
                  <circle r={balaoR} fill={KIN.bg} fillOpacity={0.92} />
                  <circle r={balaoR} fill={corBalao} fillOpacity={morte > 0.5 ? 0.12 : 0.3} />
                  <circle r={balaoR} fill="none" stroke={corBalao} strokeWidth={3.4} />
                  <path
                    d={`M ${-balaoR * 0.42} ${balaoR * 0.86} L ${-balaoR * 0.2} ${balaoR * 1.34} L ${-balaoR * 0.86} ${balaoR * 0.7} Z`}
                    fill={corBalao} fillOpacity={morte > 0.5 ? 0.4 : 0.85}
                  />
                  {b.tique > 0.02 && (
                    <g transform={`translate(${balaoR * 0.72} ${balaoR * 0.72}) scale(${interpolate(b.tique, [0, 1], [0.3, 1], { ...clamp, easing: SNAP })})`}>
                      <circle r={13} fill={KIN.bg} stroke={corTique} strokeWidth={2.6} />
                      <path
                        d="M -6 0 L -1.6 4.6 L 6.4 -4.8"
                        fill="none" stroke={corTique} strokeWidth={3.2}
                        strokeLinecap="round" strokeLinejoin="round"
                      />
                    </g>
                  )}
                </g>
              ))}

              <Rotulo x={nx} y={noY + noR + 46} texto={rotulo} corpo={28} cor={KIN.ink} />
            </g>
          </g>
        </svg>

        <div style={{ position: "absolute", left: contato.x, top: contato.y, width: 0, height: 0 }}>
          <Ricochet
            frame={frame} fps={fps} impactFrame={B.toca}
            colors={[KIN.red, KIN.gold]} count={12} spread={54}
          />
        </div>

        <Flash opacity={imp.flash * 0.6 * fade} color={KIN.paper} at="62% 20%" />
      </div>
    </AbsoluteFill>
  );
};
