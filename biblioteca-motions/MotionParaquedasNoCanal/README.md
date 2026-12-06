# MotionParaquedasNoCanal

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 2.63s (48 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o recém-chegado caindo e o CANAL como chão que o espera — a plataforma de pouso com a marca e a fileira de interface ainda apagada

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `fase`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionParaquedasNoCanal.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionParaquedasNoCanal out/MotionParaquedasNoCanal.mov \
  --props=../../../biblioteca-motions/MotionParaquedasNoCanal/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
