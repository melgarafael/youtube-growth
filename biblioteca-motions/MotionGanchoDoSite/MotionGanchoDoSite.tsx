import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { FlashLocal, parseCaixa, type Caixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";
import { BolhaMsg } from "./kitEnxameLoja";
import { NoMini } from "./timeAgencia";

export const ganchoDoSiteSchema = z.object({
  durF: z.number(),

  fase: z.enum(["monta", "dispara"]),
  transparent: z.boolean(),
  anchor: z.string(),
  scrim: z.number(),

  poseEscala: z.number(),
  poseX: z.number(),
  poseY: z.number(),
  fadeInF: z.number(),
  fadeOutIniF: z.number(),
  fadeOutF: z.number(),
  impactFrame: z.number(),

  fGancho: z.number(),
  fPulsa: z.number(),
  fPacotes: z.number(),
  fSite: z.number(),
  fPerimetro: z.number(),
  fEngrenagem: z.number(),
  fBolha: z.number(),
  fLead: z.number(),
  fCadeia: z.number(),

  fCampos: z.number(),
  fBotao: z.number(),
  fPacote2: z.number(),
  fLoop2: z.number(),
  fLead2: z.number(),

  leadTam: z.number(),
  corSistema: z.string(),
  corIa: z.string(),
  corOk: z.string(),
  rotulos: z.array(z.string()),
});
type Props = z.infer<typeof ganchoDoSiteSchema>;

const CAIXA_PADRAO: Caixa = [340, 620, 1480, 1000];

const W = {
  eixoY: 810,
  sis: { x0: 880, x1: 1180, y0: 710, y1: 910, r: 18 },
  olhal: { x: 880, y: 810, r: 15 },
  no: { x: 1090, y: 810, tam: 54 },
  eng: { x: 980, y: 810, tam: 62 },
  site: { x0: 400, x1: 640, y0: 730, y1: 890, r: 8 },
  perimX: 760,
  lead: { x: 1400, y: 810 },
  lead2: { x: 1420, y: 910 },
  ganchoDX: 180,
};
const SITE_CX = (W.site.x0 + W.site.x1) / 2;
const SITE_CY = (W.site.y0 + W.site.y1) / 2;

export const MotionGanchoDoSite: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [zx, zy, zx1, zy1] = parseCaixa(p.anchor, CAIXA_PADRAO);
  const dispara = p.fase === "dispara";
  const s = p.poseEscala;
  const TX = (x: number) => p.poseX + x * s;
  const TY = (y: number) => p.poseY + y * s;

  const entrada = p.fadeInF <= 0 ? 1 : interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const saida = p.fadeOutIniF < 0
    ? 1
    : interpolate(frame, [p.fadeOutIniF, p.fadeOutIniF + p.fadeOutF], [1, 0], { ...clamp, easing: OUT });
  const fade = entrada * saida;

  const pSis = dispara
    ? interpolate(frame, [0, 4], [0, 1], { ...clamp, easing: SNAP })
    : interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const reentra = dispara ? interpolate(frame, [0, 4], [0.86, 1], { ...clamp, easing: SUCK }) : 1;

  const pGancho = dispara ? 1 : interpolate(frame, [p.fGancho, p.fGancho + 8], [0, 1], { ...clamp, easing: OUT });

  const fisga = dispara ? 1 : interpolate(frame, [p.fSite, p.fSite + 7], [0, 1], { ...clamp, easing: SNAP });
  const balanco = dispara ? 0
    : Math.sin((frame - p.fGancho) * 0.42) * 9 * interpolate(frame, [p.fGancho + 6, p.fSite], [1, 0], clamp);
  const pontaSolta = { x: W.olhal.x - W.ganchoDX, y: W.eixoY + balanco };
  const pontaSite = { x: W.site.x1 - 12, y: W.site.y0 + 16 };
  const ponta = {
    x: pontaSolta.x + (pontaSite.x - pontaSolta.x) * Math.min(1, fisga),
    y: pontaSolta.y + (pontaSite.y - pontaSolta.y) * Math.min(1, fisga),
  };

  const pSite = dispara ? 1 : interpolate(frame, [p.fSite - 10, p.fSite], [0, 1], { ...clamp, easing: SUCK });
  const siteDX = -170 * (1 - pSite);

  const pPerim = dispara ? 1 : interpolate(frame, [p.fPerimetro, p.fPerimetro + 10], [0, 1], { ...clamp, easing: OUT });

  const pEng = dispara ? 1 : interpolate(frame, [p.fEngrenagem, p.fEngrenagem + 8], [0, 1], { ...clamp, easing: SNAP });
  const giroMonta = dispara ? 0 : interpolate(frame, [p.fEngrenagem + 6, p.durF], [0, 300], clamp);

  const campo = (i: number, f0: number, passo: number, dur: number) =>
    interpolate(frame, [f0 + i * passo, f0 + i * passo + dur], [0, 1], { ...clamp, easing: OUT });
  const c1 = [0, 1, 2].map((i) => campo(i, p.fCampos, 3, 3));
  const pBotao = interpolate(frame, [p.fBotao - 3, p.fBotao], [0, 1], { ...clamp, easing: SNAP });

  const limpa = interpolate(frame, [p.fLoop2 - 4, p.fLoop2], [0, 1], { ...clamp, easing: OUT });
  const c2 = [0, 1, 2].map((i) => campo(i, p.fLoop2, 2, 2));
  const cheio = (i: number) => (dispara ? Math.max(c1[i]! * (1 - limpa), c2[i]!) : 0);

  const pacoteT = (f0: number, dur: number) =>
    interpolate(frame, [f0, f0 + dur], [0, 1], { ...clamp, easing: SUCK });
  const pacotes = dispara
    ? [pacoteT(p.fPacote2, 9), pacoteT(p.fLoop2 + 8, 7)]
    : [0, 1, 2].map((i) => pacoteT(p.fPacotes + i * 3, 14));

  const giroDispara = dispara
    ? interpolate(frame, [p.fPacote2 + 9, p.fPacote2 + 21], [0, 360], clamp)
      + interpolate(frame, [p.fLoop2 + 15, p.fLoop2 + 23], [0, 360], clamp)
    : 0;
  const giro = giroMonta + giroDispara;

  const bolhaT = (f0: number, dur: number) => interpolate(frame, [f0, f0 + dur], [0, 1], { ...clamp, easing: SUCK });
  const bolhas = dispara
    ? [bolhaT(p.fPacote2 + 20, 10), bolhaT(p.fLoop2 + 22, 8)]
    : [bolhaT(p.fBolha, 16)];
  const acendeLead = dispara
    ? interpolate(frame, [p.fPacote2 + 30, p.fPacote2 + 36], [0, 1], clamp)
    : interpolate(frame, [p.fLead, p.fLead + 6], [0, 1], clamp);
  const pLead2 = dispara ? interpolate(frame, [p.fLead2 - 8, p.fLead2], [0, 1], { ...clamp, easing: SNAP }) : 0;
  const acendeLead2 = dispara ? interpolate(frame, [p.fLead2, p.fLead2 + 6], [0, 1], clamp) : 0;

  const cadeia = dispara
    ? interpolate(frame, [p.fCadeia, p.fCadeia + 8], [1, 0], clamp)
    : interpolate(frame, [p.fCadeia, p.fCadeia + 8], [1, 0], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 3, pulse: 0.09 });

  const inkX0w = Math.min(W.olhal.x - W.ganchoDX, pSite > 0.02 ? W.site.x0 + siteDX : W.olhal.x - W.ganchoDX);
  const inkX1w = W.lead.x + p.leadTam / 2;
  const inkY0w = Math.min(W.sis.y0, W.site.y0);
  const inkY1w = dispara ? Math.max(W.sis.y1, W.lead2.y + p.leadTam / 2) : W.sis.y1;
  const M = 44;
  const cx0 = Math.max(zx, TX(inkX0w) - M);
  const cy0 = Math.max(zy, TY(inkY0w) - M);
  const cx1 = Math.min(zx1, TX(inkX1w) + M);
  const cy1 = Math.min(zy1, TY(inkY1w) + M);
  const fL = cx0 <= zx + 2 ? (zx <= 2 ? 0 : 60) : 60;
  const fR = cx1 >= zx1 - 2 ? (zx1 >= 1918 ? 0 : 60) : 60;
  const fT = cy0 <= zy + 2 ? (zy <= 2 ? 0 : 50) : 50;
  const fB = cy1 >= zy1 - 2 ? (zy1 >= 1078 ? 0 : 50) : 50;

  const ID = dispara ? "gds-d" : "gds-m";
  const D_SIS =
    `M ${W.sis.x0 + W.sis.r} ${W.sis.y0} L ${W.sis.x1 - W.sis.r} ${W.sis.y0} Q ${W.sis.x1} ${W.sis.y0} ${W.sis.x1} ${W.sis.y0 + W.sis.r}` +
    ` L ${W.sis.x1} ${W.sis.y1 - W.sis.r} Q ${W.sis.x1} ${W.sis.y1} ${W.sis.x1 - W.sis.r} ${W.sis.y1}` +
    ` L ${W.sis.x0 + W.sis.r} ${W.sis.y1} Q ${W.sis.x0} ${W.sis.y1} ${W.sis.x0} ${W.sis.y1 - W.sis.r}` +
    ` L ${W.sis.x0} ${W.sis.y0 + W.sis.r} Q ${W.sis.x0} ${W.sis.y0} ${W.sis.x0 + W.sis.r} ${W.sis.y0} Z`;

  const D_ANZOL = `M 0 -16 L 0 4 A 11 11 0 1 0 -22 4 L -22 -3`;

  const traco = (v: number) => Math.max(1.6, v * (dispara ? 1 / Math.max(0.35, s) * 0.62 : 1));

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={cx0} y={cy0} w={Math.max(10, cx1 - cx0)} h={Math.max(10, cy1 - cy0)}
        fadeL={fL} fadeR={fR} fadeT={fT} fadeB={fB} op={p.scrim * fade} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} opacity={fade}>
        <defs>
          <filter id={`${ID}-g`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={3} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <g transform={`translate(${p.poseX + shakeX} ${p.poseY + shakeY}) scale(${s * reentra})`}>
          {pPerim > 0.005 && (
            <line x1={W.perimX} y1={W.sis.y0 - 46} x2={W.perimX} y2={W.sis.y0 - 46 + (W.sis.y1 + 46 - (W.sis.y0 - 46)) * pPerim}
              stroke={KIN.paper} strokeOpacity={0.55} strokeWidth={traco(2)} strokeDasharray="11 9" />
          )}

          {pSite > 0.02 && (
            <g transform={`translate(${siteDX} 0)`} opacity={Math.min(1, pSite * 2)}>
              <rect x={W.site.x0} y={W.site.y0} width={W.site.x1 - W.site.x0} height={W.site.y1 - W.site.y0}
                rx={W.site.r} fill={KIN.bg} fillOpacity={0.86} stroke={KIN.paper} strokeOpacity={0.85} strokeWidth={traco(2.6)} />
              <line x1={W.site.x0} y1={W.site.y0 + 32} x2={W.site.x1} y2={W.site.y0 + 32}
                stroke={KIN.paper} strokeOpacity={0.55} strokeWidth={traco(1.8)} />
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={W.site.x0 + 20 + i * 17} cy={W.site.y0 + 16} r={5} fill={KIN.paper} opacity={0.7} />
              ))}
              <Glifo nome="campoform" cor={p.corSistema} tam={92} x={SITE_CX} y={SITE_CY + 14} peso={1.8} />
              {[0, 1, 2].map((i) => {
                const q = cheio(i);
                if (q <= 0.02) return null;
                const y = SITE_CY - 14 + i * 26;
                return (
                  <line key={i} x1={SITE_CX - 34} y1={y} x2={SITE_CX - 34 + 68 * q} y2={y}
                    stroke={p.corIa} strokeWidth={traco(6)} strokeLinecap="round" opacity={0.95} />
                );
              })}
              {dispara && (
                <rect x={SITE_CX - 20} y={W.site.y1 - 26} width={40} height={12} rx={5}
                  fill={p.corSistema} fillOpacity={0.18 + 0.8 * Math.max(pBotao * (1 - limpa), c2[2]!)}
                  stroke={p.corSistema} strokeWidth={traco(2)} />
              )}
            </g>
          )}

          {pGancho > 0.01 && (
            <>
              <line x1={W.olhal.x} y1={W.olhal.y}
                x2={W.olhal.x + (ponta.x + siteDX * fisga - W.olhal.x) * Math.min(1, pGancho)}
                y2={W.olhal.y + (ponta.y - W.olhal.y) * Math.min(1, pGancho)}
                stroke={p.corSistema} strokeWidth={traco(3)} strokeLinecap="round" />
              <g transform={`translate(${ponta.x + siteDX * fisga} ${ponta.y}) scale(${Math.min(1, pGancho * 1.4)})`}
                opacity={Math.min(1, pGancho * 2)}>
                <path d={D_ANZOL} fill="none" stroke={p.corSistema} strokeWidth={traco(3.4)}
                  strokeLinecap="round" strokeLinejoin="round"
                  filter={frame >= p.fPulsa && frame < p.fPulsa + 10 ? `url(#${ID}-g)` : undefined} />
                {frame >= p.fPulsa && frame < p.fPulsa + 10 && (
                  <circle cx={-11} cy={9} r={7} fill={p.corIa}
                    opacity={interpolate(frame, [p.fPulsa, p.fPulsa + 10], [0.9, 0], clamp)} />
                )}
              </g>
            </>
          )}

          {pacotes.map((t, i) => {
            if (t <= 0.001 || t >= 0.999) return null;
            const de = { x: ponta.x + siteDX * fisga, y: ponta.y };
            const px = de.x + (W.olhal.x - de.x) * t;
            const py = de.y + (W.olhal.y - de.y) * t;
            return <Glifo key={i} nome="bloco" cor={p.corIa} tam={22} x={px} y={py} peso={2.4} filtro={`url(#${ID}-g)`} />;
          })}

          <path d={D_SIS} pathLength={1} fill={KIN.bg} fillOpacity={0.5 * Math.min(1, pSis * 2)}
            stroke={p.corSistema} strokeWidth={traco(3.2)} strokeLinecap="round"
            strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, pSis)} />
          <circle cx={W.olhal.x} cy={W.olhal.y} r={W.olhal.r} fill={KIN.bg} fillOpacity={0.9}
            stroke={p.corSistema} strokeWidth={traco(6)} opacity={Math.min(1, pSis * 1.6)} />

          {pEng > 0.02 && (
            <g transform={`translate(${W.eng.x} ${W.eng.y}) rotate(${giro}) scale(${0.6 + 0.4 * Math.min(pEng, 1.35)})`}
              opacity={Math.min(1, pEng * 1.6)}>
              <Glifo nome="engrenagem" cor={p.corSistema} tam={W.eng.tam} peso={1.9} />
            </g>
          )}

          <NoMini x={W.no.x} y={W.no.y} tam={W.no.tam} p={Math.min(1, pSis * 1.2)}
            aceso={1} cor={p.corIa} filtro={`url(#${ID}-g)`} />

          {bolhas.map((t, i) => {
            if (t <= 0.001 || t >= 0.999) return null;
            const alvo = i === 1 ? W.lead2 : W.lead;
            const bx = W.no.x + (alvo.x - W.no.x) * t;
            const by = W.no.y + (alvo.y - W.no.y) * t;
            return (
              <g key={i}>
                <BolhaMsg cx={bx} cy={by} w={56} h={36} cor={p.corOk} sw={traco(2.2)} op={1} fillOp={0.18} />
                <Glifo nome="whatsapp" cor={p.corOk} tam={20} x={bx + 22} y={by - 16} peso={2.4} />
              </g>
            );
          })}

          <g opacity={Math.min(1, pSis * 1.4)}>
            <Glifo nome="avatar" cor={acendeLead > 0.5 ? p.corOk : "#5A6470"} tam={p.leadTam}
              x={W.lead.x} y={W.lead.y} peso={1.9}
              filtro={acendeLead > 0.5 ? `url(#${ID}-g)` : undefined} />
          </g>
          {pLead2 > 0.02 && (
            <g transform={`scale(${0.6 + 0.4 * Math.min(pLead2, 1.35)})`}
              style={{ transformOrigin: `${W.lead2.x}px ${W.lead2.y}px` }} opacity={Math.min(1, pLead2 * 1.6)}>
              <Glifo nome="avatar" cor={acendeLead2 > 0.5 ? p.corOk : "#5A6470"} tam={p.leadTam}
                x={W.lead2.x} y={W.lead2.y} peso={1.9}
                filtro={acendeLead2 > 0.5 ? `url(#${ID}-g)` : undefined} />
            </g>
          )}

          {cadeia > 0.02 && cadeia < 0.99 && (
            <line x1={SITE_CX} y1={W.eixoY} x2={W.lead.x} y2={W.eixoY}
              stroke={p.corOk} strokeWidth={traco(3)} strokeOpacity={0.5 * cadeia} strokeLinecap="round" />
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: TX(dispara ? SITE_CX : SITE_CX), top: TY(dispara ? W.site.y1 - 20 : W.site.y0 + 16), width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[p.corSistema, p.corIa]} count={7} spread={40} />
      </div>
      <FlashLocal x={TX(SITE_CX)} y={TY(dispara ? W.site.y1 - 20 : W.site.y0 + 16)}
        r={110 * Math.max(0.5, s)} opacity={flash * 0.55 * fade} color={p.corSistema} />
    </AbsoluteFill>
  );
};

export const ganchoDoSiteDefaults: Props = {
  durF: 206,
  fase: "monta",
  transparent: true,
  anchor: "340,620,1480,1000",
  scrim: 0.78,
  poseEscala: 1,
  poseX: 0,
  poseY: 0,
  fadeInF: 6,
  fadeOutIniF: 200,
  fadeOutF: 6,
  impactFrame: 72,
  fGancho: 12,
  fPulsa: 38,
  fPacotes: 48,
  fSite: 72,
  fPerimetro: 99,
  fEngrenagem: 154,
  fBolha: 174,
  fLead: 190,
  fCadeia: 197,
  fCampos: 3,
  fBotao: 10,
  fPacote2: 37,
  fLoop2: 79,
  fLead2: 94,
  leadTam: 56,
  corSistema: KIN.gold,
  corIa: KIN.cyan,
  corOk: KIN.green,
  rotulos: [],
};
