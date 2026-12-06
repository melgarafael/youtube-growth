# MotionORegistroDoSistema

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 8.9s (267 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o REGISTRO: o banco não é um funil onde as coisas caem — é um SILO de quatro camadas em que tudo que acontece no sistema JÁ NASCE ESCRITO no próprio lugar, e não apaga mais

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionORegistroDoSistema.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionORegistroDoSistema out/MotionORegistroDoSistema.mov \
  --props=../../../biblioteca-motions/MotionORegistroDoSistema/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
