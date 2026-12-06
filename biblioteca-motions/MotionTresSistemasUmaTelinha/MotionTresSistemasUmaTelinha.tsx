import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { LAJE } from "./lajeVps";
import { TELINHA, Teclado } from "./telinhaDosHackers";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const tresSistemasUmaTelinhaSchema = z.object({
  durF: z.number().default(381),

  transparent: z.boolean().default(true),

  fadeInF: z.number().default(0),

  fadeOutF: z.number().default(6),

  zonaX: z.number().default(1540),
  zonaY: z.number().default(0),
  zonaW: z.number().default(380),
  zonaH: z.number().default(460),

  impactFrame: z.number().default(12),

  fNicho: z.number().default(0),
  staggerNicho: z.number().default(3),
  durNicho: z.number().default(6),
   fWin1: z.number().default(12),
   fWin2: z.number().default(67),
   fLamina1: z.number().default(88),
   fLamina1Meio: z.number().default(100),
   fLamina1Fim: z.number().default(129),
   fMac: z.number().default(228),
   fCmd: z.number().default(239),
   fEspaco: z.number().default(248),
   fLamina2: z.number().default(277),
  fLamina2Fim: z.number().default(292),
   fPulsoDuplo: z.number().default(310),
   fLinux: z.number().default(328),
   fCtrl: z.number().default(337),
   fAlt: z.number().default(347),
   fT: z.number().default(355),
   fDeslize: z.number().default(353),
   fFusao: z.number().default(361),

  row1Y: z.number().default(58),
  row2Y: z.number().default(182),
  row3Y: z.number().default(300),
   kbCx: z.number().default(125),
  tamWin: z.number().default(72),
  tamMac: z.number().default(62),

  tamLinux: z.number().default(90),

  telW: z.number().default(114),
  telH: z.number().default(66),
  telCx: z.number().default(302),

  fusaoW: z.number().default(148),
  fusaoH: z.number().default(86),
  fusaoCx: z.number().default(274),
  fusaoCy: z.number().default(400),

  rotuloX: z.number().default(12),
  rotuloGap: z.number().default(40),

  rotulos: z.array(z.string()).default(["Windows", "Mac", "Linux"]),
  teclasLinux: z.array(z.string()).default(["Ctrl", "Alt", "T"]),

  corpoRotulo: z.number().default(34),
  corpoTecla: z.number().default(28),

  profTecla: z.number().default(10),
   quedaTecla: z.number().default(50),
  staggerQuedaLinux: z.number().default(4),
   recuoLamina: z.number().default(9),

  hzCursor: z.number().default(1.2),

  entradaDy: z.number().default(18),

  nichoOp: z.number().default(0.45),
  nichoSw: z.number().default(3.5),

  fantasmaOp: z.number().default(0.3),
  fantasmaBlur: z.number().default(5),

  nCacos: z.number().default(5),

  espalhaCaco: z.number().default(95),

  corPeca: z.string().default(KIN.bg),
  corAresta: z.string().default(KIN.gold),
  corGlifo: z.string().default(KIN.paper),
  corRotulo: z.string().default(KIN.bg),
  corPico: z.string().default("#FFFFFF"),
});

export type TresSistemasUmaTelinhaProps = z.infer<typeof tresSistemasUmaTelinhaSchema>;
export const tresSistemasUmaTelinhaDefaults: TresSistemasUmaTelinhaProps =
  tresSistemasUmaTelinhaSchema.parse({});

const quadTelinha = (cx: number, cy: number, w: number, h: number) => {
  const skew = w * LAJE.skew;
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  return `M${x0 + skew} ${y0} L${x0 + w + skew} ${y0} L${x0 + w} ${y0 + h} L${x0} ${y0 + h} Z`;
};

export const MotionTresSistemasUmaTelinha: React.FC<TresSistemasUmaTelinhaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const last = p.durF - 1;
  const uid = "tsut";

  const fadeIn = p.fadeInF > 0 ? interpolate(frame, [0, p.fadeInF], [0, 1], clamp) : 1;
  const fadeOut =
    p.fadeOutF > 0
      ? interpolate(frame, [last - p.fadeOutF, last], [1, 0], {
          ...clamp,
          easing: Easing.in(Easing.cubic),
        })
      : 1;
  const fade = p.transparent ? fadeIn * fadeOut : 1;

  const impAncora = useImpact(frame, fps, p.impactFrame, { shake: 2, pulse: 0.1, flashDur: 6 });
  const impSeat = useImpact(frame, fps, p.fLamina1Fim, { shake: 2, pulse: 0.1, flashDur: 5 });
  const impFusao = useImpact(frame, fps, p.fFusao, { shake: 4, pulse: 0.12, flashDur: 5 });
  const shakeX = impAncora.shakeX + impSeat.shakeX + impFusao.shakeX;
  const shakeY = impAncora.shakeY + impSeat.shakeY + impFusao.shakeY;

  const contorno = (at: number, dur = 5) =>
    interpolate(frame, [at - 1, at, at + dur], [0, 1, 0], clamp);

  const nasce = (at: number, dur = 6) =>
    interpolate(frame, [at - dur, at], [0, 1], { ...clamp, easing: OUT });

  const afunda = (at: number) =>
    interpolate(frame, [at - 3, at], [0, p.profTecla], { ...clamp, easing: OUT }) -
    interpolate(frame, [at, at + 7], [0, p.profTecla * 0.6], { ...clamp, easing: SNAP });

  const queda = (at: number) =>
    interpolate(frame, [at - 8, at], [-p.quedaTecla, 0], { ...clamp, easing: SNAP });

  const recuo = (at: number) =>
    interpolate(
      spring({ frame: frame - at, fps, config: { damping: 9, mass: 0.5, stiffness: 240 } }),
      [0, 0.4, 1],
      [0, -p.recuoLamina, 0],
      { extrapolateLeft: "clamp" },
    );

  const bump = (at: number, dur: number) =>
    frame < at || frame > at + dur ? 0 : Math.sin(((frame - at) / dur) * Math.PI);

  const semi = Math.max(1, Math.round(fps / (2 * p.hzCursor)));
  const cursorOp = Math.floor(frame / semi) % 2 === 0 ? 1 : 0.35;

  const rows = [p.row1Y, p.row2Y, p.row3Y];
  const tams = [p.tamWin, p.tamMac, p.tamLinux];
  const nasceTecla = [p.fWin1, p.fMac, p.fLinux];

  const macTotal = p.tamMac * (1 + 0.16 + 1.6);
  const linTecla = p.tamLinux * 0.72;
  const linGap = p.tamLinux * 0.2;
  const linLargura = 3 * linTecla + 2 * linGap;
  const bordaDir = [p.kbCx + p.tamWin / 2, p.kbCx + macTotal / 2, p.kbCx + linLargura / 2];

  const baseTecla = [
    p.row1Y + p.tamWin / 2,
    p.row2Y + p.tamMac / 2,
    p.row3Y + linTecla / 2,
  ];

  const soquetes = (i: number): React.ReactNode => {
    const cy = rows[i];
    const co = { fill: "none", stroke: p.corPeca, strokeWidth: p.nichoSw } as const;
    if (i === 0) {
      const t = p.tamWin;
      return <rect x={p.kbCx - t / 2} y={cy - t / 2} width={t} height={t} rx={t * 0.16} {...co} />;
    }
    if (i === 1) {
      const t = p.tamMac;
      const gap = t * 0.16;
      const barraW = t * 1.6;
      const barraH = t * 0.5;
      const capCx = p.kbCx - macTotal / 2 + t / 2;
      return (
        <>
          <rect x={capCx - t / 2} y={cy - t / 2} width={t} height={t} rx={t * 0.16} {...co} />
          <rect
            x={capCx + t / 2 + gap}
            y={cy - barraH / 2}
            width={barraW}
            height={barraH}
            rx={barraH * 0.22}
            {...co}
          />
        </>
      );
    }
    return (
      <>
        {[0, 1, 2].map((k) => (
          <rect
            key={k}
            x={p.kbCx - linLargura / 2 + k * (linTecla + linGap)}
            y={cy - linTecla / 2}
            width={linTecla}
            height={linTecla}
            rx={linTecla * 0.16}
            {...co}
          />
        ))}
      </>
    );
  };

  const percurso = (i: number) => {
    const nasceF = [p.fLamina1, p.fLamina2, p.fT][i];
    const meioF = [p.fLamina1Meio, p.fLamina2, p.fT][i];
    const fimF = [p.fLamina1Fim, p.fLamina2Fim, p.fFusao][i];
    if (frame < nasceF) return null;
    const de = { x: bordaDir[i] + 26, y: rows[i] };
    const ate = { x: p.telCx, y: rows[i] };

    const alvo = i === 2 ? { x: p.fusaoCx, y: p.fusaoCy } : ate;

    const t =
      i === 0
        ? Math.max(
            interpolate(frame, [nasceF, meioF], [0, 0.6], { ...clamp, easing: SUCK }),
            interpolate(frame, [fimF - 10, fimF], [0.6, 1], { ...clamp, easing: OUT }),
          )
        : interpolate(frame, [nasceF, fimF], [0, 1], { ...clamp, easing: SUCK });
    const dx = i === 0 && frame >= p.fLamina1Fim ? recuo(p.fLamina1Fim) : 0;
    let x = de.x + (alvo.x - de.x) * t + dx;
    let y = de.y + (alvo.y - de.y) * t;
    let esc = 0.25 + 0.75 * t;

    if (i < 2 && frame >= p.fDeslize) {
      const s = interpolate(frame, [p.fDeslize, p.fFusao], [0, 1], { ...clamp, easing: SUCK });
      x = ate.x + (p.fusaoCx - ate.x) * s;
      y = ate.y + (p.fusaoCy - ate.y) * s;
      esc = 1 + (p.fusaoW / p.telW - 1) * s;
      return { x, y, esc, viaja: s > 0.02 && s < 0.995, s, de: ate };
    }
    if (i === 2) esc = 0.25 + (p.fusaoW / p.telW - 0.25) * t;
    return { x, y, esc, viaja: false, s: 0, de };
  };

  const Lamina: React.FC<{ i: number }> = ({ i }) => {
    const q = percurso(i);
    if (!q) return null;
    const w = p.telW * q.esc;
    const h = p.telH * q.esc;

    const pulso = i < 2 ? bump(p.fPulsoDuplo - 4, 8) : 0;
    return (
      <g>
        {q.viaja && i < 2 && (
          <g opacity={p.fantasmaOp} style={{ filter: `blur(${p.fantasmaBlur}px)` }}>
            <TELINHA
              x={q.de.x + (q.x - q.de.x) * 0.55}
              y={q.de.y + (q.y - q.de.y) * 0.55}
              w={w}
              h={h}
              cursor={0}
            />
          </g>
        )}
        <TELINHA x={q.x} y={q.y} w={w} h={h} cursor={cursorOp} pulsoBorda={pulso} />
        {i === 0 && contorno(p.fLamina1Fim) > 0.01 && (
          <path
            d={quadTelinha(q.x, q.y, w, h)}
            fill="none"
            stroke={p.corPico}
            strokeWidth={2.5}
            strokeLinejoin="round"
            opacity={contorno(p.fLamina1Fim)}
          />
        )}
      </g>
    );
  };

  const fundido = frame >= p.fFusao;

  const popFusao = 1 + 0.12 * bump(p.fFusao - 4, 9);
  const fusW = p.fusaoW * popFusao;
  const fusH = p.fusaoH * popFusao;

  const cacos = Array.from({ length: p.nCacos }, (_, i) => {
    const a = (i / p.nCacos) * Math.PI * 2 + 0.5;
    const s = spring({
      frame: frame - p.fFusao - (i % 3),
      fps,
      config: { damping: 14, mass: 0.4, stiffness: 140 },
    });
    return {
      x: p.fusaoCx + Math.cos(a) * s * p.espalhaCaco,
      y: p.fusaoCy + Math.sin(a) * s * p.espalhaCaco * 0.55,
      op: interpolate(s, [0, 0.2, 1], [0, 0.9, 0], clamp),
      r: 5 - 2 * s,
    };
  });

  const vidaNicho = (i: number) =>
    interpolate(frame, [p.fNicho + i * p.staggerNicho, p.fNicho + i * p.staggerNicho + p.durNicho], [0, 1], {
      ...clamp,
      easing: SUCK,
    }) * interpolate(frame, [p.fDeslize, p.fFusao], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <clipPath id={`${uid}-clip`} clipPathUnits="userSpaceOnUse">
            <rect x={0} y={0} width={p.zonaW || 1920} height={p.zonaH || 1080} />
          </clipPath>
        </defs>
        <g opacity={fade} transform={`translate(${p.zonaX} ${p.zonaY})`}>
          <g clipPath={p.zonaW > 0 ? `url(#${uid}-clip)` : undefined}>
           <g transform={`translate(${shakeX} ${shakeY})`}>
            {[0, 1, 2].map((i) => {
              const v = vidaNicho(i);
              if (v <= 0.01) return null;
              return (
                <g
                  key={`n${i}`}
                  opacity={p.nichoOp * v}
                  transform={`translate(0 ${(1 - v) * -p.entradaDy})`}
                >
                  {soquetes(i)}
                  <path
                    d={quadTelinha(p.telCx, rows[i], p.telW, p.telH)}
                    fill="none"
                    stroke={p.corPeca}
                    strokeWidth={p.nichoSw}
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}

            {[0, 1, 2].map((i) => {
              const nv = nasce(nasceTecla[i]);
              if (nv <= 0.005) return null;
              const press =
                i === 0
                  ? [Math.max(afunda(p.fWin1), afunda(p.fWin2)) + queda(p.fWin1)]
                  : i === 1
                    ? [afunda(p.fCmd) + queda(p.fMac), afunda(p.fEspaco) + queda(p.fMac + 3)]
                    : [p.fCtrl, p.fAlt, p.fT].map(

                        (b, k) => afunda(b) + queda(p.fLinux + k * p.staggerQuedaLinux),
                      );
              return (
                <Teclado
                  key={`k${i}`}
                  cx={p.kbCx}
                  cy={rows[i]}
                  tipo={(["windows", "mac", "linux"] as const)[i]}
                  tam={tams[i]}
                  p={nv}
                  press={press}
                  legendas={i === 2 ? p.teclasLinux : []}
                  corpoLegenda={p.corpoTecla}
                  cor={p.corPeca}
                  aresta={p.corAresta}
                  corGlifo={p.corGlifo}
                />
              );
            })}

            {[0, 1, 2].map((i) => {
              const t = p.rotulos[i];
              if (!t) return null;
              const nv = nasce(nasceTecla[i], 7);
              if (nv <= 0.005) return null;
              return (
                <text
                  key={`r${i}`}
                  x={p.rotuloX}
                  y={baseTecla[i] + p.rotuloGap + (1 - nv) * 10}
                  textAnchor="start"
                  fontFamily={SANS}
                  fontWeight={800}
                  fontSize={p.corpoRotulo}
                  fill={p.corRotulo}
                  opacity={nv}
                  letterSpacing={-0.5}
                >
                  {t}
                </text>
              );
            })}

            {!fundido && [0, 1, 2].map((i) => <Lamina key={`l${i}`} i={i} />)}

            {fundido && (
              <g>
                <TELINHA
                  x={p.fusaoCx}
                  y={p.fusaoCy}
                  w={fusW}
                  h={fusH}
                  cursor={cursorOp}
                  pulsoBorda={bump(p.fFusao, 9)}
                />
                {contorno(p.fFusao, 7) > 0.01 && (
                  <path
                    d={quadTelinha(p.fusaoCx, p.fusaoCy, fusW, fusH)}
                    fill="none"
                    stroke={p.corPico}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    opacity={contorno(p.fFusao, 7)}
                  />
                )}
                {cacos.map((c, i) =>
                  c.op <= 0.01 ? null : (
                    <rect
                      key={`c${i}`}
                      x={c.x - c.r}
                      y={c.y - c.r * 0.6}
                      width={c.r * 2}
                      height={c.r * 1.2}
                      rx={1}

                      fill={p.corAresta}
                      opacity={c.op}
                    />
                  ),
                )}
              </g>
            )}
           </g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
