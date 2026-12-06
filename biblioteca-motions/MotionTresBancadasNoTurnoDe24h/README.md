# MotionTresBancadasNoTurnoDe24h

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 10.73s (322 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
TRÊS bancadas se revezando em cima de um mostrador de 24 horas — duas grandes e uma menor — e a matéria que se empilha no miolo porque o turno nunca fecha

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionTresBancadasNoTurnoDe24h.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionTresBancadasNoTurnoDe24h out/MotionTresBancadasNoTurnoDe24h.mov \
  --props=../../../biblioteca-motions/MotionTresBancadasNoTurnoDe24h/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
