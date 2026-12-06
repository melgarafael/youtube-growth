import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, countUp, Flash, KIN, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";

export const aPopulacaoDeEmpresasSchema = z.object({
  durF: z.number().int().default(210),
  impactFrame: z.number().int().default(60),
  fase: z
    .enum(["populacao", "whats", "orbitas", "aoredor", "tresgrupos"])
    .default("populacao"),
  transparent: z.boolean().default(false),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(8),

  acumuladoF: z.number().int().default(159),
  bandaF: z.number().int().default(32),
  orbita1F: z.number().int().default(12),
  orbita2F: z.number().int().default(108),
  grupo2F: z.number().int().default(12),
  grupo3F: z.number().int().default(118),

  haloR: z.number().default(7),
  haloBlur: z.number().default(6),
  haloOp: z.number().default(0.86),

  corGrade: z.string().default(KIN.cyan),
  corWhats: z.string().default(KIN.green),
  corAcumulado: z.string().default("#4A5A72"),
  corOrbita: z.string().default(KIN.gold),

  nomesGrupos: z.boolean().default(true),
});
export type APopulacaoDeEmpresasProps = z.infer<typeof aPopulacaoDeEmpresasSchema>;
export const aPopulacaoDeEmpresasDefaults: APopulacaoDeEmpresasProps =
  aPopulacaoDeEmpresasSchema.parse({});

type Fase = APopulacaoDeEmpresasProps["fase"];

const GRADE: Record<Fase, { cx: number; cy: number; cols: number; rows: number; passo: number }> = {
  populacao: { cx: 960, cy: 540, cols: 48, rows: 27, passo: 26 },
  whats: { cx: 285, cy: 340, cols: 17, rows: 21, passo: 26 },
  orbitas: { cx: 960, cy: 540, cols: 21, rows: 14, passo: 26 },
  aoredor: { cx: 1640, cy: 300, cols: 7, rows: 5, passo: 14 },
  tresgrupos: { cx: 1640, cy: 300, cols: 6, rows: 4, passo: 20 },
};

const NUCLEO = { cols: 30, rows: 17 };

const FULL: Record<Fase, boolean> = {
  populacao: true, whats: false, orbitas: true, aoredor: false, tresgrupos: false,
};

const ORBITA: Partial<Record<Fase, { ext: [number, number]; int: [number, number]; n: [number, number] }>> = {
  orbitas: { ext: [680, 450], int: [440, 310], n: [18, 13] },
  aoredor: { ext: [235, 175], int: [150, 110], n: [14, 10] },
  tresgrupos: { ext: [205, 160], int: [205, 160], n: [30, 0] },
};

const CACHOS = [
  { nome: "PMEs", x: 1620, y: 130, lx: 1702, ly: 142, anchor: "start" as const, px: 36 },
  { nome: "prestador", x: 1486, y: 400, lx: 1486, ly: 502, anchor: "middle" as const, px: 36 },
  { nome: "funcionário", x: 1782, y: 400, lx: 1782, ly: 502, anchor: "middle" as const, px: 34 },
];

const FONTE = "Inter, sans-serif";

const jitter = (i: number, passo: number) => ({
  jx: (random(`pop-jx${i}`) - 0.5) * passo * 0.2,
  jy: (random(`pop-jy${i}`) - 0.5) * passo * 0.2,
  kw: 0.74 + random(`pop-kw${i}`) * 0.5,
  vazia: random(`pop-vz${i}`) < 0.08,
});

const Rotulo: React.FC<{
  x: number; y: number; px: number; cor: string; op: number;
  anchor?: "start" | "middle" | "end"; children: React.ReactNode;
}> = ({ x, y, px, cor, op, anchor = "middle", children }) => (
  <text
    x={x} y={y} fill={cor} stroke={KIN.bg} strokeWidth={Math.round(px * 0.17)}
    paintOrder="stroke" strokeLinejoin="round" fontFamily={FONTE} fontWeight={800}
    fontSize={px} letterSpacing={1.5} textAnchor={anchor} opacity={op}
  >
    {children}
  </text>
);

const Pessoa: React.FC<{ x: number; y: number; r: number; cor: string; op: number; s?: number }> = ({
  x, y, r, cor, op, s = 1,
}) =>
  op <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      <circle cx={0} cy={-r * 1.15} r={r} fill={cor} />
      <path
        d={`M ${-r * 1.4} ${r * 1.35} a ${r * 1.4} ${r * 1.5} 0 0 1 ${r * 2.8} 0 z`}
        fill={cor}
      />
    </g>
  );

const Colchete: React.FC<{ x0: number; x1: number; y: number; cor: string; op: number; h?: number }> = ({
  x0, x1, y, cor, op, h = 9,
}) =>
  op <= 0.01 ? null : (
    <path
      d={`M ${x0} ${y + h} L ${x0} ${y} L ${x1} ${y} L ${x1} ${y + h}`}
      fill="none" stroke={cor} strokeWidth={2.6} strokeLinecap="round" opacity={op * 0.8}
    />
  );

export const MotionAPopulacaoDeEmpresas: React.FC<APopulacaoDeEmpresasProps> = ({
  durF, impactFrame, fase, transparent, fadeInF, fadeOutF,
  acumuladoF, bandaF, orbita1F, orbita2F, grupo2F, grupo3F,
  haloR, haloBlur, haloOp, corGrade, corWhats, corAcumulado, corOrbita, nomesGrupos,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = FULL[fase]
    ? 1
    : interpolate(frame, [0, Math.max(1, fadeInF)], [0, 1], { ...clamp, easing: SUCK });

  const fadeOut = Math.pow(
    interpolate(frame, [durF - Math.max(3, fadeOutF), durF - 2], [1, 0], clamp),
    2.2,
  );
  const fade = fadeIn * fadeOut;

  const g = GRADE[fase];
  const W = g.cols * g.passo;
  const H = g.rows * g.passo;
  const x0 = g.cx - W / 2;
  const y0 = g.cy - H / 2;
  const jan = { w: g.passo * 0.64, h: g.passo * 0.41, r: Math.max(1.5, g.passo * 0.08) };

  const imp = useImpact(frame, fps, impactFrame, { shake: fase === "populacao" ? 3 : 2.1 });

  const nucColOff = Math.floor((g.cols - NUCLEO.cols) / 2);
  const nucRowOff = Math.floor((g.rows - NUCLEO.rows) / 2);
  const nucX0 = x0 + nucColOff * g.passo;
  const nucY0 = y0 + nucRowOff * g.passo;
  const nucX1 = nucX0 + NUCLEO.cols * g.passo;
  const nucY1 = nucY0 + NUCLEO.rows * g.passo;

  const piso70 = interpolate(frame, [0, Math.max(2, impactFrame)], [0, 0.7], { ...clamp, easing: SUCK });
  const teto95 = interpolate(frame, [bandaF, bandaF + 16], [0.7, 0.95], { ...clamp, easing: SUCK });
  const y70 = y0 + H * (1 - 0.7);
  const y95 = y0 + H * (1 - 0.95);

  const velFrente =
    Math.abs(
      interpolate(frame, [0, Math.max(2, impactFrame)], [0, 0.7], { ...clamp, easing: SUCK }) -
        interpolate(frame - 1, [0, Math.max(2, impactFrame)], [0, 0.7], { ...clamp, easing: SUCK }),
    ) * H;

  const orb = ORBITA[fase];

  const escalaGrade =
    fase === "aoredor"
      ? interpolate(frame, [0, impactFrame + 10], [2.1, 1], { ...clamp, easing: SUCK })
      : 1;

  const escalaOrbita = 1;

  const t = frame / fps;

  const naOrbita = (i: number, n: number, rx: number, ry: number, dir: number, vel: number, seed: string) => {
    const a = (i / Math.max(1, n)) * Math.PI * 2 + dir * t * vel + random(`${seed}a${i}`) * 0.22;

    const kx = 0.97 + random(`${seed}x${i}`) * 0.06;
    const ky = 0.97 + random(`${seed}y${i}`) * 0.06;
    return { x: g.cx + rx * kx * Math.cos(a), y: g.cy + ry * ky * Math.sin(a) };
  };

  const naBorda = (px: number, py: number, hw: number, hh: number) => {
    const dx = px - g.cx;
    const dy = py - g.cy;
    const s = Math.min(hw / Math.max(1e-6, Math.abs(dx)), hh / Math.max(1e-6, Math.abs(dy)));
    return { x: g.cx + dx * s, y: g.cy + dy * s };
  };

  const haloId = "pop-halo";
  const cxPct = (g.cx / 1920) * 100;
  const cyPct = (g.cy / 1080) * 100;

  const celulas: React.ReactNode[] = [];
  const orbitaNodes: React.ReactNode[] = [];
  const fios: React.ReactNode[] = [];
  const rotulos: React.ReactNode[] = [];

  if (fase === "populacao" || fase === "whats" || fase === "orbitas") {
    const total = g.cols * g.rows;
    for (let i = 0; i < total; i++) {
      const col = i % g.cols;
      const row = Math.floor(i / g.cols);
      const jt = jitter(i, g.passo);
      const cxi = x0 + col * g.passo + g.passo / 2 + jt.jx;
      const cyi = y0 + row * g.passo + g.passo / 2 + jt.jy;
      const jw = jan.w * jt.kw;
      const brilho = (0.6 + random(`pop-b${i}`) * 0.4) * (jt.vazia ? 0.14 : 1);

      const vida = 1 + 0.12 * Math.sin(t * (1.4 + random(`pop-v${i}`) * 2.6) + random(`pop-f${i}`) * 6.28);

      if (fase === "populacao") {

        const emRect =
          col >= nucColOff && col < nucColOff + NUCLEO.cols &&
          row >= nucRowOff && row < nucRowOff + NUCLEO.rows;
        const naBordaNuc =
          emRect &&
          (col === nucColOff || col === nucColOff + NUCLEO.cols - 1 ||
            row === nucRowOff || row === nucRowOff + NUCLEO.rows - 1);
        const vizinho =
          !emRect &&
          col >= nucColOff - 1 && col < nucColOff + NUCLEO.cols + 1 &&
          row >= nucRowOff - 1 && row < nucRowOff + NUCLEO.rows + 1;
        const re = random(`pop-e${i}`);
        const dentro = emRect ? !(naBordaNuc && re < 0.34) : vizinho && re > 0.7;
        if (dentro) {

          const nasce = interpolate(random(`pop-o${i}`), [0, 1], [-6, Math.max(4, impactFrame - 4)]);
          const p = interpolate(frame, [nasce, nasce + 7], [0, 1], { ...clamp, easing: SNAP });
          if (p <= 0.01) continue;
          const acabouDeAcender = interpolate(frame - nasce, [0, 3, 12], [1, 1, 0], clamp);
          celulas.push(
            <rect
              key={i}
              x={cxi - (jw / 2) * p} y={cyi - (jan.h / 2) * p}
              width={jw * p} height={jan.h * p} rx={jan.r}
              fill={corGrade}
              opacity={Math.min(1, brilho * vida * p + (jt.vazia ? 0 : acabouDeAcender * 0.5)) * fade}
            />,
          );
        } else {

          const d = Math.max(Math.abs(col - g.cols / 2) / g.cols, Math.abs(row - g.rows / 2) / g.rows) * 2;
          const sopro = interpolate(frame, [acumuladoF + d * 13, acumuladoF + d * 13 + 11], [0, 1], {
            ...clamp, easing: SUCK,
          });
          celulas.push(
            <rect
              key={i}
              x={cxi - jw / 2} y={cyi - jan.h / 2} width={jw} height={jan.h} rx={jan.r}
              fill={corAcumulado}
              opacity={(0.34 + sopro * 0.5) * brilho * vida * fade}
            />,
          );
        }
      } else if (fase === "whats") {

        const fracY = (g.rows - 1 - row + 0.5) / g.rows + (random(`pop-j${i}`) - 0.5) * 0.05;
        const solido = fracY < piso70;
        const naBanda = !solido && fracY < teto95;

        const cintila = 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5.2 + random(`pop-c${i}`) * 6.28));
        const cor = solido || naBanda ? corWhats : corGrade;
        const op = solido ? brilho * vida : naBanda ? brilho * cintila : brilho * vida * 0.55;
        const nasce = interpolate(random(`pop-o${i}`), [0, 1], [-4, 3]);
        const p = interpolate(frame, [nasce, nasce + 6], [0, 1], { ...clamp, easing: SNAP });
        if (p <= 0.01) continue;
        celulas.push(
          <rect
            key={i}
            x={cxi - (jw / 2) * p} y={cyi - (jan.h / 2) * p}
            width={jw * p} height={jan.h * p} rx={jan.r}
            fill={cor} opacity={op * p * fade}
          />,
        );
      } else {

        const nasce = interpolate(random(`pop-o${i}`), [0, 1], [-5, 8]);
        const p = interpolate(frame, [nasce, nasce + 7], [0, 1], { ...clamp, easing: SNAP });
        if (p <= 0.01) continue;
        celulas.push(
          <rect
            key={i}
            x={cxi - (jw / 2) * p} y={cyi - (jan.h / 2) * p}
            width={jw * p} height={jan.h * p} rx={jan.r}
            fill={corGrade}
            opacity={(0.55 + brilho * 0.45) * vida * p * (1 + imp.pulse * 0.6) * fade}
          />,
        );
      }
    }
  } else {

    const total = g.cols * g.rows;
    for (let i = 0; i < total; i++) {
      const col = i % g.cols;
      const row = Math.floor(i / g.cols);
      const vida = 1 + 0.16 * Math.sin(t * (1.6 + random(`pop-v${i}`) * 2.4) + random(`pop-f${i}`) * 6.28);
      const jt = jitter(i, g.passo);
      celulas.push(
        <rect
          key={i}
          x={x0 + col * g.passo + (g.passo - jan.w * jt.kw) / 2 + jt.jx}
          y={y0 + row * g.passo + (g.passo - jan.h) / 2 + jt.jy}
          width={jan.w * jt.kw} height={jan.h} rx={jan.r}
          fill={corGrade}
          opacity={(0.6 + random(`pop-b${i}`) * 0.4) * (jt.vazia ? 0.2 : 1) * vida * fade}
        />,
      );
    }
  }

  if (fase === "populacao") {
    const v = countUp(frame, 0, Math.max(4, impactFrame), 25.6);

    const pCol = interpolate(frame, [0, Math.max(4, impactFrame)], [0, 1], { ...clamp, easing: SUCK });
    rotulos.push(
      <Colchete key="cn" x0={nucX0} x1={nucX0 + (nucX1 - nucX0) * pCol} y={nucY0 - 8} cor={corGrade} op={fade} />,
      <g key="rn" transform={`translate(${g.cx} ${nucY0 - 20}) scale(${1 + imp.pulse * 0.9})`}>
        <Rotulo x={0} y={0} px={54} cor={corGrade} op={fade}>
          {`${v.toFixed(1).replace(".", ",")} mi`}
        </Rotulo>
      </g>,
    );
    const pAcu = interpolate(frame, [acumuladoF, acumuladoF + 9], [0, 1], { ...clamp, easing: SUCK });
    if (pAcu > 0.01) {
      rotulos.push(
        <Colchete key="ca" x0={x0} x1={x0 + W * pAcu} y={y0 - 8} cor={corAcumulado} op={fade} />,
        <Rotulo key="ra" x={x0} y={y0 - 20 + (1 - pAcu) * 10} px={40} cor="#8296AE" op={pAcu * fade} anchor="start">
          64 mi
        </Rotulo>,
      );
    }
  }

  if (fase === "whats") {
    const p70 = interpolate(frame, [Math.max(0, impactFrame - 3), impactFrame + 3], [0, 1], clamp);
    const p95 = interpolate(frame, [bandaF, bandaF + 10], [0, 1], { ...clamp, easing: SUCK });

    const lx0 = x0 + 1;
    const lW = W - 2;
    if (p70 > 0.01)
      fios.push(
        <line key="l70c" x1={lx0} y1={y70} x2={lx0 + lW * p70} y2={y70}
          stroke={KIN.bg} strokeWidth={9} strokeLinecap="round" opacity={0.9 * fade} />,
        <line key="l70" x1={lx0} y1={y70} x2={lx0 + lW * p70} y2={y70}
          stroke={corWhats} strokeWidth={3.4} strokeLinecap="round" opacity={fade} />,
      );
    if (p95 > 0.01)
      fios.push(
        <line key="l95c" x1={lx0} y1={y95} x2={lx0 + lW * p95} y2={y95}
          stroke={KIN.bg} strokeWidth={8} strokeLinecap="round" opacity={0.9 * fade} />,
        <line key="l95" x1={lx0} y1={y95} x2={lx0 + lW * p95} y2={y95}
          stroke={corWhats} strokeWidth={2.6} strokeDasharray="9 8" strokeLinecap="round"
          opacity={0.85 * fade} />,
        <Rotulo key="rb" x={x0 + W - 6} y={(y70 + y95) / 2 + 13} px={40} cor={corWhats}
          op={p95 * fade} anchor="end">
          70-95%
        </Rotulo>,
      );
  }

  if (orb && fase !== "tresgrupos") {
    const hw = (W / 2) * escalaGrade + 10;
    const hh = (H / 2) * escalaGrade + 10;
    const rP = fase === "orbitas" ? 10 : 7;
    const aneis: { rx: number; ry: number; n: number; dir: number; vel: number; nasce: number; seed: string }[] = [
      { rx: orb.ext[0] * escalaOrbita, ry: orb.ext[1] * escalaOrbita, n: orb.n[0], dir: 1, vel: 0.30, nasce: fase === "orbitas" ? orbita1F : 0, seed: "ext" },
      { rx: orb.int[0] * escalaOrbita, ry: orb.int[1] * escalaOrbita, n: orb.n[1], dir: -1, vel: 0.44, nasce: fase === "orbitas" ? orbita2F : 0, seed: "int" },
    ];
    aneis.forEach((an, k) => {

      const pAnel = interpolate(frame, [an.nasce, an.nasce + 14], [0, 1], { ...clamp, easing: SUCK });
      if (pAnel > 0.02)
        fios.push(
          <ellipse
            key={`anel${k}`} cx={g.cx} cy={g.cy}
            rx={an.rx * (0.93 + 0.07 * pAnel)} ry={an.ry * (0.93 + 0.07 * pAnel)}
            fill="none" stroke={corOrbita} strokeWidth={1.6} strokeDasharray="5 15"
            opacity={0.22 * pAnel * fade}
          />,
        );
      for (let i = 0; i < an.n; i++) {
        const nasce = an.nasce + i * 1.7;
        const p = interpolate(frame, [nasce, nasce + 9], [0, 1], { ...clamp, easing: SNAP });
        if (p <= 0.02) continue;
        const q = naOrbita(i, an.n, an.rx, an.ry, an.dir, an.vel, an.seed);
        const b = naBorda(q.x, q.y, hw, hh);
        const pFio = interpolate(frame, [nasce + 4, nasce + 14], [0, 1], { ...clamp, easing: SUCK });
        if (pFio > 0.02)
          fios.push(
            <line
              key={`f${k}-${i}`}
              x1={b.x} y1={b.y}
              x2={b.x + (q.x - b.x) * pFio} y2={b.y + (q.y - b.y) * pFio}
              stroke={corOrbita} strokeWidth={1.5} opacity={0.3 * pFio * fade}
            />,
          );

        const u = (t * 0.55 + random(`pop-s${k}${i}`)) % 1;
        if (pFio > 0.9)
          fios.push(
            <circle key={`s${k}-${i}`} cx={b.x + (q.x - b.x) * u} cy={b.y + (q.y - b.y) * u}
              r={2.6} fill={corOrbita} opacity={(1 - Math.abs(u - 0.5) * 1.2) * 0.75 * fade} />,
          );
        orbitaNodes.push(
          <Pessoa key={`p${k}-${i}`} x={q.x} y={q.y} r={rP} cor={corOrbita}
            op={p * fade} s={p * (1 + imp.pulse * 0.7)} />,
        );
      }
    });

    if (fase === "orbitas") {
      const pv = interpolate(frame, [orbita1F + 8, orbita1F + 18], [0, 1], { ...clamp, easing: SUCK });
      const pt = interpolate(frame, [orbita2F + 6, orbita2F + 16], [0, 1], { ...clamp, easing: SUCK });
      const xExt = g.cx + orb.ext[0];
      const xInt = g.cx - orb.int[0];
      if (pv > 0.01)
        rotulos.push(
          <line key="tv" x1={xExt + 6} y1={g.cy} x2={xExt + 22} y2={g.cy} stroke={corOrbita} strokeWidth={2.4} opacity={pv * 0.8 * fade} />,
          <Rotulo key="rv" x={xExt + 28} y={g.cy + 13 + (1 - pv) * 8} px={38} cor={corOrbita} op={pv * fade} anchor="start">vende</Rotulo>,
        );
      if (pt > 0.01)
        rotulos.push(
          <line key="tt" x1={xInt - 6} y1={g.cy} x2={xInt - 22} y2={g.cy} stroke={corOrbita} strokeWidth={2.4} opacity={pt * 0.8 * fade} />,
          <Rotulo key="rt" x={xInt - 28} y={g.cy + 13 + (1 - pt) * 8} px={38} cor={corOrbita} op={pt * fade} anchor="end">trabalha</Rotulo>,
        );
    }
  }

  if (fase === "tresgrupos" && orb) {
    const hw = W / 2 + 8;
    const hh = H / 2 + 8;
    const beats = [0, grupo2F, grupo3F];
    const porCacho = Math.ceil(orb.n[0] / 3);

    const pQuebra = interpolate(frame, [0, grupo3F + 22], [1, 0], clamp);
    if (pQuebra > 0.02)
      fios.push(
        <ellipse key="anel5" cx={g.cx} cy={g.cy} rx={orb.ext[0]} ry={orb.ext[1]} fill="none"
          stroke={corOrbita} strokeWidth={1.6} strokeDasharray="5 15"
          opacity={0.2 * pQuebra * fade} />,
      );
    for (let i = 0; i < orb.n[0]; i++) {
      const k = i % 3;
      const c = CACHOS[k];
      const bF = beats[k];
      const m = interpolate(frame, [bF, bF + 22], [0, 1], { ...clamp, easing: SUCK });
      const q = naOrbita(i, orb.n[0], orb.ext[0], orb.ext[1], 1, 0.26, "ext");

      const j = Math.floor(i / 3);
      const ang = j * 2.39996 + k * 1.1;
      const rad = 20 + 44 * Math.sqrt((j + 0.6) / porCacho);
      const dx = c.x + Math.cos(ang) * rad;
      const dy = c.y + Math.sin(ang) * rad * 0.78;
      const px = q.x + (dx - q.x) * m;
      const py = q.y + (dy - q.y) * m;
      const aceso = m > 0.55;
      if (m > 0.15) {
        const b = naBorda(px, py, hw, hh);
        fios.push(
          <line key={`f5-${i}`} x1={b.x} y1={b.y} x2={px} y2={py} stroke={corOrbita}
            strokeWidth={1.4} opacity={0.26 * m * fade} />,
        );
      }
      orbitaNodes.push(
        <Pessoa key={`p5-${i}`} x={px} y={py} r={8} cor={corOrbita}
          op={(aceso ? 1 : 0.42) * fade} s={1 + (aceso ? imp.pulse * 0.6 : 0)} />,
      );
    }
    CACHOS.forEach((c, k) => {
      const bF = beats[k];
      const p = interpolate(frame, [bF + 14, bF + 24], [0, 1], { ...clamp, easing: SUCK });
      if (!nomesGrupos || p <= 0.01) return;
      rotulos.push(
        <Rotulo key={`r5-${k}`} x={c.lx} y={c.ly + (1 - p) * 9} px={c.px} cor={corOrbita}
          op={p * fade} anchor={c.anchor}>
          {c.nome}
        </Rotulo>,
      );
    });
  }

  const corFlash = fase === "whats" ? corWhats : fase === "populacao" ? corGrade : corOrbita;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      {transparent ? null : <Vignette color={corFlash} />}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={haloId} x="-12%" y="-12%" width="124%" height="124%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={Math.max(0.01, haloR)} result="hd" />
            <feGaussianBlur in="hd" stdDeviation={Math.max(0.01, haloBlur)} result="hb" />
            <feFlood floodColor={KIN.bg} floodOpacity={Math.max(0, Math.min(1, haloOp))} result="hf" />
            <feComposite in="hf" in2="hb" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="pop-glow-reta" filterUnits="userSpaceOnUse"
            x={-120} y={-120} width={2160} height={1320}>
            <feGaussianBlur stdDeviation={2.6} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="pop-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={fase === "populacao" ? 3.2 : 2.6} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="pop-frente" filterUnits="userSpaceOnUse"
            x={-120} y={-120} width={2160} height={1320}>
            <feGaussianBlur stdDeviation={`0 ${Math.max(0.001, velFrente * 0.5)}`} />
          </filter>
        </defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g filter={`url(#${haloId})`}>
            <g
              filter="url(#pop-glow)"
              transform={`translate(${g.cx} ${g.cy}) scale(${escalaGrade * (1 + imp.pulse * (fase === "populacao" ? 0.035 : 0.06))}) translate(${-g.cx} ${-g.cy})`}
            >
              {celulas}
            </g>

            {fase === "whats" && piso70 > 0.02 && piso70 < 0.699 ? (
              <rect
                filter="url(#pop-frente)"
                x={x0 - 6} y={y0 + H * (1 - piso70) - 3} width={W + 12} height={6}
                fill={corWhats} opacity={0.85 * fade}
              />
            ) : null}

            <g filter="url(#pop-glow-reta)">{fios}</g>
            <g filter="url(#pop-glow)">{orbitaNodes}</g>
            {rotulos}
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, transform: `translate(${g.cx - 960}px, ${g.cy - 540}px)` }}>
        <Ricochet
          frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[corFlash, corOrbita]}
          count={fase === "populacao" ? 16 : 12}
          spread={fase === "populacao" ? 230 : 120}
        />
      </div>
      {imp.flash > 0.004 ? (
        <Flash opacity={imp.flash * 0.5 * fade} color={corFlash} at={`${cxPct}% ${cyPct}%`} />
      ) : null}
    </AbsoluteFill>
  );
};
