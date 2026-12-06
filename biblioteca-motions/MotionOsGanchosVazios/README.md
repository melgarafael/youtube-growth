# MotionOsGanchosVazios

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 5.6s (168 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o nó do agente com os ganchos de ferramenta VAZIOS: o braço que tenta alcançar o humano e bate numa parede, e o ticket que se desenha 70% e se desmancha — a causa mecânica de um atendimento por IA que fracassa

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOsGanchosVazios.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOsGanchosVazios out/MotionOsGanchosVazios.mov \
  --props=../../../biblioteca-motions/MotionOsGanchosVazios/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
