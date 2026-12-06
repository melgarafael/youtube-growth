# MotionOSistemaTeLembra

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 4.3s (129 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a tarefa largada hoje que volta sozinha no dia marcado — o INTERVALO entre criar e ser lembrado

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOSistemaTeLembra.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOSistemaTeLembra out/MotionOSistemaTeLembra.mov \
  --props=../../../biblioteca-motions/MotionOSistemaTeLembra/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
