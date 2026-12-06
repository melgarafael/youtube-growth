# MotionCopiaComFioVivo

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 6.9s (207 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a cópia virando árvore-filha com fruto próprio — e podendo até VESTIR o perfil do tronco; a única coisa que nunca muda é o fio que a liga à origem

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `pose`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionCopiaComFioVivo.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionCopiaComFioVivo out/MotionCopiaComFioVivo.mov \
  --props=../../../biblioteca-motions/MotionCopiaComFioVivo/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
