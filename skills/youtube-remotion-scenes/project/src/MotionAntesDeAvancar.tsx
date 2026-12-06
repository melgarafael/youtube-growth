import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  BERCO, CABECA, COR, ENTALHES, RAIL, TRAVA,
  Cabeca, Entalhes as EntalhesPecas, Lente, PlanoTracejado, Saida, Trava as TravaPeca,
  Trilho, TrilhoDefs, respiro,
} from "./trilhoDoPrompt";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const antesDeAvancarSchema = z.object({
  durF: z.number().default(183),

  impactFrame: z.number().default(12),

  transparent: z.boolean().default(true),

  zonaX: z.number().default(40),
  zonaY: z.number().default(60),
  zonaW: z.number().default(580),
  zonaH: z.number().default(510),

  scrimX: z.number().default(50),
  scrimY: z.number().default(84),
  scrimW: z.number().default(562),
  scrimH: z.number().default(472),
  scrimFadeL: z.number().default(34),
  scrimFadeR: z.number().default(34),
  scrimFadeT: z.number().default(30),
  scrimFadeB: z.number().default(36),
  scrimOp: z.number().default(0.88),

  scrimW0: z.number().default(132),
  scrimOp0: z.number().default(0.34),
  fScrimIni: z.number().default(12),
  fScrimFim: z.number().default(16),

  railX: z.number().default(104),
  railY1: z.number().default(112),
  railY2: z.number().default(512),
  railW: z.number().default(4),

  saidaW: z.number().default(68),
  saidaH: z.number().default(32),
  saidaY: z.number().default(476),

  travaX1: z.number().default(66),
  travaX2: z.number().default(146),
  travaY: z.number().default(306),
  travaH: z.number().default(20),

  batenteW: z.number().default(5),
  batenteH: z.number().default(36),

  travaEntradaPx: z.number().default(150),

  fTravaEntra: z.number().default(6),

  hasteW: z.number().default(30),
  hasteH: z.number().default(54),

  hasteY0: z.number().default(118),
  hasteFolga: z.number().default(7),

  linhas: z.array(z.string()).default([]),

  linhaF: z.array(z.number()).default([]),

  escreveF: z.number().default(6),
  textoX: z.number().default(176),
  textoW: z.number().default(402),

  textoOffsetY: z.number().default(0),
  corpo: z.number().default(50),
  entrelinha: z.number().default(1.15),
  corTexto: z.string().default("#F2F4F8"),

  fileteX: z.number().default(162),
  fileteW: z.number().default(2),

  fMarca: z.number().default(122),
  marcaF: z.number().default(4),
  marcaOp: z.number().default(0.3),
  pulsoEscala: z.number().default(1.04),

  fSugaIni: z.number().default(166),
  fSugaFim: z.number().default(177),

  corTrilho: z.string().default(KIN.cyan),
  opTrilho: z.number().default(0.4),
  corHaste: z.string().default(KIN.cyan),
  corTrava: z.string().default(KIN.gold),
  shake: z.number().default(2.6),

  aberturaOp: z.number().default(0.8),
  fadeEntradaF: z.number().default(4),
  fadeSaidaF: z.number().default(5),

  geometria: z.enum(["b7", "trilho"]).default("b7"),

  cabecaY0: z.number().default(CABECA.yNasce),
  cabecaBateY: z.number().default(TRAVA.y - TRAVA.h / 2 - 6 - CABECA.h / 2),
  cabecaRecuo: z.number().default(CABECA.recuo),

  fLenteIni: z.number().default(31),
  fLenteFim: z.number().default(45),
  lenteY: z.number().default(103),
  lenteH: z.number().default(110),

  fPlanoIni: z.number().default(55),
  fPlanoFim: z.number().default(67),

  fVerdeIni: z.number().default(92),
  fVerdeFim: z.number().default(104),

  fPulsoFinal: z.number().default(106),
});

export const antesDeAvancarDefaults: z.infer<typeof antesDeAvancarSchema> =
  antesDeAvancarSchema.parse({});

export const MotionAntesDeAvancar: React.FC<z.infer<typeof antesDeAvancarSchema>> = ({
  durF, impactFrame, transparent,
  zonaX, zonaY, zonaW, zonaH,
  scrimX, scrimY, scrimW, scrimH, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, scrimOp,
  scrimW0, scrimOp0, fScrimIni, fScrimFim,
  railX, railY1, railY2, railW, saidaW, saidaH, saidaY,
  travaX1, travaX2, travaY, travaH, batenteW, batenteH, travaEntradaPx, fTravaEntra,
  hasteW, hasteH, hasteY0, hasteFolga,
  linhas, linhaF, escreveF, textoX, textoW, textoOffsetY, corpo, entrelinha, corTexto,
  fileteX, fileteW,
  fMarca, marcaF, marcaOp, pulsoEscala,
  fSugaIni, fSugaFim,
  corTrilho, opTrilho, corHaste, corTrava, shake, aberturaOp, fadeEntradaF, fadeSaidaF,
  geometria, cabecaY0, cabecaBateY, cabecaRecuo,
  fLenteIni, fLenteFim, lenteY, lenteH, fPlanoIni, fPlanoFim,
  fVerdeIni, fVerdeFim, fPulsoFinal,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada =
    fadeEntradaF > 0 ? interpolate(frame, [0, fadeEntradaF], [aberturaOp, 1], clamp) : 1;
  const saida =
    fadeSaidaF > 1 ? interpolate(frame, [durF - 1 - fadeSaidaF, durF - 1], [1, 0], clamp) : 1;
  const fade = entrada * saida;

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake, pulse: 0 });

  const flashCx = travaX2 + 4;
  const flashR = Math.max(56, Math.min(flashCx - zonaX - 8, 150));
  const flashBox = (flashR / 0.66) * 2;

  const scrimAbre = {

    w: interpolate(frame, [fScrimIni, fScrimFim], [scrimW0, scrimW], { ...clamp, easing: OUT }),
    op: interpolate(frame, [fScrimIni, fScrimFim], [scrimOp0, scrimOp], { ...clamp, easing: OUT }),
  };

  const travaDx = interpolate(
    frame,
    [fTravaEntra, impactFrame],
    [-travaEntradaPx, 0],
    { ...clamp, easing: SUCK },
  );
  const travaOp = interpolate(frame, [fTravaEntra, fTravaEntra + 2], [0, 1], clamp);

  const travaEsc = interpolate(
    frame - impactFrame,
    [0, 4, 11],
    [0.92, 1.05, 1],
    { ...clamp, easing: SNAP },
  );
  const travaBlur = Math.min(9, Math.abs(travaDx) / 5);
  const travaW = travaX2 - travaX1;

  const hasteAlvo = travaY - travaH / 2 - hasteFolga - hasteH;
  const hasteDesce = interpolate(
    frame,
    [0, impactFrame],
    [hasteY0, hasteAlvo],
    { ...clamp, easing: SUCK },
  );
  const hasteAnt = interpolate(
    frame - 1,
    [0, impactFrame],
    [hasteY0, hasteAlvo],
    { ...clamp, easing: SUCK },
  );
  const hasteBlur = Math.min(1, Math.abs(hasteDesce - hasteAnt) / 13);
  const salto = interpolate(
    frame - impactFrame,
    [0, 3, 8, 12, 17],
    [0, -24, 0, -9, 0],
    { ...clamp, easing: OUT },
  );
  const hasteY = hasteDesce + (frame >= impactFrame ? salto : 0);

  const railBaixoY = travaY + travaH / 2 + 1;
  const railBaixoH0 = Math.max(0, railY2 - railBaixoY);
  const railBaixoH = interpolate(
    frame,
    [fSugaIni, fSugaFim],
    [railBaixoH0, 0],
    { ...clamp, easing: SUCK },
  );

  const saidaOp = interpolate(frame, [fSugaIni, fSugaIni + 5], [1, 0], { ...clamp, easing: SUCK });
  const sugando = frame > fSugaIni && railBaixoH > 1;

  const alturaLinha = corpo * entrelinha;
  const blocoH = linhas.length * alturaLinha;
  const textoTopo = travaY - blocoH / 2 + textoOffsetY;
  const marca = interpolate(frame, [fMarca, fMarca + marcaF], [0, 1], { ...clamp, easing: OUT });
  const pulso = interpolate(
    frame,
    [fMarca, fMarca + marcaF, fMarca + marcaF + 8],
    [1, pulsoEscala, 1],
    clamp,
  );

  const fPrimeira = linhaF.length ? Math.min(...linhaF) : impactFrame;
  const fUltima = Math.max(
    linhaF.length ? Math.max(...linhaF) + escreveF : impactFrame,
    fPrimeira + 1,
  );
  const filete = interpolate(frame, [fPrimeira, fUltima], [0, 1], { ...clamp, easing: OUT });
  const fileteTopo = travaY - (travaY - textoTopo) * filete;
  const fileteBase = travaY + (textoTopo + blocoH - travaY) * filete;

  if (geometria === "trilho") {
    const GLOW = "url(#u416-glow)";
    const sw = 3;

    const cabecaDesce = interpolate(frame, [0, impactFrame], [cabecaY0, cabecaBateY], {
      ...clamp,
      easing: SUCK,
    });
    const cabecaSalto = interpolate(
      frame - impactFrame,
      [0, 2, 6, 10, 14],
      [0, -cabecaRecuo, -2, -5, 0],
      { ...clamp, easing: OUT },
    );
    const cabecaY = cabecaDesce + (frame >= impactFrame ? cabecaSalto : 0);
    const cabecaEstado =
      frame < impactFrame ? "viva" : frame < impactFrame + 14 ? "batida" : "presa";

    const sugado = interpolate(frame, [fSugaIni, fSugaFim], [0, 1], { ...clamp, easing: SUCK });
    const limiteY = interpolate(sugado, [0, 1], [RAIL.y2, TRAVA.y], clamp);
    const saidaP = interpolate(frame, [fSugaIni, fSugaIni + 5], [1, 0], { ...clamp, easing: SUCK });

    const lenteP = interpolate(frame, [fLenteIni, fLenteFim], [0, 1], { ...clamp, easing: OUT });
    const planoP = interpolate(frame, [fPlanoIni, fPlanoFim], [0, 1], { ...clamp, easing: OUT });
    const verdeP = interpolate(frame, [fVerdeIni, fVerdeFim], [0, 1], clamp);
    const travaEstado = verdeP > 0 ? "aprovada" : frame >= impactFrame ? "cravada" : "voando";

    const pulsoFim = interpolate(
      frame,
      [fPulsoFinal, fPulsoFinal + 4, fPulsoFinal + 10],
      [1, 1.03, 1],
      clamp,
    );
    const flashCxL = TRAVA.x2 + 4;
    const flashRL = Math.max(56, Math.min(BERCO.w - flashCxL - 8, 138));
    const flashBoxL = (flashRL / 0.66) * 2;

    return (
      <AbsoluteFill style={{ backgroundColor: transparent ? undefined : KIN.bg }}>
        <div
          style={{
            position: "absolute",
            left: zonaX,
            top: zonaY,
            width: zonaW,
            height: zonaH,
            overflow: "hidden",
            opacity: fade,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: zonaW,
              height: zonaH,
              transform: `translate(${shakeX}px, ${shakeY}px)`,
            }}
          >
            <ScrimBox
              x={scrimX}
              y={scrimY}
              w={scrimW}
              h={scrimH}
              fadeL={scrimFadeL}
              fadeR={scrimFadeR}
              fadeT={scrimFadeT}
              fadeB={scrimFadeB}
              op={scrimOp}
            />
            <svg
              width={zonaW}
              height={zonaH}
              viewBox={`0 0 ${BERCO.w} ${BERCO.h}`}
              style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
            >
              <TrilhoDefs id="u416" />
              <Trilho estado="entalhado" feito={1} sugado={sugado} sw={RAIL.w} glow={GLOW} />
              <EntalhesPecas limiteY={limiteY} sw={ENTALHES.h} glow={GLOW} />
              <Saida p={saidaP} sw={sw} glow={GLOW} />
              <g
                transform={`translate(${RAIL.x} ${TRAVA.y}) scale(${pulsoFim}) translate(${-RAIL.x} ${-TRAVA.y})`}
              >
                {planoP > 0.01 && <PlanoTracejado p={planoP} sw={2.5} glow={GLOW} />}
                {lenteP > 0.01 && (
                  <Lente y={lenteY} h={lenteH} p={lenteP} sw={2.5} glow={GLOW} />
                )}
                <Cabeca
                  y={cabecaY}
                  estado={cabecaEstado}
                  resp={respiro(frame, fps)}
                  sw={sw}
                  glow={GLOW}
                />
                <TravaPeca
                  dx={travaDx}
                  estado={travaEstado}
                  p={verdeP}
                  sw={sw}
                  glow={GLOW}
                  op={travaOp}
                />
              </g>
            </svg>

            {flash > 0.004 ? (
              <div
                style={{
                  position: "absolute",
                  left: (flashCxL - flashBoxL / 2) * (zonaW / BERCO.w),
                  top: (TRAVA.y - flashBoxL / 2) * (zonaH / BERCO.h),
                  width: flashBoxL * (zonaW / BERCO.w),
                  height: flashBoxL * (zonaH / BERCO.h),
                  background:
                    "radial-gradient(50% 50% at 50% 50%, rgba(255,231,178,0.95), rgba(255,194,75,0) 66%)",
                  opacity: flash,
                  pointerEvents: "none",
                }}
              />
            ) : null}

            <div
              style={{
                position: "absolute",
                left: TRAVA.x2 * (zonaW / BERCO.w),
                top: TRAVA.y * (zonaH / BERCO.h),
                width: 0,
                height: 0,
              }}
            >
              <Ricochet
                frame={frame}
                fps={fps}
                impactFrame={impactFrame}
                colors={[COR.trava, COR.cabeca]}
                count={12}
                spread={18}
              />
            </div>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? undefined : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: zonaX,
          top: zonaY,
          width: zonaW,
          height: zonaH,
          overflow: "hidden",
          opacity: fade,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -zonaX,
            top: -zonaY,
            width: 1920,
            height: 1080,
            transform: `translate(${shakeX}px, ${shakeY}px)`,
          }}
        >
          <ScrimBox
            x={scrimX}
            y={scrimY}
            w={scrimAbre.w}
            h={scrimH}
            fadeL={scrimFadeL}
            fadeR={scrimFadeR}
            fadeT={scrimFadeT}
            fadeB={scrimFadeB}
            op={scrimAbre.op}
          />

          <div
            style={{
              position: "absolute",
              left: railX - railW / 2,
              top: railY1,
              width: railW,
              height: Math.max(0, travaY - railY1),
              background: corTrilho,
              opacity: opTrilho,
            }}
          />
          {railBaixoH > 0.5 ? (
            <div
              style={{
                position: "absolute",
                left: railX - railW / 2,
                top: railBaixoY,
                width: railW,
                height: railBaixoH,
                background: corTrilho,
                opacity: opTrilho,
              }}
            />
          ) : null}
          {sugando ? (
            <div
              style={{
                position: "absolute",
                left: railX - 6,
                top: railBaixoY + railBaixoH - 6,
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: corHaste,
                boxShadow: `0 0 16px ${corHaste}, 0 0 34px ${corHaste}88`,
              }}
            />
          ) : null}

          {saidaOp > 0.01 ? (
            <div style={{ position: "absolute", left: railX, top: saidaY, opacity: opTrilho * saidaOp }}>
              {[-1, 1].map((lado) => (
                <div
                  key={lado}
                  style={{
                    position: "absolute",
                    left: lado < 0 ? -saidaW / 2 : 0,
                    top: 0,
                    width: saidaW / 2,
                    height: railW,
                    background: corTrilho,
                    transformOrigin: lado < 0 ? "0% 50%" : "100% 50%",
                    transform: `rotate(${lado * Math.atan2(saidaH, saidaW / 2) * (180 / Math.PI)}deg)`,
                  }}
                />
              ))}
            </div>
          ) : null}

          <div
            style={{
              position: "absolute",
              left: railX - hasteW / 2,
              top: hasteY,
              width: hasteW,
              height: hasteH,
              background: corHaste,
              boxShadow: `0 0 18px ${corHaste}aa, 0 0 44px ${corHaste}55`,
              filter: hasteBlur > 0.04 ? `blur(${(hasteBlur * 4.5).toFixed(2)}px)` : undefined,
            }}
          />

          {filete > 0.01 ? (
            <>
              <div
                style={{
                  position: "absolute",
                  left: travaX2,
                  top: travaY - fileteW / 2,
                  width: Math.max(0, fileteX - travaX2),
                  height: fileteW,
                  background: corTrava,
                  opacity: 0.8,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: fileteX,
                  top: fileteTopo,
                  width: fileteW,
                  height: Math.max(0, fileteBase - fileteTopo),
                  background: corTrava,
                  opacity: 0.8,
                }}
              />
            </>
          ) : null}

          <div
            style={{
              position: "absolute",
              left: travaX1,
              top: travaY - travaH / 2,
              width: travaW,
              height: travaH,
              background: corTrava,
              boxShadow: `0 0 20px ${corTrava}bb, 0 0 52px ${corTrava}55`,
              opacity: travaOp,
              transform: `translateX(${travaDx}px) scaleX(${travaEsc})`,
              transformOrigin: "100% 50%",
              filter: travaBlur > 0.3 ? `blur(${travaBlur.toFixed(2)}px)` : undefined,
            }}
          >
            {[0, 1].map((i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: i === 0 ? 0 : travaW - batenteW,
                  top: travaH / 2 - batenteH / 2,
                  width: batenteW,
                  height: batenteH,
                  background: corTrava,
                }}
              />
            ))}
          </div>

          <div
            style={{
              position: "absolute",
              left: textoX,
              top: textoTopo,
              width: textoW,
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: corpo,
              lineHeight: `${alturaLinha}px`,
              color: corTexto,
              letterSpacing: "-0.012em",
              textShadow: "0 2px 12px rgba(0,0,0,0.85)",
              transform: `scale(${pulso})`,
              transformOrigin: "50% 50%",
            }}
          >
            {linhas.map((txt, i) => {
              const f0 = linhaF[i] ?? impactFrame;
              const p = interpolate(frame, [f0, f0 + escreveF], [0, 1], { ...clamp, easing: OUT });
              if (p <= 0) return <div key={i} style={{ height: alturaLinha }} />;
              const sobe = interpolate(frame, [f0, f0 + escreveF], [10, 0], {
                ...clamp,
                easing: SNAP,
              });
              return (
                <div key={i} style={{ height: alturaLinha }}>
                  <span
                    style={{
                      display: "inline-block",
                      transform: `translateY(${sobe.toFixed(2)}px)`,
                      clipPath: `inset(-14% ${((1 - p) * 100).toFixed(2)}% -20% -2%)`,
                      backgroundImage: `linear-gradient(rgba(255,194,75,${marcaOp}), rgba(255,194,75,${marcaOp}))`,
                      backgroundRepeat: "no-repeat",
                      backgroundSize: `${(marca * 100).toFixed(2)}% 56%`,
                      backgroundPosition: "0 88%",
                    }}
                  >
                    {txt}
                  </span>
                </div>
              );
            })}
          </div>

          {flash > 0.004 ? (
            <div
              style={{
                position: "absolute",
                left: flashCx - flashBox / 2,
                top: travaY - flashBox / 2,
                width: flashBox,
                height: flashBox,
                background:
                  "radial-gradient(50% 50% at 50% 50%, rgba(255,231,178,0.95), rgba(255,194,75,0) 66%)",
                opacity: flash,
                pointerEvents: "none",
              }}
            />
          ) : null}

          <div style={{ position: "absolute", left: travaX2, top: travaY, width: 0, height: 0 }}>
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={impactFrame}
              colors={[corTrava, corHaste]}
              count={12}
              spread={20}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
