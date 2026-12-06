# MotionQuatroViramUma

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 8.97s (269 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
quatro fichas na mesa colapsando numa só — e a ficha única devolvendo as quatro do outro lado, sozinha

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionQuatroViramUma.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionQuatroViramUma out/MotionQuatroViramUma.mov \
  --props=../../../biblioteca-motions/MotionQuatroViramUma/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
