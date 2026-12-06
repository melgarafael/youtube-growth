# MotionAMarcaQueSobrou

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 11.0s (330 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a MARCA DE ORIGEM que sobreviveu dentro de uma cópia — e as duas mãos que podem tê-la deixado ali (a que não viu × a que viu e deixou)

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionAMarcaQueSobrou.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionAMarcaQueSobrou out/MotionAMarcaQueSobrou.mov \
  --props=../../../biblioteca-motions/MotionAMarcaQueSobrou/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
