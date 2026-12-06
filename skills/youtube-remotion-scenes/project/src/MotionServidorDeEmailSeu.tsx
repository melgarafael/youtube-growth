import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  Arame,
  arcoLeque,
  CORREIO,
  Envelope,
  LEQUE_BICO,
  LEQUE_N,
  leque_D,
  palcoXY,
  Recinto,
  Rele,
} from "./correioDoSistema";

const PF = palcoXY("full");

export const servidorDeEmailSeuSchema = z.object({
  durF: z.number().int().default(117),

  transparent: z.boolean().default(false),

  cortaSeco: z.boolean().default(true),

  palcoX: z.number().default(PF.x),
  palcoY: z.number().default(PF.y),
  palcoEsc: z.number().default(PF.escala),

  pRecintoInicial: z.number().default(0.45),
  opRecintoInicial: z.number().default(0.7),
  recintoF: z.number().int().default(10),
  swBase: z.number().default(3),

  swPico: z.number().default(6.5),

  swAssenta: z.number().default(4.8),
  fEngrossa: z.number().int().default(41),
  relaxaF: z.number().int().default(21),
  respiroVel: z.number().default(0.14),

  fMontagem: z.number().int().default(12),
  montagemF: z.number().int().default(22),
  fTambor: z.number().int().default(28),
  velTamborLenta: z.number().default(0.006),
  velTamborRapida: z.number().default(0.03),
  fTamborRapido: z.number().int().default(69),
  tamborRampaF: z.number().int().default(10),
  blurPasF: z.number().int().default(12),

  fCunha: z.array(z.number()).default([37, 52, 61]),
  cunhaF: z.number().int().default(6),
  envelopeW: z.number().default(66),

  brilhoDecaiF: z.number().int().default(12),

  impactFrame: z.number().int().default(47),
  fLacre: z.number().int().default(41),
  shake: z.number().default(3),
  pulse: z.number().default(0.14),
  flashDur: z.number().int().default(8),
  ricochetN: z.number().int().default(16),
  ricochetSpread: z.number().default(130),

  fFila: z.array(z.number()).default([70, 73, 76]),
  filaF: z.number().int().default(26),
  blurFilaPx: z.number().default(7),

  fLeque: z.number().int().default(98),
  lequeF: z.number().int().default(18),
  lequeStagger: z.number().default(0.055),
  lequeEnvW: z.number().default(54),
  lequeBlurPx: z.number().default(5.5),
  swRastro: z.number().default(2.4),
  opRastro: z.number().default(0.3),

  fColapso: z.number().int().default(105),
  colapsoF: z.number().int().default(9),

  corCorpo: z.string().default(KIN.gold),
  corFlash: z.string().default(KIN.gold),

  corFaisca: z.string().default(KIN.paper),
  corFundo: z.string().default(KIN.bg),
});

export const servidorDeEmailSeuDefaults = servidorDeEmailSeuSchema.parse({});

type Props = z.infer<typeof servidorDeEmailSeuSchema>;

const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const TRAY = CORREIO.rele.bandejas.map((b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 }));

export const MotionServidorDeEmailSeu: React.FC<Props> = ({
  transparent,
  palcoX,
  palcoY,
  palcoEsc,
  pRecintoInicial,
  opRecintoInicial,
  recintoF,
  swBase,
  swPico,
  swAssenta,
  fEngrossa,
  relaxaF,
  respiroVel,
  fMontagem,
  montagemF,
  fTambor,
  velTamborLenta,
  velTamborRapida,
  fTamborRapido,
  tamborRampaF,
  blurPasF,
  fCunha,
  cunhaF,
  envelopeW,
  brilhoDecaiF,
  impactFrame,
  fLacre,
  shake,
  pulse,
  flashDur,
  ricochetN,
  ricochetSpread,
  fFila,
  filaF,
  blurFilaPx,
  fLeque,
  lequeF,
  lequeStagger,
  lequeEnvW,
  lequeBlurPx,
  swRastro,
  opRastro,
  fColapso,
  colapsoF,
  corCorpo,
  corFlash,
  corFaisca,
  corFundo,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(f, fps, impactFrame, { shake, pulse, flashDur });

  const pRecinto = ip(f, [0, recintoF], [pRecintoInicial, 1], OUT);
  const opRecinto = ip(f, [0, Math.round(recintoF * 0.6)], [opRecintoInicial, 1], OUT);

  const engrossa = ip(f, [fEngrossa, impactFrame], [0, 1], SUCK);
  const relaxa = ip(f, [impactFrame + 3, impactFrame + 3 + relaxaF], [0, 1], OUT);
  const sw = swBase + (swPico - swBase) * engrossa - (swPico - swAssenta) * relaxa;
  const colapso = ip(f, [fColapso, fColapso + colapsoF], [0, 1], SUCK);

  const extingue = 1 - ip(f, [fColapso + 5, fColapso + colapsoF], [0, 1]);

  const montagem = ip(f, [fMontagem, fMontagem + montagemF], [0, 1], OUT);
  const lacre = ip(f, [fLacre, impactFrame], [0, 1], SUCK);
  const blurPas = ip(f, [fTamborRapido, fTamborRapido + blurPasF], [0, 1], OUT);

  const velTambor = (fr: number) =>
    interpolate(
      fr,
      [fTambor, fTambor + 8, fTamborRapido, fTamborRapido + tamborRampaF],
      [0, velTamborLenta, velTamborLenta, velTamborRapida],
      clamp,
    );
  let tambor = 0;
  for (let i = 0; i <= f; i++) tambor += velTambor(i);

  const envelopes = TRAY.map((t, i) => {
    const nasceEm = fCunha[i] ?? 37;
    const nasce = ip(f, [nasceEm, nasceEm + cunhaF], [0, 1], SNAP);
    const brilho =
      ip(f, [nasceEm - 2, nasceEm + cunhaF - 2], [0, 1]) *
      (1 - ip(f, [nasceEm + cunhaF + 6, nasceEm + cunhaF + 6 + brilhoDecaiF], [0, 0.62]));
    const saiEm = fFila[i] ?? 70;
    const q = ip(f, [saiEm, saiEm + filaF], [0, 1], SUCK);
    const x = t.x + (LEQUE_BICO.x - t.x) * q;
    const y = t.y + (LEQUE_BICO.y - t.y) * q;
    const angAlvo = (Math.atan2(LEQUE_BICO.y - t.y, LEQUE_BICO.x - t.x) * 180) / Math.PI;
    return {
      brilho: c01(brilho),
      x,
      y,

      ang: angAlvo * 0.6 * Math.min(1, q * 3),

      blur: q > 0.06 && q < 0.99 ? blurFilaPx * q * q : 0,
      escala: (0.45 + 0.55 * c01(nasce)) * (1 - 0.5 * q),
      op: c01(nasce) * (1 - ip(f, [saiEm + filaF * 0.82, saiEm + filaF], [0, 1])),
    };
  });

  const leque = ip(f, [fLeque, fLeque + lequeF], [0, 1], OUT);

  const opRastro2 = opRastro * (1 - ip(f, [fColapso, fColapso + 5], [0, 1]));

  const opVoo = 1 - ip(f, [fColapso + 3, fColapso + 8], [0, 1]);

  const lacreQ = {
    x: palcoX + CORREIO.rele.lacre.x * palcoEsc,
    y: palcoY + CORREIO.rele.lacre.y * palcoEsc,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : corFundo }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(44% 46% at 30% 47%, ${corCorpo}16, transparent 72%)`,
          opacity: 1 - colapso,
        }}
      />

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g transform={`translate(${palcoX} ${palcoY}) scale(${palcoEsc})`}>
            <Recinto
              p={pRecinto}
              sw={sw}
              op={opRecinto * extingue}
              colapso={colapso}
              respiro={Math.sin(f * respiroVel)}
              cor={corCorpo}
            />

            <g
              transform={
                `translate(${CORREIO.rele.x + CORREIO.rele.w / 2} ${CORREIO.rele.y + CORREIO.rele.h / 2}) ` +
                `scale(${1 + imp.pulse * 0.35}) ` +
                `translate(${-(CORREIO.rele.x + CORREIO.rele.w / 2)} ${-(CORREIO.rele.y + CORREIO.rele.h / 2)})`
              }
            >
              <Rele
                montagem={montagem}
                bandejas={[
                  envelopes[0]?.brilho ?? 0,
                  envelopes[1]?.brilho ?? 0,
                  envelopes[2]?.brilho ?? 0,
                ]}
                tambor={tambor}
                blurPas={blurPas}
                lacre={lacre}
                encolhe={colapso}
                op={extingue}
                cor={corCorpo}
              />

              {envelopes.map((e, i) =>
                e.op <= 0.02 ? null : (
                  <Envelope
                    key={i}
                    glowId={`srv-t${i}`}
                    x={e.x}
                    y={e.y}
                    w={envelopeW}
                    ang={e.ang}
                    vista="perfil"
                    lacre={e.op}
                    blur={e.blur}
                    op={e.op}
                    escala={e.escala}
                    cor={corCorpo}
                  />
                ),
              )}
            </g>

            {leque > 0.01
              ? Array.from({ length: LEQUE_N }, (_, i) => {
                  const t = Math.max(0, leque - i * lequeStagger) / (1 - (LEQUE_N - 1) * lequeStagger);
                  if (t <= 0.01) return null;
                  const k = Math.min(1, t);
                  const q = arcoLeque(i, k);
                  const opEnv = (1 - Math.max(0, (k - 0.86) / 0.14)) * opVoo;
                  return (
                    <g key={i}>
                      {opRastro2 > 0.005 ? (
                        <Arame d={leque_D(i)} cor={corCorpo} sw={swRastro} op={opRastro2} p={k} />
                      ) : null}
                      {opEnv > 0.02 ? (
                        <Envelope
                          glowId={`srv-l${i}`}
                          x={q.x}
                          y={q.y}
                          w={lequeEnvW}
                          ang={q.ang}
                          vista="perfil"
                          lacre={0.85}
                          blur={lequeBlurPx}
                          op={opEnv}
                          cor={corCorpo}
                        />
                      ) : null}
                    </g>
                  );
                })
              : null}
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: lacreQ.x, top: lacreQ.y, width: 0, height: 0 }}>
        <Ricochet
          frame={f}
          fps={fps}
          impactFrame={impactFrame}
          colors={[corFaisca, corCorpo]}
          count={ricochetN}
          spread={ricochetSpread}
        />
      </div>

      <Flash
        opacity={imp.flash}
        color={corFlash}
        at={`${((lacreQ.x / 1920) * 100).toFixed(1)}% ${((lacreQ.y / 1080) * 100).toFixed(1)}%`}
      />
    </AbsoluteFill>
  );
};
