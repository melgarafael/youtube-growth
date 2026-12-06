import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { Avatar, Bolha, Estado, Lane, NoIa, POSE_ILHA, Rotulo, nasce, swDaPose } from "./avatarHumanoXIa";
import { ScrimBox } from "./scrimBox";

export const desvioParaOAtendenteSchema = z.object({
  durF: z.number().default(249),

  impactFrame: z.number().default(234),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(20),
  zonaY: z.number().default(40),
  zonaW: z.number().default(480),
  zonaH: z.number().default(260),

  scrimOp: z.number().default(0.88),
  scrimX: z.number().default(-60),
  scrimY: z.number().default(-50),
  scrimW: z.number().default(592),
  scrimH: z.number().default(390),
  scrimFadeL: z.number().default(70),
  scrimFadeR: z.number().default(72),
  scrimFadeT: z.number().default(70),
  scrimFadeB: z.number().default(100),
  fEntraCena: z.number().default(4),
  fadeOutF: z.number().default(245),

  fSilhueta: z.number().default(12),
  silStagger: z.number().default(4),

  fVarredura: z.number().default(28),
  lerStagger: z.number().default(5),
  fLer0: z.number().default(34),

  fAgulha: z.number().default(50),

  fTrava: z.number().default(80),

  fPulso: z.number().default(166),
  pulsoDur: z.number().default(11),

  fRelogio: z.number().default(223),

  fMin: z.number().default(226),

  fSai: z.number().default(244),

  linhaX1: z.number().default(20),
  linhaX2: z.number().default(460),
  linhaY: z.number().default(240),
  noX: z.number().default(130),
  noR: z.number().default(18),
  loopF: z.number().default(70),
  silX0: z.number().default(240),
  silDx: z.number().default(90),
  silY: z.number().default(118),
  silTam: z.number().default(70),
  agulhaX: z.number().default(170),
  agulhaLen: z.number().default(140),
  relogioX: z.number().default(54),
  relogioY: z.number().default(168),
  relogioR: z.number().default(26),
  rotuloCorpo: z.number().default(28),
  rotuloGap: z.number().default(8),
  shake: z.number().default(3),
  sw: z.number().default(3),

  estadoAnonima: z.enum(["chega", "vazio", "acesa", "abre", "fechada", "silêncio", "morto"]).default("morto"),
  estadoCadastrada: z.enum(["chega", "vazio", "acesa", "abre", "fechada", "silêncio", "morto"]).default("chega"),
  estadoEscolhida: z.enum(["chega", "vazio", "acesa", "abre", "fechada", "silêncio", "morto"]).default("acesa"),

  rotuloPrazo: z.string().default(""),
  corOuro: z.string().default("#FFC24B"),
  corCiano: z.string().default("#4DD0E1"),
  corVerde: z.string().default("#3BD07A"),
});

export type DesvioParaOAtendenteProps = z.infer<typeof desvioParaOAtendenteSchema>;
export const desvioParaOAtendenteDefaults: DesvioParaOAtendenteProps =
  desvioParaOAtendenteSchema.parse({});

const ESCOLHIDA = 1;

export const MotionDesvioParaOAtendente: React.FC<DesvioParaOAtendenteProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.12, flashDur: 5 });

  const fade = interpolate(frame, [0, p.fEntraCena, p.fadeOutF, p.durF - 1], [0, 1, 1, 0], clamp);
  if (fade <= 0.004) return <AbsoluteFill />;

  const respiro = frame / 46;
  const sw = swDaPose(POSE_ILHA, p.sw);

  const lane = { x1: p.linhaX1, y1: p.linhaY, x2: p.linhaX2, y2: p.linhaY };
  const uBolha = (frame % p.loopF) / p.loopF;
  const xBolha = p.linhaX1 + (p.linhaX2 - p.linhaX1) * uBolha;

  const silX = (i: number) => p.silX0 + i * p.silDx;
  const fLer = (i: number) => p.fLer0 + i * p.lerStagger;
  const fChega = p.fPulso + p.pulsoDur;

  const estadoDe = (i: number): Estado => {
    if (frame < fLer(i)) return p.estadoAnonima;
    if (i === ESCOLHIDA && frame >= fChega) return p.estadoEscolhida;
    return p.estadoCadastrada;
  };

  const opSil = (i: number) =>
    i === ESCOLHIDA ? 1 : interpolate(frame, [p.fTrava, p.fTrava + 8], [1, 0.4], clamp);

  const tVarr = interpolate(frame, [p.fVarredura, fLer(2) + 6], [0, 1], { ...clamp, easing: OUT });
  const xVarr = p.noX + (silX(2) + 26 - p.noX) * tVarr;
  const opVarr = interpolate(frame, [p.fVarredura, p.fVarredura + 5, fLer(2) + 10, fLer(2) + 22], [0, 0.85, 0.85, 0], clamp);

  const base = { x: p.agulhaX, y: p.linhaY };
  const alvo = { x: silX(ESCOLHIDA), y: p.silY + p.silTam * 0.28 };
  const angAlvo = (Math.atan2(alvo.y - base.y, alvo.x - base.x) * 180) / Math.PI;
  const wob = frame < p.fTrava && Math.floor(frame / 2) % 2 === 0 ? 6 : 0;
  const tTrava = interpolate(frame, [p.fTrava - 3, p.fTrava], [0, 1], { ...clamp, easing: SNAP });
  const decai = interpolate(frame - p.fTrava, [0, 12], [4, 0], clamp);
  const ric = frame >= p.fTrava ? Math.sin((frame - p.fTrava) * 1.15) * decai : 0;
  const ang = (-45 + wob) + (angAlvo + 45) * tTrava;
  const tAgulha = nasce(frame, p.fAgulha, 7);
  const L = p.agulhaLen * tAgulha;
  const rad = ((ang + ric * 0.5) * Math.PI) / 180;
  const pontaAg = { x: base.x + Math.cos(rad) * L, y: base.y + Math.sin(rad) * L };

  const uPulso = interpolate(frame, [p.fPulso, fChega], [0, 1], { ...clamp, easing: SUCK });
  const vivo = frame >= p.fPulso && frame <= fChega;
  const pPul = { x: base.x + (alvo.x - base.x) * uPulso, y: base.y + (alvo.y - base.y) * uPulso };
  const acesa = interpolate(frame, [fChega, fChega + 6], [0, 1], clamp);

  const tRel = nasce(frame, p.fRelogio, 7);
  const giro = interpolate(frame, [p.fMin, p.impactFrame], [0, 360], { ...clamp, easing: OUT });
  const ricPont = frame >= p.impactFrame ? Math.sin((frame - p.impactFrame) * 1.1) * interpolate(frame - p.impactFrame, [0, 10], [6, 0], clamp) : 0;
  const flashAro = interpolate(frame - p.impactFrame, [0, 1, 4], [0, 0.9, 0], clamp);
  const texto = frame >= p.fMin ? p.rotuloPrazo : p.rotuloPrazo.split(" ")[0];
  const yRotulo = p.relogioY + p.relogioR + p.rotuloGap + Math.round(p.rotuloCorpo * 0.76);

  const sai = interpolate(frame, [p.fSai, p.durF - 1], [0, 1], { ...clamp, easing: SUCK });
  const suc = `translate(0 ${-46 * sai}) scale(${1 - 0.88 * sai})`;
  const sucOp = 1 - sai;
  const sucAt = (cx: number, cy: number) =>
    `translate(${cx} ${cy}) ${suc} translate(${-cx} ${-cy})`;

  return (
    <AbsoluteFill>
      <ScrimBox
        x={p.zonaX + p.scrimX}
        y={p.zonaY + p.scrimY}
        w={p.scrimW}
        h={p.scrimH}
        fadeL={p.scrimFadeL}
        fadeR={p.scrimFadeR}
        fadeT={p.scrimFadeT}
        fadeB={p.scrimFadeB}
        op={p.scrimOp * fade * interpolate(frame, [0, 16], [0.72, 1], clamp)}
      />
      <svg
        width={p.zonaW}
        height={p.zonaH}
        viewBox={`0 0 ${p.zonaW} ${p.zonaH}`}
        style={{ position: "absolute", left: p.zonaX, top: p.zonaY, overflow: "hidden" }}
      >
        <defs>
          <radialGradient id="dpa-flash">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g opacity={fade}>
          <Lane {...lane} estado="acesa" t={1} sw={p.sw} />
          <Bolha x={xBolha} y={p.linhaY} r={5} cor={p.corCiano} />

          {opVarr > 0.01 && (
            <g stroke={p.corCiano} strokeWidth={1.8} strokeLinecap="round" fill="none" opacity={opVarr}>
              <path d={`M ${p.noX} ${p.linhaY - p.noR} L ${xVarr.toFixed(1)} ${p.silY + 34}`} />
              <path d={`M ${xVarr.toFixed(1)} ${p.silY + 34} v -${(p.silTam * 0.62).toFixed(1)}`} />
            </g>
          )}

          <g transform={sucAt(silX(1), p.silY)} opacity={sucOp}>
            {[0, 1, 2].map((i) => {
              const lida = interpolate(frame, [fLer(i) - 2, fLer(i) + 5], [0, 1], { ...clamp, easing: SNAP });
              return (
                <g key={i}>
                  {i === ESCOLHIDA && acesa > 0.01 && (
                    <circle
                      cx={silX(i)}
                      cy={p.silY}
                      r={p.silTam * 0.52}
                      fill={p.corOuro}
                      opacity={0.1 * acesa}
                    />
                  )}
                  <Avatar
                    x={silX(i)}
                    y={p.silY}
                    tam={p.silTam}
                    estado={estadoDe(i)}
                    dono="humano"
                    t={nasce(frame, p.fSilhueta + i * p.silStagger, 8)}
                    anel={lida}
                    sw={sw}
                    op={opSil(i)}
                    respiro={respiro + i * 0.27}
                  />
                </g>
              );
            })}
          </g>

          <NoIa
            x={p.noX}
            y={p.linhaY}
            r={p.noR}
            estado="chega"
            t={1}
            respiro={respiro}
            sw={p.sw * 0.9}
          />
          <g stroke={p.corCiano} strokeWidth={2.6} strokeLinecap="round" fill="none">
            {[0, 1, 2].map((i) => {
              const t = interpolate(frame, [fLer(i) - 2, fLer(i) + 3], [0, 1], { ...clamp, easing: SNAP });
              if (t <= 0.01) return null;
              const a = (-125 + i * 22) * (Math.PI / 180);
              const r0 = p.noR + 5;
              const r1 = r0 + 8 * t;
              return (
                <path
                  key={i}
                  d={`M ${(p.noX + Math.cos(a) * r0).toFixed(1)} ${(p.linhaY + Math.sin(a) * r0).toFixed(1)} L ${(p.noX + Math.cos(a) * r1).toFixed(1)} ${(p.linhaY + Math.sin(a) * r1).toFixed(1)}`}
                  opacity={t}
                />
              );
            })}
          </g>

          {tAgulha > 0.01 && (
            <g stroke={p.corOuro} strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={Math.min(1, tAgulha * 1.6)}>
              <path d={`M ${base.x} ${base.y} L ${pontaAg.x.toFixed(1)} ${pontaAg.y.toFixed(1)}`} />
              <circle cx={pontaAg.x} cy={pontaAg.y} r={4.2} fill="none" strokeWidth={2.6} />
            </g>
          )}

          {vivo && (
            <g>
              {[4, 3, 2, 1].map((k) => {
                const u = interpolate(frame - k, [p.fPulso, fChega], [0, 1], { ...clamp, easing: SUCK });
                if (u <= 0) return null;
                return (
                  <circle
                    key={k}
                    cx={base.x + (alvo.x - base.x) * u}
                    cy={base.y + (alvo.y - base.y) * u}
                    r={5.4 - k * 0.5}
                    fill={p.corCiano}
                    opacity={0.06 * (5 - k)}
                  />
                );
              })}
              <Bolha x={pPul.x} y={pPul.y} r={6} cor={p.corCiano} />
            </g>
          )}

          {tRel > 0.01 && (
            <g
              transform={`${sucAt(p.relogioX, p.relogioY)} translate(${imp.shakeX.toFixed(2)} ${imp.shakeY.toFixed(2)})`}
              opacity={Math.min(1, tRel * 1.6) * sucOp}
            >
              <g
                transform={`translate(${p.relogioX} ${p.relogioY}) scale(${interpolate(tRel, [0, 0.62, 1], [0.6, 1.06, 1], { ...clamp, easing: SNAP })}) translate(${-p.relogioX} ${-p.relogioY})`}
              >
                <circle
                  cx={p.relogioX}
                  cy={p.relogioY}
                  r={p.relogioR}
                  fill={p.corVerde}
                  fillOpacity={0.08}
                  stroke={p.corVerde}
                  strokeWidth={3}
                />
                <path
                  d={`M ${p.relogioX} ${p.relogioY} L ${p.relogioX} ${p.relogioY - p.relogioR * 0.72}`}
                  stroke={p.corVerde}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  transform={`rotate(${(giro + ricPont).toFixed(2)} ${p.relogioX} ${p.relogioY})`}
                />
                <circle cx={p.relogioX} cy={p.relogioY} r={2.6} fill={p.corVerde} />
                {flashAro > 0.01 && (
                  <circle
                    cx={p.relogioX}
                    cy={p.relogioY}
                    r={p.relogioR * 2.2}
                    fill="url(#dpa-flash)"
                    opacity={flashAro}
                    style={{ mixBlendMode: "screen" }}
                  />
                )}
              </g>
              <Rotulo
                x={p.relogioX}
                y={yRotulo}
                texto={texto}
                corpo={p.rotuloCorpo}
                cor={KIN.paper}
                peso={800}
              />
            </g>
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
