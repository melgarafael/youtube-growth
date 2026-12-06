import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { Flash, KIN, OUT, Ricochet, SNAP, SUCK, Vignette, clamp, useImpact } from "./fx";
import { Anel, ArvoreDefs, Corpo, POSES, Tronco, corpo } from "./arvoreDoRepo";
import { Laje, LajeDefs, MORTO, lajeGeo } from "./lajeVps";

export const semRiscoJuridicoSchema = z.object({
  durF: z.number().default(150),

  transparent: z.boolean().default(false),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(0),
  fadeOutF: z.number().default(0),

  aneis: z.number().default(4),
  grossura: z.number().default(1),

  assentaPx: z.number().default(18),
  durAssenta: z.number().default(8),
  staggerAnel: z.number().default(2),

  fMitose: z.number().default(10),
  durMitose: z.number().default(12),
  cxDireita: z.number().default(1500),
  fSegunda: z.number().default(61),
  cxEsquerda: z.number().default(420),

  nRastro: z.number().default(3),

  fVende: z.number().default(33),
  durLaje: z.number().default(12),
  lajeW: z.number().default(620),
  lajeCopiaW: z.number().default(400),
  lajeY: z.number().default(900),
  ricochetePx: z.number().default(3),
  durPulsoVerde: z.number().default(16),

  fNasce: z.number().default(70),
  fCai: z.number().default(84),
  fQuebra: z.number().default(95),
  fApaga: z.number().default(112),
  cadeadoTam: z.number().default(280),
  cadeadoSw: z.number().default(5),

  cadeadoY: z.number().default(389),

  cadeadoYNasce: z.number().default(-103),
  aberturaAro: z.number().default(30),
  escureceOp: z.number().default(0.08),
  quebraShake: z.number().default(6),
  quebraFlash: z.number().default(0.62),
  estilhacoSpread: z.number().default(240),
  ricoCount: z.number().default(12),
  ricoSpread: z.number().default(200),

  respiroHz: z.number().default(0.5),
  respiroAmp: z.number().default(0.012),
  faseCentro: z.number().default(0),
  faseDireita: z.number().default(1.9),
  faseEsquerda: z.number().default(3.6),
  periodoPulso: z.number().default(60),

  corTronco: z.string().default(KIN.gold),
  corVendida: z.string().default(KIN.green),
  corFilha: z.string().default(KIN.cyan),
  corCadeado: z.string().default(MORTO),
  corAro: z.string().default(KIN.red),
});

export type SemRiscoJuridicoProps = z.infer<typeof semRiscoJuridicoSchema>;
export const semRiscoJuridicoDefaults: SemRiscoJuridicoProps = semRiscoJuridicoSchema.parse({});

const canal = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
const mistura = (a: string, b: string, t: number) => {
  const u = Math.max(0, Math.min(1, t));
  const v = [0, 1, 2].map((i) => Math.round(canal(a, i) + (canal(b, i) - canal(a, i)) * u));
  return `#${v.map((x) => x.toString(16).padStart(2, "0")).join("")}`;
};

const ARO_ESQ = "M 8.2 10.4 V 7.8 A 3.8 3.8 0 0 1 12 4.0";
const ARO_DIR = "M 15.8 10.4 V 7.8 A 3.8 3.8 0 0 0 12 4.0";

const CACOS = [
  "M 4.8 14 L 4.8 12.4 Q 4.8 10.4 6.8 10.4 L 10.4 10.4",
  "M 13.6 10.4 L 17.2 10.4 Q 19.2 10.4 19.2 12.4 L 19.2 14",
  "M 19.2 17.2 L 19.2 18.8 Q 19.2 20.8 17.2 20.8 L 13.6 20.8",
  "M 10.4 20.8 L 6.8 20.8 Q 4.8 20.8 4.8 18.8 L 4.8 17.2",
];
const CACO_DIR: [number, number][] = [[-1, -0.62], [1, -0.62], [1, 0.62], [-1, 0.62]];

export const MotionSemRiscoJuridico: React.FC<SemRiscoJuridicoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const last = p.durF - 1;

  const fadeIn = p.transparent && p.fadeInF > 0 ? interpolate(frame, [0, p.fadeInF], [0, 1], clamp) : 1;
  const fadeOut = p.transparent && p.fadeOutF > 0
    ? interpolate(frame, [last - p.fadeOutF, last], [1, 0], clamp) : 1;
  const fade = fadeIn * fadeOut;

  const g = POSES.FULL;
  const c: Corpo = corpo(g);
  const G = Math.max(1, p.grossura);

  const pAssenta = interpolate(frame, [0, p.durAssenta], [0, 1], { ...clamp, easing: SUCK });
  const assenta = p.assentaPx * (1 - pAssenta);

  const velAssenta = Math.abs(
    p.assentaPx * (1 - interpolate(frame - 1, [0, p.durAssenta], [0, 1], { ...clamp, easing: SUCK })) - assenta,
  );

  const mito = useImpact(frame, fps, p.impactFrame, { shake: 2.2, pulse: 0.1, flashDur: 5 });
  const amtQuebra = interpolate(frame - p.fQuebra, [0, 3], [p.quebraShake, 0], clamp);
  const onQuebra = frame >= p.fQuebra && frame < p.fQuebra + 3;
  const shakeX = mito.shakeX + (onQuebra ? Math.sin(frame * 3.1) * amtQuebra : 0);
  const shakeY = mito.shakeY + (onQuebra ? Math.cos(frame * 2.7) * amtQuebra : 0);

  const flash = frame < p.fQuebra ? 0 : interpolate(frame - p.fQuebra, [0, 1, 5], [p.quebraFlash, 0.3, 0], clamp);

  const trava = frame < p.fCai - 2
    ? 1
    : frame < p.fQuebra
      ? interpolate(frame, [p.fCai - 2, p.fCai + 2], [1, 0], clamp)
      : interpolate(frame, [p.fQuebra, p.fQuebra + 8], [0, 1], clamp);

  const respiro = (fase: number) =>
    1 + p.respiroAmp * trava * 0.5 * (1 - Math.cos((frame / fps) * p.respiroHz * Math.PI * 2 + fase));

  const voo = (f0: number) => interpolate(frame, [f0, f0 + p.durMitose], [0, 1], { ...clamp, easing: SNAP });
  const vooEm = (f0: number, fr: number) =>
    interpolate(fr, [f0, f0 + p.durMitose], [0, 1], { ...clamp, easing: SNAP });
  const tDir = voo(p.fMitose);
  const tEsq = voo(p.fSegunda);
  const xDir = g.cx + (p.cxDireita - g.cx) * tDir;
  const xEsq = g.cx + (p.cxEsquerda - g.cx) * tEsq;
  const velDir = Math.abs(tDir - vooEm(p.fMitose, frame - 1)) * Math.abs(p.cxDireita - g.cx);
  const velEsq = Math.abs(tEsq - vooEm(p.fSegunda, frame - 1)) * Math.abs(p.cxEsquerda - g.cx);

  const pLajeD = interpolate(frame, [p.fVende, p.fVende + p.durLaje], [0, 1], { ...clamp, easing: OUT });
  const rico3 = frame >= p.fVende
    ? p.ricochetePx * Math.exp(-(frame - p.fVende) / 5) * Math.cos((frame - p.fVende) * 0.95)
    : 0;
  const tVerde = interpolate(frame, [p.fVende + 3, p.fVende + 3 + p.durPulsoVerde], [0, 1], { ...clamp, easing: OUT });
  const acesaVerde = interpolate(frame, [p.fVende + 7, p.fVende + p.durPulsoVerde + 6], [0, 1], clamp);
  const corDir = mistura(p.corTronco, p.corVendida, acesaVerde);

  const acesaCiano = interpolate(frame, [p.fSegunda + 3, p.fSegunda + 17], [0, 1], clamp);
  const corEsq = mistura(p.corTronco, p.corFilha, acesaCiano);
  const orbita = acesaCiano * 1.6 * Math.sin((frame / fps) * 0.22 * Math.PI * 2);
  const bobEsq = acesaCiano * 10 * Math.sin((frame / fps) * 0.22 * Math.PI * 2 + 1.1);

  const trem = (fase: number) => {
    const out: number[] = [];
    for (let i = 0; i < 2; i++) {
      const t = (frame - fase) / p.periodoPulso + 0.42 - i * 0.44;
      if (t < 0) continue;

      out.push((t % 1) * 0.94);
    }
    return out;
  };
  const pulsosCentro = trem(0);
  if (frame >= p.fQuebra && frame <= p.fQuebra + 20) {
    pulsosCentro.push(interpolate(frame, [p.fQuebra, p.fQuebra + 20], [0, 0.94], clamp));
  }
  const pulsosDir = tDir > 0.2 ? trem(p.fMitose + 14) : [];

  const caindo = frame >= p.fCai && frame < p.fQuebra;

  const yCad = (fr: number) =>
    interpolate(fr, [p.fNasce, p.fQuebra], [p.cadeadoYNasce, p.cadeadoY], { ...clamp, easing: Easing.in(Easing.quad) });
  const sCad = p.cadeadoTam / 24;
  const pesoCad = p.cadeadoSw / sCad;
  const quebrado = frame >= p.fQuebra;
  const estilhaco = spring({ frame: frame - p.fQuebra, fps, config: { damping: 14, mass: 0.5, stiffness: 110 } });
  const opEstilhaco = interpolate(frame, [p.fQuebra, p.fQuebra + 2, p.fApaga - 8, p.fApaga], [1, 1, 0.9, 0], clamp);
  const escurece = interpolate(frame, [p.fCai, p.fQuebra, p.fQuebra + 6], [0, p.escureceOp, 0], clamp);
  const sombra = caindo || quebrado
    ? interpolate(frame, [p.fCai, p.fQuebra], [0.16, 1], clamp) * interpolate(frame, [p.fQuebra, p.fQuebra + 10], [1, 0], clamp)
    : 0;

  const glow = "url(#srj-glow)";

  const cadTr = (cx: number, cy: number, extra = "") =>
    `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) ${extra} scale(${sCad.toFixed(4)}) translate(-12 -12)`;

  const traco = (d: string, cor: string, op: number, key?: string) => (
    <g key={key}>
      <path d={d} fill="none" stroke={cor} strokeWidth={pesoCad * 3.2} strokeOpacity={0.16 * op}
            strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={cor} strokeWidth={pesoCad} strokeOpacity={op}
            strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

  const corpoEm = (
    o: { cx: number; dy: number; cor: string; pulsos: number[]; fase: number; centro?: boolean; rot?: number; op?: number },
  ) => {
    const r = respiro(o.fase);
    const pico = 1 + (o.centro ? mito.pulse * 0.3 : 0);
    return (
      <g transform={`translate(${o.cx.toFixed(1)} ${(p.lajeY + o.dy).toFixed(1)})`} opacity={o.op ?? 1}>
        <g transform={`${o.rot ? `rotate(${o.rot.toFixed(2)})` : ""} scale(${(pico * (1 + (r - 1) * 0.4)).toFixed(4)} ${(pico * r).toFixed(4)})`}>
          <Tronco c={c} p={1} aneis={0} grossura={G} pulsos={o.pulsos} sulco={0} cor={o.cor} glow={glow} />
          {Array.from({ length: Math.max(0, Math.round(p.aneis)) }, (_, i) => (
            <Anel key={i} c={c} i={i} grossura={G} cor={o.cor}
                  p={interpolate(frame, [i * p.staggerAnel, i * p.staggerAnel + 6], [0.25, 1], clamp)} />
          ))}
        </g>
      </g>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      {!p.transparent && <Vignette color={p.corTronco} />}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ opacity: fade }}>
        <ArvoreDefs id="srj" />
        <LajeDefs id="srjl" />

        <g transform={`translate(${shakeX.toFixed(2)} ${(shakeY + assenta).toFixed(2)})`}>
          <Laje g={lajeGeo(g.cx, p.lajeY, p.lajeW)} p={1} costura={0.72 + 0.28 * Math.sin(frame / 9)}
                grade={0.5} sombra={0.5} cor={p.corTronco} />

          {pLajeD > 0.01 && (
            <Laje g={lajeGeo(p.cxDireita, p.lajeY, p.lajeCopiaW)} p={pLajeD}
                  costura={acesaVerde * (0.7 + 0.3 * Math.sin(frame / 7))} corCostura={p.corVendida}
                  grade={0.5 * pLajeD} sombra={0.5 * pLajeD} cor={mistura(p.corTronco, p.corVendida, acesaVerde)} />
          )}

          {Array.from({ length: Math.max(0, Math.round(p.nRastro)) }, (_, i) => {
            const k = i + 1;
            const op = Math.min(0.26, (velDir / 130) * (1 - k / (p.nRastro + 1)));
            if (op < 0.02) return null;
            const x = g.cx + (p.cxDireita - g.cx) * vooEm(p.fMitose, frame - k * 1.1);
            return (
              <g key={`rd${i}`} transform={`translate(${x.toFixed(1)} ${p.lajeY})`} opacity={op}>
                <Tronco c={c} p={1} aneis={0} grossura={G} pulsos={[]} sulco={0} cor={p.corTronco} raiz={false} />
              </g>
            );
          })}
          {Array.from({ length: Math.max(0, Math.round(p.nRastro)) }, (_, i) => {
            const k = i + 1;
            const op = Math.min(0.26, (velEsq / 130) * (1 - k / (p.nRastro + 1)));
            if (op < 0.02) return null;
            const x = g.cx + (p.cxEsquerda - g.cx) * vooEm(p.fSegunda, frame - k * 1.1);
            return (
              <g key={`re${i}`} transform={`translate(${x.toFixed(1)} ${p.lajeY})`} opacity={op}>
                <Tronco c={c} p={1} aneis={0} grossura={G} pulsos={[]} sulco={0} cor={p.corTronco} raiz={false} />
              </g>
            );
          })}
          {velAssenta > 0.35 && (
            <g transform={`translate(${g.cx} ${(p.lajeY - velAssenta * 1.6).toFixed(1)})`}
               opacity={Math.min(0.35, velAssenta / 8)}>
              <Tronco c={c} p={1} aneis={0} grossura={G} pulsos={[]} sulco={0} cor={p.corTronco} raiz={false} />
            </g>
          )}

          {tEsq > 0.002 && corpoEm({
            cx: xEsq, dy: -bobEsq, cor: corEsq, pulsos: [], fase: p.faseEsquerda, rot: orbita,
          })}

          {tDir > 0.002 && corpoEm({
            cx: xDir, dy: rico3, cor: corDir, pulsos: pulsosDir, fase: p.faseDireita,
          })}
          {tVerde > 0.002 && tVerde < 0.999 && (
            <g transform={`translate(${xDir.toFixed(1)} ${(p.lajeY + rico3).toFixed(1)})`}>
              <line x1={0} y1={-c.L * tVerde + c.L * 0.055} x2={0} y2={-c.L * tVerde - c.L * 0.05}
                    stroke={p.corVendida} strokeWidth={c.W * G * 0.18} strokeOpacity={0.22} strokeLinecap="round" />
              <line x1={0} y1={-c.L * tVerde + c.L * 0.038} x2={0} y2={-c.L * tVerde - c.L * 0.033}
                    stroke={p.corVendida} strokeWidth={Math.max(4, c.W * G * 0.09)} strokeOpacity={0.97}
                    strokeLinecap="round" />
            </g>
          )}

          {corpoEm({ cx: g.cx, dy: 0, cor: p.corTronco, pulsos: pulsosCentro, fase: p.faseCentro, centro: true })}

          {sombra > 0.01 && (
            <ellipse cx={g.cx} cy={p.lajeY + 6} rx={22 + 74 * sombra} ry={(22 + 74 * sombra) * 0.26}
                     fill={p.corAro} opacity={0.26 * sombra} />
          )}
        </g>

        {escurece > 0.002 && <rect x={0} y={0} width={1920} height={1080} fill="#000" opacity={escurece} />}

        <g transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
          {frame >= p.fNasce && !quebrado && (
            <>
              {[1, 2, 3].map((k) => {
                const op = interpolate(frame, [p.fNasce, p.fNasce + 4], [0, 0.34], clamp) * (1 - k / 4.4);
                if (op < 0.02) return null;
                return (
                  <g key={`t${k}`} transform={cadTr(g.cx, yCad(frame - k * 0.9))} opacity={op}>
                    {traco(ARO_ESQ, p.corAro, 0.9)}
                    {traco(ARO_DIR, p.corAro, 0.9)}
                    <rect x={4.8} y={10.4} width={14.4} height={10.4} rx={2} fill="none"
                          stroke={p.corCadeado} strokeWidth={pesoCad} strokeOpacity={0.9} />
                  </g>
                );
              })}
              <g transform={cadTr(g.cx, yCad(frame))} filter={glow}>
                {traco(ARO_ESQ, p.corAro, 1)}
                {traco(ARO_DIR, p.corAro, 1)}
                <rect x={4.8} y={10.4} width={14.4} height={10.4} rx={2} fill={KIN.bg} fillOpacity={0.7}
                      stroke={p.corCadeado} strokeWidth={pesoCad} strokeOpacity={1} />
                <circle cx={12} cy={15.6} r={1.5} fill="none" stroke={p.corCadeado} strokeWidth={pesoCad} />
              </g>
            </>
          )}

          {quebrado && opEstilhaco > 0.004 && (
            <g opacity={opEstilhaco}>
              {([-1, 1] as const).map((lado, i) => {
                const dx = lado * (p.aberturaAro / 2 + estilhaco * p.estilhacoSpread * 0.55);
                const dy = -estilhaco * p.estilhacoSpread * 0.42 + estilhaco * estilhaco * 60;
                const rot = lado * estilhaco * 52;
                return (
                  <g key={`aro${i}`}
                     transform={cadTr(g.cx + dx, p.cadeadoY + dy, `rotate(${rot.toFixed(1)})`)}>
                    {traco(lado < 0 ? ARO_ESQ : ARO_DIR, p.corAro, 1)}
                  </g>
                );
              })}
              {CACOS.map((d, i) => {
                const dir = CACO_DIR[i]!;
                const dist = estilhaco * p.estilhacoSpread;
                return (
                  <g key={`caco${i}`}
                     transform={cadTr(g.cx + dir[0] * dist, p.cadeadoY + dir[1] * dist + estilhaco * estilhaco * 48,
                       `rotate(${(dir[0] * dir[1] * estilhaco * 70).toFixed(1)})`)}>
                    {traco(d, p.corCadeado, 0.95)}
                  </g>
                );
              })}
            </g>
          )}
        </g>
      </svg>

      {quebrado && frame < p.fApaga && (
        <div style={{ position: "absolute", left: g.cx + shakeX, top: p.cadeadoY + shakeY, width: 0, height: 0, opacity: opEstilhaco }}>
          <Ricochet frame={frame} fps={fps} impactFrame={p.fQuebra} colors={[p.corAro, p.corCadeado]}
                    count={Math.round(p.ricoCount)} spread={p.ricoSpread} />
        </div>
      )}

      {flash > 0.01 && <Flash opacity={flash} color="#FFFFFF" at="50% 43%" />}
    </AbsoluteFill>
  );
};
