# MotionOPontoDePartida

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 7.2s (216 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o PONTO DE PARTIDA deslocado — a coluna de meses de trabalho de quem construiu (camada sobre camada) escorregando para DEBAIXO do primeiro tijolo do espectador, em vez de ele começar do chão

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `rotulo`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOPontoDePartida.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOPontoDePartida out/MotionOPontoDePartida.mov \
  --props=../../../biblioteca-motions/MotionOPontoDePartida/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
