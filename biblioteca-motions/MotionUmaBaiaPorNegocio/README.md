# MotionUmaBaiaPorNegocio

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 12.0s (360 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a MESMA casa trocando de miolo três vezes — o berço não se move, o que muda é a peça de dentro (agenda → imóveis → produtos) — e, no fim, o leque das três peças na mesma espinha com os agentes alcançando cada uma pelo mesmo roteador

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionUmaBaiaPorNegocio.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionUmaBaiaPorNegocio out/MotionUmaBaiaPorNegocio.mov \
  --props=../../../biblioteca-motions/MotionUmaBaiaPorNegocio/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
