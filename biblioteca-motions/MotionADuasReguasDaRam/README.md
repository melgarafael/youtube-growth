# MotionADuasReguasDaRam

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 12.9s (387 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a RAM por dentro, em duas réguas de células: a de 2 GB que o Docker enche até a borda e engasga × a de 4 GB em que a MESMA massa para em ~1,8 e a folga acende

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `rotuloCurta`, `rotuloLonga`, `rotuloBloco`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionADuasReguasDaRam.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionADuasReguasDaRam out/MotionADuasReguasDaRam.mov \
  --props=../../../biblioteca-motions/MotionADuasReguasDaRam/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
