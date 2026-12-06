import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  Bloco, BLOCO, BlocoDefs, Cunho, Dente, EstadoPauta, Fita, PAUTA, pautaXY, VAO,
} from "./blocoDeNotas";
import type { EstadoVao } from "./fichasSupabase";
import { Glifo } from "./glifosV2";

export const oVaoDaSenhaFechaSchema = z.object({
  durF: z.number().default(96),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeOutF: z.number().default(7),

  zonaX: z.number().default(280),
  zonaY: z.number().default(460),
  zonaW: z.number().default(410),
  zonaH: z.number().default(540),

  poseX: z.number().default(340),
  poseY: z.number().default(600),
  poseEsc: z.number().default(0.95),

  fitaX0: z.number().default(300),
  fitaY: z.number().default(540),
  fitaW: z.number().default(340),
  fitaH: z.number().default(34),
  fitaCelulas: z.number().default(6),
  vaoFx: z.number().default(0.62),
  vaoW: z.number().default(VAO.w),

  folgaPosticoPx: z.number().default(4),

  fBloco: z.number().default(7),
  fFita: z.number().default(3),

  fFitaLanda: z.number().default(9),
  fPiscaHz: z.number().default(2),
  fTrava: z.number().default(22),
  fArranca: z.number().default(54),
  fArrancaDur: z.number().default(11),
  fDescida: z.number().default(66),
  fEncaixe: z.number().default(77),
  fAcendeDur: z.number().default(6),
  fEncolhe: z.number().default(83),
  fEncolheDur: z.number().default(5),
  fTranca: z.number().default(88),
  fSai: z.number().default(89),

  opFitaMorta: z.number().default(0.5),

  corBloco: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corVerde: z.string().default(KIN.green),
  corPostico: z.string().default(KIN.red),

  corVazada: z.string().default(KIN.cyan),
  corLacre: z.string().default(KIN.red),
});

export type OVaoDaSenhaFechaProps = z.infer<typeof oVaoDaSenhaFechaSchema>;
export const oVaoDaSenhaFechaDefaults: OVaoDaSenhaFechaProps = oVaoDaSenhaFechaSchema.parse({});

const ChaveRecarimbada: React.FC<{
  tipo: "chaveVazada" | "chaveLacrada"; tam: number; cor: string; corLacre: string; glow?: string;
}> = ({ tipo, tam, cor, corLacre, glow }) =>
  tipo === "chaveVazada" ? (
    <g>
      <Glifo nome="chave" cor={KIN.bg} tam={tam * 1.05} peso={4.6} />
      <Glifo nome="chave" cor={cor} tam={tam * 1.05} peso={1.4} opacidade={0.78} filtro={glow} />
    </g>
  ) : (
    <g transform={`translate(${tam * 0.42} ${-tam * 0.34})`}>
      <Glifo nome="lacre" cor={KIN.bg} tam={tam * 0.46} peso={5.6} />
      <Glifo nome="lacre" cor={corLacre} tam={tam * 0.46} peso={2.4} filtro={glow} />
    </g>
  );

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

export const MotionOVaoDaSenhaFecha: React.FC<OVaoDaSenhaFechaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "url(#ovs-glow)";

  const fade = Math.min(
    interpolate(frame, [0, 3], [0, 1], { ...clamp, easing: OUT }),
    interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp),
  );
  if (fade <= 0.004) return null;

  const esc = p.poseEsc;
  const pose = { x: p.poseX, y: p.poseY, esc };
  const cxB = p.poseX + (BLOCO.w * esc) / 2;
  const cyB = p.poseY + (BLOCO.h * esc) / 2;

  const vx = p.fitaX0 + p.fitaW * p.vaoFx;
  const cxF = p.fitaX0 + p.fitaW / 2;
  const vaoTopo = p.fitaY - p.fitaH * 0.42;
  const vaoAlt = p.fitaH * 0.84;

  const hDente = VAO.h * (p.vaoW / VAO.w);
  const denteSx = 6 / 5;
  const denteSy = vaoAlt / (hDente * 1.5);
  const denteDx = p.vaoW / 10;
  const yDenteFim = vaoTopo + denteSy * hDente * 0.5;
  const yDenteIni = yDenteFim - 46;

  const pBloco = interpolate(frame, [0, p.fBloco], [0, 1], { ...clamp, easing: OUT });

  const kBloco = Math.max(0.02, Math.min(1.08, pBloco));
  const dxBloco = interpolate(frame, [0, p.fBloco], [-48, 0], { ...clamp, easing: SUCK });

  const pFita = interpolate(frame, [p.fFita, p.fFitaLanda], [0, 1], { ...clamp, easing: OUT });
  const dxFita = interpolate(frame, [p.fFita, p.fFitaLanda], [-6, 0], { ...clamp, easing: SUCK });
  const velFita =
    (pFita - interpolate(frame - 1, [p.fFita, p.fFitaLanda], [0, 1], { ...clamp, easing: OUT })) *
    p.fitaW;

  const acendeVao = interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], { ...clamp, easing: OUT });
  const piscando = frame >= p.impactFrame - 4 && frame < p.fTrava;
  const blink = piscando
    ? acendeVao *
      (0.28 + 0.72 * (0.5 + 0.5 * Math.cos(((frame - p.impactFrame) / fps) * p.fPiscaHz * Math.PI * 2)))
    : 0;

  const pPostico = interpolate(frame, [p.fTrava - 5, p.fTrava], [0, 1], { ...clamp, easing: SNAP });
  const uArranca = interpolate(
    frame,
    [p.fArranca, p.fArranca + p.fArrancaDur],
    [0, 1],
    { ...clamp, easing: SUCK },
  );
  const dyPostico = -118 * uArranca;
  const opPostico = pPostico * interpolate(uArranca, [0, 0.42], [1, 0], clamp);
  const blurPostico = 9 * bump(frame, p.fArranca, p.fArrancaDur);

  const morta = interpolate(
    frame,
    [p.fArranca + 4, p.fArranca + 12, p.fEncaixe - 3, p.fEncaixe],
    [1, p.opFitaMorta, p.opFitaMorta, 1],
    clamp,
  );

  const descida = interpolate(frame, [p.fDescida, p.fEncaixe], [0, 1], { ...clamp, easing: SNAP });
  const yDente = yDenteIni + (yDenteFim - yDenteIni) * descida;
  const entDente = interpolate(frame, [p.fDescida, p.fDescida + 3], [0, 1], clamp);
  const denteTr =
    `translate(${(vx + denteDx).toFixed(2)} ${yDente.toFixed(2)}) ` +
    `scale(${denteSx.toFixed(4)} ${denteSy.toFixed(4)})`;

  const placaDente = entDente * (1 - interpolate(frame, [p.fEncaixe - 6, p.fEncaixe], [0, 1], clamp));

  const rapidoDente = frame > p.fDescida + 1 && frame < p.fEncaixe - 4;

  const imp = useImpact(frame, fps, p.fEncaixe, { shake: 2, pulse: 0.07 });
  const flash = frame === p.fEncaixe ? 1 : frame === p.fEncaixe + 1 ? 0.38 : 0;

  const acende = interpolate(
    frame,
    [p.fEncaixe, p.fEncaixe + p.fAcendeDur],
    [0, 1],
    { ...clamp, easing: OUT },
  );
  const pulso = interpolate(frame, [p.fEncaixe + 1, p.fEncaixe + p.fAcendeDur + 2], [0, 1], clamp);

  const alvo = pautaXY(3, pose);
  const uEncolhe = interpolate(
    frame,
    [p.fEncolhe, p.fEncolhe + p.fEncolheDur],
    [0, 1],
    { ...clamp, easing: SUCK },
  );
  const escFita = 1 - 0.9 * uEncolhe;
  const dxSuc = (alvo.x - cxF) * uEncolhe;
  const dySuc = (alvo.y - p.fitaY) * uEncolhe;

  const puPautas = bump(frame, p.fTranca, 4);
  const trancou = frame >= p.fTranca;

  const sai = interpolate(frame, [p.fSai, p.durF - 1], [0, 1], { ...clamp, easing: SUCK });
  const escSai = 1 - 0.4 * sai;
  const dySai = 54 * sai;

  const estados: EstadoPauta[] = [
    "cheia",
    "cheia",
    "cheia",
    trancou ? "acesa" : "vaga",
    "vaga",
  ];

  const opPauta4 = trancou ? 0 : interpolate(frame, [p.fBloco, p.fBloco + 6], [0, 1], clamp);
  const pauta4 = {
    x: p.poseX + PAUTA.x * esc,
    y: alvo.y - (PAUTA.h * esc) / 2,
    w: PAUTA.w * esc,
    h: PAUTA.h * esc,
    r: PAUTA.r * esc,
  };

  const estadoVao: EstadoVao =
    frame >= p.fEncaixe + 1
      ? "verde"
      : frame >= p.fEncaixe
        ? "chave"
        : frame >= p.fArranca + 2
          ? "vazio"
          : frame >= p.fTrava
            ? "travada"
            : piscando
              ? "piscando"
              : "vazio";

  const larguraPostico = p.vaoW - 2 * p.folgaPosticoPx;

  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <BlocoDefs id="ovs" std={4.0} />
        <defs>
          <clipPath id="ovs-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <clipPath id="ovs-acende">
            <rect
              x={p.fitaX0 - 4}
              y={p.fitaY - 60}
              width={(p.fitaW + 52) * acende}
              height={120}
            />
          </clipPath>
          <filter id="ovs-mbv" x="-60%" y="-80%" width="220%" height="260%">
            <feGaussianBlur stdDeviation="1.1 8" />
          </filter>
          <filter id="ovs-mbh" x="-80%" y="-60%" width="260%" height="220%">
            <feGaussianBlur stdDeviation="7 1.2" />
          </filter>
          <filter id="ovs-solido" x="-30%" y="-70%" width="160%" height="240%">
            <feMorphology operator="dilate" radius="3.5" />
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
          <radialGradient id="ovs-flash">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.42} />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.12} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </radialGradient>
        </defs>

        <g clipPath="url(#ovs-zona)" opacity={fade}>
          <g transform={`translate(${imp.shakeX.toFixed(2)} ${imp.shakeY.toFixed(2)})`}>
            <g
              transform={
                `translate(${dxBloco.toFixed(2)} ${dySai.toFixed(2)}) ` +
                `translate(${cxB} ${cyB}) scale(${escSai.toFixed(4)}) translate(${-cxB} ${-cyB})`
              }
              filter={sai > 0.02 ? "url(#ovs-mbv)" : undefined}
            >
              <Bloco
                pose={pose}
                p={pBloco}
                abre={1}
                pautas={estados}
                pulsos={[puPautas, puPautas, puPautas, trancou ? Math.max(puPautas, 0.4) : 0, 0]}
                cor={p.corBloco}
                glow={G}
              />

              {pBloco > 0.02 && (
                <g
                  transform={
                    `translate(${p.poseX} ${p.poseY}) scale(${esc}) ` +
                    `scale(${kBloco.toFixed(4)}) ` +
                    `translate(${((BLOCO.w / 2) * (1 / kBloco - 1)).toFixed(2)} ${((BLOCO.h / 2) * (1 / kBloco - 1)).toFixed(2)})`
                  }
                >
                  {([1, 2] as const).map((i) => (
                    <g
                      key={`rec${i}`}
                      transform={
                        `translate(${PAUTA.x + PAUTA.w / 2} ${PAUTA.y0 + i * PAUTA.passo}) ` +
                        `scale(${(1 + 0.1 * puPautas).toFixed(3)})`
                      }
                    >
                      <ChaveRecarimbada
                        tipo={i === 1 ? "chaveVazada" : "chaveLacrada"}
                        tam={BLOCO.peca}
                        cor={p.corVazada}
                        corLacre={p.corLacre}
                        glow={G}
                      />
                    </g>
                  ))}
                </g>
              )}

              {opPauta4 > 0.01 && (
                <rect
                  x={pauta4.x}
                  y={pauta4.y}
                  width={pauta4.w}
                  height={pauta4.h}
                  rx={pauta4.r}
                  fill={p.corPulso}
                  fillOpacity={0.08 * opPauta4}
                  stroke={p.corPulso}
                  strokeWidth={2.8}
                  strokeOpacity={0.95 * opPauta4}
                  filter={G}
                />
              )}

              {puPautas > 0.01 &&
                [0, 1, 2, 3].map((i) => (
                  <rect
                    key={`pu${i}`}
                    x={pauta4.x}
                    y={pautaXY(i, pose).y - pauta4.h / 2}
                    width={pauta4.w}
                    height={pauta4.h}
                    rx={pauta4.r}
                    fill="#FFFFFF"
                    opacity={0.42 * puPautas}
                  />
                ))}
            </g>

            <g
              transform={
                `translate(${(dxFita + dxSuc).toFixed(2)} ${dySuc.toFixed(2)}) ` +
                `translate(${cxF} ${p.fitaY}) ` +
                `scale(${(escFita * (1 + imp.pulse * 0.5)).toFixed(4)}) ` +
                `translate(${-cxF} ${-p.fitaY})`
              }
              filter={velFita > 7 ? "url(#ovs-mbh)" : undefined}
            >
              <rect
                x={p.fitaX0}
                y={p.fitaY - p.fitaH / 2}
                width={p.fitaW * pFita}
                height={p.fitaH}
                rx={p.fitaH * 0.25}
                fill={KIN.bg}
                opacity={0.95}
              />

              <g opacity={morta}>
                <Fita
                  x0={p.fitaX0}
                  y={p.fitaY}
                  w={p.fitaW}
                  h={p.fitaH}
                  p={pFita}
                  celulas={p.fitaCelulas}
                  vao={{ estado: estadoVao, w: p.vaoW, fx: p.vaoFx }}
                  plugue={pFita > 0.98 ? 1 : 0}
                  cor={p.corBloco}
                  glow={G}
                />

                {blink > 0.01 && (
                  <rect
                    x={vx - p.vaoW / 2}
                    y={vaoTopo}
                    width={p.vaoW}
                    height={vaoAlt}
                    rx={3}
                    fill="none"
                    stroke={p.corBloco}
                    strokeWidth={2.6}
                    strokeDasharray="5 4"
                    strokeOpacity={blink}
                    filter={blink > 0.6 ? G : undefined}
                  />
                )}

                {opPostico > 0.01 && (
                  <g
                    transform={`translate(0 ${dyPostico.toFixed(2)})`}
                    opacity={opPostico}
                    filter={blurPostico > 0.6 ? "url(#ovs-mbv)" : undefined}
                  >
                    <g
                      transform={
                        `translate(${vx} ${p.fitaY}) scale(${Math.min(1, pPostico).toFixed(3)} 1) ` +
                        `translate(${-vx} ${-p.fitaY})`
                      }
                    >
                      <rect
                        x={vx - larguraPostico / 2}
                        y={p.fitaY - 13}
                        width={larguraPostico}
                        height={26}
                        rx={3}
                        fill={KIN.bg}
                        fillOpacity={0.92}
                        stroke={p.corPostico}
                        strokeWidth={2.6}
                      />
                    </g>
                    <Cunho x={vx} y={p.fitaY} tam={40} cor={p.corPostico} glow={G} />
                  </g>
                )}
              </g>

              {acende > 0.005 && (
                <g clipPath="url(#ovs-acende)">
                  <Fita
                    x0={p.fitaX0}
                    y={p.fitaY}
                    w={p.fitaW}
                    h={p.fitaH}
                    p={1}
                    celulas={p.fitaCelulas}
                    vao={{ estado: "verde", w: p.vaoW, fx: p.vaoFx }}
                    plugue={1}
                    pulso={pulso <= 1 ? pulso : -1}
                    cor={p.corVerde}
                    glow={G}
                  />
                </g>
              )}
            </g>

            {entDente > 0.01 && frame < p.fEncolhe + p.fEncolheDur && (
              <g opacity={entDente * (1 - uEncolhe)}>
                {placaDente > 0.01 && (
                  <g opacity={0.9 * placaDente} filter="url(#ovs-solido)">
                    <g transform={denteTr}>
                      <Dente x={0} y={0} tam={p.vaoW} p={1} cor={KIN.bg} />
                    </g>
                  </g>
                )}
                <g filter={rapidoDente ? "url(#ovs-mbv)" : undefined}>
                  <g transform={denteTr}>
                    <Dente x={0} y={0} tam={p.vaoW} p={1} cor={p.corBloco} glow={G} />
                  </g>
                </g>
              </g>
            )}

            {flash > 0.01 && (
              <circle cx={vx} cy={p.fitaY} r={170} fill="url(#ovs-flash)" opacity={flash} />
            )}
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: p.zonaX,
          top: p.zonaY,
          width: p.zonaW,
          height: p.zonaH,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: vx - p.zonaX - 1,
            top: p.fitaY - p.zonaY - 1,
            width: 2,
            height: 2,
            opacity:
              fade * (1 - interpolate(frame, [p.fEncaixe + 4, p.fEncaixe + 9], [0, 1], clamp)),
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.fEncaixe}
            colors={[p.corVerde, p.corPulso]}
            count={8}
            spread={26}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
