import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, Flash, GlowDefs, KIN, OUT, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Bacia, BACIA, baciaParedeEsq, estrelaPath, Traco } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const acumuladorEstrelasSchema = z.object({
  durF: z.number().default(174),
  impactFrame: z.number().default(30),

  estado: z.enum(["enche", "meta", "retorno"]).default("meta"),
  nivelTique: z.number().default(637),
  rotuloNivel: z.string().default("637"),
  marcaAlta: z.number().default(1000),
  marcaAltaRiscada: z.boolean().default(true),
  comportaAltaAberta: z.boolean().default(false),
  moduloAltoAceso: z.boolean().default(false),

  marcaBaixa: z.number().default(500),
  comportaBaixaAberta: z.boolean().default(true),
  moduloBaixoAceso: z.boolean().default(true),
  fEstrelasCaem: z.number().default(12),
  fFantasmaDesenha: z.number().default(40),
  fLacoAssinatura: z.number().default(115),
  fLinhaTracejada: z.number().default(145),
  pxMarcaAlta: z.number().default(72),
  pxMarcaBaixa: z.number().default(40),
  pxNivel: z.number().default(36),
  corTubo: z.string().default(KIN.gold),
  corModuloApagado: z.string().default(KIN.grid),
  corModuloAceso: z.string().default(KIN.green),
  transparent: z.boolean().optional(),

  cortaSeco: z.boolean().default(false),

  anchor: z.string().default("80,280,400,1000"),
  scrimIntensity: z.number().default(0.82),

  scrimRet: z.enum(["radial", "box", "peca"]).default("radial"),

  scrimBoxFades: z.string().default("44,40,44,64"),

  ricochetOn: z.boolean().default(true),

  retBocaW: z.number().default(268),
  retFundoW: z.number().default(182),
  retH: z.number().default(340),

  retBocaY: z.number().default(275),

  retNivelDe: z.number().default(637),
  fSeta: z.number().default(18),
  fLinhaRet: z.number().default(30),
  fModuloRet: z.number().default(42),
  pxMarcaRet: z.number().default(56),
});
type Props = z.infer<typeof acumuladorEstrelasSchema>;

export const acumuladorEstrelasDefaults: Props = acumuladorEstrelasSchema.parse({});

const ESCALA = 3.7;
const CX = 900;
const BOCA_Y = 185;
const B = (BACIA.bocaW * ESCALA) / 2;
const H = BACIA.h * ESCALA;

const Modulo: React.FC<{
  x: number; y: number; w: number; h: number; p: number; cor: string; aceso: boolean; frame: number;
}> = ({ x, y, w, h, p, cor, aceso, frame }) => {
  const per = 2 * (w + h);
  const planos = 3;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={aceso ? cor : "none"} fillOpacity={aceso ? 0.16 : 0}
            stroke={cor} strokeWidth={aceso ? 4 : 3.5}
            strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
      {Array.from({ length: planos }, (_, i) => {
        const pi = interpolate(p, [0.35 + i * 0.2, 0.6 + i * 0.2], [0, 1], clamp);
        if (pi <= 0.02) return null;
        const ph = (h - 26) / planos - 8;
        return (
          <rect key={i} x={x + 16} y={y + 14 + i * (ph + 8)} width={(w - 32) * pi} height={ph} rx={4}
                fill={aceso ? cor : "none"} fillOpacity={aceso ? 0.34 : 0} stroke={cor} strokeWidth={2.5} opacity={0.9} />
        );
      })}
      {aceso && (

        <circle cx={x + w - 20} cy={y + 16 + ((Math.floor(frame / 9) % planos) * (h - 26)) / planos} r={6} fill={cor} />
      )}
    </g>
  );
};

export const MotionAcumuladorEstrelas: React.FC<Props> = (P) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const meta = P.estado === "meta";
  const retorno = P.estado === "retorno";

  const [zx, zy, zx2, zy2] = P.anchor.split(",").map(Number);
  const RCX = zx + (zx2 - zx) / 2;
  const RBOCA = zy + P.retBocaY;
  const MR = { x: RCX - 112, y: zy + 20, w: 224, h: 152 };
  const G: { x: number; y: number; escala: number; bocaW?: number; fundoW?: number; h?: number } =
    retorno
      ? { x: RCX, y: RBOCA, escala: 1, bocaW: P.retBocaW, fundoW: P.retFundoW, h: P.retH }
      : { x: CX, y: BOCA_Y, escala: ESCALA };
  const GH = retorno ? P.retH : H;
  const GB = retorno ? P.retBocaW / 2 : B;

  const tNivel = P.nivelTique / Math.max(1, P.marcaAlta);
  const tBaixa = P.marcaBaixa / Math.max(1, P.marcaAlta);
  const subiu = interpolate(frame, [P.fEstrelasCaem + 2, P.fEstrelasCaem + 14], [0, 8 / GH], clamp);

  const nivel = retorno
    ? interpolate(frame, [P.impactFrame, P.impactFrame + 14],
                  [P.retNivelDe / Math.max(1, P.marcaAlta), tNivel], { ...clamp, easing: OUT })
    : tNivel + subiu;

  const paredeNivel = baciaParedeEsq(G, tNivel);
  const paredeBaixa = baciaParedeEsq(G, tBaixa);
  const paredeAlta = baciaParedeEsq(G, 1);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, P.impactFrame, { shake: 3.4, pulse: 0.14 });

  const chacoalho = interpolate(
    spring({ frame: frame - P.impactFrame, fps, config: { damping: 6, mass: 0.4, stiffness: 320 } }),
    [0, 0.4, 1], [0, -13, 0], clamp);

  const pFantasma = interpolate(frame, [P.fFantasmaDesenha, P.fLacoAssinatura], [0, 1], { ...clamp, easing: OUT });
  const pLaco = interpolate(frame, [P.fLacoAssinatura, P.fLacoAssinatura + 26], [0, 1], { ...clamp, easing: OUT });
  const pTracejada = interpolate(frame, [P.fLinhaTracejada, P.fLinhaTracejada + 12], [0, 1], clamp);

  const pSeta = interpolate(frame, [P.fSeta, P.fSeta + 16], [0, 1], { ...clamp, easing: OUT });
  const pLinhaRet = interpolate(frame, [P.fLinhaRet, P.fLinhaRet + 12], [0, 1], clamp);
  const pModuloRet = interpolate(frame, [P.fModuloRet, P.fModuloRet + 24], [0, 1], { ...clamp, easing: OUT });

  const pCorpoRet = interpolate(frame, [P.fLinhaRet, P.fLinhaRet + 6], [0, 1], { ...clamp, easing: OUT });
  const yNivelRet = RBOCA + P.retH * (1 - nivel);
  const yLabioRet = RBOCA + 9;
  const yPontaSeta = yNivelRet - (yNivelRet - yLabioRet) * pSeta;

  const respiro = pSeta >= 1 ? 0.86 + 0.14 * Math.sin((frame - P.fSeta - 16) / 7) : 1;

  const setaH = Math.min(20, Math.max(0, (yNivelRet - 9 - yPontaSeta) * 0.28));

  const setaW = setaH * 1.35;

  const boxFade = P.scrimBoxFades.split(",").map(Number);

  const pecaOpaca = P.transparent === true && P.scrimRet === "peca";
  const fade = P.cortaSeco ? 1 : interpolate(frame, [1, 9, P.durF - 11, P.durF - 2], [0, 1, 1, 0], clamp);

  const volta = interpolate(frame, [0, 9], [0.4, 1], clamp);

  const MB = { x: 250, y: 672, w: 232, h: 152 };
  const MA = { x: 1500, y: 195, w: 290, h: 205 };
  const maCx = MA.x + MA.w / 2, maCy = MA.y + MA.h / 2;
  const lrx = MA.w / 2 + 68, lry = MA.h / 2 + 58;
  const ang = (i: number, n: number) => -Math.PI / 2 + (i / n) * Math.PI * 2 * 0.86;
  const NL = 40;
  const ptLaco = (i: number) => [maCx + lrx * Math.cos(ang(i, NL)), maCy + lry * Math.sin(ang(i, NL))] as const;
  const iFim = Math.max(1, Math.floor(NL * pLaco));
  const lacoD = Array.from({ length: iFim + 1 }, (_, i) => {
    const [px, py] = ptLaco(i);
    return `${i ? "L" : "M"} ${px.toFixed(1)} ${py.toFixed(1)}`;
  }).join(" ");
  const [fx, fy] = ptLaco(iFim);
  const [ax, ay] = ptLaco(Math.max(0, iFim - 1));
  const aDeg = (Math.atan2(fy - ay, fx - ax) * 180) / Math.PI;

  const estrelas = [0, 1, 2].map((i) => {
    const t = interpolate(frame - P.fEstrelasCaem - i * 3, [0, 14], [0, 1], clamp);
    return {
      x: CX - 120 + i * 118,
      y: 70 + (paredeNivel.y - 70) * (t * t * 0.7 + t * 0.3),
      op: interpolate(t, [0, 0.12, 0.86, 1], [0, 1, 1, 0], clamp),
      r: 21 + i * 4,
      rot: i * 40 + frame * 4,
    };
  });

  const rot = (a: number, x: number, y: number) => `rotate(${a} ${x} ${y})`;

  const pcx = retorno ? RCX : CX;
  const pcy = retorno ? RBOCA + P.retH / 2 : BOCA_Y + H / 2;
  const pulsoT = `translate(${pcx} ${pcy}) scale(${1 + pulse * 0.4}) translate(${-pcx} ${-pcy})`;

  return (
    <AbsoluteFill style={{ background: P.transparent ? undefined : KIN.bg, fontFamily: SANS }}>
      {P.transparent && P.scrimRet === "peca" ? null : P.transparent && P.scrimRet === "box" ? (

        <ScrimBox
          x={zx} y={zy} w={zx2 - zx} h={zy2 - zy}
          fadeL={boxFade[0]} fadeR={boxFade[1]} fadeT={boxFade[2]} fadeB={boxFade[3]}
          op={P.scrimIntensity * fade}
        />
      ) : P.transparent ? (

        <Scrim
          cx={(RCX / 1920) * 100}
          cy={(((MR.y + RBOCA + P.retH) / 2) / 1080) * 100}
          rx={cobre(Math.max(P.retBocaW / 2, MR.w / 2), 1920)}
          ry={cobre((RBOCA + P.retH - MR.y) / 2, 1080)}
          intensity={P.scrimIntensity}
        />
      ) : (
        <Vignette color={KIN.gold} />
      )}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <GlowDefs id="acumGlow" std={5} />
          {retorno && (
            <clipPath id="acumZona">
              <rect x={zx} y={zy} width={zx2 - zx} height={zy2 - zy} />
            </clipPath>
          )}
        </defs>
        <g clipPath={retorno ? "url(#acumZona)" : undefined}>
        <g opacity={fade * volta} transform={`translate(${shakeX} ${shakeY})`}>
          {meta && P.marcaBaixa > 0 && (
            <g filter={P.moduloBaixoAceso ? "url(#acumGlow)" : undefined}>
              <Modulo {...MB} p={1} cor={P.moduloBaixoAceso ? P.corModuloAceso : P.corModuloApagado}
                      aceso={P.moduloBaixoAceso} frame={frame} />
            </g>
          )}

          {meta && (
            <Modulo {...MA} p={pFantasma} cor={P.moduloAltoAceso ? P.corModuloAceso : P.corTubo}
                    aceso={P.moduloAltoAceso} frame={frame} />
          )}

          {meta && pLaco > 0.02 && (
            <g stroke={P.corTubo} strokeWidth={4} fill="none" opacity={0.92}>
              <path d={lacoD} strokeLinecap="round" />
              <path d="M -13 -9 L 0 0 L -13 9" transform={`translate(${fx} ${fy}) ${rot(aDeg, 0, 0)}`} strokeLinejoin="round" />
            </g>
          )}

          {retorno && pecaOpaca && (
            <g transform={pulsoT}>
              <path
                d={`M ${RCX - GB} ${RBOCA} L ${RCX - P.retFundoW / 2} ${RBOCA + P.retH} ` +
                   `L ${RCX + P.retFundoW / 2} ${RBOCA + P.retH} L ${RCX + GB} ${RBOCA} Z`}
                fill={KIN.bg} fillOpacity={0.93} />
              {pCorpoRet > 0.01 && (
                <rect x={MR.x} y={MR.y} width={MR.w} height={MR.h} rx={8}
                      fill={KIN.bg} fillOpacity={0.93 * pCorpoRet} />
              )}
            </g>
          )}

          {retorno && (
            <g transform={pulsoT}>
              <Modulo {...MR} p={pModuloRet} cor={P.corTubo} aceso={false} frame={frame} />

              {pLinhaRet > 0.02 && (
                <g opacity={pLinhaRet}>
                  {pecaOpaca && (
                    <path d={`M ${MR.x + MR.w - 22} ${MR.y + MR.h} L ${RCX + GB - 2} ${RBOCA - 12}`}
                          fill="none" stroke="rgba(7,9,14,0.9)" strokeWidth={10}
                          strokeDasharray="13 10" strokeLinecap="round" />
                  )}
                  <path d={`M ${MR.x + MR.w - 22} ${MR.y + MR.h} L ${RCX + GB - 2} ${RBOCA - 12}`}
                        fill="none" stroke={P.corTubo} strokeWidth={3.5}
                        strokeDasharray="13 10" strokeLinecap="round" />
                </g>
              )}

              <text x={RCX} y={RBOCA - 26} textAnchor="middle" fontSize={P.pxMarcaRet} fontWeight={800}
                    fill={P.corTubo} stroke="rgba(7,9,14,0.92)" strokeWidth={pecaOpaca ? 16 : 6}
                    strokeLinejoin="round"
                    paintOrder="stroke" style={{ fontFamily: SANS }}>
                {P.marcaAlta}
              </text>

              <g transform={`translate(${RCX + GB} ${RBOCA + 2}) ${rot(P.comportaAltaAberta ? 52 : chacoalho, 0, 0)}`}>
                <rect x={-8} y={0} width={16} height={54} fill={KIN.bg} stroke={P.corTubo} strokeWidth={3.5} />
                <circle cx={0} cy={9} r={4} fill={P.corTubo} />
              </g>

              {pSeta > 0.02 && (
                <g stroke={P.corTubo} fill="none" strokeWidth={11} strokeLinecap="round"
                   strokeLinejoin="round" opacity={respiro}>
                  <path d={`M ${RCX} ${yNivelRet - 9} L ${RCX} ${yPontaSeta}`} />
                  <path d={`M ${RCX - setaW} ${yPontaSeta + setaH} L ${RCX} ${yPontaSeta} L ${RCX + setaW} ${yPontaSeta + setaH}`} />
                  <path d={`M ${RCX - setaW} ${yNivelRet - 9 - setaH} L ${RCX} ${yNivelRet - 9} L ${RCX + setaW} ${yNivelRet - 9 - setaH}`} />
                </g>
              )}
            </g>
          )}

          {!retorno && estrelas.map((e, i) => e.op <= 0.01 ? null : (
            <g key={i} transform={`translate(${e.x} ${e.y}) ${rot(e.rot, 0, 0)}`} opacity={e.op}>
              <path d={estrelaPath(e.r)} fill="none" stroke={P.corTubo} strokeWidth={3} strokeLinejoin="round" />
            </g>
          ))}

          <g transform={pulsoT}>
            <Bacia
              x={G.x} y={G.y} escala={G.escala} bocaW={G.bocaW} fundoW={G.fundoW} h={G.h}
              nivel={nivel} stroke={5} cor={P.corTubo} hachurado id="acum"
              tiqueFS={P.pxNivel}

              tiques={retorno ? [] : [{ t: tNivel, rotulo: P.rotuloNivel, cor: P.corTubo }]}
              comporta={meta && P.marcaBaixa > 0 ? { t: tBaixa, aberta: P.comportaBaixaAberta } : undefined}
              marcaAlta={meta || retorno
                ? { t: 1, rotulo: String(P.marcaAlta), riscada: meta && P.marcaAltaRiscada, fechada: false }
                : undefined}
            />

            {meta && (
              <g>
                <g transform={`translate(${CX + B} ${BOCA_Y + 12 * ESCALA}) ${rot(P.comportaAltaAberta ? 52 : chacoalho, 0, 0)}`}>
                  <rect x={-4 * ESCALA} y={0} width={8 * ESCALA} height={30 * ESCALA}
                        fill={KIN.bg} stroke={P.corTubo} strokeWidth={2.5 * Math.sqrt(ESCALA)} />
                </g>
                {pTracejada > 0.02 && (
                  <g opacity={pTracejada}>
                    <path d={`M ${CX + B + 22} ${BOCA_Y + 82} L ${MA.x - 10} ${maCy}`}
                          fill="none" stroke={P.corTubo} strokeWidth={4} strokeDasharray="16 12" strokeLinecap="round" />
                  </g>
                )}
              </g>
            )}
          </g>

          {meta && (
            <g fontWeight={800} textAnchor="end" fill={P.corTubo}
               stroke="rgba(7,9,14,0.9)" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke">
              <text x={paredeAlta.x - 40} y={BOCA_Y + P.pxMarcaAlta * 0.34} fontSize={P.pxMarcaAlta}>
                {P.marcaAlta}
              </text>
              {P.marcaBaixa > 0 && (
                <text x={paredeBaixa.x - 76} y={paredeBaixa.y + P.pxMarcaBaixa * 0.36} fontSize={P.pxMarcaBaixa}
                      fill={P.corModuloAceso}>
                  {P.marcaBaixa}
                </text>
              )}
            </g>
          )}
        </g>
        </g>
      </svg>

      {retorno ? (
        <div style={{ position: "absolute", left: RCX - 200, top: RBOCA - 200, width: 400, height: 400 }}>
          <Flash opacity={flash} color={P.corTubo} at="50% 50%" />
        </div>
      ) : (
        <Flash opacity={flash} color={P.corTubo} at="72% 20%" />
      )}
      {P.ricochetOn && (
        <div style={{ position: "absolute", left: retorno ? RCX + GB : CX + B,
                      top: retorno ? RBOCA : BOCA_Y + 20, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={P.impactFrame} colors={[KIN.gold, KIN.cyan]}
                    count={retorno ? 12 : 16} spread={retorno ? 74 : 150} />
        </div>
      )}
    </AbsoluteFill>
  );
};
