# MotionOBracoTrocaOEstagio

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 3.0s (90 frames a 30 fps) · **impactFrame:** 26

## A coisa que ela desenha
o mesmo braço do agente pegando um lead e trocando-o de estágio — a única das cinco ações que muda o lugar do dinheiro

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOBracoTrocaOEstagio.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOBracoTrocaOEstagio out/MotionOBracoTrocaOEstagio.mov \
  --props=../../../biblioteca-motions/MotionOBracoTrocaOEstagio/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
