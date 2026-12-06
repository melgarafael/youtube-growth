import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Laje, LajeDefs, ModuloSistema, flutua, lajeGeo, MORTO } from "./lajeVps";
import { Glifo } from "./glifosV2";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const BOX = { w: 470, h: 360 };
const REPO = { x: 235, y: 70, tam: 72 };
const LAJES = [80, 235, 390];
const Y_LAJE = 250;
const W_LAJE = 100;
const BARREIRA = { x0: 20, x1: 450, y: 190 };

const CURSORES: [number, number][] = [[-30, 40], [500, 30], [-20, 200], [500, 210], [235, -40]];

export const mesmoCodigoSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  impactFrame: z.number().int(),
  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),
  corBase: z.string(), corPulso: z.string(), corOk: z.string(), corFalha: z.string(), corMorta: z.string(),
  sw: z.number(),
});
export const mesmoCodigoDefaults: z.infer<typeof mesmoCodigoSchema> = {
  durF: 271, transparent: true, impactFrame: 92,
  zx: 1450, zy: 0, zw: 470, zh: 360,
  scrimOp: 0.76, scrimFadeL: 60, scrimFadeR: 0, scrimFadeT: 0, scrimFadeB: 70,
  fadeOutF: 7,
  corBase: KIN.gold, corPulso: KIN.cyan, corOk: KIN.green, corFalha: KIN.red, corMorta: MORTO,
  sw: 3,
};

export const MotionMesmoCodigoCopiasIsoladas: React.FC<z.infer<typeof mesmoCodigoSchema>> = ({
  durF, transparent, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  corBase, corPulso, corOk, corFalha, corMorta, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.07, flashDur: 9 });

  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = c01(ip(frame, [0, 5], [0, 1], OUT));
  const vivo = fade * entra;

  const s = Math.min(zw / BOX.w, zh / BOX.h);
  const tx = zx + (zw - BOX.w * s) / 2;
  const ty = zy + (zh - BOX.h * s) / 2;
  const glow = "url(#mc-glow)";

  const F = { repo: 0, toca: 12, fios: 29, fios2: 35, abre: 61, faisca: 85, barreira: 92,
              verde: 121, grade: 173, adensa: 224, apaga: 268 };

  const repoP = c01(ip(frame, [F.repo, F.repo + 9], [0, 1], OUT));
  const conv = c01(ip(frame, [0, 12], [0, 1], SUCK));
  const pulsoRepo = ip(frame, [F.toca, F.toca + 3, F.toca + 14], [0, 1, 0]);

  const fiosP = c01(ip(frame, [F.fios, F.fios + 12], [0, 1], OUT));
  const abre = c01(ip(frame, [F.abre, F.abre + 8], [0, 1], OUT));

  const escorre = c01(ip(frame, [F.faisca, F.faisca + 9], [0, 1], SUCK));
  const barreiraP = c01(ip(frame, [F.barreira - 6, F.barreira], [0, 1], OUT));
  const yBarreira = BARREIRA.y;
  const repoRed = ip(frame, [F.faisca, F.faisca + 2, F.faisca + 10, F.apaga, F.apaga + 8], [0, 1, 0.55, 0.55, 0]);
  const tremeRepo = frame >= F.faisca && frame < F.faisca + 8 ? Math.sin(frame * 3.4) * 3 : 0;
  const morreVermelho = c01(ip(frame, [F.barreira, F.barreira + 8], [1, 0]));

  const pulsoVerde = ip(frame, [F.verde, F.verde + 4, F.verde + 18], [0, 1, 0]);
  const gradeP = c01(ip(frame, [F.grade, F.grade + 14], [0, 1], OUT));
  const adensa = c01(ip(frame, [F.adensa, F.adensa + 12], [0, 1], OUT));
  const fragmentos = c01(ip(frame, [F.apaga, F.apaga + 10], [0, 1], OUT));

  const bob = flutua(frame);

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="mc-glow" std={3} /></defs>
        <LajeDefs id="mc-laje" />

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY}) translate(${tx} ${ty}) scale(${s})`}>
          {LAJES.map((cx, i) => {
            const y0 = REPO.y + REPO.tam * 0.5;
            const y1 = Y_LAJE - 14;
            const yFim = y0 + (y1 - y0) * fiosP;
            const abaixoBarreira = fiosP > 0.5;
            return (
              <g key={`fio${i}`}>
                <line x1={REPO.x} y1={y0} x2={cx} y2={yFim}
                  stroke={corBase} strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray="6 5" />
                {abaixoBarreira ? (
                  <line x1={REPO.x + (cx - REPO.x) * ((yBarreira - y0) / (y1 - y0))} y1={yBarreira}
                    x2={cx} y2={y1} stroke={corBase} strokeOpacity={0.75} strokeWidth={2} strokeDasharray="6 5" />
                ) : null}
                {escorre > 0.01 && morreVermelho > 0.01 ? (
                  (() => {
                    const tMax = (yBarreira - y0) / (y1 - y0);
                    const t = Math.min(escorre, tMax);
                    return (
                      <g opacity={0.95 * morreVermelho}>
                        <line x1={REPO.x} y1={y0}
                          x2={REPO.x + (cx - REPO.x) * t} y2={y0 + (y1 - y0) * t}
                          stroke={corFalha} strokeOpacity={0.22} strokeWidth={11}
                          strokeLinecap="round" />
                        <line x1={REPO.x} y1={y0}
                          x2={REPO.x + (cx - REPO.x) * t} y2={y0 + (y1 - y0) * t}
                          stroke={corFalha} strokeWidth={3.5} strokeLinecap="round" />
                      </g>
                    );
                  })()
                ) : null}
              </g>
            );
          })}

          {barreiraP > 0.01 ? (
            <g opacity={0.95}>
              <line x1={BARREIRA.x0} y1={yBarreira}
                x2={BARREIRA.x0 + (BARREIRA.x1 - BARREIRA.x0) * barreiraP} y2={yBarreira}
                stroke={corPulso} strokeOpacity={0.2} strokeWidth={12} strokeLinecap="round" />
              <line x1={BARREIRA.x0} y1={yBarreira}
                x2={BARREIRA.x0 + (BARREIRA.x1 - BARREIRA.x0) * barreiraP} y2={yBarreira}
                stroke={corPulso} strokeWidth={3} strokeLinecap="round" />
            </g>
          ) : null}

          {LAJES.map((cx, i) => {
            const sobe = c01(ip(frame, [F.abre + i * 3, F.abre + i * 3 + 10], [0, 12], OUT));
            const lj = lajeGeo(cx, Y_LAJE - sobe + bob, W_LAJE);
            const solido = c01(ip(frame, [F.abre + i * 3 + 4, F.abre + i * 3 + 12], [0, 1], OUT));
            return (
              <g key={`lj${i}`}>
                <Laje g={lj} p={1} estado="solida"
                  costura={(0.25 + 0.75 * solido) * (0.75 + 0.25 * Math.sin(frame / 8 + i))}
                  corCostura={pulsoVerde > 0.3 ? corOk : corPulso} sombra={0.3} />
                <ModuloSistema x={lj.cx} y={lj.y - 2} w={60} h={36}
                  estado={solido > 0.5 ? "solido" : "fantasma"}
                  op={solido > 0.5 ? 1 : 0.9} whats={pulsoVerde} glow={glow}
                  pulso={1 + 0.1 * pulsoVerde} />
                {abre > 0.01 && solido < 0.99 ? (
                  (() => {
                    const t = c01(ip(frame, [F.abre + i * 3, F.abre + i * 3 + 12], [0, 1], SUCK));
                    const y0 = REPO.y + REPO.tam * 0.4;
                    return (
                      <rect x={REPO.x + (cx - REPO.x) * t - 10} y={y0 + (lj.y - 22 - y0) * t}
                        width={20} height={20} rx={4} fill={corBase} fillOpacity={0.85}
                        stroke={corBase} strokeWidth={1.4} />
                    );
                  })()
                ) : null}
                {gradeP > 0.01
                  ? (() => {
                      const linhas = 3 + Math.round(3 * adensa);
                      const cols = 6 + Math.round(6 * adensa);
                      const r = 2 + 1 * (1 - adensa);
                      const passoX = (W_LAJE - 12) / (cols - 1);
                      const pontos = [];
                      for (let L = 0; L < linhas; L++) {
                        const opL = c01(ip(frame, [F.grade + L * 3, F.grade + L * 3 + 8], [0, 1]));
                        for (let c = 0; c < cols; c++) {
                          pontos.push(
                            <circle key={`p${L}-${c}`} cx={cx - (W_LAJE - 12) / 2 + c * passoX}
                              cy={lj.pes[0].y1 + 10 + L * 11} r={r}
                              fill={corOk} opacity={0.6 * opL * gradeP} />,
                          );
                        }
                      }
                      return <g>{pontos}</g>;
                    })()
                  : null}
              </g>
            );
          })}

          <g transform={`translate(${tremeRepo} 0)`}>
            {pulsoRepo > 0.02 ? (
              <circle cx={REPO.x} cy={REPO.y} r={44 + 26 * pulsoRepo}
                fill="none" stroke={corBase} strokeOpacity={0.55 * (1 - pulsoRepo)} strokeWidth={2.5} />
            ) : null}
            <circle cx={REPO.x} cy={REPO.y} r={REPO.tam * 0.62}
              fill={corBase} fillOpacity={0.06 + 0.1 * pulsoRepo} />
            <g transform={`translate(${REPO.x} ${REPO.y}) scale(${c01(repoP)})`}>
              <Glifo nome="repo" cor={repoRed > 0.3 ? corFalha : corBase} tam={REPO.tam} peso={2} filtro={glow} />
            </g>
            {abre > 0.01 ? (
              <line x1={REPO.x - 26} y1={REPO.y - REPO.tam * 0.42}
                x2={REPO.x + 26} y2={REPO.y - REPO.tam * 0.42}
                stroke={corBase} strokeWidth={2.6} strokeLinecap="round"
                transform={`rotate(${-30 * abre} ${REPO.x - 26} ${REPO.y - REPO.tam * 0.42})`} />
            ) : null}
            {repoRed > 0.02 ? (
              <circle cx={REPO.x + 30} cy={REPO.y - 26} r={7} fill={corFalha}
                opacity={repoRed} filter={glow} />
            ) : null}
            {fragmentos > 0.01 && fragmentos < 0.99
              ? [0, 1, 2].map((k) => (
                  <circle key={`fr${k}`} cx={REPO.x + 30 + Math.cos(k * 2.1) * 26 * fragmentos}
                    cy={REPO.y - 26 + Math.sin(k * 2.1) * 26 * fragmentos - 10 * fragmentos}
                    r={3} fill={corFalha} opacity={0.9 * (1 - fragmentos)} />
                ))
              : null}
          </g>

          {CURSORES.map(([cx0, cy0], i) => {
            const t = c01(ip(frame, [i * 2, 12 + i * 2], [0, 1], SUCK));
            const op = c01(ip(frame, [0, 4], [0, 1])) * c01(ip(frame, [F.toca + 2, F.toca + 12], [1, 0]));
            if (op <= 0.01) return null;
            const ang = Math.atan2(REPO.y - cy0, REPO.x - cx0);
            return (
              <g key={`cu${i}`} opacity={op}
                transform={`translate(${cx0 + (REPO.x - cx0) * t} ${cy0 + (REPO.y - cy0) * t}) rotate(${(ang * 180) / Math.PI})`}>
                <Glifo nome="cursor" cor={corPulso} tam={18} peso={2} />
              </g>
            );
          })}
        </g>

        {imp.flash > 0.005 ? (
          <rect x={zx} y={zy} width={zw} height={zh} fill={corPulso}
            opacity={imp.flash * 0.5 * vivo} style={{ mixBlendMode: "screen" }} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
