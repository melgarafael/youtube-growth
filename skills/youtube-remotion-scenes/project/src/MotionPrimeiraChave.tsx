import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  Chave, Clarao, CORREIO, fechaduraXY, palcoTransform, Porta, Recinto, SCRIM_OP, ScrimCorreio,
  Selo, ZONA,
} from "./correioDoSistema";

export const primeiraChaveSchema = z.object({

  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  fNasce: z.number(),
  fStagger: z.number(),
  fSolda: z.number(),
  fSobe: z.number(),
  fAbre: z.number(),
  fGira: z.number(),
  fSai: z.number(),

  chaveTam: z.number(),

  insercao: z.number(),

  subida: z.number(),

  folgaChao: z.number(),

  corSistema: z.string(),
  corLacre: z.string(),

  shake: z.number(),
});
type Props = z.infer<typeof primeiraChaveSchema>;

const ip = (f: number, a: number, b: number, x: number, y: number, e?: (t: number) => number) =>
  interpolate(f, [a, b], [x, y], { ...clamp, easing: e });

const INOUT = Easing.inOut(Easing.cubic);

export const MotionPrimeiraChave: React.FC<Props> = ({
  impactFrame, durF, transparent, zonaX, zonaY, zonaW, zonaH,
  fNasce, fStagger, fSolda, fSobe, fAbre, fGira, fSai,
  chaveTam, insercao, subida, folgaChao, corSistema, corLacre, shake,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse: 0.16, flashDur: 8 });

  const fade = ip(frame, 0, 4, 0, 1) * (1 - ip(frame, fSai, durF, 0, 1));

  const pRecinto = ip(frame, 0, 7, 0, 1, OUT);
  const pPorta = ip(frame, 2, 10, 0, 1, OUT);
  const opSelo = ip(frame, 6, 13, 0, 1, OUT);

  const abertura = ip(frame, fAbre, fAbre + 18, 0, 1, INOUT);
  const luz = ip(frame, fAbre + 2, fAbre + 20, 0, 1, OUT);
  const F = fechaduraXY(abertura);

  const offCabeca = ip(frame, fNasce, fNasce + 18, -subida, 0, OUT);
  const offDentes = ip(frame, fNasce + fStagger, fNasce + fStagger + 18, -subida, 0, OUT);
  const solda = ip(frame, fSolda - 8, fSolda, 0, 1, SUCK);
  const faisca = ip(frame, fSolda, fSolda + 2, 0, 1) * (1 - ip(frame, fSolda + 2, fSolda + 7, 0, 1));
  const opChave = ip(frame, fNasce, fNasce + 7, 0, 1);

  const alvo = { x: F.x, y: F.y + CORREIO.fechadura.r - insercao };

  const nasceY = CORREIO.recinto.y + CORREIO.recinto.h - chaveTam / 2 - folgaChao;
  const pePonta = { x: CORREIO.pe.x, y: nasceY - chaveTam / 2 };
  const kSobe = ip(frame, fSobe, impactFrame, 0, 1, SUCK);
  const pontaX = pePonta.x + (alvo.x - pePonta.x) * kSobe;
  const pontaY = pePonta.y + (alvo.y - pePonta.y) * kSobe;
  const brilho = ip(frame, fSobe, fSobe + 7, 0, 0.45) + imp.pulse * 1.6;

  const cx = pontaX;
  const cy = pontaY + chaveTam / 2;

  const balanco = frame > fGira + 6
    ? Math.sin((frame - fGira - 6) * 0.52) * 3.4 * (1 - ip(frame, fGira + 6, durF, 0, 0.5))
    : 0;
  const giro = ip(frame, fGira, fGira + 6, 0, -90, SNAP) + balanco;

  const kAnt = ip(frame - 1, fSobe, impactFrame, 0, 1, SUCK);
  const vel = Math.hypot((alvo.x - pePonta.x) * (kSobe - kAnt), (alvo.y - pePonta.y) * (kSobe - kAnt));
  const blur = frame < impactFrame ? Math.min(9, vel * 0.85) : 0;

  const pSelo = frame < impactFrame
    ? ip(frame, impactFrame - 2, impactFrame, 0, 0.2)
    : ip(frame, impactFrame, impactFrame + 15, 0.2, 1, OUT);
  const S = CORREIO.selo;

  const vaoX = (F.x + CORREIO.porta.x + CORREIO.porta.w) / 2;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimCorreio op={SCRIM_OP * fade} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="clip-b607">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <clipPath id="chao-b607">
            <rect
              x={CORREIO.recinto.x - 60} y={CORREIO.recinto.y - 60}
              width={CORREIO.recinto.w + 120} height={CORREIO.recinto.h + 60}
            />
          </clipPath>
        </defs>
        <g clipPath="url(#clip-b607)" opacity={fade}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <g transform={`translate(${zonaX - ZONA.x} ${zonaY - ZONA.y})`}>
              <g transform={palcoTransform("partial")}>
                <Recinto p={pRecinto} sw={3} respiro={Math.sin(frame * 0.11)} cor={corSistema} />
                <Porta
                  glowId="b607-porta"
                  p={pPorta}
                  cor={corSistema}
                  fechadura="vazia"
                  abertura={abertura}
                  luz={luz}
                />

                <Clarao
                  id="cl-b607-luz" x={vaoX} y={CORREIO.fechadura.y}
                  r={ip(frame, fAbre + 2, fAbre + 24, 56, 210, OUT)} cor={corSistema}
                  op={ip(frame, fAbre + 2, fAbre + 12, 0, 0.3)
                    * (1 - ip(frame, fAbre + 20, durF, 0, 0.5))}
                />

                {opChave > 0.01 ? (
                  <g clipPath="url(#chao-b607)" transform={`rotate(${giro} ${F.x} ${F.y})`}>
                    <Chave
                      glowId="b607-chave"
                      x={cx} y={cy} tam={chaveTam} ang={-90}
                      solda={solda} faisca={faisca} offCabeca={offCabeca} offDentes={offDentes}
                      blur={blur} op={opChave} brilho={brilho} cor={corSistema}
                    />
                  </g>
                ) : null}

                <Selo glowId="b607-selo" p={pSelo} op={opSelo} cor={corLacre} />

                <Clarao
                  id="cl-b607-imp" x={S.x} y={S.y} r={108} cor={corLacre}
                  op={ip(frame, impactFrame - 1, impactFrame, 0, 0.82)
                    * (1 - ip(frame, impactFrame, impactFrame + 7, 0, 1))}
                />
              </g>
            </g>
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: zonaX + S.x, top: zonaY + S.y, width: 0, height: 0, opacity: fade,
        }}
      >
        <Ricochet
          frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[corLacre, corSistema]} count={9} spread={62}
        />
      </div>
    </AbsoluteFill>
  );
};

export const primeiraChaveDefaults: Props = {
  impactFrame: 73,
  durF: 108,
  transparent: true,
  zonaX: 40,
  zonaY: 90,
  zonaW: 560,
  zonaH: 470,
  fNasce: 12,
  fStagger: 4,
  fSolda: 36,
  fSobe: 48,
  fAbre: 81,
  fGira: 94,
  fSai: 101,
  chaveTam: 84,
  insercao: 8,
  subida: 12,
  folgaChao: 20,
  corSistema: KIN.gold,
  corLacre: KIN.gold,
  shake: 3.2,
};
