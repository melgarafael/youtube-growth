# MotionCincoMinutosQuatroMeses

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 4.3s (129 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a RÉGUA DE 5 MINUTOS que alguém prometeu, travada e minúscula, ao pé da COLUNA de 4 meses que cresce da base e sai pelo teto do quadro

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `rotuloRegua`, `rotuloCinta`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionCincoMinutosQuatroMeses.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionCincoMinutosQuatroMeses out/MotionCincoMinutosQuatroMeses.mov \
  --props=../../../biblioteca-motions/MotionCincoMinutosQuatroMeses/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
