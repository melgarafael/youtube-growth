# MotionSemRiscoJuridico

**Modo:** `full` — tela cheia (sem alfa) · **Duração:** 5.0s (150 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o corpo do sistema sofrendo três verbos (clonar · vender · modificar) enquanto o CADEADO dos direitos autorais desce, encosta e ESTOURA sem segurar nada

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionSemRiscoJuridico.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionSemRiscoJuridico out/MotionSemRiscoJuridico.mp4 \
  --props=../../../biblioteca-motions/MotionSemRiscoJuridico/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=h264 --pixel-format=yuv420p
```
