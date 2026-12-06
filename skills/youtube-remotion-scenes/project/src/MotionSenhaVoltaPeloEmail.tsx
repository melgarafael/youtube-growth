import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  ANEL_D, Arame, BorraoDefs, CaixaDeCorreio, Chave, CORREIO, Envelope, morfe,
  palcoTransform, pontoNoAnel, Porta, Recinto, SCRIM_OP, ScrimCorreio, ZONA,
} from "./correioDoSistema";

export const senhaVoltaPeloEmailSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  fPulso: z.number(),
  fRecusa: z.number(),
  fEnvelope: z.number(),
  fParte: z.number(),
  fPousa: z.number(),
  fChave: z.number(),
  fVolta: z.number(),
  fGira: z.number(),
  fVerde: z.number(),
  fSai: z.number(),

  envW: z.number(),
  chaveTam: z.number(),

  insercao: z.number(),

  corSistema: z.string(),
  corPulso: z.string(),
  corTrajeto: z.string(),
  corResolvido: z.string(),

  shake: z.number(),
});
type Props = z.infer<typeof senhaVoltaPeloEmailSchema>;

const ip = (f: number, a: number, b: number, x: number, y: number, e?: (t: number) => number) =>
  interpolate(f, [a, b], [x, y], { ...clamp, easing: e });

const INOUT = Easing.inOut(Easing.cubic);

const Clarao: React.FC<{
  x: number; y: number; r: number; cor: string; op: number; id: string;
}> = ({ x, y, r, cor, op, id }) =>
  op <= 0.004 ? null : (
    <g style={{ mixBlendMode: "screen" }} opacity={op}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={cor} stopOpacity={0.95} />
          <stop offset="40%" stopColor={cor} stopOpacity={0.3} />
          <stop offset="100%" stopColor={cor} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  );

const Pulso: React.FC<{
  x: number; y: number; ang: number; op: number; blur: number; escala: number; cor: string;
}> = ({ x, y, ang, op, blur, escala, cor }) => (
  <g opacity={op} transform={`translate(${x} ${y}) rotate(${ang}) scale(${escala})`}>
    {blur > 0.15 ? <defs><BorraoDefs id="mb-b604-pulso" std={blur} /></defs> : null}
    <g filter={blur > 0.15 ? "url(#mb-b604-pulso)" : undefined}>
      <line
        x1={-38} y1={0} x2={-6} y2={0}
        stroke={cor} strokeOpacity={0.4} strokeWidth={7} strokeLinecap="round"
      />
      <circle r={18} fill={cor} fillOpacity={0.16} />
      <circle r={8.5} fill={cor} />
    </g>
  </g>
);

export const MotionSenhaVoltaPeloEmail: React.FC<Props> = ({
  impactFrame, durF, transparent, zonaX, zonaY, zonaW, zonaH,
  fPulso, fRecusa, fEnvelope, fParte, fPousa, fChave, fVolta, fGira, fVerde, fSai,
  envW, chaveTam, insercao, corSistema, corPulso, corTrajeto, corResolvido, shake,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse: 0.16, flashDur: 9 });

  const fade = ip(frame, 0, 4, 0, 1) * (1 - ip(frame, fSai, durF, 0, 1));

  const pRecinto = ip(frame, 0, 8, 0, 1, OUT);
  const pPorta = ip(frame, 2, 11, 0, 1, OUT);
  const pCaixa = ip(frame, 5, 15, 0, 1, OUT);

  const fRico = fEnvelope + 7;
  const tEm = (f: number): number => {
    if (f <= fRecusa) return ip(f, fPulso, fRecusa, 0.32, 0, SUCK);
    if (f <= fRico) return ip(f, fRecusa, fRico, 0, 0.15, OUT);
    if (f <= fParte) return 0.15;
    if (f <= fPousa) return ip(f, fParte, fPousa, 0.15, 0.5, INOUT);
    if (f <= fVolta) return 0.5;
    return ip(f, fVolta, impactFrame, 0.5, 0, SUCK);
  };
  const t = tEm(frame);
  const pt = pontoNoAnel(t);
  const ptAnt = pontoNoAnel(tEm(frame - 1));

  const vel = Math.hypot(pt.x - ptAnt.x, pt.y - ptAnt.y);
  const emVoo = frame > fPulso && frame < impactFrame;
  const blur = emVoo ? Math.min(11, vel * 0.5) : 0;

  const m1 = morfe(ip(frame, fEnvelope - 5, fEnvelope + 7, 0, 1));
  const m2 = morfe(ip(frame, fChave - 5, fChave + 7, 0, 1));

  const pAnel = frame < fPousa
    ? ip(frame, fParte, fPousa, 0, 0.52)
    : ip(frame, fPousa, fPousa + 23, 0.52, 1, OUT);

  const recusa = frame >= fRecusa && frame < fRecusa + 9
    ? Math.sin((frame - fRecusa) * 2.6) * 2 * (1 - (frame - fRecusa) / 9)
    : 0;
  const claraoRec = ip(frame, fRecusa - 1, fRecusa, 0, 0.9) * (1 - ip(frame, fRecusa, fRecusa + 7, 0, 1));

  const abre = ip(frame, fPousa - 7, fPousa, 0, 1, OUT);
  const aceso = ip(frame, fPousa, fPousa + 9, 0, 1) * (1 - ip(frame, fChave - 2, fChave + 8, 0, 1));

  const opCaixa = 1 - ip(frame, fChave - 2, fChave + 8, 0, 0.58);

  const assenta = ip(frame, fPousa, fPousa + 6, 0, 1, OUT);
  const angEnv = pt.ang * (1 - assenta);
  const abertura = ip(frame, fChave - 8, fChave, 0, 1, OUT);
  const lacre = 1 - ip(frame, fChave - 7, fChave - 1, 0, 1);

  const F = CORREIO.fechadura;

  const alinha = ip(frame, impactFrame - 3, impactFrame, 0, 1, OUT);
  const angChave = (pt.ang + 180) * (1 - alinha) + 180 * alinha;

  const assentoX = F.x + F.r - insercao + chaveTam / 2;
  const chaveX = pt.x * (1 - alinha) + assentoX * alinha;

  const giro = ip(frame, fGira, fVerde, 0, 0.5, SNAP);
  const dentes = ip(frame, fGira, fVerde, 0, 1, SNAP);
  const opChave = m2.opEntra * (1 - ip(frame, fGira, fGira + 7, 0, 1));

  const verde = frame >= fVerde;
  const haloVerde = ip(frame, fVerde, fVerde + 3, 0, 0.62) * (1 - ip(frame, fVerde + 3, fVerde + 13, 0, 1));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimCorreio op={SCRIM_OP * fade} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="clip-b604">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
        </defs>
        <g clipPath="url(#clip-b604)" opacity={fade}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <g transform={`translate(${zonaX - ZONA.x} ${zonaY - ZONA.y})`}>
              <g transform={palcoTransform("partial")}>
                <Recinto p={pRecinto} sw={3} respiro={Math.sin(frame * 0.11)} cor={corSistema} />
                <Porta
                  glowId="b604-porta"
                  p={pPorta}
                  cor={corSistema}
                  fechadura={verde ? "verde" : "escura"}
                  tremor={recusa}
                  giro={giro}
                  dentes={dentes}
                  pulso={imp.pulse / 0.16}
                />
                <CaixaDeCorreio p={pCaixa} abre={abre} aceso={aceso} op={opCaixa} cor={corSistema} />

                <Arame d={ANEL_D} cor={corTrajeto} sw={2} op={0.45} p={pAnel} />

                {m1.opSai > 0.02 && frame >= fPulso ? (
                  <Pulso
                    x={pt.x} y={pt.y} ang={pt.ang + 180}
                    op={m1.opSai * ip(frame, fPulso, fPulso + 3, 0, 1)}
                    blur={blur} escala={m1.escala} cor={corPulso}
                  />
                ) : null}

                {m1.opEntra > 0.02 && m2.opSai > 0.02 ? (
                  <Envelope
                    glowId="b604-env"
                    x={pt.x} y={pt.y} w={envW} ang={angEnv} vista="perfil"
                    abertura={abertura} lacre={lacre} blur={blur}
                    op={m1.opEntra * m2.opSai} escala={m1.escala * m2.escala} cor={corSistema}
                  />
                ) : null}

                {opChave > 0.02 ? (
                  <g transform={frame >= impactFrame ? `rotate(${giro * 360} ${F.x} ${F.y})` : undefined}>
                    <Chave
                      glowId="b604-chave"
                      x={chaveX} y={pt.y}
                      tam={chaveTam * m2.escala} ang={angChave} solda={1} blur={blur}
                      op={opChave} brilho={imp.pulse / 0.16} cor={corSistema}
                    />
                  </g>
                ) : null}

                <Clarao id="cl-b604-rec" x={F.x} y={F.y} r={78} cor={corPulso} op={claraoRec} />
                <Clarao
                  id="cl-b604-imp" x={F.x} y={F.y} r={168} cor={corSistema}
                  op={ip(frame, impactFrame - 1, impactFrame, 0, 0.95)
                    * (1 - ip(frame, impactFrame, impactFrame + 8, 0, 1))}
                />
                <Clarao id="cl-b604-ok" x={F.x} y={F.y} r={104} cor={corResolvido} op={haloVerde} />
              </g>
            </g>
          </g>
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: zonaX + CORREIO.fechadura.x,
          top: zonaY + CORREIO.fechadura.y,
          width: 0, height: 0, opacity: fade,
        }}
      >
        <Ricochet
          frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[corSistema, corResolvido]} count={12} spread={96}
        />
      </div>
    </AbsoluteFill>
  );
};

export const senhaVoltaPeloEmailDefaults: Props = {
  impactFrame: 75,
  durF: 126,
  transparent: true,
  zonaX: 40,
  zonaY: 90,
  zonaW: 560,
  zonaH: 470,
  fPulso: 3,
  fRecusa: 12,
  fEnvelope: 24,
  fParte: 36,
  fPousa: 47,
  fChave: 58,
  fVolta: 66,
  fGira: 93,
  fVerde: 107,
  fSai: 119,
  envW: 64,
  chaveTam: 84,
  insercao: 8,
  corSistema: KIN.gold,
  corPulso: KIN.red,
  corTrajeto: KIN.cyan,
  corResolvido: KIN.green,
  shake: 3,
};
