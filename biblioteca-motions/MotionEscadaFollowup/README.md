# MotionEscadaFollowup

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 6.2s (186 frames a 30 fps) · **impactFrame:** 166

## A coisa que ela desenha
a conversa subindo degrau a degrau e ESQUENTANDO até o degrau do PREÇO — que não está lá: o lead pula no vão e evapora

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `anchor`, `fase`, `rotuloDegrau`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionEscadaFollowup.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionEscadaFollowup out/MotionEscadaFollowup.mov \
  --props=../../../biblioteca-motions/MotionEscadaFollowup/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
