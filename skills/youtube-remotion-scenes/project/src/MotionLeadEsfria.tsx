import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const FRIO = "#6E7A8C";

export const leadEsfriaSchema = z.object({

  valor: z.string(),

  legenda: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  corVivo: z.string(),
  corConversa: z.string(),

  colunas: z.number(),
  linhas: z.number(),
  transparent: z.boolean(),
  escala: z.number(),
});
type Props = z.infer<typeof leadEsfriaSchema>;

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const MotionLeadEsfria: React.FC<Props> = ({
  valor, legenda, impactFrame, durF, corVivo, corConversa, colunas, linhas, transparent, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 5, pulse: 0 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const CX = 960, CY = 392;
  const FS = Math.min(232, Math.round(1420 / Math.max(1, valor.length * 0.6)));
  const W = valor.length * 0.6 * FS, H = FS * 1.06;
  const X0 = CX - W / 2, Y0 = CY - H / 2;

  const entra = spring({ frame, fps, config: { damping: 14, mass: 0.5, stiffness: 220 } });
  const escNum = interpolate(entra, [0, 1], [0.9, 1], clamp);

  const LX0 = CX - W / 2 - 30, LX1 = CX + W / 2 + 30, LY = CY + H / 2 + 30;
  const frio = interpolate(frame, [2, impactFrame - 1], [0, 1], { ...clamp, easing: SUCK });
  const frenteX = LX1 - (LX1 - LX0) * frio;
  const corNum = interpolateColors(interpolate(frio, [0.72, 1], [0, 1], clamp), [0, 1], [corVivo, "#C9A055"]);

  const nos: { x: number; y: number }[][] = [];
  for (let r = 0; r <= linhas; r++) {
    const fila: { x: number; y: number }[] = [];
    for (let c = 0; c <= colunas; c++) {
      const bx = X0 + (W / colunas) * c, by = Y0 + (H / linhas) * r;
      const jx = c > 0 && c < colunas ? (rnd(r * 13 + c) - 0.5) * (W / colunas) * 0.6 : 0;
      const jy = r > 0 && r < linhas ? (rnd(c * 29 + r + 7) - 0.5) * (H / linhas) * 0.6 : 0;
      fila.push({ x: bx + jx, y: by + jy });
    }
    nos.push(fila);
  }

  const cacos = [] as {
    pts: string; cx: number; cy: number; dx: number; dy: number; rot: number; op: number;
  }[];
  for (let r = 0; r < linhas; r++) {
    for (let c = 0; c < colunas; c++) {
      const p = [nos[r][c], nos[r][c + 1], nos[r + 1][c + 1], nos[r + 1][c]];
      const cx = p.reduce((a, q) => a + q.x, 0) / 4;
      const cy = p.reduce((a, q) => a + q.y, 0) / 4;
      const i = r * colunas + c;
      const atraso = Math.floor(rnd(i + 61) * 5);
      const t = Math.max(0, frame - impactFrame - atraso);
      const vx = (cx - CX) * 0.013 + (rnd(i + 3) - 0.5) * 4;
      const vy = -2 - rnd(i + 41) * 2.5;
      const g = 1.5;
      cacos.push({
        pts: p.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" "),
        cx, cy,
        dx: vx * t,
        dy: vy * t + 0.5 * g * t * t,
        rot: (rnd(i + 17) - 0.5) * 3.4 * t,
        op: t === 0 ? 1 : interpolate(t, [0, 22, 34], [1, 1, 0], clamp),
      });
    }
  }

  const fissuras: { d: string; k: number }[] = [];
  for (let r = 1; r < linhas; r++) for (let c = 0; c < colunas; c++)
    fissuras.push({ d: `M${nos[r][c].x},${nos[r][c].y} L${nos[r][c + 1].x},${nos[r][c + 1].y}`, k: fissuras.length });
  for (let c = 1; c < colunas; c++) for (let r = 0; r < linhas; r++)
    fissuras.push({ d: `M${nos[r][c].x},${nos[r][c].y} L${nos[r + 1][c].x},${nos[r + 1][c].y}`, k: fissuras.length });

  const minFS = PISO / Math.max(0.5, escala);
  const FSL = fit(legenda.length, 1620, minFS, 54, 0.6);
  const tl = interpolate(frame - impactFrame - 6, [0, 14], [0, 1], { ...clamp, easing: OUT });

  const nosCacos = frame >= impactFrame;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && (
        <AbsoluteFill style={{
          background: `radial-gradient(46% 42% at 50% ${(CY / 1080) * 100}%, ${corVivo}26, transparent 72%)`,
          opacity: interpolate(frame - impactFrame, [-8, 10], [1, 0], clamp),
        }} />
      )}
      <AbsoluteFill style={{
        opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`, transformOrigin: "center center",
      }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id="le-fade" x1="0" y1="0" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.50" stopColor="#fff" />
              <stop offset="0.60" stopColor="#7A7A7A" />
              <stop offset="0.74" stopColor="#000" />
            </linearGradient>
            <mask id="le-mask"><rect x={0} y={0} width={1920} height={1080} fill="url(#le-fade)" /></mask>
            <mask id="le-glifo">
              <text x={CX} y={CY} textAnchor="middle" dominantBaseline="central"
                fontFamily={SANS} fontWeight={800} fontSize={FS} fill="#fff">{valor}</text>
            </mask>
            {cacos.map((s, i) => (
              <clipPath key={i} id={`le-c${i}`}><polygon points={s.pts} /></clipPath>
            ))}
          </defs>

          <g opacity={interpolate(frame, [0, 6], [0, 1], clamp)}>
            <line x1={LX0} y1={LY} x2={LX1} y2={LY} stroke={FRIO} strokeWidth={5}
              opacity={interpolate(frame - impactFrame, [34, 58], [0.9, 0], clamp)} />
            <line x1={LX0} y1={LY} x2={frenteX} y2={LY} stroke={corConversa} strokeWidth={7}
              opacity={interpolate(frio, [0.9, 1], [0.95, 0], clamp)} />
            {Array.from({ length: 9 }, (_, i) => {
              const x = LX0 + ((LX1 - LX0) / 8) * i;
              const vivo = x < frenteX;
              return (
                <circle key={i} cx={x} cy={LY} r={vivo ? 11 : 7}
                  fill="none" stroke={vivo ? corConversa : FRIO} strokeWidth={vivo ? 4 : 3}
                  opacity={interpolate(frame - impactFrame, [34, 58], [vivo ? 1 : 0.75, 0], clamp)} />
              );
            })}
            {frio < 1 ? (
              <line x1={frenteX} y1={LY - 30} x2={frenteX} y2={LY + 30} stroke="#BFD4DA" strokeWidth={3} opacity={0.7} />
            ) : null}
          </g>

          <g mask="url(#le-mask)"
            transform={`translate(${CX},${CY}) scale(${escNum}) translate(${-CX},${-CY})`}>
            {!nosCacos ? (
              <text x={CX} y={CY} textAnchor="middle" dominantBaseline="central"
                fontFamily={SANS} fontWeight={800} fontSize={FS} fill={corNum}
                opacity={interpolate(entra, [0, 0.5], [0, 1], clamp)}>{valor}</text>
            ) : (
              cacos.map((s, i) => s.op <= 0.01 ? null : (
                <g key={i} opacity={s.op}
                  transform={`translate(${s.dx.toFixed(1)},${s.dy.toFixed(1)}) rotate(${s.rot.toFixed(2)} ${s.cx.toFixed(1)} ${s.cy.toFixed(1)})`}>
                  <g clipPath={`url(#le-c${i})`}>
                    <text x={CX} y={CY} textAnchor="middle" dominantBaseline="central"
                      fontFamily={SANS} fontWeight={800} fontSize={FS} fill={corNum}>{valor}</text>
                  </g>
                </g>
              ))
            )}
            {!nosCacos ? <g mask="url(#le-glifo)">{fissuras.map((f, i) => {
              const t = interpolate(frame - (impactFrame - 7) - (i % 6), [0, 4], [0, 1], clamp);
              return t <= 0 ? null : (
                <path key={i} d={f.d} stroke="#FFF0CE" strokeWidth={3.2} fill="none"
                  pathLength={100} strokeDasharray="100" strokeDashoffset={100 - 100 * t} opacity={0.9} />
              );
            })}</g> : null}
          </g>
        </svg>

        <div style={{
          position: "absolute", left: 0, right: 0, top: 812, textAlign: "center",
          fontFamily: SANS, fontWeight: 800, fontSize: FSL, lineHeight: 1.08, color: "#FFFFFF",
          textShadow: "0 0 3px #000, 0 6px 22px rgba(0,0,0,0.9)",
          opacity: tl, transform: `translateY(${(1 - tl) * 18}px)`,
        }}>
          {legenda}
        </div>
      </AbsoluteFill>
      <Flash opacity={flash * 0.9} color={corVivo} at={`50% ${(CY / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const leadEsfriaDefaults: Props = {
  valor: "R$ 40.000",
  legenda: "ISSO É O QUE A CONVERSA MORTA LEVA JUNTO",
  impactFrame: 12,
  durF: 78,
  corVivo: KIN.gold,
  corConversa: KIN.green,
  colunas: 5,
  linhas: 3,
  transparent: false,
  escala: 1,
};
