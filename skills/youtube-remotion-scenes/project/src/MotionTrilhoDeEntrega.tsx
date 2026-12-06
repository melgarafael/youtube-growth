import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK } from "./fx";
import { Posto, Traco, Trilho, TRILHO, useFade } from "./kitAgenda";

export const trilhoEntregaSchema = z.object({
  durF: z.number().default(226),
  impactFrame: z.number().default(33),
  estado: z.enum(["entregando", "rodando"]).default("entregando"),
  transparent: z.boolean().optional(),

  anchor: z.string().default("240,876,1220,984"),
  fadeOutF: z.number().default(11),
  scrimIntensity: z.number().default(0.88),
  scrimRxPct: z.number().default(62),
  scrimRyPct: z.number().default(150),

  trilhoX: z.number().default(TRILHO.trilhoXe09),
  trilhoY: z.number().default(TRILHO.trilhoYe09),
  trilhoW: z.number().default(TRILHO.trilhoW),
  trilhoStroke: z.number().default(TRILHO.stroke),
  postos: z.number().default(8),
  postoXs: z.array(z.number()).default([...TRILHO.postosXe09]),
  marcaH: z.number().default(TRILHO.marcaH),

  encomendaW: z.number().default(132),
  encomendaH: z.number().default(54),
  corEncomenda: z.string().default(KIN.cyan),
  pipsN: z.number().default(8),
  pipD: z.number().default(TRILHO.pipD),
  corPip: z.string().default(KIN.gold),
  ligacaoStroke: z.number().default(2),
  corLigacao: z.string().default(KIN.cyan),
  trafegoD: z.number().default(6),
  fabricaDeF: z.number().default(184),
  fabricaCadenciaF: z.number().default(6),
  pecaW: z.number().default(24),
  pecaH: z.number().default(14),
  pilhaX: z.number().default(870),
  corPeca: z.string().default(KIN.gold),

  rotulos: z.array(z.string()).default([]),

  cascaAberta: z.boolean().default(false),
  cascaOpacidade: z.number().default(0.45),
  corCasca: z.string().default(KIN.cyan),
  linhaTrabalhoH: z.number().default(8),
  linhaTrabalhoVelPxF: z.number().default(22),
  corLinhaTrabalho: z.string().default(KIN.green),
  rastroPx: z.number().default(90),
  camadasIniciais: z.number().default(6),
  camadasNovas: z.number().default(2),
  descargaSobeP: z.number().default(70),
});
type Props = z.infer<typeof trilhoEntregaSchema>;

export const trilhoEntregaDefaults: Props = trilhoEntregaSchema.parse({});

const F_TRILHO_DES = 8;
const F_ENCOMENDA = 12;
const D_VOO = 25;
const F_LIGACAO = 89;
const F_TRAFEGO = 130;
const BREAK_X = 225;

const BUS_Y = 88;
const PILHA_COLS = 3;
const F_LINHA = 12;
const F_CAMADAS_NOVAS = 26;
const F_FECHA = 52;

const clampn = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const MotionTrilhoDeEntrega: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(p.durF, p.fadeOutF);

  const [zx, zy, zx2, zy2] = p.anchor.split(",").map(Number);
  const ZW = zx2 - zx;
  const ZH = zy2 - zy;
  const xs = p.postoXs.slice(0, p.postos);
  const ty = p.trilhoY;
  const rodando = p.estado === "rodando";

  const rampX = 40 / ZW;

  const rampY = 14 / ZH;
  const scrim = (
    <>
      <defs>
        <linearGradient id="te-gx" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset={rampX} stopColor="#fff" stopOpacity="1" />
          <stop offset={1 - rampX} stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="te-gy" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset={rampY} stopColor="#fff" stopOpacity="1" />
          <stop offset={1 - rampY} stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="te-my">
          <rect width={ZW} height={ZH} fill="url(#te-gy)" />
        </mask>
        <mask id="te-mx">
          <rect width={ZW} height={ZH} fill="url(#te-gx)" mask="url(#te-my)" />
        </mask>
      </defs>
      <rect width={ZW} height={ZH} fill="#07090E" opacity={p.scrimIntensity} mask="url(#te-mx)" />
    </>
  );

  const pTrilho = rodando ? 1 : interpolate(frame, [0, F_TRILHO_DES], [0, 1], clamp);

  const fRompe = Math.max(p.impactFrame, F_ENCOMENDA + 1);
  const encEm = (f: number) => interpolate(f, [F_ENCOMENDA, fRompe], [-200, BREAK_X], { ...clamp, easing: OUT });
  const encX = encEm(frame);
  const encVel = Math.abs(encX - encEm(frame - 1));
  const encViva = !rodando && frame >= F_ENCOMENDA && frame < p.impactFrame + 4;

  const abre = rodando ? 1 : interpolate(frame - p.impactFrame, [0, 4], [0, 1], clamp);
  const cascaOp = rodando
    ? p.cascaOpacidade
    : p.cascaOpacidade * interpolate(frame - p.impactFrame, [0, 4, 26, 46], [0, 1, 0.55, 0], clamp);

  const landF = (i: number) => p.impactFrame + D_VOO + i;
  const voo = (i: number) => interpolate(frame, [p.impactFrame, landF(i)], [0, 1], { ...clamp, easing: SUCK });
  const pousado = (i: number) =>
    spring({ frame: frame - landF(i), fps, config: { damping: 11, mass: 0.5, stiffness: 220 } });

  const pipVivo = (i: number) => !rodando && frame >= p.impactFrame && frame < landF(i);
  const arco = (i: number) => (i % 2 ? -1 : 1) * (26 + (i % 3) * 8);

  const pLig = rodando ? 1 : interpolate(frame, [F_LIGACAO, F_LIGACAO + 8], [0, 1], clamp);
  const busX1 = xs[0];
  const busX2 = xs[xs.length - 1];

  const NPECAS = 6;
  const pecas = Array.from({ length: NPECAS }, (_, k) => {
    const sai = p.fabricaDeF + k * p.fabricaCadenciaF;
    const chega = sai + 10;
    const origem = xs[(k * 3 + 1) % xs.length];
    const t = interpolate(frame, [sai, chega], [0, 1], { ...clamp, easing: SUCK });
    return { k, sai, chega, origem, t, voando: frame >= sai && frame < chega, posto: frame >= chega };
  });
  const naPilhaE09 = pecas.filter((x) => x.posto).length;

  const cabeca = p.trilhoX + 26 + (frame - F_LINHA) * p.linhaTrabalhoVelPxF;
  const linhaViva = rodando && frame >= F_LINHA;
  const passouEm = (x: number) => (rodando ? (x - p.trilhoX - 26) / p.linhaTrabalhoVelPxF + F_LINHA : Infinity);
  const camadas = rodando
    ? p.camadasIniciais + Math.round(interpolate(frame, [F_CAMADAS_NOVAS, F_CAMADAS_NOVAS + 10], [0, p.camadasNovas], clamp))
    : naPilhaE09;
  const fechou = spring({ frame: frame - F_FECHA, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } });
  const acende = rodando ? interpolate(frame - F_FECHA, [0, 3, 9], [0, 1, 0.72], clamp) : 0;
  const acendeWipe = rodando ? interpolate(frame - F_FECHA, [0, 4], [0, 1], clamp) : 0;

  const shakeMax = rodando ? 3.0 : 3.4;
  const amt = interpolate(frame - p.impactFrame, [0, 7], [shakeMax, 0], clamp);
  const on = frame >= p.impactFrame && frame < p.impactFrame + 7;
  const shakeX = on ? Math.sin(frame * 3.1) * amt : 0;
  const shakeY = on ? Math.cos(frame * 2.7) * amt : 0;
  const flash = interpolate(frame - p.impactFrame, [-1, 0, 2, 8], [0, 0.16, rodando ? 0.36 : 0.42, 0], clamp);
  const flashX = rodando ? p.trilhoX + 46 : BREAK_X;

  const slot = (j: number) => ({
    x: p.pilhaX + (j % PILHA_COLS) * (p.pecaW + 3),
    y: ty - 4 - Math.floor(j / PILHA_COLS) * (p.pecaH + 2) - p.pecaH,
  });

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <div style={{ position: "absolute", left: zx, top: zy, width: ZW, height: ZH, overflow: "hidden" }}>
        <svg width={ZW} height={ZH} viewBox={`0 0 ${ZW} ${ZH}`} style={{ display: "block" }}>
          {scrim}
          <g mask="url(#te-mx)">
          <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
            {flash > 0.01 && (
              <>
                <defs>
                  <radialGradient id="te-flash">
                    <stop offset="0" stopColor={rodando ? p.corLinhaTrabalho : p.corPip} stopOpacity={flash} />
                    <stop offset="1" stopColor={rodando ? p.corLinhaTrabalho : p.corPip} stopOpacity="0" />
                  </radialGradient>
                </defs>
                <ellipse cx={flashX} cy={ty} rx={170} ry={70} fill="url(#te-flash)" />
              </>
            )}

            <Trilho
              x1={p.trilhoX}
              x2={p.trilhoX + p.trilhoW}
              y={ty}
              marcasX={xs}
              p={pTrilho}
              stroke={p.trilhoStroke}
              marcaH={p.marcaH}
            />

            {!rodando &&
              xs.map((x, i) => {
                const d = interpolate(frame - landF(i), [0, 2, 8], [0, 4, 0], clamp);
                return d < 0.2 ? null : (
                  <path
                    key={`dip${i}`}
                    d={`M ${x - 26} ${ty} Q ${x} ${ty + d} ${x + 26} ${ty}`}
                    fill="none"
                    stroke={TRILHO.cor}
                    strokeWidth={p.trilhoStroke}
                  />
                );
              })}

            {pLig > 0.001 && (
              <g>
                <Traco x1={busX1} y1={BUS_Y} x2={busX2} y2={BUS_Y} p={pLig} w={p.ligacaoStroke} cor={p.corLigacao} halo />
                {xs.map((x, i) =>
                  x > busX1 + (busX2 - busX1) * pLig + 1 ? null : (
                    <Traco key={`st${i}`} x1={x} y1={ty + TRILHO.postoR} x2={x} y2={BUS_Y} w={p.ligacaoStroke} cor={p.corLigacao} opacity={0.8} />
                  ),
                )}
              </g>
            )}

            {(rodando || frame >= F_TRAFEGO) &&
              Array.from({ length: 14 }, (_, k) => {
                const nasce = (rodando ? 0 : F_TRAFEGO) + k * 5;
                const t = ((frame - nasce) % 34) / 34;
                if (frame < nasce || t < 0) return null;
                const seg = (k * 3) % (xs.length - 1);
                const a = xs[seg];
                const b = xs[seg + 1];
                const dir = k % 2 === 0;
                const x = dir ? a + (b - a) * t : b - (b - a) * t;
                const op = interpolate(t, [0, 0.12, 0.88, 1], [0, 1, 1, 0], clamp);
                return (
                  <g key={`tf${k}`} opacity={op}>
                    <Traco
                      x1={x - (dir ? 22 : -22)}
                      y1={BUS_Y}
                      x2={x}
                      y2={BUS_Y}
                      w={p.trafegoD * 0.5}
                      cor={p.corLigacao}
                      opacity={0.3}
                    />
                    <circle cx={x} cy={BUS_Y} r={p.trafegoD / 2} fill={p.corLigacao} />
                  </g>
                );
              })}

            {xs.map((x, i) => {
              const nasceu = rodando ? 1 : clampn(pousado(i), 0, 1);
              const vivo = rodando || frame >= landF(i);
              return (
                <Posto
                  key={`po${i}`}
                  x={x}
                  y={ty}
                  estado={vivo ? "pulsando" : "vazio"}
                  fase={(frame / fps) * 0.55 + i * 0.17}
                  d={p.pipD}
                  corPip={p.corPip}
                  p={vivo ? nasceu : 0}
                />
              );
            })}

            {encViva && (
              <g>
                <defs>
                  <filter id="te-mb" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation={`${clampn(encVel / 3.2, 0, 9)} 0`} />
                  </filter>
                </defs>
                <g filter="url(#te-mb)" opacity={interpolate(frame - p.impactFrame, [-1, 2], [1, 0], clamp)}>
                  <rect
                    x={encX - p.encomendaW / 2}
                    y={ty - p.encomendaH / 2}
                    width={p.encomendaW}
                    height={p.encomendaH}
                    rx={3}
                    fill={p.corEncomenda}
                    fillOpacity={0.12}
                    stroke={p.corEncomenda}
                    strokeWidth={2.5}
                  />
                  {[-13, 0, 13].map((dy, i) => (
                    <Traco
                      key={i}
                      x1={encX - 40 + i * 6}
                      y1={ty + dy}
                      x2={encX + 30 - i * 4}
                      y2={ty + dy}
                      w={3}
                      cor={p.corEncomenda}
                      opacity={0.75}
                    />
                  ))}
                </g>
              </g>
            )}

            {(rodando ? p.cascaAberta : abre > 0.01) && (
              <g opacity={cascaOp} transform={`translate(${BREAK_X} ${ty}) scale(${1 - 0.38 * abre})`}>
                <path
                  d={`M ${-p.encomendaW / 2} ${-p.encomendaH / 2} V ${p.encomendaH / 2} H ${p.encomendaW / 2} V ${-p.encomendaH / 2}`}
                  fill="none"
                  stroke={p.corCasca}
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
                <g transform={`translate(${-16 * abre} ${-p.encomendaH / 2 - 21 * abre}) rotate(${-7 * abre})`}>
                  <rect
                    x={-p.encomendaW / 2}
                    y={-3.5}
                    width={p.encomendaW}
                    height={7}
                    rx={3.5}
                    fill="none"
                    stroke={p.corCasca}
                    strokeWidth={2.5}
                  />
                </g>
              </g>
            )}

            {xs.slice(0, p.pipsN).map((x, i) => {
              if (!pipVivo(i)) return null;
              const t = voo(i);
              const fx = BREAK_X + (x - BREAK_X) * t;
              const fy = ty - Math.sin(Math.PI * t) * arco(i);
              return (
                <g key={`fly${i}`}>
                  <Posto x={fx} y={fy} estado="aceso" r={0} d={p.pipD} corPip={p.corPip} p={1} />
                </g>
              );
            })}

            <g transform={`translate(${p.pilhaX + (PILHA_COLS * (p.pecaW + 3)) / 2} ${ty}) scale(${
              rodando ? 1 + interpolate(fechou, [0, 0.45, 1], [0, 0.07, 0], clamp) : 1
            }) translate(${-(p.pilhaX + (PILHA_COLS * (p.pecaW + 3)) / 2)} ${-ty})`}>
              {Array.from({ length: Math.max(0, camadas) }, (_, j) => {
                const s = slot(j);
                return (
                  <rect
                    key={`pi${j}`}
                    x={s.x}
                    y={s.y}
                    width={p.pecaW}
                    height={p.pecaH}
                    rx={2}
                    fill={p.corPeca}
                    fillOpacity={0.85}
                    stroke={p.corPeca}
                    strokeWidth={1.5}
                  />
                );
              })}
            </g>

            {!rodando &&
              pecas.map((pc) =>
                !pc.voando ? null : (
                  <g key={`pv${pc.k}`}>
                    {[0.10, 0.20].map((g, gi) => (
                      <rect
                        key={gi}
                        x={pc.origem + (slot(pc.k).x - pc.origem) * Math.max(0, pc.t - 0.09 * (2 - gi))}
                        y={ty + (slot(pc.k).y - ty) * pc.t - p.pecaH / 2}
                        width={p.pecaW}
                        height={p.pecaH}
                        rx={2}
                        fill={p.corPeca}
                        opacity={g}
                      />
                    ))}
                    <rect
                      x={pc.origem + (slot(pc.k).x - pc.origem) * pc.t}
                      y={ty + (slot(pc.k).y - ty) * pc.t - p.pecaH / 2}
                      width={p.pecaW}
                      height={p.pecaH}
                      rx={2}
                      fill={p.corPeca}
                      fillOpacity={0.9}
                      stroke={p.corPeca}
                      strokeWidth={1.5}
                    />
                  </g>
                ),
              )}

            {linhaViva && (
              <g>
                <defs>
                  <linearGradient id="te-lt" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor={p.corLinhaTrabalho} stopOpacity="0" />
                    <stop offset="1" stopColor={p.corLinhaTrabalho} stopOpacity="0.85" />
                  </linearGradient>
                </defs>
                <rect
                  x={cabeca - p.rastroPx}
                  y={ty - p.linhaTrabalhoH / 2}
                  width={p.rastroPx}
                  height={p.linhaTrabalhoH}
                  fill="url(#te-lt)"
                />
                <rect
                  x={cabeca - 12}
                  y={ty - p.linhaTrabalhoH / 2 - 2}
                  width={12}
                  height={p.linhaTrabalhoH + 4}
                  rx={2}
                  fill={p.corLinhaTrabalho}
                />
              </g>
            )}

            {rodando &&
              xs.map((x, i) => {
                const f0 = passouEm(x);
                const t = interpolate(frame, [f0, f0 + 12], [0, 1], clamp);
                if (t <= 0 || t >= 1) return null;
                const sobe = p.descargaSobeP * t;
                return (
                  <rect
                    key={`dc${i}`}
                    x={x - p.pecaW / 2}
                    y={ty - sobe - p.pecaH / 2}
                    width={p.pecaW}
                    height={p.pecaH}
                    rx={2}
                    fill={p.corPeca}
                    opacity={interpolate(t, [0, 0.25, 0.7], [0, 0.9, 0], clamp)}
                  />
                );
              })}

            {acende > 0.01 && (
              <Traco
                x1={p.trilhoX + p.trilhoW}
                y1={ty}
                x2={p.trilhoX}
                y2={ty}
                p={acendeWipe}
                w={p.trilhoStroke + 2}
                cor={p.corLinhaTrabalho}
                opacity={acende}
                halo
              />
            )}
          </g>
          </g>
        </svg>

        <div style={{ position: "absolute", left: rodando ? p.trilhoX + 46 : BREAK_X, top: ty, width: 0, height: 0, opacity: fade }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.impactFrame}
            colors={rodando ? [p.corLinhaTrabalho, p.corPip] : [p.corPip, p.corEncomenda]}
            count={rodando ? 12 : 16}
            spread={rodando ? 120 : 150}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
