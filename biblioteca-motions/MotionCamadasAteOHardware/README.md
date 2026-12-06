# MotionCamadasAteOHardware

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 15.4s (462 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a PILHA: a lâmina de botões em cima, o shell no meio, o hardware embaixo — e o terminal como o único objeto que ATRAVESSA a lâmina e encosta na camada de baixo

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `glifoDest1`, `glifoDest2`, `glifoDest3`, `rotuloShell`, `rotuloHardware`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionCamadasAteOHardware.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionCamadasAteOHardware out/MotionCamadasAteOHardware.mov \
  --props=../../../biblioteca-motions/MotionCamadasAteOHardware/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
