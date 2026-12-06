import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const rotaSemPermissaoSchema = z.object({

  labelAntes: z.string(),

  labelDepois: z.string(),
  corParada: z.string(),
  corTracoLento: z.string(),
  corDireto: z.string(),
  corLabelAntes: z.string(),
  corLabelDepois: z.string(),

  boxL: z.number(),
  boxT: z.number(),
  boxW: z.number(),
  boxH: z.number(),
  scrimIntensity: z.number(),
  scrimSpread: z.number(),

  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
});
export type Props = z.infer<typeof rotaSemPermissaoSchema>;

const PALCO_W = 560, PALCO_H = 304;
const CIRCUITO: [number, number][] = [
  [56, 262], [72, 212], [104, 174], [150, 152], [215, 136], [280, 130], [345, 136],
  [410, 152], [452, 182], [460, 224], [410, 262], [300, 288], [170, 290], [90, 278], [56, 262],
];
const IDX_PARADAS = [3, 5, 7];
const DESTINO: [number, number] = [505, 262];

const ACUM: number[] = (() => {
  const a = [0];
  for (let i = 1; i < CIRCUITO.length; i++) {
    const dx = CIRCUITO[i][0] - CIRCUITO[i - 1][0];
    const dy = CIRCUITO[i][1] - CIRCUITO[i - 1][1];
    a.push(a[i - 1] + Math.hypot(dx, dy));
  }
  return a;
})();
const TOTAL = ACUM[ACUM.length - 1];

const pontoEm = (L: number): [number, number] => {
  const d = Math.max(0, Math.min(TOTAL, L));
  let i = 1;
  while (i < ACUM.length - 1 && ACUM[i] < d) i++;
  const t = (d - ACUM[i - 1]) / Math.max(0.001, ACUM[i] - ACUM[i - 1]);
  return [
    CIRCUITO[i - 1][0] + (CIRCUITO[i][0] - CIRCUITO[i - 1][0]) * t,
    CIRCUITO[i - 1][1] + (CIRCUITO[i][1] - CIRCUITO[i - 1][1]) * t,
  ];
};

export const MotionRotaSemPermissao: React.FC<Props> = ({
  labelAntes, labelDepois, corParada, corTracoLento, corDireto, corLabelAntes, corLabelDepois,
  boxL, boxT, boxW, boxH, scrimIntensity, scrimSpread, impactFrame, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inicio = 2;
  const HESITA = 4;

  const virada = Math.max(inicio + IDX_PARADAS.length * HESITA + 14, impactFrame - 6);

  const chegada = Math.max(impactFrame, virada + 6);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, chegada, {
    shake: transparent ? 1.8 : 3.2, pulse: 0.13,
  });

  const op = interpolate(frame, [1, 5, durF - 6, durF - 1], [0, 1, 1, 0], clamp);

  const cortes = [0, ...IDX_PARADAS.map((i) => ACUM[i]), TOTAL];
  const orcamento = Math.max(4, virada - inicio - IDX_PARADAS.length * HESITA);
  const durs: number[] = [];
  for (let k = 1; k < cortes.length - 1; k++) {
    durs.push(Math.max(1, Math.round((orcamento * (cortes[k] - cortes[k - 1])) / TOTAL)));
  }

  durs.push(Math.max(1, orcamento - durs.reduce((a, b) => a + b, 0)));
  const agenda: { f0: number; f1: number; l0: number; l1: number }[] = [];
  let f = inicio;
  for (let k = 1; k < cortes.length; k++) {
    agenda.push({ f0: f, f1: f + durs[k - 1], l0: cortes[k - 1], l1: cortes[k] });
    f += durs[k - 1] + (k < cortes.length - 1 ? HESITA : 0);
  }
  const paradaAcendeEm = IDX_PARADAS.map((_, k) => agenda[k].f1);

  let desenhado = 0;
  for (const a of agenda) {
    if (frame >= a.f1) desenhado = a.l1;
    else if (frame > a.f0) {
      desenhado = interpolate(frame, [a.f0, a.f1], [a.l0, a.l1], { ...clamp, easing: SUCK });
      break;
    } else break;
  }
  const [px, py] = pontoEm(desenhado);
  const circuitoVivo = frame < virada;

  const fantasma = interpolate(frame - virada, [0, 6], [1, 0.14], clamp);
  const paradasOp = interpolate(frame - virada, [0, 4], [1, 0], clamp);

  const retoT = interpolate(frame, [virada, chegada], [0, 1], { ...clamp, easing: SUCK });

  const S = Math.min(boxW / PALCO_W, boxH / PALCO_H);
  const X = (v: number) => v * S;
  const Y = (v: number) => v * S;

  const minFs = Math.ceil(PISO / S);
  const fsAntes = fit(labelAntes.length, (PALCO_W - 20) * S, minFs, 72, 0.6);
  const fsDepois = fit(labelDepois.length, (PALCO_W - 20) * S, minFs, 92, 0.6);

  const saiAntes = interpolate(frame, [virada - 5, virada - 1], [0, 1], { ...clamp, easing: SUCK });
  const entraDepois = spring({ frame: frame - virada, fps, config: { damping: 12, mass: 0.5, stiffness: 230 } });
  const opDepois = interpolate(frame - virada, [0, 4], [0, 1], clamp);

  const scrimRx = (((boxW / 2 + 30) / 0.38) * scrimSpread * 100) / 1920;
  const scrimRy = (((boxH / 2 + 20) / 0.38) * scrimSpread * 100) / 1080;

  const destX = X(DESTINO[0]), destY = Y(DESTINO[1]);
  const origX = X(CIRCUITO[0][0]), origY = Y(CIRCUITO[0][1]);

  const dPath = CIRCUITO.map((p, i) => `${i === 0 ? "M" : "L"} ${X(p[0])} ${Y(p[1])}`).join(" ");
  const dDesenhado = desenhado * S;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corDireto} />}
      {transparent && scrimIntensity > 0 ? (
        <Scrim cx={((boxL + boxW / 2) / 1920) * 100} cy={((boxT + boxH / 2) / 1080) * 100}
          rx={scrimRx} ry={scrimRy} intensity={scrimIntensity} />
      ) : null}

      <div style={{
        position: "absolute", left: boxL, top: boxT, width: boxW, height: boxH, opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, transformOrigin: "50% 50%",
      }}>
        <div style={{ position: "absolute", left: X(10), top: 0, width: boxW, height: Y(96) }}>
          {saiAntes < 1 ? (
            <div style={{
              position: "absolute", left: 0, top: 0, whiteSpace: "pre",
              fontFamily: SANS, fontWeight: 800, fontSize: fsAntes, lineHeight: 1.06,
              letterSpacing: -0.5, color: corLabelAntes,
              textShadow: "0 0 2px #000, 0 0 6px #000, 0 6px 18px rgba(0,0,0,0.95)",
              opacity: 1 - saiAntes,
              transform: `translateX(${-140 * saiAntes * saiAntes}px)`,
            }}>{labelAntes}</div>
          ) : null}
          {opDepois > 0.01 ? (
            <div style={{
              position: "absolute", left: 0, top: 0, whiteSpace: "pre",
              fontFamily: SANS, fontWeight: 800, fontSize: fsDepois, lineHeight: 1.06,
              letterSpacing: -1, color: corLabelDepois,
              textShadow: "0 0 2px #000, 0 0 6px #000, 0 6px 18px rgba(0,0,0,0.95)",
              opacity: opDepois, transformOrigin: "0% 50%",
              transform: `scale(${interpolate(entraDepois, [0, 0.6, 1], [1.3, 0.97, 1], clamp)})`,
            }}>{labelDepois}</div>
          ) : null}
        </div>

        <svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={dPath} fill="none" stroke="rgba(7,9,14,0.78)" strokeWidth={19 * S}
            strokeLinecap="round" strokeLinejoin="round" opacity={0.9 * Math.max(0.32, fantasma)} />
          <path d={dPath} fill="none" stroke={corTracoLento} strokeWidth={2 * S}
            strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${7 * S} ${9 * S}`} opacity={0.34} />

          {dDesenhado > 1 ? (
            <>
              <path d={dPath} fill="none" stroke={corTracoLento} strokeWidth={20 * S}
                strokeLinecap="round" strokeLinejoin="round" opacity={0.2 * fantasma}
                strokeDasharray={`${dDesenhado} ${TOTAL * S}`} />
              <path d={dPath} fill="none" stroke={corTracoLento} strokeWidth={9 * S}
                strokeLinecap="round" strokeLinejoin="round" opacity={0.95 * fantasma}
                strokeDasharray={`${dDesenhado} ${TOTAL * S}`} />
            </>
          ) : null}

          {IDX_PARADAS.map((idx, k) => {
            const on = frame >= paradaAcendeEm[k];
            const acende = interpolate(frame - paradaAcendeEm[k], [0, 4], [0, 1], clamp);
            const cx = X(CIRCUITO[idx][0]), cy = Y(CIRCUITO[idx][1]);
            return (
              <g key={k} opacity={paradasOp}>
                <circle cx={cx} cy={cy} r={20 * S} fill="rgba(7,9,14,0.88)" />
                <circle cx={cx} cy={cy} r={15 * S} fill={on ? corParada : "none"}
                  fillOpacity={0.3 * acende} stroke={on ? corTracoLento : corParada}
                  strokeWidth={4.2 * S} opacity={0.95} />
                {on ? (
                  <>
                    <circle cx={cx} cy={cy} r={interpolate(acende, [0, 1], [3 * S, 8 * S])}
                      fill={corTracoLento} opacity={acende} />
                    <circle cx={cx} cy={cy} r={interpolate(acende, [0, 1], [15 * S, 28 * S])}
                      fill="none" stroke={corTracoLento} strokeWidth={2.6 * S}
                      opacity={interpolate(acende, [0, 1], [0.85, 0])} />
                  </>
                ) : null}
              </g>
            );
          })}

          <circle cx={origX} cy={origY} r={18 * S} fill="rgba(7,9,14,0.88)" />
          <circle cx={origX} cy={origY} r={13 * S} fill="none" stroke={corDireto}
            strokeWidth={4.4 * S} opacity={0.95} />

          <rect x={destX - 25 * S} y={destY - 25 * S} width={50 * S} height={50 * S} rx={7 * S}
            fill="rgba(7,9,14,0.85)" />
          <rect x={destX - 19 * S} y={destY - 19 * S} width={38 * S} height={38 * S} rx={6 * S}
            fill="none"
            stroke={frame >= chegada ? corDireto : corParada}
            strokeWidth={frame >= chegada ? 6 * S : 3.8 * S} opacity={0.95} />
          {frame >= chegada ? (
            <circle cx={destX} cy={destY}
              r={interpolate(spring({ frame: frame - chegada, fps, config: { damping: 9, mass: 0.4, stiffness: 240 } }),
                [0, 0.5, 1], [2 * S, 13 * S, 8 * S], clamp)}
              fill={corDireto} />
          ) : null}

          {retoT > 0.001 ? (
            <>
              <line x1={origX} y1={origY} x2={origX + (destX - origX) * retoT} y2={destY}
                stroke="rgba(7,9,14,0.85)" strokeWidth={22 * S} strokeLinecap="round" />
              <line x1={origX} y1={origY} x2={origX + (destX - origX) * retoT} y2={destY}
                stroke={corDireto} strokeWidth={20 * S} strokeLinecap="round" opacity={0.2} />
              <line x1={origX} y1={origY} x2={origX + (destX - origX) * retoT} y2={destY}
                stroke={corDireto} strokeWidth={8 * S} strokeLinecap="round" />
              {retoT < 1 ? (
                <circle cx={origX + (destX - origX) * retoT} cy={destY} r={11 * S} fill={corDireto} />
              ) : null}
            </>
          ) : null}

          {circuitoVivo && dDesenhado > 1 ? (
            <>
              <circle cx={X(px)} cy={Y(py)} r={13 * S} fill="rgba(7,9,14,0.9)" />
              <circle cx={X(px)} cy={Y(py)} r={9 * S} fill={corTracoLento} />
            </>
          ) : null}
        </svg>

        <div style={{ position: "absolute", left: destX, top: destY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={chegada}
            colors={[corDireto, corLabelDepois]} count={12} spread={120 * S} />
        </div>
      </div>

      <Flash opacity={flash} color={corDireto} at={`${boxL + destX}px ${boxT + destY}px`} />
    </AbsoluteFill>
  );
};

export const rotaSemPermissaoDefaults: Props = {
  labelAntes: "3 PERMISSÕES",
  labelDepois: "NENHUMA",
  corParada: "#586377",
  corTracoLento: "#7A828C",
  corDireto: KIN.gold,
  corLabelAntes: "#C7CCD6",
  corLabelDepois: KIN.paper,
  boxL: 60,
  boxT: 196,
  boxW: 560,
  boxH: 304,
  scrimIntensity: 0.92,
  scrimSpread: 0.85,
  impactFrame: 34,
  durF: 60,
  transparent: true,
};

export const calcRotaSemPermissao = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF)),
});
