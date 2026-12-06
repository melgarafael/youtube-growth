import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, clamp, SNAP, OUT, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

export const oReguladorDeVazaoSchema = z.object({
  durF: z.number().default(342),
  impactFrame: z.number().default(237),
  transparent: z.boolean().default(true),
  fadeInF: z.number().default(8),
  fadeOutF: z.number().default(9),

  zonaX: z.number().default(1600),
  zonaY: z.number().default(16),
  zonaW: z.number().default(318),
  zonaH: z.number().default(436),

  linhaX: z.number().default(74),
  noY: z.number().default(50),
  noTam: z.number().default(48),
  linhaTopo: z.number().default(80),
  linhaFim: z.number().default(360),
  destinoY: z.number().default(388),
  destinoTam: z.number().default(44),

  comportaW: z.number().default(100),
  comportaEsp: z.number().default(14),
  comportaGlifo: z.number().default(34),
  f1: z.number().default(12),
  comporta1Y: z.number().default(142),
  comporta2Y: z.number().default(222),
  comporta3Y: z.number().default(302),
  f2: z.number().default(36),
  f3: z.number().default(81),

  mostradorX: z.number().default(214),
  mostradorY: z.number().default(326),
  mostradorR: z.number().default(58),
  manoplaR: z.number().default(78),
  manoplaEsp: z.number().default(16),
  limiar: z.number().default(0.72),
  fArcoIni: z.number().default(123),
  fArcoFim: z.number().default(167),
  fLimites: z.number().default(204),
  fSeis: z.number().default(274),
  fDetentes: z.number().default(295),
  fVida: z.number().default(310),

  subidaPx: z.number().default(30),
  pontoW: z.number().default(56),
  pontoH: z.number().default(22),
  viagemF: z.number().default(60),

  corNo: z.string().default(KIN.cyan),
  corPonto: z.string().default(KIN.cyan),
  corComporta: z.string().default(KIN.gold),
  corRisco: z.string().default(KIN.red),
  corSeguro: z.string().default(KIN.green),
  corManopla: z.string().default(KIN.gold),
  corPonteiroNeutro: z.string().default("#E8EDF4"),

  haloOp: z.number().default(0.72),
  haloDilate: z.number().default(4),
  haloBlur: z.number().default(6),
  shakePx: z.number().default(6),
});

export type OReguladorDeVazaoProps = z.infer<typeof oReguladorDeVazaoSchema>;

export const oReguladorDeVazaoDefaults: OReguladorDeVazaoProps =
  oReguladorDeVazaoSchema.parse({});

export const MotionOReguladorDeVazao: React.FC<Partial<OReguladorDeVazaoProps>> = (raw) => {
  const p = { ...oReguladorDeVazaoDefaults, ...raw };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <Cena p={p} frame={frame} fps={fps} />;
};

const Cena: React.FC<{ p: OReguladorDeVazaoProps; frame: number; fps: number }> = ({
  p,
  frame,
  fps,
}) => {
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: p.shakePx,
    pulse: 0.14,
  });

  const fIn = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const fOutLin = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], clamp);
  const fade = fIn * Math.pow(fOutLin, 2.2);

  const pLinha = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const yT = p.linhaTopo;
  const yF = p.linhaFim;

  const tC = [
    interpolate(frame, [p.f1 - 8, p.f1], [0, 1], { ...clamp, easing: SNAP }),
    interpolate(frame, [p.f2 - 8, p.f2], [0, 1], { ...clamp, easing: SNAP }),
    interpolate(frame, [p.f3 - 8, p.f3], [0, 1], { ...clamp, easing: SNAP }),
  ];

  const tSobe = interpolate(frame, [p.fLimites, p.fLimites + 12], [0, 1], { ...clamp, easing: SUCK });
  const tVolta = interpolate(frame, [p.impactFrame, p.impactFrame + 12], [0, 1], {
    ...clamp,
    easing: SNAP,
  });
  const subida = tSobe * (1 - tVolta);
  const comportaY = [p.comporta1Y, p.comporta2Y, p.comporta3Y];

  const FASES: [number, number][] = useMemo(
    () => [
      [0, 7],
      [p.f1, 12],
      [p.f2, 18],
      [p.f3, 26],
      [p.fLimites + 2, 4],
      [p.impactFrame + 1, 22],
      [p.fSeis, 10],
      [p.fDetentes, 14],
      [p.fDetentes + 3, 18],
      [p.fDetentes + 6, 22],
    ],
    [p.f1, p.f2, p.f3, p.fLimites, p.impactFrame, p.fSeis, p.fDetentes],
  );
  const emissoes = useMemo(() => {
    const out: number[] = [];
    let t = -p.viagemF * 0.5;
    let guard = 0;
    while (t < p.durF && guard++ < 400) {
      out.push(t);
      let iv = FASES[0][1];
      for (const [f0, v] of FASES) if (t >= f0) iv = v;
      t += iv;
    }
    return out;
  }, [FASES, p.durF, p.viagemF]);

  const pontos = emissoes
    .map((t0) => {
      const u = (frame - t0) / p.viagemF;
      if (u <= 0 || u >= 1.02) return null;
      const entrada = interpolate(frame - t0, [0, 5], [0.5, 1], { ...clamp, easing: OUT });
      const suc = interpolate(u, [0.86, 1], [0, 1], { ...clamp, easing: SUCK });
      return {
        t0,
        y: yT + (yF - yT) * u,
        s: entrada * (1 - suc * 0.88),
        op: 1 - suc,
        blur: 0.25 + 0.5 * u,
      };
    })
    .filter(Boolean) as { t0: number; y: number; s: number; op: number; blur: number }[];

  const satura =
    interpolate(frame, [p.fLimites + 2, p.fLimites + 10], [0, 1], clamp) *
    (1 - interpolate(frame, [p.impactFrame, p.impactFrame + 8], [0, 1], clamp));

  const marcas = interpolate(frame, [p.fSeis, p.fSeis + 8], [0, 1], clamp);

  const pArco = interpolate(frame, [p.fArcoIni, p.fArcoIni + 14], [0, 1], { ...clamp, easing: OUT });

  const v = interpolate(
    frame,
    [
      p.fArcoIni,
      p.fArcoIni + 18,
      p.fArcoIni + 26,
      p.fArcoIni + 34,
      p.fArcoIni + 42,
      p.fArcoFim,
      p.fLimites,
      p.fLimites + 12,
      p.impactFrame - 1,
      p.impactFrame + 13,
      p.fDetentes,
      p.fDetentes + 3,
      p.fDetentes + 6,
      p.fDetentes + 9,
    ],
    [0, 0.7, 0.53, 0.7, 0.55, 0.62, 0.62, 0.95, 0.95, 0.3, 0.3, 0.27, 0.24, 0.21],
    { ...clamp, easing: OUT },
  );
  const noVermelho = v > p.limiar;
  const piscaRisco = noVermelho ? 0.5 + 0.5 * Math.sin((frame * 4 * Math.PI * 2) / 30) : 0;
  const respiraVerde =
    frame >= p.fVida ? 0.5 + 0.5 * Math.sin((frame * 0.9 * Math.PI * 2) / 30) : 0;
  const corPonteiro = noVermelho
    ? p.corRisco
    : frame > p.impactFrame
      ? p.corSeguro
      : p.corPonteiroNeutro;

  const pt = (t: number, r: number) => {
    const a = Math.PI + t * Math.PI;
    return { x: p.mostradorX + Math.cos(a) * r, y: p.mostradorY + Math.sin(a) * r };
  };
  const arcoD = (t0: number, t1: number, r: number) => {
    const A = pt(t0, r);
    const B = pt(t1, r);
    return `M ${A.x.toFixed(2)} ${A.y.toFixed(2)} A ${r} ${r} 0 0 1 ${B.x.toFixed(2)} ${B.y.toFixed(2)}`;
  };
  const ponta = pt(Math.min(v, 1), p.mostradorR * 0.84);

  const tMan = interpolate(frame, [p.impactFrame - 8, p.impactFrame], [0, 1], {
    ...clamp,
    easing: SNAP,
  });
  const manEscala = interpolate(tMan, [0, 1], [1.08, 1], clamp);
  const rotVolta = interpolate(frame, [p.impactFrame, p.impactFrame + 14], [0, -30], {
    ...clamp,
    easing: OUT,
  });
  const rotDet = [0, 3, 6].reduce(
    (acc, k) =>
      acc + interpolate(frame, [p.fDetentes + k, p.fDetentes + k + 3], [0, -7], clamp),
    0,
  );
  const brilhoMan = frame >= p.fVida ? respiraVerde : 0;

  const dark = "#0B0D12";
  const hid = "reg-halo";
  const glowId = "reg-glow";

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <defs>
          <filter id={hid} x="-40%" y="-40%" width="180%" height="180%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={p.haloDilate} result="d" />
            <feGaussianBlur in="d" stdDeviation={p.haloBlur} result="b" />
            <feComponentTransfer in="b" result="b2">
              <feFuncA type="linear" slope={p.haloOp} />
            </feComponentTransfer>
            <feFlood floodColor={dark} result="f" />
            <feComposite in="f" in2="b2" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={glowId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={4} result="g" />
            <feMerge>
              <feMergeNode in="g" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g
          opacity={fade}
          transform={`translate(${p.zonaX + shakeX} ${p.zonaY + shakeY})`}
          filter={`url(#${hid})`}
        >
          <line
            x1={p.linhaX}
            y1={yT}
            x2={p.linhaX}
            y2={yT + (yF - yT) * pLinha}
            stroke={p.corNo}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.9}
          />

          <g
            transform={`translate(${p.linhaX} ${p.noY}) scale(${1 + pulse * 0.4}) translate(${-p.linhaX} ${-p.noY})`}
          >
            <Glifo nome="nucleo" cor={p.corNo} tam={p.noTam} x={p.linhaX} y={p.noY} peso={2.2} />
          </g>

          {marcas > 0.01 &&
            pontos.map((d, i) => (
              <line
                key={`m${i}`}
                x1={p.linhaX - 17}
                y1={d.y + p.pontoH / 2 + 7}
                x2={p.linhaX + 17}
                y2={d.y + p.pontoH / 2 + 7}
                stroke={p.corComporta}
                strokeWidth={2.4}
                strokeLinecap="round"
                opacity={marcas * d.op * 0.6}
              />
            ))}

          {satura > 0.01 && (
            <rect
              x={p.linhaX - p.pontoW / 2}
              y={yT}
              width={p.pontoW}
              height={yF - yT}
              rx={p.pontoH / 2}
              fill={p.corPonto}
              fillOpacity={0.2 * satura}
              stroke={p.corPonto}
              strokeWidth={2.4}
              strokeOpacity={0.42 * satura}
            />
          )}

          {pontos.map((d, i) => (
            <Ponto
              key={`p${i}`}
              x={p.linhaX}
              y={d.y}
              w={p.pontoW}
              h={p.pontoH}
              cor={p.corPonto}
              s={d.s}
              op={d.op * (1 - satura * 0.15)}
              blur={d.blur}
            />
          ))}

          <Glifo
            nome="whatsapp"
            cor={frame > 26 ? p.corSeguro : "#8E99A6"}
            tam={p.destinoTam}
            x={p.linhaX}
            y={p.destinoY}
            peso={2.1}
          />

          {[0, 1, 2].map((i) => (
            <Comporta
              key={`c${i}`}
              x={p.linhaX}
              y={comportaY[i] - p.subidaPx * subida}
              largura={p.comportaW}
              espessura={p.comportaEsp}
              cor={p.corComporta}
              t={tC[i]}
              glifo={(["relogio", "calendario", "ampulheta"] as const)[i]}
              glifoTam={p.comportaGlifo}
              blur={subida}
              some={subida}
            />
          ))}

          <g opacity={pArco}>
            <line
              x1={p.linhaX}
              y1={p.mostradorY}
              x2={p.mostradorX - p.manoplaR}
              y2={p.mostradorY}
              stroke={p.corNo}
              strokeWidth={2.6}
              strokeLinecap="round"
              opacity={0.8}
            />
            {Array.from({ length: 11 }, (_, k) => {
              const t = k / 10;
              const A = pt(t, p.mostradorR - 13);
              const B = pt(t, p.mostradorR - 4);
              return (
                <line key={`t${k}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y}
                      stroke={t >= p.limiar ? p.corRisco : "#AEB8C6"} strokeWidth={2.6}
                      strokeLinecap="round" opacity={0.85} />
              );
            })}
            <path
              d={arcoD(0, 1, p.mostradorR)}
              fill="none"
              stroke={frame > p.impactFrame ? p.corSeguro : "#AEB8C6"}
              strokeWidth={6}
              strokeLinecap="round"
              opacity={frame > p.impactFrame ? 0.55 + 0.35 * respiraVerde : 0.85}
            />
            <path
              d={arcoD(p.limiar, 1, p.mostradorR)}
              fill="none"
              stroke={p.corRisco}
              strokeWidth={6 + 7 * piscaRisco}
              strokeLinecap="round"
              opacity={0.65 + 0.35 * piscaRisco}
            />
            <line
              x1={pt(p.limiar, p.mostradorR - 15).x}
              y1={pt(p.limiar, p.mostradorR - 15).y}
              x2={pt(p.limiar, p.mostradorR + 14).x}
              y2={pt(p.limiar, p.mostradorR + 14).y}
              stroke={p.corRisco}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
            <line
              x1={p.mostradorX}
              y1={p.mostradorY}
              x2={ponta.x}
              y2={ponta.y}
              stroke={corPonteiro}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <circle cx={p.mostradorX} cy={p.mostradorY} r={9} fill={corPonteiro} />
          </g>

          {tMan > 0.01 && (
            <g
              opacity={interpolate(tMan, [0, 0.3], [0, 1], clamp)}
              transform={
                `translate(${p.mostradorX} ${p.mostradorY}) ` +
                `rotate(${rotVolta + rotDet}) scale(${manEscala * (1 + pulse * 0.12)}) ` +
                `translate(${-p.mostradorX} ${-p.mostradorY})`
              }
            >
              <circle
                cx={p.mostradorX}
                cy={p.mostradorY}
                r={p.manoplaR - p.manoplaEsp / 2}
                fill="none"
                stroke={p.corManopla}
                strokeWidth={p.manoplaEsp}
                strokeOpacity={0.34 + 0.16 * brilhoMan}
              />
              <circle
                cx={p.mostradorX}
                cy={p.mostradorY}
                r={p.manoplaR}
                fill="none"
                stroke={p.corManopla}
                strokeWidth={2.8}
              />
              <circle
                cx={p.mostradorX}
                cy={p.mostradorY}
                r={p.manoplaR - p.manoplaEsp}
                fill="none"
                stroke={p.corManopla}
                strokeWidth={2.8}
              />
              {Array.from({ length: 18 }, (_, k) => {
                const a = (k / 18) * Math.PI * 2;
                const r0 = p.manoplaR - p.manoplaEsp + 1;
                const r1 = p.manoplaR - 1;
                return (
                  <line
                    key={`e${k}`}
                    x1={p.mostradorX + Math.cos(a) * r0}
                    y1={p.mostradorY + Math.sin(a) * r0}
                    x2={p.mostradorX + Math.cos(a) * r1}
                    y2={p.mostradorY + Math.sin(a) * r1}
                    stroke={p.corManopla}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                    opacity={0.85}
                  />
                );
              })}
            </g>
          )}
        </g>
      </svg>

      {flash > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: p.zonaX,
            top: p.zonaY,
            width: p.zonaW,
            height: p.zonaH,
            overflow: "hidden",
            pointerEvents: "none",
            opacity: fade,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(46% 34% at ${((p.mostradorX / p.zonaW) * 100).toFixed(1)}% ${((p.mostradorY / p.zonaH) * 100).toFixed(1)}%, rgba(255,255,255,0.92), transparent 70%)`,
              opacity: flash,
              mixBlendMode: "screen",
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

const Ponto: React.FC<{
  x: number; y: number; w: number; h: number; cor: string; s: number; op: number; blur: number;
}> = ({ x, y, w, h, cor, s, op, blur }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    {blur > 0.02 &&
      [3, 2, 1].map((k) => (
        <rect
          key={k}
          x={-w / 2}
          y={-h / 2 - (blur * 22 * k) / 3}
          width={w}
          height={h}
          rx={h / 2.6}
          fill={cor}
          fillOpacity={0.1 * blur}
        />
      ))}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.6} fill={cor} fillOpacity={0.42}
          stroke={cor} strokeWidth={2.4} />
    <path d={`M ${-w / 2 + 10} ${h / 2} L ${-w / 2 + 6} ${h / 2 + 9} L ${-w / 2 + 22} ${h / 2} Z`}
          fill={cor} fillOpacity={0.42} stroke={cor} strokeWidth={2.2} strokeLinejoin="round" />
  </g>
);

const Comporta: React.FC<{
  x: number; y: number; largura: number; espessura: number; cor: string; t: number;
  glifo: "relogio" | "calendario" | "ampulheta"; glifoTam: number; blur: number; some: number;
}> = ({ x, y, largura, espessura, cor, t, glifo, glifoTam, blur, some }) => {
  if (t <= 0.004) return null;
  const dy = interpolate(t, [0, 1], [-78, 0], { ...clamp, easing: SNAP });

  const op = interpolate(t, [0, 0.25], [0, 1], clamp) * (1 - 0.9 * some);
  const meia = largura / 2;
  const gy = -espessura / 2 - 20 - glifoTam / 2;
  return (
    <g opacity={op} transform={`translate(${x} ${y + dy})`}>
      {blur > 0.02 &&
        [3, 2, 1].map((k) => (
          <rect key={k} x={-meia} y={-espessura / 2 + (blur * 30 * k) / 3} width={largura}
                height={espessura} rx={espessura / 2} fill={cor} fillOpacity={0.1 * blur} />
        ))}
      <rect x={-meia} y={-espessura / 2} width={largura} height={espessura} rx={espessura / 2}
            fill={cor} fillOpacity={0.34} stroke={cor} strokeWidth={2.8} />
      <path
        d={`M ${-meia} ${-espessura / 2 - 22} V ${espessura / 2 + 9} M ${meia} ${-espessura / 2 - 22} V ${espessura / 2 + 9}`}
        fill="none" stroke={cor} strokeWidth={2.8} strokeLinecap="round" opacity={0.8}
      />
      <path d={`M 0 ${-espessura / 2 - 2} V ${-espessura / 2 - 20}`} stroke={cor} strokeWidth={2.6}
            strokeLinecap="round" opacity={0.85} />
      <GlifoComporta nome={glifo} cor={cor} tam={glifoTam} x={0} y={gy} />
    </g>
  );
};

const GlifoComporta: React.FC<{
  nome: "relogio" | "calendario" | "ampulheta"; cor: string; tam: number; x: number; y: number;
}> = ({ nome, cor, tam, x, y }) => {
  const r = tam / 2;
  const w = 2.9;
  const com = { stroke: cor, strokeWidth: w, fill: "none", strokeLinecap: "round" as const,
                strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${x} ${y})`}>
      {nome === "relogio" && (
        <>
          <circle cx={0} cy={0} r={r - w} {...com} fill={cor} fillOpacity={0.16} />
          <path d={`M 0 ${-r * 0.52} V 0 H ${r * 0.42}`} {...com} />
        </>
      )}
      {nome === "calendario" && (
        <>
          <rect x={-r + w} y={-r + w * 1.4} width={(r - w) * 2} height={(r - w * 1.4) * 2 - w}
                rx={4} {...com} fill={cor} fillOpacity={0.16} />
          <path d={`M ${-r + w} ${-r * 0.3} H ${r - w}`} {...com} />
          <path d={`M ${-r * 0.45} ${-r} V ${-r + w * 2.2} M ${r * 0.45} ${-r} V ${-r + w * 2.2}`} {...com} />
          <path d={`M ${-r * 0.42} ${r * 0.28} h 0.1 M 0 ${r * 0.28} h 0.1 M ${r * 0.42} ${r * 0.28} h 0.1`}
                {...com} strokeWidth={w * 1.5} />
        </>
      )}
      {nome === "ampulheta" && (
        <>
          <path d={`M ${-r * 0.62} ${-r * 0.84} H ${r * 0.62} L 0 0 L ${r * 0.62} ${r * 0.84} H ${-r * 0.62} L 0 0 Z`}
                {...com} fill={cor} fillOpacity={0.16} />
          <path d={`M ${-r * 0.8} ${-r * 0.84} H ${r * 0.8} M ${-r * 0.8} ${r * 0.84} H ${r * 0.8}`} {...com} />
        </>
      )}
    </g>
  );
};
