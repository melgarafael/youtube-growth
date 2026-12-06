# MotionOSistemaSeMolda

**Modo:** `full` — tela cheia (sem alfa) · **Duração:** 2.77s (83 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a MESMA máquina mostrando uma cara diferente para cada pessoa — a chave de cada atendente abre e fecha baias diferentes do mesmo corpo

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOSistemaSeMolda.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOSistemaSeMolda out/MotionOSistemaSeMolda.mp4 \
  --props=../../../biblioteca-motions/MotionOSistemaSeMolda/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=h264 --pixel-format=yuv420p
```
