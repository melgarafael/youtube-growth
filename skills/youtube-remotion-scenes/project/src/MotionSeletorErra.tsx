import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, Flash, KIN, OUT, PISO, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const seletorErraSchema = z.object({
  titulo: z.string(),
  veredito: z.string(),
  vereditoHit: z.string(),
  nichos: z.number(),
  nichosDensos: z.number(),
  alvo: z.number(),
  alvoDenso: z.number(),
  erro: z.number(),
  durF: z.number(),
  impactFrame: z.number(),
  color: z.string(),
  colorErr: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),
});
type Props = z.infer<typeof seletorErraSchema>;

const BW = 690;
const BH = 340;

export const MotionSeletorErra: React.FC<Props> = ({
  titulo, veredito, vereditoHit, nichos, nichosDensos, alvo, alvoDenso, erro,
  durF, impactFrame, color, colorErr, transparent, anchor, padLeft, padTop, escala, scrim,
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

  const trilho = interpolate(frame, [1, 8], [0, 1], clamp);
  const tit = interpolate(frame, [4, 12], [0, 1], clamp);
  const ver = interpolate(frame, [20, 30], [0, 1], clamp);

  const RAIL_Y = 152;
  const RAIL_H = 74;

  const dens = interpolate(
    frame,
    [impactFrame - 1, impactFrame + 7, durF - 34, durF - 20],
    [0, 1, 1, 0],
    { ...clamp, easing: OUT },
  );

  const xLargo = (i: number) => (i + 0.5) * (BW / nichos);
  const xDenso = (i: number) => (i + 0.5) * (BW / nichosDensos);
  const alvoLargo = interpolate(frame, [1, 8], [-30, xLargo(alvo)], { ...clamp, easing: OUT });

  const f2 = frame - impactFrame;
  const over = xDenso(alvoDenso) + 132;
  const trajeto = (t: number) =>
    interpolate(
      t,
      [4, 12, 20, 26, 32, 38],
      [alvoLargo, over, xDenso(alvoDenso) - 26, xDenso(alvoDenso) - 26, xDenso(erro) + 6, xDenso(erro)],
      { ...clamp, easing: OUT },
    );

  const hesita = f2 >= 20 && f2 < 32 ? Math.sin(f2 * 2.3) * 3.4 : 0;
  const bracoX = f2 < 4 ? alvoLargo : trajeto(f2) + hesita;
  const velBraco = f2 < 5 ? 0 : Math.abs(trajeto(f2) - trajeto(f2 - 1));

  const cravouCerto = frame >= 8 && f2 < 2;
  const cravouErrado = f2 >= 32;
  const piscaErro = cravouErrado ? (Math.floor((f2 - 32) / 5) % 2 === 0 ? 1 : 0.28) : 0;

  const respira = interpolate(frame, [durF - 22, durF - 12], [0, 1], clamp);
  const bracoOp = interpolate(frame, [durF - 36, durF - 26], [1, 0], clamp);

  const fTit = Math.max(Math.round(PISO / escala), 38);
  const fVer = Math.max(Math.round(PISO / escala), 30);

  const cx = ((padLeft + (BW * escala) / 2) / 1920) * 100;
  const cy = ((padTop + (BH * escala) / 2) / 1080) * 100;

  const partes = (() => {
    const i = veredito.toLowerCase().indexOf(vereditoHit.toLowerCase());
    if (!vereditoHit || i < 0) return [veredito, "", ""] as const;
    return [veredito.slice(0, i), veredito.slice(i, i + vereditoHit.length), veredito.slice(i + vereditoHit.length)] as const;
  })();

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={color} />}
      {scrim > 0 && (
        <Scrim cx={cx} cy={cy}
          rx={cobre((BW * escala) / 2 + 40, 1920)} ry={cobre((BH * escala) / 2 + 30, 1080)}
          intensity={scrim * op} />
      )}
      <div style={{
        position: "absolute", left: padLeft, top: padTop, width: BW, height: BH,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
        transformOrigin: "top left", opacity: op, fontFamily: SANS,
      }}>
        <div style={{
          position: "absolute", left: 0, top: 0, fontSize: fTit, fontWeight: 800, letterSpacing: -1,
          color: "#fff", opacity: tit, whiteSpace: "nowrap",
          transform: `translateY(${(1 - tit) * -12}px)`,
          textShadow: "0 0 3px #000, 0 0 12px rgba(0,0,0,0.95), 0 8px 22px rgba(0,0,0,0.95)",
        }}>
          <span style={{ color }}>{titulo.split(" ")[0]}</span>
          {titulo.slice(titulo.split(" ")[0].length)}
        </div>

        <div style={{
          position: "absolute", left: 0, top: RAIL_Y + RAIL_H, width: BW * trilho, height: 8,
          background: `${color}33`, borderRadius: 4,
        }} />
        <div style={{
          position: "absolute", left: 0, top: RAIL_Y + RAIL_H + 2.5, width: BW * trilho, height: 3,
          background: color, borderRadius: 2, boxShadow: `0 0 10px ${color}`,
        }} />

        {Array.from({ length: nichosDensos }).map((_, i) => {
          const visivel = i < nichos ? 1 : dens;
          if (visivel <= 0.02) return null;
          const xi = i < nichos ? xLargo(i) + (xDenso(i) - xLargo(i)) * dens : xDenso(i);

          const wL = BW / nichos - 16;
          const wD = BW / nichosDensos - 8;
          const w = i < nichos ? wL + (wD - wL) * dens : wD;
          const errado = cravouErrado && i === erro;
          const aceso = (i === alvo && cravouCerto) || (dens < 0.2 && respira > 0 && i < nichos);
          const cor = errado ? colorErr : aceso ? color : "#9AA6B8";
          const h = errado ? RAIL_H : aceso ? RAIL_H * 0.92 : RAIL_H * 0.6;
          const alfa = errado ? piscaErro : aceso ? 1 : 0.72;
          const bump = aceso && respira > 0 && dens < 0.2 ? 1 + Math.sin(frame / 5 + i) * 0.06 * respira : 1;
          return (
            <div key={i} style={{
              position: "absolute", left: xi - w / 2, top: RAIL_Y + (RAIL_H - h), width: w, height: h,
              border: `2px solid ${cor}`, borderRadius: 4,
              background: aceso || errado ? `${cor}22` : "rgba(154,166,184,0.12)",
              boxShadow: aceso || errado ? `0 0 14px ${cor}88` : "none",
              opacity: visivel * alfa, transform: `scaleY(${bump})`, transformOrigin: "bottom center",
            }} />
          );
        })}

        {[1, 2].map((g) => {
          const o = Math.min(0.30, velBraco / 70) / g;
          return o < 0.03 ? null : (
            <div key={`b${g}`} style={{
              position: "absolute", left: bracoX - g * velBraco * 0.42 - 1.5, top: RAIL_Y - 46,
              width: 3, height: RAIL_H + 56, background: "#fff", opacity: o * bracoOp,
            }} />
          );
        })}

        <div style={{
          position: "absolute", left: bracoX - 2, top: RAIL_Y - 46, width: 4,
          height: RAIL_H + 54, background: cravouErrado ? colorErr : "#fff",
          boxShadow: `0 0 14px ${cravouErrado ? colorErr : "#fff"}`, opacity: trilho * bracoOp,
        }} />
        <div style={{
          position: "absolute", left: bracoX - 13, top: RAIL_Y - 62, width: 0, height: 0,
          borderLeft: "13px solid transparent", borderRight: "13px solid transparent",
          borderTop: `20px solid ${cravouErrado ? colorErr : "#fff"}`, opacity: trilho * bracoOp,
        }} />

        <div style={{
          position: "absolute", left: 0, top: RAIL_Y + RAIL_H + 34, fontSize: fVer, fontWeight: 800,
          letterSpacing: -0.5, color: "#EDEFF5", opacity: ver, whiteSpace: "nowrap",
          transform: `translateY(${(1 - ver) * 10}px)`,
          textShadow: "0 0 3px #000, 0 0 12px rgba(0,0,0,0.95), 0 8px 22px rgba(0,0,0,0.95)",
        }}>
          {partes[0]}
          <span style={{ color: colorErr }}>{partes[1]}</span>
          {partes[2]}
        </div>

        <div style={{ position: "absolute", left: xDenso(alvoDenso), top: RAIL_Y + RAIL_H / 2 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[color, "#fff"]} count={10} spread={110} />
        </div>
      </div>
      <Flash opacity={flash * 0.6} color={color}
        at={`${cx}% ${((padTop + (RAIL_Y + RAIL_H / 2) * escala) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const seletorErraDefaults: Props = {
  titulo: "7 de 20 ligadas",
  veredito: "ligar as 20 faz ele ERRAR a escolha",
  vereditoHit: "ERRAR",
  nichos: 7,
  nichosDensos: 20,
  alvo: 3,
  alvoDenso: 9,
  erro: 13,
  durF: 108,
  impactFrame: 12,
  color: KIN.gold,
  colorErr: KIN.red,
  transparent: true,
  anchor: "top",
  padLeft: 340,
  padTop: 190,
  escala: 1,
  scrim: 0.86,
};
