import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, SNAP, SUCK } from "./fx";
import { Tr } from "./kitEnxameLoja";
import { Berco, Nucleo, TC } from "./terminalCodex";

export const HEX = { d_travado: 78, d_liberado: 90, sw: 2.5 } as const;

export const TRAVAO = { h: 96, sw: 3 } as const;

export const BARRA = { w_travado: 210, w_liberado: 260, h: 10 } as const;

export const ILHA = { x: 1600, y: 16, w: 300, h: 376 } as const;

export type EstadoPlano = "travado" | "liberado";

export const POSE = {

  eixoY: 200,

  travaoX: 58,
  travaoGap: 16,

  pecaBordaX: 86,

  avanco: 7,
  avancoFinal: 12,

  barraCx: 150,
  barraY: 300,

  nucleoX: 92,
  nucleoY: 84,

  encheAte: 0.85,
} as const;

export const hexD = (e: EstadoPlano) => (e === "travado" ? HEX.d_travado : HEX.d_liberado);

export const barraW = (e: EstadoPlano) => (e === "travado" ? BARRA.w_travado : BARRA.w_liberado);

export const hexMeiaL = (d: number) => 0.8660254 * (d / 2);

export const pecaCx = (e: EstadoPlano) => POSE.pecaBordaX + hexMeiaL(hexD(e));

export const ilhaTransform = () => `translate(${ILHA.x} ${ILHA.y})`;

export const transfIlha = (p: { x: number; y: number; escala?: number }) =>
  `translate(${p.x} ${p.y}) scale(${p.escala ?? 1})`;

export const swDaPose = (p: { escala?: number }, base = HEX.sw) =>
  +(base / (p.escala ?? 1)).toFixed(2);

export const PT_GLOW = "pt-glow";
export const PlanoDefs: React.FC<{ std?: number }> = ({ std = 3.2 }) => (
  <defs>
    <GlowDefs id={PT_GLOW} std={std} />
  </defs>
);
export const glowPlano = `url(#${PT_GLOW})`;

export const hexPath = (d: number) => {
  const r = d / 2;
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (-90 + i * 60) * (Math.PI / 180);
    return [r * Math.cos(a), r * Math.sin(a)] as const;
  });
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ") + " Z";
};

export const Peca: React.FC<{

  x?: number; y?: number;
  estado?: EstadoPlano;
   dx?: number;
   p?: number;
   escala?: number;
   rastro?: number;
   tiro?: number;
  op?: number; sw?: number; cor?: string;
}> = ({
  x, y = POSE.eixoY, estado = "travado", dx = 0, p = 1, escala = 1,
  rastro = 0, tiro = 300, op = 1, sw = HEX.sw, cor = KIN.gold,
}) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const d = hexD(estado);
  const cx = x ?? pecaCx(estado);
  const dPath = hexPath(d);
  const s = (estado === "travado" ? 1 : 1) * escala * (0.6 + 0.4 * Math.min(1, p * 1.4));

  const off = (t: number) => -interpolate(t, [0, 1], [0, tiro], { ...clamp, easing: SUCK });
  const corpo = (t: number, o: number, key?: number) => (
    <g key={key} transform={`translate(${cx - dx + off(t)} ${y}) scale(${s})`} opacity={o * op}>
      <Tr d={dPath} cor={cor} sw={sw} draw={p} halo={3.6} op={1} />
    </g>
  );
  return (
    <>
      {rastro > 0.01 &&
        [0.5, 0.3, 0.15].map((o, i) =>
          corpo(Math.max(0, rastro - (i + 1) * 0.09), o * Math.min(1, rastro * 3), i),
        )}
      {corpo(rastro, 1)}
    </>
  );
};

export const Travao: React.FC<{
   x?: number; y?: number;
  estado?: EstadoPlano;
   p?: number;
   bate?: number;
   suga?: number;
   alvoX?: number; alvoY?: number;
  h?: number; gap?: number; op?: number; sw?: number; cor?: string;
}> = ({
  x = POSE.travaoX + POSE.travaoGap / 2, y = POSE.eixoY, estado = "travado", p = 1, bate = 0,
  suga = 0, alvoX = POSE.nucleoX, alvoY = POSE.nucleoY, h = TRAVAO.h, gap = POSE.travaoGap,
  op = 1, sw = TRAVAO.sw, cor = KIN.cyan,
}) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const corBate = interpolate(bate, [0, 0.5, 1], [0, 1, 0], clamp);
  return (
    <>
      {[-1, 1].map((lado, i) => {

        const t = interpolate(suga, [i * 0.28, i * 0.28 + 0.72], [0, 1], { ...clamp, easing: SUCK });
        if (t >= 0.999) return null;
        const bx = x + (lado * gap) / 2;
        const px = interpolate(t, [0, 1], [bx, alvoX], clamp);
        const py = interpolate(t, [0, 1], [y, alvoY], clamp);

        const estica = interpolate(t, [0, 0.45, 0.8, 1], [1, 1.18, 0.42, 0.06], clamp);
        const ang = (Math.atan2(alvoY - y, alvoX - bx) * 180) / Math.PI + 90;
        const oT = interpolate(t, [0, 0.6, 0.92], [1, 0.75, 0], clamp) * op;
        const c = corBate > 0.01 ? KIN.red : cor;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${t > 0.02 ? ang * t : 0})`} opacity={oT}>
            <Tr
              d={`M0 ${(-h / 2) * estica} L0 ${(h / 2) * estica}`}
              cor={c}
              sw={sw}
              draw={p}
              halo={t > 0.02 ? 4.6 : 3.4}
              op={1}
            />
            {corBate > 0.01 && (
              <circle r={sw * 3.2} cy={0} fill={KIN.red} opacity={0.5 * corBate} filter={glowPlano} />
            )}
          </g>
        );
      })}
      {suga > 0.01 && (
        <circle
          cx={alvoX}
          cy={alvoY}
          r={interpolate(suga, [0, 1], [10, 34], clamp)}
          fill="none"
          stroke={cor}
          strokeWidth={2}
          strokeOpacity={0.35 * Math.sin(Math.PI * Math.min(1, suga)) * op}
          filter={glowPlano}
        />
      )}
    </>
  );
};

export const BarraDeEspera: React.FC<{
   t?: number;
  estado?: EstadoPlano;
   cx?: number; y?: number;
   p?: number;
   flash?: number;
  w?: number; h?: number; op?: number; cor?: string;
}> = ({
  t = 0, estado = "travado", cx = POSE.barraCx, y = POSE.barraY, p = 1, flash = 0,
  w, h = BARRA.h, op = 1, cor = KIN.gold,
}) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const ww = w ?? barraW(estado);
  const x0 = cx - ww / 2;
  const trilho = ww * Math.min(1, p);
  const cheio = ww * Math.max(0, Math.min(1, t)) * Math.min(1, p);
  const fl = interpolate(flash, [0, 0.35, 1], [0, 1, 0], clamp);
  return (
    <g opacity={op}>
      <rect x={x0} y={y} width={trilho} height={h} fill="none" stroke={cor}
            strokeWidth={1.6} strokeOpacity={0.34} />
      {cheio > 0.5 && (
        <rect x={x0} y={y} width={cheio} height={h} fill={cor} fillOpacity={0.9} filter={glowPlano} />
      )}
      {fl > 0.01 && (
        <circle cx={x0 + ww} cy={y + h / 2} r={h * (0.9 + 0.7 * fl)}
                fill={cor} opacity={0.5 * fl} filter={glowPlano} />
      )}
    </g>
  );
};

export { Berco, Nucleo };

export const NUCLEO_D = TC.nucleo.d;

export const descidaNucleo = (p: number) =>
  interpolate(p, [0, 1], [-NUCLEO_D * 1.1, POSE.nucleoY], { ...clamp, easing: SNAP });

export const provaPlanoTravadoSchema = z.object({
  durF: z.number().default(150),
  impactFrame: z.number().default(60),
});
export const provaPlanoTravadoDefaults = provaPlanoTravadoSchema.parse({});

const Celula: React.FC<{ x: number; y: number; escala?: number; children: React.ReactNode }> = ({
  x, y, escala = 1, children,
}) => <g transform={transfIlha({ x, y, escala })}>{children}</g>;

export const ProvaPlanoTravado: React.FC<z.infer<typeof provaPlanoTravadoSchema>> = ({
  impactFrame,
}) => {
  const frame = useCurrentFrame();
  const abre = interpolate(frame, [0, 14], [0, 1], clamp);
  const ciclo = (frame % 150) / 150;
  const g = 0.5 - 0.5 * Math.cos(2 * Math.PI * ciclo);
  const suga = interpolate(ciclo, [0.25, 0.75], [0, 1], { ...clamp, easing: SUCK });
  const nuc = interpolate(ciclo, [0.05, 0.35], [0, 1], clamp);
  const disp = interpolate(ciclo, [0.72, 1], [0, 1], clamp);
  const cel = [40, 350, 660, 970, 1280];
  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <PlanoDefs />
        <Celula x={cel[0]!} y={110}>
          <Berco x={0} y={0} w={ILHA.w} h={ILHA.h} p={1} />
          <Travao p={abre} />
          <Peca p={abre} />
          <BarraDeEspera p={abre} t={0} />
        </Celula>
        <Celula x={cel[1]!} y={110}>
          <Berco x={0} y={0} w={ILHA.w} h={ILHA.h} p={1} />
          <Travao bate={g} />
          <Peca dx={POSE.avanco * g} />
          <BarraDeEspera t={0.45 * ciclo + 0.2} />
        </Celula>
        <Celula x={cel[2]!} y={110}>
          <Berco x={0} y={0} w={ILHA.w} h={ILHA.h} p={1} />
          <Travao bate={1} />
          <Peca dx={POSE.avancoFinal} escala={1 + 0.1 * g} />
          <BarraDeEspera t={POSE.encheAte} />
        </Celula>
        <Celula x={cel[3]!} y={110}>
          <Berco x={0} y={0} w={ILHA.w} h={ILHA.h} p={1} />
          <Nucleo x={POSE.nucleoX} y={descidaNucleo(nuc)} d={NUCLEO_D} estado="respira" p={1} />
          <Travao estado="liberado" />
          <Peca estado="liberado" dx={POSE.avancoFinal} />
          <BarraDeEspera estado="liberado" t={POSE.encheAte} />
        </Celula>
        <Celula x={cel[4]!} y={110}>
          <Berco x={0} y={0} w={ILHA.w} h={ILHA.h} p={1} />
          <Nucleo x={POSE.nucleoX} y={POSE.nucleoY} d={NUCLEO_D} estado="respira" aneis={2 * suga} p={1} />
          <Travao estado="liberado" suga={suga} />
          <Peca estado="liberado" dx={POSE.avancoFinal} rastro={disp} />
          <BarraDeEspera estado="liberado" t={interpolate(suga, [0.7, 1], [POSE.encheAte, 1], clamp)}
                         flash={interpolate(suga, [0.85, 1], [0, 1], clamp)} />
        </Celula>
        <rect x={ILHA.x} y={ILHA.y} width={ILHA.w} height={ILHA.h} fill="none"
              stroke={KIN.grid} strokeWidth={1} strokeDasharray="6 6" />
        <g transform={ilhaTransform()}>
          <Berco x={0} y={0} w={ILHA.w} h={ILHA.h} p={1} />
          <Nucleo x={POSE.nucleoX} y={POSE.nucleoY} d={NUCLEO_D} estado="respira" p={1} />
          <Travao estado="liberado" suga={interpolate(ciclo, [0.4, 0.9], [0, 1], clamp)} />
          <Peca estado="liberado" dx={POSE.avancoFinal} />
          <BarraDeEspera estado="liberado" t={POSE.encheAte} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 40, top: 30, color: KIN.ink,
                    fontFamily: "Inter, sans-serif", fontSize: 30, fontWeight: 700 }}>
        {`planoTravado · f${frame} · impacto ${impactFrame} · hex ${HEX.d_travado}/${HEX.d_liberado} · barra ${BARRA.w_travado}/${BARRA.w_liberado}`}
      </div>
      <div style={{ position: "absolute", left: 40, top: 520, color: KIN.ink,
                    fontFamily: "Inter, sans-serif", fontSize: 28, fontWeight: 600, letterSpacing: 0.4 }}>
        {"travado nasce   ·   travado empurra   ·   travado PICO   ·   liberado nasce   ·   liberado consome"}
      </div>
    </AbsoluteFill>
  );
};

