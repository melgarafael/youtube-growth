import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, useImpact } from "./fx";
import { useFade } from "./kitAgenda";
import { CAIXA_CRM, gavetaRect } from "./caixaCRM";
import { Caixa, Palco, parseCaixa } from "./zonaAgenda";

export const gaveteiroCrmSchema = z.object({
  durF: z.number().default(141),

  impactFrame: z.number().default(12),
  transparent: z.boolean().optional(),

  anchor: z.string().default("900,662,1400,852"),
  fadeOutF: z.number().default(5),

  boxX: z.number().default(23),
  boxY: z.number().default(10),
  boxW: z.number().default(282),
  boxH: z.number().default(166),
  corTraco: z.string().default(KIN.bg),
  corPapel: z.string().default("#FFFFFF"),

  corpoF: z.number().default(10),

  trilhosF: z.array(z.number()).default([4, 7, 10]),

  vaosF: z.array(z.number()).default([14, 26, 38]),

  frentesF: z.array(z.number()).default([61, 64, 68]),

  abremF: z.array(z.number()).default([80, 98, 126]),

  puxadasPx: z.array(z.number()).default([176, 146, 116]),
  fichas: z.number().default(4),

  assentaF: z.number().default(134),
});
type Props = z.infer<typeof gaveteiroCrmSchema>;

const CAIXA_PADRAO: Caixa = [900, 662, 1400, 852];
const F_ABRE = 8;
const F_FRENTE = 9;

const Ficha: React.FC<{ x: number; y: number; cor: string; papel: string; headset: boolean }> = ({
  x, y, cor, papel, headset,
}) => {
  const cx = x + 14;
  const st = { fill: "none", stroke: cor, strokeWidth: 2.1, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <g>
      <rect x={x} y={y} width={28} height={34} rx={2} fill={papel} stroke={cor} strokeWidth={2.2} />
      <g {...st}>
        <circle cx={cx} cy={y + 13} r={5} />
        <path d={`M ${cx - 9} ${y + 29} a 9 9 0 0 1 18 0`} />
        {headset && (
          <>
            <path d={`M ${cx - 9.6} ${y + 13} a 9.6 9.6 0 0 1 19.2 0`} strokeWidth={2} />
            <path d={`M ${cx + 9.6} ${y + 13.6} q 1.8 6 -3.8 7.2`} strokeWidth={2} />
            <circle cx={cx - 9.6} cy={y + 13.6} r={1.9} fill={cor} stroke="none" />
          </>
        )}
      </g>
    </g>
  );
};

const Medidor: React.FC<{ cx: number; cy: number; r: number; t: number; cor: string }> = ({ cx, cy, r, t, cor }) => {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const pt = (deg: number, k: number) => `${cx + k * r * Math.cos(rad(deg))} ${cy - k * r * Math.sin(rad(deg))}`;
  const arco = `M ${pt(180, 1)} A ${r} ${r} 0 0 1 ${pt(0, 1)}`;
  const len = Math.PI * r;
  const ang = interpolate(t, [0, 1], [172, 34]);
  return (
    <g fill="none" stroke={cor} strokeLinecap="round">
      <path d={arco} strokeWidth={2.6} opacity={0.6} />
      <path d={arco} strokeWidth={6} opacity={0.26} strokeDasharray={len} strokeDashoffset={len * (ang / 180)} />
      {[180, 135, 90, 45, 0].map((a) => (
        <path key={a} d={`M ${pt(a, 0.74)} L ${pt(a, 0.99)}`} strokeWidth={2.4} opacity={0.8} />
      ))}
      <path d={`M ${cx} ${cy} L ${pt(ang, 0.84)}`} strokeWidth={3.8} />
      <circle cx={cx} cy={cy} r={4.2} fill={cor} stroke="none" />
    </g>
  );
};

export const MotionGaveteiroCRM: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);
  const F = p.impactFrame;

  const box = { x: p.boxX, y: p.boxY, w: p.boxW, h: p.boxH };
  const bcx = box.x + box.w / 2;
  const bcy = box.y + box.h / 2;

  const { shakeX, shakeY, pulse } = useImpact(frame, fps, F, { shake: 2.4, pulse: 0.09 });

  const perim = 2 * (box.w + box.h);
  const pCorpo = interpolate(frame, [0, p.corpoF], [0, 1], { ...clamp, easing: OUT });

  const raioR = interpolate(frame - F, [0, 6], [22, 84], { ...clamp, easing: OUT });
  const raioOp = interpolate(frame - F, [0, 2, 7], [0, 0.6, 0], clamp);
  const raioW = interpolate(frame - F, [0, 7], [3.6, 1.4], clamp);

  const lascas = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + 0.4;
    const s = spring({ frame: frame - F - (i % 3), fps, config: { damping: 15, mass: 0.4, stiffness: 130 } });
    const d = interpolate(s, [0, 1], [6, 44 + (i % 3) * 12]);
    return { x: bcx + Math.cos(a) * d, y: bcy + Math.sin(a) * d * 0.72, op: interpolate(s, [0, 0.2, 1], [0, 0.85, 0]), r: interpolate(s, [0, 1], [2.8, 1]) };
  });

  const assenta = interpolate(
    spring({ frame: frame - p.assentaF, fps, config: { damping: 12, mass: 0.5, stiffness: 210 } }),
    [0, 0.45, 1], [0, 1, 0], clamp);

  const gavetas = [0, 1, 2].map((k) => {
    const g = gavetaRect(k, box);
    const fEntra = p.frentesF[k] ?? 61 + k * 3;
    const fAbre = p.abremF[k] ?? 80 + k * 20;
    const entra = interpolate(frame, [fEntra, fEntra + F_FRENTE], [0, 1], { ...clamp, easing: SNAP });
    const op = interpolate(frame, [fEntra, fEntra + 5], [0, 1], clamp);
    const puxada = p.puxadasPx[k] ?? 150;
    const abre = interpolate(frame, [fAbre, fAbre + F_ABRE], [0, 1], { ...clamp, easing: SNAP });

    const blur = interpolate(frame, [fAbre, fAbre + 2, fAbre + 5, fAbre + F_ABRE], [0, 2.4, 5, 0], clamp);
    const dx = interpolate(entra, [0, 1], [46, 0]) + abre * puxada;
    return { k, g, op, dx, blur, abre, fAbre };
  });

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={[box.x, box.y, box.w, box.h]} intensity={0} scrimOp={0} shakeX={shakeX} shakeY={shakeY}>
        <defs>
          {gavetas.map(({ k, blur }) =>
            blur <= 0.15 ? null : (
              <filter key={k} id={`gcrm-mb-${k}`} x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation={`${blur} 0`} />
              </filter>
            ),
          )}
        </defs>

        <g
          opacity={fade}
          transform={`translate(${bcx} ${bcy}) scale(${1 + pulse + 0.014 * assenta}) translate(${-bcx} ${-bcy})`}
        >
          <rect
            x={box.x} y={box.y} width={box.w} height={box.h} rx={CAIXA_CRM.raio}
            fill="none" stroke={p.corTraco} strokeWidth={CAIXA_CRM.stroke}
            strokeDasharray={perim} strokeDashoffset={perim * (1 - pCorpo)}
          />

          <g opacity={pCorpo}>
            <rect x={box.x - 7} y={box.y - 1} width={box.w + 14} height={13} rx={2.5}
                  fill={p.corPapel} stroke={p.corTraco} strokeWidth={CAIXA_CRM.stroke} />
          </g>
          {[0.16, 0.84].map((k) => {
            const s2 = spring({ frame: frame - F, fps, config: { damping: 13, mass: 0.4, stiffness: 200 } });
            if (s2 <= 0.01) return null;
            const x = box.x + k * box.w;
            return (
              <path key={k} d={`M ${x} ${box.y + box.h} V ${box.y + box.h + 8 * Math.min(1, s2)}`}
                    stroke={p.corTraco} strokeWidth={3.4} strokeLinecap="round" opacity={Math.min(1, s2 * 1.6)} />
            );
          })}

          {[0, 1, 2].map((k) => {
            const g = gavetaRect(k, box);
            const f0 = p.trilhosF[k] ?? 4 + k * 3;
            const s = spring({ frame: frame - f0, fps, config: { damping: 13, mass: 0.4, stiffness: 200 } });
            if (s <= 0.01) return null;
            const y = g.y + g.h / 2;
            return (
              <g key={k} opacity={Math.min(1, s * 1.6)}>
                <path d={`M ${box.x} ${y} H ${box.x + 15 * Math.min(1, s)}`} stroke={p.corTraco} strokeWidth={2.6} strokeLinecap="round" />
                <path d={`M ${box.x + box.w} ${y} H ${box.x + box.w - 15 * Math.min(1, s)}`} stroke={p.corTraco} strokeWidth={2.6} strokeLinecap="round" />
              </g>
            );
          })}

          {[0, 1, 2].map((k) => {
            const g = gavetaRect(k, box);
            const f0 = p.vaosF[k] ?? 14 + k * 12;
            const u = interpolate(frame, [f0, f0 + 14], [0, 1], { ...clamp, easing: OUT });
            if (u <= 0.01) return null;
            const per = 2 * (g.w + g.h);
            return (
              <rect key={k} x={g.x} y={g.y} width={g.w} height={g.h} rx={2}
                    fill="none" stroke={p.corTraco} strokeWidth={1.8} opacity={0.36}
                    strokeDasharray={per} strokeDashoffset={per * (1 - u)} />
            );
          })}

          {gavetas.map(({ k, g, op, dx, blur, abre, fAbre }) => {
            if (op <= 0.01) return null;
            const conteudoOp = interpolate(frame, [fAbre + 2, fAbre + 7], [0, 1], clamp);
            const gx = g.x + dx;
            return (
              <g key={k} opacity={op} filter={blur > 0.15 ? `url(#gcrm-mb-${k})` : undefined}>
                <rect x={gx} y={g.y} width={g.w} height={g.h} rx={2} fill={p.corPapel} stroke="none" />
                <path
                  d={`M ${gx} ${g.y} H ${gx + g.w} V ${g.y + g.h} H ${gx}${abre < 0.03 ? " Z" : ""}`}
                  fill="none" stroke={p.corTraco} strokeWidth={2.6} strokeLinejoin="round"
                />
                <rect x={gx + g.w - 70} y={g.y + g.h / 2 - 3.6} width={52} height={7.2} rx={3.6}
                      fill={p.corTraco} />

                {conteudoOp > 0.01 && k < 2 &&
                  Array.from({ length: Math.max(0, p.fichas) }, (_, i) => {
                    const fi = interpolate(frame, [fAbre + 2 + i * 2, fAbre + 8 + i * 2], [0, 1], { ...clamp, easing: OUT });
                    if (fi <= 0.01) return null;
                    return (
                      <g key={i} opacity={fi} transform={`translate(0 ${interpolate(fi, [0, 1], [9, 0])})`}>
                        <Ficha x={gx + 20 + i * 38} y={g.y + (g.h - 34) / 2} cor={p.corTraco} papel={p.corPapel} headset={k === 1} />
                      </g>
                    );
                  })}

                {conteudoOp > 0.01 && k === 2 && (
                  <g opacity={conteudoOp}>
                    <Medidor
                      cx={gx + 68} cy={g.y + g.h - 4} r={34} cor={p.corTraco}
                      t={interpolate(frame, [fAbre + 2, fAbre + 9], [0, 1], { ...clamp, easing: OUT })}
                    />
                  </g>
                )}
              </g>
            );
          })}

          {raioOp > 0.005 && (
            <g opacity={raioOp} stroke={p.corTraco} strokeWidth={raioW} strokeLinecap="round">
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2 + 0.26;
                const k = 1 - (i % 3) * 0.13;
                return (
                  <path key={i}
                        d={`M ${bcx + Math.cos(a) * raioR * 0.55 * k} ${bcy + Math.sin(a) * raioR * 0.55 * k * 0.7}` +
                           ` L ${bcx + Math.cos(a) * raioR * k} ${bcy + Math.sin(a) * raioR * k * 0.7}`} />
                );
              })}
            </g>
          )}
          {lascas.map((l, i) =>
            l.op <= 0.01 ? null : (
              <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={p.corTraco} opacity={l.op * 0.8} />
            ),
          )}
        </g>
      </Palco>
    </AbsoluteFill>
  );
};

export const gaveteiroCrmDefaults: Props = {
  durF: 141,
  impactFrame: 12,
  transparent: true,
  anchor: "900,662,1400,852",
  fadeOutF: 5,
  boxX: 23, boxY: 10, boxW: 282, boxH: 166,
  corTraco: KIN.bg, corPapel: "#FFFFFF",
  corpoF: 10,
  trilhosF: [4, 7, 10],
  vaosF: [14, 26, 38],
  frentesF: [61, 64, 68],
  abremF: [80, 98, 126],
  puxadasPx: [176, 146, 116],
  fichas: 4,
  assentaF: 134,
};
