import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, clamp, useImpact, Ricochet, GlowDefs } from "./fx";

export const aPilhaAtravessadaSchema = z.object({
  durF: z.number().default(150),
  transparent: z.boolean().default(true),
  impactFrame: z.number().default(86),
  zonaX: z.number().default(330),
  zonaY: z.number().default(300),
  zonaW: z.number().default(280),
  zonaH: z.number().default(700),
  nDouradas: z.number().default(7),
  nCinzas: z.number().default(3),
  placaW: z.number().default(240),
  placaH: z.number().default(58),
  vao: z.number().default(6),
  entradaF: z.number().default(8),
  staggerF: z.number().default(5),
  cinzaF: z.number().default(52),
  pinoDescidaF: z.number().default(8),
  haloStartF: z.number().default(92),
  haloStepF: z.number().default(4),
  fadeInF: z.number().default(5),
  fadeOutF: z.number().default(12),
  scrimOp: z.number().default(0.66),
  corPlaca: z.string().default(KIN.gold),
  corPino: z.string().default(KIN.cyan),
  corCinza: z.string().default("#3A3F48"),
  corFundo: z.string().default(KIN.bg),
});
export type APilhaAtravessadaProps = z.infer<typeof aPilhaAtravessadaSchema>;
export const aPilhaAtravessadaDefaults: APilhaAtravessadaProps =
  aPilhaAtravessadaSchema.parse({});

const G = 40;
const glifo = (i: number, cor: string, op: number) => {
  const s = { stroke: cor, strokeWidth: 2.6, fill: "none", opacity: op } as const;
  switch (i) {
    case 0:
      return (<g {...s}><rect x={5} y={11} width={30} height={7} rx={2} /><rect x={5} y={23} width={30} height={7} rx={2} /></g>);
    case 1:
      return (<g {...s}><path d="M4 30 A16 16 0 0 1 36 30" /><circle cx={26} cy={22} r={3.4} fill={cor} /></g>);
    case 2:
      return (<g {...s}>{[0, 1, 2].map((r) => [0, 1, 2].map((c) => (<rect key={`${r}${c}`} x={5 + c * 11} y={5 + r * 11} width={8} height={8} rx={1.5} />)))}</g>);
    case 3:
      return (<g {...s}><path d="M4 8 H36 L24 22 V33 L16 33 V22 Z" /></g>);
    case 4:
      return (<g {...s}><rect x={4} y={16} width={12} height={12} rx={2} /><rect x={14} y={8} width={12} height={12} rx={2} /><rect x={24} y={20} width={12} height={12} rx={2} /></g>);
    case 5:
      return (<g {...s}><rect x={5} y={7} width={30} height={26} rx={3} /><path d="M11 17 h18 M11 24 h11" /></g>);
    case 6:
      return (<g {...s}><path d="M6 6 H23 L35 19 L22 33 L6 18 Z" /><circle cx={13} cy={13} r={3} /></g>);
    default:
      return (<g {...s}><circle cx={10} cy={20} r={3} fill={cor} /><circle cx={20} cy={20} r={3} fill={cor} /><circle cx={30} cy={20} r={3} fill={cor} /></g>);
  }
};

const mix = (a: number[], b: number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
const hex2 = (h: string): number[] => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const MotionAPilhaAtravessada: React.FC<APilhaAtravessadaProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = p.impactFrame;
  const total = p.nDouradas + p.nCinzas;

  const fade = interpolate(
    f,
    [0, p.fadeInF, p.durF - p.fadeOutF, p.durF - 2],
    [0, 1, 1, 0],
    clamp,
  );

  const { flash, shakeY, pulse } = useImpact(f, fps, imp, { shake: 6, flashDur: 6, pulse: 0.1 });

  const passo = p.placaH + p.vao;
  const alturaPilha = total * p.placaH + (total - 1) * p.vao;
  const baseY = p.zonaY + (p.zonaH - alturaPilha) / 2 + alturaPilha - p.placaH;
  const eixoX = p.zonaX + p.zonaW / 2;

  const cinza = hex2(p.corCinza);
  const ouro = hex2(p.corPlaca);

  const topoZona = p.zonaY + 2;
  const fimZona = p.zonaY + p.zonaH - 8;
  const d0 = imp - p.pinoDescidaF;
  const pontaY = interpolate(f, [d0, imp], [topoZona, fimZona], { ...clamp, easing: SUCK });

  const placas = Array.from({ length: total }, (_, i) => {
    const ehCinza = i >= p.nDouradas;
    const start = ehCinza
      ? p.cinzaF + (i - p.nDouradas) * p.staggerF
      : p.entradaF + i * p.staggerF;
    const t = f - start;
    if (t < -1) return null;

    const sp = spring({ frame: t, fps, config: { damping: 10, mass: 0.5, stiffness: 150 } });
    const dy = (1 - sp) * 96;
    const ent = interpolate(t, [0, 7], [0, 1], { ...clamp, easing: SUCK });
    const esc = 0.74 + 0.26 * ent;

    const sinal = i % 2 === 0 ? 1 : -1;
    const desvio = sinal * (6 + ((i * 13) % 5));
    const gira = sinal * (0.6 + ((i * 7) % 3) * 0.3);

    const snap = interpolate(f, [imp, imp + 5], [0, 1], { ...clamp, easing: SUCK });
    const ric = f >= imp ? Math.sin((f - imp) * 0.9) * 8 * Math.exp(-(f - imp) / 7) * sinal : 0;
    const dx = desvio * (1 - snap) + ric;
    const rot = gira * (1 - snap);

    const centroY = baseY - i * passo + p.placaH / 2;
    const acende = ehCinza
      ? interpolate(pontaY, [centroY - 26, centroY + 8], [0, 1], clamp)
      : 1;
    const borda = mix(cinza, ouro, acende);
    const tinta = 0.45 + 0.49 * (ehCinza ? acende : 1);

    const hs = p.haloStartF + i * p.haloStepF;
    const halo = interpolate(f, [hs, hs + 4, hs + 11], [0, 1, 0], clamp);

    return { i, ehCinza, ent, esc, dy, dx, rot, borda, tinta, halo, top: baseY - i * passo };
  });

  const visiveis = placas.reduce((a, pl) => a + (pl ? pl.ent : 0), 0);
  const topoPilha = baseY + p.placaH - visiveis * passo;
  const scrimTop = Math.max(p.zonaY, topoPilha - 34);
  const scrimH = Math.min(p.zonaY + p.zonaH, baseY + p.placaH + 34) - scrimTop;

  const vel = Math.abs(
    interpolate(f + 1, [d0, imp], [topoZona, fimZona], { ...clamp, easing: SUCK }) - pontaY,
  );
  const borrao = Math.min(14, vel * 0.16);
  const respira = f >= imp + 6 ? 1 + 0.06 * Math.sin((f - imp - 6) * 0.19) : 1;
  const pinoVis = f >= d0 ? 1 : 0;
  const rastro = f < imp ? 260 : 0;

  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <svg width={0} height={0}><defs><GlowDefs id="pilhaGlow" std={5} /></defs></svg>

      <div
        style={{
          position: "absolute",
          left: p.zonaX, top: scrimTop, width: p.zonaW, height: scrimH,
          background: `radial-gradient(74% 60% at 50% 50%, ${p.corFundo} 0%, ${p.corFundo} 42%, rgba(11,13,18,0) 100%)`,
          opacity: p.scrimOp * fade * Math.min(1, visiveis),
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: `inset(${p.zonaY}px ${1920 - (p.zonaX + p.zonaW)}px ${1080 - (p.zonaY + p.zonaH)}px ${p.zonaX}px)`,
        }}
      >
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${shakeY}px)`, opacity: fade }}>
        {placas.map((pl) =>
          pl === null ? null : (
            <div
              key={pl.i}
              style={{
                position: "absolute",
                left: eixoX - p.placaW / 2 + pl.dx,
                top: pl.top + pl.dy,
                width: p.placaW,
                height: p.placaH,
                opacity: pl.ent,
                transform: `scale(${pl.esc * (1 + pulse * 0.5)}) rotate(${pl.rot}deg)`,
                borderRadius: 7,
                border: `2.6px solid ${pl.borda}`,
                background: `rgba(14,18,26,${0.9 * pl.tinta + 0.06})`,
                boxShadow: `0 0 ${8 + pl.halo * 14}px rgba(77,208,225,${pl.halo * 0.85}), inset 0 0 ${8 + pl.halo * 20}px rgba(77,208,225,${pl.halo * 0.55})`,
                display: "flex",
                alignItems: "center",
                paddingLeft: 16,
                boxSizing: "border-box",
              }}
            >
              <svg width={G} height={G} viewBox={`0 0 ${G} ${G}`}>
                {glifo(pl.i, pl.borda, 0.55 + 0.45 * pl.tinta)}
              </svg>
              <div
                style={{
                  marginLeft: 14,
                  flex: 1,
                  height: 10,
                  borderRadius: 5,
                  background: `linear-gradient(90deg, ${pl.borda}55, ${pl.borda}18)`,
                  opacity: 0.55 + 0.45 * pl.halo,
                }}
              />
            </div>
          ),
        )}

        {pinoVis === 1 && (
          <div
            style={{
              position: "absolute",
              left: eixoX - 4,
              top: f < imp ? Math.max(topoZona + 24, pontaY - rastro) : topoZona,
              width: 8,
              height: f < imp ? pontaY - Math.max(topoZona + 24, pontaY - rastro) : fimZona - topoZona,
              transform: `scaleX(${respira})`,
              borderRadius: 4,
              background: `linear-gradient(180deg, rgba(77,208,225,0.05), ${p.corPino})`,
              boxShadow: `0 0 13px ${p.corPino}, 0 0 24px rgba(77,208,225,0.45)`,
              filter: borrao > 0.4 ? `blur(${borrao}px)` : undefined,
            }}
          />
        )}

        {f >= imp &&
          placas.map((pl) =>
            pl === null ? null : (
              <div
                key={`n${pl.i}`}
                style={{
                  position: "absolute",
                  left: eixoX - 7,
                  top: pl.top + p.placaH / 2 - 7,
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: p.corPino,
                  opacity: 0.55 + 0.45 * pl.halo,
                  boxShadow: `0 0 ${10 + pl.halo * 12}px ${p.corPino}`,
                }}
              />
            ),
          )}

        <div style={{ position: "absolute", left: eixoX, top: p.zonaY + p.zonaH - 120, width: 0, height: 0 }}>
          <Ricochet frame={f} fps={fps} impactFrame={imp} colors={[p.corPino, p.corPlaca]} count={10} spread={34} />
        </div>
      </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: p.zonaX, top: p.zonaY, width: p.zonaW, height: p.zonaH,
          background: `radial-gradient(60% 50% at 50% 58%, rgba(255,255,255,0.95), rgba(77,208,225,0) 72%)`,
          opacity: flash * fade,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
