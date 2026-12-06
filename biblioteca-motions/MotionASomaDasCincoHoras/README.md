# MotionASomaDasCincoHoras

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 12.4s (372 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a SOMA que a tela não faz — as durações das aulas (que estão escritas uma a uma no canto de cada linha) se acumulando numa régua única até 5 HORAS, e a fatia 4 dessa régua abrindo para mostrar o sistema nascendo de dentro

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `rotuloHoras`, `rotuloModulo`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionASomaDasCincoHoras.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionASomaDasCincoHoras out/MotionASomaDasCincoHoras.mov \
  --props=../../../biblioteca-motions/MotionASomaDasCincoHoras/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
