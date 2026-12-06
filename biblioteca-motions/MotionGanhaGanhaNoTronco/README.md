# MotionGanhaGanhaNoTronco

**Modo:** `full` — tela cheia (sem alfa) · **Duração:** 5.6s (168 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a troca em mão dupla no MESMO corpo: os dois lados empurram massa para o tronco comum e os DOIS recebem de volta — nada em quadro encolhe em nenhum frame

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionGanhaGanhaNoTronco.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionGanhaGanhaNoTronco out/MotionGanhaGanhaNoTronco.mp4 \
  --props=../../../biblioteca-motions/MotionGanhaGanhaNoTronco/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=h264 --pixel-format=yuv420p
```
