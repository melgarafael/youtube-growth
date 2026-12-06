import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Laje, lajeGeo } from "./lajeVps";
import {
  CAMADAS,
  DECK,
  PLACA,
  PlacaDeBotoes,
  TdhDefs,
  bandasPlaca,
  proj,
} from "./telinhaDosHackers";

export const camadaDeBotoesSchema = z.object({
  durF: z.number().default(444),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),

  fadeOutF: z.number().default(0),

  zonaX: z.number().default(1450),
  zonaY: z.number().default(0),
  zonaW: z.number().default(250),
  zonaH: z.number().default(650),

  cx: z.number().default(1570),
  cy: z.number().default(290),
  laminaW: z.number().default(PLACA.w),
  laminaH: z.number().default(PLACA.h),

  entraDy: z.number().default(300),
  entraDurF: z.number().default(10),
  entraBlurMax: z.number().default(12),
  ricoAmp: z.number().default(6),

  pulsoF: z.number().default(46),

  celulaF1: z.number().default(66),
  celulaF2: z.number().default(74),
  celulaF3: z.number().default(85),
  celulaDurF: z.number().default(6),

  derivaAmp: z.number().default(6),
  derivaHz: z.number().default(0.13),
  varreF0: z.number().default(110),
  varreF1: z.number().default(190),

  rotuloF: z.number().default(196),
  rotulo: z.string().default(""),
  rotuloFonte: z.number().default(32),
  abaW: z.number().default(78),
  abaH: z.number().default(48),

  barraF1: z.number().default(223),
  barraF2: z.number().default(246),
  barraF3: z.number().default(264),
  barraDurF: z.number().default(10),
  barraFrac1: z.number().default(0.62),
  barraFrac2: z.number().default(0.38),
  barraFrac3: z.number().default(0.85),

  barraCede: z.number().default(0.06),

  barraCedeF: z.number().default(8),

  copiaF: z.number().default(335),
  copiaDurF: z.number().default(14),
  copiaDeckF: z.number().default(355),
  copiaDz: z.number().default(CAMADAS.shell.z - CAMADAS.gui.z),
  deckDx: z.number().default(DECK.dx),
  deckDy: z.number().default(DECK.dy),
  copiaOp: z.number().default(0.9),

  botoesF: z.number().default(417),
  botoesDurF: z.number().default(14),
  picoF: z.number().default(427),
  pressDurF: z.number().default(5),
  botaoIdx: z.number().default(7),
  fillOp0: z.number().default(0.9),
  fillOp1: z.number().default(1),
  shakePico: z.number().default(2),

  lajeCx: z.number().default(1568),
  lajeY: z.number().default(330),
  lajeW: z.number().default(150),
  lajeSw: z.number().default(3.2),
  lajeOp: z.number().default(0.95),

  dedoF: z.number().default(420),
  dedoRecuaF: z.number().default(431),
  dedoDurF: z.number().default(9),
  dedoLen: z.number().default(110),
  dedoW: z.number().default(26),
  dedoRecuaDx: z.number().default(22),
  dedoRecuaDy: z.number().default(78),

  dedoAng: z.number().default(-30),

  corLamina: z.string().default(KIN.cyan),
  corBarra: z.string().default(KIN.gold),
  corLaje: z.string().default(KIN.cyan),
});
export type CamadaDeBotoesProps = z.infer<typeof camadaDeBotoesSchema>;
export const camadaDeBotoesDefaults: CamadaDeBotoesProps = camadaDeBotoesSchema.parse({});

const pousa = (frame: number, at: number, dur: number, easing: (t: number) => number) =>
  interpolate(frame, [at - dur, at], [0, 1], { ...clamp, easing });

export const MotionCamadaDeBotoes: React.FC<CamadaDeBotoesProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "url(#cdb-glow)";

  const fade =
    p.fadeOutF <= 0
      ? 1
      : interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp);

  const impPousa = useImpact(frame, fps, p.impactFrame, { shake: 2.4, flashDur: 6, pulse: 0.1 });
  const impPulso = useImpact(frame, fps, p.pulsoF, { shake: 1.2, flashDur: 5, pulse: 0.12 });
  const impRotulo = useImpact(frame, fps, p.rotuloF, { shake: 1.2, flashDur: 5, pulse: 0.14 });
  const impPico = useImpact(frame, fps, p.picoF, { shake: p.shakePico, flashDur: 7, pulse: 0.09 });
  const shakeX = impPousa.shakeX + impPulso.shakeX + impRotulo.shakeX + impPico.shakeX;
  const shakeY = impPousa.shakeY + impPulso.shakeY + impRotulo.shakeY + impPico.shakeY;

  const desce = pousa(frame, p.impactFrame, p.entraDurF, SNAP);
  const tRico = frame - p.impactFrame;
  const rico =
    tRico >= 0 && tRico < 10 ? p.ricoAmp * Math.exp(-tRico / 2.6) * Math.sin(tRico * 1.35) : 0;
  const dyEntra = -p.entraDy * (1 - desce) + rico;
  const nasceu = frame >= p.impactFrame - p.entraDurF;
  const vDesce = Math.sin(Math.min(1, Math.max(0, desce)) * Math.PI);
  const blurEntra = p.entraBlurMax * vDesce;

  const picoP = pousa(frame, p.picoF, 10, OUT);
  const deriva = p.derivaAmp * Math.sin((frame / fps) * p.derivaHz * Math.PI * 2) * (1 - picoP);
  const dz = nasceu ? deriva : 0;
  const zFrente = CAMADAS.gui.z + dz;

  const botoes = interpolate(frame, [p.botoesF, p.botoesF + p.botoesDurF], [0, PLACA.n], clamp);
  const fillOp = interpolate(frame, [p.botoesF, p.picoF], [p.fillOp0, p.fillOp1], clamp);
  const botaoAceso = pousa(frame, p.picoF, 6, SNAP);
  const press = interpolate(
    frame,
    [p.picoF - p.pressDurF, p.picoF, p.picoF + p.pressDurF * 2],
    [0, 1, 0],
    clamp,
  );

  const lajeOp = p.lajeOp * (1 - picoP);

  const copiaP = pousa(frame, p.copiaF + p.copiaDurF, p.copiaDurF, OUT);
  const deck = pousa(frame, p.copiaDeckF, 14, SNAP);
  const copiaOp = p.copiaOp * copiaP * (1 - pousa(frame, p.botoesF + 16, 16, OUT));

  const bandas = bandasPlaca(p.laminaW, p.laminaH);
  const P = (u: number, v: number) => proj(u, v, zFrente, CAMADAS.gui.tilt);
  const qBox = (u: number, v: number, w: number, h: number) => {
    const a = P(u - w / 2, v - h / 2);
    const b = P(u + w / 2, v - h / 2);
    const c = P(u + w / 2, v + h / 2);
    const d = P(u - w / 2, v + h / 2);
    return `M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y} L${d.x} ${d.y} Z`;
  };
  const celulaAt = [p.celulaF1, p.celulaF2, p.celulaF3];
  const barraAt = [p.barraF1, p.barraF2, p.barraF3];
  const barraFrac = [p.barraFrac1, p.barraFrac2, p.barraFrac3];
  const cedeBarra = interpolate(
    frame,
    [p.botoesF, p.botoesF + p.barraCedeF],
    [1, p.barraCede],
    clamp,
  );

  const cantoD = P(-p.laminaW / 2, p.laminaH / 2);
  const abaX = p.cx + cantoD.x;
  const abaY = p.cy + cantoD.y;
  const rotuloP = pousa(frame, p.rotuloF, 3, SNAP);
  const temRotulo = p.rotulo.length > 0 && frame >= p.rotuloF - 3;

  const varreT = interpolate(frame, [p.varreF0, p.varreF1], [0, 1], clamp);
  const varreOn = frame > p.varreF0 && frame < p.varreF1;
  const varreX = interpolate(varreT, [0, 1], [-p.laminaW * 0.9, p.laminaW * 0.9]);

  const alvo = P(0, bandas[1]!.v);
  const dedoEntra = pousa(frame, p.picoF, p.dedoF > 0 ? p.picoF - p.dedoF : 7, OUT);
  const dedoSai = pousa(frame, p.dedoRecuaF + p.dedoDurF, p.dedoDurF, SUCK);
  const dedoT = dedoEntra - dedoSai;
  const dedoOp = interpolate(frame, [p.dedoF - 4, p.dedoF], [0, 1], clamp) * (1 - dedoSai);
  const pontaX = p.cx + alvo.x + p.dedoRecuaDx * (1 - dedoT);
  const pontaY = p.cy + alvo.y + p.dedoRecuaDy * (1 - dedoT);
  const dedoAng = p.dedoAng;

  const pctX = (x: number) => ((x - p.zonaX) / p.zonaW) * 100;
  const pctY = (y: number) => ((y - p.zonaY) / p.zonaH) * 100;
  const flashLamina = Math.max(impPousa.flash, impPico.flash, impPulso.flash * 0.6);

  const gLaje = lajeGeo(p.lajeCx, p.lajeY, p.lajeW);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <defs>
          <TdhDefs id="cdb" />
          <clipPath id="cdb-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <clipPath id="cdb-face" clipPathUnits="userSpaceOnUse">
            <path
              d={qBox(0, 0, p.laminaW, p.laminaH)}
              transform={`translate(${p.cx} ${p.cy})`}
            />
          </clipPath>
          <linearGradient id="cdb-varre" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={KIN.paper} stopOpacity="0" />
            <stop offset="50%" stopColor={KIN.paper} stopOpacity="0.18" />
            <stop offset="100%" stopColor={KIN.paper} stopOpacity="0" />
          </linearGradient>
        </defs>

        <g clipPath="url(#cdb-zona)" opacity={fade}>
          <g transform={`translate(${shakeX} ${shakeY})`}>
            {lajeOp > 0.01 && (
              <Laje
                g={gLaje}
                p={1}
                estado="fantasma"
                costura={0.55}
                corCostura={KIN.bg}
                cor={KIN.bg}
                sw={p.lajeSw + 3.4}
                op={lajeOp}
              />
            )}
            {lajeOp > 0.01 && (
              <Laje
                g={gLaje}
                p={1}
                estado="fantasma"
                costura={0.55}
                corCostura={p.corLaje}
                cor={p.corLaje}
                sw={p.lajeSw}
                op={lajeOp}
              />
            )}

            {copiaOp > 0.01 && (
              <PlacaDeBotoes
                cx={p.cx + p.deckDx * deck}
                cy={p.cy + p.deckDy * deck}
                w={p.laminaW}
                h={p.laminaH}
                estado="laminaGui"
                uid="cdb-copia"
                p={copiaP}
                botoes={0}
                dz={p.copiaDz * deck + dz}
                op={copiaOp}
                fillOp={0.92}
                glow={G}
              />
            )}

            {nasceu && (
              <g
                transform={`translate(0 ${dyEntra})`}
                style={blurEntra > 0.3 ? { filter: `blur(${blurEntra.toFixed(2)}px)` } : undefined}
              >
                <PlacaDeBotoes
                  cx={p.cx}
                  cy={p.cy}
                  w={p.laminaW}
                  h={p.laminaH}
                  estado="laminaGui"
                  uid="cdb-frente"
                  p={Math.min(1, desce * 1.25)}
                  botoes={botoes}
                  botaoAceso={botaoAceso}
                  botaoIdx={p.botaoIdx}
                  press={press}
                  dz={dz}
                  fillOp={fillOp}
                  brilho={Math.max(impPico.flash * 1.6, impPulso.flash * 0.9)}
                  glow={G}
                />

                <g transform={`translate(${p.cx} ${p.cy})`} opacity={cedeBarra}>
                  {bandas.map((b, i) => {
                    const abre = pousa(frame, celulaAt[i]!, p.celulaDurF, SNAP);
                    if (abre <= 0.02) return null;
                    const estica = pousa(frame, barraAt[i]!, p.barraDurF, SNAP);
                    const lado = b.h;
                    const larg = lado + (b.w * barraFrac[i]! - lado) * Math.min(1, estica);
                    const u = b.u - b.w / 2 + larg / 2;
                    const virou = Math.min(1, estica);
                    return (
                      <path
                        key={i}
                        d={qBox(u, b.v, larg, lado * (0.86 + 0.14 * abre))}
                        fill={p.corBarra}
                        fillOpacity={0.82 * virou}
                        stroke={virou > 0.02 ? p.corBarra : p.corLamina}
                        strokeWidth={2}
                        opacity={abre}
                        filter={virou > 0.5 ? G : undefined}
                      />
                    );
                  })}
                </g>

                {varreOn && (
                  <g clipPath="url(#cdb-face)">
                    <rect
                      x={p.cx + varreX - 26}
                      y={p.cy - p.laminaH}
                      width={52}
                      height={p.laminaH * 2}
                      fill="url(#cdb-varre)"
                      transform={`skewX(-14)`}
                      style={{ transformOrigin: `${p.cx + varreX}px ${p.cy}px` }}
                    />
                  </g>
                )}
              </g>
            )}

            {dedoOp > 0.01 && (
              <g opacity={dedoOp} transform={`rotate(${dedoAng} ${pontaX} ${pontaY})`}>
                <rect
                  x={pontaX - p.dedoW / 2}
                  y={pontaY}
                  width={p.dedoW}
                  height={p.dedoLen}
                  rx={p.dedoW / 2}
                  fill="#0B0D12"
                  fillOpacity={0.96}
                  stroke={p.corLamina}
                  strokeWidth={2}
                />
                <rect
                  x={pontaX - p.dedoW / 2 + 5}
                  y={pontaY + 14}
                  width={p.dedoW - 10}
                  height={p.dedoLen * 0.36}
                  rx={(p.dedoW - 10) / 2}
                  fill={p.corLamina}
                  opacity={0.16}
                />
                <path
                  d={`M${pontaX - p.dedoW / 2 + 4} ${pontaY + 13} A ${p.dedoW / 2 - 4} ${p.dedoW / 2 - 4} 0 0 1 ${pontaX + p.dedoW / 2 - 4} ${pontaY + 13}`}
                  fill="none"
                  stroke={p.corLamina}
                  strokeWidth={2.2}
                  opacity={0.85}
                />
              </g>
            )}

            {temRotulo && (
              <g opacity={rotuloP} transform={`translate(0 ${dyEntra * (1 - rotuloP)})`}>
                <rect
                  x={abaX}
                  y={abaY - 2}
                  width={p.abaW}
                  height={p.abaH}
                  rx={5}
                  fill="#0B0D12"
                  fillOpacity={0.96}
                  stroke={p.corLamina}
                  strokeWidth={2}
                  filter={G}
                />
                <text
                  x={abaX + p.abaW / 2}
                  y={abaY - 2 + p.abaH / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={p.corLamina}
                  style={{
                    fontFamily: "Inter, system-ui, sans-serif",
                    fontWeight: 800,
                    fontSize: p.rotuloFonte * (1 + impRotulo.pulse),
                    letterSpacing: 1,
                  }}
                >
                  {p.rotulo}
                </text>
              </g>
            )}
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: p.zonaX,
          top: p.zonaY,
          width: p.zonaW,
          height: p.zonaH,
          pointerEvents: "none",
          mixBlendMode: "screen",
          opacity: fade,
          background:
            `radial-gradient(60% 22% at ${pctX(p.cx)}% ${pctY(p.cy)}%, rgba(77,208,225,${flashLamina}), transparent 70%), ` +
            `radial-gradient(34% 10% at ${pctX(abaX + p.abaW / 2)}% ${pctY(abaY + p.abaH / 2)}%, rgba(77,208,225,${impRotulo.flash}), transparent 72%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: p.zonaX,
          top: p.zonaY,
          width: p.zonaW,
          height: p.zonaH,
          overflow: "hidden",
          pointerEvents: "none",
          opacity: fade,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: p.cx + alvo.x - p.zonaX,
            top: p.cy + alvo.y - p.zonaY,
            width: 0,
            height: 0,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.picoF}
            colors={[p.corBarra, p.corLamina]}
            count={9}
            spread={40}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
