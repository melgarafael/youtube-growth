# MotionCorrecoesTodoDia

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 3.2s (96 frames a 30 fps) · **impactFrame:** 67

## A coisa que ela desenha
a CADÊNCIA: o tronco recebendo matéria em compasso — três batidas nomeadas e, no fim, um intervalo que colapsa e vira fluxo contínuo, com a coluna visivelmente mais grossa no último frame

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `pose`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionCorrecoesTodoDia.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionCorrecoesTodoDia out/MotionCorrecoesTodoDia.mov \
  --props=../../../biblioteca-motions/MotionCorrecoesTodoDia/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
