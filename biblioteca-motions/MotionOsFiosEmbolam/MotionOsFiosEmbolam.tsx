import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SUCK, useImpact } from "./fx";

export const osFiosEmbolamSchema = z.object({
  durF: z.number().int().default(100),
  transparent: z.boolean().default(false),

  impactFrame: z.number().int().default(12),
  fCentro: z.number().int().default(38),
  fAperta: z.number().int().default(67),
  fTrava: z.number().int().default(95),

  cx: z.number().default(960),
  cy: z.number().default(512),
  anel: z.number().default(150),

  fioSw: z.number().default(5.5),
  guiaOp: z.number().default(0.13),
  blurMax: z.number().default(0.4),
  corA: z.string().default(KIN.gold),
  corB: z.string().default(KIN.cyan),

  pastW: z.number().default(190),
  pastH: z.number().default(118),
  pastFill: z.string().default("#0F1420"),

  ricoMax: z.number().default(118),
  giroDeg: z.number().default(8),
  aperto: z.number().default(0.82),

  corNo: z.string().default(KIN.red),
  noR: z.number().default(230),
  noVoltas: z.number().int().default(7),
  noSw: z.number().default(9),
  noHz: z.number().default(2),

  maxCruz: z.number().int().default(22),
  cruzR: z.number().default(11),

  shake: z.number().default(5),
  flashOp: z.number().default(0.6),

  fundoCentro: z.string().default("#171D28"),
  fundoBorda: z.string().default(KIN.bg),
});
export const osFiosEmbolamDefaults: z.infer<typeof osFiosEmbolamSchema> =
  osFiosEmbolamSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const SEMENTE = [
  { x0: -70, y0: 108, ang: 122, curva: 260, t0: -120, a: true },
  { x0: -70, y0: 384, ang: 150, curva: -230, t0: -86, a: false },
  { x0: -70, y0: 688, ang: 208, curva: 240, t0: -104, a: true },
  { x0: -70, y0: 978, ang: 178, curva: -250, t0: -78, a: false },
  { x0: 1990, y0: 146, ang: 58, curva: -260, t0: -112, a: false },
  { x0: 1990, y0: 432, ang: 30, curva: 230, t0: -82, a: true },
  { x0: 1990, y0: 738, ang: -28, curva: -240, t0: -96, a: false },
  { x0: 1990, y0: 1002, ang: 2, curva: 250, t0: -90, a: true },
];

const N = 96;

type Fio = {
  d: string;
  cor: string;
  t0: number;
  pts: { x: number; y: number }[];
  cum: number[];
  len: number;
};

function montarFios(cx: number, cy: number, anel: number, corA: string, corB: string): Fio[] {
  return SEMENTE.map((s) => {
    const r = (s.ang * Math.PI) / 180;
    const ex = cx + Math.cos(r) * anel;
    const ey = cy + Math.sin(r) * anel;
    const mx = (s.x0 + ex) / 2;
    const my = (s.y0 + ey) / 2;
    const dx = ex - s.x0;
    const dy = ey - s.y0;
    const n = Math.hypot(dx, dy) || 1;
    const qx = mx + (-dy / n) * s.curva;
    const qy = my + (dx / n) * s.curva;
    const pts: { x: number; y: number }[] = [];
    for (let k = 0; k <= N; k++) {
      const t = k / N;
      const u = 1 - t;
      pts.push({
        x: u * u * s.x0 + 2 * u * t * qx + t * t * ex,
        y: u * u * s.y0 + 2 * u * t * qy + t * t * ey,
      });
    }
    const cum = [0];
    for (let k = 1; k <= N; k++) {
      cum.push(cum[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y));
    }
    return {
      d: `M ${s.x0} ${s.y0} Q ${qx} ${qy} ${ex} ${ey}`,
      cor: s.a ? corA : corB,
      t0: s.t0,
      pts,
      cum,
      len: cum[N],
    };
  });
}

function pontoEm(f: Fio, frac: number) {
  const alvo = Math.max(0, Math.min(1, frac)) * f.len;
  let k = 1;
  while (k < N && f.cum[k] < alvo) k++;
  const seg = f.cum[k] - f.cum[k - 1] || 1;
  const u = (alvo - f.cum[k - 1]) / seg;
  return {
    x: f.pts[k - 1].x + (f.pts[k].x - f.pts[k - 1].x) * u,
    y: f.pts[k - 1].y + (f.pts[k].y - f.pts[k - 1].y) * u,
  };
}

const cabeca = (f: Fio, frame: number, fCentro: number) =>
  ip(frame, [f.t0, fCentro], [0, 1], SUCK);

type Cruz = { x: number; y: number; f: number };

function acharCruzamentos(fios: Fio[], fCentro: number, fCruza: number, max: number): Cruz[] {
  const achados: { x: number; y: number; sa: number; sb: number; a: number; b: number }[] = [];
  for (let a = 0; a < fios.length; a++) {
    for (let b = a + 1; b < fios.length; b++) {
      const A = fios[a];
      const B = fios[b];
      for (let i = 0; i < N; i++) {
        const p1 = A.pts[i];
        const p2 = A.pts[i + 1];
        for (let j = 0; j < N; j++) {
          const p3 = B.pts[j];
          const p4 = B.pts[j + 1];
          const den = (p2.x - p1.x) * (p4.y - p3.y) - (p2.y - p1.y) * (p4.x - p3.x);
          if (Math.abs(den) < 1e-9) continue;
          const t = ((p3.x - p1.x) * (p4.y - p3.y) - (p3.y - p1.y) * (p4.x - p3.x)) / den;
          const u = ((p3.x - p1.x) * (p2.y - p1.y) - (p3.y - p1.y) * (p2.x - p1.x)) / den;
          if (t < 0 || t > 1 || u < 0 || u > 1) continue;
          achados.push({
            x: p1.x + (p2.x - p1.x) * t,
            y: p1.y + (p2.y - p1.y) * t,
            sa: (A.cum[i] + (A.cum[i + 1] - A.cum[i]) * t) / A.len,
            sb: (B.cum[j] + (B.cum[j + 1] - B.cum[j]) * u) / B.len,
            a,
            b,
          });
        }
      }
    }
  }

  const limpos: typeof achados = [];
  for (const c of achados) {
    if (!limpos.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 26)) limpos.push(c);
  }

  const saida: Cruz[] = limpos
    .map((c) => {
      let fr = fCruza;
      for (let f = fCruza; f <= fCentro; f++) {
        if (cabeca(fios[c.a], f, fCentro) >= c.sa && cabeca(fios[c.b], f, fCentro) >= c.sb) {
          fr = f;
          break;
        }
        fr = fCentro;
      }
      return { x: c.x, y: c.y, f: fr };
    })
    .sort((p, q) => p.f - q.f);

  let ult = -99;
  for (const c of saida) {
    if (c.f <= ult) c.f = ult + 2;
    ult = c.f;
  }
  return saida.slice(0, max);
}

export const MotionOsFiosEmbolam: React.FC<z.infer<typeof osFiosEmbolamSchema>> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "fios-emb";

  const fios = React.useMemo(
    () => montarFios(p.cx, p.cy, p.anel, p.corA, p.corB),
    [p.cx, p.cy, p.anel, p.corA, p.corB],
  );
  const cruzes = React.useMemo(
    () => acharCruzamentos(fios, p.fCentro, p.impactFrame, p.maxCruz),
    [fios, p.fCentro, p.impactFrame, p.maxCruz],
  );

  const impCruz = useImpact(frame, fps, p.impactFrame, { shake: 1.8, pulse: 0.04, flashDur: 6 });

  const impTrava = useImpact(frame, fps, p.fTrava, { shake: p.shake, pulse: 0, flashDur: 5 });
  const flashTrava =
    frame < p.fTrava
      ? 0
      : frame === p.fTrava
        ? p.flashOp
        : ip(frame, [p.fTrava + 1, p.fTrava + 5], [p.flashOp * 0.5, 0]);

  const shakeX = impCruz.shakeX + impTrava.shakeX;
  const shakeY = impCruz.shakeY + impTrava.shakeY;

  const fv = Math.min(frame, p.fTrava);

  const borrao = ip(frame, [p.impactFrame - 6, p.impactFrame], [0, 1]);
  const rabo = ip(fv, [p.fCentro, p.fCentro + 12, p.fAperta, p.fAperta + 23], [0, 0.45, 0.78, 0.95]);
  const giro = fv <= p.fCentro ? 0 : (p.giroDeg * (fv - p.fCentro)) / fps;
  const noDoAperto = ip(fv, [p.fAperta, p.fAperta + 12], [1, p.aperto], SUCK);
  const opFio = ip(fv, [p.fAperta + 5, p.fAperta + 21], [1, 0]);
  const opPast = ip(fv, [p.fAperta, p.fAperta + 12], [1, 0], SUCK);
  const escPast = ip(fv, [p.fAperta, p.fAperta + 12], [1, 0.35], SUCK) * (1 + impCruz.pulse);
  const opNo = ip(fv, [p.fAperta, p.fAperta + 9], [0, 1]);
  const pulsoNo =
    1 + (fv < p.fAperta ? 0 : 0.065 * Math.sin((2 * Math.PI * p.noHz * (fv - p.fAperta)) / fps));

  const dR = ip(
    fv,
    [p.fCentro, p.fCentro + 7, p.fCentro + 15, p.fCentro + 23, p.fAperta, p.fAperta + 12],
    [0, p.ricoMax, p.ricoMax * 0.6, p.ricoMax * 0.88, p.ricoMax * 0.72, 10],
  );

  const meia = { w: p.pastW / 2, h: p.pastH / 2 };

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 104% 124% at 50% 47%, ${p.fundoCentro} 0%, ${p.fundoCentro} 40%, ${p.fundoBorda} 100%)`,
      }}
    >
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <GlowDefs id={`${uid}-g`} std={5} />
            <GlowDefs id={`${uid}-gn`} std={9} />
            <filter id={`${uid}-mb`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={7} />
            </filter>
            <radialGradient id={`${uid}-core`}>
              <stop offset="0%" stopColor={p.corNo} stopOpacity="0.42" />
              <stop offset="70%" stopColor={p.corNo} stopOpacity="0.12" />
              <stop offset="100%" stopColor={p.corNo} stopOpacity="0" />
            </radialGradient>
          </defs>

          <g transform={`rotate(${giro} ${p.cx} ${p.cy})`}>
            <g
              transform={`translate(${p.cx} ${p.cy}) scale(${noDoAperto}) translate(${-p.cx} ${-p.cy})`}
            >
              <g opacity={p.guiaOp * opFio}>
                {fios.map((f, i) => (
                  <path key={i} d={f.d} fill="none" stroke={f.cor} strokeWidth={2.5} />
                ))}
              </g>

              {fios.map((f, i) => {
                const h = cabeca(f, fv, p.fCentro);
                const hAnt = cabeca(f, fv - 1, p.fCentro);
                const vel = Math.max(0, h - hAnt);
                const seg = Math.max(0, h - rabo);
                if (seg <= 0.002 || opFio <= 0.01) return null;
                const dash = `${seg} 2`;
                return (
                  <g key={i} opacity={opFio}>
                    <path
                      d={f.d}
                      fill="none"
                      stroke={f.cor}
                      strokeWidth={p.fioSw * 2.4}
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray={dash}
                      strokeDashoffset={-rabo}
                      filter={`url(#${uid}-mb)`}
                      opacity={Math.min(p.blurMax, vel * 22) * borrao}
                    />
                    <path
                      d={f.d}
                      fill="none"
                      stroke={f.cor}
                      strokeWidth={p.fioSw}
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray={dash}
                      strokeDashoffset={-rabo}
                      filter={`url(#${uid}-g)`}
                    />
                  </g>
                );
              })}

              {opNo > 0.01 ? (
                <g
                  opacity={opNo}
                  transform={`translate(${p.cx} ${p.cy}) scale(${pulsoNo}) rotate(${giro * 1.6})`}
                >
                  <circle cx={0} cy={0} r={p.noR * 1.7} fill={`url(#${uid}-core)`} />
                  <g filter={`url(#${uid}-gn)`}>
                    {Array.from({ length: p.noVoltas }, (_, k) => (
                      <ellipse
                        key={k}
                        cx={Math.sin(k * 2.1) * 16}
                        cy={Math.cos(k * 1.7) * 14}
                        rx={p.noR * (0.58 + ((k * 7) % 5) * 0.085)}
                        ry={p.noR * (0.94 - ((k * 3) % 4) * 0.13)}
                        fill="none"
                        stroke={p.corNo}
                        strokeWidth={p.noSw}
                        opacity={0.88}
                        transform={`rotate(${(k * 180) / p.noVoltas + giro * 2})`}
                      />
                    ))}
                  </g>
                </g>
              ) : null}

              {opPast > 0.01
                ? fios.map((f, i) => {
                    const h = cabeca(f, fv, p.fCentro);
                    const pt = pontoEm(f, h);

                    const r = ((i * 45 + 22 + Math.sin(i * 3.1) * 13) * Math.PI) / 180;
                    const jit = fv > p.fCentro ? Math.sin((fv - p.fCentro) * 0.55 + i * 1.3) * 8 : 0;
                    const x = pt.x + Math.cos(r) * (dR + jit);
                    const y = pt.y + Math.sin(r) * (dR + jit);
                    const tilt = fv > p.fCentro ? Math.sin(i * 2.3) * 7 : 0;
                    return (
                      <g key={i} opacity={opPast}>
                        {dR > 6 ? (
                          <line
                            x1={pt.x}
                            y1={pt.y}
                            x2={x}
                            y2={y}
                            stroke={f.cor}
                            strokeWidth={p.fioSw * 0.8}
                            opacity={0.75 * opFio}
                          />
                        ) : null}
                        <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${escPast})`}>
                          <path
                            d={`M ${-meia.w + 22} ${-meia.h}
                                h ${p.pastW - 44} a 22 22 0 0 1 22 22
                                v ${p.pastH - 44} a 22 22 0 0 1 -22 22
                                h ${-(p.pastW - 110)} l -30 34 l 4 -34
                                h ${-40} a 22 22 0 0 1 -22 -22
                                v ${-(p.pastH - 44)} a 22 22 0 0 1 22 -22 z`}
                            fill={p.pastFill}
                            fillOpacity={0.94}
                            stroke={f.cor}
                            strokeWidth={3.5}
                            filter={`url(#${uid}-g)`}
                          />
                          <rect
                            x={-meia.w + 24}
                            y={-meia.h + 26}
                            width={p.pastW - 66}
                            height={12}
                            rx={6}
                            fill={f.cor}
                            opacity={0.8}
                          />
                          <rect
                            x={-meia.w + 24}
                            y={-meia.h + 52}
                            width={p.pastW - 98}
                            height={12}
                            rx={6}
                            fill={f.cor}
                            opacity={0.52}
                          />
                          <rect
                            x={-meia.w + 24}
                            y={-meia.h + 78}
                            width={p.pastW - 132}
                            height={12}
                            rx={6}
                            fill={f.cor}
                            opacity={0.34}
                          />
                        </g>
                      </g>
                    );
                  })
                : null}
              {cruzes.map((c, i) => {
                const dt = frame - c.f;
                const op = dt === 0 ? 1 : dt === 1 ? 0.45 : 0;
                if (op <= 0 || frame > p.fAperta) return null;
                return (
                  <g key={i} opacity={op}>
                    <circle cx={c.x} cy={c.y} r={p.cruzR * 2.6} fill="#FFFFFF" opacity={0.18} />
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={p.cruzR}
                      fill="#FFFFFF"
                      filter={`url(#${uid}-g)`}
                    />
                  </g>
                );
              })}
            </g>
          </g>
        </svg>

        <AbsoluteFill style={{ left: p.cx - 960, top: p.cy - 540 }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.fAperta}
            colors={[p.corA, p.corB]}
            count={12}
            spread={180}
          />
        </AbsoluteFill>
      </AbsoluteFill>

      <Flash opacity={impCruz.flash * 0.5} color="#FFFFFF" at="50% 47%" />
      <Flash opacity={Math.max(0, flashTrava)} color={p.corNo} at="50% 47%" />
    </AbsoluteFill>
  );
};
