# MotionFofocaEValorNoMesmoVidro

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 1.37s (41 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o RECIPIENTE ÚNICO com duas bocas — o 'um único vídeo' — e a primeira matéria caindo dentro: a fofoca, leve, que quica e boia

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `fase`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionFofocaEValorNoMesmoVidro.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionFofocaEValorNoMesmoVidro out/MotionFofocaEValorNoMesmoVidro.mov \
  --props=../../../biblioteca-motions/MotionFofocaEValorNoMesmoVidro/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
