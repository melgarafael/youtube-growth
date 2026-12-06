import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import {
  ChassiSO,
  Fachada,
  Grafo,
  KitDefs,
  LOJA,
  POSE_BERCO,
  POSE_CHASSI_LETREIRO,
  POSE_FULL,
  Quadrante,
  transf,
  usePoseSuccao,
} from "./kitEnxameLoja";

export const comercialViraDoAvessoSchema = z.object({
  durF: z.number().int().default(59),

  transparent: z.boolean().default(false),

  succaoF: z.number().int().default(10),
  blurSuccaoMax: z.number().default(6.5),

  quadDef0: z.number().default(0.6),
  defF: z.number().int().default(12),

  fiacaoIni: z.number().default(1),
  postosIni: z.number().default(1),
  limpaF: z.number().int().default(12),

  fVidro: z.number().int().default(5),
  vidroF: z.number().int().default(7),

  swQuad: z.number().default(3.4),

  fSolta: z.number().int().default(16),
  soltaF: z.number().int().default(5),
  giroF: z.number().int().default(8),
  blurGiroMax: z.number().default(6),

  impactFrame: z.number().int().default(24),
  shake: z.number().default(10),
  pulse: z.number().default(0.09),
  flashDurF: z.number().int().default(9),
  anelR: z.number().default(70),
  anelDurF: z.number().int().default(10),
  anelStaggerF: z.number().int().default(3),
  ricochetN: z.number().int().default(14),
  ricochetSpread: z.number().default(130),

  fEncaixa: z.number().int().default(33),
  encaixaF: z.number().int().default(6),
  recuoF: z.number().int().default(8),

  recuoIrmaos: z.number().default(0.35),

  recuoSign: z.number().default(0.45),

  recuoLoja: z.number().default(0.7),

  fAssenta: z.number().int().default(54),
  assentaF: z.number().int().default(5),
  assentaEsc: z.number().default(0.955),

  velSinal: z.number().default(0.026),
  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corFlash: z.string().default("#FFFFFF"),
  corFundo: z.string().default(KIN.bg),
  sw: z.number().default(3),
});

export const comercialViraDoAvessoDefaults = comercialViraDoAvessoSchema.parse({});

const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const GIRO = Easing.inOut(Easing.cubic);

const QI = 1;
const QUAD = LOJA.quadrantes[QI] as { x: number; y: number; w: number; h: number };
const QC = { x: QUAD.x + QUAD.w / 2, y: QUAD.y + QUAD.h / 2 };

const SEM_QUADRANTES = [0, 0, 0, 0];

export const MotionComercialViraDoAvesso: React.FC<
  z.infer<typeof comercialViraDoAvessoSchema>
> = ({
  transparent, succaoF, blurSuccaoMax, quadDef0, defF, fiacaoIni, postosIni, limpaF,
  fVidro, vidroF, swQuad,
  fSolta, soltaF, giroF, blurGiroMax, impactFrame, shake, pulse, flashDurF,
  anelR, anelDurF, anelStaggerF, ricochetN, ricochetSpread,
  fEncaixa, encaixaF, recuoF, recuoIrmaos, recuoSign, recuoLoja,
  fAssenta, assentaF, assentaEsc,
  velSinal, corCorpo, corPulso, corFlash, corFundo, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });

  const pose = usePoseSuccao({
    frame,
    inicioF: 0,
    frames: succaoF,
    de: POSE_BERCO,
    para: POSE_FULL,
    blurMax: blurSuccaoMax,
  });

  const assenta = ip(frame, [fAssenta, fAssenta + assentaF], [1, assentaEsc], OUT);

  const limpa = ip(frame, [0, limpaF], [1, 0], OUT);
  const fiacao = fiacaoIni * limpa;
  const postoV = postosIni * limpa;
  const quadDef = ip(frame, [0, defF], [quadDef0, 1], OUT);

  const vidro = ip(frame, [fVidro, fVidro + vidroF], [1, 0], OUT);
  const pecas: [number, number, number, number] = [1, vidro, 1, 1];

  const sobe = ip(frame, [fSolta, fSolta + soltaF], [0, 1], OUT);
  const desce = ip(frame, [fEncaixa - encaixaF, fEncaixa], [0, 1], SUCK);
  const solto = sobe * (1 - desce);

  const g = (f: number) => ip(f, [fSolta, fSolta + giroF], [0, 1], GIRO);
  const giro = g(frame);
  const dGiro = Math.abs(g(frame + 0.5) - g(frame - 0.5));
  const blurGiro = blurGiroMax * c01(dGiro / (2 / Math.max(1, giroF)));

  const marcado = ip(frame, [fEncaixa - encaixaF, fEncaixa], [0, 1], OUT);
  const recuo = ip(frame, [fEncaixa, fEncaixa + recuoF], [1, recuoIrmaos], OUT);
  const vozSign = ip(frame, [fEncaixa, fEncaixa + recuoF], [1, recuoSign], OUT);
  const vozLoja = ip(frame, [fEncaixa, fEncaixa + recuoF], [1, recuoLoja], OUT);

  const aneis = [0, 1].map((k) => {
    const f0 = impactFrame + k * anelStaggerF;
    const u = c01(ip(frame, [f0, f0 + anelDurF], [0, 1], OUT));
    return { u, op: u <= 0 || u >= 1 ? 0 : (1 - u) * 0.7, cor: k ? corPulso : corCorpo };
  });

  const kAss = (v: number, c: number) => c + (v - c) * assenta;
  const qx = kAss(QC.x * pose.escala + pose.x, 960);
  const qy = kAss(QC.y * pose.escala + pose.y, 540);

  const sinal = (frame * velSinal) % 1;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : corFundo }}>
      {transparent ? null : <Vignette color={corCorpo} />}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <KitDefs />
        <g transform={`translate(${imp.shakeX},${imp.shakeY})`}>
          <g transform={`translate(960,540) scale(${assenta}) translate(-960,-540)`}>
            <g
              transform={transf(pose)}
              style={pose.blur > 0.05 ? { filter: `blur(${pose.blur}px)` } : undefined}
            >
              <Fachada
                opacity={vozLoja}
                pecas={pecas}
                acesa={0}
                interior={1}
                quadrantes={SEM_QUADRANTES}
                fiacao={fiacao}
                postos={[0, 1, 2, 3, 4, 5, 6, 7, 8].map(() => postoV)}
                sombra={0}
                cor={corCorpo}
                sw={sw}
              />

              <g opacity={vozSign}>
                <g transform={transf(POSE_CHASSI_LETREIRO)}>
                  <ChassiSO
                    fecha={1}
                    barramento={1}
                    baias={[1, 1, 1, 1, 1]}
                    trilho={1}
                    aceso={1}
                    cor={corCorpo}
                    sw={sw}
                  />
                  <Grafo
                    abertura={1}
                    arestas={[1, 1, 1, 1]}
                    replicas={[1, 1, 1, 1, 1]}
                    sinal={sinal}
                    cor={corPulso}
                    corNucleo={corCorpo}
                  />
                </g>
              </g>

              {[0, 2, 3].map((i) => (
                <Quadrante
                  key={i}
                  i={i}
                  giro={0}
                  marcado={0}
                  solto={0}
                  cor={corCorpo}
                  sw={swQuad}
                  opacity={quadDef * recuo}
                />
              ))}

              {aneis.map((a, k) =>
                a.op <= 0.01 ? null : (
                  <circle
                    key={k}
                    cx={QC.x}
                    cy={QC.y}
                    r={6 + anelR * a.u}
                    fill="none"
                    stroke={a.cor}
                    strokeOpacity={a.op}
                    strokeWidth={sw * (1.6 - a.u)}
                  />
                ),
              )}

              <g style={blurGiro > 0.05 ? { filter: `blur(${blurGiro}px)` } : undefined}>
                <g
                  transform={`translate(${QC.x},${QC.y}) scale(${1 + imp.pulse}) translate(${-QC.x},${-QC.y})`}
                >
                  <Quadrante
                    i={QI}
                    giro={giro}
                    marcado={marcado}
                    solto={solto}
                    cor={corCorpo}
                    sw={swQuad}
                    opacity={quadDef}
                  />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>

      <Flash
        opacity={imp.flash}
        color={corFlash}
        at={`${((qx / 1920) * 100).toFixed(1)}% ${((qy / 1080) * 100).toFixed(1)}%`}
      />

      <div
        style={{
          position: "absolute",
          left: qx - 260,
          top: qy - 260,
          width: 520,
          height: 520,
          pointerEvents: "none",
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={[corCorpo, corPulso]}
          count={ricochetN}
          spread={ricochetSpread}
        />
      </div>
    </AbsoluteFill>
  );
};
