import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import {
  AGENDA, AgendaNaPonta, ALTURAS, ancora, Aresta, bifurcaXY, Bolha, camera, camTransform,
  CardCaso, CASO, Linha, RAMO_X,
  FioConversa, glow, glowForte, HUMANO, LEAD, Mesa, mesaClip, NoAgente, PAINEL, pontaXY, POSES,
  queda, RamoAgenda, Roteador, Silhueta, Tomada, TRACO, TRIO, TrioDefs,
} from "./trioAgentesLoja";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const ID = "b404";
const ALT = ["cima", "meio", "baixo"] as const;

export const desenhoDoTimeSchema = z.object({
  durF: z.number().default(839),

  transparent: z.boolean().default(false),

  fundo: z.string().default("#07080C"),

  fVamos: z.number().default(59),
  fLead: z.number().default(84),
  fMensagem: z.number().default(108),
  fRoteador: z.number().default(130),
  fZoomRot: z.number().default(157),
  fIntencao: z.number().default(170),
  fDirecionar: z.number().default(221),
  fAtendimento: z.number().default(281),
  fComercial: z.number().default(329),
  fSuporte: z.number().default(358),
  fConversa: z.number().default(444),
  fLeads: z.number().default(482),
  fClientes: z.number().default(499),
  fHumano: z.number().default(545),
  fHandoff: z.number().default(568),
  fCaso: z.number().default(593),
  fRamo: z.number().default(665),
  fDono: z.number().default(729),
  fPulso: z.number().default(771),
  fAgenda: z.number().default(790),

  impactFrame: z.number().default(817),

  impactIntencao: z.number().default(170),

  escolha: z.number().default(1),
  celulaTomada: z.number().default(2),

  transFinal: z.number().default(12),

  rotLead: z.string().default(""),
  rotRoteador: z.string().default(""),
  rotAtendimento: z.string().default(""),
  rotComercial: z.string().default(""),
  rotSuporte1: z.string().default(""),
  rotSuporte2: z.string().default(""),
  rotHandoff: z.string().default(""),
  rotCaso: z.string().default(""),
  rotAgenda: z.string().default(""),
});

export const desenhoDoTimeDefaults: z.infer<typeof desenhoDoTimeSchema> =
  desenhoDoTimeSchema.parse({});

export const MotionDesenhoDoTime: React.FC<z.infer<typeof desenhoDoTimeSchema>> = ({
  durF, transparent, fundo,
  fVamos, fLead, fMensagem, fRoteador, fZoomRot, fIntencao, fDirecionar, fAtendimento, fComercial,
  fSuporte, fConversa, fLeads, fClientes, fHumano, fHandoff, fCaso, fRamo, fDono, fPulso, fAgenda,
  impactFrame, impactIntencao, escolha, celulaTomada, transFinal,
  rotLead, rotRoteador, rotAtendimento, rotComercial, rotSuporte1, rotSuporte2, rotHandoff,
  rotCaso, rotAgenda,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = (f0: number, f1: number, easing?: (n: number) => number) =>
    interpolate(frame, [f0, f1], [0, 1], easing ? { ...clamp, easing } : clamp);

  const rot = (f0: number, ...l: string[]) => (frame >= f0 ? l.filter((s) => s.trim() !== "") : []);

  const acende = (f0: number) =>
    interpolate(frame, [f0 - 8, f0, f0 + 26, f0 + 44], [0, 1, 0.22, 0.1], clamp);

  const TOMADAS: Tomada[] = [
    { at: 0, ...POSES.mesa },
    { at: fVamos, ...POSES.lead },
    { at: fRoteador, ...POSES.roteador },
    { at: fZoomRot, cx: 630, cy: 470, sc: 1.22, trans: 20 },
    { at: fDirecionar, ...POSES.leque },
    { at: fConversa, ...POSES.conversa },
    { at: fHumano, ...POSES.humano },
    { at: fCaso, ...POSES.caso },

    { at: fRamo, cx: 1270, cy: 480, sc: 0.98 },
    { at: fAgenda, ...POSES.agenda },
    { at: impactFrame, ...POSES.geral, trans: transFinal },
  ];
  const cam = camera(TOMADAS, frame);

  const imp = useImpact(frame, fps, impactFrame, { shake: 3.0, pulse: 0.14 });
  const imp2 = useImpact(frame, fps, impactIntencao, { shake: 1.6, pulse: 0 });
  const mundoParaTela = (x: number, y: number) => ({
    x: PAINEL.x + PAINEL.w / 2 - cam.cx * cam.sc + x * cam.sc,
    y: PAINEL.y + PAINEL.h / 2 - cam.cy * cam.sc + y * cam.sc,
  });
  const alvoFinal = mundoParaTela(
    AGENDA.x + celulaTomada * (AGENDA.w + AGENDA.gap) + AGENDA.w / 2,
    AGENDA.y + AGENDA.h / 2,
  );
  const alvoRot = mundoParaTela(630, 470);

  const mesaP = r(0, 7, SUCK);
  const varre = r(0, 30, OUT);
  const grade = 1 - interpolate(frame, [fVamos, fVamos + 4, fVamos + 14], [0, 0.55, 0], clamp);

  const leadP = queda(frame, fps, fLead);
  const arestaLead = r(fLead + 10, fMensagem, OUT);
  const bolhaT = r(fMensagem, fRoteador + 4, SUCK);
  const rotP = queda(frame, fps, fRoteador - 6);
  const leituras: [number, number, number] = [
    r(fIntencao - 24, fIntencao - 12),
    r(fIntencao - 18, fIntencao - 6),
    r(fIntencao - 12, fIntencao),
  ];
  const pesagem = r(fIntencao - 10, fIntencao, OUT);

  const beatDoAgente = [fAtendimento, fComercial, fSuporte];
  const leque = (i: number) => r(fDirecionar + i * 7, fDirecionar + 18 + i * 7, OUT);
  const noP = (i: number) => queda(frame, fps, fDirecionar + 10 + i * 8);

  const pulsoLeque = (i: number) => r(beatDoAgente[i]! - 12, beatDoAgente[i]!, SUCK);

  const fiosP = r(fConversa, fConversa + 26, OUT);

  const bate = Math.max(0, ((frame - (fConversa + 20)) / 45) % 1);

  const humanoH = r(fHumano, fHumano + 10, OUT);
  const humanoV = r(fHumano + 8, fHumano + 18, OUT);
  const humanoP = queda(frame, fps, fHumano + 14);
  const morta = r(fHandoff, fHandoff + 10);
  const casoH = r(fCaso, fCaso + 8, OUT);
  const casoV = r(fCaso + 6, fCaso + 16, OUT);
  const casoP = queda(frame, fps, fCaso + 10);

  const ramoP = r(fRamo, fRamo + 34, OUT);
  const dono = r(fDono, fDono + 30, OUT);
  const pulsoRamo = frame >= fPulso && frame < fPulso + 20 ? r(fPulso, fPulso + 20, SUCK) : -1;
  const agendaP = r(fAgenda, fAgenda + 24, OUT);
  const lacre = r(impactFrame, impactFrame + 12);

  const camPico = { ...cam, sc: cam.sc * (1 + imp.pulse * 0.45) };

  return (
    <AbsoluteFill style={{ background: transparent ? undefined : fundo }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <TrioDefs id={ID} />
        <defs>
          <linearGradient id={`dt-varre-${ID}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={KIN.cyan} stopOpacity="0" />
            <stop offset="52%" stopColor={KIN.cyan} stopOpacity="0.16" />
            <stop offset="100%" stopColor={KIN.cyan} stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`dt-lift-${ID}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={KIN.gold} stopOpacity="0.075" />
            <stop offset="60%" stopColor={KIN.gold} stopOpacity="0.028" />
            <stop offset="100%" stopColor={KIN.gold} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={`translate(${imp.shakeX + imp2.shakeX} ${imp.shakeY + imp2.shakeY})`}>
          <Mesa p={mesaP} grade={grade} />
          <g clipPath={mesaClip(ID)}>
            <ellipse cx={PAINEL.x + PAINEL.w / 2} cy={PAINEL.y + PAINEL.h / 2}
                     rx={PAINEL.w * 0.60} ry={PAINEL.h * 0.72} fill={`url(#dt-lift-${ID})`}
                     opacity={mesaP} />
          </g>

          {varre > 0 && varre < 1 && (
            <g clipPath={mesaClip(ID)}>
              <rect x={PAINEL.x} y={PAINEL.y - 220 + varre * (PAINEL.h + 220)}
                    width={PAINEL.w} height={220} fill={`url(#dt-varre-${ID})`} />
            </g>
          )}

          <g clipPath={mesaClip(ID)}>
            <g transform={camTransform(camPico)}>
              <Aresta de={{ x: LEAD.x + LEAD.w / 2, y: LEAD.y }} para={{ x: 535, y: 470 }}
                      p={arestaLead} />
              {ALT.map((a, i) => (
                <Aresta key={`lq${a}`} de={{ x: 725, y: 470 }} para={ancora(a, "esq")}
                        p={leque(i)} />
              ))}
              <RamoAgenda p={ramoP} dono={dono} pulso={pulsoRamo} filtro={glowForte(ID)} />

              {ALT.map((a, i) => (
                <FioConversa key={`fio${a}`} altura={a} n={4}
                             p={interpolate(fiosP, [i * 0.1, 0.7 + i * 0.1], [0, 1], clamp)}
                             bate={bate} filtro={glow(ID)} />
              ))}

              <Linha x1={ancora("cima", "dir").x} y1={ALTURAS.cima} x2={RAMO_X} y2={ALTURAS.cima}
                     cor={KIN.bg} peso={9} op={humanoH} halo={0} />
              <Aresta de={ancora("cima", "dir")} para={bifurcaXY("cima")} p={humanoH}
                      cor={TRIO.cima.cor} peso={TRACO.grosso} morta={morta} />
              <Aresta de={bifurcaXY("cima")} para={{ x: HUMANO.x, y: HUMANO.y + HUMANO.h / 2 }}
                      p={humanoV} cor={KIN.paper} />
              <Aresta de={ancora("baixo", "dir")} para={bifurcaXY("baixo")} p={casoH}
                      cor={TRIO.baixo.cor} />
              <Aresta de={bifurcaXY("baixo")} para={{ x: CASO.x, y: CASO.y - CASO.h / 2 }}
                      p={casoV} cor={KIN.red} />

              <Silhueta x={LEAD.x} y={LEAD.y} p={leadP} cor={KIN.gold}
                        aceso={r(impactFrame, impactFrame + 14) * 0.55}
                        rotulo={rot(fLead, rotLead)} fonte={SANS} filtro={glow(ID)} />
              <Bolha de={{ x: LEAD.x + LEAD.w / 2, y: LEAD.y }} para={{ x: 630, y: 470 }}
                     t={bolhaT} cor={KIN.cyan} filtro={glowForte(ID)} />
              <Roteador p={rotP} leituras={leituras} escolha={escolha} pesagem={pesagem}
                        rotulo={rot(fRoteador, rotRoteador)} fonte={SANS} filtro={glow(ID)} />

              {ALT.map((a, i) => (
                <Bolha key={`pl${a}`} de={{ x: 725, y: 470 }} para={ancora(a, "esq")}
                       t={pulsoLeque(i)} cor={TRIO[a].cor} r={11} filtro={glowForte(ID)} />
              ))}

              <NoAgente altura="cima" p={noP(0)} aceso={acende(fAtendimento)}
                        rotulo={rot(fAtendimento, rotAtendimento)} fonte={SANS} filtro={glow(ID)} />
              <NoAgente altura="meio" p={noP(1)} aceso={acende(fComercial)}
                        rotulo={rot(fComercial, rotComercial)} fonte={SANS} filtro={glow(ID)} />
              <NoAgente altura="baixo" p={noP(2)}
                        aceso={Math.max(acende(fSuporte), acende(fDono))}
                        rotulo={rot(fSuporte, rotSuporte1, rotSuporte2)} fonte={SANS}
                        filtro={glow(ID)} />

              <Silhueta x={pontaXY("cima").x} y={pontaXY("cima").y} w={96} h={112}
                        p={queda(frame, fps, fLeads)} cor={KIN.ink} filtro={glow(ID)} />
              <Silhueta x={pontaXY("baixo").x} y={pontaXY("baixo").y} w={96} h={112}
                        p={queda(frame, fps, fClientes)} cor={KIN.ink} filtro={glow(ID)} />
              <Silhueta x={HUMANO.x} y={HUMANO.y} w={HUMANO.w} h={HUMANO.h} p={humanoP}
                        cor={KIN.paper} aceso={acende(fHandoff)} rotuloEm="cima" rotulo={rot(fHandoff, rotHandoff)}
                        fonte={SANS} filtro={glow(ID)} />
              <CardCaso p={casoP} pilha={r(fCaso + 16, fCaso + 30)} lacre={r(fCaso + 24, fCaso + 36)}
                        rotulo={rot(fCaso + 6, rotCaso)} fonte={SANS} filtro={glow(ID)} />
              <AgendaNaPonta p={agendaP} tomada={frame >= impactFrame ? celulaTomada : -1}
                             lacre={lacre} rotulo={rot(fAgenda + 10, rotAgenda)} fonte={SANS}
                             filtro={glow(ID)} />
            </g>
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: alvoFinal.x - 100, top: alvoFinal.y - 100, width: 200, height: 200 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.green]}
                  count={12} spread={120} />
      </div>
      <Flash opacity={imp2.flash * 0.55} color={`${KIN.cyan}66`}
             at={`${alvoRot.x}px ${alvoRot.y}px`} />
      <Flash opacity={imp.flash} color={`${KIN.gold}88`}
             at={`${alvoFinal.x}px ${alvoFinal.y}px`} />
      <span style={{ display: "none" }}>{durF}</span>
    </AbsoluteFill>
  );
};
