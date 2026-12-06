import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  BalaoFala,
  EstadoNo,
  FIO,
  Filete,
  Fio,
  NoBalao,
  Pt,
  nosDaIlha,
  nosDoPassado,
  stagger,
} from "./fioDoAssunto";

export const assuntoQueNaoFechaSchema = z.object({
  durF: z.number().default(417),

  impactFrame: z.number().default(361),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(620),
  zonaH: z.number().default(170),
  scrimOp: z.number().default(0.88),

  scrimSangria: z.number().default(30),
  scrimFadeR: z.number().default(96),
  scrimFadeB: z.number().default(78),

  scrimSangriaB: z.number().default(70),
  fadeInF: z.number().default(6),
  fadeOutF: z.number().default(6),

  fFio: z.number().default(4),

  fBalaoNovo: z.number().default(37),

  fFalha: z.number().default(64),

  fPulsoVelhos: z.number().default(88),

  fTremor: z.number().default(170),

  fCiclo0: z.number().default(182),
  cicloDurF: z.number().default(39),
  ciclos: z.number().default(3),

  fTrava: z.number().default(301),

  fVarredura: z.number().default(351),

  fDesce: z.number().default(389),

  fSai: z.number().default(409),
  saidaDx: z.number().default(-300),

  opLacrado: z.number().default(0.45),
  rotuloA: z.string().default(""),
  rotuloB: z.string().default(""),
});
export type AssuntoQueNaoFechaProps = z.infer<typeof assuntoQueNaoFechaSchema>;
export const assuntoQueNaoFechaDefaults: AssuntoQueNaoFechaProps =
  assuntoQueNaoFechaSchema.parse({});

const GID = "u303";

const pontoNoFio = (nos: Pt[], u: number): Pt => {
  const total = nos.reduce(
    (a, n, i) => (i === 0 ? 0 : a + Math.hypot(n.x - (nos[i - 1] as Pt).x, n.y - (nos[i - 1] as Pt).y)),
    0,
  );
  let d = Math.max(0, Math.min(1, u)) * total;
  for (let i = 1; i < nos.length; i++) {
    const a = nos[i - 1] as Pt;
    const b = nos[i] as Pt;
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    if (d <= L || i === nos.length - 1) {
      const k = L > 0 ? Math.min(1, d / L) : 0;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
    d -= L;
  }
  return nos[nos.length - 1] as Pt;
};

const sino = (f: number, a: number, b: number) =>
  interpolate(f, [a, a + (b - a) * 0.55, b], [0, 1, 0], clamp);

export const MotionAssuntoQueNaoFecha: React.FC<AssuntoQueNaoFechaProps> = ({
  durF,
  impactFrame,
  transparent,
  zonaX,
  zonaY,
  zonaW,
  zonaH,
  scrimOp,
  scrimSangria,
  scrimFadeR,
  scrimFadeB,
  scrimSangriaB,
  fadeInF,
  fadeOutF,
  fFio,
  fBalaoNovo,
  fFalha,
  fPulsoVelhos,
  fTremor,
  fCiclo0,
  cicloDurF,
  ciclos,
  fTrava,
  fVarredura,
  fDesce,
  fSai,
  saidaDx,
  opLacrado,
  rotuloA,
  rotuloB,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.4, pulse: 0.14 });

  const fade =
    interpolate(frame, [0, fadeInF], [0, 1], clamp) *
    interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp);

  const ilha = nosDaIlha();

  const desce = interpolate(frame, [fDesce, fDesce + 8], [0, 1], { ...clamp, easing: SUCK });
  const blurDesce = 3.6 * sino(frame, fDesce, fDesce + 8);
  const encaixe = interpolate(frame, [fDesce + 8, fDesce + 12, fDesce + 20], [0, 1, 0], clamp);

  const passado = nosDoPassado();
  const nos: Pt[] = ilha.map((n, i) => {
    const q = passado[i] as Pt;
    return { x: n.x + (q.x - n.x) * desce, y: n.y + (q.y - n.y) * desce };
  });
  const no5 = nos[4] as Pt;
  const no1 = nos[0] as Pt;

  const pFio = interpolate(frame, [fFio, fFio + 21], [0, 1], { ...clamp, easing: OUT });
  const tNo = (i: number) => stagger(frame - fFio, i, 4.25, 6);

  const cic = (() => {
    for (let k = 0; k < ciclos; k++) {
      const c = fCiclo0 + k * cicloDurF;
      if (frame >= c && frame < c + cicloDurF) return { k, l: frame - c, c };
    }
    return null;
  })();

  const tinta = (() => {
    if (frame >= fTrava) return interpolate(frame, [fTrava, fTrava + 5], [0, 1], { ...clamp, easing: SNAP });
    if (cic) {
      const amp = 0.42 - 0.09 * cic.k;
      if (cic.l < 8) return interpolate(cic.l, [0, 8], [0, amp], { ...clamp, easing: OUT });
      if (cic.l < 14) return amp;
      if (cic.l < 20) return interpolate(cic.l, [14, 20], [amp, 0], { ...clamp, easing: SUCK });
      return 0;
    }
    if (frame < fFalha) return interpolate(frame, [fFio + 18, fFio + 24], [0, 0.85], { ...clamp, easing: OUT });
    return interpolate(frame, [fFalha, fFalha + 6], [0.85, 0], { ...clamp, easing: SUCK });
  })();
  const travado = frame >= fTrava + 5;

  const dreno = cic ? cic.c + 14 : fFalha;
  const falhando = !travado && frame >= dreno && frame < dreno + 1;
  const estadoNo5: EstadoNo = travado ? "cheio" : falhando ? "falha" : tinta > 0.01 ? "tinta" : "aceso";

  const escTrava = interpolate(frame, [fTrava, fTrava + 3, fTrava + 8], [1, 1.15, 1], { ...clamp, easing: SNAP });

  const ret = (() => {
    if (frame >= fTrava) {

      return {
        p: interpolate(frame, [fTrava, fTrava + 8], [1, 1.3], clamp),
        op: interpolate(frame, [fTrava, fTrava + 8], [0.55, 0], clamp),
        blur: 0,
      };
    }
    if (cic) {
      if (cic.l < 17) return { p: 1, op: 0.55, blur: 0 };
      if (cic.l < 20) return { p: 1, op: interpolate(cic.l, [17, 20], [0.55, 0], clamp), blur: 0 };
      if (cic.l < 28)
        return {
          p: interpolate(cic.l, [20, 28], [0, 1], { ...clamp, easing: SUCK }),
          op: 1,
          blur: 3.4 * sino(cic.l, 20, 28),
        };
      return { p: 1, op: 0.55, blur: 0 };
    }
    const a = fFalha + 6;
    if (frame < a) return { p: 0, op: 0, blur: 0 };
    if (frame < a + 8)
      return {
        p: interpolate(frame, [a, a + 8], [0, 1], { ...clamp, easing: SUCK }),
        op: 1,
        blur: 3.4 * sino(frame, a, a + 8),
      };
    return { p: 1, op: 0.55, blur: 0 };
  })();

  const reengate = interpolate(frame, [fFalha + 13, fFalha + 15, fFalha + 24], [0, 1, 0], clamp);

  const arrasto = interpolate(frame, [fFalha + 6, fFalha + 20], [0, 1], { ...clamp, easing: SUCK });
  const blurArrasto = 4.2 * sino(frame, fFalha + 6, fFalha + 20);
  const pulsoVelhos =
    interpolate(frame, [fPulsoVelhos, fPulsoVelhos + 5, fPulsoVelhos + 10], [0, 1, 0], clamp) +
    interpolate(frame, [fPulsoVelhos + 11, fPulsoVelhos + 16, fPulsoVelhos + 21], [0, 1, 0], clamp);

  const opVelhos = interpolate(frame, [fTrava + 2, fTrava + 14], [1, 0], clamp);
  const velhos = [
    { x0: 18, x1: 396, y: 2, w: 70, h: 28, cauda: 24, t: tNo(1) },
    { x0: 250, x1: 452, y: 2, w: 70, h: 28, cauda: 288, t: tNo(3) },
  ];

  const tNovo = interpolate(frame, [fBalaoNovo, fBalaoNovo + 8], [0, 1], { ...clamp, easing: SUCK });
  const empurroes = cic ? cic.k + 1 : frame >= fCiclo0 ? ciclos : 0;
  const novoDx = interpolate(frame, [fCiclo0, fCiclo0 + ciclos * cicloDurF], [0, 4 * ciclos], clamp);
  const novoX = 470 + (1 - tNovo) * 70 + novoDx;
  const opNovo =
    tNovo * (1 - 0.06 * empurroes) * interpolate(frame, [impactFrame, impactFrame + 8], [1, 0.5], clamp);

  const varre = interpolate(frame, [fVarredura, impactFrame], [0, 1], { ...clamp, easing: OUT });
  const cabeca = pontoNoFio(nos, varre);
  const opCiano = varre * interpolate(frame, [impactFrame, impactFrame + 6], [1, 0], clamp);
  const opOuro = interpolate(frame, [impactFrame, impactFrame + 6], [1, opLacrado], clamp);
  const flashPonto = interpolate(frame, [impactFrame - 1, impactFrame, impactFrame + 1, impactFrame + 6], [0, 1, 0.5, 0], clamp);
  const ricT = interpolate(frame, [impactFrame, impactFrame + 14], [0, 1], { ...clamp, easing: OUT });
  const ricOp = interpolate(frame, [impactFrame, impactFrame + 3, impactFrame + 14], [0, 1, 0], clamp);

  const tremor = frame >= fTremor && frame < fTremor + 4 ? Math.sin((frame - fTremor) * 2.2) * 3 : 0;
  const saiX = interpolate(frame, [fSai, fSai + 8], [0, saidaDx], { ...clamp, easing: SUCK });

  const dx = saiX + tremor + imp.shakeX;
  const dy = imp.shakeY;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox
        x={zonaX - scrimSangria}
        y={zonaY - scrimSangria}
        w={zonaW + scrimSangria}
        h={zonaH + scrimSangria + scrimSangriaB}
        fadeL={2}
        fadeT={2}
        fadeR={scrimFadeR}
        fadeB={scrimFadeB}
        op={scrimOp * fade}
      />
      <svg
        width={zonaW}
        height={zonaH}
        viewBox={`0 0 ${zonaW} ${zonaH}`}
        style={{ position: "absolute", left: zonaX, top: zonaY, overflow: "hidden" }}
      >
        <defs>
          <GlowDefs id={`${GID}-gl`} std={3} />
          <filter id={`${GID}-mb`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={`${Math.max(0.01, ret.blur)} 0.4`} />
          </filter>
          <filter id={`${GID}-mb2`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={`${Math.max(0.01, blurArrasto)} 0.3`} />
          </filter>
          <filter id={`${GID}-mb3`} x="-30%" y="-40%" width="160%" height="180%">
            <feGaussianBlur stdDeviation={`0.3 ${Math.max(0.01, blurDesce)}`} />
          </filter>
          <radialGradient id={`${GID}-fl`}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
            <stop offset="38%" stopColor={KIN.gold} stopOpacity={0.5} />
            <stop offset="100%" stopColor={KIN.gold} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${GID}-fv`}>
            <stop offset="0%" stopColor={KIN.green} stopOpacity={0.8} />
            <stop offset="100%" stopColor={KIN.green} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g opacity={fade} transform={`translate(${dx} ${dy})`}>
          <g
            filter={blurDesce > 0.05 ? `url(#${GID}-mb3)` : undefined}
          >
            <Fio nos={nos} p={pFio} cor={KIN.gold} opacity={opOuro} />

            <g filter={ret.blur > 0.05 ? `url(#${GID}-mb)` : undefined}>
              <Filete nos={nos} p={ret.p} cor={KIN.gold} opacity={ret.op} />
            </g>

            {opCiano > 0.01 && (
              <>
                <Fio nos={nos} p={varre} cor={KIN.cyan} w={FIO.stroke + 0.6} opacity={opCiano} halo />
                <circle
                  cx={cabeca.x}
                  cy={cabeca.y}
                  r={7}
                  fill={KIN.cyan}
                  opacity={0.9 * opCiano}
                  filter={`url(#${GID}-gl)`}
                />
              </>
            )}

            {nos.map((n, i) => {
              if (i === 4) return null;
              return (
                <NoBalao
                  key={i}
                  x={n.x}
                  y={n.y}
                  estado={i === 0 && reengate > 0.02 ? "tinta" : "aceso"}
                  tinta={i === 0 ? reengate * 0.8 : 0}
                  t={tNo(i)}
                  opacity={opOuro}
                  brilho={i === 0 ? reengate : 0}
                />
              );
            })}

            <g transform={`translate(${no5.x} ${no5.y}) scale(${escTrava}) translate(${-no5.x} ${-no5.y})`}>
              <NoBalao
                x={no5.x}
                y={no5.y}
                estado={estadoNo5}
                tinta={tinta}
                t={tNo(4)}
                opacity={opOuro}
                brilho={travado ? 0.6 : tinta}
              />
            </g>
          </g>

          {tNovo > 0.01 && (
            <BalaoFala
              x={novoX}
              y={18}
              w={124}
              h={36}
              estado="aceso"
              cor={KIN.cyan}
              t={tNovo}
              opacity={opNovo}
              caudaX={novoX + 90}
            />
          )}

          <g filter={blurArrasto > 0.05 ? `url(#${GID}-mb2)` : undefined} opacity={opVelhos}>
            {velhos.map((b, i) => {
              const x = b.x0 + (b.x1 - b.x0) * arrasto;
              const s = 1 + 0.1 * pulsoVelhos;
              const cx = x + b.w / 2;
              const cy = b.y + b.h / 2;
              return (
                <g key={i} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
                  <BalaoFala
                    x={x}
                    y={b.y}
                    w={b.w}
                    h={b.h}
                    estado={arrasto > 0.5 ? "solido" : "aceso"}
                    cor={KIN.gold}
                    t={b.t}
                    caudaX={x + (b.cauda - b.x0)}
                  />
                </g>
              );
            })}
          </g>

          {flashPonto > 0.01 && (
            <circle
              cx={no5.x}
              cy={no5.y}
              r={62}
              fill={`url(#${GID}-fl)`}
              opacity={flashPonto}
              style={{ mixBlendMode: "screen" }}
            />
          )}
          {ricOp > 0.01 &&
            [0, 1, 2, 3, 4, 5].map((i) => {
              const a = (i / 6) * Math.PI * 2 + 0.4;
              const d = 14 + ricT * 34;
              return (
                <circle
                  key={i}
                  cx={no5.x + Math.cos(a) * d}
                  cy={no5.y + Math.sin(a) * d}
                  r={2.6 * (1 - ricT * 0.6)}
                  fill={i % 2 ? KIN.gold : KIN.cyan}
                  opacity={ricOp}
                />
              );
            })}

          {encaixe > 0.01 && (
            <ellipse
              cx={(FIO.passado.x1 + FIO.passado.x2) / 2}
              cy={FIO.passado.lane}
              rx={186}
              ry={40}
              fill={`url(#${GID}-fv)`}
              opacity={0.5 * encaixe}
              style={{ mixBlendMode: "screen" }}
            />
          )}

          {rotuloA !== "" && (
            <text x={no1.x} y={158} fill={KIN.gold} fontFamily="Inter" fontWeight={800} fontSize={30}>
              {rotuloA}
            </text>
          )}
          {rotuloB !== "" && (
            <text x={340} y={158} fill={KIN.cyan} fontFamily="Inter" fontWeight={800} fontSize={30}>
              {rotuloB}
            </text>
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
