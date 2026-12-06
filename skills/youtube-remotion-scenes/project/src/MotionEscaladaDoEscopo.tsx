import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  Berco,
  BERCO,
  CHASSI,
  ChassiSO,
  Grafo,
  GRAFO,
  KitDefs,
  No,
  POSE_BERCO,
  POSE_FULL_CHASSI,
  Pulso,
  ScrimBerco,
  transf,
  usePoseSuccao,
} from "./kitEnxameLoja";

export const escaladaDoEscopoSchema = z.object({

  estado: z.enum(["no", "time", "chassi"]).default("no"),
  durF: z.number().int().default(49),

  transparent: z.boolean().default(true),

  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(440),
  zonaH: z.number().default(520),

  impactFrame: z.number().default(13),

  fPulso: z.number().default(30),

  fParte: z.number().default(12),

  fArestas: z.number().default(25),

  succaoF: z.number().int().default(10),

  fBarramento: z.number().default(24),

  fTrilho: z.number().default(43),

  fReplicas: z.number().default(63),

  fadeInF: z.number().default(5),

  fadeOutF: z.number().default(0),
  corCasca: z.string().default(KIN.cyan),
  corNucleo: z.string().default(KIN.gold),
  corChassi: z.string().default(KIN.gold),
});
export type EscaladaDoEscopoProps = z.infer<typeof escaladaDoEscopoSchema>;
export const escaladaDoEscopoDefaults: EscaladaDoEscopoProps = escaladaDoEscopoSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const emVolta = (x: number, y: number, k: number, rot = 0) =>
  `translate(${x},${y}) rotate(${rot}) scale(${k}) translate(${-x},${-y})`;

export const MotionEscaladaDoEscopo: React.FC<EscaladaDoEscopoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const full = p.estado === "chassi";

  const fade =
    (p.fadeInF > 0 ? ip(frame, [0, p.fadeInF], [0, 1]) : 1) *
    (p.fadeOutF > 0 ? ip(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0]) : 1);

  const imp = useImpact(frame, fps, p.impactFrame, {
    shake: full ? 8 : p.estado === "no" ? 4 : 2.5,
    pulse: full ? 0.1 : 0.14,
  });

  const nasc = ip(frame, [p.impactFrame - 7, p.impactFrame], [0, 1], SUCK);
  const alvoX = BERCO.moldura.x + BERCO.moldura.w - 24;
  const uPulso = (f: number) =>
    ip(f, [p.fPulso, p.fPulso + 8], [0, 1], SUCK) -
    ip(f, [p.fPulso + 8, p.fPulso + 17], [0, 1], OUT);
  const u = uPulso(frame);
  const uAntes = Math.max(0, uPulso(frame - 1.6));
  const rip = ip(frame, [p.fPulso + 8, p.fPulso + 18], [0, 1], OUT);

  const recuo = ip(frame, [0, 5, p.fParte], [0, 0.15, 0], OUT);
  const aberturaAt = (f: number) =>
    [0, 1, 2, 3].map((k) => ip(f, [p.fParte + k * 2, p.fParte + 7 + k * 2], [0, 1], SNAP));
  const abertura = aberturaAt(frame);

  const vA = aberturaAt(frame + 0.5);
  const vB = aberturaAt(frame - 0.5);
  const blurSalto =
    c01(Math.max(...vA.map((v, i) => Math.abs(v - (vB[i] as number)))) / 0.22) * 3.2;
  const arestas = [0, 1, 2, 3].map((k) =>
    ip(frame, [p.fArestas + k * 3, p.fArestas + 9 + k * 3], [0, 1], OUT),
  );
  const VOLTA = 20;
  const fSinal = p.fArestas + 5;
  const sinalTime = frame > fSinal ? (frame - fSinal) / VOLTA : null;
  const acesos = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => {
    if (k > 3) return 1;
    let v = 1;
    if (sinalTime !== null) {
      const t = ((sinalTime % 1) + 1) % 1;
      const d = ((t - k / 4) % 1 + 1) % 1;
      if (d < 2 / VOLTA) v = 1.7;
    }
    return v + imp.pulse * 4;
  });
  const compressao = ip(frame, [p.impactFrame, p.durF - 1], [0, 1], OUT);

  const pose = usePoseSuccao({
    frame,
    inicioF: 0,
    frames: p.succaoF,
    de: POSE_BERCO,
    para: POSE_FULL_CHASSI,
    blurMax: 9,
  });

  const bercoOp = ip(frame, [0, 3], [1, 0]);

  const fecha = ip(frame, [6, p.impactFrame], [0, 1], SUCK);
  const barr = ip(frame, [p.fBarramento, p.fBarramento + 16], [0, 1], OUT);
  const baias = [0, 1, 2, 3, 4].map((k) =>
    ip(frame, [p.fBarramento + 3 + k * 3, p.fBarramento + 11 + k * 3], [0, 1], SUCK),
  );
  const trilho = ip(frame, [p.fTrilho, p.fTrilho + 9], [0, 1], OUT);
  const assenta = useImpact(frame, fps, p.fTrilho, { shake: 3, pulse: 0.05 });
  const replicas = [0, 1, 2, 3, 4].map((k) =>
    ip(frame, [p.fReplicas + k * 3.5, p.fReplicas + 8 + k * 3.5], [0, 1], OUT),
  );

  const gy = Math.max(0, frame - (p.impactFrame + 30));
  const yawK = 1 - 0.016 * (1 - Math.cos(gy * 0.055));
  const yawR = 1.0 * Math.sin(gy * 0.045);

  const conteudo =
    p.estado === "no" ? (
      <>
        <Berco draw={ip(frame, [0, 12], [0, 1], OUT)} cor={p.corCasca} />
        {rip > 0.01 && rip < 0.995 ? (
          <circle
            cx={alvoX}
            cy={GRAFO.centro.y}
            r={5 + 22 * rip}
            fill="none"
            stroke={p.corCasca}
            strokeOpacity={0.9 * (1 - rip)}
            strokeWidth={3.2}
          />
        ) : null}
        {u > 0.02 ? (
          <Pulso
            x={GRAFO.centro.x + (alvoX - GRAFO.centro.x) * u}
            y={GRAFO.centro.y}
            de={{ x: GRAFO.centro.x + (alvoX - GRAFO.centro.x) * uAntes, y: GRAFO.centro.y }}
            cor={p.corCasca}
          />
        ) : null}
        <No
          x={GRAFO.centro.x}
          y={GRAFO.centro.y}
          nasc={nasc}
          cor={p.corCasca}
          corNucleo={p.corNucleo}
        />
      </>
    ) : p.estado === "time" ? (
      <>
        <Berco draw={1} compressao={compressao} cor={p.corCasca} />
        {frame < p.fParte ? (

          <g transform={emVolta(GRAFO.centro.x, GRAFO.centro.y, 1 - recuo)}>
            <No
              x={GRAFO.centro.x}
              y={GRAFO.centro.y}
              nasc={1}
              cor={p.corCasca}
              corNucleo={p.corNucleo}
            />
          </g>
        ) : (
          <Grafo
            abertura={abertura}
            arestas={arestas}
            sinal={sinalTime}
            acesos={acesos}
            blur={blurSalto}
            cor={p.corCasca}
            corNucleo={p.corNucleo}
          />
        )}
      </>
    ) : (
      <>
        {bercoOp > 0.01 ? (
          <Berco draw={1} compressao={1} cor={p.corCasca} opacity={bercoOp} brilho={0.8} />
        ) : null}
        <ChassiSO
          fecha={fecha}
          barramento={barr}
          baias={baias}

          baiasVinco={ip(frame, [p.impactFrame - 1, p.impactFrame + 5], [0, 1], OUT)}
          trilho={trilho}
          cor={p.corChassi}
        />
        <Grafo
          abertura={1}
          arestas={[1, 1, 1, 1]}
          sinal={((frame + 6) / VOLTA) % 1}
          replicas={replicas}
          cor={p.corCasca}
          corNucleo={p.corNucleo}
        />
      </>
    );

  if (full) {
    const k = 1 + imp.pulse + assenta.pulse;
    return (
      <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
        {p.transparent ? null : (
          <AbsoluteFill
            style={{
              background: `radial-gradient(54% 50% at 50% 50%, ${p.corChassi}14, transparent 74%)`,
            }}
          />
        )}
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <KitDefs />
          <g
            transform={`translate(${imp.shakeX + assenta.shakeX},${imp.shakeY + assenta.shakeY})`}
            style={pose.blur > 0.08 ? { filter: `blur(${pose.blur}px)` } : undefined}
          >
            <g transform={transf(pose)}>
              <g transform={emVolta(CHASSI.centro.x, CHASSI.centro.y, k, yawR)}>
                <g
                  transform={`translate(${CHASSI.centro.x},${CHASSI.centro.y}) scale(${yawK},1) translate(${-CHASSI.centro.x},${-CHASSI.centro.y})`}
                >
                  {conteudo}
                </g>
              </g>
            </g>
          </g>
        </svg>
        <Flash opacity={imp.flash * 0.8} color="#FFFFFF" at="50% 50%" />
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={p.impactFrame}
          colors={[p.corChassi, p.corCasca]}
          count={16}
          spread={260}
        />
      </AbsoluteFill>
    );
  }

  const esc = p.zonaW / BERCO.w;
  const cx = GRAFO.centro.x;
  const cy = GRAFO.centro.y;
  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBerco op={fade} x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="esc-pico">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
            <stop offset="42%" stopColor={p.corNucleo} stopOpacity={0.5} />
            <stop offset="100%" stopColor={p.corNucleo} stopOpacity={0} />
          </radialGradient>
        </defs>
        <KitDefs />
        <g
          opacity={fade}
          transform={`translate(${p.zonaX + imp.shakeX},${p.zonaY + imp.shakeY}) scale(${esc})`}
        >
          <g transform={emVolta(cx, cy, 1 + imp.pulse)}>
            {conteudo}
            {imp.flash > 0.01 ? (
              <circle cx={cx} cy={cy} r={150} fill="url(#esc-pico)" opacity={imp.flash} />
            ) : null}
          </g>
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: p.zonaX,
          top: p.zonaY,
          width: p.zonaW,
          height: p.zonaH,
          opacity: fade,
          pointerEvents: "none",
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={p.impactFrame}
          colors={[p.corNucleo, p.corCasca]}
          count={p.estado === "no" ? 10 : 8}
          spread={p.estado === "no" ? 90 : 100}
        />
      </div>
    </AbsoluteFill>
  );
};
