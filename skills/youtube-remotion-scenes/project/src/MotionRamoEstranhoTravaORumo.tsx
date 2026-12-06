import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SUCK, useImpact } from "./fx";
import {
  ArvoreDefs, arvoreGeo, berco, corpo, Enxerto, flanco, POSES, Ramo, Sulco, Tronco,
} from "./arvoreDoRepo";

export const ramoEstranhoTravaORumoSchema = z.object({
  durF: z.number().int().default(89),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(180),
  zonaY: z.number().default(180),
  zonaW: z.number().default(400),
  zonaH: z.number().default(380),

  bordaSaida: z.number().default(40),

  bordaSeg: z.number().default(18),

  guarda: z.number().default(6),

  troncoCx: z.number().default(285),
  troncoBase: z.number().default(506),

  poseEsc: z.number().default(0.85),

  impactFrame: z.number().int().default(12),
  entraF: z.number().int().default(8),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(6),
  voaDeF: z.number().int().default(3),
  bTrava: z.number().int().default(35),
  vetorF: z.number().int().default(11),
  bEnxertos: z.number().default(67),
  staggerEnxerto: z.number().default(1.8),
  bRespiro: z.number().int().default(76),
  bSuccao: z.number().int().default(83),

  aneis: z.number().int().default(3),
  grossura: z.number().default(1.12),
  sulcoP: z.number().default(1),
  cascaG: z.number().default(1.08),
  pulsoPeriodo: z.number().default(44),

  hasteT: z.number().default(0.62),
  hasteDx: z.number().default(78),
  hasteDy: z.number().default(-108),
  hasteSw: z.number().default(5),
  hasteArco: z.number().default(5),
  oscGraus: z.number().default(4),
  oscHz: z.number().default(1.2),
  ricoGraus: z.number().default(0.9),
  vetorAlcance: z.number().default(250),
  vetorRastro: z.number().default(96),
  vetorSw: z.number().default(6),

  entradaX: z.number().default(566),
  entradaY: z.number().default(306),
  pousoU: z.number().default(0.58),
  estranhoDx: z.number().default(66),
  estranhoDy: z.number().default(62),
  estranhoSw: z.number().default(4.2),
  estranhoArco: z.number().default(14),
  rastroN: z.number().int().default(3),
  fioSw: z.number().default(3),

  enxertoT: z.array(z.number()).default([0.16, 0.29, 0.42, 0.55, 0.68, 0.81]),
  enxertoLado: z.array(z.number()).default([-1, 1, -1, 1, -1, 1]),
  enxertoDentro: z.number().default(0.55),
  enxertoAcendeF: z.number().int().default(5),

  shake: z.number().default(2.4),
  pulse: z.number().default(0.06),
  flashR: z.number().default(40),

  corCorpo: z.string().default(KIN.gold),
  corFio: z.string().default(KIN.cyan),
  corSulco: z.string().default(KIN.cyan),
  corEnxerto: z.string().default(KIN.green),
  corCasca: z.string().default(KIN.bg),
});

export const ramoEstranhoTravaORumoDefaults: z.infer<typeof ramoEstranhoTravaORumoSchema> =
  ramoEstranhoTravaORumoSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const rico = (d: number, amp: number, vida = 16) =>
  d < 0 || d > vida ? 0 : Math.sin(d * 0.9) * amp * (1 - d / vida);

export const MotionRamoEstranhoTravaORumo: React.FC<
  z.infer<typeof ramoEstranhoTravaORumoSchema>
> = ({
  durF, transparent, zonaX, zonaY, zonaW, zonaH, bordaSaida, bordaSeg, guarda,
  troncoCx, troncoBase, poseEsc,
  impactFrame, entraF, fadeInF, fadeOutF, voaDeF, bTrava, vetorF, bEnxertos, staggerEnxerto,
  bRespiro, bSuccao, aneis, grossura, sulcoP, cascaG, pulsoPeriodo,
  hasteT, hasteDx, hasteDy, hasteSw, hasteArco, oscGraus, oscHz, ricoGraus,
  vetorAlcance, vetorRastro, vetorSw,
  entradaX, entradaY, pousoU, estranhoDx, estranhoDy, estranhoSw, estranhoArco, rastroN, fioSw,
  enxertoT, enxertoLado, enxertoDentro, enxertoAcendeF,
  shake, pulse, flashR,
  corCorpo, corFio, corSulco, corEnxerto, corCasca,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u208";

  const g = arvoreGeo(troncoCx, troncoBase, POSES.ILHA.w, POSES.ILHA.h);
  const c = corpo(g);
  const G = grossura;

  const k = poseEsc;

  const entra = ip(frame, [0, fadeInF], [0, 1]);
  const sai = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const fade = entra * sai;

  const escIn = ip(frame, [0, entraF], [0.88, 1], SUCK);
  const suc = ip(frame, [bSuccao, durF - 1], [0, 1], SUCK);
  const respira =
    frame >= bRespiro && frame < bSuccao ? 1 + 0.02 * Math.sin((frame - bRespiro) * 0.42) : 1;

  const impPouso = useImpact(frame, fps, impactFrame, { shake: shake * 0.5, pulse: pulse * 0.6, flashDur: 6 });
  const impTrava = useImpact(frame, fps, bTrava, { shake, pulse });
  const shakeX = impPouso.shakeX + impTrava.shakeX;
  const shakeY = impPouso.shakeY + impTrava.shakeY;

  const oscLivre = oscGraus * Math.sin((2 * Math.PI * oscHz * frame) / fps);
  const osc = frame < bTrava ? oscLivre : rico(frame - bTrava, ricoGraus);
  const angBase = (Math.atan2(hasteDy, hasteDx) * 180) / Math.PI;
  const A = ((angBase + osc) * Math.PI) / 180;
  const nx = Math.cos(A), ny = Math.sin(A);
  const pivo = flanco(c, hasteT, 1, G);
  const hasteLen = Math.hypot(hasteDx, hasteDy);

  const N = (s: number, n = 0) => ({ x: pivo.x + nx * s - ny * n, y: pivo.y + ny * s + nx * n });
  const ponta = N(hasteLen);

  const cabeca = ip(frame, [bTrava, bTrava + vetorF], [hasteLen * 0.5, vetorAlcance], OUT);
  const vetorVivo = frame >= bTrava;
  const vetorOp = ip(frame, [bTrava - 1, bTrava, bTrava + vetorF, bTrava + vetorF + 8], [0, 1, 0.9, 0]);

  const flashTrava = ip(frame, [bTrava - 2, bTrava, bTrava + 3], [0, 1, 0]);
  const vA = N(Math.max(0, cabeca - vetorRastro));
  const vB = N(cabeca);

  const E = { x: (entradaX - g.cx) / k, y: (entradaY - g.base) / k };
  const P = N(pousoU * hasteLen);
  const voa = ip(frame, [voaDeF, impactFrame], [0, 1], SUCK);
  const angVoo = (Math.atan2(P.y - E.y, P.x - E.x) * 180) / Math.PI;
  const dEP = Math.hypot(P.x - E.x, P.y - E.y) || 1;

  const emVoo = (u: number) => {
    const uu = Math.max(0, Math.min(1, u));
    const arc = estranhoArco * Math.sin(Math.PI * uu);
    return {
      x: E.x + (P.x - E.x) * uu - ((P.y - E.y) / dEP) * arc,
      y: E.y + (P.y - E.y) * uu + ((P.x - E.x) / dEP) * arc,
      a: angVoo + (angBase + osc - angVoo) * uu,
    };
  };
  const estranho = emVoo(voa);
  const wob = rico(frame - impactFrame, 2.2, 12);

  const alvoSuc = { x: g.cx + k * ponta.x, y: g.base + k * ponta.y };

  const pivPulse = { x: g.cx, y: g.base - (k * c.L) / 2 };
  const escSuc = 1 - 0.88 * suc;

  const fragmento = (u: number, op: number, key: string, cor = corCorpo, eco = false) => {
    const q = emVoo(u);
    return (
      <g key={key} transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${q.a.toFixed(2)})`}>
        <g opacity={op}>
          <Ramo
            c={c} de={{ x: 0, y: 0 }} para={{ x: estranhoDx, y: estranhoDy }}
            p={1} leva={!eco} cor={cor} sw={estranhoSw} arco={10}
          />
        </g>
      </g>
    );
  };

  const desenho = (
    <>
      <g transform={`${berco(g)} scale(${(k * respira).toFixed(4)} ${k.toFixed(4)})`}>
        <Tronco c={c} p={1} grossura={G * cascaG} silhueta corSilhueta={corCasca} raiz={false} op={0.99} />
        <Tronco
          c={c} p={1} aneis={aneis} grossura={G} cor={corCorpo}
          pulsos={frame > entraF ? [((frame - entraF) % pulsoPeriodo) / pulsoPeriodo] : []}
        />
        <Sulco c={c} p={sulcoP} cor={corSulco} grossura={G} op={0.95} />

        {enxertoT.map((t, i) => {
          const lado = (enxertoLado[i] ?? 1) < 0 ? -1 : 1;
          const f0 = bEnxertos + i * staggerEnxerto;
          const p = ip(frame, [f0, f0 + enxertoAcendeF], [0, 1], OUT);
          if (p <= 0.004) return null;
          const fl = flanco(c, t, lado, G);
          return (
            <Enxerto key={i} c={c} x={fl.x * enxertoDentro} y={fl.y} p={p} cor={corEnxerto} op={0.96} />
          );
        })}

        <Ramo c={c} de={N(0)} para={ponta} p={1} cor={corCorpo} sw={hasteSw} arco={hasteArco} />

        {vetorVivo && (
          <g opacity={vetorOp}>
            <line
              x1={vA.x.toFixed(1)} y1={vA.y.toFixed(1)} x2={vB.x.toFixed(1)} y2={vB.y.toFixed(1)}
              stroke={corFio} strokeWidth={vetorSw * 2.1} strokeOpacity={0.28} strokeLinecap="round"
            />
            <line
              x1={vA.x.toFixed(1)} y1={vA.y.toFixed(1)} x2={vB.x.toFixed(1)} y2={vB.y.toFixed(1)}
              stroke={corFio} strokeWidth={vetorSw} strokeOpacity={0.98} strokeLinecap="round"
            />
          </g>
        )}

        {voa > 0.02 && (
          <Ramo
            c={c} de={E} para={{ x: estranho.x, y: estranho.y }} p={1}
            cor={corFio} sw={fioSw} arco={18}
            pulso={frame >= impactFrame ? ((frame - impactFrame) % 26) / 26 : -1}
          />
        )}

        {voa > 0.001 &&
          Array.from({ length: Math.max(0, rastroN) }, (_, kk) => {
            if (voa >= 0.995) return null;
            const u = ip(frame - (kk + 1) * 1.6, [voaDeF, impactFrame], [0, 1], SUCK);
            if (u <= 0.02) return null;
            return fragmento(u, 0.36 - kk * 0.1, `r${kk}`, corCasca, true);
          })}
        {voa > 0.001 && (
          <g transform={`translate(${(wob * 0.6).toFixed(2)} ${(-wob).toFixed(2)})`}>
            {fragmento(voa, 1, "estranho")}
          </g>
        )}
      </g>
    </>
  );

  const rampa = (id: string, x1: number, y1: number, x2: number, y2: number) => (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
      <stop offset="0%" stopColor="#000000" stopOpacity="1" />
      <stop offset="100%" stopColor="#000000" stopOpacity="0" />
    </linearGradient>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <ArvoreDefs id={uid} />
          <clipPath id={`${uid}-zona`}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <filter
            id={`${uid}-casca`} filterUnits="userSpaceOnUse"
            x={zonaX - 30} y={zonaY - 30} width={zonaW + 60} height={zonaH + 60}
          >
            <feComponentTransfer in="SourceAlpha" result="duro">
              <feFuncA type="linear" slope="7" intercept="-3" />
            </feComponentTransfer>
            <feMorphology in="duro" operator="dilate" radius="2.6" result="grosso" />
            <feFlood floodColor={corCasca} floodOpacity="1" result="tinta" />
            <feComposite in="tinta" in2="grosso" operator="in" />
          </filter>
          {rampa(`${uid}-bTopo`, 0, zonaY + guarda, 0, zonaY + bordaSaida)}
          {rampa(`${uid}-bDir`, zonaX + zonaW - guarda, 0, zonaX + zonaW - bordaSaida, 0)}
          {rampa(`${uid}-bEsq`, zonaX + guarda, 0, zonaX + bordaSeg, 0)}
          {rampa(`${uid}-bBase`, 0, zonaY + zonaH - guarda, 0, zonaY + zonaH - bordaSeg)}
          <mask
            id={`${uid}-mborda`} maskUnits="userSpaceOnUse"
            x={zonaX} y={zonaY} width={zonaW} height={zonaH}
          >
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} fill="#FFFFFF" />
            <rect x={zonaX} y={zonaY} width={zonaW} height={bordaSaida} fill={`url(#${uid}-bTopo)`} />
            <rect
              x={zonaX + zonaW - bordaSaida} y={zonaY} width={bordaSaida} height={zonaH}
              fill={`url(#${uid}-bDir)`}
            />
            <rect x={zonaX} y={zonaY} width={bordaSeg} height={zonaH} fill={`url(#${uid}-bEsq)`} />
            <rect
              x={zonaX} y={zonaY + zonaH - bordaSeg} width={zonaW} height={bordaSeg}
              fill={`url(#${uid}-bBase)`}
            />
          </mask>
          <radialGradient id={`${uid}-fl`}>
            <stop offset="0%" stopColor={corCorpo} stopOpacity="0.98" />
            <stop offset="46%" stopColor={corCorpo} stopOpacity="0.42" />
            <stop offset="100%" stopColor={corCorpo} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g clipPath={`url(#${uid}-zona)`}>
          <g mask={`url(#${uid}-mborda)`}>
            <g
              opacity={fade}
              transform={
                `translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)}) ` +
                `translate(${pivPulse.x.toFixed(1)} ${pivPulse.y.toFixed(1)}) ` +
                `scale(${(1 + impTrava.pulse).toFixed(4)}) ` +
                `translate(${(-pivPulse.x).toFixed(1)} ${(-pivPulse.y).toFixed(1)}) ` +
                `translate(${alvoSuc.x.toFixed(1)} ${alvoSuc.y.toFixed(1)}) ` +
                `scale(${(escSuc * escIn).toFixed(4)}) ` +
                `translate(${(-alvoSuc.x).toFixed(1)} ${(-alvoSuc.y).toFixed(1)})`
              }
            >
              <g filter={`url(#${uid}-casca)`}>{desenho}</g>
              {desenho}

              {flashTrava > 0.01 && (
                <circle cx={alvoSuc.x} cy={alvoSuc.y} r={flashR} fill={`url(#${uid}-fl)`} opacity={flashTrava} />
              )}
            </g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
