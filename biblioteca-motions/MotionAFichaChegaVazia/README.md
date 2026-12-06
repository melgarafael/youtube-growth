# MotionAFichaChegaVazia

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 3.3s (99 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a ficha do cliente sendo EMPURRADA de posição em posição sem guardar nada — a posição sem corpo: cada casa apaga atrás dela e a ficha chega no fim tão vazia quanto saiu

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionAFichaChegaVazia.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionAFichaChegaVazia out/MotionAFichaChegaVazia.mov \
  --props=../../../biblioteca-motions/MotionAFichaChegaVazia/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
