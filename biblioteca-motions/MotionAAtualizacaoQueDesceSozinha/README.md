# MotionAAtualizacaoQueDesceSozinha

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 4.37s (131 frames a 30 fps) · **impactFrame:** 80

## A coisa que ela desenha
a mesma peça sem mão nenhuma: o tronco ganha mais um anel e SOLTA UMA CÓPIA da sua casca nova, que desce e reveste a máquina lá embaixo — e solta outra sem ninguém pedir

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `pose`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionAAtualizacaoQueDesceSozinha.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionAAtualizacaoQueDesceSozinha out/MotionAAtualizacaoQueDesceSozinha.mov \
  --props=../../../biblioteca-motions/MotionAAtualizacaoQueDesceSozinha/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
