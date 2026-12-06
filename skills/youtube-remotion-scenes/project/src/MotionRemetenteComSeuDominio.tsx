import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import {
  Arame, CaixaDeEntrada, Clarao, CORREIO, Envelope, Olhar, palcoTransform, SCRIM_OP,
  ScrimCorreio, SilhuetaLeitora, Tarja, ZONA,
} from "./correioDoSistema";

export const remetenteComSeuDominioSchema = z.object({

  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  fPousaA: z.number(),
  fPulsoA: z.number(),
  fEnvB: z.number(),
  fLixoB: z.number(),
  fAlarga: z.number(),
  fDestrava: z.number(),
  fDecolam: z.number(),
  fDegradeA: z.number(),
  fSai: z.number(),

  envVooW: z.number(),

  opAntes: z.number(),
  opMarcado: z.number(),
  opGenerico: z.number(),

  corMarca: z.string(),
  corGenerico: z.string(),
  corOlhar: z.string(),

  shake: z.number(),
  shakeDegrade: z.number(),
});
type Props = z.infer<typeof remetenteComSeuDominioSchema>;

const ip = (f: number, a: number, b: number, x: number, y: number, e?: (t: number) => number) =>
  interpolate(f, [a, b], [x, y], { ...clamp, easing: e });

const INOUT = Easing.inOut(Easing.cubic);

const centro = (r: { x: number; y: number; w: number; h: number }) => ({
  x: r.x + r.w / 2,
  y: r.y + r.h / 2,
});

const Trava: React.FC<{ x: number; y: number; r: number; giro: number; op: number; cor: string }> = ({
  x, y, r, giro, op, cor,
}) =>
  op <= 0.01 ? null : (
    <g opacity={op}>
      <Arame
        d={`M ${x - r} ${y} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`}
        cor={cor} sw={2.2} op={0.8} fill={KIN.bg} fillOp={0.6}
      />
      <g transform={`rotate(${giro * 90} ${x} ${y})`}>
        <Arame
          d={`M ${x - r * 0.62} ${y} L ${x + r * 0.62} ${y}`}
          cor={cor} sw={2.6} op={0.95} cap="round"
        />
      </g>
    </g>
  );

const VOO = [
  { p0: { x: 210, y: 118 }, c: { x: 330, y: 44 }, p1: { x: 466, y: 44 } },
  { p0: { x: 270, y: 112 }, c: { x: 380, y: 32 }, p1: { x: 492, y: 28 } },
  { p0: { x: 330, y: 118 }, c: { x: 430, y: 48 }, p1: { x: 512, y: 58 } },
] as const;

const bez = (a: number, c: number, b: number, t: number) =>
  (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;

const noVoo = (i: number, t: number) => {
  const v = VOO[i]!;
  const k = Math.max(0, Math.min(1, t));
  const dx = 2 * (1 - k) * (v.c.x - v.p0.x) + 2 * k * (v.p1.x - v.c.x);
  const dy = 2 * (1 - k) * (v.c.y - v.p0.y) + 2 * k * (v.p1.y - v.c.y);
  return {
    x: bez(v.p0.x, v.c.x, v.p1.x, k),
    y: bez(v.p0.y, v.c.y, v.p1.y, k),
    ang: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
};

export const MotionRemetenteComSeuDominio: React.FC<Props> = ({
  impactFrame, durF, transparent, zonaX, zonaY, zonaW, zonaH,
  fPousaA, fPulsoA, fEnvB, fLixoB, fAlarga, fDestrava, fDecolam, fDegradeA, fSai,
  envVooW, opAntes, opMarcado, opGenerico, corMarca, corGenerico, corOlhar, shake, shakeDegrade,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse: 0.16, flashDur: 9 });
  const impD = useImpact(frame, fps, fDegradeA, { shake: shakeDegrade, pulse: 0.07, flashDur: 5 });

  const fade = ip(frame, 0, 4, 0, 1) * (1 - ip(frame, fSai, durF, 0, 1));

  const A = centro(CORREIO.envA);
  const B = centro(CORREIO.envB);
  const TA = CORREIO.tarjaA;
  const TB = CORREIO.tarjaB;
  const cTA = { x: TA.x + TA.w / 2, y: TA.y + TA.h / 2 };
  const cTB = { x: TB.x + TB.w / 2, y: TB.y + TB.h / 2 };

  const pCaixa = ip(frame, 0, 10, 0, 1, OUT);
  const quedaA = ip(frame, 0, fPousaA, -86, 0, SUCK);
  const blurA = ip(frame, fPousaA - 6, fPousaA, 7, 0, OUT) * (frame < fPousaA ? 1 : 0);

  const pulsoTarjaA = ip(frame, fPulsoA, fPulsoA + 3, 0, 1, OUT)
    * (1 - ip(frame, fPulsoA + 3, fPulsoA + 10, 0, 1));

  const placaEntra = ip(frame, impactFrame - 12, impactFrame, 0, 1, SUCK);

  const giroTrava = ip(frame, fDestrava, fDestrava + 8, 0, 1, INOUT);
  const placaSai = ip(frame, fDestrava + 4, fDestrava + 20, 0, 1, SUCK);
  const placaA = placaEntra * (1 - placaSai);
  const opTrava = ip(frame, fDestrava - 8, fDestrava - 2, 0, 1)
    * (1 - ip(frame, fDestrava + 22, fDestrava + 32, 0, 1));

  const degradeA = ip(frame, fDegradeA - 3, fDegradeA, 0, 1);

  const quedaB = ip(frame, fEnvB - 11, fEnvB, -92, 0, SUCK);
  const blurB = ip(frame, fEnvB - 6, fEnvB, 8, 0, OUT) * (frame < fEnvB ? 1 : 0);
  const baque = frame >= fEnvB && frame < fEnvB + 11
    ? Math.sin((frame - fEnvB) * 0.86) * (1 - (frame - fEnvB) / 11)
    : 0;
  const nasceB = ip(frame, fEnvB - 11, fEnvB - 8, 0, 1);

  const opLixoB = ip(frame, fLixoB - 4, fLixoB, 0, 1);
  const dyLixoB = ip(frame, fLixoB - 4, fLixoB, -11, 0, OUT);

  const alarga = ip(frame, fAlarga, fAlarga + 16, 0, 1, INOUT);
  const opSilhueta = ip(frame, fAlarga, fAlarga + 9, 0, 1);
  const olharA = ip(frame, fAlarga + 6, fAlarga + 20, 0, 1, OUT);
  const olharB = ip(frame, fAlarga + 10, fAlarga + 24, 0, 1, OUT);

  const opEnvA = ip(frame, impactFrame - 12, impactFrame, opAntes, opMarcado, SUCK)
    - ip(frame, fDegradeA - 2, fDegradeA + 4, 0, opMarcado - opGenerico);

  const voos = VOO.map((_, i) => {
    const f0 = fDecolam + i * 4;
    const t = ip(frame, f0, f0 + 28, 0, 1, INOUT);
    const tAnt = ip(frame - 1, f0, f0 + 28, 0, 1, INOUT);
    const p = noVoo(i, t);
    const pA = noVoo(i, tAnt);
    const op = ip(frame, f0, f0 + 4, 0, 0.9) * (1 - ip(frame, f0 + 19, f0 + 28, 0, 1));
    return { ...p, op, blur: Math.min(10, Math.hypot(p.x - pA.x, p.y - pA.y) * 0.55) };
  });

  const escA = 1 + imp.pulse + impD.pulse * 0.5;
  const escBx = 1 + baque * 0.035;
  const escBy = 1 - baque * 0.05;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimCorreio op={SCRIM_OP * fade} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="clip-b606">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
        </defs>
        <g clipPath="url(#clip-b606)" opacity={fade}>
          <g transform={`translate(${imp.shakeX + impD.shakeX} ${imp.shakeY + impD.shakeY})`}>
            <g transform={`translate(${zonaX - ZONA.x} ${zonaY - ZONA.y})`}>
              <g transform={palcoTransform("partial")}>
                <CaixaDeEntrada p={pCaixa} alarga={alarga} cor={corMarca} />

                {nasceB > 0.01 ? (
                  <g
                    opacity={nasceB}
                    transform={
                      `translate(0 ${quedaB}) translate(${B.x} ${B.y}) ` +
                      `scale(${escBx} ${escBy}) translate(${-B.x} ${-B.y})`
                    }
                  >
                    <Envelope
                      glowId="b606-eb" x={B.x} y={B.y} w={CORREIO.envB.w} vista="frente"
                      blur={blurB} op={opGenerico} cor={corMarca}
                    />
                    {opLixoB > 0.01 ? (
                      <g transform={`translate(0 ${dyLixoB})`}>
                        <Tarja
                          glowId="b606-tjb" x={TB.x} y={TB.y} w={TB.w} h={TB.h}
                          placa={1} degrade={1} op={opLixoB}
                        />
                      </g>
                    ) : null}
                  </g>
                ) : null}

                <g
                  transform={
                    `translate(0 ${quedaA}) translate(${A.x} ${A.y}) ` +
                    `scale(${escA}) translate(${-A.x} ${-A.y})`
                  }
                >
                  <Envelope
                    glowId="b606-ea" x={A.x} y={A.y} w={CORREIO.envA.w} vista="frente"
                    blur={blurA} op={opEnvA} cor={corMarca}
                  />
                  <Tarja
                    glowId="b606-tja" x={TA.x} y={TA.y} w={TA.w} h={TA.h}
                    placa={placaA} degrade={degradeA} pulso={pulsoTarjaA}
                  />
                  <Trava
                    x={TA.x - 8} y={cTA.y} r={10} giro={giroTrava} op={opTrava} cor={corMarca}
                  />
                </g>

                {opSilhueta > 0.01 ? (
                  <>
                    <SilhuetaLeitora op={opSilhueta} cor={corMarca} />
                    <Olhar para={cTA} p={olharA} op={opSilhueta} cor={corOlhar} />
                    <Olhar para={cTB} p={olharB} op={opSilhueta} cor={corOlhar} />
                  </>
                ) : null}

                {voos.map((v, i) =>
                  v.op <= 0.02 ? null : (
                    <Envelope
                      key={i} glowId={`b606-v${i}`} x={v.x} y={v.y} w={envVooW}
                      ang={v.ang} vista="perfil" lacre={0.55} blur={v.blur}
                      op={v.op * opGenerico} cor={corMarca}
                    />
                  ),
                )}

                <Clarao
                  id="cl-b606-trava" x={cTA.x} y={cTA.y} r={150} cor={corMarca}
                  op={ip(frame, impactFrame - 1, impactFrame, 0, 0.92)
                    * (1 - ip(frame, impactFrame, impactFrame + 8, 0, 1))}
                />
                <Clarao
                  id="cl-b606-perde" x={cTA.x} y={cTA.y} r={96} cor={corMarca}
                  op={ip(frame, fDegradeA - 1, fDegradeA, 0, 0.34)
                    * (1 - ip(frame, fDegradeA, fDegradeA + 5, 0, 1))}
                />
              </g>
            </g>
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: zonaX + cTA.x, top: zonaY + cTA.y, width: 0, height: 0, opacity: fade,
        }}
      >
        <Ricochet
          frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[corMarca, corMarca]} count={12} spread={88}
        />
        <Ricochet
          frame={frame} fps={fps} impactFrame={fDegradeA}
          colors={[corMarca, corGenerico]} count={10} spread={72}
        />
      </div>
    </AbsoluteFill>
  );
};

export const remetenteComSeuDominioDefaults: Props = {
  impactFrame: 41,
  durF: 273,
  transparent: true,
  zonaX: 40,
  zonaY: 90,
  zonaW: 560,
  zonaH: 470,
  fPousaA: 11,
  fPulsoA: 12,
  fEnvB: 58,
  fLixoB: 82,
  fAlarga: 125,
  fDestrava: 152,
  fDecolam: 188,
  fDegradeA: 244,
  fSai: 265,
  envVooW: 56,
  opAntes: 0.62,
  opMarcado: 1,
  opGenerico: 0.75,
  corMarca: KIN.gold,
  corGenerico: KIN.ink,
  corOlhar: KIN.cyan,
  shake: 3,
  shakeDegrade: 2.2,
};
