import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, Rotulo, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

const ROW_Y = 480;
const PX = [330, 750, 1170, 1590];
const L = 300;
const ESC = 0.8;
const LIDER = { x: 960, y: 235 };
const TIMES = [{ x: 440, y: 540 }, { x: 960, y: 540 }, { x: 1480, y: 540 }];
const AG_Y = 835;
const AG_R = 40;
const M = (L * ESC) / 2;

const CASA = [TIMES[0], TIMES[1], LIDER, TIMES[2]];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const along = (pts: number[][], t: number) => {
  const n = pts.length - 1;
  const k = Math.min(n - 1, Math.floor(t * n));
  const u = t * n - k;
  return [lerp(pts[k][0], pts[k + 1][0], u), lerp(pts[k][1], pts[k + 1][1], u)];
};

export const reviewOuEmpresaSchema = z.object({
  durF: z.number().int().default(810),

  beats: z.array(z.number().int()).default([
    74, 98, 125, 166, 208, 243, 262, 313, 394, 440, 487, 518, 540, 575, 645, 688, 721, 751, 785,
  ]),
  nomeB: z.string().default("OpenBot"),
  nomeC: z.string().default("Paperclip"),
  rotReview: z.string().default("review"),
  rotFeatures: z.string().default("features"),
  rotEmpresa: z.string().default("empresa"),
});
export type ReviewOuEmpresaProps = z.infer<typeof reviewOuEmpresaSchema>;
export const reviewOuEmpresaDefaults: ReviewOuEmpresaProps = {
  durF: 810,
  beats: [74, 98, 125, 166, 208, 243, 262, 313, 394, 440, 487, 518, 540, 575, 645, 688, 721, 751, 785],
  nomeB: "OpenBot",
  nomeC: "Paperclip",
  rotReview: "review",
  rotFeatures: "features",
  rotEmpresa: "empresa",
};

const Miolo: React.FC<{ i: number; cor: string; vivo: number }> = ({ i, cor, vivo }) => {
  const p = { fill: "none", stroke: cor, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === 0) {
    return (
      <g>
        <path d="M-70 -56H70V34H-10L-44 66V34H-70Z" {...p} />
        {[-36, 0, 36].map((x, k) => (
          <circle key={k} cx={x} cy={-11} r={6 + (Math.sin(vivo * 0.3 - k) > 0.5 ? 2.5 : 0)} fill={cor} />
        ))}
      </g>
    );
  }
  if (i === 1) {
    return (
      <g>
        <rect x={-78} y={-58} width={156} height={116} rx={12} {...p} />
        <path d="M-48 -22L-18 2L-48 26" {...p} />
        <path d="M0 28H44" {...p} opacity={Math.sin(vivo * 0.35) > 0 ? 1 : 0.15} />
      </g>
    );
  }
  if (i === 2) {
    return (
      <g transform={`rotate(${-32 + Math.sin(vivo * 0.08) * 4})`}>
        <path d="M-18 -30V40A26 26 0 0 0 34 40V-48A40 40 0 0 0 -46 -48V44" {...p} />
      </g>
    );
  }
  return (
    <g transform={`rotate(${vivo * 1.2})`}>
      <circle r={34} {...p} />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} d="M0 -46V-68" {...p} transform={`rotate(${a})`} />
      ))}
      <circle r={7} fill={cor} />
    </g>
  );
};

const Conteudo: React.FC<ReviewOuEmpresaProps> = ({
  durF, beats, nomeB, nomeC, rotReview, rotFeatures, rotEmpresa,
}) => {
  const frame = Math.min(useCurrentFrame(), durF);
  const [bOuv, bFerr, b1, b2, b3, b4, bOutras, bGente, bRev, bMostra, bFunc, bFeat,
    bPouca, bPerc, bCheg, , bConst, bEmp, bAuto] = beats;
  const bIn = [b1, b2, b3, b4];
  const bLupa = [bRev, bMostra, bFunc, bFeat];
  const on = (f: number, d = 12) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: DESLIZE });

  const lupa = deslize(frame, { entra: bRev - 8, sai: bPouca, dur: 16, de: "esq", dist: 160 });
  const lupaOn = on(bRev - 8, 10) * (1 - on(bPouca, 10));
  const lx = interpolate(
    frame,
    [bRev, bMostra - 14, bMostra, bFunc - 14, bFunc, bFeat - 12, bFeat],
    [PX[0], PX[0], PX[1], PX[1], PX[2], PX[2], PX[3]],
    { ...clamp, easing: PASSEIO },
  );
  const foco = (i: number) => Math.max(0, 1 - Math.abs(lx - PX[i]) / 210);

  const escuro = on(bPouca, 14) * (1 - on(bCheg, 16));
  const T = 0.2 * interpolate(frame, [bCheg, bConst], [0, 1], { ...clamp, easing: PASSEIO }) +
    0.8 * interpolate(frame, [bConst, bConst + 18], [0, 1], { ...clamp, easing: DESLIZE });
  const planta = on(bPerc, 50);
  const linhas = on(bEmp, 18);
  const encaixe = on(bConst + 6, 10) * (1 - 0.65 * on(bConst + 16, 24));

  const fio = { fill: "none", strokeWidth: 2.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />

      <div style={{ position: "absolute", left: 0, right: 0, top: 96, display: "flex", justifyContent: "center",
        ...deslize(frame, { entra: bFerr, sai: bPouca, dur: 16, de: "cima", dist: 40 }) }}>
        <Rotulo corpo={34}>ferramentas</Rotulo>
      </div>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {frame < b4 + 20
          ? [0, 1, 2].map((k) => {
              const t = ((frame - bOuv + 200 - k * 16) % 62) / 62;
              return (
                <line key={k} x1={lerp(120, 1800, t)} y1={ROW_Y - 170} x2={lerp(120, 1800, t)} y2={ROW_Y + 170}
                  stroke={VIDRO.acento} strokeWidth={2.5} opacity={(1 - Math.abs(t - 0.5) * 2) * 0.5 * (1 - on(b4, 20))} />
              );
            })
          : null}

        {planta > 0 ? (
          <rect x={150} y={60} width={1620} height={870} rx={44} stroke={VIDRO.apagado} {...fio}
            pathLength={1} strokeDasharray={`${planta} 1`} opacity={0.55} />
        ) : null}
        {[LIDER, ...TIMES].map((c, k) => {
          const o = on(bPerc + 8 + k * 4, 14) * (1 - T);
          return o > 0.01 ? (
            <rect key={k} x={c.x - M} y={c.y - M} width={M * 2} height={M * 2} rx={26} stroke={VIDRO.apagado} {...fio}
              strokeDasharray="14 12" strokeDashoffset={-frame * 0.6} opacity={o * 0.6} />
          ) : null;
        })}

        {linhas > 0
          ? TIMES.map((t, k) => (
              <g key={k}>
                <path d={`M${LIDER.x} ${LIDER.y + M}V${LIDER.y + M + 32}H${t.x}V${t.y - M}`} stroke={VIDRO.acento} {...fio}
                  pathLength={1} strokeDasharray={`${linhas} 1`} opacity={0.9} />
                {[-150, 0, 150].map((dx, j) => {
                  const pts = [[t.x, t.y + M], [t.x, t.y + M + 60], [t.x + dx, t.y + M + 60], [t.x + dx, AG_Y - AG_R]];
                  const acende = on(bAuto + (k * 3 + j) * 2, 10);
                  const [sx, sy] = along(pts, (frame * 0.035 + (k * 3 + j) * 0.17) % 1);
                  return (
                    <g key={j}>
                      <path d={`M${pts.map((p) => p.join(" ")).join("L")}`} {...fio} pathLength={1}
                        stroke={acende > 0.5 ? VIDRO.acento : VIDRO.apagado} strokeDasharray={`${linhas} 1`} opacity={0.5 + 0.4 * acende} />
                      {acende > 0 ? <circle cx={sx} cy={sy} r={5} fill={VIDRO.tinta} opacity={acende} /> : null}
                    </g>
                  );
                })}
              </g>
            ))
          : null}

        {PX.map((x0, i) => {
          const o = (1 - on(bIn[i], 10)) * (0.4 + 0.15 * Math.sin(frame * 0.12 + i) + 0.25 * on(bFerr, 10));
          return o > 0.01 ? (
            <rect key={i} x={x0 - L / 2} y={ROW_Y - L / 2} width={L} height={L} rx={30} stroke={VIDRO.apagado} {...fio}
              strokeDasharray="18 14" strokeDashoffset={-frame * 0.6} opacity={o} />
          ) : null;
        })}

        {[0, 1, 2, 3, 4, 5].map((k) => {
          const o = on(bOutras + k * 3, 14) * (1 - on(bRev - 24, 10));
          return o > 0.01 ? (
            <rect key={k} x={480 + k * 176} y={(k % 2 ? 776 : 800) + (1 - on(bOutras + k * 3, 16)) * 40} width={84} height={84} rx={18}
              stroke={VIDRO.apagado} {...fio} opacity={o * 0.6} />
          ) : null;
        })}

        {Array.from({ length: 11 }, (_, k) => {
          const eleito = k === 5;
          const o = on(bGente + k * 3, 14) * (eleito ? 1 - on(bCheg, 16) : 1 - 0.85 * on(bPouca + k, 14)) * (1 - on(bCheg, 16));
          if (o <= 0.01) return null;
          const luz = eleito ? on(bPouca, 10) : 0;
          const cor = luz > 0.5 ? VIDRO.acento : VIDRO.apagado;
          const px = 360 + k * 120;
          const py = 1000 + (1 - on(bGente + k * 3, 16)) * 30;
          return (
            <g key={k} opacity={o} transform={`translate(${px} ${py}) scale(${1.1 + luz * 0.15})`}
              style={luz > 0 ? { filter: `drop-shadow(0 0 ${14 * luz}px ${VIDRO.acento})` } : undefined}>
              <circle cy={-34} r={16} stroke={cor} {...fio} strokeWidth={3} />
              <path d="M-30 28A30 32 0 0 1 30 28" stroke={cor} {...fio} strokeWidth={3} />
            </g>
          );
        })}
      </svg>

      {PX.map((x0, i) => {
        const mov = deslize(frame, { entra: bIn[i], dur: 18, de: "baixo", dist: 150 });
        const movOp = Number(mov.opacity);
        const x = lerp(x0, CASA[i].x, T);
        const y = lerp(ROW_Y, CASA[i].y, T);
        const f = foco(i);
        const lider = i === 2;
        const op = (1 - lupaOn * 0.45 * (1 - f)) * (1 - escuro * 0.45);
        const aceso = Math.max(f * lupaOn * 0.9, encaixe, lider ? on(bEmp, 10) : 0);
        const brilho = frame < bConst
          ? interpolate(frame - bIn[i], [4, 30], [0, 1], { ...clamp, easing: DESLIZE })
          : interpolate(frame - bConst, [4, 30], [0, 1], { ...clamp, easing: DESLIZE });
        const c = aceso > 0.5 ? VIDRO.acento : VIDRO.tinta;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x - L / 2, top: y - L / 2, width: L, height: L,
              transform: `${mov.transform} scale(${lerp(1, ESC, T)})` }}>
              <Vidro brilho={brilho} raio={34} style={{ width: L, height: L, opacity: movOp * op }}>
                <svg width={L} height={L} viewBox={`${-L / 2} ${-L / 2} ${L} ${L}`}>
                  <g transform="scale(1.25)"><Miolo i={i} cor={c} vivo={frame + i * 9} /></g>
                </svg>
              </Vidro>
              <div style={{ position: "absolute", inset: 0, borderRadius: 34, border: `3px solid ${VIDRO.acento}`,
                boxShadow: `0 0 ${50 * aceso}px ${VIDRO.acento}88, inset 0 0 ${40 * aceso}px ${VIDRO.acento}33`,
                opacity: aceso * movOp }} />
            </div>

            {frame >= bLupa[i] - 2 && frame < bPouca + 12
              ? [0, 1, 2].map((k) => {
                  const o = on(bLupa[i] + k * 4, 14) * (1 - on(bPouca, 10));
                  const lig = Math.sin(frame * 0.14 + k * 1.7 + i) > 0;
                  return (
                    <div key={k} style={{ position: "absolute", left: x0 - 150 + k * 104, top: 232 + (1 - o) * 24, width: 92, height: 40,
                      borderRadius: 20, border: `2.5px solid ${lig ? VIDRO.acento : VIDRO.apagado}`, boxSizing: "border-box",
                      opacity: o * (0.5 + 0.5 * f) }}>
                      <div style={{ position: "absolute", top: 6, left: lig ? 56 : 8, width: 23, height: 23, borderRadius: "50%",
                        background: lig ? VIDRO.acento : VIDRO.apagado }} />
                    </div>
                  );
                })
              : null}
          </React.Fragment>
        );
      })}

      {[[nomeB, 1, b2], [nomeC, 2, b3]].map(([t, i, b]) => (
        <div key={i as number} style={{ position: "absolute", left: PX[i as number] - 200, width: 400, top: 672, textAlign: "center",
          fontFamily: SANS, fontWeight: 700, fontSize: 46, letterSpacing: -1, color: VIDRO.tinta,
          ...(() => { const m = deslize(frame, { entra: (b as number) + 5, sai: bPouca, dur: 16, de: "baixo", dist: 30 });
            return { transform: m.transform, opacity: Number(m.opacity) * (1 - lupaOn * 0.45) }; })() }}>
          {t}
        </div>
      ))}

      {lupaOn > 0 ? (
        <div style={{ position: "absolute", left: lx - 250, top: ROW_Y - 250, width: 500, height: 500, ...lupa }}>
          <svg width={500} height={500} viewBox="-250 -250 500 500">
            <circle r={178} fill="rgba(255,255,255,0.035)" stroke={VIDRO.tinta} strokeWidth={3} />
            <path d="M127 127L205 205" stroke={VIDRO.tinta} strokeWidth={9} strokeLinecap="round" />
            <path d="M-140 -56A150 150 0 0 1 -56 -140" fill="none" stroke={VIDRO.tinta} strokeWidth={2.5} opacity={0.6} strokeLinecap="round" />
          </svg>
        </div>
      ) : null}

      <div style={{ position: "absolute", left: lx - 200, width: 400, top: 752, textAlign: "center",
        ...deslize(frame, { entra: bRev + 2, sai: bFunc - 14, dur: 16, de: "baixo", dist: 30 }) }}>
        <Pilula corpo={38}>{rotReview}</Pilula>
      </div>
      <div style={{ position: "absolute", left: PX[3] - 200, width: 400, top: 752, textAlign: "center",
        ...deslize(frame, { entra: bFeat, sai: bPouca, dur: 16, de: "baixo", dist: 30 }) }}>
        <Pilula corpo={38}>{rotFeatures}</Pilula>
      </div>

      {frame >= bEmp
        ? TIMES.flatMap((t, k) => [-150, 0, 150].map((dx, j) => {
            const m = deslize(frame, { entra: bEmp + 6 + (k * 3 + j) * 2, dur: 16, de: "cima", dist: 30 });
            const acende = on(bAuto + (k * 3 + j) * 2, 10);
            return (
              <div key={`${k}-${j}`} style={{ position: "absolute", left: t.x + dx - AG_R, top: AG_Y - AG_R, width: AG_R * 2, height: AG_R * 2,
                boxSizing: "border-box", borderRadius: "50%", border: `3px solid ${acende > 0.5 ? VIDRO.acento : VIDRO.apagado}`,
                background: `${comAlfa(VIDRO.acento, 0.06 + 0.2 * acende)}`, boxShadow: `0 0 ${34 * acende}px ${VIDRO.acento}88`, ...m }}>
                <div style={{ position: "absolute", left: "50%", top: "50%", width: 22, height: 22, margin: -11, borderRadius: "50%",
                  background: acende > 0.5 ? VIDRO.tinta : VIDRO.apagado }} />
              </div>
            );
          }))
        : null}

      <div style={{ position: "absolute", left: 210, top: 112, ...deslize(frame, { entra: bEmp, dur: 16, de: "esq", dist: 60 }) }}>
        <Pilula corpo={46}>{rotEmpresa}</Pilula>
      </div>
    </AbsoluteFill>
  );
};

export const MotionReviewOuEmpresa: React.FC<ReviewOuEmpresaProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);
