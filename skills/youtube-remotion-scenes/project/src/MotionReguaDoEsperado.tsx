import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  Agulha, PAQUIMETRO, Paquimetro, Placa, POSES_GABARITO, REGUA, Regua, faixaX,
} from "./gabaritoEsperado";
import { Glifo } from "./glifosV2";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const BALAO = { w: 104, h: 38, r: 10 };

const BALAO_DY = 78;

export const reguaDoEsperadoSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  impactFrame: z.number().int(),
  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),

  balaoX: z.number(),

  placaCx: z.number(), placaCy: z.number(),
  corBase: z.string(), corPulso: z.string(), corOk: z.string(), corFalha: z.string(),
});
export const reguaDoEsperadoDefaults: z.infer<typeof reguaDoEsperadoSchema> = {
  durF: 288, transparent: true, impactFrame: 272,
  zx: 1450, zy: 0, zw: 470, zh: 360,
  scrimOp: 0.72, scrimFadeL: 48, scrimFadeR: 0, scrimFadeT: 0, scrimFadeB: 48,
  fadeOutF: 7,
  balaoX: 1740,
  placaCx: 1545, placaCy: 92,
  corBase: KIN.gold, corPulso: KIN.cyan, corOk: KIN.green, corFalha: KIN.red,
};

export const MotionReguaDoEsperado: React.FC<z.infer<typeof reguaDoEsperadoSchema>> = ({
  durF, transparent, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF, balaoX, placaCx, placaCy,
  corBase, corPulso, corOk, corFalha,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.07, flashDur: 8 });

  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = c01(ip(frame, [0, 5], [0, 1], OUT));
  const vivo = fade * entra;
  const glow = "url(#rg-glow)";

  const F = { doc: 12, desdobra: 23, faixa: 75, limites: 124, balao: 180, paq: 199, dentro: 242, pontas: 280 };

  const docSpring = spring({ frame: frame - F.doc, fps, config: { damping: 10, mass: 0.5, stiffness: 210 } });
  const docP = c01(ip(frame, [F.doc, F.doc + 4], [0, 1]));
  const desdobra = c01(ip(frame, [F.desdobra, F.desdobra + 8], [0, 1], OUT));
  const docOp = docP * c01(ip(frame, [F.desdobra, F.desdobra + 6], [1, 0]));
  const placaP = c01(ip(frame, [F.desdobra + 2, F.desdobra + 12], [0, 1], OUT));

  const faixa = c01(ip(frame, [F.faixa, F.faixa + 10], [0, 1], OUT));
  const pulsaFaixa = ip(frame, [F.dentro, F.dentro + 5, F.dentro + 12, F.dentro + 17, F.dentro + 26], [0, 1, 0, 1, 0]);
  const limites = c01(ip(frame, [F.limites, F.limites + 6], [0, 1], OUT));
  const pontas = ip(frame, [F.pontas, F.pontas + 2, F.pontas + 6], [0, 1, 0]);

  const balaoT = c01(ip(frame, [F.balao, F.balao + 10], [0, 1], SUCK));
  const balaoXAtual = ip(balaoT, [0, 1], [REGUA.x0 - 150, balaoX]);
  const balaoBlur = ip(frame, [F.balao, F.balao + 6, F.balao + 10], [0, 5, 0]);
  const balaoBorda = c01(ip(frame, [F.dentro, F.dentro + 8], [0, 1], OUT));

  const desce = c01(ip(frame, [F.paq, F.paq + 8], [0, 1], OUT));
  const fechaSpring = spring({ frame: frame - F.paq - 4, fps, config: { damping: 9, mass: 0.5, stiffness: 190 } });
  const fecha = c01(fechaSpring);
  const agulhaP = c01(ip(frame, [F.paq + 10, F.paq + 20], [0, 1], OUT));
  const cyPaq = REGUA.cy;
  const topoHaste = cyPaq - PAQUIMETRO.alt / 2;

  const [fa, fb] = faixaX();

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="rg-glow" std={3} /></defs>

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          {placaP > 0.01 ? (
            <g opacity={0.85 * placaP}>
              <Placa id="rg-placa" cx={placaCx} cy={placaCy}
                escala={POSES_GABARITO.b9_04.escala} estado="marcas" p={placaP} />
            </g>
          ) : null}

          {docOp > 0.01 ? (
            <g opacity={docOp}
              transform={`translate(1560 180) scale(${ip(docSpring, [0, 1], [0.6, 1])})`}>
              <Glifo nome="documento" cor={corBase} tam={72} peso={2} filtro={glow} />
            </g>
          ) : null}
          {desdobra > 0.01 && desdobra < 0.99
            ? [0, 1, 2].map((k) => {
                const t = c01((desdobra - k * 0.16) / 0.6);
                if (t <= 0.01) return null;
                return (
                  <rect key={`db${k}`} x={1560 + k * 96} y={REGUA.cy - 30 * (1 - t) - REGUA.h / 2}
                    width={96 * t} height={REGUA.h + 60 * (1 - t)} rx={4}
                    fill="none" stroke={corBase} strokeOpacity={0.5 * (1 - t)} strokeWidth={2} />
                );
              })
            : null}

          <Regua p={desdobra} faixa={Math.max(faixa, pulsaFaixa)} limites={limites} pontas={pontas} />

          {balaoT > 0.005 ? (
            <g opacity={c01(ip(frame, [F.balao, F.balao + 3], [0, 1]))}
              style={balaoBlur > 0.2 ? { filter: `blur(${balaoBlur}px)` } : undefined}>
              <rect x={balaoXAtual - BALAO.w / 2} y={REGUA.cy - BALAO.h / 2 - BALAO_DY}
                width={BALAO.w} height={BALAO.h} rx={BALAO.r}
                fill={corOk} fillOpacity={0.14 + 0.1 * balaoBorda}
                stroke={corOk} strokeOpacity={0.55 + 0.45 * balaoBorda}
                strokeWidth={2.2 + 1.4 * balaoBorda} filter={balaoBorda > 0.4 ? glow : undefined} />
              <path d={`M${balaoXAtual - BALAO.w / 2 + 16} ${REGUA.cy - BALAO_DY + BALAO.h / 2} l -8 12 l 3 -12 z`}
                fill={corOk} fillOpacity={0.6} />
              {[0, 1, 2].map((k) => (
                <line key={`tr${k}`} x1={balaoXAtual - BALAO.w / 2 + 14}
                  y1={REGUA.cy - BALAO.h / 2 - BALAO_DY + 12 + k * 8}
                  x2={balaoXAtual - BALAO.w / 2 + (k === 2 ? 66 : 96)}
                  y2={REGUA.cy - BALAO.h / 2 - BALAO_DY + 12 + k * 8}
                  stroke={corOk} strokeOpacity={0.7} strokeWidth={2} strokeLinecap="round" />
              ))}
            </g>
          ) : null}

          <Paquimetro id="rg-paq" x={balaoXAtual} cy={REGUA.cy - BALAO_DY} desce={desce} fecha={fecha}
            bocaPx={BALAO.w + 8} />
          {agulhaP > 0.01 ? (
            <Agulha x={balaoXAtual} y0={topoHaste - BALAO_DY + PAQUIMETRO.hasteH}
              y1={REGUA.cy + REGUA.h / 2} p={agulhaP} />
          ) : null}

          {imp.pulse > 0.002 ? (
            <circle cx={balaoXAtual} cy={REGUA.cy} r={10 + 44 * (imp.pulse / 0.07)}
              fill="none" stroke={corOk} strokeOpacity={0.7 * (1 - imp.pulse / 0.07)} strokeWidth={2.6} />
          ) : null}
          {imp.flash > 0.01 ? (
            <rect x={fa} y={REGUA.cy - REGUA.h / 2 - 6} width={fb - fa} height={REGUA.h + 12} rx={4}
              fill={corOk} opacity={imp.flash * 0.5} style={{ mixBlendMode: "screen" }} />
          ) : null}
        </g>

        {imp.flash > 0.005 ? (
          <rect x={zx} y={zy} width={zw} height={zh} fill={corPulso}
            opacity={imp.flash * 0.28 * vivo} style={{ mixBlendMode: "screen" }} />
        ) : null}
        {pontas > 0.02 ? (
          <rect x={zx} y={zy} width={zw} height={zh} fill={corFalha}
            opacity={pontas * 0.06 * vivo} style={{ mixBlendMode: "screen" }} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
