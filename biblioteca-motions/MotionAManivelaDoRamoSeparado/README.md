# MotionAManivelaDoRamoSeparado

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 2.33s (70 frames a 30 fps) · **impactFrame:** 57

## A coisa que ela desenha
o custo de manter o ramo separado — a manivela que só anda enquanto alguém gira, e uma volta inteira rende um dente só

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionAManivelaDoRamoSeparado.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionAManivelaDoRamoSeparado out/MotionAManivelaDoRamoSeparado.mov \
  --props=../../../biblioteca-motions/MotionAManivelaDoRamoSeparado/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
