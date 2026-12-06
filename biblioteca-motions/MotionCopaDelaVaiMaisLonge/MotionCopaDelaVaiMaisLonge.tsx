import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { arvoreGeo, ArvoreDefs, berco, Copa, corpo, flanco, forquilha, pontaDaCopa, POSES, Ramo, Tronco } from "./arvoreDoRepo";

export const copaDelaVaiMaisLongeSchema = z.object({
  durF: z.number().int().default(309),
  transparent: z.boolean().default(true),
  pose: z
    .enum(["ZONA", "FULL", "CALHA", "BASE", "ILHA", "LATERAL", "COLUNA", "ZONA_CHEIA", "FAIXA", "ESTREITA"])
    .default("ZONA"),

  impactFrame: z.number().int().default(12),
  bFio: z.number().int().default(52),
  bRamoB: z.number().int().default(74),
  bUltrapassa: z.number().int().default(127),
  bEstoura: z.number().int().default(159),
  bTenta: z.number().int().default(226),
  bColapso: z.number().int().default(238),
  bCongela: z.number().int().default(249),
  bRespira: z.number().int().default(269),
  bMesura: z.number().int().default(295),
  fadeInF: z.number().int().default(8),
  fadeOutF: z.number().int().default(7),
  staggerDele: z.number().int().default(5),
  cresceDeleF: z.number().int().default(22),

  aneis: z.number().int().default(2),
  grossura: z.number().default(1.12),
  sulco: z.number().default(1),
  alcanceCopaDele: z.number().default(46),
  nGalhosDele: z.number().int().default(5),
  aberturaDele: z.number().default(2.9),
  seedCopaDele: z.number().default(5),

  ramoDeleT: z.array(z.number()).default([0.96, 0.86, 0.76]),
  ramoDeleX: z.array(z.number()).default([-103, -107, -91]),
  ramoDeleY: z.array(z.number()).default([-250, -196, -128]),

  ramoFixoT: z.array(z.number()).default([0.88, 0.7]),
  ramoFixoX: z.array(z.number()).default([101, 101]),
  ramoFixoY: z.array(z.number()).default([-328, -258]),
  empurrao: z.number().default(0.06),
  recuo: z.number().default(0.12),
  encolhe: z.number().default(0.045),

  filhaCx: z.number().default(1852),
  filhaBase: z.number().default(430),
  filhaW: z.number().default(34),
  filhaH: z.number().default(104),
  alcanceCopaDela: z.number().default(50),
  nGalhosDela: z.number().int().default(3),
  aberturaDela: z.number().default(2.4),
  seedCopaDela: z.number().default(7),
  ramoDelaAX: z.number().default(-276),
  ramoDelaAY: z.number().default(-212),
  ramoDelaBT: z.number().default(0.86),
  ramoDelaBX: z.number().default(-284),
  ramoDelaBY: z.number().default(-134),
  arcoDelaA: z.number().default(44),
  arcoDelaB: z.number().default(-36),

  fioDeT: z.number().default(0.07),
  fioSw: z.number().default(3.2),
  fioArco: z.number().default(22),

  medidaX0: z.number().default(1560),
  medidaYDele: z.number().default(422),
  medidaYDela: z.number().default(436),
  medidaSw: z.number().default(7),
  medidaTick: z.number().default(6),

  scrimOp: z.number().default(0.72),
  scrimBlur: z.number().default(9),
  scrimGrossura: z.number().default(1.5),
  scrimSw: z.number().default(15),
  scrimCor: z.string().default("#07090E"),

  zonaX: z.number().default(1540),
  zonaY: z.number().default(30),
  zonaW: z.number().default(360),
  zonaH: z.number().default(420),

  shake: z.number().default(2.4),
  shakeColapso: z.number().default(4),
  pulse: z.number().default(0.12),
  flashR: z.number().default(58),
  ricochete: z.number().int().default(10),

  corCorpo: z.string().default(KIN.gold),
  corFilha: z.string().default(KIN.cyan),
  corFio: z.string().default(KIN.cyan),
});
export const copaDelaVaiMaisLongeDefaults: z.infer<typeof copaDelaVaiMaisLongeSchema> =
  copaDelaVaiMaisLongeSchema.parse({});

type P = { x: number; y: number };

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const ctrl = (de: P, para: P, bend: number): P => {
  const dx = para.x - de.x, dy = para.y - de.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: (de.x + para.x) / 2 - (dy / len) * bend, y: (de.y + para.y) / 2 + (dx / len) * bend };
};
const qbez = (a: P, cp: P, b: P, u: number): P => ({
  x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * cp.x + u * u * b.x,
  y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * cp.y + u * u * b.y,
});

const rico = (frame: number, em: number, amp: number, vida = 14) => {
  const d = frame - em;
  if (d < 0 || d > vida) return 0;
  return Math.sin(d * 0.78) * amp * (1 - d / vida);
};

export const MotionCopaDelaVaiMaisLonge: React.FC<z.infer<typeof copaDelaVaiMaisLongeSchema>> = ({
  durF, transparent, pose,
  impactFrame, bFio, bRamoB, bUltrapassa, bEstoura, bTenta, bColapso, bCongela, bRespira, bMesura,
  fadeInF, fadeOutF, staggerDele, cresceDeleF,
  aneis, grossura, sulco, alcanceCopaDele, nGalhosDele, aberturaDele, seedCopaDele,
  ramoDeleT, ramoDeleX, ramoDeleY, ramoFixoT, ramoFixoX, ramoFixoY, empurrao, recuo, encolhe,
  filhaCx, filhaBase, filhaW, filhaH, alcanceCopaDela, nGalhosDela, aberturaDela, seedCopaDela,
  ramoDelaAX, ramoDelaAY, ramoDelaBT, ramoDelaBX, ramoDelaBY, arcoDelaA, arcoDelaB,
  fioDeT, fioSw, fioArco,
  medidaX0, medidaYDele, medidaYDela, medidaSw, medidaTick,
  scrimOp, scrimBlur, scrimGrossura, scrimSw, scrimCor,
  zonaX, zonaY, zonaW, zonaH,
  shake, shakeColapso, pulse, flashR, ricochete,
  corCorpo, corFilha, corFio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u207";

  const entra = ip(frame, [0, fadeInF], [0, 1], SUCK);
  const sai = ip(frame, [durF - 1 - fadeOutF, durF - 1], [1, 0], OUT);
  const fade = entra * sai;

  const fadeFio = entra * ip(frame, [durF - 1 - Math.max(3, fadeOutF - 3), durF - 1], [1, 0], OUT);

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: 6 });

  const trancoX = rico(frame, bColapso, shakeColapso, 9);
  const trancoY = rico(frame, bColapso + 1, shakeColapso * 0.6, 9);
  const shakeX = imp.shakeX + trancoX;
  const shakeY = imp.shakeY + trancoY;

  const incha = `scale(${(1 + imp.pulse).toFixed(4)} 1)`;

  const g = POSES[pose];
  const c = corpo(g);

  const carga = ip(frame, [impactFrame - 8, impactFrame], [0, 1], SUCK);
  const solta = ip(frame, [impactFrame, impactFrame + 10], [0, 1], OUT);
  const squash = 1 - 0.022 * carga * (1 - solta);
  const mesura = ip(frame, [bMesura - 5, bMesura], [0, 6], SNAP) + rico(frame, bMesura, 0.7, 20);

  const empurra = (i: number) => {
    const at = bTenta + i * 4;
    const d = frame - at;
    if (d < 0 || d > 12) return 0;
    return Math.sin((d / 12) * Math.PI) * empurrao;
  };
  const colapso = ip(frame, [bColapso - 1, bColapso, bColapso + 8], [0, -recuo, -encolhe]);

  const ramosFixos = ramoFixoT.map((t, i) => ({
    de: flanco(c, t, 1, grossura),
    para: { x: ramoFixoX[i] ?? 100, y: ramoFixoY[i] ?? -300 } as P,
  }));

  const ramosDele = [0, 1, 2].map((i) => {
    const t = ramoDeleT[i] ?? 0.9;
    const de = flanco(c, t, -1, grossura);
    const alvo: P = { x: ramoDeleX[i] ?? -100, y: ramoDeleY[i] ?? -200 };
    const esc = 1 + empurra(i) + colapso;
    const para: P = { x: de.x + (alvo.x - de.x) * esc, y: de.y + (alvo.y - de.y) * esc };
    const de0 = impactFrame + i * staggerDele;
    const p = ip(frame, [de0, de0 + cresceDeleF], [0, 1], OUT);
    const pAnt = ip(frame - 2, [de0, de0 + cresceDeleF], [0, 1], OUT);
    const cp = ctrl(de, para, Math.hypot(para.x - de.x, para.y - de.y) * 0.12);
    return { de, para, alvo, cp, p, vel: p - pAnt, ponta: qbez(de, cp, para, p), travado: p > 0.995, de0 };
  });

  const gf = arvoreGeo(filhaCx, filhaBase, filhaW, filhaH);
  const cf = corpo(gf);
  const respiraDela = frame >= bRespira ? 1 + 0.02 * Math.sin((frame - bRespira) * 0.22) : 1;

  const ramosDela = [0, 1].map((i) => {
    const de = i === 0 ? forquilha(cf) : flanco(cf, ramoDelaBT, -1);
    const para: P = i === 0 ? { x: ramoDelaAX, y: ramoDelaAY } : { x: ramoDelaBX, y: ramoDelaBY };
    const arco = i === 0 ? arcoDelaA : arcoDelaB;

    const ks = i === 0
      ? { f: [bFio, bFio + 44, bUltrapassa, bEstoura, bEstoura + 15], v: [0, 0.48, 0.8, 0.955, 1] }
      : { f: [bRamoB, bRamoB + 38, bUltrapassa + 11, bEstoura + 6, bEstoura + 21], v: [0, 0.44, 0.75, 0.95, 1] };
    const p = ip(frame, ks.f, ks.v);
    const pAnt = ip(frame - 2, ks.f, ks.v);
    const cp = ctrl(de, para, arco);
    return { de, para, cp, arco, p, vel: p - pAnt, ponta: qbez(de, cp, para, p), estourou: frame >= ks.f[3] };
  });

  const fioDe = flanco(c, fioDeT, 1, grossura);
  const fioPara: P = { x: gf.cx - g.cx, y: gf.topo - g.base };
  const fioOuro = ip(frame, [bMesura - 3, bMesura], [0, 1], SNAP);
  const pulsoFio =
    frame < bFio ? -1 : frame >= bMesura ? -1 : ((frame - bFio) % 26) / 26;

  const copaXDele = Array.from({ length: nGalhosDele }, (_, i) =>
    pontaDaCopa(c, i, { n: nGalhosDele, alcance: alcanceCopaDele, seed: seedCopaDele, abertura: aberturaDele }).x);
  const copaXDela = Array.from({ length: nGalhosDela }, (_, i) =>
    pontaDaCopa(cf, i, { n: nGalhosDela, alcance: alcanceCopaDela, seed: seedCopaDela, abertura: aberturaDela }).x);
  const pontaEsqDele = Math.min(...ramosDele.map((r) => g.cx + r.para.x));
  const pontaDirDele = Math.max(...copaXDele.map((x) => g.cx + x), ...ramosFixos.map((r) => g.cx + r.para.x));
  const pontaEsqDela = Math.min(...ramosDela.map((r) => gf.cx + r.para.x));
  const pontaDirDela = Math.max(...copaXDela.map((x) => gf.cx + x));
  const vaoDele = Math.max(20, pontaDirDele - pontaEsqDele);
  const vaoDela = Math.max(20, pontaDirDela - pontaEsqDela);

  const medida = ip(frame, [bMesura - 6, bMesura], [0, 1], SNAP);

  const glow = `url(#${uid}-glow)`;
  const sombraF = `url(#${uid}-sombra)`;

  const arvoreDele = (sombra: boolean) => {
    const cor = sombra ? scrimCor : corCorpo;
    return (
      <>
        <g transform={`scale(${squash.toFixed(4)} 1)`}>
          {sombra ? (
            <Tronco c={c} p={1} grossura={grossura * scrimGrossura} silhueta corSilhueta={scrimCor} raiz={false} />
          ) : (
            <Tronco
              c={c} p={1} aneis={aneis} grossura={grossura} sulco={sulco} cor={corCorpo}
              pulsos={frame > fadeInF ? [((frame - fadeInF) % 58) / 58] : []}
            />
          )}
        </g>
        <Copa
          c={c} p={1} alcance={alcanceCopaDele} n={nGalhosDele} abertura={aberturaDele}
          seed={seedCopaDele} cor={cor} sw={sombra ? scrimSw - 4 : undefined} op={sombra ? 1 : 0.9}
        />
        {ramosFixos.map((r, i) => (
          <Ramo
            key={`fx${i}`} c={c} de={r.de} para={r.para} p={1} cor={cor}
            sw={sombra ? scrimSw - 4 : 2.8} op={sombra ? 1 : 0.82}
          />
        ))}
        {ramosDele.map((r, i) =>
          r.p <= 0.004 ? null : (
            <g key={i}>
              <Ramo
                c={c} de={r.de} para={r.para} p={r.p} cor={cor}
                sw={sombra ? scrimSw : 3} op={sombra ? 1 : 0.94}
              />
              {!sombra && r.vel > 0.012 ? (
                <line
                  x1={qbez(r.de, r.cp, r.para, Math.max(0, r.p - 0.14)).x}
                  y1={qbez(r.de, r.cp, r.para, Math.max(0, r.p - 0.14)).y}
                  x2={r.ponta.x} y2={r.ponta.y}
                  stroke={corCorpo} strokeWidth={9} strokeLinecap="round"
                  strokeOpacity={Math.min(0.34, r.vel * 5)}
                />
              ) : null}
              {r.travado ? (
                <g opacity={sombra ? 1 : ip(frame, [r.de0 + cresceDeleF, r.de0 + cresceDeleF + 6], [0, 1], OUT)}>
                  <line
                    x1={r.alvo.x} y1={r.alvo.y - 11} x2={r.alvo.x} y2={r.alvo.y + 11}
                    stroke={cor} strokeWidth={sombra ? 9 : 2.6} strokeLinecap="round"
                    strokeOpacity={sombra ? 1 : frame >= bCongela ? 0.85 : 0.55}
                  />
                  {sombra ? (
                    <circle cx={r.alvo.x} cy={r.alvo.y} r={11} fill={scrimCor} />
                  ) : (
                    <g filter={glow}>
                      <circle cx={r.alvo.x} cy={r.alvo.y} r={12} fill={corCorpo} fillOpacity={0.16} />
                      <circle
                        cx={r.alvo.x} cy={r.alvo.y} r={5.4} fill={corCorpo}
                        fillOpacity={frame >= bCongela ? 0.95 : 0.8}
                      />
                    </g>
                  )}
                </g>
              ) : null}
            </g>
          ),
        )}
      </>
    );
  };

  const arvoreDela = (sombra: boolean) => {
    const cor = sombra ? scrimCor : corFilha;
    return (
      <>
        {sombra ? (
          <Tronco c={cf} p={1} grossura={1.5} silhueta corSilhueta={scrimCor} raiz={false} />
        ) : (
          <Tronco
            c={cf} p={1} aneis={1} grossura={1} cor={corFilha}
            pulsos={frame > fadeInF ? [((frame - fadeInF + 20) % 58) / 58] : []}
          />
        )}
        <g transform={`scale(${respiraDela.toFixed(4)})`}>
          <Copa
            c={cf} p={1} alcance={alcanceCopaDela} n={nGalhosDela} abertura={aberturaDela}
            seed={seedCopaDela} cor={cor} sw={sombra ? scrimSw - 5 : 2.8} op={sombra ? 1 : 0.92}
          />
        </g>
        {ramosDela.map((r, i) =>
          r.p <= 0.004 ? null : (
            <g key={i}>
              <Ramo
                c={cf} de={r.de} para={r.para} p={r.p} cor={cor} arco={r.arco}
                sw={sombra ? scrimSw : 3.2} op={sombra ? 1 : 0.95}
                pulso={!sombra && r.p < 0.999 ? Math.max(0, r.p - 0.05) : -1}
              />
              {!sombra && r.vel > 0.006 ? (
                <line
                  x1={qbez(r.de, r.cp, r.para, Math.max(0, r.p - 0.1)).x}
                  y1={qbez(r.de, r.cp, r.para, Math.max(0, r.p - 0.1)).y}
                  x2={r.ponta.x} y2={r.ponta.y}
                  stroke={corFilha} strokeWidth={11} strokeLinecap="round"
                  strokeOpacity={Math.min(0.38, r.vel * 12)}
                />
              ) : null}
              {r.estourou ? (
                sombra ? (
                  <circle cx={r.ponta.x} cy={r.ponta.y} r={12} fill={scrimCor} />
                ) : (
                  <g filter={glow} opacity={0.9 + 0.1 * (respiraDela - 1) * 40}>
                    <circle cx={r.ponta.x} cy={r.ponta.y} r={14} fill={corFilha} fillOpacity={0.18} />
                    <circle cx={r.ponta.x} cy={r.ponta.y} r={6} fill={corFilha} fillOpacity={0.92} />
                  </g>
                )
              ) : null}
            </g>
          ),
        )}
      </>
    );
  };

  const oFio = (sombra: boolean) => (
    <Ramo
      c={c} de={fioDe} para={fioPara} p={1} arco={fioArco}
      cor={sombra ? scrimCor : fioOuro > 0.5 ? corCorpo : corFio}
      sw={sombra ? scrimSw - 3 : fioSw + 1.2 * fioOuro}
      op={sombra ? 1 : 0.78 + 0.22 * fioOuro}
      pulso={sombra ? -1 : pulsoFio}
    />
  );

  const asMedidas = () => {
    if (medida <= 0.01) return null;
    const barra = (y: number, larg: number, cor: string, k: string) => {
      const w = larg * medida;
      return (
        <g key={k}>
          <line x1={medidaX0} y1={y} x2={medidaX0 + w} y2={y} stroke={scrimCor}
                strokeWidth={medidaSw + 8} strokeLinecap="round" strokeOpacity={0.72} />
          {[0, w].map((dx, j) => (
            <line key={`h${j}`} x1={medidaX0 + dx} y1={y - medidaTick} x2={medidaX0 + dx} y2={y + medidaTick}
                  stroke={scrimCor} strokeWidth={9} strokeLinecap="round" strokeOpacity={0.72} />
          ))}
          <line x1={medidaX0} y1={y} x2={medidaX0 + w} y2={y} stroke={cor}
                strokeWidth={medidaSw} strokeLinecap="round" strokeOpacity={0.96} />
          {[0, w].map((dx, j) => (
            <line key={j} x1={medidaX0 + dx} y1={y - medidaTick} x2={medidaX0 + dx} y2={y + medidaTick}
                  stroke={cor} strokeWidth={3.2} strokeLinecap="round" strokeOpacity={0.96} />
          ))}
        </g>
      );
    };
    return (
      <>
        {barra(medidaYDele, vaoDele, corCorpo, "d")}
        {barra(medidaYDela, vaoDela, corFilha, "f")}
      </>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <ArvoreDefs id={uid} />
          <filter id={`${uid}-sombra`} x="-34%" y="-22%" width="168%" height="144%">
            <feGaussianBlur stdDeviation={scrimBlur} />
          </filter>
          <filter id={`${uid}-mb`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation={12} />
          </filter>
          <mask id={`${uid}-suave`} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
            <rect x={zonaX + 12} y={zonaY + 12} width={zonaW - 24} height={zonaH - 24}
                  fill="#FFFFFF" filter={`url(#${uid}-mb)`} />
          </mask>
          <clipPath id={`${uid}-zona`}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <radialGradient id={`${uid}-fl`}>
            <stop offset="0%" stopColor={corCorpo} stopOpacity="0.9" />
            <stop offset="52%" stopColor={corCorpo} stopOpacity="0.26" />
            <stop offset="100%" stopColor={corCorpo} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g clipPath={`url(#${uid}-zona)`}>
          <g mask={`url(#${uid}-suave)`}>
            <g filter={sombraF} opacity={scrimOp * fade}>
              <g transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
                <g transform={`${berco(g)} rotate(${mesura.toFixed(2)}) ${incha}`}>{arvoreDele(true)}</g>
                <g transform={berco(g)}>{oFio(true)}</g>
                <g transform={berco(gf)}>{arvoreDela(true)}</g>
              </g>
            </g>
          </g>

          <g opacity={fade} transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
            <g transform={`${berco(g)} rotate(${mesura.toFixed(2)}) ${incha}`}>{arvoreDele(false)}</g>
            <g transform={berco(gf)}>{arvoreDela(false)}</g>
            {asMedidas()}
            {imp.flash > 0.004 ? (
              <circle
                cx={g.cx} cy={Math.max(zonaY + flashR + 6, g.topo + 24)} r={flashR}
                fill={`url(#${uid}-fl)`} opacity={imp.flash * 2}
              />
            ) : null}
          </g>
          <g opacity={fadeFio} transform={`${berco(g)} translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
            {oFio(false)}
          </g>
        </g>
      </svg>

      {frame >= bMesura && frame < bMesura + 22 ? (
        <div
          style={{
            position: "absolute",
            left: zonaX, top: zonaY, width: zonaW, height: zonaH,
            overflow: "hidden", opacity: fade, pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: medidaX0 + vaoDele - 40 - zonaX, top: medidaYDele - 40 - zonaY,
              width: 80, height: 80,
            }}
          >
            <Ricochet
              frame={frame} fps={fps} impactFrame={bMesura}
              colors={[corCorpo, corFio]} count={ricochete} spread={22}
            />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
