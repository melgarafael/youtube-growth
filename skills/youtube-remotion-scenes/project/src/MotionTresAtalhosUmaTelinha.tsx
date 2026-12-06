import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { CONVERGENCIA, convergir, useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const CAIXA_PADRAO: Caixa = [150, 330, 1270, 990];

const ZW = 1120;
const ZH = 660;
const NICHO_Y = 70;
const NICHO_H = 520;
const BANDA_CY = NICHO_Y + 100;
const ROTULO_CY = NICHO_Y + 212;
const PAINEL_Y = NICHO_Y + 300;
const CENTRO_X = ZW / 2;
const CENTRO_Y = ZH / 2;

const GlifoJanelas: React.FC<{ cx: number; cy: number; tam: number; cor: string }> = ({ cx, cy, tam, cor }) => (
  <g transform={`translate(${cx - tam / 2} ${cy - tam / 2}) scale(${tam / 24})`}>
    {[[3, 3], [13, 3], [3, 13], [13, 13]].map(([x, y], i) => (
      <rect key={i} x={x} y={y} width={8} height={8} rx={1.2} fill={cor} />
    ))}
  </g>
);

const GlifoComando: React.FC<{ cx: number; cy: number; tam: number; cor: string }> = ({ cx, cy, tam, cor }) => (
  <g
    transform={`translate(${cx - tam / 2} ${cy - tam / 2}) scale(${tam / 24})`}
    fill="none" stroke={cor} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"
  >
    <path d="M9 9 H15 V15 H9 Z" />
    <path d="M9 9 V6 A3 3 0 1 0 6 9 H9 Z" />
    <path d="M15 9 V6 A3 3 0 1 1 18 9 H15 Z" />
    <path d="M9 15 V18 A3 3 0 1 1 6 15 H9 Z" />
    <path d="M15 15 V18 A3 3 0 1 0 18 15 H15 Z" />
  </g>
);

export const Keycap: React.FC<{
  cx: number; cy: number; tam: number; press: number; cor: string; aresta: string;
  legenda?: string; corLegenda: string; corpoLegenda: number; children?: React.ReactNode;
}> = ({ cx, cy, tam, press, cor, aresta, legenda, corLegenda, corpoLegenda, children }) => (
  <g transform={`translate(0 ${press})`}>
    <rect
      x={cx - tam / 2} y={cy - tam / 2 + 6} width={tam} height={tam}
      rx={tam * 0.16} fill="#05070B" opacity={0.55}
    />
    <rect
      x={cx - tam / 2} y={cy - tam / 2} width={tam} height={tam}
      rx={tam * 0.16} fill={cor} stroke={aresta} strokeWidth={3}
    />
    {legenda ? (
      <text
        x={cx} y={cy} textAnchor="middle" dominantBaseline="central"
        fontFamily={SANS} fontWeight={800} fontSize={corpoLegenda} fill={corLegenda}
        letterSpacing={0.4}
      >
        {legenda}
      </text>
    ) : null}
    {children}
  </g>
);

export const Painel: React.FC<{
  x: number; y: number; w: number; h: number; cor: string; aresta: string; strokeW: number;

  brilho: number;
  cursorOp: number; corCursor: string;
}> = ({ x, y, w, h, cor, aresta, strokeW, brilho, cursorOp, corCursor }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={cor} stroke={aresta} strokeWidth={strokeW} />
    {brilho > 0.01 && (
      <rect x={x} y={y} width={w} height={h} rx={8} fill="none" stroke="#FFFFFF"
            strokeWidth={strokeW + 2.5} opacity={brilho} />
    )}
    {cursorOp > 0 && (
      <rect x={x + 26} y={y + 30} width={18} height={40} fill={corCursor} opacity={cursorOp} />
    )}
  </g>
);

export const tresAtalhosUmaTelinhaSchema = z.object({
  durF: z.number().default(372),
  impactFrame: z.number().default(348),
  transparent: z.boolean().optional(),
  anchor: z.string().default("150,330,1270,990"),

  scrim: z.number().nullable().default(null),
  scrimFallback: z.object({
    cx: z.number().default(37), cy: z.number().default(61),
    rx: z.number().default(76.7), ry: z.number().default(80.4),
    intensity: z.number().default(0.3),
  }).default({ cx: 37, cy: 61, rx: 76.7, ry: 80.4, intensity: 0.3 }),
  rotulos: z.array(z.string()).default(["Windows", "Mac", "Linux"]),
  corpoRotulo: z.number().default(48),
  teclasLinuxGravadas: z.array(z.string()).default(["Ctrl", "Alt", "T"]),
  corpoTeclaGravada: z.number().default(30),

  rotuloPowerShell: z.string().default(""),
  rotuloTerminal: z.string().default(""),
  rotuloEspaco: z.string().default(""),
  rotuloEnter: z.string().default(""),
  fW1: z.number().default(12),
  fW2: z.number().default(56),
  fPainel1: z.number().default(82),
  fAssenta1: z.number().default(100),
  fMac: z.number().default(156),
  fCmd: z.number().default(169),
  fEspaco: z.number().default(179),
  fPainel2: z.number().default(213),
  fEncaixa2: z.number().default(254),
  fLinux: z.number().default(307),
  fCtrl: z.number().default(322),
  fAlt: z.number().default(327),
  fT: z.number().default(334),
  fConvergeNasce: z.number().default(334),
  framesSuck: z.number().default(CONVERGENCIA.frames.b6_06),
  larguraNicho: z.number().default(340),
  gapNicho: z.number().default(40),
  keycap: z.number().default(120),
  keycapLinux: z.number().default(90),
  painelW: z.number().default(300),
  painelH: z.number().default(190),
  corKeycap: z.string().default(KIN.paper),
  corArestaKeycap: z.string().default(KIN.gold),
  corPainel: z.string().default(KIN.bg),
  corArestaPainel: z.string().default(KIN.cyan),
  corNicho: z.string().default(KIN.grid),

  corNichoLuz: z.string().default("#7C8695"),
  shake: z.number().default(2.4),
  hzCursor: z.number().default(1.5),
  crescePainelPct: z.number().default(12),
  fadeSaidaF: z.number().default(4),
});
type Props = z.infer<typeof tresAtalhosUmaTelinhaSchema>;

export const MotionTresAtalhosUmaTelinha: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeSaidaF);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: p.shake, pulse: CONVERGENCIA.pulse,
  });

  const t = convergir(frame, p.impactFrame, p.framesSuck);
  const convergindo = t > 0 && t < 1;

  const rackW = 3 * p.larguraNicho + 2 * p.gapNicho;
  const rackX = (ZW - rackW) / 2;
  const nichoX = (i: number) => rackX + i * (p.larguraNicho + p.gapNicho);
  const nichoCx = (i: number) => nichoX(i) + p.larguraNicho / 2;

  const nasce = (f0: number, dur = 7) =>
    interpolate(frame, [f0, f0 + dur], [0, 1], { ...clamp, easing: OUT });

  const afunda = (f0: number) =>
    interpolate(frame, [f0, f0 + 3], [0, 10], { ...clamp, easing: OUT }) -
    interpolate(frame, [f0 + 3, f0 + 10], [0, 6], { ...clamp, easing: SNAP });

  const recuo = (fLand: number) =>
    interpolate(
      spring({ frame: frame - fLand, fps, config: { damping: 9, mass: 0.5, stiffness: 240 } }),
      [0, 0.4, 1], [0, -9, 0], { extrapolateLeft: "clamp" },
    );

  const semiciclo = Math.max(1, Math.round(fps / (2 * p.hzCursor)));
  const cursorOp = (f0: number) => {
    if (f0 < 0 || frame < f0) return 0;
    return (frame - f0) % (2 * semiciclo) < semiciclo ? 1 : 0.35;
  };

  const nichoIn = (i: number) => interpolate(frame, [i * 3, i * 3 + 6], [0, 1], clamp);

  const palcoVivo = interpolate(frame, [p.fConvergeNasce, p.fConvergeNasce + 10], [1, 0], clamp);

  const painelOcultoY = BANDA_CY + p.keycap / 2 - p.painelH;

  const desliza1 = interpolate(frame, [p.fPainel1, p.fAssenta1], [0, 1], { ...clamp, easing: SUCK });
  const desliza2 = interpolate(frame, [p.fPainel2, p.fEncaixa2], [0, 1], { ...clamp, easing: SUCK });

  const nasce3 = nasce(p.fT, 5);
  const piscaEncaixe = interpolate(
    frame, [p.fEncaixa2, p.fEncaixa2 + 2, p.fEncaixa2 + 9], [0, 1, 0], clamp,
  );

  const piscaPico = interpolate(
    frame, [p.impactFrame - 2, p.impactFrame, p.impactFrame + 8], [0, 1, 0], clamp,
  );

  const fusao = 1 + interpolate(t, [0.55, 1], [0, 0.5], clamp);

  const painelDe = (i: number) => {
    const vivo = i === 0 ? desliza1 > 0 : i === 1 ? desliza2 > 0 : nasce3 > 0;
    if (!vivo) return null;
    const desliza = i === 0 ? desliza1 : i === 1 ? desliza2 : 1;
    const land = i === 0 ? p.fAssenta1 : i === 1 ? p.fEncaixa2 : p.fT;
    const x0 = nichoCx(i) - p.painelW / 2;
    const y0 = interpolate(desliza, [0, 1], [painelOcultoY, PAINEL_Y], clamp) + recuo(land);
    const xf = CENTRO_X - p.painelW / 2;
    const yf = CENTRO_Y - p.painelH / 2;
    return {
      i,
      x: interpolate(t, [0, 1], [x0, xf], clamp),
      y: interpolate(t, [0, 1], [y0, yf], clamp),
      dx: xf - x0,
      dy: yf - y0,

      op: i === 1 ? 1 : interpolate(t, [0, 0.82, 1], [1, 1, 0], clamp) * (i === 2 ? nasce3 : 1),
      escala: i === 2 ? interpolate(nasce3, [0, 1], [0.6, 1], clamp) : 1,

      cresce: i === 1 ? fusao * (1 + (pulse / CONVERGENCIA.pulse) * (p.crescePainelPct / 100)) : 1,
      recorta: i !== 2 && frame < p.fConvergeNasce,

      cursorF: i === 0 ? p.fAssenta1 : i === 1 ? (frame >= p.impactFrame ? p.impactFrame : p.fEncaixa2) : -1,
      brilho: i === 1 ? Math.max(piscaEncaixe, piscaPico) : 0,
    };
  };

  const legenda = (i: number) => {
    if (i === 0) return frame >= p.fPainel1 ? p.rotuloPowerShell : "";
    if (i === 1) {
      if (frame >= p.fEncaixa2) return p.rotuloEnter;
      if (frame >= p.fPainel2) return p.rotuloTerminal;
      if (frame >= p.fEspaco) return p.rotuloEspaco;
    }
    return "";
  };

  const foco: [number, number, number, number] = [rackX, NICHO_Y, rackW, NICHO_H];
  const centroAbs = { x: caixa[0] + CENTRO_X, y: caixa[1] + CENTRO_Y };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco
        caixa={caixa} foco={foco} intensity={p.scrim ?? 0} margem={[16, 16]}
        shakeX={shakeX} shakeY={shakeY}
      >
        <defs>
          {[0, 1].map((i) => (
            <clipPath key={i} id={`b606nicho${i}`}>
              <rect
                x={nichoX(i) - 10} y={BANDA_CY + p.keycap / 2}
                width={p.larguraNicho + 20} height={NICHO_H}
              />
            </clipPath>
          ))}
        </defs>

        <g opacity={fade * palcoVivo}>
          {[0, 1, 2].map((i) => {
            const e = nichoIn(i);
            if (e <= 0) return null;
            return (
              <g key={i} opacity={e}>
                <rect
                  x={nichoX(i)} y={NICHO_Y} width={p.larguraNicho} height={NICHO_H}
                  rx={12} fill="none" stroke={p.corNicho} strokeWidth={2}
                />
                <rect
                  x={nichoX(i) + 4} y={NICHO_Y + 4} width={p.larguraNicho - 8} height={NICHO_H - 8}
                  rx={9} fill="none" stroke={p.corNichoLuz} strokeWidth={1.5} opacity={0.5 * e}
                />
              </g>
            );
          })}
        </g>

        <g opacity={fade * palcoVivo}>
          {nasce(p.fW1) > 0 && (
            <g opacity={nasce(p.fW1)}
               transform={`translate(${nichoCx(0)} ${BANDA_CY}) scale(${interpolate(nasce(p.fW1), [0, 1], [0.6, 1], clamp)}) translate(${-nichoCx(0)} ${-BANDA_CY})`}>
              <Keycap
                cx={nichoCx(0)} cy={BANDA_CY} tam={p.keycap} press={afunda(p.fW2)}
                cor={p.corKeycap} aresta={p.corArestaKeycap}
                corLegenda={p.corPainel} corpoLegenda={p.corpoTeclaGravada}
              >
                <GlifoJanelas cx={nichoCx(0)} cy={BANDA_CY} tam={p.keycap * 0.52} cor={p.corPainel} />
              </Keycap>
            </g>
          )}
          {nasce(p.fMac) > 0 && (() => {
            const n = nasce(p.fMac);
            const parX = nichoX(1) + (p.larguraNicho - (p.keycap + 12 + 180)) / 2;
            const capCx = parX + p.keycap / 2;
            const barraX = parX + p.keycap + 12;
            const press = afunda(p.fCmd);
            const pressBarra = afunda(p.fEspaco);
            return (
              <g opacity={n}
                 transform={`translate(${nichoCx(1)} ${BANDA_CY}) scale(${interpolate(n, [0, 1], [0.6, 1], clamp)}) translate(${-nichoCx(1)} ${-BANDA_CY})`}>
                <Keycap
                  cx={capCx} cy={BANDA_CY} tam={p.keycap} press={press}
                  cor={p.corKeycap} aresta={p.corArestaKeycap}
                  corLegenda={p.corPainel} corpoLegenda={p.corpoTeclaGravada}
                >
                  <GlifoComando cx={capCx} cy={BANDA_CY} tam={p.keycap * 0.5} cor={p.corPainel} />
                </Keycap>
                {nasce(p.fEspaco, 5) > 0 && (
                  <g opacity={nasce(p.fEspaco, 5)} transform={`translate(0 ${pressBarra})`}>
                    <rect x={barraX} y={BANDA_CY + 12} width={180} height={60} rx={10}
                          fill="#05070B" opacity={0.55} />
                    <rect x={barraX} y={BANDA_CY + 6} width={180} height={60} rx={10}
                          fill={p.corKeycap} stroke={p.corArestaKeycap} strokeWidth={3} />
                  </g>
                )}
              </g>
            );
          })()}
          {nasce(p.fLinux) > 0 && (() => {
            const n = nasce(p.fLinux);
            const fileiraW = 3 * p.keycapLinux + 2 * 20;
            const x0 = nichoX(2) + (p.larguraNicho - fileiraW) / 2;
            const fs = [p.fCtrl, p.fAlt, p.fT];
            return (
              <g opacity={n}
                 transform={`translate(${nichoCx(2)} ${BANDA_CY}) scale(${interpolate(n, [0, 1], [0.6, 1], clamp)}) translate(${-nichoCx(2)} ${-BANDA_CY})`}>
                {p.teclasLinuxGravadas.slice(0, 3).map((tecla, k) => (
                  <Keycap
                    key={k}
                    cx={x0 + p.keycapLinux / 2 + k * (p.keycapLinux + 20)} cy={BANDA_CY}
                    tam={p.keycapLinux} press={afunda(fs[k])}
                    cor={p.corKeycap} aresta={p.corArestaKeycap}
                    legenda={tecla} corLegenda={p.corPainel} corpoLegenda={p.corpoTeclaGravada}
                  />
                ))}
              </g>
            );
          })()}

          {[p.fW1, p.fMac, p.fLinux].map((f0, i) => {
            const n = nasce(f0);
            if (n <= 0) return null;
            return (
              <text
                key={i} x={nichoCx(i)} y={ROTULO_CY} textAnchor="middle" dominantBaseline="central"
                fontFamily={SANS} fontWeight={800} fontSize={p.corpoRotulo}
                fill={p.corArestaKeycap} opacity={n}
                stroke="#05070B" strokeWidth={6} paintOrder="stroke" strokeLinejoin="round"
                letterSpacing={0.6}
              >
                {p.rotulos[i] ?? ""}
              </text>
            );
          })}
        </g>

        {[0, 1, 2].map((i) => {
          const s = painelDe(i);
          if (!s) return null;
          const escala = s.escala * s.cresce;
          const corpo = (
            <Painel
              x={s.x} y={s.y} w={p.painelW} h={p.painelH}
              cor={p.corPainel} aresta={p.corArestaPainel} strokeW={2}
              brilho={s.brilho} cursorOp={cursorOp(s.cursorF)} corCursor={p.corKeycap}
            />
          );
          const cx = s.x + p.painelW / 2;
          const cy = s.y + p.painelH / 2;
          return (
            <g key={i} opacity={fade * s.op} clipPath={s.recorta ? `url(#b606nicho${i})` : undefined}>
              {convergindo && i !== 1 && [2, 1].map((k) => (
                <g key={k} opacity={0.15}
                   transform={`translate(${-s.dx * 0.055 * k} ${-s.dy * 0.055 * k})`}>
                  {corpo}
                </g>
              ))}
              <g transform={`translate(${cx} ${cy}) scale(${escala}) translate(${-cx} ${-cy})`}>
                {corpo}
              </g>
              {legenda(i) !== "" && (
                <text
                  x={cx} y={s.y + p.painelH + 32} textAnchor="middle" dominantBaseline="central"
                  fontFamily={SANS} fontWeight={600} fontSize={p.corpoTeclaGravada}
                  fill={KIN.ink} stroke="#05070B" strokeWidth={5} paintOrder="stroke"
                >
                  {legenda(i)}
                </text>
              )}
            </g>
          );
        })}
      </Palco>

      <div style={{ position: "absolute", left: centroAbs.x, top: centroAbs.y, width: 0, height: 0 }}>
        <Ricochet
          frame={frame} fps={fps} impactFrame={p.impactFrame}
          colors={[p.corArestaPainel, p.corKeycap]}
          count={CONVERGENCIA.ricochetN} spread={CONVERGENCIA.ricochetSpread}
        />
      </div>
      <FlashLocal
        x={centroAbs.x} y={centroAbs.y} r={210}
        opacity={flash * fade} color={p.corArestaPainel}
      />
    </AbsoluteFill>
  );
};

export const tresAtalhosUmaTelinhaDefaults: Props = {
  durF: 372,
  impactFrame: 348,
  transparent: true,
  anchor: "150,330,1270,990",
  scrim: null,
  scrimFallback: { cx: 37, cy: 61, rx: 76.7, ry: 80.4, intensity: 0.3 },
  rotulos: ["Windows", "Mac", "Linux"],
  corpoRotulo: 48,
  teclasLinuxGravadas: ["Ctrl", "Alt", "T"],
  corpoTeclaGravada: 30,
  rotuloPowerShell: "",
  rotuloTerminal: "",
  rotuloEspaco: "",
  rotuloEnter: "",
  fW1: 12,
  fW2: 56,
  fPainel1: 82,
  fAssenta1: 100,
  fMac: 156,
  fCmd: 169,
  fEspaco: 179,
  fPainel2: 213,
  fEncaixa2: 254,
  fLinux: 307,
  fCtrl: 322,
  fAlt: 327,
  fT: 334,
  fConvergeNasce: 334,
  framesSuck: CONVERGENCIA.frames.b6_06,
  larguraNicho: 340,
  gapNicho: 40,
  keycap: 120,
  keycapLinux: 90,
  painelW: 300,
  painelH: 190,
  corKeycap: KIN.paper,
  corArestaKeycap: KIN.gold,
  corPainel: KIN.bg,
  corArestaPainel: KIN.cyan,
  corNicho: KIN.grid,
  corNichoLuz: "#7C8695",
  shake: 2.4,
  hzCursor: 1.5,
  crescePainelPct: 12,
  fadeSaidaF: 4,
};
