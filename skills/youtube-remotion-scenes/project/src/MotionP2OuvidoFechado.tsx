import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const BOX = { w: 340, h: 240 };
const CORPO = { x: 216, y: 44, w: 104, h: 158, r: 16 };
const ENTRADA = { w: 30, h: 24, r: 6 };
const ENTRADA_X = 201;
const I_ESCUTA = 1;
const cyEnt = (i: number) => CORPO.y + (CORPO.h * (i + 0.5)) / 4;
const FIO = { x0: 26, y0: 124, x1: 193 };
const BOLHA = { w: 64, h: 42, r: 12, glifo: 30 };
const X_NASCE = 48;
const X_BATE = 161;
const X_DENTRO = CORPO.x + CORPO.w / 2;
const FERR = { w: 46, h: 22 };
const CHAO = 214;

export const p2OuvidoFechadoSchema = z.object({
  durF: z.number().int().default(75),
  transparent: z.boolean().default(true),
  impactFrame: z.number().int().default(43),

  estado: z.enum(["fecha", "abre"]).default("fecha"),

  chapaX: z.number().default(1560),
  chapaY: z.number().default(240),
  chapaW: z.number().default(340),
  chapaH: z.number().default(240),
  chapaR: z.number().default(14),

  chapaOp: z.number().default(0.96),
  aberturaF: z.number().int().default(8),
  fFecha: z.number().int().default(62),
  fechaF: z.number().int().default(12),

  fAcendem: z.number().int().default(12),

  fFerrolho: z.number().int().default(12),

  batidas: z.array(z.number()).default([24, 33, 40]),

  recuos: z.array(z.number()).default([30, 18, 9]),

  fViaja: z.number().int().default(4),
  fChega: z.number().int().default(24),

  fAtravessa: z.number().int().default(63),

  fAcendeEscuta: z.number().int().default(76),

  fPulsoCorpo: z.number().int().default(84),

  shake: z.number().default(3.6),
  pulse: z.number().default(0.1),
  flashDurF: z.number().int().default(7),
  flashOp: z.number().default(0.85),
  ricochetN: z.number().int().default(12),
  ricochetSpread: z.number().default(70),

  sw: z.number().default(3.5),
  corOnda: z.string().default(KIN.cyan),
  corCorpo: z.string().default(KIN.gold),
  corAberta: z.string().default(KIN.green),
  corLacre: z.string().default(KIN.red),
});

export const p2OuvidoFechadoDefaults = p2OuvidoFechadoSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

export const MotionP2OuvidoFechado: React.FC<z.infer<typeof p2OuvidoFechadoSchema>> = ({
  durF, transparent, impactFrame, estado,
  chapaX, chapaY, chapaW, chapaH, chapaR, chapaOp, aberturaF, fFecha, fechaF,
  fAcendem, fFerrolho, batidas, recuos, fViaja, fChega,
  fAtravessa, fAcendeEscuta, fPulsoCorpo,
  shake, pulse, flashDurF, flashOp, ricochetN, ricochetSpread,
  sw, corOnda, corCorpo, corAberta, corLacre,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });
  const abrindoPorta = estado === "abre";
  const yEsc = cyEnt(I_ESCUTA);

  const s = Math.min(chapaW / BOX.w, chapaH / BOX.h);
  const tx = chapaX + (chapaW - BOX.w * s) / 2;
  const ty = chapaY + (chapaH - BOX.h * s) / 2;
  const paraQuadro = (lx: number, ly: number) => ({ x: tx + lx * s, y: ty + ly * s });

  const foco = paraQuadro(abrindoPorta ? X_DENTRO : X_BATE, yEsc);
  const abre = c01(ip(frame, [0, aberturaF], [0, 1], OUT));
  const fecha = c01(ip(frame, [fFecha, Math.min(fFecha + fechaF, durF - 1)], [1, 0], OUT));
  const k = frame < fFecha ? abre : fecha;

  const saida = frame < fFecha ? 1 : c01(ip(frame, [durF - 5, durF - 1], [1, 0]));
  const clipW = chapaW * k;
  const clipH = chapaH * k;
  const clipX = foco.x - (foco.x - chapaX) * k;
  const clipY = foco.y - (foco.y - chapaY) * k;

  const nBatidas = Math.min(batidas.length, recuos.length);
  const recuo = Array.from({ length: nBatidas }).reduce<number>(
    (acc, _, i) => acc + ip(frame, [batidas[i], batidas[i] + 3, batidas[i] + 9], [0, recuos[i], 0], OUT),
    0,
  );

  const achata = Array.from({ length: nBatidas }).reduce<number>(
    (acc, _, i) => acc + ip(frame, [batidas[i] - 1, batidas[i] + 2, batidas[i] + 7], [0, 1, 0]),
    0,
  );

  const amp = abrindoPorta
    ? 1
    : Array.from({ length: nBatidas }).reduce<number>(
        (acc, _, i) => acc * (frame >= batidas[i] ? 0.7 : 1),
        1,
      );

  const atravessa = abrindoPorta ? c01(ip(frame, [fAtravessa, fAcendeEscuta - 2], [0, 1], OUT)) : 0;
  const chegada = abrindoPorta
    ? X_BATE
    : ip(frame, [fViaja, fChega], [X_NASCE, X_BATE], SUCK);
  const ondaX = chegada - recuo + (X_DENTRO - X_BATE) * atravessa;

  const morte = abrindoPorta ? 0 : c01(ip(frame, [impactFrame, impactFrame + 15], [0, 1]));
  const ondaY = yEsc + (CHAO - yEsc) * morte * morte;
  const ondaEsc =
    (abrindoPorta
      ? 1
      : c01(ip(frame, [0, 5], [0.5, 1], OUT))) *
    (0.55 + 0.45 * amp) *
    (1 - 0.32 * atravessa) *
    (1 - 0.35 * morte);
  const ondaOp =
    c01(ip(frame, [0, 4], [0, 1])) *
    (abrindoPorta
      ? c01(ip(frame, [fAcendeEscuta + 1, fAcendeEscuta + 6], [1, 0]))
      : c01(ip(frame, [impactFrame + 8, impactFrame + 20], [1, 0])));
  const ondaSx = (1 + 0.34 * achata) * (1 + 0.5 * atravessa * (1 - atravessa));
  const ondaSy = 1 - 0.38 * achata;
  const blurOnda = abrindoPorta
    ? ip(frame, [fAtravessa, fAtravessa + 5, fAcendeEscuta], [0, 3, 0])
    : ip(frame, [fViaja, fChega - 6, fChega], [0, 4, 0]);

  const ferrProg = spring({
    frame: frame - fFerrolho,
    fps,
    config: { damping: 11, mass: 0.6, stiffness: 190 },
  });
  const ferrY = abrindoPorta ? yEsc : interpolate(ferrProg, [0, 1], [yEsc - 62, yEsc]);
  const ferrOp = abrindoPorta
    ? c01(ip(frame, [0, 4], [0, 1])) * c01(ip(frame, [impactFrame + 14, impactFrame + 24], [1, 0]))
    : c01(ip(frame, [fFerrolho, fFerrolho + 4], [0, 1]));

  const pisca =
    ip(frame, [impactFrame - 2, impactFrame, impactFrame + 4, impactFrame + 10], [0, 1, 0.35, 0]) +
    (abrindoPorta ? ip(frame, [fFerrolho - 2, fFerrolho + 1, fFerrolho + 8], [0, 0.9, 0.3]) : 0);
  const solta = abrindoPorta ? c01(ip(frame, [impactFrame, impactFrame + 9], [0, 1], OUT)) : 0;
  const ferrGira = solta * 78;
  const ferrSobe = solta * 46;

  const vibra = abrindoPorta && nBatidas > 1
    ? ip(frame, [batidas[1], batidas[1] + 2, batidas[1] + 4, batidas[1] + 7], [0, 1, -1, 0]) * 2.6
    : 0;

  const coresEnt = [corOnda, corLacre, corCorpo, corOnda];
  const acesaEscuta = abrindoPorta ? c01(ip(frame, [fAcendeEscuta, fAcendeEscuta + 6], [0, 1], OUT)) : 0;
  const pulsoCorpo = abrindoPorta
    ? ip(frame, [fPulsoCorpo - 5, fPulsoCorpo, fPulsoCorpo + 9], [0, 1, 0])
    : ip(frame, [impactFrame - 3, impactFrame, impactFrame + 9], [0, 1, 0]);

  const ondaQ = paraQuadro(ondaX, ondaY);

  const conteudo = (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <GlowDefs id="p2of-glow" std={3} />
        <GlowDefs id="p2of-glow-forte" std={6} />
        <clipPath id="p2of-chapa">
          <rect x={clipX} y={clipY} width={clipW} height={clipH} rx={chapaR} />
        </clipPath>
        <linearGradient id="p2of-chapa-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#11151E" />
          <stop offset="100%" stopColor={KIN.bg} />
        </linearGradient>
      </defs>

      <g clipPath="url(#p2of-chapa)" opacity={saida}>
        <rect x={chapaX} y={chapaY} width={chapaW} height={chapaH} rx={chapaR}
          fill="url(#p2of-chapa-fill)" opacity={chapaOp} />
        <rect x={chapaX + 0.5} y={chapaY + 0.5} width={chapaW - 1} height={chapaH - 1} rx={chapaR}
          fill="none" stroke={corCorpo} strokeOpacity={0.16} strokeWidth={1.5} />

        <g transform={`translate(${imp.shakeX} ${imp.shakeY}) translate(${tx} ${ty}) scale(${s})`}>
          <line x1={FIO.x0} y1={FIO.y0} x2={FIO.x1} y2={yEsc}
            stroke={corOnda} strokeOpacity={0.28} strokeWidth={2} strokeLinecap="round" />
          {[0, 1].map((j) => {
            const t = ((frame * 2.4 + j * 34) % 68) / 68;
            return (
              <circle key={`fp${j}`} cx={FIO.x0 + (FIO.x1 - FIO.x0) * t}
                cy={FIO.y0 + (yEsc - FIO.y0) * t} r={3} fill={corOnda}
                opacity={0.45 * Math.sin(Math.PI * t) * (1 - atravessa)} />
            );
          })}

          <g>
            <rect x={CORPO.x} y={CORPO.y} width={CORPO.w} height={CORPO.h} rx={CORPO.r}
              fill={corCorpo} fillOpacity={0.04 + 0.06 * pulsoCorpo}
              stroke={corCorpo} strokeOpacity={0.72 + 0.28 * pulsoCorpo}
              strokeWidth={sw + 1.4 * pulsoCorpo} />
            <circle cx={X_DENTRO} cy={CORPO.y + CORPO.h / 2} r={16 + 8 * pulsoCorpo}
              fill="none" stroke={corCorpo} strokeOpacity={0.35 + 0.5 * pulsoCorpo}
              strokeWidth={2 + pulsoCorpo} filter="url(#p2of-glow)" />
            {[0, 1, 2, 3].map((i) => {
              const acesa = i === I_ESCUTA
                ? acesaEscuta
                : c01(ip(frame, [fAcendem + i * 4, fAcendem + i * 4 + 6], [0, 1], OUT));
              return (
                <line key={`bl${i}`} x1={CORPO.x + 34} y1={cyEnt(i)}
                  x2={X_DENTRO - 14} y2={CORPO.y + CORPO.h / 2}
                  stroke={i === I_ESCUTA ? corAberta : coresEnt[i]}
                  strokeOpacity={0.08 + 0.26 * acesa} strokeWidth={1.5} />
              );
            })}
          </g>

          {[0, 1, 2, 3].map((i) => {
            const escuta = i === I_ESCUTA;
            const acesa = escuta
              ? acesaEscuta
              : c01(ip(frame, [fAcendem + i * 4, fAcendem + i * 4 + 6], [0, 1], OUT));
            const cor = escuta
              ? acesaEscuta > 0.5 ? corAberta : corLacre
              : coresEnt[i];
            const viva = escuta ? Math.max(acesaEscuta, ferrOp * (0.35 + 0.5 * pisca)) : acesa;
            return (
              <rect key={`e${i}`} x={ENTRADA_X} y={cyEnt(i) - ENTRADA.h / 2}
                width={ENTRADA.w} height={ENTRADA.h} rx={ENTRADA.r}
                fill={cor} fillOpacity={0.1 + 0.3 * viva}
                stroke={cor} strokeOpacity={0.34 + 0.62 * viva}
                strokeWidth={sw - 0.5 + 1.2 * viva}
                filter={viva > 0.4 ? "url(#p2of-glow)" : undefined} />
            );
          })}

          {atravessa > 0.02
            ? [1, 2, 3].map((g) => {
                const tg = c01(atravessa - g * 0.16);
                if (tg <= 0.01) return null;
                return (
                  <g key={`gh${g}`} opacity={ondaOp * 0.3 * (1 - g * 0.25)}
                    transform={`translate(${X_BATE + (X_DENTRO - X_BATE) * tg} ${yEsc}) scale(${ondaEsc})`}>
                    <rect x={-BOLHA.w / 2} y={-BOLHA.h / 2} width={BOLHA.w} height={BOLHA.h}
                      rx={BOLHA.r} fill="none" stroke={corOnda} strokeOpacity={0.7} strokeWidth={2.5} />
                  </g>
                );
              })
            : null}

          {ondaOp > 0.01 ? (
            <g opacity={ondaOp}
              transform={`translate(${ondaX} ${ondaY}) scale(${ondaEsc * ondaSx} ${ondaEsc * ondaSy})`}
              style={blurOnda > 0.05 ? { filter: `blur(${blurOnda}px)` } : undefined}>
              <rect x={-BOLHA.w / 2} y={-BOLHA.h / 2} width={BOLHA.w} height={BOLHA.h} rx={BOLHA.r}
                fill={corOnda} fillOpacity={0.14} stroke={corOnda} strokeOpacity={0.95}
                strokeWidth={3} filter="url(#p2of-glow)" />
              <path d={`M ${-BOLHA.w / 2 + 8} ${BOLHA.h / 2} l -10 12 l 4 -12 z`}
                fill={corOnda} fillOpacity={0.55} stroke="none" />
              <Glifo nome="onda" cor={corOnda} tam={BOLHA.glifo} x={0} y={0} peso={2.2}
                filtro="url(#p2of-glow)" />
            </g>
          ) : null}

          {ferrOp > 0.01 ? (
            <g opacity={ferrOp}
              transform={`translate(${ENTRADA_X - 8} ${ferrY - ferrSobe}) rotate(${-ferrGira}) translate(${vibra} 0)`}>
              <rect x={0} y={-FERR.h / 2} width={FERR.w} height={FERR.h} rx={5}
                fill={corLacre} fillOpacity={0.18 + 0.62 * Math.min(1, pisca)}
                stroke={corLacre} strokeOpacity={0.85 + 0.15 * pisca}
                strokeWidth={sw + 1.5 * pisca} filter="url(#p2of-glow)" />
              {[0, 1].map((b) => (
                <rect key={`bt${b}`} x={b === 0 ? -3 : FERR.w - 9} y={-FERR.h / 2 - 9}
                  width={12} height={FERR.h + 18} rx={3} fill="none"
                  stroke={corLacre} strokeOpacity={0.7} strokeWidth={2.5} />
              ))}
              {pisca > 0.02 ? (
                <ellipse cx={FERR.w / 2} cy={0} rx={FERR.w * 0.9} ry={FERR.h * 1.5}
                  fill="none" stroke={corLacre}
                  strokeOpacity={0.55 * Math.min(1, pisca)} strokeWidth={2.5} />
              ) : null}
            </g>
          ) : null}

          {solta > 0.02 && solta < 0.99 ? (
            <circle cx={ENTRADA_X + FERR.w / 2 - 8} cy={yEsc} r={14 + 54 * solta}
              fill="none" stroke={corAberta} strokeOpacity={0.8 * (1 - solta)} strokeWidth={3} />
          ) : null}
        </g>
      </g>
    </svg>
  );

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {conteudo}

      <div
        style={{
          position: "absolute", left: clipX, top: clipY, width: clipW, height: clipH,
          borderRadius: chapaR, overflow: "hidden", pointerEvents: "none", opacity: saida,
          transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)`,
        }}
      >
        <div style={{ position: "absolute", left: ondaQ.x - clipX, top: ondaQ.y - clipY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={abrindoPorta ? fPulsoCorpo : impactFrame}
            colors={abrindoPorta ? [corAberta, corOnda] : [corLacre, corOnda]}
            count={ricochetN} spread={ricochetSpread * s} />
        </div>
        {imp.flash > 0.004 ? (
          <div
            style={{
              position: "absolute", inset: 0,
              background: `radial-gradient(46% 46% at ${((ondaQ.x - clipX) / Math.max(1, clipW)) * 100}% ${((ondaQ.y - clipY) / Math.max(1, clipH)) * 100}%, ${abrindoPorta ? corAberta : corLacre}, transparent 62%)`,
              opacity: imp.flash * flashOp,
              mixBlendMode: "screen",
            }}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
