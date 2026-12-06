import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { depthBlur, depthScale } from "./fx3d";
import { Glifo } from "./glifosV2";
import { SANS } from "./kitB3";
import { Feixe, PORTA_EXT, Telinha } from "./portaDaVps";
import {
  CAM,
  CAMADAS,
  Orgao,
  PLACA,
  PlacaDeBotoes,
  Pilha,
  TdhDefs,
  offsetCamada,
  quadCamada,
} from "./telinhaDosHackers";

export const camadasAteOHardwareSchema = z.object({
  durF: z.number().default(462),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),

  fadeInF: z.number().default(0),
  fadeOutF: z.number().default(10),

  zonaX: z.number().default(1450),
  zonaY: z.number().default(0),
  zonaW: z.number().default(250),
  zonaH: z.number().default(650),

  pilhaCx: z.number().default(1592),
  pilhaCy: z.number().default(400),
  laminaW: z.number().default(PLACA.w),
  laminaH: z.number().default(PLACA.h),

  separaBase: z.number().default(68),
  separaAberto: z.number().default(98),

  focoZFrente: z.number().default(CAMADAS.gui.z),
  focoZFundo: z.number().default(CAMADAS.shell.z),

  telinhaW: z.number().default(92),
  telinhaH: z.number().default(52),

  furoR: z.number().default(34),

  telinhaEntraDx: z.number().default(-70),
  telinhaNasceEsc: z.number().default(0.55),

  orgaoTam: z.number().default(56),
  orgaoDx: z.number().default(36),
  orgaoDy: z.number().default(-12),

  destY: z.number().default(100),
  destDx: z.number().default(64),
  destTam: z.number().default(52),
  splitY: z.number().default(168),
  glifoDest1: z.string().default("laptop"),
  glifoDest2: z.string().default("onda"),
  glifoDest3: z.string().default("hub"),

  fPerfura: z.number().default(24),
  fShell: z.number().default(104),
  fSepara: z.number().default(163),
  fHardware: z.number().default(212),
  fTeclado: z.number().default(230),
  fSom: z.number().default(262),
  fJuntos: z.number().default(301),
  fInverte: z.number().default(340),
  fSobeF: z.number().default(56),
  fRamo1: z.number().default(407),
  fRamo2: z.number().default(421),
  fRamo3: z.number().default(443),

  fSaiCima: z.number().default(445),
  saiCimaDurF: z.number().default(8),

  rotuloShell: z.string().default("shell"),
  rotuloHardware: z.string().default("hardware"),

  rotuloPx: z.number().default(30),
  rotuloShellX: z.number().default(1512),
  rotuloShellY: z.number().default(439),
  rotuloHardwareX: z.number().default(1547),
  rotuloHardwareY: z.number().default(574),
  corRotulo: z.string().default(KIN.paper),

  rotuloHalo: z.number().default(4.6),

  corFeixe: z.string().default(KIN.cyan),
  corRamo: z.string().default(KIN.green),
  corCaco: z.string().default(KIN.gold),
  corTracoEscuro: z.string().default("#0E1116"),
});

export type CamadasAteOHardwareProps = z.infer<typeof camadasAteOHardwareSchema>;
export const camadasAteOHardwareDefaults: CamadasAteOHardwareProps =
  camadasAteOHardwareSchema.parse({});

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const pousa = (f: number, at: number, dur: number, easing = OUT) =>
  interpolate(f, [at - dur, at], [0, 1], { ...clamp, easing });

const naPoli = (pts: { x: number; y: number }[], u: number) => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q.x - pts[i]!.x, q.y - pts[i]!.y));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, u)) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]! || i === seg.length - 1) {
      const t = seg[i]! < 0.001 ? 0 : Math.min(1, d / seg[i]!);
      return {
        x: pts[i]!.x + (pts[i + 1]!.x - pts[i]!.x) * t,
        y: pts[i]!.y + (pts[i + 1]!.y - pts[i]!.y) * t,
      };
    }
    d -= seg[i]!;
  }
  return pts[pts.length - 1]!;
};

const poliAte = (pts: { x: number; y: number }[], u: number) => {
  const fim = naPoli(pts, u);
  const seg = pts.slice(1).map((q, i) => Math.hypot(q.x - pts[i]!.x, q.y - pts[i]!.y));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, u)) * total;
  const out = [`M${pts[0]!.x.toFixed(2)} ${pts[0]!.y.toFixed(2)}`];
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]!) break;
    out.push(`L${pts[i + 1]!.x.toFixed(2)} ${pts[i + 1]!.y.toFixed(2)}`);
    d -= seg[i]!;
  }
  out.push(`L${fim.x.toFixed(2)} ${fim.y.toFixed(2)}`);
  return out.join(" ");
};

const Fio: React.FC<{
  d: string;
  cor: string;
  sw?: number;
  op?: number;
  glow?: string;
  tracejado?: string;
}> = ({ d, cor, sw = 3, op = 1, glow, tracejado }) => (
  <g opacity={op}>
    <path
      d={d}
      fill="none"
      stroke={KIN.bg}
      strokeWidth={sw + 4.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeOpacity={0.94}
    />
    <path
      d={d}
      fill="none"
      stroke={cor}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      filter={glow}
      strokeDasharray={tracejado}
    />
  </g>
);

const Destino: React.FC<{
  x: number;
  y: number;
  nome: string;
  tam: number;
  corEscura: string;
  cor: string;
  aceso: number;
  escala: number;
  op: number;
  glow: string;
}> = ({ x, y, nome, tam, corEscura, cor, aceso, escala, op, glow }) => (
  <g opacity={op} transform={`translate(${x} ${y}) scale(${escala.toFixed(3)})`}>
    <Glifo nome={nome} cor={corEscura} tam={tam} peso={3.9} />
    {aceso > 0.01 && (
      <>
        <circle r={tam * 0.62} fill={cor} opacity={0.17 * aceso} />
        <Glifo nome={nome} cor={cor} tam={tam} peso={2} opacidade={aceso} filtro={glow} />
      </>
    )}
  </g>
);

export const MotionCamadasAteOHardware: React.FC<CamadasAteOHardwareProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "url(#cah-glow)";

  const fadeIn = p.fadeInF <= 0 ? 1 : interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const fade = Math.min(
    fadeIn,
    interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp),
  );
  if (fade <= 0.004) return null;

  const separa = interpolate(
    frame,
    [p.fSepara - 12, p.fSepara],
    [p.separaBase, p.separaAberto],
    { ...clamp, easing: SNAP },
  );
  const offGui = offsetCamada("gui", separa);
  const offHw = offsetCamada("hardware", separa);
  const guiCx = p.pilhaCx + offGui.x;
  const guiCy = p.pilhaCy + offGui.y;
  const hwCx = p.pilhaCx + offHw.x;
  const hwCy = p.pilhaCy + offHw.y;

  const morreCima = 1 - pousa(frame, p.fSaiCima + p.saiCimaDurF, p.saiCimaDurF, SUCK);
  const vidaGui = morreCima;

  const vidaShell = (frame >= p.fShell ? 1 : 0) * morreCima;

  const vidaHw =
    frame < p.fHardware ? 0 : 0.88 + 0.12 * pousa(frame, p.fJuntos, 8, OUT);
  const focoZ = interpolate(
    frame,
    [p.fShell, p.fShell + 14],
    [p.focoZFrente, p.focoZFundo],
    { ...clamp, easing: OUT },
  );
  const blurGui = depthBlur(CAMADAS.gui.z, focoZ, 0.006, 3);

  const uEnt = pousa(frame, p.impactFrame, 9, SNAP);
  const telX = guiCx + p.telinhaEntraDx * (1 - uEnt);
  const escEnt = p.telinhaNasceEsc + (1 - p.telinhaNasceEsc) * uEnt;
  const velEnt =
    uEnt - pousa(frame - 1, p.impactFrame, 9, SNAP);
  const mbTelinha = Math.min(9, Math.abs(velEnt * p.telinhaEntraDx) * 0.9);
  const impPouso = useImpact(frame, fps, p.impactFrame, { shake: 1.8, pulse: 0.06 });

  const atravessa = pousa(frame, p.fPerfura, 7, SNAP);
  const impFuro = useImpact(frame, fps, p.fPerfura, { shake: 4, pulse: 0.1 });

  const rFuroTela = p.furoR * atravessa * depthScale(CAMADAS.gui.z, CAM.D);

  const boca = { x: guiCx, y: guiCy + p.telinhaH / 2 };
  const junta = { x: hwCx, y: hwCy - 34 };

  const uShell = (p.pilhaCy - boca.y) / (junta.y - boca.y);
  const extTronco = Math.max(
    uShell * pousa(frame, p.fSepara, 10, OUT),
    frame >= p.fHardware - 10 ? uShell + (1 - uShell) * pousa(frame, p.fHardware, 10, OUT) : 0,
  );
  const pontaTronco = {
    x: boca.x + (junta.x - boca.x) * extTronco,
    y: boca.y + (junta.y - boca.y) * extTronco,
  };

  const orgaos = [
    { k: "teclado" as const, at: p.fTeclado, dx: -p.orgaoDx },
    { k: "som" as const, at: p.fSom, dx: p.orgaoDx },
  ].map((o) => {
    const alvo = { x: hwCx + o.dx, y: hwCy + p.orgaoDy };
    return {
      ...o,
      alvo,
      cabo: pousa(frame, o.at - 7, 4, OUT),
      viaja: pousa(frame, o.at, 7, SUCK),
      nasce: pousa(frame, o.at, 5, SNAP),
      pulso: Math.max(bump(frame, o.at, 12), bump(frame, p.fJuntos, 14)),
    };
  });

  const impJuntos = useImpact(frame, fps, p.fJuntos, { shake: 2.2, pulse: 0.06 });

  const rota = [junta, boca, { x: guiCx, y: p.splitY }];
  const sobe = interpolate(frame, [p.fInverte, p.fInverte + p.fSobeF], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const cabeca = naPoli(rota, sobe);
  const impInverte = useImpact(frame, fps, p.fInverte, { shake: 2.6, pulse: 0.07 });

  const split = { x: guiCx, y: p.splitY };
  const ramos = [
    { k: "r1", nome: p.glifoDest1, at: p.fRamo1, x: p.pilhaCx - p.destDx },
    { k: "r2", nome: p.glifoDest2, at: p.fRamo2, x: p.pilhaCx },
    { k: "r3", nome: p.glifoDest3, at: p.fRamo3, x: p.pilhaCx + p.destDx },
  ].map((r, i) => {
    const cresce = pousa(frame, r.at, 9 + i * 1, SUCK);
    const rico = bump(frame, r.at, r.k === "r3" ? 18 : 10);
    return {
      ...r,
      cresce,
      aceso: pousa(frame, r.at, 4, OUT),
      escala: 1 + (r.k === "r3" ? 0.16 : 0.09) * rico,
      alvo: { x: r.x, y: p.destY },
    };
  });

  const qGui = quadCamada(p.laminaW, p.laminaH, CAMADAS.gui.z, CAMADAS.gui.tilt);
  const qShell = quadCamada(p.laminaW, p.laminaH, CAMADAS.shell.z, CAMADAS.shell.tilt);
  const igniShell = bump(frame, p.fShell, 5);
  const igniHw = bump(frame, p.fHardware, 6);

  const shakeX = impPouso.shakeX + impFuro.shakeX + impJuntos.shakeX + impInverte.shakeX;
  const shakeY = impPouso.shakeY + impFuro.shakeY + impJuntos.shakeY + impInverte.shakeY;
  const flash = Math.max(impFuro.flash, impPouso.flash * 0.5);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs>
            <TdhDefs id="cah" std={3.2} />
            <clipPath id="cah-zona">
              <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
            </clipPath>
            <mask
              id="cah-furo"
              maskUnits="userSpaceOnUse"
              x={p.zonaX - 60}
              y={p.zonaY - 60}
              width={p.zonaW + 120}
              height={p.zonaH + 120}
            >
              <rect
                x={p.zonaX - 60}
                y={p.zonaY - 60}
                width={p.zonaW + 120}
                height={p.zonaH + 120}
                fill="#fff"
              />
              {rFuroTela > 0.6 && <circle cx={guiCx} cy={guiCy} r={rFuroTela} fill="#000" />}
            </mask>
            <clipPath id="cah-gui">
              <path d={qGui.path} transform={`translate(${guiCx} ${guiCy})`} />
            </clipPath>
            <radialGradient id="cah-flash">
              <stop offset="0%" stopColor={p.corCaco} stopOpacity="1" />
              <stop offset="55%" stopColor={p.corCaco} stopOpacity="0.35" />
              <stop offset="100%" stopColor={p.corCaco} stopOpacity="0" />
            </radialGradient>
            <filter id="cah-mb" x="-70%" y="-40%" width="240%" height="180%">
              <feGaussianBlur stdDeviation={`${mbTelinha.toFixed(2)} 0.6`} />
            </filter>
          </defs>

          <g clipPath="url(#cah-zona)">
            <g transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
              <Pilha
                cx={p.pilhaCx}
                cy={p.pilhaCy}
                w={p.laminaW}
                h={p.laminaH}
                uid="cah"
                camadas={{ gui: vidaGui, shell: vidaShell, hardware: vidaHw }}
                separa={separa}
                focoZ={focoZ}
                atravessa={atravessa}
                furoR={p.furoR}
                fillOp={1}
                brilho={bump(frame, p.fPerfura, 6) * 0.85}
                glow={G}
                dentro={{
                  hardware: (
                    <>
                      {orgaos.map((o) => (
                        <Orgao
                          key={o.k}
                          cx={o.dx}
                          cy={p.orgaoDy}
                          tipo={o.k}
                          tam={p.orgaoTam}
                          p={o.nasce}
                          pulso={o.pulso}
                          cor={CAMADAS.hardware.border}
                          glow={G}
                        />
                      ))}
                    </>
                  ),
                }}
              />

              {igniShell > 0.01 && (
                <path
                  d={qShell.path}
                  transform={`translate(${p.pilhaCx} ${p.pilhaCy})`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={CAMADAS.shell.sw + 2.2}
                  strokeLinejoin="round"
                  opacity={igniShell * 0.8}
                />
              )}
              {igniHw > 0.01 && (
                <path
                  d={quadCamada(p.laminaW, p.laminaH, CAMADAS.hardware.z, CAMADAS.hardware.tilt).path}
                  transform={`translate(${hwCx} ${hwCy})`}
                  fill="none"
                  stroke={CAMADAS.hardware.border}
                  strokeWidth={CAMADAS.hardware.sw + 2.4}
                  strokeLinejoin="round"
                  opacity={igniHw * 0.85}
                  filter={G}
                />
              )}

              <g mask="url(#cah-furo)" opacity={vidaGui} style={blurGui > 0.2 ? { filter: `blur(${blurGui.toFixed(2)}px)` } : undefined}>
                <PlacaDeBotoes
                  cx={guiCx}
                  cy={guiCy}
                  w={p.laminaW}
                  h={p.laminaH}
                  estado="laminaGui"
                  uid="cah-placa"
                  p={1}
                  botoes={14}
                  fillOp={0}
                  glow={G}
                />
              </g>

              {flash > 0.01 && (
                <g clipPath="url(#cah-gui)">
                  <circle
                    cx={guiCx}
                    cy={guiCy}
                    r={116}
                    fill="url(#cah-flash)"
                    opacity={flash}
                    style={{ mixBlendMode: "screen" }}
                  />
                </g>
              )}

              <g
                style={mbTelinha > 0.35 ? { filter: "url(#cah-mb)" } : undefined}
                opacity={frame < p.impactFrame - 9 ? 0 : Math.min(1, uEnt * 2.4)}
              >
                <g
                  transform={`translate(${telX} ${guiCy}) scale(${(escEnt * (1 + impPouso.pulse + impFuro.pulse)).toFixed(3)}) translate(${-telX} ${-guiCy})`}
                >
                  <Telinha
                    x={telX}
                    y={guiCy}
                    w={p.telinhaW}
                    h={p.telinhaH}
                    cursor={frame % 30 < 15 ? 1 : 0.15}
                    linhas={pousa(frame, p.fSepara, 40, OUT)}
                    pulsoBorda={Math.max(bump(frame, p.fPerfura, 10), bump(frame, p.fInverte, 14))}
                    nucleo={0}
                    fillOp={1}
                    p={1}
                    glow={G}
                  />
                </g>
              </g>

              {bump(frame, p.fPerfura, 16) > 0.01 &&
                Array.from({ length: 9 }, (_, i) => {
                  const a = (i / 9) * Math.PI * 2 + 0.5;
                  const t = Math.max(0, Math.min(1, (frame - p.fPerfura) / 16));
                  const d = rFuroTela + 6 + t * (34 + (i % 3) * 12);
                  const op = interpolate(t, [0, 0.15, 1], [0, 1, 0], clamp);
                  const s = 4 + (i % 2) * 1.6;
                  return (
                    <rect
                      key={i}
                      x={guiCx + Math.cos(a) * d - s / 2}
                      y={guiCy + Math.sin(a) * d * 0.72 - s / 2}
                      width={s}
                      height={s}
                      transform={`rotate(${(a * 57.3 + t * 210).toFixed(1)} ${(guiCx + Math.cos(a) * d).toFixed(1)} ${(guiCy + Math.sin(a) * d * 0.72).toFixed(1)})`}
                      fill={p.corCaco}
                      stroke={KIN.bg}
                      strokeWidth={1.6}
                      opacity={op}
                    />
                  );
                })}

              {extTronco > 0.01 && (
                <>
                  <path
                    d={`M${boca.x} ${boca.y} L${pontaTronco.x.toFixed(2)} ${pontaTronco.y.toFixed(2)}`}
                    fill="none"
                    stroke={KIN.bg}
                    strokeWidth={7.6}
                    strokeLinecap="round"
                    strokeOpacity={0.94}
                  />
                  <Feixe
                    x1={boca.x}
                    y1={boca.y}
                    x2={junta.x}
                    y2={junta.y}
                    p={extTronco}
                    rastro={bump(frame, p.fHardware, 12) * 0.8}
                    pulsos={[
                      ((frame - p.fSepara) / 46) % 1,
                      ((frame - p.fSepara) / 46 + 0.55) % 1,
                    ].filter(() => frame > p.fSepara && frame < p.fInverte)}
                    cor={p.corFeixe}
                    sw={3}
                    op={0.95}
                    glow={G}
                  />
                </>
              )}

              {orgaos.map((o) =>
                o.cabo <= 0.01 ? null : (
                  <g key={`c-${o.k}`}>
                    <Fio
                      d={`M${junta.x} ${junta.y} L${(junta.x + (o.alvo.x - junta.x) * o.cabo).toFixed(2)} ${(junta.y + (o.alvo.y - junta.y) * o.cabo).toFixed(2)}`}
                      cor={p.corFeixe}
                      sw={2.6}
                      op={0.9}
                      glow={G}
                    />
                    {o.viaja > 0.01 && o.viaja < 0.999 && (
                      <circle
                        cx={junta.x + (o.alvo.x - junta.x) * o.viaja}
                        cy={junta.y + (o.alvo.y - junta.y) * o.viaja}
                        r={PORTA_EXT.pulso.r}
                        fill={p.corFeixe}
                        filter={G}
                      />
                    )}
                  </g>
                ),
              )}

              {sobe > 0.004 && (
                <>
                  <Fio d={poliAte(rota, sobe)} cor={p.corFeixe} sw={3.4} op={0.98} glow={G} />
                  <circle
                    cx={cabeca.x}
                    cy={cabeca.y}
                    r={PORTA_EXT.pulso.r * 2.9}
                    fill={p.corFeixe}
                    opacity={0.18}
                  />
                  <circle
                    cx={cabeca.x}
                    cy={cabeca.y}
                    r={PORTA_EXT.pulso.r * 1.25}
                    fill={p.corFeixe}
                    filter={G}
                  />
                </>
              )}

              {ramos.map((r) =>
                r.cresce <= 0.004 ? null : (
                  <Fio
                    key={r.k}
                    d={`M${split.x} ${split.y} L${(split.x + (r.alvo.x - split.x) * r.cresce).toFixed(2)} ${(split.y + (r.alvo.y - split.y) * r.cresce).toFixed(2)}`}
                    cor={p.corRamo}
                    sw={3.2}
                    op={0.98}
                    glow={G}
                  />
                ),
              )}
              {ramos.map((r) =>
                r.cresce <= 0.06 ? null : (
                  <Destino
                    key={`d-${r.k}`}
                    x={r.alvo.x}
                    y={r.alvo.y}
                    nome={r.nome}
                    tam={p.destTam}
                    corEscura={p.corTracoEscuro}
                    cor={p.corRamo}
                    aceso={r.aceso}
                    escala={r.escala}
                    op={Math.min(1, r.cresce * 2.2)}
                    glow={G}
                  />
                ),
              )}

              {vidaShell > 0.01 && (
                <text
                  x={p.rotuloShellX}
                  y={p.rotuloShellY}
                  fill={p.corRotulo}
                  fontFamily={SANS}
                  fontWeight={600}
                  fontSize={p.rotuloPx}
                  stroke={KIN.bg}
                  strokeWidth={p.rotuloHalo}
                  paintOrder="stroke"
                  strokeLinejoin="round"
                  opacity={Math.min(1, pousa(frame, p.fShell + 5, 5, OUT)) * vidaShell}
                >
                  {p.rotuloShell}
                </text>
              )}
              {vidaHw > 0.01 && (
                <text
                  x={p.rotuloHardwareX}
                  y={p.rotuloHardwareY}
                  fill={p.corRotulo}
                  fontFamily={SANS}
                  fontWeight={600}
                  fontSize={p.rotuloPx}
                  stroke={KIN.bg}
                  strokeWidth={p.rotuloHalo}
                  paintOrder="stroke"
                  strokeLinejoin="round"
                  opacity={Math.min(1, pousa(frame, p.fHardware + 5, 5, OUT))}
                >
                  {p.rotuloHardware}
                </text>
              )}
            </g>
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
