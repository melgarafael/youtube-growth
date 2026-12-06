import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, countUp, Flash, KIN, OUT, Ricochet, Scrim, SNAP, useImpact } from "./fx";
import { Bacia, BACIA, baciaParedeEsq, estrelaPath } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const numeroItem = z.object({
  valor: z.string().default("0"),
  fs: z.number().default(56),
  cor: z.string().default(KIN.gold),
  countUpDeF: z.number().default(0),
  travaF: z.number().default(0),

  encolheF: z.number().default(0),
  tiqueF: z.number().default(0),
});

export const baciaEncheSchema = z.object({
  durF: z.number().default(262),
  impactFrame: z.number().default(34),
  transparent: z.boolean().default(true),
  anchor: z.string().default("1540,300,1840,620"),
  fadeOutF: z.number().default(6),
  scrimIntensity: z.number().default(0.9),
  baciaBocaW: z.number().default(250),
  baciaFundoW: z.number().default(170),
  baciaH: z.number().default(200),
  baciaY: z.number().default(100),
  baciaStroke: z.number().default(3),
  corBacia: z.string().default(KIN.gold),
  nivelFillOp: z.number().default(0.22),
  estrelaTam: z.array(z.number()).default([18, 26]),
  estrelasPorFrame: z.number().default(3),
  corEstrela: z.string().default(KIN.gold),
  setaTam: z.number().default(22),
  setasPorFrame: z.number().default(4),
  corSeta: z.string().default(KIN.cyan),
  aceleraF: z.number().default(167),
  aceleraFator: z.number().default(2),
  contribuidores: z.number().default(22),
  figurinhaD: z.number().default(20),
  corFigurinha: z.string().default(KIN.green),
  transbordoF: z.number().default(236),
  filetes: z.number().default(3),
  numeros: z.array(numeroItem).default([
    { valor: "637", fs: 68, cor: KIN.gold, countUpDeF: 12, travaF: 34, encolheF: 74, tiqueF: 97 },
    { valor: "4,23 mil", fs: 52, cor: KIN.cyan, countUpDeF: 98, travaF: 115, encolheF: 155, tiqueF: 170 },
    { valor: "22", fs: 56, cor: KIN.green, countUpDeF: 214, travaF: 220, encolheF: 0, tiqueF: 0 },
  ]),
  tiqueFS: z.number().default(28),
});
type Props = z.infer<typeof baciaEncheSchema>;

export const baciaEncheDefaults: Props = baciaEncheSchema.parse({});

const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const alvoDe = (v: string) =>
  / mil$/.test(v) ? parseFloat(v.replace(" mil", "").replace(",", ".")) * 1000 : parseFloat(v.replace(/\D/g, "")) || 0;
const formata = (v: string, n: number) =>
  / mil$/.test(v) ? `${(n / 1000).toFixed(2).replace(".", ",")} mil` : String(Math.round(n));

export const MotionBaciaEnche: React.FC<Props> = (P) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [zx, zy, zx2, zy2] = P.anchor.split(",").map(Number);
  const zw = zx2 - zx;
  const zh = zy2 - zy;
  const cx = zx + zw / 2;
  const bocaY = zy + P.baciaY;
  const B = P.baciaBocaW / 2;
  const F = P.baciaFundoW / 2;
  const H = P.baciaH;
  const meia = (t: number) => F + (B - F) * t;
  const yDe = (t: number) => bocaY + H * (1 - t);

  const [n0, n1, n2] = P.numeros;

  const taxa = (f: number) => {
    let r = f >= n0.countUpDeF ? 1 : 0;
    if (f >= n1.countUpDeF) r += 1.15;
    if (f >= P.aceleraF) r *= P.aceleraFator;
    if (f >= n2.travaF) r += 1.0;
    return r;
  };
  const vol = (f: number) => {
    let s = 0;
    for (let k = 0; k <= f; k++) s += taxa(k);
    return s;
  };
  const volMeta = Math.max(1, vol(P.transbordoF));
  const nivelBruto = Math.pow(Math.max(0, vol(frame) / volMeta), 0.62);
  const nivel = Math.min(1, nivelBruto);
  const excesso = Math.max(0, nivelBruto - 1);
  const ySup = yDe(nivel);

  const pParede = interpolate(frame, [0, 8], [0, 1], clamp);

  const pico1 = useImpact(frame, fps, n0.travaF, { shake: 3.4, pulse: 0.18 });
  const pico3 = useImpact(frame, fps, P.transbordoF, { shake: 2.2, pulse: 0.05, flashDur: 10 });
  const flashTransbordo = interpolate(frame - P.transbordoF, [0, 3, 12], [0, 0.38, 0], clamp);
  const pulsoTransbordo = interpolate(
    spring({ frame: frame - P.transbordoF, fps, config: { damping: 10, mass: 0.5, stiffness: 190 } }),
    [0, 0.45, 1], [0, 0.05, 0], clamp);

  const fade = interpolate(frame, [-1, 7, P.durF - P.fadeOutF, P.durF], [0, 1, 1, 0], clamp);

  type Gota = { x: number; y: number; s: number; op: number; rot: number; blur: number; cor: string; tipo: 0 | 1 };
  const gotas: Gota[] = [];
  const [tamMin, tamMax] = P.estrelaTam;

  const lado = interpolate(frame, [n1.countUpDeF - 8, n1.countUpDeF + 4], [0, 1], clamp);

  const yTopo = zy + 6;
  for (let fs = Math.max(n0.countUpDeF, frame - 26); fs <= frame; fs++) {
    const acel = fs >= P.aceleraF ? P.aceleraFator : 1;
    const intervalo = acel > 1 ? 2 : 5;
    if (fs % intervalo !== 0) continue;
    const vida = acel > 1 ? 11 : 22;
    const t = (frame - fs) / vida;
    if (t < 0 || t >= 1) continue;
    const op = interpolate(t, [0, 0.1, 0.84, 1], [0, 1, 1, 0], clamp);
    const queda = t * t * 0.72 + t * 0.28;
    const vel = (2 * t * 0.72 + 0.28) / vida;
    const blur = 1 + Math.min(0.85, vel * 13);

    const funil = (o: number) => o * (1 - 0.32 * queda);
    for (let j = 0; j < P.estrelasPorFrame; j++) {
      const u = rnd(fs * 13.7 + j * 3.1);
      const largo = u * 196 - 98;
      const estreito = -10 - u * 88;
      gotas.push({
        x: cx + funil(largo + (estreito - largo) * lado),
        y: yTopo + (ySup - yTopo) * queda,
        s: (tamMin + (tamMax - tamMin) * rnd(fs * 5.3 + j)) / 2,
        op: op * (0.62 + 0.38 * rnd(fs + j)), rot: rnd(fs + j * 7) * 360 + frame * 5,
        blur, cor: P.corEstrela, tipo: 0,
      });
    }
    if (fs >= n1.countUpDeF) {
      for (let j = 0; j < P.setasPorFrame; j++) {
        const u = rnd(fs * 7.9 + j * 11.3);
        gotas.push({
          x: cx + funil(12 + u * 86),
          y: yTopo + (ySup - yTopo) * queda,
          s: P.setaTam / 2, op: op * (0.62 + 0.38 * rnd(fs * 3 + j)), rot: 0,
          blur, cor: P.corSeta, tipo: 1,
        });
      }
    }
  }

  const nFig = P.contribuidores;
  const rFig = P.figurinhaD / 2;
  const colunas = Math.ceil(nFig / 2);
  const passo = (2 * B - 34) / (colunas - 1);
  const figs = Array.from({ length: nFig }, (_, i) => {
    const linha = i % 2;
    const col = Math.floor(i / 2);
    const alvoX = cx - B + 17 + col * passo + (linha ? passo / 2 : 0);
    const alvoY = bocaY - (linha ? 10 : 28);
    const nasce = n2.countUpDeF + i;
    const e = spring({ frame: frame - nasce, fps, config: { damping: 14, mass: 0.5, stiffness: 150 } });
    const deEsq = i % 2 === 0;
    return {
      x: alvoX + (deEsq ? -1 : 1) * interpolate(e, [0, 1], [130, 0], { ...clamp, easing: OUT }),
      y: alvoY, op: interpolate(e, [0, 0.25], [0, 1], clamp), linha,

      bloco: interpolate(frame - nasce - 6, [0, 9], [0, 1], clamp),
      alvoX, alvoY,
    };
  }).filter((f) => f.op > 0.01);

  const tDoTique = [0.36, 0.62, 0];
  const centroHead = [zy + 52, zy + 52, zy + 32];

  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <Scrim
        cx={(cx / 1920) * 100}
        cy={((zy + zh / 2) / 1080) * 100}
        rx={cobre(zw / 2, 1920)}
        ry={cobre(zh / 2, 1080)}
        intensity={P.scrimIntensity}
      />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g opacity={fade} transform={`translate(${pico1.shakeX + pico3.shakeX} ${pico1.shakeY + pico3.shakeY})`}>
          <g>
            {gotas.map((g, i) => (
              <g key={i} transform={`translate(${g.x} ${g.y}) scale(1 ${g.blur})`} opacity={g.op}>
                {g.tipo === 0 ? (
                  <g transform={`rotate(${g.rot})`}>
                    <path d={estrelaPath(g.s)} fill="none" stroke={g.cor} strokeWidth={2.2} strokeLinejoin="round" />
                  </g>
                ) : (
                  <g stroke={g.cor} strokeWidth={2.2} fill="none" strokeLinecap="round">
                    <path d={`M 0 ${-g.s} L 0 ${g.s}`} />
                    <path d={`M ${-g.s * 0.52} ${g.s * 0.36} L 0 ${g.s} L ${g.s * 0.52} ${g.s * 0.36}`} />
                    <path d={`M ${-g.s * 0.7} ${g.s + 5} L ${g.s * 0.7} ${g.s + 5}`} />
                  </g>
                )}
              </g>
            ))}
          </g>

          <g transform={`translate(${cx} ${bocaY}) scale(${1 + pulsoTransbordo}) translate(${-cx} ${-bocaY})`}>
            <Bacia
              x={cx} y={bocaY} bocaW={P.baciaBocaW} fundoW={P.baciaFundoW} h={P.baciaH}
              nivel={nivel} stroke={P.baciaStroke} cor={P.corBacia} nivelFillOp={P.nivelFillOp} p={pParede}
            />

            {excesso > 0.001 && (
              <g>
                <path
                  d={`M ${cx - B} ${bocaY} Q ${cx} ${bocaY - 30 * Math.min(1, excesso * 20)} ${cx + B} ${bocaY} Z`}
                  fill={P.corBacia} fillOpacity={P.nivelFillOp * 1.6}
                />
                {Array.from({ length: P.filetes }, (_, k) => {
                  const fx = cx + (k - (P.filetes - 1) / 2) * ((2 * B) / Math.max(1, P.filetes - 1));
                  const comp = Math.min(60, excesso * 1500 + k * 5);
                  const cores = [P.corEstrela, P.corSeta, P.corFigurinha];
                  return (
                    <g key={k}>
                      <path d={`M ${fx - 7} ${bocaY - 9} Q ${fx} ${bocaY + 5} ${fx} ${bocaY + comp}`}
                            stroke={P.corBacia} strokeWidth={6} strokeLinecap="round" opacity={0.9} fill="none" />
                      {comp > 18 && Array.from({ length: 5 }, (_, q) => (
                        <circle key={q} cx={fx + (rnd(k * 9 + q) - 0.5) * 18}
                                cy={bocaY + comp + 4 + q * 8} r={3}
                                fill={cores[(k + q) % 3]} opacity={interpolate(q, [0, 4], [0.95, 0.12])} />
                      ))}
                    </g>
                  );
                })}
              </g>
            )}
          </g>

          {frame >= n2.countUpDeF && (
            <g>
              {figs.filter((f) => f.linha === 0).concat(figs.filter((f) => f.linha === 1)).map((f, i) => (
                <g key={i} opacity={f.op}>
                  <g stroke={P.corFigurinha} strokeWidth={2.2} fill="none">
                    <circle cx={f.x} cy={f.y} r={rFig * 0.52} />
                    <path d={`M ${f.x - rFig * 0.9} ${f.y + rFig} Q ${f.x} ${f.y + rFig * 0.28} ${f.x + rFig * 0.9} ${f.y + rFig}`} />
                  </g>
                  {f.bloco > 0.02 && (
                    <rect x={f.alvoX - 3.5} y={f.alvoY + rFig + 4 + (ySup - f.alvoY - rFig - 4) * f.bloco}
                          width={7} height={7} fill={P.corFigurinha} opacity={interpolate(f.bloco, [0, 0.7, 1], [1, 1, 0], clamp)} />
                  )}
                </g>
              ))}
            </g>
          )}

          {P.numeros.map((n, i) => {
            if (frame < n.countUpDeF) return null;
            const alvo = alvoDe(n.valor);
            const v = frame < n.travaF ? countUp(frame, n.countUpDeF, n.travaF - n.countUpDeF, alvo) : alvo;
            const txt = frame < n.travaF ? formata(n.valor, v) : n.valor;
            const vira = n.encolheF > 0 && n.tiqueF > n.encolheF;
            const k = vira ? interpolate(frame, [n.encolheF, n.tiqueF], [0, 1], { ...clamp, easing: OUT }) : 0;
            const fs = n.fs + (P.tiqueFS - n.fs) * k;
            const par = baciaParedeEsq({ x: cx, y: bocaY, bocaW: P.baciaBocaW, fundoW: P.baciaFundoW, h: P.baciaH }, tDoTique[i]);
            const larguraTique = n.valor.length * P.tiqueFS * 0.58;
            const xTique = par.x + 18 + larguraTique / 2;
            const yTique = par.y + P.tiqueFS * 0.36;
            const xHead = cx;
            const yHead = centroHead[i] + n.fs * 0.36;
            const x = xHead + (xTique - xHead) * k;
            const y = yHead + (yTique - yHead) * k;

            const pl = interpolate(
              spring({ frame: frame - n.travaF, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } }),
              [0, 0.4, 1], [0, i === 0 ? 0.18 : 0.12, 0], clamp);
            return (
              <g key={i}>
                {k > 0.02 && (
                  <path d={`M ${par.x} ${par.y} L ${par.x + 12} ${par.y}`} stroke={n.cor} strokeWidth={2.5}
                        strokeLinecap="round" opacity={k} />
                )}
                <g transform={`translate(${x} ${y}) scale(${1 + pl}) translate(${-x} ${-y})`}>
                  <text x={x} y={y} textAnchor="middle" fontSize={fs} fontWeight={800} fill={n.cor}
                        stroke="rgba(7,9,14,0.96)" strokeWidth={fs * 0.26} strokeLinejoin="round" paintOrder="stroke">
                    {txt}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      <div style={{ position: "absolute", left: zx, top: zy, width: zw, height: zh, pointerEvents: "none", opacity: fade }}>
        <Flash opacity={pico1.flash} color={P.corEstrela} at="50% 22%" />
        <Flash opacity={flashTransbordo} color={P.corFigurinha} at="50% 34%" />
        <div style={{ position: "absolute", left: zw / 2, top: 60, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={n0.travaF} colors={[P.corEstrela, P.corSeta]} count={16} spread={150} />
        </div>
        <div style={{ position: "absolute", left: zw / 2, top: P.baciaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={P.transbordoF} colors={[P.corFigurinha, P.corEstrela]} count={20} spread={170} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
