import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const massaDeRegrasSchema = z.object({
  durF: z.number().default(180),
  impactFrame: z.number().default(41),
  fadeF: z.array(z.number()).default([1, 9, 169, 178]),
  rotulo: z.string().default("REGRA DE NEGÓCIO"),
  rotuloPx: z.number().default(64),
  rotuloEntraF: z.number().default(50),
  placaLarguraPx: z.number().default(1180),
  placaAlturaPx: z.number().default(26),
  corPlaca: z.string().default(KIN.cyan),
  lajes: z.number().default(7),

  levas: z.array(z.number()).default([3, 2, 2]),
  lajeW: z.number().default(1180),
  lajeH: z.number().default(88),
  lajeGap: z.number().default(10),
  corMassa: z.string().default(KIN.grid),
  corAresta: z.string().default(KIN.ink),
  corNucleo: z.string().default(KIN.gold),

  emperraNaLaje: z.number().default(6),
  bg: z.string().default(KIN.bg),
});
type Props = z.infer<typeof massaDeRegrasSchema>;

const CX = 960;
const PLACA_Y0 = 290;
const PLACA_Y1 = 250;
const POCO_TOP = 268;
const MASSA_TOP = 273;
const POCO_FUNDO = 1080;
const BEATS = [29, 61, 89];
const TRAVA_F = 139;
const STAGGER = 4;
const QUEDA = 12;
const EMPERRA_PX = 18;

export const MotionMassaDeRegras: React.FC<Props> = ({
  durF, impactFrame, fadeF, rotulo, rotuloPx, rotuloEntraF, placaLarguraPx, placaAlturaPx,
  corPlaca, lajes, levas, lajeW, lajeH, lajeGap, corMassa, corAresta, corNucleo, emperraNaLaje, bg,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.4, pulse: 0.14 });

  const f4 = fadeF.length === 4 ? fadeF : [1, 9, durF - 11, durF - 2];
  const op = interpolate(frame, f4, [0, 1, 1, 0], clamp);

  const n = Math.max(1, lajes);
  const idxEmperra = emperraNaLaje - 1;
  const idxUltima = n - 1;

  const inicio: number[] = [];
  levas.forEach((q, l) => {
    for (let i = 0; i < q; i++) inicio.push((BEATS[l] ?? BEATS[BEATS.length - 1]) + i * STAGGER);
  });
  while (inicio.length < n) inicio.push(BEATS[BEATS.length - 1]);
  inicio.length = n;
  inicio[idxUltima] = TRAVA_F;

  const slotY = (i: number) => MASSA_TOP + i * (lajeH + lajeGap);
  const TOPO = POCO_TOP - lajeH - 24;
  const assentaEm = (i: number) =>
    i === idxUltima ? TRAVA_F + 6 : i === idxEmperra ? inicio[i] + QUEDA + 3 + 8 : inicio[i] + QUEDA;

  const yDe = (i: number, f: number): number => {
    const alvo = slotY(i);
    const ini = inicio[i];
    if (i === idxUltima) {

      const s = spring({ frame: f - ini, fps, config: { damping: 15, mass: 0.5, stiffness: 210 } });
      return alvo + interpolate(s, [0, 1], [14, 0], clamp);
    }
    if (i === idxEmperra) {
      const parou = alvo - EMPERRA_PX;
      if (f <= ini + QUEDA) {
        const q = interpolate(f, [ini, ini + QUEDA], [0, 1], { ...clamp, easing: SUCK });
        return TOPO + (parou - TOPO) * q;
      }

      if (f <= ini + QUEDA + 3) return parou + Math.sin((f - ini - QUEDA) * 3.6) * 4.6;
      const s = interpolate(f, [ini + QUEDA + 3, ini + QUEDA + 11], [0, 1], { ...clamp, easing: SNAP });
      return parou + EMPERRA_PX * s;
    }
    const q = interpolate(f, [ini, ini + QUEDA], [0, 1], { ...clamp, easing: SUCK });
    return TOPO + (alvo - TOPO) * q;
  };

  const nucleoF = (i: number) =>
    i === 0 ? impactFrame : i === idxUltima ? TRAVA_F + 3 : assentaEm(i) + 3;

  const placaY = interpolate(frame, [12, 26], [PLACA_Y0, PLACA_Y1], { ...clamp, easing: OUT });
  const placaTop = placaY - placaAlturaPx / 2;
  const placaX = CX - placaLarguraPx / 2;
  const placaNasce = interpolate(frame, [0, 8], [0.18, 1], { ...clamp, easing: OUT });
  const placaOp = interpolate(frame, [0, 5], [0, 1], clamp);
  const poco = interpolate(frame, [12, 26], [0, 1], { ...clamp, easing: OUT });
  const trava = interpolate(frame, [TRAVA_F, TRAVA_F + 11], [0, 1], { ...clamp, easing: OUT });
  const rot = spring({ frame: frame - rotuloEntraF, fps, config: { damping: 16, mass: 0.6, stiffness: 170 } });

  const lajeX = CX - lajeW / 2;
  const massaFim = slotY(n - 1) + lajeH;

  const desenhaLaje = (i: number, fase: "voando" | "assentada") => {
    const y = yDe(i, frame);
    const v = Math.abs(y - yDe(i, frame - 1));
    const esticar = 1 + Math.min(1.05, v / 70);
    const opLaje = interpolate(v, [0, 45], [1, 0.6], clamp);
    const cy = y + lajeH / 2;

    const bateu = assentaEm(i);
    const squash = interpolate(frame, [bateu, bateu + 3, bateu + 9], [1, 0.93, 1], clamp);
    const escalaY = fase === "voando" ? esticar : squash;

    const jam = i !== idxEmperra ? 0 : interpolate(
      frame, [inicio[i] + QUEDA - 2, inicio[i] + QUEDA, inicio[i] + QUEDA + 3, inicio[i] + QUEDA + 11],
      [0, 1, 1, 0], { ...clamp, easing: OUT });
    const tomba = jam === 0 ? "" :
      `rotate(${-1.6 * jam} ${lajeX + lajeW} ${cy}) `;
    return (
      <g key={`${fase}-${i}`} opacity={opLaje}
         transform={`${tomba}translate(0 ${cy}) scale(1 ${escalaY}) translate(0 ${-cy})`}>
        {fase === "voando" && v > 6 && [0.4, 0.8].map((k, j) => (
          <rect key={j} x={lajeX} y={y - v * k} width={lajeW} height={lajeH} fill="none"
                stroke={corAresta} strokeWidth={2.5} opacity={0.2 - j * 0.09} rx={2} />
        ))}
        {fase === "voando" && <rect x={lajeX} y={y} width={lajeW} height={lajeH} fill={bg} opacity={0.92} rx={2} />}
        <rect x={lajeX} y={y} width={lajeW} height={lajeH} fill="url(#massaHatch)" rx={2} />
        <rect x={lajeX} y={y} width={lajeW} height={lajeH} fill="none" rx={2}
              stroke={corAresta} strokeWidth={3.5} opacity={0.62 + 0.38 * trava} />
      </g>
    );
  };

  const desenhaNucleo = (i: number) => {
    const nf = nucleoF(i);
    const g = interpolate(frame, [nf, nf + 8], [0, 1], { ...clamp, easing: OUT });
    if (g <= 0.01) return null;
    const cy = yDe(i, frame) + lajeH / 2;
    return (
      <g key={`nuc-${i}`}>
        <rect x={CX - (lajeW / 2 - 40) * g} y={cy - 15} width={(lajeW - 80) * g} height={30}
              fill="url(#nucRad)" opacity={0.35} />
        <rect x={CX - (lajeW / 2 - 40) * g} y={cy - 5} width={(lajeW - 80) * g} height={10}
              fill="url(#nucRad)" />
      </g>
    );
  };

  const voando: number[] = [];
  const assentadas: number[] = [];
  for (let i = 0; i < n; i++) {
    if (frame < inicio[i]) continue;
    (frame < assentaEm(i) ? voando : assentadas).push(i);
  }

  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute", inset: 0, opacity: op,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          transformOrigin: "50% 24%",
        }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <pattern id="massaHatch" width={16} height={16} patternUnits="userSpaceOnUse"
                     patternTransform="rotate(45)">
              <rect width={16} height={16} fill="none" />
              <rect width={7} height={16} fill={corMassa} />
            </pattern>
            <radialGradient id="nucRad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={corNucleo} stopOpacity={1} />
              <stop offset="42%" stopColor={corNucleo} stopOpacity={0.62} />
              <stop offset="100%" stopColor={corNucleo} stopOpacity={0} />
            </radialGradient>
            <clipPath id="pocoClip">
              <rect x={0} y={POCO_TOP} width={1920} height={1080 - POCO_TOP} />
            </clipPath>
          </defs>

          {poco > 0.01 && [lajeX - 1.5, lajeX + lajeW - 1.5].map((x, i) => (
            <rect key={i} x={x} y={POCO_TOP} width={3} height={(POCO_FUNDO - POCO_TOP) * poco}
                  fill={corAresta} opacity={0.3} />
          ))}

          <g clipPath="url(#pocoClip)">
            <g>{assentadas.map((i) => desenhaLaje(i, "assentada"))}</g>
            <g>{voando.map((i) => desenhaLaje(i, "voando"))}</g>
            <g>{[...assentadas, ...voando].map((i) => desenhaNucleo(i))}</g>
            {trava > 0.01 && (
              <>
                {[lajeX - 1.5, lajeX + lajeW - 1.5].map((x, i) => (
                  <rect key={i} x={x} y={MASSA_TOP} width={3.5} height={(massaFim - MASSA_TOP) * trava}
                        fill={corAresta} />
                ))}
                <rect x={CX - 9} y={MASSA_TOP} width={18} height={(massaFim - MASSA_TOP) * trava}
                      fill={corNucleo} opacity={0.16} />
                <rect x={CX - 2.5} y={MASSA_TOP} width={5} height={(massaFim - MASSA_TOP) * trava}
                      fill={corNucleo} />
              </>
            )}
          </g>

          <g opacity={placaOp} transform={`translate(${CX} 0) scale(${placaNasce} 1) translate(${-CX} 0)`}>
            <rect x={placaX} y={placaTop} width={placaLarguraPx} height={placaAlturaPx}
                  fill={corPlaca} opacity={0.1 + 0.06 * trava} />
            <rect x={placaX - 4} y={placaTop - 4} width={placaLarguraPx + 8} height={placaAlturaPx + 8}
                  fill="none" stroke={corPlaca} strokeWidth={11} opacity={0.14 + 0.12 * trava} rx={4} />
            <rect x={placaX} y={placaTop} width={placaLarguraPx} height={placaAlturaPx}
                  fill="none" stroke={corPlaca} strokeWidth={3 + 2 * trava} rx={2} />
          </g>
        </svg>

        <div
          style={{
            position: "absolute", left: 0, right: 0, top: 118, textAlign: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: rotuloPx, lineHeight: "70px",
            letterSpacing: rotuloPx * 0.055, color: KIN.paper, whiteSpace: "nowrap",
            opacity: interpolate(rot, [0, 1], [0, 1], clamp),
            transform: `translateY(${interpolate(rot, [0, 1], [-18, 0], clamp)}px)`,
          }}
        >
          {rotulo}
        </div>
      </div>

      <div style={{ position: "absolute", left: CX, top: PLACA_Y1, opacity: op }}>
        <Ricochet frame={frame} fps={fps} impactFrame={TRAVA_F} colors={[corNucleo, corPlaca]}
                  count={10} spread={110} />
      </div>
      <Flash opacity={flash} color={corNucleo} at="50% 28%" />
    </AbsoluteFill>
  );
};

export const massaDeRegrasDefaults: Props = {
  durF: 180,
  impactFrame: 41,
  fadeF: [1, 9, 169, 178],
  rotulo: "REGRA DE NEGÓCIO",
  rotuloPx: 64,
  rotuloEntraF: 50,
  placaLarguraPx: 1180,
  placaAlturaPx: 26,
  corPlaca: KIN.cyan,
  lajes: 7,
  levas: [3, 2, 2],
  lajeW: 1180,
  lajeH: 88,
  lajeGap: 10,
  corMassa: KIN.grid,
  corAresta: KIN.ink,
  corNucleo: KIN.gold,
  emperraNaLaje: 6,
  bg: KIN.bg,
};
