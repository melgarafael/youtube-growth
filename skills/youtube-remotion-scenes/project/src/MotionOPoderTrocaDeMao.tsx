import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { LAJE } from "./lajeVps";
import { CAMADAS, Orgao, Pilha, TdhDefs, TELINHA, offsetCamada, pontoNaCamada, quadCamada } from "./telinhaDosHackers";

export const oPoderTrocaDeMaoSchema = z.object({
  durF: z.number().default(126),

  transparent: z.boolean().default(true),

  fadeInF: z.number().default(0),

  fadeOutF: z.number().default(9),

  zonaX: z.number().default(1450),
  zonaY: z.number().default(0),
  zonaW: z.number().default(250),
  zonaH: z.number().default(650),

  impactFrame: z.number().default(12),

  fReentrada: z.number().default(0),
  durReentrada: z.number().default(4),

  durMaoEntra: z.number().default(10),

  durMaoCruza: z.number().default(6),
  durVermelho: z.number().default(4),

  fToque: z.number().default(43),

  fTroca: z.number().default(100),
  durTroca: z.number().default(6),

  fErgue: z.number().default(117),
  durErgue: z.number().default(9),

  pilhaCx: z.number().default(142),
  pilhaCy: z.number().default(400),

  separa: z.number().default(98),

  pilhaW: z.number().default(176),
  pilhaH: z.number().default(116),

  telW: z.number().default(92),
  telH: z.number().default(52),

  orgaoTam: z.number().default(56),
  orgaoDx: z.number().default(36),
  orgaoDy: z.number().default(-12),

  contatoU: z.number().default(-10),
  contatoV: z.number().default(-25),

  maoDeX: z.number().default(-24),
  maoDeY: z.number().default(394),

  maoVaoX: z.number().default(178),
  maoVaoY: z.number().default(400),

  maoEsc: z.number().default(0.86),
  maoRotDeg: z.number().default(30),

  maoDedoSw: z.number().default(20),
  maoAro: z.number().default(7),

  maoBlur: z.number().default(7),
  maoFantasmaOp: z.number().default(0.32),

  maoRespiro: z.number().default(3),

  chaveTam: z.number().default(64),
  chavePeso: z.number().default(2.4),

  chaveU: z.number().default(-92),
  chaveV: z.number().default(6),

  ergueDy: z.number().default(-46),

  shakePico: z.number().default(5),

  nOndas: z.number().default(3),
  raioOnda: z.number().default(96),
  staggerOnda: z.number().default(5),

  hzPulso: z.number().default(0.55),

  nCacos: z.number().default(6),
  espalhaCaco: z.number().default(42),

  hzCursor: z.number().default(1.2),

  fLinhas: z.number().default(50),
  fLinhasFim: z.number().default(96),
  linhasMax: z.number().default(0.8),

  scrimOp: z.number().default(0),
  scrimRx: z.number().default(200),
  scrimRy: z.number().default(190),

  corPeca: z.string().default(KIN.bg),
  corInvasor: z.string().default(KIN.red),
  corDono: z.string().default(KIN.gold),
  corPico: z.string().default("#FFFFFF"),
});

export type OPoderTrocaDeMaoProps = z.infer<typeof oPoderTrocaDeMaoSchema>;
export const oPoderTrocaDeMaoDefaults: OPoderTrocaDeMaoProps = oPoderTrocaDeMaoSchema.parse({});

const MAO_DEDOS: [number, number, number, number][] = [
  [-64, -18, -2, -26],
  [-64, 0, 2, -2],
  [-64, 16, -6, 16],
  [-62, 30, -20, 34],
];
const MAO_POLEGAR: [number, number, number, number] = [-96, 4, -70, -40];

const quadTelinha = (cx: number, cy: number, w: number, h: number) => {
  const skew = w * LAJE.skew;
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  return `M${x0 + skew} ${y0} L${x0 + w + skew} ${y0} L${x0 + w} ${y0 + h} L${x0} ${y0 + h} Z`;
};

const Mao: React.FC<{
  cor: string;
  corpo: string;
  dedoSw: number;
  aro: number;
  glow?: string;
  brilho?: number;
  corBrilho: string;
  children?: React.ReactNode;
}> = ({ cor, corpo, dedoSw, aro, glow, brilho = 0, corBrilho, children }) => {
  const tracos = (sw: number, stroke: string, filtro?: string) => (
    <g fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" filter={filtro}>
      {MAO_DEDOS.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
      ))}
      <line x1={MAO_POLEGAR[0]} y1={MAO_POLEGAR[1]} x2={MAO_POLEGAR[2]} y2={MAO_POLEGAR[3]} strokeWidth={sw + 2} />
      <rect x={-128} y={-28} width={72} height={68} rx={20} strokeWidth={sw} />
      <rect x={-152} y={-12} width={34} height={40} rx={13} strokeWidth={sw} />
    </g>
  );
  return (
    <g>
      {brilho > 0.01 && <g opacity={brilho}>{tracos(dedoSw + aro * 2 + 8, corBrilho)}</g>}
      {tracos(dedoSw + aro * 2, cor, glow)}
      {tracos(dedoSw, corpo)}
      <rect x={-128} y={-28} width={72} height={68} rx={20} fill={corpo} />
      <rect x={-152} y={-12} width={34} height={40} rx={13} fill={corpo} />
      {children}
    </g>
  );
};

export const MotionOPoderTrocaDeMao: React.FC<OPoderTrocaDeMaoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const last = p.durF - 1;
  const uid = "optm";
  const glow = `url(#${uid}-glow)`;

  const fadeIn = p.fadeInF > 0 ? interpolate(frame, [0, p.fadeInF], [0, 1], clamp) : 1;
  const fadeOut =
    p.fadeOutF > 0 ? interpolate(frame, [last - p.fadeOutF, last], [1, 0], clamp) : 1;
  const fade = p.transparent ? fadeIn * fadeOut : 1;

  const impToque = useImpact(frame, fps, p.fToque, { shake: p.shakePico, pulse: 0.14, flashDur: 6 });
  const impTroca = useImpact(frame, fps, p.fTroca, { shake: 2, pulse: 0.08, flashDur: 5 });
  const shakeX = impToque.shakeX + impTroca.shakeX;
  const shakeY = impToque.shakeY + impTroca.shakeY;

  const nasce = (at: number, dur: number, easing = OUT) =>
    interpolate(frame, [at - dur, at], [0, 1], { ...clamp, easing });

  const bump = (at: number, dur: number) =>
    frame < at || frame > at + dur ? 0 : Math.sin(((frame - at) / dur) * Math.PI);

  const contorno = (at: number, dur = 4) => interpolate(frame, [at - 1, at, at + dur], [0, 1, 0], clamp);

  const vidaHW = nasce(p.fReentrada + p.durReentrada, p.durReentrada, SUCK);
  const offHW = offsetCamada("hardware", p.separa);
  const hwCx = p.pilhaCx + offHW.x;
  const hwCy = p.pilhaCy + offHW.y;

  const offGui = offsetCamada("gui", p.separa);
  const guiCx = p.pilhaCx + offGui.x;
  const guiCy = p.pilhaCy + offGui.y;
  const quadHW = quadCamada(p.pilhaW, p.pilhaH, CAMADAS.hardware.z, CAMADAS.hardware.tilt);

  const contato = pontoNaCamada(p.contatoU, p.contatoV, "hardware");
  const contatoCena = { x: hwCx + contato.x, y: hwCy + contato.y };

  const dourado = interpolate(frame, [p.fToque - 1, p.fToque], [0, 1], clamp);

  const respira =
    frame > p.impactFrame
      ? 0.5 + 0.5 * Math.sin(((frame - p.impactFrame) / fps) * 2 * Math.PI * p.hzPulso)
      : 0;

  const linhas = interpolate(frame, [p.fLinhas, p.fLinhasFim], [0, p.linhasMax], { ...clamp, easing: OUT });

  const semi = Math.max(1, Math.round(fps / (2 * p.hzCursor)));
  const cursorOp = Math.floor(frame / semi) % 2 === 0 ? 1 : 0.35;

  const tEntra = interpolate(
    frame,
    [p.impactFrame - p.durMaoEntra, p.impactFrame - p.durMaoEntra + p.durMaoCruza, p.impactFrame],
    [0, 0.8, 1],
    { ...clamp, easing: OUT },
  );

  const tDesce = interpolate(frame, [p.fToque - 8, p.fToque], [0, 1], { ...clamp, easing: SNAP });

  const respiro =
    frame > p.impactFrame
      ? Math.sin(((frame - p.impactFrame) / fps) * 2 * Math.PI * 0.5) * p.maoRespiro
      : 0;
  const ergue = interpolate(frame, [p.fErgue - p.durErgue, p.fErgue], [0, 1], { ...clamp, easing: OUT });
  const maoX =
    p.maoDeX + (p.maoVaoX - p.maoDeX) * tEntra + (contatoCena.x - p.maoVaoX) * tDesce;
  const maoY =
    p.maoDeY + (p.maoVaoY - p.maoDeY) * tEntra + (contatoCena.y - p.maoVaoY) * tDesce + respiro + p.ergueDy * ergue;
  const vidaMao = frame >= p.impactFrame - p.durMaoEntra ? 1 : 0;
  const velocidade = Math.max(0, 1 - tEntra) * (frame < p.impactFrame ? 1 : 0);
  const blurMao = p.maoBlur * velocidade;

  const tTroca = interpolate(frame, [p.fTroca - p.durTroca, p.fTroca], [0, 1], { ...clamp, easing: OUT });
  const maoT = `translate(${maoX} ${maoY}) rotate(${p.maoRotDeg}) scale(${p.maoEsc})`;

  const ondas = Array.from({ length: p.nOndas }, (_, i) => {
    const at = p.fToque + i * p.staggerOnda;
    const t = interpolate(frame, [at, at + 22], [0, 1], clamp);
    return { r: (0.22 + 0.78 * t) * p.raioOnda, op: frame < at || t >= 1 ? 0 : (1 - t) * 0.7 };
  });

  const cacos = Array.from({ length: p.nCacos }, (_, i) => {
    const a = (i / p.nCacos) * Math.PI * 2 + 0.4;
    const s = spring({
      frame: frame - p.fToque - (i % 3),
      fps,
      config: { damping: 14, mass: 0.4, stiffness: 150 },
    });
    return {
      x: contatoCena.x + Math.cos(a) * s * p.espalhaCaco,
      y: contatoCena.y + Math.sin(a) * s * p.espalhaCaco * 0.6,
      op: interpolate(s, [0, 0.2, 1], [0, 0.85, 0], clamp),
      r: 5.5 - 2.4 * s,
    };
  });

  const chaveOp = tTroca;

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <TdhDefs id={uid} />
          <clipPath id={`${uid}-clip`} clipPathUnits="userSpaceOnUse">
            <rect x={0} y={0} width={p.zonaW || 1920} height={p.zonaH || 1080} />
          </clipPath>
          <clipPath id={`${uid}-slab`} clipPathUnits="userSpaceOnUse">
            <path d={quadHW.path} />
          </clipPath>
          <radialGradient id={`${uid}-scrim`}>
            <stop offset="0%" stopColor="#07090E" stopOpacity={1} />
            <stop offset="46%" stopColor="#07090E" stopOpacity={0.72} />
            <stop offset="100%" stopColor="#07090E" stopOpacity={0} />
          </radialGradient>
        </defs>
        <g opacity={fade} transform={`translate(${p.zonaX + shakeX} ${p.zonaY + shakeY})`}>
          <g clipPath={p.zonaW > 0 ? `url(#${uid}-clip)` : undefined}>
            {p.scrimOp > 0.005 && (
              <ellipse
                cx={hwCx}
                cy={hwCy - 22}
                rx={p.scrimRx}
                ry={p.scrimRy}
                fill={`url(#${uid}-scrim)`}
                opacity={p.scrimOp * fade * vidaHW}
              />
            )}

            <Pilha
              cx={p.pilhaCx}
              cy={p.pilhaCy}
              w={p.pilhaW}
              h={p.pilhaH}
              uid={uid}
              camadas={{ hardware: vidaHW }}
              separa={p.separa}
              focoZ={CAMADAS.hardware.z}
              glow={glow}
              dentro={{
                hardware: (
                  <g>
                    {([-1, 1] as const).map((lado, i) => (
                      <Orgao
                        key={i}
                        cx={lado * p.orgaoDx}
                        cy={p.orgaoDy}
                        tipo={lado < 0 ? "teclado" : "som"}
                        tam={p.orgaoTam}
                        p={vidaHW}
                        pulso={Math.max(bump(p.fToque, 12), 0.3 * respira)}
                        cor={dourado > 0.5 ? p.corDono : CAMADAS.hardware.border}
                        glow={glow}
                      />
                    ))}
                    <g clipPath={`url(#${uid}-slab)`}>
                      {ondas.map((o, i) =>
                        o.op <= 0.01 ? null : (
                          <ellipse
                            key={`o${i}`}
                            cx={contato.x}
                            cy={contato.y}
                            rx={o.r}
                            ry={o.r * Math.cos((CAMADAS.hardware.tilt * Math.PI) / 180)}
                            fill="none"
                            stroke={p.corDono}
                            strokeWidth={5}
                            opacity={o.op * dourado}
                          />
                        ),
                      )}
                    </g>
                  </g>
                ),
              }}
            />

            {vidaHW > 0.005 && (
              <g opacity={vidaHW}>
                <TELINHA
                  x={guiCx}
                  y={guiCy}
                  w={p.telW}
                  h={p.telH}
                  cursor={cursorOp}
                  linhas={linhas}
                  pulsoBorda={bump(p.fToque, 10)}
                  glow={glow}
                />
                {bump(p.impactFrame - 1, p.durVermelho) > 0.01 && (
                  <path
                    d={quadTelinha(guiCx, guiCy, p.telW, p.telH)}
                    fill="none"
                    stroke={p.corInvasor}
                    strokeWidth={3.4}
                    strokeLinejoin="round"
                    opacity={bump(p.impactFrame - 1, p.durVermelho)}
                    filter={glow}
                  />
                )}
                {dourado > 0.01 && (
                  <path
                    d={quadTelinha(guiCx, guiCy, p.telW, p.telH)}
                    fill="none"
                    stroke={p.corDono}
                    strokeWidth={2.4}
                    strokeLinejoin="round"
                    opacity={dourado * (0.5 + 0.25 * respira)}
                  />
                )}
              </g>
            )}

            {dourado > 0.01 && vidaHW > 0.01 && (
              <g transform={`translate(${hwCx} ${hwCy})`} opacity={vidaHW}>
                <path
                  d={quadHW.path}
                  fill="none"
                  stroke={p.corDono}
                  strokeWidth={CAMADAS.hardware.sw + 1}
                  strokeLinejoin="round"
                  opacity={dourado}
                  filter={glow}
                />
                {contorno(p.fToque, 5) > 0.01 && (
                  <path
                    d={quadHW.path}
                    fill="none"
                    stroke={p.corPico}
                    strokeWidth={CAMADAS.hardware.sw + 3.2}
                    strokeLinejoin="round"
                    opacity={contorno(p.fToque, 5)}
                  />
                )}
                {contorno(p.fToque, 3) > 0.01 && (
                  <path d={quadHW.path} fill={p.corPico} opacity={contorno(p.fToque, 3) * 0.22} />
                )}
              </g>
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
                  fill={p.corDono}
                  opacity={c.op}
                />
              ),
            )}

            {vidaMao > 0 && (
              <>
                {blurMao > 0.4 && (
                  <g
                    opacity={p.maoFantasmaOp}
                    style={{ filter: `blur(${blurMao}px)` }}
                    transform={`translate(${maoX - (p.maoVaoX - p.maoDeX) * 0.16} ${maoY}) rotate(${p.maoRotDeg}) scale(${p.maoEsc})`}
                  >
                    <Mao
                      cor={p.corInvasor}
                      corpo={p.corPeca}
                      dedoSw={p.maoDedoSw}
                      aro={p.maoAro}
                      corBrilho={p.corPico}
                    />
                  </g>
                )}
                {tTroca < 0.995 && (
                  <g
                    transform={maoT}
                    opacity={1 - tTroca}
                    style={blurMao > 0.4 ? { filter: `blur(${blurMao * 0.5}px)` } : undefined}
                  >
                    <Mao
                      cor={p.corInvasor}
                      corpo={p.corPeca}
                      dedoSw={p.maoDedoSw}
                      aro={p.maoAro}
                      glow={glow}
                      brilho={contorno(p.fToque, 4)}
                      corBrilho={p.corPico}
                    />
                  </g>
                )}
                {tTroca > 0.005 && (
                  <g transform={maoT} opacity={tTroca}>
                    <Mao
                      cor={p.corDono}
                      corpo={p.corPeca}
                      dedoSw={p.maoDedoSw}
                      aro={p.maoAro}
                      glow={glow}
                      brilho={contorno(p.fTroca, 4)}
                      corBrilho={p.corPico}
                    >
                      <Glifo
                        nome="chave"
                        cor={p.corDono}
                        tam={p.chaveTam}
                        peso={p.chavePeso}
                        x={p.chaveU}
                        y={p.chaveV}
                        opacidade={chaveOp}
                        filtro={glow}
                      />
                    </Mao>
                  </g>
                )}
              </>
            )}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
