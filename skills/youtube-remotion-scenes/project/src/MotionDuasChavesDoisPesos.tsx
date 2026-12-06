import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Anel, Bloco, BLOCO, BlocoDefs, EstadoPauta, PAUTA, Peca, pautaXY } from "./blocoDeNotas";
import { Glifo } from "./glifosV2";

export const duasChavesDoisPesosSchema = z.object({
  durF: z.number().default(82),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeOutF: z.number().default(9),

  zonaX: z.number().default(40),
  zonaY: z.number().default(300),
  zonaW: z.number().default(560),
  zonaH: z.number().default(740),

  poseX: z.number().default(80),
  poseY: z.number().default(560),
  poseEsc: z.number().default(1.3),

  fTrava: z.number().default(7),
  fChave1Nasce: z.number().default(26),
  fChave1Trava: z.number().default(36),
  fChave2Nasce: z.number().default(53),
  fChave2Trava: z.number().default(62),
  fSalva: z.number().default(70),
  fSai: z.number().default(73),

  tamVoo: z.number().default(62),
  tamPousada: z.number().default(39),

  corBloco: z.string().default(KIN.gold),
  corVazada: z.string().default(KIN.cyan),
  corLacrada: z.string().default(KIN.gold),
  corLacre: z.string().default(KIN.red),
});

export type DuasChavesDoisPesosProps = z.infer<typeof duasChavesDoisPesosSchema>;
export const duasChavesDoisPesosDefaults: DuasChavesDoisPesosProps =
  duasChavesDoisPesosSchema.parse({});

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const Chave: React.FC<{
  tipo: "chaveVazada" | "chaveLacrada";
  tam: number;
  cor: string;
  corLacre: string;
  op?: number;
  glow?: string;

  backing?: number;
}> = ({ tipo, tam, cor, corLacre, op = 1, glow, backing = 1 }) => (
  <g opacity={op}>
    {backing > 0.01 && (
      <g opacity={backing}>
        <Glifo
          nome="chave"
          cor={KIN.bg}
          tam={tam * 1.05}
          peso={tipo === "chaveLacrada" ? 6.2 : 4.6}
        />
        {tipo === "chaveLacrada" && (
          <g transform={`translate(${tam * 0.42} ${-tam * 0.34})`}>
            <Glifo nome="lacre" cor={KIN.bg} tam={tam * 0.46} peso={5.6} />
          </g>
        )}
      </g>
    )}
    <Peca tipo={tipo} tam={tam} cor={cor} glow={glow} />
    {backing > 0.01 && tipo === "chaveVazada" && (
      <Glifo nome="chave" cor={cor} tam={tam * 1.05} peso={1.4} filtro={glow} />
    )}
    {tipo === "chaveLacrada" && (
      <g transform={`translate(${tam * 0.42} ${-tam * 0.34})`}>
        <Glifo nome="lacre" cor={corLacre} tam={tam * 0.46} peso={2.4} filtro={glow} />
      </g>
    )}
  </g>
);

export const MotionDuasChavesDoisPesos: React.FC<DuasChavesDoisPesosProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "url(#dcp-glow)";

  const fade = Math.min(
    interpolate(frame, [0, 3], [0, 1], { ...clamp, easing: OUT }),
    interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp),
  );

  const esc = p.poseEsc;
  const pose = { x: p.poseX, y: p.poseY, esc };
  const cxB = p.poseX + (BLOCO.w * esc) / 2;
  const cyB = p.poseY + (BLOCO.h * esc) / 2;
  const pautaW = PAUTA.w * esc;
  const pautaH = PAUTA.h * esc;
  const pautaR = PAUTA.r * esc;
  const pautaX = p.poseX + PAUTA.x * esc;

  const pEnt = interpolate(frame, [0, p.fTrava], [0.62, 1], { ...clamp, easing: OUT });

  const dxEnt = interpolate(frame, [0, p.fTrava], [-44, 0], { ...clamp, easing: SUCK });
  const rico = bump(frame, p.fTrava, 8) * 3;

  const reserva = interpolate(frame, [p.fTrava, p.fTrava + 6], [0.2, 1], { ...clamp, easing: OUT });

  const puDuas =
    interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], { ...clamp, easing: OUT }) *
    (1 - interpolate(frame, [p.impactFrame, p.impactFrame + 6], [0, 1], clamp));
  const impDuas = useImpact(frame, fps, p.impactFrame, { shake: 1.6, pulse: 0.05 });

  const origem = { x: p.zonaX + p.zonaW - 52, y1: 690, y2: 884 };
  const alvo1 = pautaXY(1, pose);
  const alvo2 = pautaXY(2, pose);

  const u1 = interpolate(frame, [p.fChave1Nasce, p.fChave1Trava], [0, 1], { ...clamp, easing: SUCK });
  const v1 =
    u1 - interpolate(frame - 1, [p.fChave1Nasce, p.fChave1Trava], [0, 1], { ...clamp, easing: SUCK });

  const u2 = interpolate(frame, [p.fChave2Nasce, p.fChave2Trava], [0, 1], { ...clamp, easing: SUCK });
  const v2 =
    u2 - interpolate(frame - 1, [p.fChave2Nasce, p.fChave2Trava], [0, 1], { ...clamp, easing: SUCK });

  const chaves = [
    {
      k: "c1",
      tipo: "chaveVazada" as const,
      cor: p.corVazada,
      nasce: p.fChave1Nasce,
      trava: p.fChave1Trava,
      x: origem.x + (alvo1.x - origem.x) * u1,
      y: origem.y1 + (alvo1.y - origem.y1) * u1,
      u: u1,
      vel: v1,
      snap: bump(frame, p.fChave1Trava, 5) * 0.1,
      mb: "url(#dcp-mb1)",
    },
    {
      k: "c2",
      tipo: "chaveLacrada" as const,
      cor: p.corLacrada,
      nasce: p.fChave2Nasce,
      trava: p.fChave2Trava,
      x: origem.x + (alvo2.x - origem.x) * u2,
      y: origem.y2 + (alvo2.y - origem.y2) * u2,
      u: u2,
      vel: v2,
      snap: bump(frame, p.fChave2Trava, 14) * 0.14,
      mb: "url(#dcp-mb2)",
    },
  ];

  const afunda = bump(frame, p.fChave2Trava, 14) * 6;
  const impPeso = useImpact(frame, fps, p.fChave2Trava, { shake: 2, pulse: 0.05 });
  const flashLacre = frame === p.fChave2Trava ? 1 : frame === p.fChave2Trava + 1 ? 0.42 : 0;

  const cheias = interpolate(frame, [p.fSalva - 5, p.fSalva], [0, 1], { ...clamp, easing: OUT });
  const anel = interpolate(frame, [p.fSalva - 12, p.fSalva], [0, 1], { ...clamp, easing: SNAP });
  const anelPulso = bump(frame, p.fSalva, 10);

  const sai = interpolate(frame, [p.fSai, p.durF - 1], [0, 1], { ...clamp, easing: SUCK });
  const dxSai = -40 * sai;

  const pautas: EstadoPauta[] = ["cheia", "vaga", "vaga", "vaga", "vaga"];
  if (fade <= 0.004) return null;

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <BlocoDefs id="dcp" std={4.2} />
          <defs>
            <clipPath id="dcp-zona">
              <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
            </clipPath>
            <filter id="dcp-mb1" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="6 1.2" />
            </filter>
            <filter id="dcp-mb2" x="-70%" y="-70%" width="240%" height="240%">
              <feGaussianBlur stdDeviation="11 2" />
            </filter>
          </defs>

          <g clipPath="url(#dcp-zona)">
            <g
              transform={`translate(${(dxEnt + dxSai + impDuas.shakeX + impPeso.shakeX + rico * -0.6).toFixed(2)} ${(
                impDuas.shakeY + impPeso.shakeY
              ).toFixed(2)})`}
            >
              <g transform={`translate(0 ${afunda.toFixed(2)})`}>
                <Bloco
                  pose={pose}
                  p={pEnt}
                  abre={1}
                  pautas={pautas}
                  nasces={[1, 0, 0, 0, 0]}
                  cor={p.corBloco}
                  glow={G}
                />

                {[1, 2, 3, 4].map((i) => {
                  const reservada = i === 1 || i === 2;
                  const o = reservada ? reserva : 0.2;
                  const pu = reservada ? puDuas : 0;
                  const ch = reservada ? cheias : 0;
                  const yy = pautaXY(i, pose).y;
                  return (
                    <rect
                      key={`pauta${i}`}
                      x={pautaX - 1.5 * pu}
                      y={yy - pautaH / 2 - 1.5 * pu}
                      width={pautaW + 3 * pu}
                      height={pautaH + 3 * pu}
                      rx={pautaR}
                      fill={p.corVazada}
                      fillOpacity={0.05 * o + 0.1 * pu + 0.06 * ch}
                      stroke={p.corVazada}
                      strokeWidth={2.6 + 1.2 * pu + 0.6 * ch}
                      strokeOpacity={o}
                      filter={o > 0.5 ? G : undefined}
                    />
                  );
                })}

                {chaves.map((c) => {

                  const nasceEsc = interpolate(frame, [c.nasce, c.nasce + 3], [0.62, 1], {
                    ...clamp,
                    easing: OUT,
                  });
                  const nascendo = interpolate(frame, [c.nasce, c.nasce + 1], [0, 1], clamp);
                  if (frame < c.nasce || nascendo <= 0.01) return null;
                  const voando = c.u < 1;
                  const tam = interpolate(
                    frame,
                    [c.trava - 6, c.trava],
                    [p.tamVoo, p.tamPousada],
                    { ...clamp, easing: OUT },
                  );
                  const rapido = voando && c.vel > 0.06;
                  return (
                    <g
                      key={c.k}
                      transform={`translate(${c.x.toFixed(2)} ${c.y.toFixed(2)}) scale(${(
                        nasceEsc *
                        (1 + c.snap)
                      ).toFixed(3)})`}
                      filter={rapido ? c.mb : undefined}
                      opacity={nascendo}
                    >
                      <Chave
                        tipo={c.tipo}
                        tam={tam}
                        cor={c.cor}
                        corLacre={p.corLacre}
                        glow={G}
                        backing={1 - c.u}
                      />
                    </g>
                  );
                })}

                {flashLacre > 0.01 && (
                  <circle
                    cx={alvo2.x + p.tamPousada * 0.42}
                    cy={alvo2.y - p.tamPousada * 0.34}
                    r={30}
                    fill="#FFFFFF"
                    opacity={flashLacre * 0.75}
                  />
                )}

                {anel > 0.01 && (
                  <Anel
                    cx={cxB}
                    cy={cyB}
                    rx={(BLOCO.w * esc) / 2 + BLOCO.anel.folga}

                    ry={(BLOCO.h * esc) / 2 + 6}

                    p={1}
                    forca={anelPulso}
                    cor={p.corBloco}
                    op={anel}
                    glow={G}
                  />
                )}
              </g>
            </g>
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: alvo2.x - 1,
            top: alvo2.y + afunda - 1,
            width: 2,
            height: 2,
            opacity: 1 - interpolate(frame, [p.fChave2Trava + 3, p.fChave2Trava + 9], [0, 1], clamp),
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.fChave2Trava}
            colors={[p.corLacrada, p.corLacre]}
            count={9}
            spread={92}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
