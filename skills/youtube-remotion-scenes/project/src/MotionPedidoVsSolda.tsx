import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const pedidoSoldaSchema = z.object({
  labelTopo: z.string(),
  labelBaixo: z.string(),
  labelBaixoHit: z.string(),
  pedidos: z.number(),
  durF: z.number(),
  impactFrame: z.number(),
  colorMorto: z.string(),
  colorVivo: z.string(),
  colorFaisca: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),
});
type Props = z.infer<typeof pedidoSoldaSchema>;

const BW = 560;
const BH = 540;
const TOPO = 46;
const BAIXO = 306;
const DENTE_Y = [40, 100, 160];

export const MotionPedidoVsSolda: React.FC<Props> = ({
  labelTopo, labelBaixo, labelBaixoHit, pedidos, durF, impactFrame,
  colorMorto, colorVivo, colorFaisca, transparent, anchor, padLeft, padTop, escala, scrim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.2, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const labT = interpolate(frame, [1, 9], [0, 1], clamp);
  const cenaT = interpolate(frame, [3, 11], [0, 1], clamp);
  const labB = interpolate(frame, [2, 10], [0, 1], clamp);
  const cenaB = interpolate(frame, [4, 12], [0, 1], clamp);

  const trilhaPed = (t: number) => interpolate(t, [4, impactFrame], [486, 288], { ...clamp, easing: SUCK });
  const pedX = trilhaPed(frame);
  const velPed = Math.max(0, trilhaPed(frame - 1) - trilhaPed(frame));
  const pedOp = interpolate(frame - impactFrame, [0, 5], [1, 0], clamp);

  const dente = spring({ frame: frame - impactFrame, fps, config: { damping: 14, mass: 0.5, stiffness: 210 } });
  const faisca = interpolate(frame - impactFrame, [0, 4, 13], [1, 0.8, 0], clamp);
  const contorno = interpolate(frame - impactFrame, [0, 8], [0, 1], clamp);

  const apaga = interpolate(frame - impactFrame, [0, 14], [1, 0.72], clamp);
  const PASSO = 44;
  const anda = interpolate(frame, [26, 44], [0, PASSO], { ...clamp, easing: OUT });

  const bate = frame >= 44 && frame < 54 ? Math.sin((frame - 44) * 2.6) * 3 : 0;

  const fLab = Math.max(Math.round(PISO / escala), 32);

  const cx = ((padLeft + (BW * escala) / 2) / 1920) * 100;
  const cy = ((padTop + (BH * escala) / 2) / 1080) * 100;
  const halo = "0 0 3px #000, 0 0 12px rgba(0,0,0,0.96), 0 8px 24px rgba(0,0,0,0.96)";
  const [antes, hit] = (() => {
    const i = labelBaixo.indexOf(labelBaixoHit);
    return i < 0 ? [labelBaixo, ""] : [labelBaixo.slice(0, i), labelBaixo.slice(i)];
  })();

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={colorVivo} />}
      {scrim > 0 && (
        <Scrim cx={cx} cy={cy}
          rx={cobre((BW * escala) / 2, 1920)} ry={cobre((BH * escala) / 2, 1080)}
          intensity={scrim * op} />
      )}
      <div style={{
        position: "absolute", left: padLeft, top: padTop, width: BW, height: BH,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
        transformOrigin: "top left", opacity: op, fontFamily: SANS,
      }}>
        <div style={{
          position: "absolute", left: 0, top: 0, fontSize: fLab, fontWeight: 800, letterSpacing: -0.6,
          color: "#D3D9E3", opacity: labT, whiteSpace: "nowrap", textShadow: halo,
          transform: `translateY(${(1 - labT) * -10}px)`,
        }}>{labelTopo}</div>
        <div style={{ position: "absolute", left: 0, top: 0, width: BW, height: 240, opacity: apaga }}>
          <div style={{
            position: "absolute", left: 402 + bate, top: TOPO + 22, width: 132, height: 152,
            border: `3px solid ${colorMorto}`, borderRadius: 4,
            background: "rgba(151,162,180,0.14)", opacity: cenaT,
          }} />
          <div style={{
            position: "absolute", left: 466 + bate, top: TOPO + 24, width: 3, height: 148,
            background: "rgba(8,10,15,0.8)", opacity: cenaT,
          }} />
          <div style={{
            position: "absolute", left: 396 + bate, top: TOPO + 176, width: 144, height: 5,
            background: colorMorto, opacity: cenaT * 0.75, borderRadius: 3,
          }} />

          {Array.from({ length: pedidos }).map((_, i) => {
            const base = 396 - (i + 1) * 82;
            const desbota = interpolate(frame - 52 - (pedidos - 1 - i) * 11, [0, 16], [1, 0.13], clamp);
            return (
              <div key={`f${i}`} style={{
                position: "absolute", left: base + anda, top: TOPO + 74, width: 66, height: 46,
                border: `2.5px solid ${colorMorto}`, borderRadius: 4,
                background: "rgba(151,162,180,0.12)", opacity: cenaT * desbota,
              }} />
            );
          })}
          <div style={{
            position: "absolute", left: 372, top: TOPO + 84, width: 0, height: 0,
            borderTop: "13px solid transparent", borderBottom: "13px solid transparent",
            borderLeft: `16px solid ${colorMorto}`, opacity: cenaT * 0.85,
          }} />
        </div>

        <div style={{
          position: "absolute", left: 0, top: BAIXO - 60, width: BW * cenaB, height: 2,
          background: "rgba(200,208,222,0.22)",
        }} />

        <div style={{
          position: "absolute", left: 0, top: BAIXO - 40, fontSize: fLab, fontWeight: 800,
          letterSpacing: -0.6, color: "#fff", opacity: labB, whiteSpace: "nowrap", textShadow: halo,
          transform: `translateY(${(1 - labB) * -10}px)`,
        }}>
          {antes}<span style={{ color: colorVivo }}>{hit}</span>
        </div>

        <div style={{
          position: "absolute", left: 42, top: BAIXO + 20, width: 216, height: 200,
          border: `3px solid ${colorVivo}`, borderRadius: 6,
          background: "rgba(255,194,75,0.09)", opacity: cenaB,
          boxShadow: `0 0 ${8 + 22 * contorno}px ${colorVivo}${contorno > 0.5 ? "AA" : "44"}`,
        }} />
        {DENTE_Y.slice(0, 2).map((dy, k) => (
          <div key={`d${k}`} style={{
            position: "absolute", left: 258, top: BAIXO + dy, width: 30, height: 34,
            border: `3px solid ${colorVivo}`, borderLeft: "none", borderRadius: "0 5px 5px 0",
            background: "rgba(255,194,75,0.09)", opacity: cenaB * 0.9,
          }} />
        ))}
        <div style={{
          position: "absolute", left: 258, top: BAIXO + DENTE_Y[2], width: 30 * dente, height: 34,
          border: `3px solid ${colorVivo}`, borderLeft: "none", borderRadius: "0 5px 5px 0",
          background: `rgba(255,194,75,${0.09 + 0.24 * dente})`, opacity: dente,
          boxShadow: `0 0 ${20 * dente}px ${colorVivo}99`,
        }} />

        {[1, 2, 3].map((g) => {
          const o = Math.min(0.34, velPed / 30) / g;
          return o < 0.03 ? null : (
            <div key={`pg${g}`} style={{
              position: "absolute", left: pedX + g * velPed * 0.55, top: BAIXO + DENTE_Y[2] - 6,
              width: 66, height: 46, border: `2px solid ${colorMorto}`, borderRadius: 4,
              opacity: o * pedOp,
            }} />
          );
        })}
        {pedOp > 0.02 && (
          <div style={{
            position: "absolute", left: pedX, top: BAIXO + DENTE_Y[2] - 6, width: 66, height: 46,
            border: `2.5px solid ${colorMorto}`, borderRadius: 4,
            background: "rgba(151,162,180,0.12)", opacity: cenaB * pedOp,
          }} />
        )}

        {faisca > 0.02 && Array.from({ length: 9 }).map((_, i) => {
          const a = (i / 9) * Math.PI * 2 + 0.4;
          const d = 14 + (1 - faisca) * 46;
          return (
            <div key={`s${i}`} style={{
              position: "absolute", left: 274 + Math.cos(a) * d, top: BAIXO + DENTE_Y[2] + 17 + Math.sin(a) * d,
              width: 3, height: 14, borderRadius: 2, background: colorFaisca,
              transform: `rotate(${(a * 180) / Math.PI + 90}deg)`,
              opacity: faisca, boxShadow: `0 0 10px ${colorFaisca}`,
            }} />
          );
        })}

        <div style={{ position: "absolute", left: 274, top: BAIXO + DENTE_Y[2] + 17 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[colorVivo, colorFaisca]} count={10} spread={88} />
        </div>
      </div>
      <Flash opacity={flash * 0.6} color={colorVivo}
        at={`${((padLeft + 274 * escala) / 1920) * 100}% ${((padTop + (BAIXO + DENTE_Y[2] + 17) * escala) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const pedidoSoldaDefaults: Props = {
  labelTopo: "NO ALUGADO VOCÊ PEDE",
  labelBaixo: "NO SEU VOCÊ SOLDA",
  labelBaixoHit: "SOLDA",
  pedidos: 4,
  durF: 132,
  impactFrame: 12,
  colorMorto: "#97A2B4",
  colorVivo: KIN.gold,
  colorFaisca: "#FFF3D0",
  transparent: true,
  anchor: "top",
  padLeft: 1330,
  padTop: 90,
  escala: 1,
  scrim: 0.85,
};
