import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { PlacaDeBotoes, Prensa, slotsPlaca, TdhDefs } from "./telinhaDosHackers";

export const cliqueEComandoSaoOMesmoSchema = z.object({
  durF: z.number().int().default(300),
  transparent: z.boolean().default(true),

  impactFrame: z.number().int().default(12),
  bDownload: z.number().int().default(54),
  bArquivo: z.number().int().default(88),
  bCongela: z.number().int().default(139),
  bMandando: z.number().int().default(187),
  bComputador: z.number().int().default(214),
  bComando: z.number().int().default(249),
  bFunde: z.number().int().default(266),
  desmontaF: z.number().int().default(282),
  desmontaDur: z.number().int().default(12),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(8),
  nasceF: z.number().int().default(10),
  viajaF: z.number().int().default(17),
  rearmaF: z.number().int().default(16),

  cx: z.number().default(1654),

  cy: z.number().default(290),
  prensaW: z.number().default(180),

  prensaH: z.number().default(80),
  placaW: z.number().default(240),
  placaH: z.number().default(180),
  placaGap: z.number().default(3),
  botaoIdx: z.number().int().default(12),

  botaoRecuo: z.number().default(0.45),

  placaRecuo: z.number().default(0.4),

  placaPiso: z.number().default(0.5),
  meioCurso: z.number().default(0.5),
  compressao: z.number().default(8),
  pacoteW: z.number().default(64),
  pacoteH: z.number().default(42),
  pacoteSaiX: z.number().default(58),
  pacoteX: z.number().default(140),
  pacoteY: z.number().default(-48),
  alvoR: z.number().default(22),
  alvoAlturaF: z.number().default(92),
  linhaX0: z.number().default(1495),
  linhaGap: z.number().default(4),
  glifoAlt: z.number().default(5),
  glifoLarguras: z.array(z.number()).default([8, 13, 18]),
  nGlifos: z.number().int().default(6),

  sombraDir: z.number().default(0),

  sombraBaixo: z.number().default(34),

  sombraCima: z.number().default(30),

  chapaSaia: z.number().default(18),
  scrimOp: z.number().default(0.98),
  scrimBlur: z.number().default(9),
  scrimSlope: z.number().default(3.4),
  scrimCor: z.string().default("#07090E"),
  chapaOp: z.number().default(0.93),

  zonaX: z.number().default(1450),
  zonaY: z.number().default(0),
  zonaW: z.number().default(406),
  zonaH: z.number().default(450),

  shake: z.number().default(3),
  pulse: z.number().default(0.12),
  flashR: z.number().default(96),
  ricochete: z.number().int().default(12),
  ricocheteSpread: z.number().default(34),

  corMolde: z.string().default(KIN.cyan),
  corPacote: z.string().default(KIN.gold),
  corComando: z.string().default(KIN.green),
  corAlvo: z.string().default(KIN.paper),
});
export const cliqueEComandoSaoOMesmoDefaults: z.infer<typeof cliqueEComandoSaoOMesmoSchema> =
  cliqueEComandoSaoOMesmoSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const rico = (frame: number, em: number, amp: number, vida = 16) => {
  const d = frame - em;
  if (d < 0 || d > vida) return 0;
  return Math.sin(d * 0.78) * amp * (1 - d / vida);
};

export const MotionCliqueEComandoSaoOMesmo: React.FC<
  z.infer<typeof cliqueEComandoSaoOMesmoSchema>
> = ({
  durF, transparent,
  impactFrame, bDownload, bArquivo, bCongela, bMandando, bComputador, bComando, bFunde,
  desmontaF, desmontaDur, fadeInF, fadeOutF, nasceF, viajaF, rearmaF,
  cx, cy, prensaW, prensaH, placaW, placaH, placaGap, botaoIdx, botaoRecuo, placaRecuo, placaPiso,
  meioCurso, compressao,
  pacoteW, pacoteH, pacoteSaiX, pacoteX, pacoteY, alvoR, alvoAlturaF,
  linhaX0, linhaGap, glifoAlt, glifoLarguras, nGlifos,
  sombraDir, sombraBaixo, sombraCima, chapaSaia, scrimOp, scrimBlur, scrimSlope, scrimCor, chapaOp,
  zonaX, zonaY, zonaW, zonaH,
  shake, pulse, flashR, ricochete, ricocheteSpread,
  corMolde, corPacote, corComando, corAlvo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u608";
  const glow = `url(#${uid}-glow)`;

  const impTrava = useImpact(frame, fps, impactFrame, { shake: shake * 0.4, pulse: 0.05, flashDur: 5 });
  const impClique = useImpact(frame, fps, bDownload, { shake: shake * 0.5, pulse: 0.06, flashDur: 5 });
  const impFunde = useImpact(frame, fps, bFunde, { shake, pulse });
  const shakeX = impTrava.shakeX + impClique.shakeX + impFunde.shakeX;
  const shakeY = impTrava.shakeY + impClique.shakeY + impFunde.shakeY;

  const entra = ip(frame, [0, fadeInF], [0, 1]);
  const sai = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const fade = entra * sai;
  const desmonta = 1 - ip(frame, [desmontaF, desmontaF + desmontaDur], [0, 1], OUT);

  const HASTE_LEN = prensaH * 0.52;
  const HASTE_PLACA = 12;

  const topoDaHaste = (curso: number) =>
    -prensaH / 2 - HASTE_PLACA - (HASTE_LEN - HASTE_PLACA) * (1 - curso);
  const ancoraB = prensaH / 2 + HASTE_LEN + HASTE_PLACA;

  const hasteCapW = prensaW * 0.44 * 0.62 + 12;

  const gesto = (at: number) => {
    const base = ip(frame, [at - 5, at], [0, 1], SNAP);
    const k = Math.max(0, base + 0.12 * rico(frame, at, 1));
    return { curso: meioCurso * k, comp: compressao * k };
  };
  const rearma = ip(frame, [bCongela, bCongela + rearmaF], [0, 1], OUT);
  const gCima = gesto(bDownload);
  const gBaixo = gesto(bComputador);
  const cursoCima = gCima.curso * (1 - rearma);
  const cursoBaixo = gBaixo.curso;
  const compBody = gCima.comp * (1 - rearma) + gBaixo.comp;

  const pacoteEm = (at: number) => {
    const voa = ip(frame, [at, at + viajaF], [0, 1], SUCK);
    const x = pacoteSaiX + (pacoteX - pacoteSaiX) * voa + rico(frame, at + viajaF, 4, 14);
    const y = pacoteY * voa;
    const esc = ip(frame, [at - 3, at + 7], [0.42, 1], OUT);
    return { x: cx + x, y: cy + y, esc, vivo: frame >= at - 3 };
  };
  const p1 = pacoteEm(bArquivo);
  const p2 = pacoteEm(bComando);

  const congela = ip(frame, [bCongela, bCongela + 8], [0, 1], OUT);
  const fundiu = ip(frame, [bFunde, bFunde + 6], [0, 1], OUT);
  const pousoX = cx + pacoteX;
  const pousoY = cy + pacoteY;

  const anelRMax =
    Math.min(pousoX - zonaX, zonaX + zonaW - pousoX, pousoY - zonaY, zonaY + zonaH - pousoY) - 6;

  const placaDesce = ip(frame, [4, impactFrame], [-78, 0], SNAP) + rico(frame, impactFrame, 3.4);
  const placaP = ip(frame, [4, impactFrame], [0, 1], OUT);
  const placaCy = cy + topoDaHaste(cursoCima) - placaH / 2 - placaGap + placaDesce;

  const placaFio =
    1 -
    placaRecuo * ip(frame, [bDownload + 12, bDownload + 28], [0, 1], OUT) -
    Math.max(0, 1 - placaRecuo - placaPiso) * ip(frame, [bCongela, bCongela + 14], [0, 1], OUT);
  const chapaVida = placaP * desmonta;

  const chapaTopo = zonaY - 20;
  const chapaBase = placaCy + placaH / 2 + chapaSaia;
  const slot = slotsPlaca(placaW, placaH)[
    Math.max(0, Math.min(13, Math.round(botaoIdx)))
  ]!;
  const botaoX = cx + slot.u;
  const botaoY = placaCy + slot.v;

  const botaoAceso =
    ip(frame, [bDownload - 8, bDownload], [0, 1], SNAP) *
    (1 - botaoRecuo * ip(frame, [bDownload + 12, bDownload + 28], [0, 1], OUT));
  const press = ip(frame, [bDownload, bDownload + 2.5, bDownload + 5], [0, 1, 0]);

  const alvoDesce = ip(frame, [bDownload - 8, bDownload], [alvoAlturaF, 0], SUCK);
  const alvoOp =
    ip(frame, [bDownload - 10, bDownload - 5], [0, 1]) *
    (1 - ip(frame, [bDownload + 8, bDownload + 22], [0, 1], OUT));
  const alvoK = 1 - 0.18 * press;

  const engate = cx - prensaW * 0.44 * 0.62;
  const linhaY = cy + ancoraB;
  const glifos = (() => {
    const out: { x: number; w: number }[] = [];
    let gx = linhaX0;
    for (let i = 0; i < Math.max(0, nGlifos); i++) {
      const w = glifoLarguras[i % Math.max(1, glifoLarguras.length)] ?? 12;
      out.push({ x: gx, w });
      gx += w + linhaGap;
    }
    return out;
  })();
  const cabeca = ip(frame, [bMandando - 26, bMandando], [linhaX0 - 12, engate], OUT);
  const puxa = ip(frame, [bComputador - 10, bComputador], [linhaX0 - 40, engate + 40], SUCK);
  const linhaOp = ip(frame, [bMandando - 26, bMandando - 18], [0, 1]) * desmonta;
  const baixoAceso = ip(frame, [bMandando - 3, bMandando + 4], [0, 1], OUT);

  const trava = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const flashX = trava(cx, zonaX + flashR * 0.4, zonaX + zonaW - flashR * 0.4);
  const flashY = trava(cy, zonaY + flashR * 0.4, zonaY + zonaH - flashR * 0.4);

  const Pacote: React.FC<{
    x: number; y: number; esc: number; materia: number; op: number; verde: number; aceso?: number;
  }> = ({ x, y, esc, materia, op, verde, aceso = 0 }) => (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${esc.toFixed(3)})`} opacity={op}>
      <rect
        x={-pacoteW / 2} y={-pacoteH / 2} width={pacoteW} height={pacoteH} rx={5}
        fill={KIN.bg} fillOpacity={0.88}
      />
      <rect
        x={-pacoteW / 2} y={-pacoteH / 2} width={pacoteW} height={pacoteH} rx={5}
        fill={corPacote} fillOpacity={(0.24 + 0.26 * aceso) * materia}
        stroke={verde > 0.02 ? corComando : corPacote} strokeWidth={2.8}
        strokeOpacity={0.45 + 0.55 * materia} filter={glow}
      />
      <path
        d={`M0 ${-pacoteH / 2} V ${pacoteH / 2} M ${-pacoteW / 2} 0 H ${pacoteW / 2}`}
        stroke={verde > 0.02 ? corComando : corPacote} strokeWidth={2}
        strokeOpacity={(0.4 + 0.5 * materia) * 0.9} fill="none"
      />
    </g>
  );

  const chapa = (
    <rect
      x={cx - placaW / 2} y={chapaTopo} width={placaW} height={chapaBase - chapaTopo} rx={7}
      fill={KIN.bg} fillOpacity={chapaOp}
    />
  );

  const sombra = (
    <>
      <rect
        x={cx - placaW / 2} y={chapaTopo} width={placaW} height={chapaBase - chapaTopo} rx={7}
        fill={scrimCor} opacity={chapaVida}
      />
      <rect
        x={cx - prensaW / 2} y={cy - prensaH / 2 - Math.max(0, sombraCima)}
        width={prensaW + Math.max(0, sombraDir)}
        height={prensaH + Math.max(0, sombraCima) + Math.max(0, sombraBaixo)} rx={6}
        fill={scrimCor} opacity={desmonta}
      />
      <rect
        x={cx - hasteCapW} y={cy + prensaH / 2 - 10}
        width={hasteCapW * 2} height={ancoraB + 11 - (prensaH / 2 - 10)}
        rx={11} fill={scrimCor} opacity={desmonta}
      />
      <line
        x1={cx} y1={cy - prensaH / 2 - HASTE_LEN - HASTE_PLACA} x2={cx} y2={cy + ancoraB - 6}
        stroke={scrimCor} strokeWidth={30} strokeLinecap="round" opacity={desmonta}
      />
      {frame >= bMandando - 26 ? (
        <line
          x1={linhaX0 - 6} y1={linhaY} x2={engate} y2={linhaY}
          stroke={scrimCor} strokeWidth={24} strokeLinecap="round" opacity={linhaOp}
        />
      ) : null}
      {p1.vivo ? (
        <rect
          x={(fundiu > 0 ? pousoX : p1.x) - pacoteW * 0.57}
          y={(fundiu > 0 ? pousoY : p1.y) - pacoteH * 0.61}
          width={pacoteW * 1.14} height={pacoteH * 1.22} rx={7} fill={scrimCor}
        />
      ) : null}
      {p2.vivo && fundiu < 1 ? (
        <rect
          x={p2.x - pacoteW * 0.57} y={p2.y - pacoteH * 0.61}
          width={pacoteW * 1.14} height={pacoteH * 1.22} rx={7} fill={scrimCor}
        />
      ) : null}
    </>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <TdhDefs id={uid} />
          <filter id={`${uid}-sombra`} x="-30%" y="-25%" width="160%" height="150%">
            <feGaussianBlur stdDeviation={scrimBlur} />
            <feComponentTransfer>
              <feFuncA type="linear" slope={scrimSlope} />
            </feComponentTransfer>
          </filter>
          <clipPath id={`${uid}-zona`}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <radialGradient id={`${uid}-fl`}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g clipPath={`url(#${uid}-zona)`}>
          <g transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
            <g filter={`url(#${uid}-sombra)`} opacity={scrimOp * fade}>{sombra}</g>

            <g opacity={fade}>
              <g opacity={chapaVida}>{chapa}</g>
              <g opacity={placaFio * chapaVida}>
                <PlacaDeBotoes
                  cx={cx} cy={placaCy} w={placaW} h={placaH} estado="pagina" uid={`${uid}-pg`}
                  p={placaP} botaoAceso={botaoAceso} botaoIdx={botaoIdx} press={press} glow={glow}
                />
              </g>

              <g opacity={desmonta} transform={`translate(${cx} ${cy})`}>
                <Prensa
                  cx={0} cy={0} w={prensaW} h={prensaH}
                  p={ip(frame, [2, 2 + nasceF], [0, 1], OUT)}
                  hastes={[cursoCima, cursoBaixo]}
                  compressao={compBody}
                  baixoAceso={baixoAceso}
                  cor={corMolde}
                  glow={glow}
                />
              </g>

              {alvoOp > 0.01 ? (
                <g
                  transform={`translate(${botaoX.toFixed(1)} ${(botaoY - alvoDesce).toFixed(1)}) scale(${alvoK.toFixed(3)})`}
                  opacity={alvoOp}
                >
                  <circle r={alvoR} fill="none" stroke={corAlvo} strokeWidth={3} filter={glow} />
                  <circle r={alvoR * 0.28} fill={corAlvo} fillOpacity={0.85} />
                  {[0, 90, 180, 270].map((a) => (
                    <line
                      key={a} x1={0} y1={-alvoR - 9} x2={0} y2={-alvoR - 2}
                      stroke={corAlvo} strokeWidth={3} strokeLinecap="round"
                      transform={`rotate(${a})`}
                    />
                  ))}
                </g>
              ) : null}

              {frame === bDownload + 2 ? (
                <circle cx={botaoX} cy={botaoY} r={alvoR * 2.4} fill={`url(#${uid}-fl)`} opacity={0.9} />
              ) : null}

              {frame >= bMandando - 26 ? (
                <g opacity={linhaOp}>
                  {glifos.map((g, i) => {
                    const nasceu = ip(cabeca, [g.x, g.x + g.w + 6], [0, 1]);
                    if (nasceu <= 0.02) return null;
                    const brilho =
                      frame > bComputador - 12 && frame < bComputador + 8
                        ? Math.max(0, 1 - Math.abs(g.x + g.w / 2 - puxa) / 30)
                        : 0;
                    return (
                      <rect
                        key={i}
                        x={g.x} y={linhaY - glifoAlt / 2} width={g.w * nasceu} height={glifoAlt}
                        rx={glifoAlt / 2} fill={corComando}
                        fillOpacity={(0.62 + 0.38 * brilho) * nasceu}
                        filter={brilho > 0.3 ? glow : undefined}
                      />
                    );
                  })}
                  {cabeca > engate - 26 ? (
                    <g opacity={baixoAceso}>
                      <line
                        x1={engate - 22} y1={linhaY} x2={engate} y2={linhaY}
                        stroke={corComando} strokeWidth={glifoAlt} strokeLinecap="round" filter={glow}
                      />
                      <circle cx={engate} cy={linhaY} r={7 + 3 * Math.abs(Math.sin(frame * 0.2))}
                              fill="none" stroke={corComando} strokeWidth={2.4} filter={glow} />
                    </g>
                  ) : null}
                </g>
              ) : null}

              {p1.vivo ? (
                <Pacote
                  x={fundiu > 0 ? pousoX : p1.x}
                  y={fundiu > 0 ? pousoY : p1.y}
                  esc={p1.esc * (1 + impFunde.pulse * fundiu)}
                  materia={fundiu > 0 ? fundiu : 1 - 0.55 * congela}
                  op={1 - 0.55 * congela * (1 - fundiu)}
                  verde={fundiu > 0 ? 1 - ip(frame, [bFunde + 6, bFunde + 20], [0, 1], OUT) : 0}
                  aceso={fundiu}
                />
              ) : null}
              {p2.vivo && fundiu < 1 ? (
                <Pacote x={p2.x} y={p2.y} esc={p2.esc} materia={1} op={1} verde={0} />
              ) : null}

              {frame >= bFunde && frame < bFunde + 22 ? (
                <circle
                  cx={pousoX} cy={pousoY}
                  r={Math.min(anelRMax, ip(frame, [bFunde, bFunde + 22], [pacoteW * 0.34, pacoteW * 1.35], OUT))}
                  fill="none" stroke={corComando}
                  strokeWidth={ip(frame, [bFunde, bFunde + 22], [5, 1])}
                  opacity={ip(frame, [bFunde, bFunde + 22], [0.95, 0])}
                  filter={glow}
                />
              ) : null}

              {impFunde.flash > 0.004 ? (
                <circle cx={flashX} cy={flashY} r={flashR} fill={`url(#${uid}-fl)`}
                        opacity={impFunde.flash * 1.9} />
              ) : null}
            </g>
          </g>
        </g>
      </svg>

      {frame >= bFunde && frame < bFunde + 26 ? (
        <div
          style={{
            position: "absolute", left: pousoX - 60, top: pousoY - 60,
            width: 120, height: 120, overflow: "hidden", opacity: fade, pointerEvents: "none",
          }}
        >
          <Ricochet
            frame={frame} fps={fps} impactFrame={bFunde}
            colors={[corPacote, corComando]} count={ricochete} spread={ricocheteSpread}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
