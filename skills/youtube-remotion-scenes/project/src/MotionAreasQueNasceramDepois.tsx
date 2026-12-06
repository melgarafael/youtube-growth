import React from "react";
import {
  AbsoluteFill,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { Chassi, CS, baiasEm, emZona, paraTela } from "./chassiSoVendas";
import type { EstadoBaia } from "./chassiSoVendas";

export const areasQueNasceramDepoisSchema = z.object({
  durF: z.number().default(414),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),

  fadeOutF: z.number().default(12),
  fadeInF: z.number().default(6),

  zonaX: z.number().default(440),
  zonaY: z.number().default(620),
  zonaW: z.number().default(960),
  zonaH: z.number().default(390),

  folga: z.number().default(48),

  camaOp: z.number().default(0.94),
  camaPad: z.number().default(14),
  camaBlur: z.number().default(12),

  entradaF: z.number().default(10),
  descidaPx: z.number().default(14),
  opCongelado: z.number().default(0.55),

  preenchePeca: z.number().default(0.28),

  dashOn: z.number().default(9),
  dashGap: z.number().default(7),

  p1F: z.number().default(12),
  p2F: z.number().default(43),
  p3F: z.number().default(91),
  p4F: z.number().default(162),
  picoF: z.number().default(386),
  encaixeF: z.number().default(7),

  encaixeQuenteF: z.number().default(4),
  esfriaF: z.number().default(24),
  respiroSozinhoF: z.number().default(120),

  p4VoaF: z.number().default(12),
  p4DeX: z.number().default(1300),
  blurMax: z.number().default(16),
  pontoX: z.number().default(1262),
  pontoY: z.number().default(946),
  pontoSaiF: z.number().default(14),

  fioF: z.number().default(220),
  fioAtaF: z.number().default(233),
  fioW: z.number().default(3.4),

  pulsosF: z.number().default(310),
  pulsosStaggerF: z.number().default(4),
  pulsoDurF: z.number().default(26),

  fundeF: z.number().default(343),
  fundeDurF: z.number().default(10),
  faixaVerdePx: z.number().default(9),

  picoShake: z.number().default(4),
  bicoLen: z.number().default(70),
  bicoDurF: z.number().default(8),
  disparoDurF: z.number().default(24),
  disparoAteX: z.number().default(1352),

  solidoF: z.number().default(398),
  saiF: z.number().default(402),
  saiPx: z.number().default(150),

  corCorpo: z.string().default(KIN.gold),
  corSinal: z.string().default(KIN.cyan),
  corConta: z.string().default(KIN.green),
  corQuente: z.string().default("#FFF3DA"),
});
export type AreasQueNasceramDepoisProps = z.infer<typeof areasQueNasceramDepoisSchema>;
export const areasQueNasceramDepoisDefaults: AreasQueNasceramDepoisProps =
  areasQueNasceramDepoisSchema.parse({});

const N = 5;

export const MotionAreasQueNasceramDepois: React.FC<AreasQueNasceramDepoisProps> = ({
  durF, transparent, impactFrame, fadeOutF, fadeInF,
  zonaX, zonaY, zonaW, zonaH, folga,
  camaOp, camaPad, camaBlur,
  entradaF, descidaPx, opCongelado, preenchePeca,
  dashOn, dashGap,
  p1F, p2F, p3F, p4F, picoF, encaixeF, encaixeQuenteF, esfriaF, respiroSozinhoF,
  p4VoaF, p4DeX, blurMax, pontoX, pontoY, pontoSaiF,
  fioF, fioAtaF, fioW,
  pulsosF, pulsosStaggerF, pulsoDurF,
  fundeF, fundeDurF, faixaVerdePx,
  picoShake, bicoLen, bicoDurF, disparoDurF, disparoAteX,
  solidoF, saiF, saiPx,
  corCorpo, corSinal, corConta, corQuente,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(frame, [durF - fadeOutF, durF - 3], [1, 0], { ...clamp, easing: OUT });
  const entradaOp = interpolate(frame, [0, fadeInF], [0, 1], clamp);
  const entrada = interpolate(frame, [0, entradaF], [0, 1], { ...clamp, easing: OUT });
  const dy = (1 - entrada) * -descidaPx;
  const dx = interpolate(frame, [saiF, durF - 3], [0, saiPx], { ...clamp, easing: SUCK });

  const sug = interpolate(frame, [saiF, durF - 3], [1, 0.72], { ...clamp, easing: SUCK });

  const impAnc = useImpact(frame, fps, impactFrame, { shake: 2.2, pulse: 0.08 });
  const impPico = useImpact(frame, fps, picoF, { shake: picoShake, pulse: 0.16 });

  const impFecho = useImpact(frame, fps, solidoF, { shake: 0, pulse: 1 });
  const fecho = impFecho.pulse;
  const shakeX = impAnc.shakeX + impPico.shakeX;
  const shakeY = impAnc.shakeY + impPico.shakeY;

  const pulse = impAnc.pulse + impPico.pulse + fecho * 0.035;
  const preencheAgora = preenchePeca + (0.88 - preenchePeca) * fecho;

  const pose = emZona({ x: zonaX, y: zonaY, w: zonaW, h: zonaH }, -90, folga);
  const B = baiasEm(N);
  const centro = (i: number) => {
    const b = B[i]!;
    return paraTela(pose, { x: b.x + b.w / 2, y: b.y + b.h / 2 });
  };

  const cantos = [
    { x: CS.carc.x, y: CS.carc.y },
    { x: CS.carc.x + CS.carc.w, y: CS.carc.y },
    { x: CS.carc.x, y: CS.trilho.y + 4 },
    { x: CS.carc.x + CS.carc.w, y: CS.trilho.y + 4 },
  ].map((q) => paraTela(pose, q));
  const bx0 = Math.min(...cantos.map((c) => c.x));
  const bx1 = Math.max(...cantos.map((c) => c.x));
  const by0 = Math.min(...cantos.map((c) => c.y));
  const by1 = Math.max(...cantos.map((c) => c.y));

  const marcos = [p1F, p2F, p3F, p4F, picoF];
  const durEnc = (i: number) => (i === 2 ? encaixeQuenteF : encaixeF);

  const acende = marcos.map((f, i) =>
    interpolate(frame, [f - durEnc(i), f], [0, 1], { ...clamp, easing: SUCK }),
  );
  const estados: EstadoBaia[] = marcos.map((f, i) => (frame >= f - durEnc(i) ? "acesa" : "vazia"));
  const glifos = marcos.map(() => "");

  const solidez = Math.max(
    marcos.reduce((a, f) => a + interpolate(frame, [f, f + 6], [0, 1], clamp), 0) / N,
    interpolate(frame, [solidoF, solidoF + 6], [0, 1], clamp),
  );
  const gap = interpolate(solidez, [0, 1], [dashGap, 0], clamp);
  const opCorpo = interpolate(solidez, [0, 1], [opCongelado, 1], clamp);
  const vivo = frame >= p1F;

  const b3 = B[2]!;
  const calor = interpolate(frame, [p3F, p3F + esfriaF], [1, 0], { ...clamp, easing: OUT });
  const corMiolo = interpolateColors(calor, [0, 1], [corCorpo, corQuente]);
  const respiroSo = spring({
    frame: frame - respiroSozinhoF,
    fps,
    config: { damping: 11, mass: 0.5, stiffness: 170 },
  });
  const respiroEsc = interpolate(respiroSo, [0, 0.5, 1], [1, 1.06, 1], clamp);
  const respiroOp = interpolate(frame - respiroSozinhoF, [0, 4, 18], [0, 0.9, 0], clamp);

  const c4 = centro(3);
  const p4Em = (fr: number) =>
    interpolate(
      interpolate(fr, [p4F - p4VoaF, p4F], [0, 1], { ...clamp, easing: SUCK }),
      [0, 1],
      [p4DeX, c4.x],
    );
  const p4X = p4Em(frame);
  const p4Op = interpolate(frame, [p4F - p4VoaF, p4F - p4VoaF + 3, p4F, p4F + 4], [0, 1, 1, 0], clamp);

  const blurX = p4Op > 0.02 ? Math.min(blurMax, Math.abs(p4X - p4Em(frame - 1)) * 0.5) : 0;
  const largura = (B[3]!.h * pose.escala) * 0.72;
  const altura = (B[3]!.w * pose.escala) * 0.74;

  const solta = interpolate(frame, [p4F, p4F + pontoSaiF], [0, 1], { ...clamp, easing: OUT });
  const dotX = p4Op > 0.02 ? p4X + largura * 0.5 : interpolate(solta, [0, 1], [c4.x + largura * 0.5, pontoX]);
  const dotY = p4Op > 0.02 ? c4.y : interpolate(solta, [0, 1], [c4.y, pontoY]);
  const dotOn = interpolate(frame, [p4F - p4VoaF + 2, p4F - p4VoaF + 6], [0, 1], clamp);

  const funde = interpolate(frame, [fundeF, fundeF + fundeDurF], [0, 1], { ...clamp, easing: OUT });
  const busY = paraTela(pose, { x: CS.bus.x, y: CS.bus.y0 }).y;
  const busX0 = paraTela(pose, { x: CS.bus.x, y: CS.bus.y0 }).x;
  const baixoBaia = paraTela(pose, { x: B[3]!.x, y: B[3]!.y + B[3]!.h / 2 }).y;
  const altoBaia = paraTela(pose, { x: B[3]!.x + B[3]!.w, y: B[3]!.y + B[3]!.h / 2 }).y;
  const faixaY = busY + faixaVerdePx;
  const px = { x: c4.x, y: interpolate(funde, [0, 1], [baixoBaia, faixaY]) };
  const cx2 = { x: interpolate(funde, [0, 1], [c4.x, busX0]), y: interpolate(funde, [0, 1], [altoBaia, faixaY]) };
  const fioD = `M${dotX} ${dotY}L${px.x} ${px.y}L${cx2.x} ${cx2.y}`;
  const fioT = interpolate(frame, [fioF, fioAtaF], [0, 1], { ...clamp, easing: OUT });
  const segA = Math.hypot(px.x - dotX, px.y - dotY);
  const segB = Math.hypot(cx2.x - px.x, cx2.y - px.y);
  const comp = segA + segB;
  const naFio = (t: number) => {
    const d = t * comp;
    if (d <= segA) {
      const u = segA < 0.01 ? 0 : d / segA;
      return { x: dotX + (px.x - dotX) * u, y: dotY + (px.y - dotY) * u };
    }
    const u = segB < 0.01 ? 0 : (d - segA) / segB;
    return { x: px.x + (cx2.x - px.x) * u, y: px.y + (cx2.y - px.y) * u };
  };

  const cianoT = interpolate(frame, [fioAtaF, fioAtaF + 18], [0, 1], clamp);
  const cianoOn = frame >= fioAtaF && frame < fioAtaF + 20;
  const verdes = [0, 1, 2].map((i) => {
    const b = pulsosF + i * pulsosStaggerF;
    const t = interpolate(frame, [b, b + pulsoDurF], [0, 1], { ...clamp, easing: OUT });
    return { t, on: frame >= b, op: interpolate(frame, [b, b + 3], [0, 1], clamp) * (1 - funde) };
  });

  const pulsosBus = frame >= fundeF
    ? [0, 1, 2].map((i) => (((frame - fundeF) / 62 + i / 3) % 1))
    : [];
  const laneX0 = c4.x;
  const corrente = frame < fundeF
    ? []
    : [0, 1, 2].map((i) => {
        const u = ((frame - fundeF) / 62 + i / 3) % 1;
        return {
          x: laneX0 + (busX0 - laneX0) * u,
          y: faixaY,
          op: Math.min(1, u / 0.1, (1 - u) / 0.1) * funde,
        };
      });

  const bico = interpolate(frame, [picoF - bicoDurF, picoF], [0, 1], { ...clamp, easing: SUCK });
  const disparo = interpolate(frame, [picoF, picoF + disparoDurF], [0, 1], { ...clamp, easing: OUT });
  const disparoOp = interpolate(frame, [picoF, picoF + 3, picoF + disparoDurF], [0, 1, 0], clamp);
  const bordaX = bx1;
  const bicoY = paraTela(pose, { x: CS.carc.x + CS.carc.w / 2, y: B[4]!.y + B[4]!.h / 2 }).y;
  const disparoX = interpolate(disparo, [0, 1], [bordaX + bicoLen, disparoAteX]);

  const desl = `translate(${shakeX + dx}px, ${shakeY + dy}px) scale(${sug})`;

  const origem = `${(bx0 + bx1) / 2}px ${(by0 + by1) / 2}px`;
  const g = "anqGlow";

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        transform: desl,
        transformOrigin: origem,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: bx0 - camaPad,
          top: by0 - camaPad,
          width: bx1 - bx0 + camaPad * 2,
          height: by1 - by0 + camaPad * 2,
          borderRadius: 26,
          background: `rgba(11,13,18,${camaOp})`,
          opacity: entradaOp * fade,
          filter: `blur(${camaBlur}px)`,
          pointerEvents: "none",
        }}
      />
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <defs>
          <GlowDefs id={g} std={3.2} />
          <filter id="anqSoft" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={5} />
          </filter>
          <filter id="anqVel" x="-80%" y="-40%" width="260%" height="180%">
            <feGaussianBlur stdDeviation={`${blurX} 0`} />
          </filter>
          <radialGradient id="anqFlash">
            <stop offset="0%" stopColor={corSinal} stopOpacity={0.95} />
            <stop offset="55%" stopColor={corSinal} stopOpacity={0.28} />
            <stop offset="100%" stopColor={corSinal} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g opacity={entradaOp * fade}>
          <g strokeDasharray={`${dashOn} ${gap}`}>
            <Chassi
              pose={pose}
              estados={estados}
              paredes={0}
              nasce={1}
              trilhoOn={1}
              busOn={1}
              pulsos={pulsosBus}
              pulse={pulse}
              respiroOn={vivo}
              op={opCorpo}
              glowId={g}
            />
          </g>

          <g transform={`translate(${pose.cx} ${pose.cy}) rotate(${pose.rot}) scale(${pose.escala}) translate(${-CS.w / 2} ${-CS.h / 2})`}>
            {acende.map((t, i) => {
              const b = B[i]!;
              const w = (b.w - 6) * Math.min(1, t);
              return t < 0.02 ? null : (
                <rect
                  key={i}
                  x={b.x + 3 + (b.w - 6) - w}
                  y={b.y + 3}
                  width={w}
                  height={b.h - 6}
                  fill={corCorpo}
                  opacity={preencheAgora * Math.min(1, t)}
                />
              );
            })}
            {calor > 0.02 && acende[2]! > 0.1 ? (
              <rect
                x={b3.x + 3}
                y={b3.y + 3}
                width={(b3.w - 6) * Math.min(1, acende[2]!)}
                height={b3.h - 6}
                fill={corMiolo}
                opacity={0.24 + 0.5 * calor}
              />
            ) : null}
            {acende[2]! > 0.02 && acende[2]! < 0.99 ? (
              <rect
                x={b3.x + b3.w * Math.min(1, acende[2]!)}
                y={b3.y + b3.h * 0.3}
                width={b3.w * 0.55 * (1 - acende[2]!)}
                height={b3.h * 0.4}
                fill={corQuente}
                opacity={0.4 * (1 - acende[2]!)}
              />
            ) : null}
          </g>

          <Chassi
            pose={pose}
            estados={estados}
            acende={acende}
            glifos={glifos}
            paredes={1}
            nasce={0}
            trilhoOn={0}
            busOn={0}
            pulse={pulse}
            respiroOn={vivo}
            glowId={g}
          />

          <g transform={`translate(${pose.cx} ${pose.cy}) rotate(${pose.rot}) scale(${pose.escala}) translate(${-CS.w / 2} ${-CS.h / 2})`}>
            {acende[1]! > 0.35
              ? [0, 1, 2].map((k) => {
                  const b = B[1]!;
                  const lx = b.x + (b.w * (k + 1)) / 4;
                  return (
                    <line
                      key={k}
                      x1={lx}
                      x2={lx}
                      y1={b.y + 7}
                      y2={b.y + b.h - 7}
                      stroke={corCorpo}
                      strokeWidth={1.5}
                      opacity={interpolate(acende[1]!, [0.35, 0.9], [0, 0.85], clamp)}
                      strokeLinecap="round"
                    />
                  );
                })
              : null}

            {respiroOp > 0.02 ? (
              <g
                transform={`translate(${b3.x + b3.w / 2} ${b3.y + b3.h / 2}) scale(${respiroEsc}) translate(${-(b3.x + b3.w / 2)} ${-(b3.y + b3.h / 2)})`}
              >
                <rect
                  x={b3.x}
                  y={b3.y}
                  width={b3.w}
                  height={b3.h}
                  fill="none"
                  stroke={corCorpo}
                  strokeWidth={1.8}
                  opacity={respiroOp}
                />
              </g>
            ) : null}
          </g>

          {p4Op > 0.02 ? (
            <g opacity={p4Op} filter="url(#anqVel)">
              <rect
                x={p4X - largura / 2}
                y={c4.y - altura / 2}
                width={largura}
                height={altura}
                rx={6}
                fill={corCorpo}
                opacity={0.9}
              />
            </g>
          ) : null}

          {fioT > 0.01 ? (
            <>
              <path
                d={fioD}
                fill="none"
                stroke="#0B0D12"
                strokeWidth={fioW + 11}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.9}
                filter="url(#anqSoft)"
                pathLength={1}
                strokeDasharray={`${fioT} ${1 - fioT}`}
              />
              <path
                d={fioD}
                fill="none"
                stroke={corConta}
                strokeWidth={fioW}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.92}
                filter={`url(#${g})`}
                pathLength={1}
                strokeDasharray={`${fioT} ${1 - fioT}`}
              />
            </>
          ) : null}

          {dotOn > 0.02 ? (
            <g opacity={dotOn}>
              <circle cx={dotX} cy={dotY} r={22} fill="#0B0D12" opacity={0.9} filter="url(#anqSoft)" />
              <circle cx={dotX} cy={dotY} r={9} fill={corConta} filter={`url(#${g})`} />
            </g>
          ) : null}

          {cianoOn
            ? (() => {
                const p = naFio(cianoT);
                return (
                  <>
                    <circle cx={p.x} cy={p.y} r={15} fill="#0B0D12" opacity={0.85} filter="url(#anqSoft)" />
                    <circle cx={p.x} cy={p.y} r={6.5} fill={corSinal} filter={`url(#${g})`} />
                  </>
                );
              })()
            : null}

          {verdes.map((v, i) =>
            !v.on || v.op < 0.02 ? null : (
              <g key={i} opacity={v.op}>
                {(() => {
                  const p = naFio(v.t);
                  return (
                    <>
                      <circle cx={p.x} cy={p.y} r={13} fill="#0B0D12" opacity={0.8} filter="url(#anqSoft)" />
                      <circle cx={p.x} cy={p.y} r={5.5} fill={corConta} filter={`url(#${g})`} />
                    </>
                  );
                })()}
              </g>
            ),
          )}

          {corrente.map((c, i) =>
            c.op < 0.02 ? null : (
              <circle key={i} cx={c.x} cy={c.y} r={5.5} fill={corConta} opacity={c.op} filter={`url(#${g})`} />
            ),
          )}

          {bico > 0.02 ? (
            <g opacity={bico}>
              <path
                d={`M${bordaX - 8} ${bicoY - 72}L${bordaX + bicoLen * bico} ${bicoY - 30}L${bordaX + bicoLen * bico} ${bicoY + 30}L${bordaX - 8} ${bicoY + 72}Z`}
                fill="#0B0D12"
                opacity={0.92}
                filter="url(#anqSoft)"
              />
              <path
                d={`M${bordaX} ${bicoY - 66}L${bordaX + bicoLen * bico} ${bicoY - 26}M${bordaX + bicoLen * bico} ${bicoY + 26}L${bordaX} ${bicoY + 66}`}
                fill="none"
                stroke={corCorpo}
                strokeWidth={2.6}
                strokeLinecap="round"
                filter={`url(#${g})`}
              />
            </g>
          ) : null}
          {impPico.flash > 0.01 ? (
            <circle cx={bordaX + bicoLen} cy={bicoY} r={128} fill="url(#anqFlash)" opacity={impPico.flash} />
          ) : null}
          {disparoOp > 0.02 ? (
            <g opacity={disparoOp}>
              <circle cx={disparoX} cy={bicoY} r={19} fill="#0B0D12" opacity={0.82} filter="url(#anqSoft)" />
              <circle cx={disparoX} cy={bicoY} r={8} fill={corSinal} filter={`url(#${g})`} />
            </g>
          ) : null}
        </g>
      </svg>

      {marcos.map((f, i) => {
        if (frame < f || frame > f + 26) return null;
        const p = i === 4 ? { x: bordaX + bicoLen * 0.4, y: bicoY } : centro(i);
        return (
          <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: 0, height: 0, opacity: fade }}>
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={f}
              colors={i === 3 ? [corConta, corCorpo] : [corCorpo, corSinal]}
              count={6}
              spread={i === 4 ? 40 : 24}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
