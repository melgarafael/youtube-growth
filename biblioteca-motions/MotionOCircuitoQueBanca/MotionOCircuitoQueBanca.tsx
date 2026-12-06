import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

const SANS = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;

const Y_AX = 288;
const NL = { cx: 110, cy: Y_AX, r: 40 };
const NM = { x: 254, y: 244, w: 120, h: 88 };
const NR = { cx: 560, cy: Y_AX, w: 76, h: 96 };
const ST = { cx: 314, w: 106, h: 13, pitch: 15, base: 236 };
const ARC = { x0: NR.cx, y0: 336, cx: 307, cy: 440, x1: NL.cx, y1: 328 };

const fichaY = (i: number) => ST.base - ST.h - i * ST.pitch;

const noAnel = (u: number): [number, number] => {
  if (u < 0.24) return [NL.cx + ((NM.x + NM.w) - NL.cx) * (u / 0.24), Y_AX];
  if (u < 0.5) return [NM.x + NM.w + (NR.cx - (NM.x + NM.w)) * ((u - 0.24) / 0.26), Y_AX];
  const t = (u - 0.5) / 0.5;
  const m = 1 - t;
  return [
    m * m * ARC.x0 + 2 * m * t * ARC.cx + t * t * ARC.x1,
    m * m * ARC.y0 + 2 * m * t * ARC.cy + t * t * ARC.y1,
  ];
};

export const oCircuitoQueBancaSchema = z.object({
  durF: z.number().int().default(348),
  transparent: z.boolean().default(true),
  impactFrame: z.number().int().default(12),

  bMes: z.number().int().default(35),
  bGraca: z.number().int().default(113),
  bRepete: z.number().int().default(172),
  bPatroc: z.number().int().default(209),
  bMoeda: z.number().int().default(226),
  bAposta: z.number().int().default(253),
  bPico: z.number().int().default(299),
  fechoF: z.number().int().default(9),

  nFichas: z.number().int().default(12),
  afunda: z.number().default(8),

  rotConta: z.string().default(""),
  rotGraca: z.string().default(""),
  rotPatroc: z.string().default(""),

  scrimOp: z.number().default(0),
  zonaX: z.number().default(20),
  zonaY: z.number().default(20),
  zonaW: z.number().default(620),
  zonaH: z.number().default(420),
  fadeL: z.number().default(70),
  fadeR: z.number().default(70),
  fadeT: z.number().default(64),
  fadeB: z.number().default(66),

  fadeInF: z.number().int().default(4),
  fadeOutF: z.number().int().default(10),

  corCorpo: z.string().default(KIN.gold),
  corConta: z.string().default(KIN.cyan),
  corPlaca: z.string().default("#070910"),
});

export const oCircuitoQueBancaDefaults: z.infer<typeof oCircuitoQueBancaSchema> =
  oCircuitoQueBancaSchema.parse({});

export const MotionOCircuitoQueBanca: React.FC<z.infer<typeof oCircuitoQueBancaSchema>> = ({
  durF, transparent, impactFrame, bMes, bGraca, bRepete, bPatroc, bMoeda, bAposta, bPico,
  fechoF, nFichas, afunda, rotConta, rotGraca, rotPatroc, scrimOp, zonaX, zonaY, zonaW, zonaH,
  fadeL, fadeR, fadeT, fadeB, fadeInF, fadeOutF, corCorpo, corConta, corPlaca,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ip = (f: number, r: number[], o: number[], e?: (n: number) => number) =>
    interpolate(f, r, o, e ? { ...clamp, easing: e } : clamp);

  const fecho = bPico + fechoF;
  const alfa =
    ip(frame, [0, fadeInF], [0.4, 1]) * ip(frame, [durF - fadeOutF, durF - 3], [1, 0]);

  const imp = useImpact(frame, fps, fecho, { shake: 3, flashDur: 9, pulse: 0.1 });
  const G = "url(#cqb-glow)";

  const fichas = Array.from({ length: nFichas }, (_, i) => {
    const s = impactFrame + i * 2;
    const p = ip(frame, [s, s + 10], [0, 1], SUCK);
    const v = ip(frame, [s, s + 5, s + 10], [0, 1, 0]);
    return { i, p, blur: v * 7, y: fichaY(i) - (1 - p) * 150, op: ip(frame, [s - 1, s + 1], [0, 1]) };
  });

  const carga = ip(frame, [impactFrame, impactFrame + nFichas * 2 + 10], [0, 1], OUT);
  const alivio = ip(frame, [bMoeda + 18, bMoeda + 32], [0, 1], SNAP);
  const sink = afunda * carga * (1 - alivio);

  const pisca = frame >= bRepete && frame < bRepete + 8 ? (Math.floor((frame - bRepete) / 2) % 2 ? 1 : 0.35) : 1;
  const dash = frame >= bMes ? 1 : 0;

  const voo = ip(frame, [bGraca, bGraca + 12], [0, 1], OUT);
  const blocoX = NM.x + NM.w / 2 + (NR.cx - (NM.x + NM.w / 2)) * voo;
  const blocoOp = ip(frame, [bGraca - 3, bGraca, bGraca + 12, bGraca + 22], [0, 1, 1, 0]);
  const blocoBlur = ip(frame, [bGraca, bGraca + 4, bGraca + 12], [0, 11, 0]);
  const encaixe = ip(frame, [bGraca + 6, bGraca + 12], [0, 1], SNAP);
  const blocoEsc = ip(frame, [bGraca + 7, bGraca + 12], [1, 0.16], SUCK);
  const pGraca = ip(frame, [bGraca + 6, bGraca + 12], [0, 1], SNAP);

  const acende = ip(frame, [bPatroc, bPatroc + 10], [0, 1], OUT);
  const pPatroc = ip(frame, [bPatroc + 4, bPatroc + 12], [0, 1], SNAP);
  const moeda = ip(frame, [bMoeda, bMoeda + 18], [0, 1], SUCK);
  const moedaOp = ip(frame, [bMoeda, bMoeda + 2, bMoeda + 15, bMoeda + 18], [0, 1, 1, 0]);
  const grossura = 6 + 5 * ip(frame, [bAposta, bAposta + 8], [0, 1], OUT);
  const pulsoE = frame >= bAposta ? 0.55 + 0.45 * Math.sin((frame - bAposta) * 0.22) : 0;

  const LARC = 760;
  const volta = ip(frame, [bPico, fecho], [0, 1], OUT);
  const anelVivo = frame >= fecho;
  const corre = ((frame - fecho) % 60) / 60;
  const [px, py] = noAnel(corre);

  const pConta = ip(frame, [impactFrame + 2, impactFrame + 12], [0, 1], SNAP);
  const topoPilha = fichaY(nFichas - 1) + (1 - carga) * 150 + sink;

  const Pilula: React.FC<{
    x: number; y: number; txt: string; p: number; cor: string; fs: number; peso: number;
  }> = ({ x, y, txt, p, cor, fs, peso }) =>
    p <= 0.01 || txt === "" ? null : (
      <div
        style={{
          position: "absolute", left: x, top: y,
          transform: `translate(-50%,-50%) scale(${0.72 + 0.28 * p})`,
          opacity: Math.min(1, p * 1.4),
          padding: "9px 18px", borderRadius: 10,
          background: corPlaca, border: `2px solid ${cor}`,
          boxShadow: `0 0 13px rgba(0,0,0,0.88), 0 0 11px ${cor}55`,
          color: cor, fontFamily: SANS, fontWeight: peso, fontSize: fs,
          lineHeight: 1.1, whiteSpace: "nowrap", letterSpacing: peso >= 800 ? 1 : 0,
        }}
      >
        {txt}
      </div>
    );

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      {scrimOp > 0 && (
        <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={fadeL} fadeR={fadeR}
                  fadeT={fadeT} fadeB={fadeB} op={scrimOp * alfa} />
      )}
      <AbsoluteFill
        style={{ opacity: alfa, transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs>
            <GlowDefs id="cqb-glow" std={3.2} />
          </defs>

          <g>
            <line x1={NL.cx + NL.r} y1={Y_AX} x2={NM.x} y2={Y_AX}
                  stroke={corPlaca} strokeWidth={grossura + 10} strokeLinecap="round" />
            <line x1={NL.cx + NL.r} y1={Y_AX} x2={NM.x} y2={Y_AX}
                  stroke={corCorpo} strokeWidth={grossura}
                  strokeOpacity={0.35 + 0.65 * acende * (0.55 + 0.45 * pulsoE)}
                  strokeLinecap="round" />
            <line x1={NM.x + NM.w} y1={Y_AX} x2={NR.cx - NR.w / 2} y2={Y_AX}
                  stroke={corPlaca} strokeWidth={16} strokeLinecap="round" />
            <line x1={NM.x + NM.w} y1={Y_AX} x2={NR.cx - NR.w / 2} y2={Y_AX}
                  stroke={corCorpo} strokeWidth={7}
                  strokeOpacity={0.45 + 0.55 * Math.min(1, voo)} strokeLinecap="round" />
            {volta > 0.001 && (
              <>
                <path d={`M${ARC.x0} ${ARC.y0} Q${ARC.cx} ${ARC.cy} ${ARC.x1} ${ARC.y1}`}
                      fill="none" stroke={corPlaca} strokeWidth={18} strokeLinecap="round"
                      strokeDasharray={LARC} strokeDashoffset={LARC * (1 - volta)} />
                <path d={`M${ARC.x0} ${ARC.y0} Q${ARC.cx} ${ARC.cy} ${ARC.x1} ${ARC.y1}`}
                      fill="none" stroke={KIN.green} strokeWidth={7} strokeLinecap="round"
                      strokeDasharray={LARC} strokeDashoffset={LARC * (1 - volta)} filter={G} />
              </>
            )}
          </g>

          <g>
            <circle cx={NL.cx} cy={NL.cy} r={NL.r + 5} fill={corPlaca} opacity={0.94} />
            <circle cx={NL.cx} cy={NL.cy} r={NL.r} fill="none" stroke={corCorpo}
                    strokeWidth={4} strokeOpacity={0.3 + 0.7 * acende}
                    filter={acende > 0.1 ? G : undefined} />
            <circle cx={NL.cx} cy={NL.cy} r={NL.r * 0.52} fill={corCorpo}
                    opacity={0.1 + 0.8 * acende} filter={G} />
            {moedaOp > 0.01 && (
              <g style={{ filter: `blur(${(1 - Math.abs(0.5 - moeda) * 2) * 5}px)` }}>
                <circle cx={NL.cx + (ST.cx - NL.cx) * moeda}
                        cy={Y_AX + (fichaY(0) + 6 - Y_AX) * Math.pow(moeda, 2)}
                        r={16} fill={corCorpo} opacity={moedaOp} filter={G} />
              </g>
            )}
          </g>

          <g transform={`translate(0 ${sink})`}>
            <rect x={NM.x - 5} y={NM.y - 5} width={NM.w + 10} height={NM.h + 10} rx={16}
                  fill={corPlaca} opacity={0.94} />
            <rect x={NM.x} y={NM.y} width={NM.w} height={NM.h} rx={12} fill="none"
                  stroke={corCorpo} strokeWidth={4} filter={G} />
            {[0, 1, 2].map((k) => (
              <rect key={k} x={NM.x + 18} y={NM.y + 20 + k * 20} width={NM.w - 36 - k * 14}
                    height={8} rx={4} fill={corCorpo} opacity={0.42 + 0.2 * k} />
            ))}
          </g>

          <g transform={`translate(0 ${sink})`} opacity={pisca}>
            <rect x={ST.cx - ST.w / 2 - 7} y={fichaY(nFichas - 1) - 7}
                  width={ST.w + 14} height={nFichas * ST.pitch + 12} rx={8}
                  fill={corPlaca} opacity={0.9 * carga} />
            {fichas.map((f) => (
              <g key={f.i} style={{ filter: f.blur > 0.4 ? `blur(${f.blur}px)` : undefined }}>
                <rect x={ST.cx - ST.w / 2} y={f.y} width={ST.w} height={ST.h} rx={4}
                      fill={corConta} opacity={f.op * 0.92} />
                <rect x={ST.cx - ST.w / 2} y={f.y} width={ST.w} height={ST.h} rx={4}
                      fill="none" stroke={corConta} strokeWidth={1.5} opacity={f.op}
                      filter={G} />
              </g>
            ))}
            {dash > 0 && (
              <rect x={ST.cx - ST.w / 2 - 11} y={fichaY(nFichas - 1) - 11}
                    width={ST.w + 22} height={nFichas * ST.pitch + 20} rx={10} fill="none"
                    stroke={corConta} strokeWidth={2.5} strokeOpacity={0.85}
                    strokeDasharray="16 12" strokeDashoffset={-(frame - bMes) * 1.6} />
            )}
          </g>

          <g>
            <rect x={NR.cx - NR.w / 2 - 6} y={NR.cy - NR.h / 2 - 6} width={NR.w + 12}
                  height={NR.h + 12} rx={14} fill={corPlaca} opacity={0.94} />
            <g transform={`translate(${NR.cx} ${NR.cy}) scale(${1 + 0.12 * encaixe * (1 - encaixe) * 4})`}>
              <circle cx={0} cy={-33} r={15} fill={corCorpo} fillOpacity={0.1 + 0.72 * encaixe}
                      stroke={corCorpo} strokeWidth={4} filter={G} />
              <path d="M-34 34 C-34 5 -17 -5 0 -5 C17 -5 34 5 34 34 Z" fill={corCorpo}
                    fillOpacity={0.1 + 0.72 * encaixe} stroke={corCorpo} strokeWidth={4}
                    strokeLinejoin="round" filter={G} />
            </g>
            {blocoOp > 0.01 && frame < bGraca + 12 && (
              <g style={{ filter: blocoBlur > 0.4 ? `blur(${blocoBlur}px)` : undefined }}
                 transform={`translate(${blocoX} ${Y_AX}) scale(${blocoEsc})`}>
                <rect x={-27} y={-20} width={54} height={40} rx={8} fill={corPlaca}
                      opacity={0.9 * blocoOp} />
                <rect x={-27} y={-20} width={54} height={40} rx={8} fill={corCorpo}
                      opacity={0.8 * blocoOp} filter={G} />
                {[0, 1, 2].map((k) => (
                  <rect key={k} x={-16} y={-12 + k * 9} width={32 - k * 8} height={5} rx={2.5}
                        fill={corPlaca} opacity={0.75 * blocoOp} />
                ))}
              </g>
            )}
          </g>

          {imp.flash > 0.01 && (
            <g style={{ mixBlendMode: "screen", filter: "blur(6px)" }}
               opacity={Math.min(1, imp.flash * 2.1)}>
              <line x1={NL.cx} y1={Y_AX} x2={NR.cx} y2={Y_AX} stroke={KIN.green}
                    strokeWidth={18} strokeLinecap="round" />
              <path d={`M${ARC.x0} ${ARC.y0} Q${ARC.cx} ${ARC.cy} ${ARC.x1} ${ARC.y1}`}
                    fill="none" stroke={KIN.green} strokeWidth={18} strokeLinecap="round" />
            </g>
          )}
          {anelVivo && (
            <>
              <circle cx={px} cy={py} r={13} fill={corConta} opacity={0.95} filter={G} />
              <circle cx={px} cy={py} r={24} fill="none" stroke={corConta} strokeWidth={2.5}
                      opacity={0.4} />
            </>
          )}
        </svg>

        <Pilula x={ST.cx + ST.w / 2 + 91} y={topoPilha + 32} txt={rotConta} p={pConta}
                cor={corConta} fs={36} peso={800} />
        <Pilula x={148} y={188} txt={rotPatroc} p={pPatroc} cor={corCorpo} fs={28} peso={700} />
        <Pilula x={488} y={202} txt={rotGraca} p={pGraca} cor={KIN.green} fs={30} peso={800} />

        {frame >= fecho && frame < fecho + 34 && (
          <div
            style={{
              position: "absolute", left: 0, top: 0, width: 1920, height: 1080,
              transform: `translate(${ARC.x1 - 960}px, ${ARC.y1 - 540}px)`,
              pointerEvents: "none",
            }}
          >
            <Ricochet frame={frame} fps={fps} impactFrame={fecho}
                      colors={[KIN.green, corConta]} count={12} spread={58} />
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
