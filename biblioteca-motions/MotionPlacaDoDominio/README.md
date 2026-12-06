# MotionPlacaDoDominio

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 4.1s (123 frames a 30 fps) · **impactFrame:** 74

## A coisa que ela desenha
a PLACA do domínio nascendo DENTRO de uma vaga na face da máquina: a peça da FRENTE é a única que vem pronta — as outras duas são VÃOS VAZIOS, e no fim elas TROCAM (o seu nome ou o do seu cliente) sem a máquina mudar

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionPlacaDoDominio.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionPlacaDoDominio out/MotionPlacaDoDominio.mov \
  --props=../../../biblioteca-motions/MotionPlacaDoDominio/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
