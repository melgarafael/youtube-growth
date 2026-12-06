# MotionOPrVoltaInteiro

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 7.0s (210 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a peça de trabalho circulando entre as três bancadas — sai TRINCADA de uma e volta INTEIRA da outra, e a próxima já sai antes de a primeira assentar

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOPrVoltaInteiro.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOPrVoltaInteiro out/MotionOPrVoltaInteiro.mov \
  --props=../../../biblioteca-motions/MotionOPrVoltaInteiro/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
