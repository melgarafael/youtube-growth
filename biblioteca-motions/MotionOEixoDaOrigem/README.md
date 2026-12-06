# MotionOEixoDaOrigem

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 2.6s (78 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o EIXO DO TEMPO nascendo e a primeira marca sendo cravada: a data em que a construção começou

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `fase`, `cresce`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOEixoDaOrigem.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOEixoDaOrigem out/MotionOEixoDaOrigem.mov \
  --props=../../../biblioteca-motions/MotionOEixoDaOrigem/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
