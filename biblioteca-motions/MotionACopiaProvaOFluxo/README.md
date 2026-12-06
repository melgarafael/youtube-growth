# MotionACopiaProvaOFluxo

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 3.03s (40 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o TRONCO do repositório — a massa de trabalho com anéis — e o RAMO que se descola levando seiva: a cópia sai inteira e o tronco não escurece, bombeia mais

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `fase`, `pose`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionACopiaProvaOFluxo.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionACopiaProvaOFluxo out/MotionACopiaProvaOFluxo.mov \
  --props=../../../biblioteca-motions/MotionACopiaProvaOFluxo/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
