# MotionALigaDoProjetoNovo

**Modo:** `full` — tela cheia (sem alfa) · **Duração:** 2.6s (78 frames a 30 fps) · **impactFrame:** 57

## A coisa que ela desenha
as cinco matérias colapsando numa liga só — o corpo do projeto novo se resolvendo e acendendo pela primeira vez

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionALigaDoProjetoNovo.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionALigaDoProjetoNovo out/MotionALigaDoProjetoNovo.mp4 \
  --props=../../../biblioteca-motions/MotionALigaDoProjetoNovo/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=h264 --pixel-format=yuv420p
```
