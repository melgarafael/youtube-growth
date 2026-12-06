# MotionOsVizinhosDaLaje

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 12.0s (360 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a MESMA laje já paga vista pela face de cima: chão medido de sobra, o sistema ocupando um canto e três vizinhos POUSANDO ao lado dele — a máquina não cresce e ainda fica espaço vazio

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `tileGlifo`, `rotulo1`, `rotulo2`, `rotulo3`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOsVizinhosDaLaje.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOsVizinhosDaLaje out/MotionOsVizinhosDaLaje.mov \
  --props=../../../biblioteca-motions/MotionOsVizinhosDaLaje/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
