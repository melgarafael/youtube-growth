# MotionOCircuitoQueBanca

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 11.6s (348 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o CIRCUITO que banca o projeto: a conta mensal empilhando no nó do meio, a saída indo para o espectador com etiqueta zero, o patrocinador entrando por trás para segurar a conta — e a aresta de volta que o espectador fecha

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `rotConta`, `rotGraca`, `rotPatroc`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOCircuitoQueBanca.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOCircuitoQueBanca out/MotionOCircuitoQueBanca.mov \
  --props=../../../biblioteca-motions/MotionOCircuitoQueBanca/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
