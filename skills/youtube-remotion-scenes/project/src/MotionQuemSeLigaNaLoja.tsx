import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  ancoraSilhueta,
  BERCO,
  Berco,
  ChassiSO,
  Fachada,
  Fio,
  Grafo,
  KitDefs,
  LOJA,
  POSE_BERCO,
  POSE_CHASSI_LETREIRO,
  POSE_LOJA_LATERAL,
  POSE_LOJA_PEQUENA,
  POSE_LOJA_TRIO,
  POSE_SILHUETA,
  PONTA_ABERTA,
  Pose,
  Pulso,
  pontoNaPolilinha,
  pulsoComParada,
  respiro,
  ScrimBerco,
  Silhueta,
  soleiraDe,
  transf,
  usePoseSuccao,
} from "./kitEnxameLoja";

export const quemSeLigaNaLojaSchema = z.object({

  fase: z.number().int().default(1),
  durF: z.number().int().default(41),

  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(440),
  zonaH: z.number().default(520),

  impactFrame: z.number().int().default(25),

  fSlide: z.number().int().default(0),
  framesSlide: z.number().int().default(6),

  fSilhueta: z.number().int().default(16),
  framesSilhueta: z.number().int().default(8),

  fFio: z.number().int().default(21),
  framesFio: z.number().int().default(4),
  staggerFio: z.number().int().default(2),

  fPulso: z.number().int().default(31),
  framesPulso: z.number().int().default(10),
  paradaF: z.number().int().default(0),

  fLojas: z.number().int().default(-1),
  framesLojas: z.number().int().default(7),
  staggerLojas: z.number().int().default(3),

  fEncaixe: z.number().int().default(-1),

  fSaida: z.number().int().default(-1),
  framesSaida: z.number().int().default(7),

  passoPx: z.number().default(0),

  recuoOp: z.number().default(1),
  bercoBrilho: z.number().default(0.4),

  bercoBrilhoIni: z.number().default(0.4),

  frameGlobal0: z.number().int().default(0),

  grafoNoLetreiro: z.number().default(0),

  luzInterna: z.number().default(0),
  shake: z.number().default(0),
  pulseAmp: z.number().default(0),
  flashOp: z.number().default(0.3),

  flashX: z.number().default(347.6),
  flashY: z.number().default(433),
  ricoCount: z.number().int().default(8),
  ricoSpread: z.number().default(34),
  scrimOp: z.number().default(1),

  scrimChaoOp: z.number().default(0),
  blurMax: z.number().default(6),
  corCorpo: z.string().default(KIN.gold),
  corFio: z.string().default(KIN.cyan),
  corAcesa: z.string().default(KIN.green),
  transparent: z.boolean().default(true),
});
type Props = z.infer<typeof quemSeLigaNaLojaSchema>;

const P_S1 = POSE_SILHUETA[0];
const P_S2 = POSE_SILHUETA[1];
const P_S3 = POSE_SILHUETA[2];

const mesmaPose = (a: Pose, b: Pose) => a.x === b.x && a.y === b.y && a.escala === b.escala;

const respiroLoja = (frame: number, fase: number, amp: number) => {
  const r = respiro(frame, fase, amp);
  return `translate(${LOJA.centro.x},${LOJA.centro.y}) scale(${r}) translate(${-LOJA.centro.x},${-LOJA.centro.y})`;
};

export const MotionQuemSeLigaNaLoja: React.FC<Props> = ({
  fase, durF, zonaX, zonaY, zonaW, zonaH, impactFrame, fSlide, framesSlide, fSilhueta,
  framesSilhueta, fFio, framesFio, staggerFio, fPulso, framesPulso, paradaF, fLojas, framesLojas,
  staggerLojas, fEncaixe, fSaida, framesSaida, passoPx, recuoOp, bercoBrilho, bercoBrilhoIni,
  frameGlobal0, grafoNoLetreiro, luzInterna,
  shake, pulseAmp, flashOp, flashX, flashY, ricoCount, ricoSpread, scrimOp, scrimChaoOp, blurMax,
  corCorpo, corFio, corAcesa, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
    interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake, pulse: pulseAmp, flashDur: 7,
  });

  const saida = fSaida >= 0 ? ip(frame, [fSaida, fSaida + framesSaida], [0, 1], SUCK) : 0;
  const fade = 1 - saida;
  const escSaida = 1 - 0.3 * saida;

  const fachDe: Pose = fase === 1 ? POSE_BERCO : POSE_LOJA_PEQUENA;
  const fachPara: Pose = fase === 3 ? POSE_LOJA_TRIO : POSE_LOJA_PEQUENA;
  const parada = mesmaPose(fachDe, fachPara);
  const fach = usePoseSuccao({
    frame,
    inicioF: fSlide,
    frames: Math.max(1, framesSlide),
    de: fachDe,
    para: fachPara,
    blurMax: parada ? 0 : blurMax,
  });
  const fachPose: Pose = { x: fach.x, y: fach.y, escala: fach.escala };
  const solPrinc = soleiraDe(fachPose);

  const passo = fase === 2 ? ip(frame, [0, 4], [0, 1], SNAP) : fase === 3 ? 1 : 0;
  const poseS1: Pose = {
    x: P_S1.x + passoPx * passo,
    y: P_S1.y + passoPx * 0.5 * passo,
    escala: P_S1.escala * (1 + passoPx * 0.003 * passo),
  };
  const ancS1 = ancoraSilhueta(poseS1);
  const ancS2 = ancoraSilhueta(P_S2);
  const ancS3 = ancoraSilhueta(P_S3);

  const nasc = ip(frame, [fSilhueta, fSilhueta + framesSilhueta], [0, 1], SNAP);
  const nascS1 = fase === 1 ? nasc : 1;
  const nascS2 = fase === 2 ? nasc : fase === 3 ? 1 : 0;
  const nascS3 = fase === 3 ? nasc : 0;

  const recuo3 = fase === 3 ? ip(frame, [0, 8], [0, 1]) : 1;
  const opAntigas = fase === 3 ? 1 + (recuoOp - 1) * recuo3 : 1;
  const bercoB = fase === 3 ? bercoBrilhoIni + (bercoBrilho - bercoBrilhoIni) * recuo3 : bercoBrilho;
  const chaoOp = scrimChaoOp * recuo3;

  const drFioCurto = fase === 1 ? ip(frame, [fFio, fFio + framesFio], [0, 1], OUT) : 1;

  const drFioSalto = fase === 2 ? ip(frame, [fFio, fFio + framesFio], [0, 1], OUT) : fase === 3 ? 1 : 0;

  const d1 = Math.hypot(ancS1.x - ancS2.x, ancS1.y - ancS2.y);
  const d2 = Math.hypot(solPrinc.x - ancS1.x, solPrinc.y - ancS1.y);
  const fracJuncao = d1 / Math.max(1, d1 + d2);
  const fioCurto: [number, number][] = [
    [ancS1.x, ancS1.y],
    [solPrinc.x, solPrinc.y],
  ];
  const rota: [number, number][] = [
    [ancS2.x, ancS2.y],
    [ancS1.x, ancS1.y],
    [solPrinc.x, solPrinc.y],
  ];
  const uSalto = pulsoComParada(frame, fPulso, framesPulso, [fracJuncao], paradaF);
  const chegadaSalto = fPulso + Math.round(fracJuncao * framesPulso);
  const anelParada =
    fase === 2 ? ip(frame, [chegadaSalto, chegadaSalto + 2, chegadaSalto + 9], [0, 1, 0]) : 0;
  const pulsoVivo = fase === 2 && frame >= fPulso && frame <= impactFrame + 2;

  const uLento = ip(frame, [fPulso, fPulso + framesPulso], [0, 1], OUT);
  const pulsoLento = fase === 1 && frame >= fPulso;

  const encaixe = fEncaixe >= 0 ? ip(frame, [fEncaixe, impactFrame], [0, 1], SUCK) : 0;
  const nascLat = [0, 1].map((k) =>
    fLojas >= 0
      ? ip(frame, [fLojas + k * staggerLojas, fLojas + k * staggerLojas + framesLojas], [0, 1], SNAP)
      : 0,
  );
  const acesaLat = [0, 1].map((k) => (fase === 3 ? ip(frame, [impactFrame + k * 4, impactFrame + k * 4 + 5], [0, 1]) : 0));
  const alvoLat = POSE_LOJA_LATERAL.map(soleiraDe);

  const fiosLat = [0, 1].map((k) => {
    const p0 = PONTA_ABERTA[k] as { x: number; y: number };
    const a = alvoLat[k] as { x: number; y: number };
    const iniF = fFio + (k === 0 ? 0 : 2 * staggerFio);
    return {
      dr: fase === 3 ? ip(frame, [iniF, iniF + framesFio], [0, 1], OUT) : 0,
      borrao: fase === 3 ? ip(frame, [iniF, iniF + framesFio], [3.2, 0], OUT) : 0,
      pts: [
        [ancS3.x, ancS3.y],
        [p0.x + (a.x - p0.x) * encaixe, p0.y + (a.y - p0.y) * encaixe],
      ] as [number, number][],
    };
  });
  const fioMeioF = fFio + staggerFio;
  const drFioMeio = fase === 3 ? ip(frame, [fioMeioF, fioMeioF + framesFio], [0, 1], OUT) : 0;
  const borraoMeio = fase === 3 ? ip(frame, [fioMeioF, fioMeioF + framesFio], [3.2, 0], OUT) : 0;

  const pontoOn = fase === 1 ? ip(frame, [6, 10], [0, 1]) : 1;
  const anelU = fase === 1 ? ip(frame, [6, 18], [0, 1], OUT) : 1;
  const anelOp = fase === 1 ? ip(anelU, [0, 0.14, 1], [0, 0.85, 0]) : 0;

  const faseResp = frameGlobal0 * 0.19;
  const frameResp = frame + frameGlobal0;
  const escBase = (1 + pulse) * escSaida;
  const cx = BERCO.centro.x;
  const cy = BERCO.centro.y;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? undefined : KIN.bg }}>
      <ScrimBerco op={scrimOp * fade} x={zonaX} y={zonaY} w={zonaW} h={zonaH} />

      {chaoOp > 0.005 ? (
        <ScrimBerco
          op={chaoOp * fade}
          x={zonaX + 24}
          y={zonaY + 344}
          w={zonaW - 48}
          h={zonaH - 344}
          fadeL={70}
          fadeT={120}
          fadeR={70}
          fadeB={16}
        />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <KitDefs />
        <defs>
          <radialGradient id="qsl-luz">
            <stop offset="0%" stopColor={corAcesa} stopOpacity="0.30" />
            <stop offset="50%" stopColor={corAcesa} stopOpacity="0.20" />
            <stop offset="100%" stopColor={corAcesa} stopOpacity="0.07" />
          </radialGradient>
          <clipPath id="qsl-vitrine">
            <rect
              x={LOJA.vitrine.x + 4}
              y={LOJA.vitrine.y + 4}
              width={LOJA.vitrine.w - 8}
              height={LOJA.vitrine.h - 8}
              rx={4}
            />
          </clipPath>
          <radialGradient id="qsl-chao">
            <stop offset="0%" stopColor="#04060A" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#04060A" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#04060A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`translate(${zonaX + shakeX},${zonaY + shakeY})`} opacity={fade}>
          <g transform={`translate(${cx},${cy}) scale(${escBase}) translate(${-cx},${-cy})`}>
            {bercoB > 0.01 ? <Berco draw={1} brilho={bercoB} /> : null}

            {POSE_LOJA_LATERAL.map((pl, k) => {
              const n = nascLat[k] as number;
              if (n <= 0.02) return null;

              const a = acesaLat[k] as number;
              return (
                <g key={`lat${k}`} transform={transf(pl)} opacity={(0.55 + 0.22 * a) * n}>
                  <g transform={respiroLoja(frameResp, 1.7 + k * 2.1, 0.014)}>
                    <Fachada pecas={[n, n, n, 0]} acesa={a} cor={corCorpo} corAcesa={corAcesa} />
                  </g>
                </g>
              );
            })}

            <g
              transform={transf(fachPose)}
              style={fach.blur > 0.05 ? { filter: `blur(${fach.blur}px)` } : undefined}
            >
              <g transform={fase === 3 ? respiroLoja(frameResp, 0, 0.012 * recuo3) : undefined}>
                <Fachada pecas={[1, 1, 1, 1]} acesa={1} cor={corCorpo} corAcesa={corAcesa} />
                {luzInterna > 0.01 ? (
                  <g clipPath="url(#qsl-vitrine)" opacity={luzInterna}>
                    <circle
                      cx={LOJA.vitrine.x + LOJA.vitrine.w / 2}
                      cy={LOJA.vitrine.y + LOJA.vitrine.h / 2}
                      r={132}
                      fill="url(#qsl-luz)"
                    />
                  </g>
                ) : null}
                <g transform={transf(POSE_CHASSI_LETREIRO)}>
                  <ChassiSO fecha={1} barramento={1} baias={[1, 1, 1, 1, 1]} trilho={1} cor={corCorpo} />
                  {grafoNoLetreiro > 0.01 ? (
                    <Grafo
                      abertura={1}
                      arestas={[1, 1, 1, 1]}
                      replicas={[1, 1, 1, 1, 1]}
                      sinal={((frameResp + 6) / 26) % 1}
                      opacity={grafoNoLetreiro}
                    />
                  ) : null}
                </g>
              </g>
            </g>

            {pontoOn > 0.02 ? (
              <g opacity={pontoOn}>
                {anelOp > 0.01 ? (
                  <circle
                    cx={solPrinc.x}
                    cy={solPrinc.y}
                    r={5 + 15 * anelU}
                    fill="none"
                    stroke={corFio}
                    strokeOpacity={anelOp}
                    strokeWidth={2.4}
                  />
                ) : null}
                <circle cx={solPrinc.x} cy={solPrinc.y} r={8} fill={corFio} fillOpacity={0.16} />
                <circle cx={solPrinc.x} cy={solPrinc.y} r={3.4} fill={corFio} filter="url(#kel-glow)" />
              </g>
            ) : null}

            {nascS2 > 0.02 && fase === 3 ? (
              <Silhueta
                x={P_S2.x}
                y={P_S2.y}
                escala={P_S2.escala}
                nasc={1}
                brilho={0.82}
                fase={1.9 + faseResp}
                cor={corCorpo}
                opacity={opAntigas}
              />
            ) : null}

            <g opacity={fase === 3 ? opAntigas : 1}>
              {drFioCurto > 0.01 ? (
                <Fio
                  pts={[
                    [ancS1.x, ancS1.y],
                    [solPrinc.x, solPrinc.y],
                  ]}
                  desenho={drFioCurto}
                  cor={corFio}
                />
              ) : null}
              {pulsoLento ? (
                <Pulso
                  x={pontoNaPolilinha(fioCurto, uLento).x}
                  y={pontoNaPolilinha(fioCurto, uLento).y}
                  de={pontoNaPolilinha(fioCurto, Math.max(0, uLento - 0.06))}
                  r={6.5 - 3.1 * Math.max(0, Math.min(1, (uLento - 0.7) / 0.3))}
                  cor={corFio}
                />
              ) : null}
            </g>

            {fiosLat.map((f, k) =>
              f.dr <= 0.01 ? null : (
                <g key={`fl${k}`} style={f.borrao > 0.05 ? { filter: `blur(${f.borrao}px)` } : undefined}>
                  <Fio pts={f.pts} desenho={f.dr} aberta={encaixe < 0.5} cor={corFio} />
                </g>
              ),
            )}
            {drFioMeio > 0.01 ? (
              <g style={borraoMeio > 0.05 ? { filter: `blur(${borraoMeio}px)` } : undefined}>
                <Fio
                  pts={[
                    [ancS3.x, ancS3.y],
                    [solPrinc.x, solPrinc.y],
                  ]}
                  desenho={drFioMeio}
                  cor={corFio}
                />
              </g>
            ) : null}

            {nascS1 > 0.02 ? (
              <Silhueta
                x={poseS1.x}
                y={poseS1.y}
                escala={poseS1.escala}
                nasc={nascS1}
                brilho={1}
                fase={faseResp}
                cor={corCorpo}
                opacity={fase === 3 ? opAntigas : 1}
              />
            ) : null}

            {fase === 2 && nascS2 > 0.02 ? (
              <Silhueta
                x={P_S2.x}
                y={P_S2.y}
                escala={P_S2.escala}
                nasc={nascS2}
                brilho={0.82}
                fase={1.9 + faseResp}
                cor={corCorpo}
              />
            ) : null}

            {nascS3 > 0.02 ? (
              <ellipse
                cx={P_S3.x}
                cy={P_S3.y + 2}
                rx={62 * nascS3}
                ry={10 * nascS3}
                fill="url(#qsl-chao)"
              />
            ) : null}
            {nascS3 > 0.02 ? (
              <Silhueta
                x={P_S3.x}
                y={P_S3.y}
                escala={P_S3.escala}
                nasc={nascS3}
                brilho={1}
                fase={3.4 + faseResp}
                cor={corCorpo}
              />
            ) : null}

            <g opacity={fase === 3 ? opAntigas : 1}>
              {drFioSalto > 0.01 ? (
                <>
                  <Fio
                    pts={[
                      [ancS2.x, ancS2.y],
                      [ancS1.x, ancS1.y],
                    ]}
                    desenho={drFioSalto}
                    cor={corFio}
                    sw={3}
                  />
                  <circle cx={ancS2.x} cy={ancS2.y} r={7} fill={corFio} fillOpacity={0.18 * drFioSalto} />
                  <circle cx={ancS2.x} cy={ancS2.y} r={3.2 * drFioSalto} fill={corFio} filter="url(#kel-glow)" />
                </>
              ) : null}
            </g>

            {pulsoVivo ? (
              <>
                <Pulso
                  x={pontoNaPolilinha(rota, uSalto).x}
                  y={pontoNaPolilinha(rota, uSalto).y}
                  de={pontoNaPolilinha(rota, Math.max(0, uSalto - 0.05))}
                  r={6.5}
                  cor={corFio}
                />
                {anelParada > 0.01 ? (
                  <circle
                    cx={ancS1.x}
                    cy={ancS1.y}
                    r={10 + 12 * (1 - anelParada)}
                    fill="none"
                    stroke={corFio}
                    strokeOpacity={0.85 * anelParada}
                    strokeWidth={2.6}
                  />
                ) : null}
              </>
            ) : null}
          </g>
        </g>
      </svg>

      {frame >= impactFrame && frame < impactFrame + 22 ? (
        <div style={{ position: "absolute", left: zonaX + flashX, top: zonaY + flashY, opacity: fade }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corFio, corAcesa]}
            count={ricoCount}
            spread={ricoSpread}
          />
        </div>
      ) : null}

      {fase === 1 && frame >= fSilhueta && frame < fSilhueta + 16 ? (
        <div style={{ position: "absolute", left: zonaX + ancS1.x, top: zonaY + ancS1.y }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={fSilhueta}
            colors={[corCorpo, corFio]}
            count={6}
            spread={26}
          />
        </div>
      ) : null}

      {flash > 0.004 ? (
        <div
          style={{
            position: "absolute",
            left: zonaX,
            top: zonaY,
            width: zonaW,
            height: zonaH,
            pointerEvents: "none",
            mixBlendMode: "screen",
            opacity: flash * flashOp * fade,
            background: `radial-gradient(34% 30% at ${(flashX / zonaW) * 100}% ${(flashY / zonaH) * 100}%, ${corFio}, transparent 66%)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const quemSeLigaNaLojaDefaults: Props = quemSeLigaNaLojaSchema.parse({});
