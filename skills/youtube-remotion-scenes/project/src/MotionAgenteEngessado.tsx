import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";

export const agenteEngessadoSchema = z.object({
  durF: z.number().default(90),
  impactFrame: z.number().default(12),
  ficha1Frame: z.number().default(35),
  ficha2Frame: z.number().default(60),
  travessiaF: z.number().default(26),
  cx: z.number().default(1560),
  cy: z.number().default(500),
  raioCasca: z.number().default(152),
  raioNo: z.number().default(50),
  furoGraus: z.number().default(15),
  corNo: z.string().default(KIN.cyan),
  corBroto: z.string().default(KIN.green),
  corCasca: z.string().default(KIN.paper),
  corFalha: z.string().default(KIN.red),
  corFicha: z.string().default(KIN.gold),
  scrim: z.number().default(0.88),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof agenteEngessadoSchema>;

const RAD = Math.PI / 180;
const arco = (cx: number, cy: number, r: number, a1: number, a2: number) => {
  const p = (a: number) => `${cx + r * Math.cos(a * RAD)} ${cy + r * Math.sin(a * RAD)}`;
  const grande = Math.abs(a2 - a1) > 180 ? 1 : 0;
  return `M ${p(a1)} A ${r} ${r} 0 ${grande} 1 ${p(a2)}`;
};

export const MotionAgenteEngessado: React.FC<Props> = ({
  durF, impactFrame, ficha1Frame, ficha2Frame, travessiaF, cx, cy, raioCasca, raioNo, furoGraus,
  corNo, corBroto, corCasca, corFalha, corFicha, scrim, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.0, pulse: 0.05 });

  const saida = interpolate(frame, [durF - 6, durF - 1], [1, 0], clamp);

  const fecha = interpolate(frame - impactFrame, [0, 3], [0, 1], { ...clamp, easing: SNAP });
  const rCasca = interpolate(fecha, [0, 1], [raioCasca + 120, raioCasca], clamp);

  const cascaOp = interpolate(frame - impactFrame + 2, [0, 3], [0, 1], clamp);

  const vivo = interpolate(frame - impactFrame, [0, 14], [1, 0.34], clamp);
  const respiro = 1 + Math.sin(frame * 0.22) * 0.055 * vivo;

  const brotos = [-136, -44, 44, 136].map((g, i) => {
    const cresce = interpolate(frame - i * 3, [0, 16], [0, 1], { ...clamp, easing: OUT });
    const natural = cresce * 172;
    const teto = Math.max(0, rCasca - raioNo - 22);
    const real = Math.min(natural, teto);
    const esmaga = interpolate(natural - real, [0, 60], [0, 1], clamp);
    return { g, natural, real, esmaga, cresce };
  });

  const empurra = interpolate(frame - (ficha2Frame + 13), [0, 6], [0, 1], clamp);
  const dobra = interpolate(frame - (ficha2Frame + 19), [0, 9], [0, 1], { ...clamp, easing: OUT });

  const fichas = [ficha1Frame, ficha2Frame].map((f0) => {
    const t = interpolate(frame - f0, [0, travessiaF], [0, 1], clamp);
    return { t, viva: frame >= f0 && frame <= f0 + travessiaF + 2 };
  });

  const halo = "drop-shadow(0 0 3px rgba(0,0,0,1)) drop-shadow(0 0 9px rgba(0,0,0,0.95)) drop-shadow(0 0 22px rgba(0,0,0,0.8))";
  const x0 = cx - 330, x1 = cx + 330;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>

      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: saida }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, filter: halo }}>
          <defs>
            <GlowDefs id="agGlow" std={5} />
            <GlowDefs id="agGlowFino" std={2.2} />
            <filter id="agScrim" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur in="SourceAlpha" stdDeviation={13} result="b1" />
              <feComponentTransfer in="b1" result="d1">
                <feFuncA type="linear" slope={7} />
              </feComponentTransfer>
              <feGaussianBlur in="SourceAlpha" stdDeviation={62} result="b2" />
              <feComponentTransfer in="b2" result="d2">
                <feFuncA type="linear" slope={9} />
              </feComponentTransfer>
              <feComposite in="d1" in2="d2" operator="over" result="d" />
              <feFlood floodColor="#07090E" floodOpacity={scrim} result="c" />
              <feComposite in="c" in2="d" operator="in" />
            </filter>
          </defs>
          <use href="#ag-desenho" filter="url(#agScrim)" />
          <g id="ag-desenho">

          <g transform={`translate(${cx} ${cy}) scale(${1 + pulse * 0.6}) translate(${-cx} ${-cy})`}>
            {brotos.map((b, i) => {
              if (b.cresce < 0.01) return null;
              const tenta = i === 0 ? empurra * 26 : 0;
              const L = b.real + tenta;
              const dx = Math.cos(b.g * RAD), dy = Math.sin(b.g * RAD);
              const px = cx + dx * (raioNo + L), py = cy + dy * (raioNo + L);
              const ox = cx + dx * raioNo, oy = cy + dy * raioNo;

              const curva = 16 + b.esmaga * 54 + (i === 0 ? dobra * 40 : 0);
              const mx = (ox + px) / 2 - dy * curva, my = (oy + py) / 2 + dx * curva;
              const falhou = i === 0 ? dobra : 0;
              const cor = falhou > 0.05 ? corFalha : corBroto;

              const tipAng = b.g + (b.esmaga * 46 + falhou * 74);
              return (
                <g key={i} opacity={0.55 + b.cresce * 0.45}>
                  <path d={`M ${ox} ${oy} Q ${mx} ${my} ${px} ${py}`} fill="none" stroke={cor}
                    strokeWidth={5} strokeLinecap="round" filter="url(#agGlowFino)"
                    opacity={0.9 - b.esmaga * 0.2} />
                  <ellipse cx={px} cy={py} rx={17 - b.esmaga * 8} ry={10 - b.esmaga * 4}
                    transform={`rotate(${tipAng} ${px} ${py})`}
                    fill={cor} opacity={0.85 - b.esmaga * 0.25} filter="url(#agGlowFino)" />
                </g>
              );
            })}

            <g transform={`translate(${cx} ${cy}) scale(${respiro})`}>
              <circle cx={0} cy={0} r={raioNo} fill="rgba(77,208,225,0.16)" stroke={corNo}
                strokeWidth={3.6} opacity={0.5 + vivo * 0.5} filter="url(#agGlow)" />
              <circle cx={0} cy={0} r={raioNo * 0.46} fill={corNo} opacity={0.28 + vivo * 0.5} />
              {[0, 60, 120].map((g) => (
                <line key={g} x1={-raioNo * 0.8 * Math.cos(g * RAD)} y1={-raioNo * 0.8 * Math.sin(g * RAD)}
                  x2={raioNo * 0.8 * Math.cos(g * RAD)} y2={raioNo * 0.8 * Math.sin(g * RAD)}
                  stroke={corNo} strokeWidth={1.8} opacity={0.22 + vivo * 0.3} />
              ))}
            </g>

            {cascaOp > 0.01 && (
              <g opacity={cascaOp}>
                <path d={arco(cx, cy, rCasca, 180 + furoGraus, 360 - furoGraus)} fill="none"
                  stroke={corCasca} strokeWidth={26} strokeLinecap="butt" />
                <path d={arco(cx, cy, rCasca, furoGraus, 180 - furoGraus)} fill="none"
                  stroke={corCasca} strokeWidth={26} strokeLinecap="butt" />
                <path d={arco(cx, cy, rCasca - 13, 180 + furoGraus, 360 - furoGraus)} fill="none"
                  stroke="#8E8A7E" strokeWidth={2} opacity={0.55} />
                <path d={arco(cx, cy, rCasca - 13, furoGraus, 180 - furoGraus)} fill="none"
                  stroke="#8E8A7E" strokeWidth={2} opacity={0.55} />
              </g>
            )}

            {fichas.map((f, k) =>
              !f.viva ? null : (
                <g key={k} opacity={interpolate(f.t, [0, 0.05, 0.95, 1], [0, 1, 1, 0], clamp)}>
                  <rect x={x0 + (x1 - x0) * f.t - 22} y={cy - 15} width={44} height={30} rx={7}
                    fill="rgba(255,194,75,0.22)" stroke={corFicha} strokeWidth={3}
                    filter="url(#agGlowFino)" />
                  <rect x={x0 + (x1 - x0) * f.t - 11} y={cy - 4} width={22} height={5} rx={2.5}
                    fill={corFicha} opacity={0.9} />
                </g>
              ),
            )}
          </g>
          </g>
        </svg>

        <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corCasca, corFalha]}
            count={12} spread={165} />
        </div>
      </AbsoluteFill>

      <div style={{
        position: "absolute", left: cx - 320, top: cy - 320, width: 640, height: 640,
        background: `radial-gradient(50% 50% at 50% 50%, ${corFalha}, transparent 62%)`,
        opacity: flash * 0.62, mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

export const agenteEngessadoDefaults: Props = agenteEngessadoSchema.parse({});
