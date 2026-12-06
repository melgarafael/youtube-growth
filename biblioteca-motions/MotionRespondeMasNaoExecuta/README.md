# MotionRespondeMasNaoExecuta

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 6.9s (207 frames a 30 fps) · **impactFrame:** 190

## A coisa que ela desenha
a caixa com FORMATO DE CONVERSA e nada por dentro: um nó que produz resposta impecável e não alcança encaixe nenhum — a API do ChatGPT ligada direto no WhatsApp

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionRespondeMasNaoExecuta.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionRespondeMasNaoExecuta out/MotionRespondeMasNaoExecuta.mov \
  --props=../../../biblioteca-motions/MotionRespondeMasNaoExecuta/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
