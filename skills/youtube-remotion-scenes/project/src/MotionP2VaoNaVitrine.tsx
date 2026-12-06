import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import {
  Chapa,
  Linha,
  Produto,
  TrioDefs,
  Vitrine,
  encaixar,
  glow,
  slotVitrine,
  transf,
  vitrineGeo,
} from "./trioAgentesLoja";

export const p2VaoNaVitrineSchema = z.object({
  durF: z.number().int().default(87),

  transparent: z.boolean().default(true),

  defsId: z.string().default("p2vao"),

  zonaX: z.number().default(1490),
  zonaY: z.number().default(200),
  zonaW: z.number().default(298),
  zonaH: z.number().default(440),

  inset: z.number().default(4),

  pad: z.number().default(12),

  chapaEntraF: z.number().int().default(5),
  chapaSaiF: z.number().int().default(80),
  chapaR: z.number().default(10),

  fVitrine: z.number().int().default(2),
  vitrineF: z.number().default(16),
  fFecha: z.number().int().default(8),
  fechaF: z.number().default(9),
  fBrilho: z.number().int().default(6),
  brilhoF: z.number().default(26),

  prodGlifos: z.array(z.string()).default(["celular", "celular", "celular"]),

  prodFrames: z.array(z.number()).default([12, 15, 18]),

  prodLeadF: z.number().default(7),
  prodF: z.number().default(12),
  prodQueda: z.number().default(40),

  prodApoioK: z.number().default(0.11),
  solidoF: z.number().default(9),

  slots: z.number().int().default(4),

  fLamina: z.number().int().default(20),

  laminaX0: z.number().default(34),
  laminaY0: z.number().default(132),
  laminaY1: z.number().default(232),

  laminaOpFim: z.number().default(0.42),

  laminaAlvoDx: z.number().default(-40),
  laminaApagaF: z.number().default(16),
  corLamina: z.string().default(KIN.cyan),

  impactFrame: z.number().int().default(45),
  vaoNasceF: z.number().default(4),
  vaoTraco: z.number().default(2.0),
  vaoDash: z.string().default("6 5"),
  corVao: z.string().default(KIN.red),

  fEscurece: z.number().int().default(71),
  escureceF: z.number().default(6),

  escurece: z.number().default(0.5),
  shake: z.number().default(3),
  pulse: z.number().default(0.03),
  flashF: z.number().default(4),
  ricochetN: z.number().int().default(9),
  ricochetSpread: z.number().default(34),

  peso: z.number().default(5),
  cor: z.string().default(KIN.gold),

  fDesenhoSai: z.number().int().default(80),
  desenhoSaiF: z.number().default(6),
});

export const p2VaoNaVitrineDefaults = p2VaoNaVitrineSchema.parse({});

const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);
const c01 = (v: number) => Math.max(0, Math.min(1, v));

const RECORTE = { x: 16, y: 76, w: 416, h: 316 };

export const MotionP2VaoNaVitrine: React.FC<z.infer<typeof p2VaoNaVitrineSchema>> = ({
  durF, transparent, defsId,
  zonaX, zonaY, zonaW, zonaH, inset, pad,
  chapaEntraF, chapaSaiF, chapaR,
  fVitrine, vitrineF, fFecha, fechaF, fBrilho, brilhoF,
  prodGlifos, prodFrames, prodLeadF, prodF, prodQueda, prodApoioK, solidoF, slots,
  fLamina, laminaX0, laminaY0, laminaY1, laminaOpFim, laminaAlvoDx, laminaApagaF, corLamina,
  impactFrame, vaoNasceF, vaoTraco, vaoDash, corVao,
  fEscurece, escureceF, escurece, shake, pulse, flashF, ricochetN, ricochetSpread,
  peso, cor, fDesenhoSai, desenhoSaiF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const filtro = glow(defsId);
  const geo = vitrineGeo("vitrine");

  const largUtil = zonaW - 2 * inset - 2 * pad;
  const esc = largUtil / RECORTE.w;
  const altDes = RECORTE.h * esc;
  const alvo = {
    x: zonaX + inset + pad,
    y: zonaY + (zonaH - altDes) / 2,
    w: largUtil,
    h: altDes,
  };
  const pose = encaixar(RECORTE, alvo);
  const chapa = { x: alvo.x - pad, y: alvo.y - pad, w: largUtil + 2 * pad, h: altDes + 2 * pad };

  const chapaP = c01(ip(frame, [0, chapaEntraF], [0, 1], SUCK));

  const sai = c01(ip(frame, [chapaSaiF, durF - 1], [0, 1], SUCK));
  const chapaOp = c01(ip(frame, [durF - 3, durF - 1], [1, 0], OUT));
  const saiT =
    `translate(${chapa.x + chapa.w / 2} ${chapa.y + chapa.h / 2}) ` +
    `scale(${1 - 0.1 * sai} ${1 - 0.94 * sai}) ` +
    `translate(${-(chapa.x + chapa.w / 2)} ${-(chapa.y + chapa.h / 2)})`;

  const fade = c01(ip(frame, [fDesenhoSai, fDesenhoSai + desenhoSaiF], [1, 0]));

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse });

  const flash = ip(frame, [impactFrame - 1, impactFrame, impactFrame + flashF], [0, 1, 0]) * fade;

  const vitP = c01(ip(frame, [fVitrine, fVitrine + vitrineF], [0, 1], OUT));
  const fechaP = c01(ip(frame, [fFecha, fFecha + fechaF], [0, 1], OUT));
  const brilho = c01(ip(frame, [fBrilho, fBrilho + brilhoF], [0, 1], OUT));

  const produtos = prodGlifos.map((g, i) => {
    const pousa = prodFrames[i] ?? 0;
    const nasce = pousa - prodLeadF;
    const p = c01(ip(frame, [nasce, nasce + prodF], [0, 1 / 0.62], OUT));
    const base = slotVitrine(i, slots, "vitrine");
    const slot = { x: base.x, y: base.y + base.tam * prodApoioK, tam: base.tam };
    const sol = c01(ip(frame, [pousa, pousa + solidoF], [0, 1], OUT));
    return { g, p, slot, sol };
  });

  const baseVao = slotVitrine(slots - 1, slots, "vitrine");
  const vao = { x: baseVao.x, y: baseVao.y + baseVao.tam * prodApoioK, tam: baseVao.tam };

  const lamX = ip(frame, [fLamina, impactFrame], [laminaX0, vao.x + laminaAlvoDx], OUT);
  const lamOp =
    c01(ip(frame, [fLamina, fLamina + 4], [0, 1], OUT)) *
    ip(frame, [impactFrame, impactFrame + laminaApagaF], [1, laminaOpFim], OUT);

  const vaoP = c01(ip(frame, [impactFrame - vaoNasceF, impactFrame], [0, 1], OUT));

  const respira = 0.85 + 0.15 * Math.sin((frame - impactFrame) * 0.34);

  const escP = c01(ip(frame, [fEscurece, fEscurece + escureceF], [0, 1], OUT));
  const dimVitrine = 1 - (1 - escurece) * escP;
  const pulsoVao = ip(frame, [fEscurece - 3, fEscurece + 2, fEscurece + 14], [0, 1, 0]);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: chapa.x,
          top: chapa.y,
          width: chapa.w,
          height: chapa.h,
          overflow: "hidden",
          pointerEvents: "none",
          opacity: chapaOp,
          transform: `scale(${1 - 0.1 * sai}, ${1 - 0.94 * sai})`,
        }}
      >
        {flash > 0.004 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                `radial-gradient(circle 92px at ${pose.x + vao.x * pose.escala - chapa.x}px ` +
                `${pose.y + vao.y * pose.escala - chapa.y}px, ` +
                `rgba(255,255,255,${flash * 0.3}), rgba(228,87,76,${flash * 0.26}) 46%, transparent 74%)`,
            }}
          />
        ) : null}

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: (pose.x + vao.x * pose.escala - chapa.x) * 2,
            height: (pose.y + vao.y * pose.escala - chapa.y) * 2,
            opacity: fade,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corVao, cor]}
            count={ricochetN}
            spread={ricochetSpread}
          />
        </div>
      </div>

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <TrioDefs id={defsId} />
        <defs>
          <clipPath id={`p2vao-zona-${defsId}`}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
        </defs>

        <g clipPath={`url(#p2vao-zona-${defsId})`}>
         <g transform={saiT}>
          <g opacity={chapaOp}>
            <Chapa x={chapa.x} y={chapa.y} w={chapa.w} h={chapa.h} p={chapaP} r={chapaR} />
          </g>

          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} opacity={fade}>
            <g transform={transf(pose)}>
              <g opacity={dimVitrine}>
                <Vitrine
                  layout="vitrine"
                  p={vitP}
                  fecha={fechaP}
                  brilhoVidro={brilho}
                  cor={cor}
                  peso={peso}
                  filtro={filtro}
                />
                {produtos.map((pr, i) => (
                  <Produto
                    key={i}
                    glifo={pr.g}
                    slot={pr.slot}
                    p={pr.p}
                    solido={pr.sol}
                    cor={cor}
                    queda={prodQueda}
                    filtro={filtro}
                  />
                ))}
              </g>

              {lamOp > 0.01 ? (
                <Linha
                  x1={lamX}
                  y1={laminaY0}
                  x2={lamX}
                  y2={laminaY1}
                  cor={corLamina}
                  peso={peso * 0.8}
                  op={lamOp}
                  halo={0.3}
                />
              ) : null}

              {vaoP > 0.01 ? (
                <g
                  opacity={vaoP}
                  transform={
                    `translate(${vao.x} ${vao.y}) scale(${1 + pulsoVao * 0.09}) ` +
                    `translate(${-vao.x} ${-vao.y})`
                  }
                >
                  <circle
                    cx={vao.x}
                    cy={vao.y}
                    r={vao.tam * 0.44}
                    fill={corVao}
                    opacity={(0.09 + 0.12 * pulsoVao) * respira}
                  />
                  <g strokeDasharray={vaoDash} opacity={respira}>
                    <Glifo
                      nome="celular"
                      cor={corVao}
                      tam={vao.tam}
                      x={vao.x}
                      y={vao.y}
                      peso={vaoTraco}
                      filtro={filtro}
                    />
                  </g>
                </g>
              ) : null}
            </g>
          </g>
         </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
