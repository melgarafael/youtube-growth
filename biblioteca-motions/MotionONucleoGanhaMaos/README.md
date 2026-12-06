# MotionONucleoGanhaMaos

**Modo:** `full` — tela cheia (sem alfa) · **Duração:** 6.6s (198 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o núcleo do agente ganhando BRAÇOS que alcançam cada baia do sistema — e o que cada braço faz quando chega lá

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionONucleoGanhaMaos.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionONucleoGanhaMaos out/MotionONucleoGanhaMaos.mp4 \
  --props=../../../biblioteca-motions/MotionONucleoGanhaMaos/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=h264 --pixel-format=yuv420p
```
