# MotionEncaixaNoCorpo

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 2.77s (83 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o ENXERTO já travado: em cima da peça raspada da máquina alheia, o corpo do sistema FORJA uma peça que não veio de fora — a agenda própria

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `corpoGlifo`, `arranjo`, `corpoAcendePor`, `origem`, `origemGlifo`, `anchor`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionEncaixaNoCorpo.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionEncaixaNoCorpo out/MotionEncaixaNoCorpo.mov \
  --props=../../../biblioteca-motions/MotionEncaixaNoCorpo/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
