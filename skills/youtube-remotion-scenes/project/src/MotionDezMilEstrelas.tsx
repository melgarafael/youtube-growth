import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, Rotulo, SANS, VIDRO, Vidro } from "./vidro";
import { CAD, CARTAO, Cadeado, CartaoEstrela, EST, foco, NUM, Pessoa, Trilha, vis } from "./MotionMilEstrelas";

export const dezMilEstrelasSchema = z.object({ durF: z.number() });
export type DezMilEstrelasProps = z.infer<typeof dezMilEstrelasSchema>;
export const dezMilEstrelasDefaults: DezMilEstrelasProps = { durF: 246 };

const F = { colocar: 76, ia: 100, conversar: 111, video: 132, dezMil: 174, estrelinhas: 185 };

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();

  const prog = interpolate(f, [0, 30, F.estrelinhas - 4, F.estrelinhas + 30], [0, 0.03, 0.03, 0.07], { ...clamp, easing: DESLIZE });
  const janelaFoco = foco(f, F.dezMil);
  const alvoAceso = f >= F.dezMil - 4;

  const jan = deslize(f, { entra: F.colocar - 6, de: "cima", dist: 160 });
  const ia = deslize(f, { entra: F.ia - 4, de: "baixo", dist: 50 });
  const fala = vis(f, F.conversar - 2, 10);
  const cam = vis(f, F.video - 4, 10);
  const corJan = f < F.dezMil ? VIDRO.acento : VIDRO.apagado;
  const num = deslize(f, { entra: F.dezMil - 4, de: "cima", dist: 50 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="dezmilestrelas" />

      <Trilha f={f} prog={prog} marcas={40} op={f >= F.estrelinhas - 4 ? 1 : 0.8} />
      <CartaoEstrela f={f} acesa={f >= F.estrelinhas - 4 || f < F.colocar ? 1 : 0} />
      <div style={{ position: "absolute", left: EST.x - 60, width: EST.s + 120, top: EST.y + EST.s + 26, display: "flex", justifyContent: "center",
        ...deslize(f, { entra: F.estrelinhas - 4, de: "baixo", dist: 30 }) }}>
        <Rotulo corpo={34}>estrelinhas</Rotulo>
      </div>

      <div style={{ position: "absolute", left: NUM.cx - 340, width: 680, top: NUM.top, textAlign: "center", fontFamily: SANS, fontWeight: 800,
        fontSize: NUM.corpo, letterSpacing: -3, lineHeight: 1, color: VIDRO.acento, textShadow: `0 0 40px ${VIDRO.acento}88, 0 4px 18px #000C`, ...num }}>
        10.000
      </div>
      <Cadeado abre={0} acesa={alvoAceso ? 1 : 0} />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${CAD.cx} ${CAD.base} V ${CARTAO.y - 10}`} stroke={alvoAceso ? VIDRO.acento : VIDRO.apagado} strokeWidth={3}
              strokeDasharray="10 12" strokeDashoffset={-f * 0.8}
              opacity={vis(f, F.colocar - 6, 14) * 0.8} />
      </svg>

      <div style={{ position: "absolute", left: CARTAO.x, top: CARTAO.y, width: CARTAO.w, height: CARTAO.h, transform: jan.transform }}>
        <Vidro densidade={0.82} brilho={interpolate(f, [F.colocar, F.colocar + 26], [0.01, 1], clamp)}
               style={{ opacity: Number(jan.opacity) * (0.45 + 0.55 * janelaFoco), height: CARTAO.h,
                 boxShadow: f < F.dezMil ? `inset 0 0 0 3px ${VIDRO.acento}, 0 0 40px ${VIDRO.acento}55` : undefined }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 30px 0" }}>
            <div style={{ display: "flex", gap: 12 }}>
              {[0, 1, 2].map((i) => <div key={i} style={{ width: 16, height: 16, borderRadius: 8, background: VIDRO.apagado, opacity: 0.6 }} />)}
            </div>
            <svg viewBox="0 0 64 44" width={64} height={44} fill="none" strokeLinejoin="round" strokeWidth={4.5}
                 stroke={interpolateColors(cam, [0, 1], [VIDRO.apagado, corJan])} style={{ opacity: 0.4 + 0.6 * cam }}>
              <rect x={3} y={6} width={40} height={32} rx={8} />
              <path d="M 43 18 L 60 8 V 36 L 43 26" />
            </svg>
          </div>
          <div style={{ position: "relative", margin: "16px 30px 0", height: 262, borderRadius: 20, background: "rgba(0,0,0,0.35)",
            boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.10)", display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
            <div style={{ ...ia }}><Pessoa cor={f < F.dezMil ? VIDRO.tinta : VIDRO.apagado} s={150} /></div>
            <svg viewBox="0 0 120 100" width={120} height={100} style={{ opacity: fala }}>
              {Array.from({ length: 7 }, (_, i) => {
                const h = 16 + 60 * Math.abs(Math.sin(f / 5 + i * 1.3)) * fala;
                return <rect key={i} x={4 + i * 16} y={50 - h / 2} width={8} height={h} rx={4} fill={corJan} />;
              })}
            </svg>
            <div style={{ position: "absolute", left: 22, bottom: 18, ...ia }}><Rotulo corpo={32} cor={corJan}>IA</Rotulo></div>
          </div>
        </Vidro>
      </div>
    </AbsoluteFill>
  );
};

export const MotionDezMilEstrelas: React.FC<DezMilEstrelasProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);
