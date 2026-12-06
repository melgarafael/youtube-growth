# MotionOsFiosEmbolam

**Modo:** `full` — tela cheia (sem alfa) · **Duração:** 3.33s (100 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
os fios de todos esses números e setores embolando num nó cego — o custo de não ter roteamento

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOsFiosEmbolam.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOsFiosEmbolam out/MotionOsFiosEmbolam.mp4 \
  --props=../../../biblioteca-motions/MotionOsFiosEmbolam/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=h264 --pixel-format=yuv420p
```
