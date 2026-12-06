# MotionAReguaQueODockerEnche

**Modo:** `full` — tela cheia (sem alfa) · **Duração:** 10.4s (312 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a RAM por dentro — a placa de 4 GB em células, o Docker comendo 1,8 delas antes de o sistema começar, e a MESMA placa ENCOLHENDO quando o plano encolhe até a folga acabar

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `rotBase`, `rotBloco`, `rotPilula1`, `rotPilula2`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionAReguaQueODockerEnche.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionAReguaQueODockerEnche out/MotionAReguaQueODockerEnche.mp4 \
  --props=../../../biblioteca-motions/MotionAReguaQueODockerEnche/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=h264 --pixel-format=yuv420p
```
