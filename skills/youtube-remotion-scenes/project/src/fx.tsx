// fx — primitivas de motion "estado-da-arte" compartilhadas pelas cenas Motion*.
// Régua: references/doutrina-cenas.md (pico de impacto único, ricochete, nada entra seco).
// Extrair aqui garante que TODOS os motions tenham o MESMO pico de impacto e ricochete
// (consistência = identidade). Cada cena importa isto e escreve só sua coreografia única.
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring } from "remotion";

// ── Curvas de ease (a assinatura de movimento do canal) ───────────────────────
export const SUCK = Easing.bezier(0.55, 0, 1, 0.45); // sucção: lento → puxado → acelera
export const OUT = Easing.out(Easing.cubic); // saída seca
export const SNAP = Easing.bezier(0.34, 1.4, 0.64, 1); // overshoot p/ "encaixe" mecânico

export const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// ── Pico de impacto sincronizado a UM frame: flash + screen-shake + valor de pulso ──
export function useImpact(
  frame: number,
  fps: number,
  impactFrame: number,
  o: { shake?: number; flashDur?: number; pulse?: number } = {},
) {
  const shakeMax = o.shake ?? 3.2;
  const flash = interpolate(frame - impactFrame, [0, 3, o.flashDur ?? 8], [0, 0.42, 0], clamp);
  const amt = interpolate(frame - impactFrame, [0, 7], [shakeMax, 0], clamp);
  const on = frame >= impactFrame && frame < impactFrame + 7;
  const shakeX = on ? Math.sin(frame * 3.1) * amt : 0;
  const shakeY = on ? Math.cos(frame * 2.7) * amt : 0;
  // `clamp` nos DOIS lados. Só o esquerdo estava travado: o spring com damping 8 tem overshoot
  // e passa de 1, então o último segmento (0.16 -> 0) era extrapolado à direita e devolvia
  // pulse NEGATIVO por ~3 frames — a cena ENCOLHIA 1 a 3,5% logo depois do impacto. Pulso é
  // inchaço que volta ao normal, nunca contração; e o encolhimento derrubava o corpo do texto
  // abaixo do piso de legibilidade de 28px em 4 comps.
  const pulse = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 8, mass: 0.5, stiffness: 200 } }),
    [0, 0.45, 1],
    [0, o.pulse ?? 0.16, 0],
    clamp,
  );
  return { flash, shakeX, shakeY, pulse };
}

// Camada de flash (mix-blend screen) — por cima de tudo, no impacto.
export const Flash: React.FC<{ opacity: number; color: string; at?: string }> = ({
  opacity,
  color,
  at = "50% 44%",
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(50% 50% at ${at}, ${color}, transparent 60%)`,
      opacity,
      mixBlendMode: "screen",
      pointerEvents: "none",
    }}
  />
);

// Partículas de ricochete pós-impacto (vida residual — "nada engole e acaba seco").
export const Ricochet: React.FC<{
  frame: number;
  fps: number;
  impactFrame: number;
  colors: [string, string];
  count?: number;
  spread?: number;
}> = ({ frame, fps, impactFrame, colors, count = 14, spread = 150 }) => {
  const parts = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + 0.3;
    const p = spring({
      frame: frame - impactFrame - (i % 4),
      fps,
      config: { damping: 15, mass: 0.4, stiffness: 120 },
    });
    const d = interpolate(p, [0, 1], [0, spread + (i % 3) * 40]);
    return {
      x: Math.cos(a) * d,
      y: Math.sin(a) * d - interpolate(p, [0, 1], [0, 40]),
      op: interpolate(p, [0, 0.2, 1], [0, 1, 0]),
      s: interpolate(p, [0, 1], [1, 0.3]),
      c: i % 2 ? colors[0] : colors[1],
    };
  });
  return (
    <>
      {parts.map((p, i) =>
        p.op <= 0.01 ? null : (
          <div
            key={i}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: p.c,
              boxShadow: `0 0 12px ${p.c}`,
              opacity: p.op,
              transform: `translate(${p.x}px, ${p.y}px) scale(${p.s})`,
            }}
          />
        ),
      )}
    </>
  );
};

// Count-up com desaceleração — número sobe e "assenta". Retorna valor cru (formatar no call site).
export function countUp(frame: number, startF: number, dur: number, to: number): number {
  const t = interpolate(frame - startF, [0, dur], [0, 1], { ...clamp, easing: OUT });
  return to * t;
}

// Glow SVG reutilizável.
export const GlowDefs: React.FC<{ id: string; std?: number }> = ({ id, std = 3.5 }) => (
  <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation={std} result="b" />
    <feMerge>
      <feMergeNode in="b" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

// Vinheta radial de fundo (só quando NÃO-overlay).
export const Vignette: React.FC<{ color: string }> = ({ color }) => (
  <AbsoluteFill
    style={{ background: `radial-gradient(50% 46% at 50% 44%, ${color}22, transparent 72%)` }}
  />
);

// SCRIM para cena de GEOMETRIA em overlay sobre screencast CLARO.
//
// Por que existe: as cenas do kit são desenhadas contra KIN.bg (#0B0D12). Sobre WhatsApp branco
// ou Excalidraw branco, o dourado e o ciano perdem contraste e o desenho SOME — medido no master
// de "Sistemas Vivos resolvem" em 5 cenas de uma vez (Guardrail, Relógio, Roteador, Motores,
// Handoff). Lettering não sofre disso porque carrega halo preto pesado; geometria não carrega.
//
// É SCRIM, não CARD: gradiente radial, sem borda, sem raio, sem sombra. Card assume que o vídeo é
// fundo e ele é objeto (por isso precisa de contorno para se separar) e denuncia "colado por
// cima"; scrim assume que os dois são a mesma imagem e só modula a luz.
// Lição: overlay é scrim, não card; e preenchimento escuro sobre câmera escura some (cena invisível).
//
// `cx`/`cy` = centro do foco em % (onde está o desenho) · `intensity` = opacidade no centro.
// O núcleo SÓLIDO do <Scrim> vai só até 38% do raio (o gradiente começa a cair ali e só morre
// em 78%). Passar `rx`/`ry` = a caixa do conteúdo — o que parece óbvio e é o que quase todo comp
// faz — deixa a BORDA do conteúdo dentro da faixa de FADE: medido no master, 4,13:1 no primeiro
// degrau do MotionPrimeiroPrincipio e 2,38:1 no último item do MotionQuartaPeca, contra o piso
// de 4,5:1. `cobre()` devolve o raio (em % do eixo, que é o que o radial-gradient quer) que traz
// a MEIA-caixa inteira para dentro do núcleo.
// ⚠️ Use por EIXO. No eixo horizontal de uma cena colada na borda, engordar o raio joga a borda
// de fade em cima do apresentador — a "laje preta" que a auditoria já rejeitou duas vezes.
export const cobre = (meiaCaixa: number, eixo: number) => ((meiaCaixa / 0.38) / eixo) * 100;

export const Scrim: React.FC<{
  cx?: number; cy?: number; rx?: number; ry?: number; intensity?: number;
}> = ({ cx = 50, cy = 26, rx = 58, ry = 42, intensity = 0.88 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(${rx}% ${ry}% at ${cx}% ${cy}%, rgba(7,9,14,${intensity}) 38%, rgba(7,9,14,0) 78%)`,
      pointerEvents: "none",
    }}
  />
);

// ── PISO DE LEITURA (RODADA 14.5) ────────────────────────────────────────────────────────────
// 28px medidos NO QUADRO 1920, depois de toda escala aplicada. A régua é o MENOR RÓTULO, nunca
// a fração do quadro que a cena ocupa: uma cena pode tomar 40% da largura e mesmo assim ter um
// selo de 17px que ninguém lê no celular — que é onde o vídeo é assistido. Cinco cenas passaram
// no render isolado e reprovaram na composição por essa confusão; foi o que custou a rodada.
// Cena com MENOS texto e legível vence cena completa e ilegível: rótulo que não alcança o piso
// ou sobe de corpo, ou sai.
export const PISO = 28;

// Maior corpo que mantém `chars` caracteres em UMA linha de `avail`px, com piso de leitura.
// `k` = largura média do glifo em fração do corpo (~0,6 em Inter 800 caixa-alta, ~0,5 em 600).
// Mesma função que MotionDesbanca e MotionGuardrail já usavam localmente — é a referência.
export const fit = (chars: number, avail: number, min: number, max: number, k: number) =>
  Math.round(Math.max(min, Math.min(max, avail / Math.max(1, chars * k))));

// Paleta kinetic comum aos Motion* (escuro + dourado + ciano + verde-dinheiro + vermelho-YT).
export const KIN = {
  bg: "#0B0D12",
  gold: "#FFC24B",
  cyan: "#4DD0E1",
  green: "#3BD07A",
  red: "#E4574C",
  paper: "#F4F2EC",
  ink: "#B9B5A8",
  grid: "#2A3340",
} as const;
